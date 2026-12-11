#!/usr/bin/env node
// lolcfg.mjs - le e edita as configuracoes do League of Legends (pasta Config).
// Node >= 18, so modulos nativos, ESM. Saida JSON no stdout; mensagens curtas pt-BR no stderr.
// Codigos de saida: 0 ok, 1 erro, 2 jogo/cliente aberto ou arquivo bloqueado/em uso.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------- constantes

export const PROCESSOS_JOGO = ['League of Legends.exe', 'LeagueClient.exe', 'LeagueClientUx.exe'];
export const NOMES = { json: 'PersistedSettings.json', ini: 'input.ini', cfg: 'game.cfg' };
export const JSON_ARQ_INPUT = 'Input.ini';
export const JSON_ARQ_GAME = 'Game.cfg';
export const SECAO_BINDS = 'GameEvents';
export const SECOES_RELEVANTES = ['General', 'Performance', 'HUD', 'Volume', 'FloatingText', 'LossOfControl'];
export const PASTA_BACKUP = 'backup-tunar-lol';
export const DDRAGON_URL = 'https://ddragon.leagueoflegends.com/api/versions.json';
export const TAGS_URL = 'https://www.leagueoflegends.com/pt-br/news/tags/patch-notes/';
export const NOTAS_BASE = 'https://www.leagueoflegends.com/pt-br/news/game-updates/';
export const TIMEOUT_REDE_MS = 8000;

export class LolErro extends Error {
  constructor(msg, codigo = 1, extra = {}) {
    super(msg);
    this.codigo = codigo;
    this.extra = extra;
  }
}

// ---------------------------------------------------------------- texto (BOM / fim de linha)

export function tirarBom(texto) {
  if (texto.charCodeAt(0) === 0xfeff) return { texto: texto.slice(1), bom: true };
  return { texto, bom: false };
}

export function detectarEol(texto) {
  return texto.includes('\r\n') ? '\r\n' : '\n';
}

// ---------------------------------------------------------------- INI

