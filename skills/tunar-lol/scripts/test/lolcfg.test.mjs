// Testes do lolcfg.mjs. Rodar em scripts/: node --test
// Usa so fixtures ficticias copiadas para uma pasta temporaria (os.tmpdir()).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as L from '../lolcfg.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(AQUI, 'fixtures', 'instalacao');
const SCRIPT = path.join(AQUI, '..', 'lolcfg.mjs');
const semJogo = () => ({ abertos: [], verificado: true });
const comJogo = () => ({ abertos: ['LeagueClientUx.exe'], verificado: true });

function copiaTemp() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'tunar-lol-teste-'));
  const inst = path.join(base, 'League of Legends');
  fs.cpSync(FIXTURE, inst, { recursive: true });
  return { base, inst, cfgDir: path.join(inst, 'Config') };
}

function limpar(base) {
  const destravarTudo = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) destravarTudo(p);
      else if (L.estaSomenteLeitura(p)) L.definirSomenteLeitura(p, false);
    }
  };
  try { destravarTudo(base); } catch { /* ignora */ }
  fs.rmSync(base, { recursive: true, force: true });
}

const ler = (p) => fs.readFileSync(p, 'utf8');
const lerFix = (n) => ler(path.join(FIXTURE, 'Config', n));

describe('INI', () => {
  test('parse/serialize preserva bytes (LF e CRLF)', () => {
    for (const n of ['input.ini', 'game.cfg']) {
      const t = lerFix(n);
      assert.equal(L.serializarIni(L.parseIni(t)), t);
    }
    assert.equal(L.parseIni(lerFix('game.cfg')).eol, '\r\n');
    assert.equal(L.parseIni(lerFix('input.ini')).eol, '\n');
  });

  test('BOM e quebra final preservados', () => {
    const t = '\ufeff[A]\r\nx=1\r\n';
    const d = L.parseIni(t);
    assert.equal(d.bom, true);
    assert.equal(L.serializarIni(d), t);
  });

  test('le valores com crase, Unbound e varias teclas', () => {
    const d = L.parseIni(lerFix('input.ini'));
    assert.equal(L.iniObter(d, 'GameEvents', 'evtPetMoveClick'), '[Button 4],[`]');
    assert.equal(L.iniObter(d, 'gameevents', 'EVTSELECTSELF'), '[F1],[<Unbound>]');
    assert.equal(L.iniObter(d, 'Quickbinds', 'evtCastSpell1smart'), '1');
  });

  test('duplicadas sao relatadas', () => {
    const dup = L.iniDuplicadas(L.parseIni(lerFix('input.ini')));
    assert.equal(dup.length, 1);
    assert.equal(dup[0].chave, 'evtCastSpell2');
    assert.equal(dup[0].linhas.length, 2);
  });

  test('definir: troca so a linha, chave nova no fim da secao, secao nova no fim', () => {
    const orig = lerFix('input.ini');
    const d = L.parseIni(orig);
    assert.deepEqual(L.iniDefinir(d, 'GameEvents', 'evtCastSpell1', '[a]'), { antes: '[q]', depois: '[a]' });
    assert.equal(L.iniDefinir(d, 'GameEvents', 'evtCastSpell3', '[e]'), null);
    L.iniDefinir(d, 'GameEvents', 'evtNovoEvento', '[k]');
    L.iniDefinir(d, 'SecaoNova', 'Chave', '7');
    L.iniDefinir(d, 'GameEvents', 'evtCastSpell2', '[z]');
    const out = L.serializarIni(d).split('\n');
    const o = orig.split('\n');
    // linhas nao tocadas iguais e na mesma ordem
    assert.equal(out[0], '[GameEvents]');
    assert.equal(out[1], o[1]);
    assert.equal(out[2], 'evtCastSpell1=[a]');
    // chave nova antes da linha em branco que separa as secoes
    const iNovo = out.indexOf('evtNovoEvento=[k]');
    assert.equal(out[iNovo + 1], '');
    assert.equal(out[iNovo + 2], '[Quickbinds]');
    assert.deepEqual(out.slice(-2), ['[SecaoNova]', 'Chave=7']);
    // duplicada: fica uma so linha, com o valor novo
    assert.equal(out.filter((l) => l === 'evtCastSpell2=[z]').length, 1);
    assert.equal(out.length, o.length + 2);
  });

  test('definir em CRLF mantem CRLF', () => {
    const d = L.parseIni(lerFix('game.cfg'));
    L.iniDefinir(d, 'General', 'WindowMode', '2');
    L.iniDefinir(d, 'Performance', 'NovaChave', '1');
    const s = L.serializarIni(d);
    assert.ok(!/[^\r]\n/.test(s));
    assert.ok(s.includes('WindowMode=2\r\n'));
    assert.ok(s.includes('EnableHUDAnimations=1\r\nNovaChave=1\r\n[Volume]'));
    assert.ok(s.includes('; comentario de teste'));
  });
});

