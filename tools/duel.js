/* Duell-Test nach Rollen (Vorlage: claude/rollen-konter.md). Lädt die Spielmodule wie tools/golden.js in eine VM,
   ordnet jede Einheit einer Rolle zu und lässt Rolle gegen Rolle kämpfen: je ein Regiment gleichen Steinwerts,
   offenes Feld (keine Karte), klares Wetter, ohne General, ohne Lager, ohne Ausrüstung.
   Ändert keine Spielwerte, misst nur.

   Aufruf:
     node tools/duel.js roles                 Rollen-Zuordnung als Tabelle (mit Zweifelsfällen)
     node tools/duel.js run [N] [stufe]       Matrix: N Duelle je Rollenpaar und Aufstellung (Standard 400, Stufe 1)
                                              SETUPS=f,a,s: frontal, Flanke, Schirm (Rolle hinter gleicher Linie)
   Anderer Spielstand: RD=<Ordner mit module.json oder, bei alten Ständen, order.json und js/> (z. B. ein aus dem Test-Build geladener Stand).
   Rollen: aus ROLE (18-roles.js), wenn der Stand sie hat; sonst abgeleitet (roleGuess).
     node tools/duel.js pair <t1> <t2> [N]    Einheit gegen Einheit (frontal und beide Flanken)
     node tools/duel.js feld <t> [N] [stufe]  Einheit gegen alle Einheiten ihrer Stufe aus anderen Völkern (je N × 3 Duelle)
   Umgebung: SEED (Startwert), JOBS (Teilaufträge „k/n“ für parallele Läufe), OUT (JSON-Datei für Rohdaten),
   RARE=1 / CRE=1 (seltene Einheiten / Wesen mitnehmen), ONLY=fli,mon (nur Paare mit diesen Rollen),
   SAMEVAL=1 (nur Einheiten gleichen Werts gegeneinander), SINGLE=1 (Einzelfiguren wie Riesen mitnehmen)
     node tools/duel.js report <json …>      Matrix, Abweichungen, Einheiten als Text */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');