// Linha: {tipo:'secao'|'chave'|'outro', bruto, fim, secao, chave, valor, prefixo}
// fim = quebra de linha original daquela linha (preserva arquivos com CRLF e LF misturados).
// prefixo = tudo antes do valor ("Chave = "), para trocar so o valor sem mexer no resto.
export function parseIni(textoBruto) {
  const { texto, bom } = tirarBom(textoBruto);
  const eol = detectarEol(texto);
  const partes = texto.split(/(\r\n|\n)/);
  const linhas = [];
  let secao = null;
  for (let i = 0; i < partes.length; i += 2) {
    const bruto = partes[i];
    const fim = partes[i + 1] || '';
    const ms = bruto.match(/^\s*\[([^\]]+)\]\s*(?:[;#].*)?$/);
    if (ms) {
      secao = ms[1].trim();
      linhas.push({ tipo: 'secao', bruto, fim, secao });
      continue;
    }
    const mk = bruto.match(/^(\s*([^=;#\s[][^=]*?)\s*=\s*)(.*)$/);
    if (mk) {
      linhas.push({ tipo: 'chave', bruto, fim, secao, chave: mk[2], valor: mk[3].trim(), prefixo: mk[1] });
      continue;
    }
    linhas.push({ tipo: 'outro', bruto, fim, secao });
  }
  return { linhas, eol, bom };
}

export function serializarIni(doc) {
  const n = doc.linhas.length;
  return (doc.bom ? '\ufeff' : '') + doc.linhas.map((l, i) => l.bruto + (i < n - 1 ? (l.fim || doc.eol) : '')).join('');
}

const igual = (a, b) => a != null && b != null && String(a).toLowerCase() === String(b).toLowerCase();

// Objetos-mapa sem prototipo: uma secao "[__proto__]" no arquivo nao polui Object.prototype.
const mapa = () => Object.create(null);

export function iniSecoes(doc) {
  const out = mapa();
  for (const l of doc.linhas) {
    if (l.tipo === 'secao' && !out[l.secao]) out[l.secao] = mapa();
    if (l.tipo === 'chave' && l.secao != null) {
      if (!out[l.secao]) out[l.secao] = mapa();
      out[l.secao][l.chave] = l.valor; // ultima ocorrencia vence
    }
  }
  return out;
}

// Secao por nome sem diferenciar maiusculas ([gameevents] == [GameEvents]).
export function iniSecao(doc, secao) {
  const s = iniSecoes(doc);
  const real = Object.keys(s).find((k) => igual(k, secao));
  return real === undefined ? null : s[real];
}

export function iniObter(doc, secao, chave) {
  let v;
  for (const l of doc.linhas) if (l.tipo === 'chave' && igual(l.secao, secao) && igual(l.chave, chave)) v = l.valor;
  return v;
}

export function iniDuplicadas(doc) {
  const vistos = new Map();
  doc.linhas.forEach((l, i) => {
    if (l.tipo !== 'chave') return;
    const k = `${String(l.secao).toLowerCase()}\u0000${l.chave.toLowerCase()}`;
    if (!vistos.has(k)) vistos.set(k, { secao: l.secao, chave: l.chave, linhas: [] });
    vistos.get(k).linhas.push(i + 1);
  });
  return [...vistos.values()].filter((d) => d.linhas.length > 1);
}

// Define valor. Chave existente: troca todas as ocorrencias na secao. Chave nova: fim da secao.
// Secao nova: fim do arquivo. Retorna {antes, depois} ou null se nada mudou.
export function iniDefinir(doc, secao, chave, valor) {
  valor = String(valor);
  const antes = iniObter(doc, secao, chave);
  let achou = false;
  let removidas = 0;
  // Mantem a primeira ocorrencia e remove as duplicadas (o jogo pode ignorar chave repetida).
  doc.linhas = doc.linhas.filter((l) => {
    if (!(l.tipo === 'chave' && igual(l.secao, secao) && igual(l.chave, chave))) return true;
    if (achou) { removidas++; return false; }
    achou = true;
    if (l.valor !== valor) {
      l.bruto = `${l.prefixo ?? `${l.chave}=`}${valor}`;
      l.valor = valor;
    }
    return true;
  });
  if (!achou) {
    const nova = { tipo: 'chave', bruto: `${chave}=${valor}`, secao: null, chave, valor };
    const iSec = doc.linhas.findIndex((l) => l.tipo === 'secao' && igual(l.secao, secao));
    if (iSec >= 0) {
      nova.secao = doc.linhas[iSec].secao;
      let ultimo = iSec;
      for (let i = iSec + 1; i < doc.linhas.length; i++) {
        const l = doc.linhas[i];
        if (l.tipo === 'secao') break;
        if (l.tipo === 'chave' || (l.tipo === 'outro' && l.bruto.trim() !== '')) ultimo = i;
      }
      doc.linhas.splice(ultimo + 1, 0, nova);
    } else {
      nova.secao = secao;
      const cab = { tipo: 'secao', bruto: `[${secao}]`, secao };
      const n = doc.linhas.length;
      const terminaComQuebra = n > 0 && doc.linhas[n - 1].tipo === 'outro' && doc.linhas[n - 1].bruto === '';
      const vazio = n === 0 || (n === 1 && doc.linhas[0].bruto === '');
      if (vazio) doc.linhas = [cab, nova, { tipo: 'outro', bruto: '', secao }];
      else if (terminaComQuebra) doc.linhas.splice(n - 1, 0, cab, nova);
      else doc.linhas.push(cab, nova);
    }
  }
  if (antes === valor && !removidas) return null;
  return removidas ? { antes: antes ?? null, depois: valor, duplicadasRemovidas: removidas } : { antes: antes ?? null, depois: valor };
}

// ---------------------------------------------------------------- PersistedSettings.json

export function parsePersisted(textoBruto) {
  const { texto, bom } = tirarBom(textoBruto);
  const eol = detectarEol(texto);
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (e) {
    throw new LolErro(`PersistedSettings.json invalido: ${e.message}`);
  }
  if (!dados || !Array.isArray(dados.files)) throw new LolErro('PersistedSettings.json sem a lista "files".');
  const quebraFinal = /\r?\n$/.test(texto);
  const formatoPadrao = serializarPersisted(dados, { bom: false, eol, quebraFinal }) === texto;
  return { dados, bom, eol, quebraFinal, formatoPadrao };
}

export function serializarPersisted(dados, { bom = false, eol = '\n', quebraFinal = false } = {}) {
  let s = JSON.stringify(dados, null, 4);
  if (eol !== '\n') s = s.replace(/\n/g, eol);
  if (quebraFinal) s += eol;
  return (bom ? '\ufeff' : '') + s;
}

function achar(lista, nome) {
  return Array.isArray(lista) ? lista.find((x) => x && igual(x.name, nome)) : undefined;
}

export function persistedSecao(dados, arquivo, secao) {
  const f = achar(dados.files, arquivo);
  const s = f && achar(f.sections, secao);
  const out = mapa();
  if (s) for (const st of s.settings || []) if (st && st.name != null) out[st.name] = st.value;
  return s ? out : null;
}

export function persistedSecoes(dados, arquivo) {
  const f = achar(dados.files, arquivo);
  const out = mapa();
  if (f) for (const s of f.sections || []) out[s.name] = persistedSecao(dados, arquivo, s.name);
  return out;
}

export function persistedObter(dados, arquivo, secao, chave) {
  const f = achar(dados.files, arquivo);
  const s = f && achar(f.sections, secao);
  const st = s && achar(s.settings, chave);
  return st ? st.value : undefined;
}

// Cria arquivo/secao/chave se faltar. Valores sempre string.
export function persistedDefinir(dados, arquivo, secao, chave, valor) {
  valor = String(valor);
  let f = achar(dados.files, arquivo);
  if (!f) {
    f = { name: arquivo, sections: [] };
    dados.files.push(f);
  }
  if (f.sections == null) f.sections = [];
  if (!Array.isArray(f.sections)) throw new LolErro(`PersistedSettings.json: "${arquivo}" tem "sections" em formato inesperado; nada foi alterado.`);
  let s = achar(f.sections, secao);
  if (!s) {
    s = { name: secao, settings: [] };
    f.sections.push(s);
  }
  if (s.settings == null) s.settings = [];
  if (!Array.isArray(s.settings)) throw new LolErro(`PersistedSettings.json: "${arquivo}/${secao}" tem "settings" em formato inesperado; nada foi alterado.`);
  // chave repetida no array: troca todas, como no .ini (nao sabemos qual o jogo le)
  const iguais = s.settings.filter((x) => x && igual(x.name, chave));
  const antes = iguais.length ? iguais[0].value : undefined;
  const repetidaDiferente = iguais.some((x) => x.value !== valor);
  if (iguais.length) for (const x of iguais) x.value = valor;
  else s.settings.push({ name: chave, value: valor });
  if (antes === valor && repetidaDiferente) return { antes, depois: valor };
  if (antes === valor) return null;
  return { antes: antes ?? null, depois: valor };
}

// ---------------------------------------------------------------- teclas e conflitos

// "[Shift][d],[Button 4],[`]" -> ["[Shift][d]", "[Button 4]", "[`]"]
export function separarTeclas(valor) {
  return String(valor ?? '').match(/(?:\[[^\]]*\])+/g) || [];
}

export function normalizarTecla(t) {
  return t.trim().toLowerCase();
}

export const RE_INTENCIONAL = /^(evtChampMasteryDisplay|evtRadialEmotePlaySlot\d+|evtEmote\w*)$/i;

export function acharConflitos(binds) {
  const mapa = new Map();
  for (const [evento, valor] of Object.entries(binds || {})) {
    for (const t of separarTeclas(valor)) {
      const n = normalizarTecla(t);
      if (n === '[<unbound>]') continue;
      if (!mapa.has(n)) mapa.set(n, { tecla: t, eventos: [] });
      const reg = mapa.get(n);
      if (!reg.eventos.includes(evento)) reg.eventos.push(evento);
    }
  }
  return [...mapa.values()]
    .filter((r) => r.eventos.length > 1)
    .map((r) => ({ ...r, intencionalPossivel: r.eventos.some((e) => RE_INTENCIONAL.test(e)) }))
    .sort((a, b) => a.tecla.localeCompare(b.tecla));
}

export function diferencas(a = {}, b = {}, rotA = 'json', rotB = 'ini') {
  const nomes = new Map();
  for (const k of [...Object.keys(a), ...Object.keys(b)]) if (!nomes.has(k.toLowerCase())) nomes.set(k.toLowerCase(), k);
  const pega = (obj, k) => {
    const real = Object.keys(obj).find((x) => igual(x, k));
    return real === undefined ? null : obj[real];
  };
  const out = [];
  for (const k of nomes.values()) {
    const va = pega(a, k);
    const vb = pega(b, k);
    if (va === vb) continue;
    // so para binds: "[Q]" e "[q]" contam como iguais; valores sem colchetes comparam literal
    const ta = va == null ? [] : separarTeclas(va);
    const tb = vb == null ? [] : separarTeclas(vb);
    const mesmaTecla = ta.length > 0 && tb.length > 0 &&
      ta.map(normalizarTecla).join(',') === tb.map(normalizarTecla).join(',');
    if (mesmaTecla) continue;
    out.push({ chave: k, [rotA]: va, [rotB]: vb });
  }
  return out;
}

// ---------------------------------------------------------------- plano

const RE_EVENTO = /^(evt|evnt)[A-Za-z0-9_]+$/;
const RE_VALOR_BIND = /^(?:\[[^\]\r\n]+\])+(?:,(?:\[[^\]\r\n]+\])+)*$/;
const RE_NOME = /^[A-Za-z0-9_.]+$/;
const NOMES_PROIBIDOS = new Set(['__proto__', 'constructor', 'prototype']);

export function validarPlano(plano) {
  const erros = [];
  if (!plano || typeof plano !== 'object' || Array.isArray(plano)) return { ok: false, erros: ['plano deve ser um objeto JSON'] };
  const permitidas = ['travar', 'binds', 'config', 'input', '$comentario'];
  for (const k of Object.keys(plano)) if (!permitidas.includes(k)) erros.push(`campo desconhecido no plano: "${k}"`);
  if ('travar' in plano && typeof plano.travar !== 'boolean') erros.push('"travar" deve ser true ou false');
  if ('binds' in plano) {
    if (!plano.binds || typeof plano.binds !== 'object' || Array.isArray(plano.binds)) erros.push('"binds" deve ser objeto {evento: tecla}');
    else for (const [ev, v] of Object.entries(plano.binds)) {
      if (!RE_EVENTO.test(ev)) erros.push(`evento invalido "${ev}" (precisa comecar com evt ou evnt)`);
      if (typeof v !== 'string' || !RE_VALOR_BIND.test(v)) erros.push(`tecla invalida para "${ev}": ${JSON.stringify(v)} (use colchetes, ex. "[q]", "[Shift][d]", "[<Unbound>]")`);
    }
  }
  for (const campo of ['config', 'input']) {
    if (!(campo in plano)) continue;
    const obj = plano[campo];
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) { erros.push(`"${campo}" deve ser objeto {Secao: {Chave: valor}}`); continue; }
    if (campo === 'input' && Object.keys(obj).some((s) => igual(s, SECAO_BINDS))) erros.push(`"input.${SECAO_BINDS}": use o campo "binds" para GameEvents`);
    for (const [sec, chaves] of Object.entries(obj)) {
      if (!RE_NOME.test(sec) || NOMES_PROIBIDOS.has(sec.toLowerCase())) erros.push(`secao invalida "${sec}"`);
      if (!chaves || typeof chaves !== 'object' || Array.isArray(chaves)) { erros.push(`secao "${sec}" deve ser objeto`); continue; }
      for (const [k, v] of Object.entries(chaves)) {
        if (!RE_NOME.test(k) || NOMES_PROIBIDOS.has(k.toLowerCase())) erros.push(`chave invalida "${sec}.${k}"`);
        if (!['string', 'number', 'boolean'].includes(typeof v) || /[\r\n\u0000]/.test(String(v))) erros.push(`valor invalido em "${sec}.${k}"`);
        else if (typeof v === 'number' && !Number.isFinite(v)) erros.push(`valor invalido em "${sec}.${k}" (numero nao finito)`);
        else if (String(v) !== String(v).trim()) erros.push(`valor de "${sec}.${k}" tem espaco no inicio ou no fim: ${JSON.stringify(v)}`);
        if (typeof v === 'boolean') erros.push(`"${sec}.${k}": use "0"/"1" ou "true"/"false" como texto, nao booleano`);
      }
    }
  }
  if (!plano.binds && !plano.config && !plano.input) erros.push('plano vazio: informe "binds", "config" e/ou "input"');
  return { ok: erros.length === 0, erros };
}

// Game.cfg: so o que sincroniza com a nuvem vai tambem para o JSON (video/desempenho ficam so no game.cfg).
// Fonte: DATA/CFG/defaults/SettingsToPersist.json (patch 26.24). Chave ja presente no JSON tambem vai.
export const SECOES_SINCRONIZADAS = new Set(['hud', 'volume', 'chat', 'tfthud', 'itemshop', 'floatingtext', 'lossofcontrol', 'colorpalette', 'tftchat']);
export const GENERAL_SINCRONIZADAS = new Set(['cameramode', 'cameramodewasd', 'clampcasttargetlocationwithinmaxrange', 'enabletargetedattackmove',
  'autoacquiretarget', 'snapcameraonrespawn', 'relativeteamcolors', 'targetchampionsonlyastoggle', 'enableleftmousebuttonattackmove',
  'gamemousespeed', 'cursorscale', 'enablescreenshake', 'camerazoomonmousescroll', 'dynamiccameraspeed', 'offsetedgepanspeed',
  'cameraoffsetscale', 'enablescoutaheadpopout', 'flashhandlingtype', 'dashhandlingtype', 'wasdmovementrotation', 'predictmovement',
  'showturretrangeindicators', 'alwaysshowextendedtooltips', 'cameralockmode']);
export function configVaiParaJson(dadosJson, sec, k) {
  if (persistedObter(dadosJson, JSON_ARQ_GAME, sec, k) !== undefined) return true;
  const s = String(sec).toLowerCase(), c = String(k).toLowerCase();
  if (SECOES_SINCRONIZADAS.has(s)) return true;
  if (s === 'general' && GENERAL_SINCRONIZADAS.has(c)) return true;
  if (s === 'performance' && c === 'enablehudanimations') return true;
  return false;
}

// Aplica o plano nos documentos em memoria (puro). docs: {json, ini, cfg} (cada um pode ser null).
export function aplicarPlanoEmDocs(docs, plano) {
  const mudancas = [];
  const reg = (arquivo, secao, chave, r) => { if (r) mudancas.push({ arquivo, secao, chave, ...r }); };
  for (const [ev, v] of Object.entries(plano.binds || {})) {
    if (docs.json) reg(NOMES.json, `${JSON_ARQ_INPUT}/${SECAO_BINDS}`, ev, persistedDefinir(docs.json.dados, JSON_ARQ_INPUT, SECAO_BINDS, ev, v));
    if (docs.ini) reg(NOMES.ini, SECAO_BINDS, ev, iniDefinir(docs.ini, SECAO_BINDS, ev, v));
  }
  for (const [sec, chaves] of Object.entries(plano.config || {})) {
    for (const [k, v] of Object.entries(chaves)) {
      if (docs.json && configVaiParaJson(docs.json.dados, sec, k)) reg(NOMES.json, `${JSON_ARQ_GAME}/${sec}`, k, persistedDefinir(docs.json.dados, JSON_ARQ_GAME, sec, k, String(v)));
      if (docs.cfg) reg(NOMES.cfg, sec, k, iniDefinir(docs.cfg, sec, k, String(v)));
    }
  }
  for (const [sec, chaves] of Object.entries(plano.input || {})) {
    for (const [k, v] of Object.entries(chaves)) {
      if (docs.json) reg(NOMES.json, `${JSON_ARQ_INPUT}/${sec}`, k, persistedDefinir(docs.json.dados, JSON_ARQ_INPUT, sec, k, String(v)));
      if (docs.ini) reg(NOMES.ini, sec, k, iniDefinir(docs.ini, sec, k, String(v)));
    }
  }
  return mudancas;
}

// Confere se os documentos relidos contem o plano.
export function verificarPlano(docs, plano) {
  const falhas = [];
  const conf = (arq, sec, k, atual, esperado) => { if (atual !== esperado) falhas.push({ arquivo: arq, secao: sec, chave: k, esperado, atual: atual ?? null }); };
  for (const [ev, v] of Object.entries(plano.binds || {})) {
    if (docs.json) conf(NOMES.json, SECAO_BINDS, ev, persistedObter(docs.json.dados, JSON_ARQ_INPUT, SECAO_BINDS, ev), v);
    if (docs.ini) conf(NOMES.ini, SECAO_BINDS, ev, iniObter(docs.ini, SECAO_BINDS, ev), v);
  }
  for (const [sec, chaves] of Object.entries(plano.config || {})) {
    for (const [k, v] of Object.entries(chaves)) {
      if (docs.json && persistedObter(docs.json.dados, JSON_ARQ_GAME, sec, k) !== undefined) conf(NOMES.json, sec, k, persistedObter(docs.json.dados, JSON_ARQ_GAME, sec, k), String(v));
      if (docs.cfg) conf(NOMES.cfg, sec, k, iniObter(docs.cfg, sec, k), String(v));
    }
  }
  for (const [sec, chaves] of Object.entries(plano.input || {})) {
    for (const [k, v] of Object.entries(chaves)) {
      if (docs.json) conf(NOMES.json, sec, k, persistedObter(docs.json.dados, JSON_ARQ_INPUT, sec, k), String(v));
      if (docs.ini) conf(NOMES.ini, sec, k, iniObter(docs.ini, sec, k), String(v));
    }
  }
  return { ok: falhas.length === 0, falhas };
}

// ---------------------------------------------------------------- processos

export function parseTasklist(saida) {
  return String(saida).split(/\r?\n/).map((l) => {
    const m = l.match(/^"([^"]*)"/);
    return m ? m[1] : null;
  }).filter(Boolean);
}

export function filtrarProcessosJogo(nomes) {
  const alvo = PROCESSOS_JOGO.map((p) => p.toLowerCase());
  const semExe = alvo.map((p) => p.replace(/\.exe$/, ''));
  const achados = new Set();
  for (const n of nomes) {
    const b = path.basename(String(n)).toLowerCase();
    const i = alvo.indexOf(b) >= 0 ? alvo.indexOf(b) : semExe.indexOf(b);
    if (i >= 0) achados.add(PROCESSOS_JOGO[i]);
  }
  return [...achados];
}

// Caminho absoluto do executavel do Windows: no Windows o spawn procura primeiro na pasta atual,
// entao "tasklist"/"attrib" sem caminho poderia rodar um .exe plantado na pasta de trabalho.
export function exeSistema(nome) {
  if (process.platform !== 'win32') return nome;
  const raiz = process.env.SystemRoot || process.env.windir || 'C:\\Windows';
  return path.join(raiz, 'System32', `${nome}.exe`);
}

export function detectarJogoAberto() {
  try {
    if (process.platform === 'win32') {
      // So os nomes ASCII interessam; acentos de outros processos (codepage OEM) nao atrapalham.
      const out = execFileSync(exeSistema('tasklist'), ['/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
      return { abertos: filtrarProcessosJogo(parseTasklist(out)), verificado: true };
    }
    const out = execFileSync('ps', ['-A', '-o', 'comm='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return { abertos: filtrarProcessosJogo(out.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)), verificado: true };
  } catch {
    return { abertos: [], verificado: false };
  }
}

// ---------------------------------------------------------------- somente leitura

export function estaSomenteLeitura(arquivo) {
  if (!fs.existsSync(arquivo)) return null;
  try {
    fs.accessSync(arquivo, fs.constants.W_OK);
  } catch {
    return true;
  }
  return (fs.statSync(arquivo).mode & 0o200) === 0;
}

export function definirSomenteLeitura(arquivo, ligar) {
  if (!fs.existsSync(arquivo)) throw new LolErro(`arquivo nao existe: ${path.basename(arquivo)}`);
  if (process.platform === 'win32') {
    try {
      execFileSync(exeSistema('attrib'), [ligar ? '+R' : '-R', path.resolve(arquivo)], { windowsHide: true, stdio: 'ignore' });
    } catch {
      // cai no chmod abaixo
    }
  }
  if (estaSomenteLeitura(arquivo) !== ligar) {
    const modo = fs.statSync(arquivo).mode & 0o777;
    fs.chmodSync(arquivo, ligar ? modo & ~0o222 : modo | 0o200);
  }
  const atual = estaSomenteLeitura(arquivo);
  if (atual !== ligar) throw new LolErro(`nao consegui ${ligar ? 'travar' : 'destravar'} ${path.basename(arquivo)}`);
  return atual;
}

// ---------------------------------------------------------------- localizar

export function parseProductSettings(texto) {
  const out = [];
  for (const campo of ['product_install_full_path', 'product_install_root']) {
    const m = String(texto).match(new RegExp(`^\\s*${campo}:\\s*"?([^"\\r\\n]+?)"?\\s*$`, 'm'));
    if (m) out.push(m[1]);
  }
  return out;
}

export function candidatosDeRiotInstalls(dados) {
  const out = [];
  if (!dados || typeof dados !== 'object') return out;
  for (const k of Object.keys(dados.associated_client || {})) {
    if (/league of legends/i.test(k)) out.push(k);
  }
  for (const campo of ['rc_default', 'rc_live']) {
    const rc = dados[campo];
    if (typeof rc === 'string' && rc) {
      // <base>/Riot Client/RiotClientServices.exe -> <base>/League of Legends
      const base = path.dirname(path.dirname(rc.replace(/\\/g, '/')));
      out.push(path.posix.join(base.replace(/\\/g, '/'), 'League of Legends'));
    }
  }
  return out;
}

export function candidatosPadrao(plataforma = process.platform) {
  if (plataforma === 'darwin') return ['/Applications/League of Legends.app/Contents/LoL'];
  if (plataforma !== 'win32') return [];
  const out = [];
  for (const d of 'CDEFGH') {
    for (const sub of ['Riot Games/League of Legends', 'Program Files/Riot Games/League of Legends',
      'Program Files (x86)/Riot Games/League of Legends', 'Games/Riot Games/League of Legends', 'Jogos/Riot Games/League of Legends']) {
      out.push(`${d}:/${sub}`);
    }
  }
  return out;
}

function acharArquivo(dir, nome) {
  try {
    const f = fs.readdirSync(dir).find((x) => x.toLowerCase() === nome.toLowerCase());
    return f ? path.join(dir, f) : null;
  } catch {
    return null;
  }
}

function acharSubpasta(dir, nome) {
  const p = acharArquivo(dir, nome);
  return p && fs.statSync(p).isDirectory() ? p : null;
}

// Aceita a pasta de instalacao (com Config dentro) ou a propria Config.
export function resolverConfig(pasta) {
  if (!pasta || !fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) return null;
  const sub = acharSubpasta(pasta, 'Config');
  if (sub) return { install: path.resolve(pasta), config: path.resolve(sub) };
  if (Object.values(NOMES).some((n) => acharArquivo(pasta, n))) return { install: path.resolve(pasta, '..'), config: path.resolve(pasta) };
  return null;
}

export function caminhosConfig(config) {
  return {
    jsonPath: acharArquivo(config, NOMES.json) || path.join(config, NOMES.json),
    iniPath: acharArquivo(config, NOMES.ini) || path.join(config, NOMES.ini),
    cfgPath: acharArquivo(config, NOMES.cfg) || path.join(config, NOMES.cfg),
  };
}

export function localizar({ pasta, programData } = {}) {
  const tentados = [];
  const testa = (p, fonte) => {
    if (!p) return null;
    tentados.push(fonte);
    const r = resolverConfig(p);
    return r ? { ...r, fonte } : null;
  };
  if (pasta) {
    const r = testa(pasta, '--pasta');
    if (!r) throw new LolErro('pasta informada nao tem Config nem arquivos do LoL.');
    return r;
  }
  const pd = programData || process.env.ProgramData || 'C:/ProgramData';
  const meta = path.join(pd, 'Riot Games', 'Metadata', 'league_of_legends.live');
  try {
    const yamls = fs.readdirSync(meta).filter((f) => f.endsWith('.yaml'));
    yamls.sort((a, b) => (b.includes('product_settings') ? 1 : 0) - (a.includes('product_settings') ? 1 : 0));
    for (const y of yamls) {
      for (const c of parseProductSettings(fs.readFileSync(path.join(meta, y), 'utf8'))) {
        const r = testa(c, 'product_settings.yaml');
        if (r) return r;
      }
    }
  } catch { /* sem metadata */ }
  try {
    const t = tirarBom(fs.readFileSync(path.join(pd, 'Riot Games', 'RiotClientInstalls.json'), 'utf8')).texto;
    for (const c of candidatosDeRiotInstalls(JSON.parse(t))) {
      const r = testa(c, 'RiotClientInstalls.json');
      if (r) return r;
    }
  } catch { /* sem RiotClientInstalls */ }
  for (const c of candidatosPadrao()) {
    const r = testa(c, 'caminho padrao');
    if (r) return r;
  }
  throw new LolErro('nao achei a pasta do LoL. Use --pasta "<pasta do League of Legends>".', 1, { tentados: [...new Set(tentados)] });
}

// ---------------------------------------------------------------- leitura de arquivos

// Le como UTF-8 e diz se o arquivo sobrevive a ida e volta sem perder bytes.
// UTF-16 ou bytes invalidos em UTF-8 virariam lixo ao regravar: o aplicar se recusa a mexer nesses.
export function lerTextoSeguro(p) {
  if (!fs.existsSync(p)) return null;
  const buf = fs.readFileSync(p);
  if ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff)) {
    return { texto: '', problema: 'arquivo em UTF-16; regrave em UTF-8 antes de editar' };
  }
  const texto = buf.toString('utf8');
  if (!Buffer.from(texto, 'utf8').equals(buf)) return { texto, problema: 'bytes invalidos em UTF-8 (seria corrompido ao regravar)' };
  if (texto.includes('\u0000')) return { texto, problema: 'arquivo com bytes nulos (binario ou corrompido)' };
  return { texto, problema: null };
}

export function carregarDocs(config, { tolerante = false } = {}) {
  const c = caminhosConfig(config);
  const problemas = {};
  const ler = (k, p, parse) => {
    const r = lerTextoSeguro(p);
    if (!r) return null;
    if (r.problema) problemas[k] = r.problema;
    if (r.problema && r.problema.includes('UTF-16')) return null;
    try {
      return parse(r.texto);
    } catch (e) {
      if (!tolerante) throw e;
      problemas[k] = e.message;
      return null;
    }
  };
  return {
    caminhos: c,
    json: ler('json', c.jsonPath, parsePersisted),
    ini: ler('ini', c.iniPath, parseIni),
    cfg: ler('cfg', c.cfgPath, parseIni),
    problemas,
  };
}

function infoArquivo(p, doc, extra = {}) {
  if (!fs.existsSync(p)) return { existe: false };
  return { existe: true, bom: !!doc?.bom, eol: doc?.eol === '\r\n' ? 'CRLF' : 'LF', somenteLeitura: estaSomenteLeitura(p), ...extra };
}

// ---------------------------------------------------------------- comandos

function contexto(opts) {
  const loc = localizar({ pasta: opts.pasta, programData: opts.programData });
  return { ...loc, ...caminhosConfig(loc.config) };
}

export function cmdLocalizar(opts = {}, deps = {}) {
  const ctx = contexto(opts);
  const detectar = deps.detectarJogo || detectarJogoAberto;
  const jogo = detectar();
  return {
    ok: true,
    config: ctx.config,
    install: ctx.install,
    fonte: ctx.fonte,
    jsonPath: fs.existsSync(ctx.jsonPath) ? ctx.jsonPath : null,
    iniPath: fs.existsSync(ctx.iniPath) ? ctx.iniPath : null,
    cfgPath: fs.existsSync(ctx.cfgPath) ? ctx.cfgPath : null,
    somenteLeitura: estaSomenteLeitura(ctx.jsonPath),
    jogoAberto: jogo.abertos.length > 0,
    processos: jogo.abertos,
    processoVerificado: jogo.verificado,
  };
}

export function cmdLer(opts = {}) {
  const ctx = contexto(opts);
  const docs = carregarDocs(ctx.config, { tolerante: true });
  const avisos = [];
  const bindsJson = docs.json ? persistedSecao(docs.json.dados, JSON_ARQ_INPUT, SECAO_BINDS) || {} : null;
  const bindsIni = docs.ini ? iniSecao(docs.ini, SECAO_BINDS) || {} : null;
  for (const [k, prob] of Object.entries(docs.problemas)) avisos.push(`${NOMES[k]}: ${prob}. O aplicar nao vai mexer nele.`);
  if (!docs.json && !docs.problemas.json) avisos.push('PersistedSettings.json nao existe (nuvem desligada ou jogo nunca aberto).');
  if (!docs.ini && !docs.problemas.ini) avisos.push('input.ini nao existe.');
  if (!docs.cfg && !docs.problemas.cfg) avisos.push('game.cfg nao existe.');
  if (docs.json && !docs.json.formatoPadrao) avisos.push('PersistedSettings.json fora do formato padrao (indentacao 4); ao aplicar sera reescrito no formato padrao.');

  const cfgSecoes = docs.cfg ? iniSecoes(docs.cfg) : {};
  const jsonGame = docs.json ? persistedSecoes(docs.json.dados, JSON_ARQ_GAME) : {};
  const gameCfg = {};
  const difConfig = [];
  for (const s of SECOES_RELEVANTES) {
    if (cfgSecoes[s]) gameCfg[s] = cfgSecoes[s];
    if (docs.json && docs.cfg && (cfgSecoes[s] || jsonGame[s])) {
      for (const d of diferencas(jsonGame[s] || {}, cfgSecoes[s] || {}, 'json', 'cfg')) {
        if (d.json != null && d.cfg != null) difConfig.push({ secao: s, ...d });
      }
    }
  }
  const duplicadas = [
    ...(docs.ini ? iniDuplicadas(docs.ini).map((d) => ({ arquivo: NOMES.ini, ...d })) : []),
    ...(docs.cfg ? iniDuplicadas(docs.cfg).map((d) => ({ arquivo: NOMES.cfg, ...d })) : []),
  ];
  if (duplicadas.length) avisos.push(`${duplicadas.length} chave(s) duplicada(s) nos .ini/.cfg.`);

  return {
    ok: true,
    config: ctx.config,
    arquivos: {
      json: infoArquivo(docs.caminhos.jsonPath, docs.json, docs.json ? { formatoPadrao: docs.json.formatoPadrao } : {}),
      ini: infoArquivo(docs.caminhos.iniPath, docs.ini),
      cfg: infoArquivo(docs.caminhos.cfgPath, docs.cfg),
    },
    versao: {
      json: docs.json ? persistedObter(docs.json.dados, JSON_ARQ_GAME, 'General', 'CfgVersion') ?? null : null,
      cfg: docs.cfg ? iniObter(docs.cfg, 'General', 'CfgVersion') ?? null : null,
    },
    binds: { json: bindsJson, ini: bindsIni },
    totalEventos: { json: bindsJson ? Object.keys(bindsJson).length : 0, ini: bindsIni ? Object.keys(bindsIni).length : 0 },
    diferencasBinds: bindsJson && bindsIni ? diferencas(bindsJson, bindsIni, 'json', 'ini').map(({ chave, ...r }) => ({ evento: chave, ...r })) : [],
    conflitos: { json: bindsJson ? acharConflitos(bindsJson) : [], ini: bindsIni ? acharConflitos(bindsIni) : [] },
    gameCfg,
    diferencasConfig: difConfig,
    duplicadas,
    avisos,
  };
}

export function lerPlano(arquivo) {
  if (!arquivo) throw new LolErro('falta --plano <arquivo.json>.');
  if (!fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) throw new LolErro(`plano nao encontrado: ${arquivo}`);
  if (fs.statSync(arquivo).size > 1024 * 1024) throw new LolErro('plano grande demais (mais de 1 MB); nao parece um plano.');
  let plano;
  try {
    plano = JSON.parse(tirarBom(fs.readFileSync(arquivo, 'utf8')).texto);
  } catch {
    // sem e.message: o erro do JSON.parse cita um trecho do arquivo, e --plano pode apontar
    // para um arquivo que nao deve aparecer na saida.
    throw new LolErro('plano nao e JSON valido (confira aspas, virgulas e chaves).');
  }
  return plano;
}

function carimbo(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const RE_BACKUP = /^\d{8}-\d{6}(-\d+)?$/;

// Erros de arquivo em uso/sem permissao contam como "bloqueado" (codigo 2).
const ERROS_BLOQUEIO = new Set(['EBUSY', 'EPERM', 'EACCES']);
const codigoDoErro = (e) => (e instanceof LolErro ? e.codigo : ERROS_BLOQUEIO.has(e?.code) ? 2 : 1);

function esperar(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// Escrita atomica: grava num temporario na mesma pasta, fsync, e troca pelo rename.
// Se algo falhar, o arquivo original fica intacto (nunca truncado pela metade).
// No Windows o rename pode falhar por instantes (antivirus/indexador): tenta de novo.
export function escreverAtomico(p, dados) {
  const dir = path.dirname(p);
  const tmp = path.join(dir, `.${path.basename(p)}.tunar-${process.pid}-${Date.now()}.tmp`);
  let fd;
  try {
    fd = fs.openSync(tmp, 'wx');
    fs.writeSync(fd, typeof dados === 'string' ? Buffer.from(dados, 'utf8') : dados);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = undefined;
    for (let tentativa = 1; ; tentativa++) {
      try {
        fs.renameSync(tmp, p);
        break;
      } catch (e) {
        if (tentativa >= 10 || !ERROS_BLOQUEIO.has(e.code)) throw e;
        esperar(100);
      }
    }
  } catch (e) {
    if (fd !== undefined) try { fs.closeSync(fd); } catch { /* ignora */ }
    try { fs.rmSync(tmp, { force: true }); } catch { /* ignora */ }
    throw e;
  }
}

export function criarBackup(ctx, agora = new Date(), motivo = 'aplicar') {
  const raiz = path.join(ctx.install, PASTA_BACKUP);
  const base = carimbo(agora);
  let nome = base;
  for (let i = 2; fs.existsSync(path.join(raiz, nome)); i++) nome = `${base}-${i}`;
  const dir = path.join(raiz, nome);
  try {
    fs.mkdirSync(dir, { recursive: true });
    const arquivos = [];
    const ausentes = [];
    const somenteLeitura = {};
    for (const p of [ctx.jsonPath, ctx.iniPath, ctx.cfgPath]) {
      const n = path.basename(p);
      if (!fs.existsSync(p)) { ausentes.push(n); continue; }
      const copia = path.join(dir, n);
      fs.copyFileSync(p, copia);
      // copia nao herda somente leitura para nao travar o backup
      if (estaSomenteLeitura(copia)) definirSomenteLeitura(copia, false);
      if (!fs.readFileSync(copia).equals(fs.readFileSync(p))) throw new LolErro(`copia de ${n} saiu diferente do original`);
      arquivos.push(n);
      somenteLeitura[n] = estaSomenteLeitura(p);
    }
    fs.writeFileSync(path.join(dir, 'manifesto.json'), JSON.stringify({ criadoEm: agora.toISOString(), motivo, arquivos, ausentes, somenteLeitura }, null, 2));
    return { nome, dir, arquivos, ausentes, somenteLeitura };
  } catch (e) {
    throw new LolErro(`nao consegui criar o backup em ${raiz} (${e.code || e.message}). Nada foi alterado.`, codigoDoErro(e));
  }
}

function exigirJogoFechado(opts, deps) {
  if (opts.ignorarProcesso) return { abertos: [], verificado: false, ignorado: true };
  const jogo = (deps.detectarJogo || detectarJogoAberto)();
  if (jogo.abertos.length) {
    throw new LolErro(`feche o LoL e o cliente antes (aberto: ${jogo.abertos.join(', ')}).`, 2, { processos: jogo.abertos });
  }
  if (!jogo.verificado) {
    throw new LolErro('nao consegui verificar se o LoL esta aberto (tasklist falhou). Nada foi alterado. Confirme com o usuario que o jogo e o cliente estao fechados e tente de novo.', 2, { processos: [] });
  }
  return jogo;
}

function lerManifesto(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, 'manifesto.json'), 'utf8')) || {}; } catch { return {}; }
}