describe('PersistedSettings.json', () => {
  test('fixture esta no formato padrao (indentacao 4, LF)', () => {
    const p = L.parsePersisted(lerFix('PersistedSettings.json'));
    assert.equal(p.formatoPadrao, true);
    assert.equal(p.bom, false);
    assert.equal(p.eol, '\n');
    assert.equal(L.serializarPersisted(p.dados, p), lerFix('PersistedSettings.json'));
  });

  test('BOM + CRLF + quebra final: le e grava igual', () => {
    const t = '\ufeff' + lerFix('PersistedSettings.json').replace(/\n/g, '\r\n') + '\r\n';
    const p = L.parsePersisted(t);
    assert.equal(p.bom, true);
    assert.equal(p.eol, '\r\n');
    assert.equal(p.quebraFinal, true);
    assert.equal(p.formatoPadrao, true);
    assert.equal(L.serializarPersisted(p.dados, p), t);
  });

  test('definir: valores string, cria secao quando falta', () => {
    const p = L.parsePersisted(lerFix('PersistedSettings.json'));
    assert.deepEqual(L.persistedDefinir(p.dados, 'Game.cfg', 'General', 'WindowMode', 2), { antes: '0', depois: '2' });
    L.persistedDefinir(p.dados, 'Game.cfg', 'Volume', 'MasterVolume', '0.3');
    assert.equal(L.persistedObter(p.dados, 'Game.cfg', 'Volume', 'MasterVolume'), '0.3');
    assert.equal(typeof L.persistedObter(p.dados, 'Game.cfg', 'General', 'WindowMode'), 'string');
  });

  test('JSON invalido gera erro', () => {
    assert.throws(() => L.parsePersisted('{oops'), L.LolErro);
    assert.throws(() => L.parsePersisted('{"a":1}'), /files/);
  });
});

describe('teclas e conflitos', () => {
  test('separarTeclas', () => {
    assert.deepEqual(L.separarTeclas('[Shift][d]'), ['[Shift][d]']);
    assert.deepEqual(L.separarTeclas('[Button 4],[`]'), ['[Button 4]', '[`]']);
    assert.deepEqual(L.separarTeclas('[Alt][Button 1],[g]'), ['[Alt][Button 1]', '[g]']);
    assert.deepEqual(L.separarTeclas('[Ctrl][q],'), ['[Ctrl][q]']);
    assert.deepEqual(L.separarTeclas(''), []);
    assert.deepEqual(L.separarTeclas('[<Unbound>]'), ['[<Unbound>]']);
  });

  test('conflitos: case-insensitive, ignora Unbound, marca maestria/emote', () => {
    const p = L.parsePersisted(lerFix('PersistedSettings.json'));
    const c = L.acharConflitos(L.persistedSecao(p.dados, 'Input.ini', 'GameEvents'));
    assert.equal(c.length, 2);
    const q = c.find((x) => x.tecla.toLowerCase() === '[q]');
    assert.deepEqual(q.eventos.sort(), ['evtCastSpell1', 'evtChampMasteryDisplay']);
    assert.equal(q.intencionalPossivel, true);
    const quatro = c.find((x) => x.tecla === '[4]');
    assert.equal(quatro.intencionalPossivel, false);
    assert.ok(!c.some((x) => /unbound/i.test(x.tecla)));
  });

  test('emote e radial contam como intencional possivel', () => {
    const c = L.acharConflitos({ evtSelectAlly1: '[F2]', evtRadialEmotePlaySlot3: '[f2]', evtA: '[x]', evtEmoteDance: '[X]' });
    assert.ok(c.every((x) => x.intencionalPossivel));
  });
});

describe('plano', () => {
  test('plano valido', () => {
    const r = L.validarPlano({ travar: true, binds: { evtCastSpell1: '[q]', evntPlayerPing: '[Alt][Button 1],[g]', evtPetMoveClick: '[Button 4],[`]', evtX: '[<Unbound>]' }, config: { General: { WindowMode: '2', Width: 1920 } } });
    assert.deepEqual(r, { ok: true, erros: [] });
  });

  test('rejeita evento sem prefixo e valor sem colchetes', () => {
    const r = L.validarPlano({ binds: { CastSpell1: '[q]', evtCastSpell2: 'w', evtCastSpell3: '', evtCastSpell4: '[r' } });
    assert.equal(r.ok, false);
    assert.ok(r.erros.some((e) => e.includes('CastSpell1')));
    assert.ok(r.erros.some((e) => e.includes('evtCastSpell2')));
    assert.ok(r.erros.some((e) => e.includes('evtCastSpell3')));
    assert.ok(r.erros.some((e) => e.includes('evtCastSpell4')));
  });

  test('rejeita estrutura errada', () => {
    assert.equal(L.validarPlano(null).ok, false);
    assert.equal(L.validarPlano({}).ok, false);
    assert.equal(L.validarPlano({ binds: [] }).ok, false);
    assert.equal(L.validarPlano({ travar: 'sim', binds: { evtA: '[a]' } }).ok, false);
    assert.equal(L.validarPlano({ config: { General: { WindowMode: 'a\nb' } } }).ok, false);
    assert.equal(L.validarPlano({ config: { 'Gen eral': { a: '1' } } }).ok, false);
    assert.equal(L.validarPlano({ binds: { evtA: '[a]' }, extra: 1 }).ok, false);
  });
});