/* ── Spiel laden ───────────────────────────────────────────────────────────────────────────── */
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
/* Brücke: was der Test aus dem Spiel braucht */
const bridge = `
/* Flankenaufbau: nach dem normalen Aufstellen steht der Flankierer (Seite FL.s) seitlich neben dem Ziel,
   Blick auf das Ziel, Abstand FL.gap Schritt zwischen den Kanten; das Ziel blickt nach vorn und sieht ihn nicht
   (Sichtkegel ±45°). Seite: FL.dir = +1 rechts, −1 links vom Ziel (aus Bildsicht). */
const FL = { on: 0, s: 0, gap: 20, dir: 1, hold: 20 };
{
  const simSetup0 = simSetup;
  simSetup = function (us, opt) {
    simSetup0(us, opt);
    if (!FL.on) return;
    const a = us.find(o => o.side === FL.s),
      b = us.find(o => o.side !== FL.s);
    a.x = b.x + FL.dir * (b.w / 2 + a.d / 2 + FL.gap);
    a.y = b.y;
    setFa(a, FL.dir > 0 ? Math.PI : 0);
    a.lx = a.x;
    /* Ziel hält seine Stellung (wie in der Linie gebunden), bis es getroffen wird oder FL.hold Sekunden vorbei sind;
       sonst marschiert es davon und langsame Flankierer kommen nie an */
    b.ord = 'halt';
    b.flH = b.hp;
  };
  const act0 = act;
  act = function (u, us, ev) {
    if (u.flH != null && (u.hp < u.flH || CTX.t > FL.hold)) {
      u.ord = 'auto';
      u.flH = null;
    }
    return act0(u, us, ev);
  };
}
globalThis.G = {
  FL,
  ROLE: typeof ROLE !== 'undefined' ? ROLE : null,
  U, fmOf, zero, isSingle,
  seed: v => { __s = v >>> 0; },
  sim: (a, b) => simulate(a, b, true, {}, {}, { w: 'klar' }),
  simF: (a, b) => simulate(a, b, false, {}, {}, { w: 'klar' }),
  dims: () => ({ GW, GH, ZY })
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'duel' });
const G = ctx.G,
  U = G.U;

/* ── Rollen ────────────────────────────────────────────────────────────────────────────────── */
const ROLES = {
  lin: 'Linie',
  shw: 'Schweres Fußvolk',
  spe: 'Speere/Piken',
  kar: 'Karree',
  sch: 'Schützen',
  plk: 'Plänkler',
  lrt: 'Leichte Reiterei/Jäger',
  srt: 'Schwere Reiterei',
  fli: 'Flieger',
  art: 'Artillerie',
  mon: 'Monster/Tiere',
  hor: 'Horde',
  mag: 'Magier/Unterstützer'
};
/* Ausdrückliche Zuordnung, wo die Regel danebenliegt (mit Grund) */
const ROLEX = {
};
const MAGIC = u => (u.rng >= 3 && (u.splash || u.stun || u.pierce) && u.cls === 'foot') || u.heal || u.banner;
/* Rollen aus dem Spiel (18-roles.js, ab Test-Build 1796070211-662f) → Kürzel dieses Skripts */
const ROLEMAP = {
  linie: 'lin', schwer: 'shw', speere: 'spe', karree: 'kar', schuetzen: 'sch', plaenkler: 'plk',
  leicht: 'lrt', reiter: 'srt', flieger: 'fli', artillerie: 'art', monster: 'mon', horde: 'hor', magier: 'mag'
};
function roleOf(t) {
  if (G.ROLE && G.ROLE[t]) return { r: ROLEMAP[G.ROLE[t]], why: 'Rolle im Spiel (18-roles.js)' };
  return roleGuess(t);
}
/* Ableitung für Stände ohne feste Rolle (bis 0.18.0) */
function roleGuess(t) {
  const u = U[t],
    fm = G.fmOf(t);
  if (ROLEX[t]) return { r: ROLEX[t][0], why: ROLEX[t][1], doubt: 1 };
  if (u.cls === 'fly' || u.fly) return { r: 'fli', why: 'Flieger' };
  if (u.cls === 'siege') return { r: 'art', why: 'Geschütz' };
  if (u.cre) return { r: 'mon', why: 'Elementarwesen' };
  if (fm === 'horde') return { r: 'hor', why: 'Formation Horde' };
  if (fm === 'square') return { r: 'kar', why: 'Formation Karree' };
  if (fm === 'wedge') return { r: 'srt', why: 'Formation Keil' };
  if (u.cls === 'cav') {
    if ((u.arm || 0) >= 2 || u.push || u.impact) return { r: 'srt', why: 'Reiterei, Rüstung ≥ 2 oder Wucht' };
    return { r: 'lrt', why: 'leichte Reiterei' };
  }
  if (u.cls === 'beast') {
    if (u.hunt) return { r: 'lrt', why: 'Tiere mit Jagd' };
    return { r: 'mon', why: 'große Tiere (wenige, schwer)' };
  }
  if (MAGIC(u)) return { r: 'mag', why: u.heal ? 'Heiler' : u.banner ? 'Banner' : 'Zauber (Reichweite 3)' };
  if (fm === 'skirm') return { r: 'plk', why: 'Formation Plänkler' };
  if (u.rng) return { r: 'sch', why: 'Fernkampf' };
  if (u.pike) return { r: 'spe', why: 'Piken/Speere' };
  if (u.cls === 'heavy' || fm === 'tight') return { r: 'shw', why: 'schweres Fußvolk' };
  return { r: 'lin', why: 'Fußvolk im Nahkampf' };
}
/* Einheiten einer Stufe (ohne Könige, seltene Einheiten; Wesen nur auf Wunsch; Einzelfiguren mit SINGLE=1 –
   Fehlerrunde 10.12.: ohne sie fiel die Wandelnde Eiche im Duell nicht auf) */
const SINGLE = process.env.SINGLE === '1';
function pool(tier, opt = {}) {
  return Object.keys(U).filter(t => {
    const u = U[t];
    if (u.king) return false;
    if (G.isSingle(t) && !u.cre) return (SINGLE || !!opt.single) && !(u.rare && !opt.rare) && (u.tier || 1) === tier;
    if (G.isSingle(t)) return opt.cre && (u.tier || 1) === tier;
    if (u.cre) return !!opt.cre && (u.tier || 1) === tier;
    if (u.rare && !opt.rare) return false;
    return (u.tier || 1) === tier;
  });
}
function byRole(list) {
  const m = {};
  for (const t of list) (m[roleOf(t).r] = m[roleOf(t).r] || []).push(t);
  return m;
}

/* ── Duell ─────────────────────────────────────────────────────────────────────────────────── */
/* Aufstellung: f = frontal (Mitte gegen Mitte, je Aufstellungszone);
   a = A steht seitlich neben B (B blickt nach vorn, A kommt von dessen rechter Seite, 22 Schritt Abstand);
   b = umgekehrt (B in der Flanke von A) */
let uid = 1;
const SAMEVAL = process.env.SAMEVAL === '1';
const LAST = { tb: 0, dur: 0 };
const reg = (t, x, y) => ({ uid: uid++, t, s: 1, b: G.zero(), f: 0, pos: { x, y }, el: '', q: 0 });
function duel(ta, tb, setup, seed, dir, scr) {
  G.seed(seed);
  const { GW, GH, ZY } = G.dims(),
    yA = ZY + 6,
    yB = GH - yA;
  let A, B;
  G.FL.on = setup === 'a' || setup === 'b' ? 1 : 0; /* nur der Flankenaufbau verschiebt Regimenter */
  G.FL.dir = dir || 1;
  if (setup === 'f') {
    A = reg(ta, GW / 2, yA);
    B = reg(tb, GW / 2, yB);
  } else if (setup === 's') {
    /* Schirm: vor jeder Rolle steht dasselbe Linien-Regiment (scr), die Rolle 12 Schritt dahinter */
    const sa = reg(scr, GW / 2, yA),
      sb = reg(scr, GW / 2, yB);
    A = reg(ta, GW / 2, yA + 12);
    B = reg(tb, GW / 2, yB - 12);
    const r = G.sim([sa, A], [sb, B]);
    LAST.tb = r.tb ? 1 : 0;
    LAST.dur = r.dur;
    return r.out === 'win' ? 1 : 0;
  } else {
    /* a: A (Seite 0) fällt B in die Flanke; b: B (Seite 1) fällt A in die Flanke. Ziel steht vor der Mitte. */
    G.FL.s = setup === 'a' ? 0 : 1;
    A = reg(ta, GW / 2, setup === 'a' ? GH / 2 + 25 : GH / 2 + 5);
    B = reg(tb, GW / 2, setup === 'a' ? GH / 2 - 5 : GH / 2 - 25);
  }
  const r = G.sim([A], [B]);
  G.FL.on = 0;
  LAST.tb = r.tb ? 1 : 0;
  LAST.dur = r.dur;
  return r.out === 'win' ? 1 : 0;
}

/* ── Auswertung ────────────────────────────────────────────────────────────────────────────── */
/* Rollenpaar: Einheiten je Duell zufällig aus beiden Rollen (gleich verteilt), Seiten wechseln sich ab */
const SYM = s => s === 'f' || s === 's'; /* symmetrische Aufstellungen: Seiten tauschen, Paar nur einmal messen */
function rolePair(RA, RB, n, setup, seed0, SCR) {
  let w = 0,
    tbs = 0;
  const per = {};
  let rs = seed0 >>> 0;
  /* obere Bits nehmen: die unteren Bits eines LCG laufen in kurzen Zyklen */
  const rnd = k => Math.floor(((rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296) * k);
  /* SAMEVAL=1: nur Paarungen mit gleichem „Wert“ (U[t].val) – trennt Rolle von Einheitenstärke */
  const combos = [];
  for (const x of RA) for (const y of RB) if (!SAMEVAL || U[x].val === U[y].val) combos.push([x, y]);
  if (!combos.length) return { w: 0, n: 0, tb: 0, per: {} };
  for (let i = 0; i < n; i++) {
    const [ta, tb] = combos[rnd(combos.length)];
    /* Seitentausch: in jedem zweiten Duell steht A oben (frontal) bzw. als B im Flankenaufbau gespiegelt */
    const swap = i % 2 === 1,
      dir = i % 4 < 2 ? 1 : -1;
    let v;
    const scr = SCR ? SCR[rnd(SCR.length)] : null;
    if (!swap) v = duel(ta, tb, setup, seed0 + i * 7919, dir, scr);
    else v = 1 - duel(tb, ta, SYM(setup) ? setup : setup === 'a' ? 'b' : 'a', seed0 + i * 7919, dir, scr);
    w += v;
    tbs += LAST.tb;
    const k = ta + '>' + tb;
    per[k] = per[k] || [0, 0];
    per[k][0] += v;
    per[k][1]++;
  }
  return { w, n, tb: tbs, per };
}

const cmd = process.argv[2] || 'roles';
if (cmd === 'roles') {
  const tier = +(process.argv[3] || 1);
  const list = pool(tier, { rare: true, cre: true });
  const rows = list.map(t => ({ t, u: U[t], ...roleOf(t) }));
  for (const r of Object.keys(ROLES)) {
    const g = rows.filter(x => x.r === r);
    if (!g.length) continue;
    console.log(`\n${ROLES[r]} (${g.length})`);
    g.forEach(x =>
      console.log(
        `  ${x.t}\t${x.u.fac}\t${x.u.n}${x.u.rare ? ' (selten)' : ''}${x.u.cre ? ' (Wesen)' : ''}\t${x.why}${x.doubt ? '  [Zweifel]' : ''}`
      )
    );
  }
} else if (cmd === 'pair') {
  const [a, b] = [process.argv[3], process.argv[4]],
    n = +(process.argv[5] || 200);
  for (const s of ['f', 'a', 'b']) {
    let w = 0;
    for (let i = 0; i < n; i++) {
      const dir = i % 4 < 2 ? 1 : -1;
      w += i % 2 ? 1 - duel(b, a, s === 'f' ? 'f' : s === 'a' ? 'b' : 'a', 99 + i * 7919, dir) : duel(a, b, s, 99 + i * 7919, dir);
    }
    console.log(s, U[a].n, 'gegen', U[b].n, ((w / n) * 100).toFixed(0) + ' %');
  }
} else if (cmd === 'feld') {
  /* Einheit gegen das ganze Feld ihrer Stufe (alle Völker, ohne das eigene; Einzelfiguren eingeschlossen): Siegquote frontal
     und in beiden Flanken – zum Einordnen einer einzelnen Einheit (11.12.: Festung, Dampfwagen, Krähenfürst) */
  const a = process.argv[3],
    n = +(process.argv[4] || 4),
    tier = +(process.argv[5] || U[a].tier || 1),
    L = pool(tier, { single: true }).filter(t => U[t].fac !== U[a].fac && !U[t].cre);
  let w = 0,
    k = 0;
  const per = [];
  for (const b of L) {
    let wb = 0;
    for (let i = 0; i < n; i++)
      for (const s of ['f', 'a', 'b']) {
        const dir = i % 4 < 2 ? 1 : -1;
        wb += i % 2 ? 1 - duel(b, a, s === 'f' ? 'f' : s === 'a' ? 'b' : 'a', 99 + i * 7919, dir) : duel(a, b, s, 99 + i * 7919, dir);
      }
    per.push([b, wb / (3 * n)]);
    w += wb;
    k += 3 * n;
  }
  per.sort((p, q) => p[1] - q[1]);
  console.log(U[a].n, 'gegen', L.length, 'Einheiten der Stufe', tier + ':', ((w / k) * 100).toFixed(0) + ' %');
  console.log('  schwerste:', per.slice(0, 5).map(([b, v]) => U[b].n + ' ' + Math.round(v * 100) + ' %').join(', '));
} else if (cmd === 'run') {
  const n = +(process.argv[3] || 400),
    tier = +(process.argv[4] || 1),
    opt = { rare: process.env.RARE === '1', cre: process.env.CRE === '1' };
  const R = byRole(pool(tier, opt)),
    keys = Object.keys(ROLES).filter(k => R[k]);
  const [jk, jn] = (process.env.JOBS || '0/1').split('/').map(Number);
  const seed = +(process.env.SEED || 20261130),
    ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null,
    SETUPS = (process.env.SETUPS || 'f,a').split(',');
  const out = { tier, n, roles: R, res: {} };
  let idx = 0;
  const t0 = Date.now();
  for (const a of keys)
    for (const b of keys) {
      for (const s of SETUPS) {
        if (SYM(s) && keys.indexOf(b) < keys.indexOf(a)) continue; /* frontal und Schirm sind symmetrisch */
        if (ONLY && !ONLY.includes(a) && !ONLY.includes(b)) continue;
        if (idx++ % jn !== jk) continue;
        out.res[`${a}|${b}|${s}`] = rolePair(R[a], R[b], n, s, seed + idx * 104729, s === 's' ? R.lin : null);
      }
    }
  out.ms = Date.now() - t0;
  const f = process.env.OUT || `/tmp/duel_${tier}_${jk}.json`;
  fs.writeFileSync(f, JSON.stringify(out));
  console.log('fertig', f, out.ms + ' ms');
}
/* ── Bericht ───────────────────────────────────────────────────────────────────────────────── */
/* Erwartungen aus claude/rollen-konter.md: [Sieger, Verlierer, Lage] – Lage '' immer, 'f' nur frontal, 'x' nur,
   wenn der Sieger in die Flanke fällt. Aus „schlägt“ und „verliert gegen“ beider Zeilen. */
const EXP = [
  ['lin', 'plk'], ['lin', 'sch'], ['lin', 'hor'], ['shw', 'lin'], ['srt', 'lin', 'x'],
  ['shw', 'hor'], ['shw', 'mon'], ['sch', 'shw'], ['art', 'shw'], ['mag', 'shw'],
  ['spe', 'lrt', 'f'], ['spe', 'srt', 'f'], ['spe', 'mon', 'f'], ['sch', 'spe'], ['lin', 'spe', 'x'],
  ['kar', 'lrt'], ['kar', 'srt'], ['kar', 'fli'], ['kar', 'mon'], ['kar', 'hor'], ['sch', 'kar'], ['art', 'kar'], ['mag', 'kar'],
  ['sch', 'mon'], ['lrt', 'sch'], ['srt', 'sch'], ['fli', 'sch'], ['plk', 'sch'],
  ['plk', 'art'], ['plk', 'shw'], ['plk', 'spe'], ['plk', 'kar'], ['lrt', 'plk'], ['srt', 'plk'],
  ['lrt', 'art'], ['lrt', 'mag'], ['lin', 'lrt'], ['shw', 'lrt'],
  ['fli', 'art'], ['fli', 'mag'], ['sch', 'fli'], ['spe', 'fli'],
  ['art', 'mon'], ['lin', 'art'], ['srt', 'art'], ['hor', 'art'],
  ['mon', 'lin'], ['mon', 'lrt'], ['mon', 'srt'],
  ['hor', 'sch'], ['hor', 'mon'],
  ['lin', 'mag'], ['srt', 'mag'], ['hor', 'mag'], ['mon', 'mag'], ['plk', 'mag']
];
/* erwartete Lage für Zeile a gegen Spalte b in Aufstellung s ('f' frontal, 'x' a in der Flanke von b) */
function expOf(a, b, s) {
  if (s === 's') s = 'f';
  const hit = (w, l) => EXP.filter(e => e[0] === w && e[1] === l && (!e[2] || e[2] === s));
  const fav = hit(a, b).length,
    ang = hit(b, a).length;
  if (fav && ang) return 'wid';
  return fav ? 'fav' : ang ? 'ang' : 'neu';
}
const BAND = { fav: [65, 75], neu: [45, 55], ang: [25, 35] };
function mark(p, e) {
  if (p > 80 || p < 20) return '‼';
  if (e === 'wid') return '?';
  const [lo, hi] = BAND[e];
  if (p >= lo && p <= hi) return '✓';
  return p >= lo - 10 && p <= hi + 10 ? '~' : '✗';
}
function load(files) {
  const all = { res: {}, roles: {} };
  for (const f of files) {
    const o = JSON.parse(fs.readFileSync(f, 'utf8'));
    Object.assign(all.res, o.res);
    Object.assign(all.roles, o.roles);
  }
  return all;
}
/* Gewinnquote Zeile a gegen Spalte b: frontal (symmetrisch gespeichert) oder a fällt b in die Flanke */
function pct(D, a, b, s) {
  if (SYM(s)) {
    const r = D.res[`${a}|${b}|${s}`];
    if (r && !r.n) return null;
    if (r) return [(100 * r.w) / r.n, (100 * r.tb) / r.n];
    const q = D.res[`${b}|${a}|${s}`];
    return q && q.n ? [100 - (100 * q.w) / q.n, (100 * q.tb) / q.n] : null;
  }
  const r = D.res[`${a}|${b}|a`];
  return r && r.n ? [(100 * r.w) / r.n, (100 * r.tb) / r.n] : null;
}
function report(D, keys, title, onlyRows) {
  const L = [],
    ab = k => ROLES[k].split(/[ /]/)[0].slice(0, 6);
  L.push(`### ${title}`);
  const have = s => Object.keys(D.res).some(k => k.endsWith('|' + (s === 'x' ? 'a' : s)));
  for (const [s, name] of [['f', 'frontal'], ['x', 'Zeile fällt der Spalte in die Flanke'], ['s', 'hinter gleicher Linie (Schirm)']].filter(([s]) => have(s))) {
    L.push('', `**${name}** – Siegquote der Zeile in %, Zeichen gegen den Zielwert (✓ im Band, ~ bis 10 daneben, ✗ weiter daneben, ‼ über 80/unter 20, ? Vorgabe widersprüchlich)`, '');
    L.push('| | ' + keys.map(ab).join(' | ') + ' |');
    L.push('|---|' + keys.map(() => '---').join('|') + '|');
    for (const a of onlyRows || keys) {
      const cells = keys.map(b => {
        const v = pct(D, a, b, s);
        if (!v) return '';
        const e = expOf(a, b, s);
        return `${Math.round(v[0])}${a === b ? '' : mark(v[0], e)}`;
      });
      L.push(`| **${ROLES[a]}** | ${cells.join(' | ')} |`);
    }
  }
  return L.join('\n');
}
/* Abweichungen als Liste: alle Paare mit Erwartung (oder Ausreißer) außerhalb ihres Bandes */
function misses(D, keys) {
  const out = [];
  for (const a of keys)
    for (const b of keys) {
      if (a === b) continue;
      for (const s of ['f', 'x', 's']) {
        const v = pct(D, a, b, s);
        if (!v) continue;
        const e = expOf(a, b, s),
          m = mark(v[0], e);
        if (SYM(s) && keys.indexOf(b) < keys.indexOf(a) && e === 'neu' && m !== '‼') continue;
        if (m === '✗' || m === '‼') out.push({ a, b, s, p: Math.round(v[0]), e, m, tb: Math.round(v[1]) });
      }
    }
  return out;
}
/* Einheiten mit auffälliger Gesamtquote innerhalb ihrer Rolle (frontal, gegen alle anderen Rollen) */
function unitStats(D) {
  const st = {};
  for (const [k, r] of Object.entries(D.res)) {
    const [a, b, s] = k.split('|');
    if (s !== 'f' || a === b) continue;
    for (const [pk, [w, n]] of Object.entries(r.per)) {
      const [ta, tb] = pk.split('>');
      (st[ta] = st[ta] || [0, 0, a]), (st[tb] = st[tb] || [0, 0, b]);
      st[ta][0] += w;
      st[ta][1] += n;
      st[tb][0] += n - w;
      st[tb][1] += n;
    }
  }
  return st;
}
if (cmd === 'report') {
  const files = process.argv.slice(3);
  const D = load(files),
    keys = Object.keys(ROLES).filter(k => D.roles[k]);
  console.log(report(D, keys, 'Matrix'));
  console.log('\nAbweichungen:');
  misses(D, keys).forEach(x =>
    console.log(`${x.m} ${ROLES[x.a]} ${x.s === 'x' ? 'in die Flanke von' : x.s === 's' ? 'mit Schirm gegen' : 'gegen'} ${ROLES[x.b]}: ${x.p} % (Ziel ${x.e}, Los-Entscheid ${x.tb} %)`)
  );
  console.log('\nEinheiten (frontal, alle Rollen):');
  const st = unitStats(D);
  Object.entries(st)
    .sort((p, q) => p[1][2].localeCompare(q[1][2]) || q[1][0] / q[1][1] - p[1][0] / p[1][1])
    .forEach(([t, [w, n, r]]) => console.log(`${r}\t${t}\t${U[t].n}\tWert ${U[t].val}\t${Math.round((100 * w) / n)} %\t(${n})`));
}
module.exports = { roleOf, ROLES, G, reg, duel, pool, byRole, EXP, expOf };