// Volta a pasta Config ao conteudo de um backup: arquivos do backup sao regravados (atomico),
// arquivos que nao existiam no backup (manifesto.ausentes) sao apagados, e o somente leitura
// volta ao que estava. Continua mesmo se um arquivo falhar; devolve o resultado por arquivo.
export function reverterParaBackup(ctx, dir, manifesto = lerManifesto(dir), deps = {}) {
  const gravar = deps.escreverArquivo || escreverAtomico;
  const resultado = [];
  for (const n of Object.values(NOMES)) {
    const destino = acharArquivo(ctx.config, n) || path.join(ctx.config, n);
    const origem = acharArquivo(dir, n);
    try {
      if (origem) {
        const conteudo = fs.readFileSync(origem);
        if (fs.existsSync(destino) && estaSomenteLeitura(destino)) definirSomenteLeitura(destino, false);
        gravar(destino, conteudo);
        if (estaSomenteLeitura(destino)) definirSomenteLeitura(destino, false);
        if (manifesto.somenteLeitura?.[path.basename(origem)]) definirSomenteLeitura(destino, true);
        resultado.push({ arquivo: n, acao: 'restaurado', ok: fs.readFileSync(destino).equals(conteudo), somenteLeitura: estaSomenteLeitura(destino) });
      } else if ((manifesto.ausentes || []).some((a) => igual(a, n)) && fs.existsSync(destino)) {
        if (estaSomenteLeitura(destino)) definirSomenteLeitura(destino, false);
        fs.rmSync(destino);
        resultado.push({ arquivo: n, acao: 'removido (nao existia no backup)', ok: !fs.existsSync(destino) });
      }
    } catch (e) {
      resultado.push({ arquivo: n, acao: 'falhou', ok: false, erro: e.code || e.message });
    }
  }
  return resultado;
}