describe('comandos em copia temporaria', () => {
  const plano = {
    travar: true,
    binds: { evtCastSpell1: '[a]', evtCameraLockToggle: '[Space]', evtNovo: '[Shift][k]' },
    config: { General: { WindowMode: '2' }, Performance: { ShadowQuality: '0' }, Volume: { MasterVolume: '0.3000' } },
  };

  test('ler: eventos, diferencas, conflitos, duplicadas, versao', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdLer({ pasta: t.inst });
      assert.equal(r.totalEventos.json, 20);
      assert.equal(r.totalEventos.ini, 20);
      assert.deepEqual(r.diferencasBinds.map((d) => d.evento).sort(), ['evtCameraLockToggle', 'evtOpenShop']);
      assert.equal(r.conflitos.json.length, 2);
      assert.equal(r.duplicadas.length, 1);
      assert.equal(r.versao.json, '99.1.123.4567');
      assert.deepEqual(r.diferencasConfig, [{ secao: 'Performance', chave: 'ShadowQuality', json: '2', cfg: '1' }]);
      assert.ok(r.gameCfg.General && r.gameCfg.Performance && r.gameCfg.HUD);
      // --pasta tambem aceita a propria Config
      assert.equal(L.cmdLer({ pasta: t.cfgDir }).totalEventos.json, 20);
    } finally { limpar(t.base); }
  });

  test('aplicar sem --confirmar e simulacao: nao escreve nada', () => {
    const t = copiaTemp();
    try {
      const antes = ['PersistedSettings.json', 'input.ini', 'game.cfg'].map((n) => ler(path.join(t.cfgDir, n)));
      const r = L.cmdAplicar({ pasta: t.inst }, { plano, detectarJogo: semJogo });
      assert.equal(r.simulacao, true);
      assert.ok(r.mudancas.length > 0);
      assert.deepEqual(r.arquivosAlterados.sort(), ['PersistedSettings.json', 'game.cfg', 'input.ini']);
      const depois = ['PersistedSettings.json', 'input.ini', 'game.cfg'].map((n) => ler(path.join(t.cfgDir, n)));
      assert.deepEqual(depois, antes);
      assert.equal(fs.existsSync(path.join(t.inst, L.PASTA_BACKUP)), false);
      assert.equal(L.estaSomenteLeitura(path.join(t.cfgDir, 'PersistedSettings.json')), false);
    } finally { limpar(t.base); }
  });

  test('aplicar --confirmar: escreve JSON+ini+cfg, faz backup, trava e verifica', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano, detectarJogo: semJogo, agora: () => new Date(2026, 11, 11, 10, 20, 30) });
      assert.equal(r.ok, true);
      assert.equal(r.verificacao.ok, true);
      assert.equal(r.backup, '20261211-102030');
      assert.equal(r.somenteLeitura, true);
      const jp = path.join(t.cfgDir, 'PersistedSettings.json');
      assert.equal(L.estaSomenteLeitura(jp), true);
      assert.throws(() => fs.writeFileSync(jp, 'x'));

      const js = ler(jp);
      const p = L.parsePersisted(js);
      assert.equal(p.formatoPadrao, true);
      assert.equal(p.eol, '\n');
      assert.equal(L.persistedObter(p.dados, 'Input.ini', 'GameEvents', 'evtCastSpell1'), '[a]');
      assert.equal(L.persistedObter(p.dados, 'Input.ini', 'GameEvents', 'evtNovo'), '[Shift][k]');
      assert.equal(L.persistedObter(p.dados, 'Game.cfg', 'General', 'WindowMode'), '2');
      assert.equal(L.persistedObter(p.dados, 'Game.cfg', 'Volume', 'MasterVolume'), '0.3000');

      const ini = ler(path.join(t.cfgDir, 'input.ini'));
      assert.ok(ini.includes('evtCastSpell1=[a]\n'));
      assert.ok(ini.includes('evtPetMoveClick=[Button 4],[`]'));
      const cfg = ler(path.join(t.cfgDir, 'game.cfg'));
      assert.ok(cfg.includes('WindowMode=2\r\n'));
      assert.ok(cfg.includes('ShadowQuality=0\r\n'));
      assert.ok(!/[^\r]\n/.test(cfg));

      const bdir = path.join(t.inst, L.PASTA_BACKUP, r.backup);
      for (const n of ['PersistedSettings.json', 'input.ini', 'game.cfg']) assert.equal(ler(path.join(bdir, n)), lerFix(n));
      assert.ok(fs.existsSync(path.join(bdir, 'manifesto.json')));

      // aplicar de novo com o JSON travado funciona (destrava, escreve, retrava)
      const r2 = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: { binds: { evtCastSpell1: '[q]' } }, detectarJogo: semJogo });
      assert.equal(r2.ok, true);
      assert.equal(L.estaSomenteLeitura(jp), true);
    } finally { limpar(t.base); }
  });

  test('aplicar com travar=false deixa o JSON gravavel', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: { travar: false, binds: { evtCastSpell1: '[a]' } }, detectarJogo: semJogo });
      assert.equal(r.somenteLeitura, false);
    } finally { limpar(t.base); }
  });

  test('aplicar recusa com jogo aberto (codigo 2) e nao toca em nada', () => {
    const t = copiaTemp();
    try {
      const antes = ler(path.join(t.cfgDir, 'PersistedSettings.json'));
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano, detectarJogo: comJogo }),
        (e) => e instanceof L.LolErro && e.codigo === 2 && e.extra.processos[0] === 'LeagueClientUx.exe');
      assert.equal(ler(path.join(t.cfgDir, 'PersistedSettings.json')), antes);
      assert.equal(fs.existsSync(path.join(t.inst, L.PASTA_BACKUP)), false);
      // simulacao continua permitida com jogo aberto
      assert.equal(L.cmdAplicar({ pasta: t.inst }, { plano, detectarJogo: comJogo }).simulacao, true);
    } finally { limpar(t.base); }
  });

  test('aplicar rejeita plano invalido', () => {
    const t = copiaTemp();
    try {
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: { binds: { CastSpell1: 'q' } }, detectarJogo: semJogo }),
        (e) => e instanceof L.LolErro && e.codigo === 1 && e.extra.erros.length === 2);
    } finally { limpar(t.base); }
  });

  test('restaurar: lista e volta os arquivos originais (e o estado de trava)', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano, detectarJogo: semJogo, agora: () => new Date(2026, 0, 2, 3, 4, 5) });
      const lista = L.cmdRestaurar({ pasta: t.inst });
      assert.equal(lista.backups.length, 1);
      assert.equal(lista.backups[0].nome, r.backup);
      assert.throws(() => L.cmdRestaurar({ pasta: t.inst, backup: '../../x' }), L.LolErro);
      assert.throws(() => L.cmdRestaurar({ pasta: t.inst, backup: r.backup }, { detectarJogo: comJogo }), (e) => e.codigo === 2);
      const rr = L.cmdRestaurar({ pasta: t.inst, backup: 'ultimo' }, { detectarJogo: semJogo, agora: () => new Date(2026, 0, 2, 3, 4, 6) });
      assert.equal(rr.ok, true);
      assert.equal(rr.restaurado, r.backup);
      for (const n of ['PersistedSettings.json', 'input.ini', 'game.cfg']) assert.equal(ler(path.join(t.cfgDir, n)), lerFix(n));
      assert.equal(L.estaSomenteLeitura(path.join(t.cfgDir, 'PersistedSettings.json')), false);
      assert.equal(L.cmdRestaurar({ pasta: t.inst }).backups.length, 2);
    } finally { limpar(t.base); }
  });

  test('travar / destravar de verdade (attrib no Windows)', () => {
    const t = copiaTemp();
    try {
      const jp = path.join(t.cfgDir, 'PersistedSettings.json');
      assert.equal(L.cmdTravar({ pasta: t.inst }, true).somenteLeitura, true);
      assert.equal(L.estaSomenteLeitura(jp), true);
      assert.throws(() => fs.appendFileSync(jp, ' '));
      if (process.platform === 'win32') {
        const a = execFileSync('attrib', [jp], { encoding: 'utf8' });
        assert.match(a.slice(0, a.indexOf(path.parse(jp).root)), /R/);
      }
      assert.equal(L.cmdTravar({ pasta: t.inst }, false).somenteLeitura, false);
      fs.appendFileSync(jp, ' ');
      if (process.platform === 'win32') {
        const a = execFileSync('attrib', [jp], { encoding: 'utf8' });
        assert.doesNotMatch(a.slice(0, a.indexOf(path.parse(jp).root)), /R/);
      }
    } finally { limpar(t.base); }
  });
});

describe('processos, localizar, atualizar', () => {
  test('tasklist CSV', () => {
    const out = '"System","4","Services","0","1.234 K"\r\n"LeagueClientUx.exe","100","Console","1","90.000 K"\r\n"league of legends.exe","200","Console","1","1 K"\r\n';
    assert.deepEqual(L.filtrarProcessosJogo(L.parseTasklist(out)).sort(), ['League of Legends.exe', 'LeagueClientUx.exe']);
    assert.deepEqual(L.filtrarProcessosJogo(['/usr/bin/LeagueClient']), ['LeagueClient.exe']);
    assert.deepEqual(L.filtrarProcessosJogo(['explorer.exe']), []);
  });

  test('detectarJogoAberto roda sem erro', () => {
    const r = L.detectarJogoAberto();
    assert.ok(Array.isArray(r.abertos));
  });

  test('metadados da Riot', () => {
    assert.deepEqual(L.parseProductSettings('a: 1\nproduct_install_full_path: "X:/Jogo/Riot Games/League of Legends"\nproduct_install_root: "X:/Jogo"\n'),
      ['X:/Jogo/Riot Games/League of Legends', 'X:/Jogo']);
    const c = L.candidatosDeRiotInstalls({ associated_client: { 'X:/Jogo/Riot Games/League of Legends/': 'X:/Jogo/Riot Games/Riot Client/RiotClientServices.exe' }, rc_default: 'Y:/Riot Games/Riot Client/RiotClientServices.exe' });
    assert.equal(c[0], 'X:/Jogo/Riot Games/League of Legends/');
    assert.equal(c[1], 'Y:/Riot Games/League of Legends');
  });

  test('localizar por product_settings.yaml e por RiotClientInstalls.json (ProgramData falso)', () => {
    const t = copiaTemp();
    try {
      const pd = path.join(t.base, 'ProgramData');
      const meta = path.join(pd, 'Riot Games', 'Metadata', 'league_of_legends.live');
      fs.mkdirSync(meta, { recursive: true });
      const instPosix = t.inst.replace(/\\/g, '/');
      fs.writeFileSync(path.join(meta, 'league_of_legends.live.product_settings.yaml'), `product_install_full_path: "${instPosix}"\n`);
      let r = L.localizar({ programData: pd });
      assert.equal(r.fonte, 'product_settings.yaml');
      assert.equal(path.resolve(r.config), path.resolve(t.cfgDir));
      fs.rmSync(meta, { recursive: true });
      fs.writeFileSync(path.join(pd, 'Riot Games', 'RiotClientInstalls.json'), '\ufeff' + JSON.stringify({ associated_client: { [`${instPosix}/`]: 'x' } }));
      r = L.localizar({ programData: pd });
      assert.equal(r.fonte, 'RiotClientInstalls.json');
      assert.throws(() => L.localizar({ pasta: path.join(t.base, 'nada') }), L.LolErro);
    } finally { limpar(t.base); }
  });

  test('patch a partir do ddragon', () => {
    const p = L.patchDeDdragon('16.24.1');
    assert.equal(p.exibido, '26.24');
    assert.equal(p.urls[0], 'https://www.leagueoflegends.com/pt-br/news/game-updates/patch-26-24-notes/');
    const p9 = L.patchDeDdragon('16.9.1');
    assert.deepEqual(p9.slugs, ['patch-26-9-notes', 'patch-26-09-notes']);
    assert.equal(p9.exibido, '26.09');
  });

  test('atualizar com fetch injetado: confirma, nao confirma e sem rede', async () => {
    const resp = (body, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body, text: async () => body });
    const fOk = async (u) => (u.includes('ddragon') ? resp(['16.24.1', '16.23.1']) : resp('<a href="/pt-br/news/game-updates/patch-26-24-notes/">'));
    let r = await L.cmdAtualizar({}, { fetch: fOk });
    assert.equal(r.patch, '26.24');
    assert.equal(r.confirmado, true);
    const fSemTags = async (u) => { if (u.includes('ddragon')) return resp(['16.24.1']); throw new Error('timeout'); };
    r = await L.cmdAtualizar({}, { fetch: fSemTags });
    assert.equal(r.confirmado, false);
    assert.equal(r.paginaTags, L.TAGS_URL);
    await assert.rejects(L.cmdAtualizar({}, { fetch: async () => { throw new Error('offline'); } }), (e) => e.codigo === 1);
  });
});