export function cmdAplicar(opts = {}, deps = {}) {
  const plano = deps.plano || lerPlano(opts.plano);
  const val = validarPlano(plano);
  if (!val.ok) throw new LolErro('plano invalido.', 1, { erros: val.erros });
  const travar = plano.travar !== false;
  const ctx = contexto(opts);
  const docs = carregarDocs(ctx.config);
  const avisos = [];
  if (!docs.json) avisos.push('PersistedSettings.json nao existe: so input.ini/game.cfg serao editados.');
  if (docs.json && !docs.json.formatoPadrao) avisos.push('PersistedSettings.json sera reescrito no formato padrao (indentacao 4).');
  // input.ini / game.cfg ausentes: cria se o plano precisar
  if (!docs.ini && (plano.binds || plano.input)) docs.ini = { linhas: [], eol: docs.json?.eol || '\r\n', bom: false, novo: true };
  if (!docs.cfg && plano.config) docs.cfg = { linhas: [], eol: '\r\n', bom: false, novo: true };

  const mudancas = aplicarPlanoEmDocs(docs, plano);
  const novos = {
    json: docs.json ? serializarPersisted(docs.json.dados, docs.json) : null,
    ini: docs.ini ? serializarIni(docs.ini) : null,
    cfg: docs.cfg ? serializarIni(docs.cfg) : null,
  };
  const mudou = (k) => mudancas.some((m) => m.arquivo === NOMES[k]);
  const ruins = Object.keys(docs.problemas).filter(mudou);
  if (ruins.length) {
    throw new LolErro(`nao vou editar ${ruins.map((k) => NOMES[k]).join(', ')}: ${ruins.map((k) => docs.problemas[k]).join('; ')}. Nada foi alterado.`, 1);
  }

  if (!opts.confirmar) {
    return {
      ok: true,
      simulacao: true,
      config: ctx.config,
      travar,
      mudancas,
      arquivosAlterados: Object.keys(NOMES).filter(mudou).map((k) => NOMES[k]),
      conflitosDepois: docs.json ? acharConflitos(persistedSecao(docs.json.dados, JSON_ARQ_INPUT, SECAO_BINDS) || {})
        : acharConflitos((docs.ini && iniSecao(docs.ini, SECAO_BINDS)) || {}),
      avisos,
    };
  }

  const jogo = exigirJogoFechado(opts, deps);
  if (jogo.ignorado) avisos.push('checagem de processo ignorada (--ignorar-processo, so para teste).');
  const backup = criarBackup(ctx, deps.agora ? deps.agora() : new Date(), 'aplicar');
  const caminho = { json: ctx.jsonPath, ini: ctx.iniPath, cfg: ctx.cfgPath };
  const gravar = deps.escreverArquivo || escreverAtomico;
  let atual = null;
  try {
    for (const k of Object.keys(NOMES)) {
      if (!mudou(k) || novos[k] == null) continue;
      atual = k;
      if (estaSomenteLeitura(caminho[k])) definirSomenteLeitura(caminho[k], false);
      gravar(caminho[k], novos[k]);
    }
    atual = null;
  } catch (e) {
    // Desfaz tudo: os 3 arquivos voltam ao backup (inclusive o estado de somente leitura).
    const reversao = reverterParaBackup(ctx, backup.dir, lerManifesto(backup.dir));
    const voltou = reversao.every((r) => r.ok);
    throw new LolErro(
      `falha ao gravar ${atual ? NOMES[atual] : 'arquivo'} (${e.code || e.message}). ` +
      (voltou ? `Nada ficou alterado: tudo voltou ao backup ${backup.nome}.`
        : `ATENCAO: nem tudo voltou sozinho. Rode: restaurar --backup ${backup.nome}`),
      codigoDoErro(e), { backup: backup.nome, reversao, revertido: voltou });
  }
  // ini/cfg voltam ao estado anterior de somente leitura; o JSON segue "travar".
  // Falha aqui nao desfaz a gravacao (que deu certo): vira aviso.
  const roAntes = backup.somenteLeitura || {};
  const travaArquivo = (p, ligar) => {
    try { if (fs.existsSync(p) && estaSomenteLeitura(p) !== ligar) definirSomenteLeitura(p, ligar); } catch (e) { avisos.push(`nao consegui ${ligar ? 'travar' : 'destravar'} ${path.basename(p)}: ${e.message}`); }
  };
  for (const k of ['ini', 'cfg']) if (roAntes[path.basename(caminho[k])]) travaArquivo(caminho[k], true);
  travaArquivo(caminho.json, travar);

  let verificacao;
  try {
    verificacao = verificarPlano(carregarDocs(ctx.config), plano);
  } catch (e) {
    verificacao = { ok: false, falhas: [{ erro: `releitura falhou: ${e.message}` }] };
  }
  if (!verificacao.ok) avisos.push(`verificacao falhou; para voltar ao estado anterior rode: restaurar --backup ${backup.nome}`);
  return {
    ok: verificacao.ok,
    simulacao: false,
    config: ctx.config,
    backup: backup.nome,
    mudancas,
    somenteLeitura: estaSomenteLeitura(caminho.json),
    verificacao,
    avisos,
  };
}

// Ordem: mais novo primeiro; sufixo -N comparado como numero (-10 depois de -9).
const chaveBackup = (n) => { const m = n.match(/^(\d{8}-\d{6})(?:-(\d+))?$/); return [m[1], Number(m[2] || 1)]; };

export function listarBackups(install) {
  const raiz = path.join(install, PASTA_BACKUP);
  if (!fs.existsSync(raiz)) return [];
  return fs.readdirSync(raiz, { withFileTypes: true })
    .filter((e) => e.isDirectory() && RE_BACKUP.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => {
      const [da, na] = chaveBackup(a);
      const [db, nb] = chaveBackup(b);
      return da === db ? nb - na : (da < db ? 1 : -1);
    })
    .map((nome) => {
      const man = lerManifesto(path.join(raiz, nome));
      let arquivos = man.arquivos;
      if (!Array.isArray(arquivos)) {
        try { arquivos = fs.readdirSync(path.join(raiz, nome)).filter((f) => f !== 'manifesto.json'); } catch { arquivos = []; }
      }
      return { nome, criadoEm: man.criadoEm || null, motivo: man.motivo || null, arquivos };
    });
}

export function cmdRestaurar(opts = {}, deps = {}) {
  const ctx = contexto(opts);
  const backups = listarBackups(ctx.install);
  if (!opts.backup) return { ok: true, config: ctx.config, backups };
  if (opts.backup === 'ultimo' && !backups.length) throw new LolErro('nao ha backups para restaurar.');
  const nome = opts.backup === 'ultimo' ? backups[0].nome : opts.backup;
  if (!RE_BACKUP.test(nome)) throw new LolErro('nome de backup invalido (formato AAAAMMDD-HHMMSS ou "ultimo"). Rode "restaurar" sem --backup para listar.');
  const dir = path.join(ctx.install, PASTA_BACKUP, nome);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new LolErro(`backup nao existe: ${nome}`);
  exigirJogoFechado(opts, deps);
  const man = lerManifesto(dir);
  if (!Object.values(NOMES).some((n) => acharArquivo(dir, n))) throw new LolErro(`backup ${nome} esta vazio; nada a restaurar.`);
  const antes = criarBackup(ctx, deps.agora ? deps.agora() : new Date(), `antes-de-restaurar-${nome}`);
  const restaurados = reverterParaBackup(ctx, dir, man, deps);
  if (!restaurados.every((r) => r.ok)) {
    // restauracao pela metade: volta tudo ao estado de antes (backup recem-criado)
    const reversao = reverterParaBackup(ctx, antes.dir, lerManifesto(antes.dir));
    const voltou = reversao.every((r) => r.ok);
    const falhou = restaurados.filter((r) => !r.ok);
    throw new LolErro(
      `falha ao restaurar ${falhou.map((r) => `${r.arquivo} (${r.erro || 'conteudo diferente'})`).join(', ')}. ` +
      (voltou ? `Nada mudou: os arquivos voltaram ao estado de antes (backup ${antes.nome}).`
        : `ATENCAO: estado misturado. Tente de novo: restaurar --backup ${antes.nome}`),
      falhou.some((r) => ERROS_BLOQUEIO.has(r.erro)) ? 2 : 1, { restaurados, reversao, backupAntes: antes.nome, revertido: voltou });
  }
  return { ok: true, config: ctx.config, restaurado: nome, backupAntes: antes.nome, restaurados };
}