describe('CLI', () => {
  const rodar = (args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

  test('--ajuda mostra comandos e exemplo de plano', () => {
    const r = rodar(['--ajuda']);
    assert.equal(r.status, 0);
    const j = JSON.parse(r.stdout);
    assert.match(j.ajuda, /aplicar --plano/);
    assert.match(j.ajuda, /"binds"/);
  });

  test('ler e aplicar pela linha de comando', () => {
    const t = copiaTemp();
    try {
      let r = rodar(['ler', '--pasta', t.inst]);
      assert.equal(r.status, 0);
      assert.equal(JSON.parse(r.stdout).totalEventos.json, 20);

      const planoRuim = path.join(t.base, 'ruim.json');
      fs.writeFileSync(planoRuim, JSON.stringify({ binds: { CastSpell1: 'q' } }));
      r = rodar(['aplicar', '--plano', planoRuim, '--pasta', t.inst]);
      assert.equal(r.status, 1);
      assert.equal(JSON.parse(r.stdout).ok, false);
      assert.match(r.stderr, /plano invalido/);

      const planoBom = path.join(t.base, 'bom.json');
      fs.writeFileSync(planoBom, '\ufeff' + JSON.stringify({ binds: { evtCastSpell1: '[a]' } }));
      r = rodar(['aplicar', '--plano', planoBom, '--pasta', t.inst]);
      assert.equal(r.status, 0);
      assert.equal(JSON.parse(r.stdout).simulacao, true);

      r = rodar(['aplicar', '--plano', planoBom, '--pasta', t.inst, '--confirmar', '--ignorar-processo']);
      assert.equal(r.status, 0, r.stdout);
      const j = JSON.parse(r.stdout);
      assert.equal(j.verificacao.ok, true);
      assert.ok(j.avisos.some((a) => a.includes('--ignorar-processo')));

      r = rodar(['comando-que-nao-existe']);
      assert.equal(r.status, 1);
    } finally { limpar(t.base); }
  });
});

describe('campo input (outras secoes do Input.ini)', () => {
  test('Quickbinds vai para JSON e input.ini e verifica', () => {
    const docs = {
      json: L.parsePersisted(lerFix('PersistedSettings.json')),
      ini: L.parseIni(lerFix('input.ini')),
      cfg: null,
    };
    const plano = { input: { Quickbinds: { evtCastSpell2smart: '1' } } };
    assert.equal(L.validarPlano(plano).ok, true);
    const m = L.aplicarPlanoEmDocs(docs, plano);
    assert.ok(m.length >= 2);
    assert.equal(L.iniObter(docs.ini, 'Quickbinds', 'evtCastSpell2smart'), '1');
    assert.equal(L.persistedObter(docs.json.dados, 'Input.ini', 'Quickbinds', 'evtCastSpell2smart'), '1');
    assert.equal(L.verificarPlano(docs, plano).ok, true);
  });
  test('input.GameEvents e rejeitado (usar binds)', () => {
    assert.equal(L.validarPlano({ input: { GameEvents: { evtX: '[q]' } } }).ok, false);
  });
});

describe('auditoria: regressoes', () => {
  const ARQS = ['PersistedSettings.json', 'input.ini', 'game.cfg'];
  const planoTres = { binds: { evtCastSpell1: '[a]' }, config: { General: { WindowMode: '2' } } };
  const fotografar = (cfgDir) => Object.fromEntries(ARQS.map((n) => [n, fs.readFileSync(path.join(cfgDir, n))]));

  test('secao [__proto__] no arquivo nao polui Object.prototype', () => {
    const d = L.parseIni('[__proto__]\r\npoluido=1\r\n[A]\r\nk=1\r\n');
    const s = L.iniSecoes(d);
    assert.equal(({}).poluido, undefined);
    assert.equal(s.__proto__.poluido, '1');
    const p = { files: [{ name: 'Game.cfg', sections: [{ name: 'X', settings: [{ name: '__proto__', value: 'y' }] }] }] };
    L.persistedSecao(p, 'Game.cfg', 'X');
    assert.equal(({}).y, undefined);
  });

  test('plano rejeita nomes __proto__/constructor e input.gameevents em minusculas', () => {
    assert.equal(L.validarPlano({ config: { __proto__x: { a: '1' } } }).ok, true);
    assert.equal(L.validarPlano(JSON.parse('{"config":{"__proto__":{"a":"1"}}}')).ok, false);
    assert.equal(L.validarPlano({ config: { General: { constructor: '1' } } }).ok, false);
    assert.equal(L.validarPlano({ input: { gameevents: { evtX: 'q' } } }).ok, false);
  });

  test('plano rejeita valor com espaco nas pontas (verificacao falharia) e NaN', () => {
    assert.equal(L.validarPlano({ config: { General: { WindowMode: ' 2' } } }).ok, false);
    assert.equal(L.validarPlano({ config: { General: { WindowMode: NaN } } }).ok, false);
  });

  test('INI com CRLF e LF misturados volta byte a byte; linha nova usa o EOL dominante', () => {
    const t = '[A]\r\nx=1\ny=2\r\n';
    const d = L.parseIni(t);
    assert.equal(L.serializarIni(d), t);
    L.iniDefinir(d, 'A', 'x', '9');
    assert.equal(L.serializarIni(d), '[A]\r\nx=9\ny=2\r\n');
    L.iniDefinir(d, 'B', 'z', '1');
    assert.equal(L.serializarIni(d), '[A]\r\nx=9\ny=2\r\n[B]\r\nz=1\r\n');
    const semFim = L.parseIni('[A]\nx=1');
    L.iniDefinir(semFim, 'A', 'y', '2');
    assert.equal(L.serializarIni(semFim), '[A]\nx=1\ny=2');
  });

  test('trocar valor preserva espacos em volta do "=" e "=" dentro do valor', () => {
    const d = L.parseIni('[A]\n  k = 1\nurl=a=b\n');
    L.iniDefinir(d, 'A', 'k', '2');
    L.iniDefinir(d, 'A', 'url', 'c=d');
    assert.equal(L.serializarIni(d), '[A]\n  k = 2\nurl=c=d\n');
    assert.equal(L.iniObter(d, 'A', 'url'), 'c=d');
  });

  test('cabecalho de secao com comentario e chave antes de qualquer secao', () => {
    assert.equal(L.iniObter(L.parseIni('[A] ; comentario\nk=1\n'), 'A', 'k'), '1');
    assert.equal(L.iniObter(L.parseIni('k=1\n[null]\n'), 'null', 'k'), undefined);
  });

  test('JSON com setting repetido: troca todas as copias', () => {
    const p = { files: [{ name: 'Game.cfg', sections: [{ name: 'G', settings: [{ name: 'a', value: '1' }, { name: 'a', value: '3' }] }] }] };
    assert.deepEqual(L.persistedDefinir(p, 'Game.cfg', 'G', 'a', '1'), { antes: '1', depois: '1' });
    assert.deepEqual(p.files[0].sections[0].settings.map((x) => x.value), ['1', '1']);
    L.persistedDefinir(p, 'Game.cfg', 'G', 'a', '2');
    assert.deepEqual(p.files[0].sections[0].settings.map((x) => x.value), ['2', '2']);
  });

  test('JSON com "sections" em formato estranho: erro, nao apaga', () => {
    const p = { files: [{ name: 'Game.cfg', sections: { General: {} } }] };
    assert.throws(() => L.persistedDefinir(p, 'Game.cfg', 'General', 'a', '1'), L.LolErro);
    assert.deepEqual(p.files[0].sections, { General: {} });
    assert.equal(L.persistedObter({ files: [null, { name: 'x' }] }, 'Game.cfg', 'G', 'a'), undefined);
  });

  test('escreverAtomico nao deixa temporario e nao trunca em erro', () => {
    const t = copiaTemp();
    try {
      const p = path.join(t.cfgDir, 'input.ini');
      L.escreverAtomico(p, 'novo');
      assert.equal(ler(p), 'novo');
      assert.deepEqual(fs.readdirSync(t.cfgDir).filter((f) => f.endsWith('.tmp')), []);
      // destino invalido (pasta): erro e nada de temporario sobrando
      assert.throws(() => L.escreverAtomico(path.join(t.cfgDir, 'nao-existe', 'x.ini'), 'a'));
      assert.deepEqual(fs.readdirSync(t.cfgDir).filter((f) => f.endsWith('.tmp')), []);
    } finally { limpar(t.base); }
  });

  test('falha na 2a escrita: os 3 arquivos voltam ao original, trava inclusive', () => {
    const t = copiaTemp();
    try {
      const jp = path.join(t.cfgDir, 'PersistedSettings.json');
      L.definirSomenteLeitura(jp, true);
      const antes = fotografar(t.cfgDir);
      let n = 0;
      const escreverFalho = (p, d) => {
        n++;
        if (n === 2) { const e = new Error('disco cheio'); e.code = 'ENOSPC'; throw e; }
        L.escreverAtomico(p, d);
      };
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo, escreverArquivo: escreverFalho }),
        (e) => e instanceof L.LolErro && e.codigo === 1 && e.extra.revertido === true && /voltou ao backup/.test(e.message));
      const depois = fotografar(t.cfgDir);
      for (const nome of ARQS) assert.ok(depois[nome].equals(antes[nome]), `${nome} mudou`);
      assert.equal(L.estaSomenteLeitura(jp), true);
      assert.equal(L.estaSomenteLeitura(path.join(t.cfgDir, 'input.ini')), false);
      assert.deepEqual(fs.readdirSync(t.cfgDir).filter((f) => f.endsWith('.tmp')), []);
    } finally { limpar(t.base); }
  });

  test('arquivo em uso (EBUSY) na escrita: codigo 2 e reverte', () => {
    const t = copiaTemp();
    try {
      const antes = fotografar(t.cfgDir);
      let n = 0;
      const gravar = (p, d) => {
        n++;
        if (p.endsWith('game.cfg')) { const e = new Error('busy'); e.code = 'EBUSY'; throw e; }
        L.escreverAtomico(p, d);
      };
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo, escreverArquivo: gravar }),
        (e) => e.codigo === 2);
      assert.ok(n >= 2);
      const depois = fotografar(t.cfgDir);
      for (const nome of ARQS) assert.ok(depois[nome].equals(antes[nome]), `${nome} mudou`);
    } finally { limpar(t.base); }
  });

  test('input.ini criado pelo aplicar some na reversao e no restaurar', () => {
    const t = copiaTemp();
    try {
      const ip = path.join(t.cfgDir, 'input.ini');
      fs.rmSync(ip);
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: { binds: { evtCastSpell1: '[a]' } }, detectarJogo: semJogo, agora: () => new Date(2026, 0, 1, 0, 0, 0) });
      assert.equal(r.ok, true);
      assert.ok(fs.existsSync(ip));
      const rr = L.cmdRestaurar({ pasta: t.inst, backup: r.backup }, { detectarJogo: semJogo, agora: () => new Date(2026, 0, 1, 0, 0, 1) });
      assert.equal(rr.ok, true);
      assert.equal(fs.existsSync(ip), false);
    } finally { limpar(t.base); }
  });

  test('restaurar com falha no meio volta ao estado de antes', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo, agora: () => new Date(2026, 0, 1, 0, 0, 0) });
      const depoisAplicar = fotografar(t.cfgDir);
      const gravar = (p, d) => { if (p.endsWith('game.cfg')) { const e = new Error('x'); e.code = 'EBUSY'; throw e; } L.escreverAtomico(p, d); };
      assert.throws(() => L.cmdRestaurar({ pasta: t.inst, backup: r.backup }, { detectarJogo: semJogo, escreverArquivo: gravar, agora: () => new Date(2026, 0, 1, 0, 0, 1) }),
        (e) => e.codigo === 2 && e.extra.revertido === true);
      const agora = fotografar(t.cfgDir);
      for (const nome of ARQS) assert.ok(agora[nome].equals(depoisAplicar[nome]), `${nome} ficou misturado`);
      assert.equal(L.estaSomenteLeitura(path.join(t.cfgDir, 'PersistedSettings.json')), true);
    } finally { limpar(t.base); }
  });

  test('restaurar com o JSON travado e sem manifesto funciona', () => {
    const t = copiaTemp();
    try {
      const r = L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo, agora: () => new Date(2026, 0, 1, 0, 0, 0) });
      fs.rmSync(path.join(t.inst, L.PASTA_BACKUP, r.backup, 'manifesto.json'));
      assert.equal(L.estaSomenteLeitura(path.join(t.cfgDir, 'PersistedSettings.json')), true);
      const rr = L.cmdRestaurar({ pasta: t.inst, backup: r.backup }, { detectarJogo: semJogo, agora: () => new Date(2026, 0, 1, 0, 0, 1) });
      assert.equal(rr.ok, true);
      for (const n of ARQS) assert.equal(ler(path.join(t.cfgDir, n)), lerFix(n));
    } finally { limpar(t.base); }
  });

  test('backups: -10 depois de -9, entradas que nao sao pasta ignoradas, "ultimo" sem backup', () => {
    const t = copiaTemp();
    try {
      assert.throws(() => L.cmdRestaurar({ pasta: t.inst, backup: 'ultimo' }, { detectarJogo: semJogo }), /nao ha backups/);
      const raiz = path.join(t.inst, L.PASTA_BACKUP);
      for (const n of ['20260101-000000', '20260101-000000-2', '20260101-000000-9', '20260101-000000-10']) fs.mkdirSync(path.join(raiz, n), { recursive: true });
      fs.writeFileSync(path.join(raiz, '20260102-000000'), 'arquivo, nao pasta');
      assert.deepEqual(L.listarBackups(t.inst).map((b) => b.nome), ['20260101-000000-10', '20260101-000000-9', '20260101-000000-2', '20260101-000000']);
    } finally { limpar(t.base); }
  });

  test('deteccao de processo que falha bloqueia a gravacao (codigo 2)', () => {
    const t = copiaTemp();
    try {
      const antes = fotografar(t.cfgDir);
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: () => ({ abertos: [], verificado: false }) }),
        (e) => e.codigo === 2 && /verificar/.test(e.message));
      const depois = fotografar(t.cfgDir);
      for (const nome of ARQS) assert.ok(depois[nome].equals(antes[nome]));
      assert.equal(fs.existsSync(path.join(t.inst, L.PASTA_BACKUP)), false);
    } finally { limpar(t.base); }
  });

  test('tasklist/attrib chamados pelo caminho absoluto do System32', () => {
    if (process.platform !== 'win32') return;
    assert.match(L.exeSistema('tasklist'), /[\\/]System32[\\/]tasklist\.exe$/i);
    assert.ok(path.isAbsolute(L.exeSistema('attrib')));
    assert.ok(fs.existsSync(L.exeSistema('tasklist')));
  });

  test('arquivo UTF-16 ou com bytes invalidos: ler avisa, aplicar recusa sem tocar', () => {
    const t = copiaTemp();
    try {
      const cp = path.join(t.cfgDir, 'game.cfg');
      const latin1 = Buffer.concat([Buffer.from('[General]\r\nWindowMode=0\r\nNome='), Buffer.from([0xe7, 0xe3]), Buffer.from('\r\n')]);
      fs.writeFileSync(cp, latin1);
      const r = L.cmdLer({ pasta: t.inst });
      assert.ok(r.avisos.some((a) => a.includes('game.cfg') && /UTF-8/.test(a)));
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo }), /nao vou editar game\.cfg/);
      assert.ok(fs.readFileSync(cp).equals(latin1));
      // plano que nao toca o game.cfg segue funcionando
      assert.equal(L.cmdAplicar({ pasta: t.inst }, { plano: { binds: { evtCastSpell1: '[a]' } } }).ok, true);
      const ip = path.join(t.cfgDir, 'input.ini');
      const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('[GameEvents]\r\n', 'utf16le')]);
      fs.writeFileSync(ip, utf16);
      assert.ok(L.cmdLer({ pasta: t.inst }).avisos.some((a) => /UTF-16/.test(a)));
      assert.throws(() => L.cmdAplicar({ pasta: t.inst }, { plano: { binds: { evtCastSpell1: '[a]' } } }), /UTF-16/);
      assert.ok(fs.readFileSync(ip).equals(utf16));
    } finally { limpar(t.base); }
  });

  test('ler nao quebra com PersistedSettings.json invalido; aplicar recusa', () => {
    const t = copiaTemp();
    try {
      fs.writeFileSync(path.join(t.cfgDir, 'PersistedSettings.json'), '{quebrado');
      const r = L.cmdLer({ pasta: t.inst });
      assert.ok(r.avisos.some((a) => a.includes('PersistedSettings.json') && /invalido/.test(a)));
      assert.equal(r.totalEventos.ini, 20);
      assert.throws(() => L.cmdAplicar({ pasta: t.inst }, { plano: planoTres }), /invalido/);
    } finally { limpar(t.base); }
  });

  test('ler acha [gameevents] em minusculas', () => {
    const t = copiaTemp();
    try {
      const ip = path.join(t.cfgDir, 'input.ini');
      fs.writeFileSync(ip, ler(ip).replace('[GameEvents]', '[gameevents]'));
      assert.equal(L.cmdLer({ pasta: t.inst }).totalEventos.ini, 20);
    } finally { limpar(t.base); }
  });

  test('erro de JSON do --plano nao vaza conteudo do arquivo', () => {
    const t = copiaTemp();
    try {
      const f = path.join(t.base, 'segredo.txt');
      fs.writeFileSync(f, 'riot:12345:senhaSecreta:https');
      assert.throws(() => L.lerPlano(f), (e) => e instanceof L.LolErro && !e.message.includes('senha') && !e.message.includes('riot:'));
      assert.throws(() => L.lerPlano(t.base), /nao encontrado/);
    } finally { limpar(t.base); }
  });

  test('backup impossivel (pasta bloqueada): erro claro e nada escrito', () => {
    const t = copiaTemp();
    try {
      fs.writeFileSync(path.join(t.inst, L.PASTA_BACKUP), 'arquivo no lugar da pasta');
      const antes = fotografar(t.cfgDir);
      assert.throws(() => L.cmdAplicar({ pasta: t.inst, confirmar: true }, { plano: planoTres, detectarJogo: semJogo }),
        (e) => e instanceof L.LolErro && /backup/.test(e.message) && /Nada foi alterado/.test(e.message));
      const depois = fotografar(t.cfgDir);
      for (const nome of ARQS) assert.ok(depois[nome].equals(antes[nome]));
    } finally { limpar(t.base); }
  });

  test('parseArgs: --opcao=valor e flags booleanas sem valor', () => {
    assert.equal(L.parseArgs(['ler', '--pasta=C:/x y']).pasta, 'C:/x y');
    assert.throws(() => L.parseArgs(['aplicar', '--confirmar=false']), L.LolErro);
    assert.throws(() => L.parseArgs(['ler', '--pasta']), /falta valor/);
    assert.throws(() => L.parseArgs(['ler', '--pasta=']), /falta valor/);
  });

  test('CLI: erro com codigo 2 quando o jogo esta aberto vira exit 2 (via executar)', async () => {
    const t = copiaTemp();
    try {
      const f = path.join(t.base, 'p.json');
      fs.writeFileSync(f, JSON.stringify(planoTres));
      await assert.rejects(L.executar(['aplicar', '--plano', f, '--pasta', t.inst, '--confirmar'], { detectarJogo: comJogo }), (e) => e.codigo === 2);
    } finally { limpar(t.base); }
  });
});