export function cmdTravar(opts = {}, ligar = true) {
  const ctx = contexto(opts);
  if (!fs.existsSync(ctx.jsonPath)) throw new LolErro('PersistedSettings.json nao existe.');
  const atual = definirSomenteLeitura(ctx.jsonPath, ligar);
  return { ok: true, arquivo: ctx.jsonPath, somenteLeitura: atual };
}

// ---------------------------------------------------------------- atualizar

// Regra (verificada em 11/12/2026 na pagina de tags de notas): ddragon "16.24.1" = patch 26.24.
// Temporada exibida = major do ddragon + 10 (15.x = 2025 = 25.x; 16.x = 2026 = 26.x); patch = minor.
// Slug das notas: patch-26-24-notes; em 2026 sem zero a esquerda (patch-26-9-notes),
// em 2025 houve com zero (patch-25-09-notes) - por isso a confirmacao na pagina de tags.
export function patchDeDdragon(versao) {
  const m = String(versao).match(/^(\d+)\.(\d+)/);
  if (!m) throw new LolErro(`versao ddragon inesperada: ${versao}`);
  const temporada = Number(m[1]) + 10;
  const patch = Number(m[2]);
  const pad = String(patch).padStart(2, '0');
  const slugs = [...new Set([`patch-${temporada}-${patch}-notes`, `patch-${temporada}-${pad}-notes`])];
  return { ddragon: versao, temporada, patch, exibido: `${temporada}.${pad}`, slugs, urls: slugs.map((s) => `${NOTAS_BASE}${s}/`) };
}

export async function cmdAtualizar(opts = {}, deps = {}) {
  const f = deps.fetch || globalThis.fetch;
  const timeout = deps.timeoutMs || TIMEOUT_REDE_MS;
  let versoes;
  try {
    const r = await f(DDRAGON_URL, { signal: AbortSignal.timeout(timeout) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    versoes = await r.json();
  } catch (e) {
    throw new LolErro(`sem rede ou ddragon fora do ar (${e.message}).`, 1);
  }
  if (!Array.isArray(versoes) || !versoes.length) throw new LolErro('resposta do ddragon inesperada.');
  const info = patchDeDdragon(versoes[0]);
  let confirmado = false;
  let notasUrl = info.urls[0];
  try {
    const r = await f(TAGS_URL, { signal: AbortSignal.timeout(timeout) });
    if (r.ok) {
      const html = await r.text();
      const achado = info.slugs.find((s) => html.includes(s));
      if (achado) { confirmado = true; notasUrl = `${NOTAS_BASE}${achado}/`; }
    }
  } catch { /* sem confirmacao */ }
  return {
    ok: true,
    ddragon: info.ddragon,
    patch: info.exibido,
    regra: 'temporada = major do ddragon + 10; patch = minor (ddragon 16.24.1 = patch 26.24)',
    notasUrl,
    confirmado,
    ...(confirmado ? {} : { alternativas: info.urls, paginaTags: TAGS_URL }),
  };
}

// ---------------------------------------------------------------- CLI

export const AJUDA = `lolcfg.mjs - configuracoes do League of Legends (saida JSON no stdout)

Comandos:
  localizar [--pasta X]                       acha a pasta Config e diz se o jogo esta aberto
  ler [--pasta X]                             resumo: binds, diferencas JSON x ini, conflitos, game.cfg
  aplicar --plano plano.json [--pasta X]      simulacao (mostra as mudancas, nao escreve)
  aplicar --plano plano.json --confirmar      escreve (recusa com jogo aberto; faz backup; trava o JSON)
  restaurar [--pasta X]                       lista backups
  restaurar --backup AAAAMMDD-HHMMSS|ultimo   restaura um backup (faz backup do estado atual antes)
  fechar                                      fecha o cliente do LoL (nunca uma partida em andamento)
  travar | destravar [--pasta X]              liga/desliga somente leitura no PersistedSettings.json
  atualizar                                   patch atual (ddragon) e URL das notas

Opcoes:
  --pasta X            pasta do League of Legends (ou a propria Config)
  --ignorar-processo   SO PARA TESTE: pula a checagem de jogo aberto
  --json               saida JSON (padrao)
  --ajuda, -h          esta ajuda

Codigos de saida: 0 ok, 1 erro, 2 jogo/cliente aberto ou arquivo bloqueado/em uso.
Se uma gravacao falhar no meio, os 3 arquivos voltam sozinhos ao backup.

Exemplo de plano.json:
{
  "travar": true,
  "binds": {
    "evtCastSpell1": "[q]",
    "evtCastAvatarSpell1": "[d]",
    "evtChampMasteryDisplay": "[Ctrl][6]",
    "evtShowScoreBoard": "[o]",
    "evtSelectSelf": "[F1],[<Unbound>]"
  },
  "config": {
    "General": { "WindowMode": "2" },
    "Performance": { "FrameCapType": "10" }
  },
  "input": {
    "Quickbinds": { "evtCastSpell1smart": "1" }
  }
}
"binds" = secao GameEvents (JSON + input.ini). "config" = game.cfg + JSON Game.cfg.
"input" = outras secoes do Input.ini (Quickbinds = modo de cast, HUDEvents, ShopEvents...).
Regras do plano: eventos comecam com evt ou evnt; teclas sempre entre colchetes
("[q]", "[Shift][d]", "[Button 3]", "[<Unbound>]"; varias separadas por virgula: "[Button 4],[\`]");
valores de config sao texto ("0", "1", "2").
`;

export function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    let embutido;
    const ig = a.startsWith('--') ? a.indexOf('=') : -1;
    if (ig > 0) { embutido = a.slice(ig + 1); a = a.slice(0, ig); }
    const prox = () => {
      const v = embutido !== undefined ? embutido : argv[++i];
      if (v === undefined || v === '' || (embutido === undefined && v.startsWith('--'))) throw new LolErro(`falta valor para ${a}`);
      return v;
    };
    const semValor = ['--confirmar', '--ignorar-processo', '--json', '--ajuda', '--help'];
    if (embutido !== undefined && semValor.includes(a)) throw new LolErro(`${a} nao aceita valor (use so ${a}).`);
    if (a === '--pasta') opts.pasta = prox();
    else if (a === '--plano') opts.plano = prox();
    else if (a === '--backup') opts.backup = prox();
    else if (a === '--confirmar') opts.confirmar = true;
    else if (a === '--ignorar-processo') opts.ignorarProcesso = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--ajuda' || a === '-h' || a === '--help') opts.ajuda = true;
    else if (a.startsWith('--')) throw new LolErro(`opcao desconhecida: ${a}`);
    else opts._.push(a);
  }
  return opts;
}