describe('config: video so no game.cfg', () => {
  test('FrameCapType nao vai para o JSON; CameraMode e HUD vao', () => {
    const docs = { json: L.parsePersisted(lerFix('PersistedSettings.json')), ini: null, cfg: L.parseIni(lerFix('game.cfg')) };
    const plano = { config: { Performance: { FrameCapType: '8', EnableFXAA: '0' }, General: { CameraMode: '0', WindowMode: '2' }, HUD: { ShowTimestamps: '1' } } };
    const antesWin = L.persistedObter(docs.json.dados, 'Game.cfg', 'General', 'WindowMode');
    L.aplicarPlanoEmDocs(docs, plano);
    assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'Performance', 'EnableFXAA'), undefined); // nova + video: so game.cfg
    assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'Performance', 'FrameCapType'), '8'); // ja existia no JSON: atualiza
    assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'General', 'CameraMode'), '0');
    assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'HUD', 'ShowTimestamps'), '1');
    if (antesWin === undefined) assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'General', 'WindowMode'), undefined);
    else assert.equal(L.persistedObter(docs.json.dados, 'Game.cfg', 'General', 'WindowMode'), '2');
    assert.equal(L.iniObter(docs.cfg, 'Performance', 'FrameCapType'), '8');
    assert.equal(L.verificarPlano(docs, plano).ok, true);
  });
});