// ---------------------------------------------------------------- fechar cliente
// Fecha so o cliente (LeagueClient*). Partida em andamento (League of Legends.exe) NUNCA e fechada:
// sair no meio do jogo da punicao por abandono.
export const PROCESSOS_CLIENTE = ['LeagueClientUx.exe', 'LeagueClientUxRender.exe', 'LeagueClient.exe'];
export function fecharClienteWin() {
  for (const nome of PROCESSOS_CLIENTE) {
    try { execFileSync(exeSistema('taskkill'), ['/IM', nome, '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); } catch { /* nao estava aberto */ }
  }
}
export function cmdFechar(opts = {}, deps = {}) {
  const detectar = deps.detectarJogo || detectarJogoAberto;
  const antes = detectar();
  if (!antes.verificado) throw new LolErro('nao consegui verificar os processos do LoL. Nada foi fechado.', 2, { processos: [] });
  if (antes.abertos.includes('League of Legends.exe')) {
    throw new LolErro('partida em andamento: nao vou fechar (daria punicao por abandono). Espere a partida acabar.', 2, { processos: antes.abertos, partida: true });
  }
  if (antes.abertos.length === 0) return { ok: true, fechados: [], jaFechado: true };
  (deps.fecharCliente || (process.platform === 'win32' ? fecharClienteWin : () => {}))();
  const depois = detectar();
  if (depois.abertos.length) throw new LolErro(`nao consegui fechar: ${depois.abertos.join(', ')}. Feche pela bandeja do Windows.`, 2, { processos: depois.abertos });
  return { ok: true, fechados: antes.abertos, jaFechado: false };
}

export async function executar(argv, deps = {}) {
  const opts = parseArgs(argv);
  const cmd = opts._[0];
  if (opts.ajuda || !cmd) return { codigo: opts.ajuda ? 0 : 1, saida: { ok: !!opts.ajuda, ajuda: AJUDA }, msg: opts.ajuda ? null : 'informe um comando (--ajuda).' };
  switch (cmd) {
    case 'localizar': return { codigo: 0, saida: cmdLocalizar(opts, deps) };
    case 'ler': return { codigo: 0, saida: cmdLer(opts, deps) };
    case 'aplicar': {
      const r = cmdAplicar(opts, deps);
      return { codigo: r.ok ? 0 : 1, saida: r, msg: r.simulacao ? `simulacao: ${r.mudancas.length} mudanca(s). Nada foi escrito.` : (r.ok ? `aplicado. Backup ${r.backup}.` : 'aplicado, mas a verificacao falhou.') };
    }
    case 'restaurar': {
      const r = cmdRestaurar(opts, deps);
      return { codigo: r.ok ? 0 : 1, saida: r, msg: r.restaurado ? `restaurado ${r.restaurado}.` : `${r.backups.length} backup(s).` };
    }
    case 'fechar': {
      const r = cmdFechar(opts, deps);
      return { codigo: 0, saida: r, msg: r.jaFechado ? 'LoL ja estava fechado.' : `fechado: ${r.fechados.join(', ')}.` };
    }
    case 'travar': return { codigo: 0, saida: cmdTravar(opts, true), msg: 'JSON travado (somente leitura).' };
    case 'destravar': return { codigo: 0, saida: cmdTravar(opts, false), msg: 'JSON destravado.' };
    case 'atualizar': {
      const r = await cmdAtualizar(opts, deps);
      return { codigo: 0, saida: r, msg: `patch ${r.patch}${r.confirmado ? '' : ' (URL nao confirmada)'}.` };
    }
    default: throw new LolErro(`comando desconhecido: ${cmd} (--ajuda).`);
  }
}

async function main() {
  let r;
  try {
    r = await executar(process.argv.slice(2));
  } catch (e) {
    const codigo = codigoDoErro(e);
    process.stdout.write(JSON.stringify({ ok: false, erro: e.message, codigo, ...(e.extra || {}) }, null, 2) + '\n');
    process.stderr.write(`erro: ${e.message}\n`);
    process.exitCode = codigo;
    return;
  }
  process.stdout.write(JSON.stringify(r.saida, null, 2) + '\n');
  if (r.msg) process.stderr.write(r.msg + '\n');
  process.exitCode = r.codigo;
}

function mesmoArquivo(a, b) {
  try {
    const ra = fs.realpathSync(a);
    const rb = fs.realpathSync(b);
    return process.platform === 'win32' ? ra.toLowerCase() === rb.toLowerCase() : ra === rb;
  } catch {
    return path.resolve(a) === path.resolve(b);
  }
}

const ehPrincipal = !!process.argv[1] && mesmoArquivo(process.argv[1], fileURLToPath(import.meta.url));
if (ehPrincipal) main();