describe('duplicadas no ini', () => {
  test('definir chave duplicada deixa uma so linha', () => {
    const d = L.parseIni('[GameEvents]\r\nevtCastSpell2=[w]\r\nevtCastSpell1=[q]\r\nevtCastSpell2=[w]\r\n');
    const r = L.iniDefinir(d, 'GameEvents', 'evtCastSpell2', '[w]');
    assert.equal(r.duplicadasRemovidas, 1);
    assert.equal(L.serializarIni(d), '[GameEvents]\r\nevtCastSpell2=[w]\r\nevtCastSpell1=[q]\r\n');
    assert.equal(L.iniDuplicadas(d).length, 0);
  });
});

describe('fechar', () => {
  test('partida em andamento: recusa e nao fecha', () => {
    let chamou = false;
    assert.throws(() => L.cmdFechar({}, { detectarJogo: () => ({ abertos: ['League of Legends.exe', 'LeagueClientUx.exe'], verificado: true }), fecharCliente: () => { chamou = true; } }), (e) => e.codigo === 2);
    assert.equal(chamou, false);
  });
  test('so cliente: fecha e confere', () => {
    let n = 0;
    const r = L.cmdFechar({}, { detectarJogo: () => (n++ === 0 ? { abertos: ['LeagueClientUx.exe'], verificado: true } : { abertos: [], verificado: true }), fecharCliente: () => {} });
    assert.deepEqual(r.fechados, ['LeagueClientUx.exe']);
  });
  test('ja fechado', () => {
    assert.equal(L.cmdFechar({}, { detectarJogo: semJogo }).jaFechado, true);
  });
  test('nao conseguiu fechar: codigo 2', () => {
    assert.throws(() => L.cmdFechar({}, { detectarJogo: comJogo, fecharCliente: () => {} }), (e) => e.codigo === 2);
  });
});
