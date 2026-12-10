/* Autobattler · Trophäen im Feldzug (Florens, 10.12., 18:22: „Ich hätte außerdem gerne, dass während des Spiels
   Trophäen gesammelt werden, die am Ende in der Bestenliste auftauchen“). Doc: claude/trophaeen.md
   Vorbild: Ehrenzeichen und erbeutete Standarten (Warhammer), Siegeszeichen (Dominions), Erfolge der Steam-Autobattler.
   ABLAUF: Nach jeder Schlacht zählt trZaehl() die Taten mit (S.troZ), trPruef() vergibt daraus Trophäen in drei Stufen
   (Bronze, Silber, Gold; S.troph = { Kürzel: { s: Stufe, r: Schlacht } }). Jede Trophäe gibt es einmal je Feldzug,
   eine höhere Stufe ersetzt die niedrigere. Neue Trophäen melden sich in der nächsten Runde und stehen in der Chronik.
   Am Ende: Trophäensaal über der Bestenliste (trSaalHTML), der Eintrag schickt sie als Feld tr mit (trCode, 44-scores.js),
   die Bestenliste zeigt sie als Leiste kleiner Zeichen (trLeiste). Nur Einzelspiel; der Score bleibt unberührt.
   NEUE TROPHÄE: Eintrag in TROPH – n Name, ic Zeichen, d was zählt, st Schwellen für Bronze/Silber/Gold, v() aktueller Wert
   (aus S.troZ oder anderen Modulen). Neue Zähler: in trZaehl. Kürzel nur Kleinbuchstaben (server.js prüft das Format). */

/* Schwellen gemessen an 132 Siegen in KI-Duellen (10.12., claude/trophaeen.md): Blitzsieg ≈ 5 %, letzte Stehende ≈ 10 %,
   vernichtend mit wenig Verlust ≈ 10 % der Siege */
const TROQ = { blitz: 0.35 /* Anteil von SCW.fastT: so schnell ist ein Blitzsieg */, letzte: 0.1 /* so wenig des eigenen Heeres steht noch */, vern: 0.7 /* so viel des eigenen Heeres steht beim vernichtenden Sieg noch */, leiste: 12 /* Zeichen je Eintrag in der Bestenliste */ };
const TRS = ['', 'Bronze', 'Silber', 'Gold'];
/* Gruppen im Trophäensaal, in dieser Reihenfolge */
const TRG = { schlacht: 'Schlachten', feldzug: 'Feldzug', heer: 'Heer', beute: 'Beute aus besonderen Schlachten' };
const trZ = () =>
  (S.troZ = S.troZ || { n: 0, lauf: 0, serie: 0, nl: 0, unb: 0, auf: 0, vern: 0, ueber: 0, ohne: 0, blitz: 0, lager: 0, brk: 0, knapp: 0, letzte: 0, kl: 0, leichen: 0, orte: 0, erz: 0, neu: 0, hort: 0, tat: [], bio: [], wx: [], fac: [], boss: [] });
const trN = k => () => trZ()[k],
  trL = k => () => trZ()[k].length,
  trHat = k => () => (trZ().boss.includes(k) ? 1 : 0),
  /* Gegenstände an Regimentern und Charakteren */
  trEq = () => [...(S.units || []), ...(S.chr || [])].reduce((a, u) => a + Object.values(u.eq || {}).filter(e => e && e.r).length, 0);
/* g Gruppe · n Name · ic Zeichen · d was zählt · st Schwellen Bronze/Silber/Gold · v() Wert · x(v) Wert als Text (sonst Zahl)
   fix: einmalige Trophäe mit fester Stufe (Wert ≥ 1) */
const TROPH = {
  /* Schlachten: Taten in einer einzelnen Schlacht */
  vern: { g: 'schlacht', n: 'Blutiges Banner', ic: '⚔', d: 'vernichtende Siege, in denen das eigene Heer höchstens 30 % verliert', st: [1, 3, 6], v: trN('vern') },
  ueber: { g: 'schlacht', n: 'Gegen die Übermacht', ic: '⚖', d: 'Sieg gegen ein so viel stärkeres Heer', st: [1.6, 1.9, 2.2], v: trN('ueber'), x: v => `${String(v).replace('.', ',')}-fach` },
  ohne: { g: 'schlacht', n: 'Ohne Verlust', ic: '✠', d: 'Siege, in denen kein eigenes Regiment fällt', st: [1, 3, 6], v: trN('ohne') },
  blitz: { g: 'schlacht', n: 'Blitzsieg', ic: '↯', d: 'besonders schnelle Siege', st: [1, 3, 5], v: trN('blitz') },
  lager: { g: 'schlacht', n: 'Brennende Lager', ic: '♜', d: 'feindliche Lager erobert', st: [3, 8, 15], v: trN('lager') },
  brk: { g: 'schlacht', n: 'Zerschlagene Heere', ic: '⚒', d: 'Siege, in denen das feindliche Heer bricht', st: [3, 8, 15], v: trN('brk') },
  knapp: { g: 'schlacht', n: 'Auf Messers Schneide', ic: '≈', d: 'knapp entschiedene Siege', st: [1, 3, 5], v: trN('knapp') },
  letzte: { g: 'schlacht', n: 'Die letzten Stehenden', ic: '▲', d: 'Siege, in denen höchstens ein Zehntel des eigenen Heeres steht', st: [1, 2, 4], v: trN('letzte') },
  kl: { g: 'schlacht', n: 'Klinge des Schlächters', ic: '†', d: 'feindliche Regimenter, von einem einzigen Regiment in einer Schlacht vernichtet', st: [5, 6, 7], v: trN('kl') },
  leichen: { g: 'schlacht', n: 'Leichenberge', ic: '☗', d: 'feindliche Regimenter vernichtet', st: [40, 100, 200], v: trN('leichen') },
  /* Feldzug: über viele Schlachten */
  serie: { g: 'feldzug', n: 'Siegesserie', ic: '⚑', d: 'Siege in Folge', st: [4, 7, 10], v: trN('serie') },
  unb: { g: 'feldzug', n: 'Ungeschlagen', ic: '◈', d: 'Siege vom Beginn des Feldzugs bis zur ersten Niederlage', st: [5, 10, 15], v: trN('unb') },
  auf: { g: 'feldzug', n: 'Unbeugsam', ic: '↺', d: 'Siege direkt nach zwei oder mehr Niederlagen', st: [1, 2, 4], v: trN('auf') },
  fahrt: { g: 'feldzug', n: 'Lange Fahrt', ic: '⧗', d: 'Schlachten geschlagen', st: [15, 30, 50], v: trN('n') },
  gen: { g: 'feldzug', n: 'Generalsbezwinger', ic: '♚', d: 'feindliche Generäle besiegt', st: [2, 5, 10], v: () => (S.echFell || []).length },
  erz: { g: 'feldzug', n: 'Kopf des Erzfeinds', ic: '☠', d: 'Erzfeind besiegt (seine Stufe)', st: [1, 2, 3], v: trN('erz') },
  fac: { g: 'feldzug', n: 'Bezwinger der Völker', ic: '⚜', d: 'verschiedene Völker besiegt', st: [3, 5, 7], v: trL('fac') },
  neu: { g: 'feldzug', n: 'Wildnisjäger', ic: '♣', d: 'Siege über Heere der Wildnis', st: [1, 3, 6], v: trN('neu') },
  bio: { g: 'feldzug', n: 'Weltenwanderer', ic: '△', d: 'Landschaften mit einem Sieg', st: [3, 5, 7], v: trL('bio') },
  wx: { g: 'feldzug', n: 'Allwetterheer', ic: '☂', d: 'Wetterlagen mit einem Sieg', st: [2, 4, 5], v: trL('wx') },
  orte: { g: 'feldzug', n: 'Entdecker', ic: '◆', d: 'Siege an besonderen Orten', st: [1, 2, 4], v: trN('orte') },
  bezw: { g: 'feldzug', n: 'Bezwinger aller Heere', ic: '♛', d: 'alle feindlichen Heere aus dem Feldzug geworfen', st: [1, 1, 1], fix: 3, v: () => (S.ausSieg ? 1 : 0) },
  ehre: { g: 'feldzug', n: 'Ruhm der Gerechten', ic: '☀', d: 'höchster guter Ruf', st: [1, 1, 1], fix: 2, v: () => (typeof rufLv === 'function' && rufLv() >= 2 ? 1 : 0) },
  furcht: { g: 'feldzug', n: 'Schrecken der Lande', ic: '☾', d: 'höchster gefürchteter Ruf', st: [1, 1, 1], fix: 2, v: () => (typeof rufLv === 'function' && rufLv() <= -2 ? 1 : 0) },
  /* Heer: wie es am Ende dasteht */
  ruhm: { g: 'heer', n: 'Ruhmreiche Regimenter', ic: '★', d: 'Regimenter mit einem Namen aus ihren Taten', st: [1, 3, 5], v: trL('tat') },
  alt: { g: 'heer', n: 'Altgediente', ic: '✪', d: 'Regimenter mit ★★★', st: [1, 3, 5], v: () => (S.units || []).filter(u => (u.s || 1) >= 4).length },
  helden: { g: 'heer', n: 'Heldenrunde', ic: '✦', d: 'Helden, die sich dem Heer angeschlossen haben', st: [2, 4, 6], v: () => (typeof heroFound === 'function' ? heroFound().length : 0) },
  selten: { g: 'heer', n: 'Seltene Banner', ic: '❂', d: 'seltene Einheiten im Heer', st: [1, 3, 5], v: () => (S.units || []).filter(u => U[u.t] && U[u.t].rare).length },
  guete: { g: 'heer', n: 'Meisterhandwerk', ic: '⚙', d: 'höchste Güte eines Regiments', st: [4, 6, 8], v: () => Math.max(0, ...(S.units || []).map(u => u.q || 0)) },
  schatz: { g: 'heer', n: 'Schatzkammer', ic: '⚱', d: 'Gegenstände an Regimentern und Charakteren', st: [3, 8, 15], v: trEq },
  fremd: { g: 'heer', n: 'Vielvölkerheer', ic: '☯', d: 'Regimenter fremder Völker im Heer', st: [1, 3, 5], v: () => (S.units || []).filter(u => U[u.t] && !isK(u) && U[u.t].fac && U[u.t].fac !== S.fac).length },
  schau: { g: 'heer', n: 'Heerschau', ic: '▦', d: 'Regimenter im Heer', st: [10, 14, 18], v: () => (S.units || []).filter(u => U[u.t] && !isK(u) && !u.tmp).length },
  /* Beute aus besonderen Schlachten: einmalig */
  hort: { g: 'beute', n: 'Drachengold', ic: '◎', d: 'den Drachenhort der Schatzkarte erobert', st: [1, 1, 1], fix: 3, v: trN('hort') },
  herr: { g: 'beute', n: 'Krone des Kriegsherrn', ic: '♔', d: 'einen Kriegsherrn besiegt', st: [1, 1, 1], fix: 3, v: trHat('herr') },
  beute: { g: 'beute', n: 'Beutestücke', ic: '❖', d: 'Trophäen für das Lager aus der Kartenwahl', st: [2, 4, 6], v: () => (S.zier || []).length }
};
/* je Fürst der Wildnis ein Schädel (33-boss.js, BOSSM), Kürzel fuersta, fuerstb … */
if (typeof BOSSM !== 'undefined')
  BOSSM.forEach((B, m) => {
    TROPH['fuerst' + String.fromCharCode(97 + m)] = { g: 'beute', n: `Schädel: ${(U[B.u] && U[B.u].n) || 'Fürst der Wildnis'}`, ic: '♞', d: 'diesen Fürsten der Wildnis besiegt', st: [1, 1, 1], fix: 3, v: trHat('m' + m) };
  });
/* je Volk eine erbeutete Standarte (Kürzel std + Volk), für den ersten Sieg gegen ein Heer dieses Volkes */
FK.forEach(f => {
  if (/^[a-z]{2,4}$/.test(f))
    TROPH['std' + f] = { g: 'beute', n: `Standarte: ${FAC[f] ? FAC[f].n : f}`, ic: '⚐', d: 'erbeutet beim ersten Sieg gegen dieses Volk', st: [1, 1, 1], fix: 2, v: () => (trZ().fac.includes(f) ? 1 : 0) };
});
const trOn = () => !!(S && S.fac && !S.mp);
/* Stufe zu einem Wert: die höchste erreichte Schwelle (0 = keine); einmalige Trophäen haben eine feste Stufe */
const trStufe = (T, v) => (T.fix ? (v >= 1 ? T.fix : 0) : v >= T.st[2] ? 3 : v >= T.st[1] ? 2 : v >= T.st[0] ? 1 : 0);
/* Taten einer Schlacht zählen (Bericht r.rep wie in 44-scores.js) */
function trZaehl(r) {
  const z = trZ(),
    R = r.rep || [],
    win = r.out === 'win',
    mine = R.filter(o => o.side === 0 && !o.sg),
    foe = R.filter(o => o.side === 1 && !o.sg),
    sum = (L, k) => L.reduce((a, o) => a + (o[k] || 0), 0),
    t = r.frames && r.frames.length ? r.frames[r.frames.length - 1].t : SCW.fastT,
    O = S.opp || {};
  z.n++;
  z.lauf = win ? z.lauf + 1 : 0;
  z.serie = Math.max(z.serie, z.lauf);
  if (z.unb === z.n - 1 && win) z.unb = z.n;
  if (win && z.nl >= 2) z.auf++;
  z.nl = win ? 0 : z.nl + 1;
  z.leichen += sum(mine, 'kl');
  z.kl = Math.max(z.kl, ...mine.map(o => o.kl || 0));
  if (S.troNem && !S.nem && win) z.erz = Math.max(z.erz, S.troNem);
  S.troNem = 0;
  (S.units || []).forEach(u => u.tat && !z.tat.includes(u.uid) && z.tat.push(u.uid));
  if (!win) return;
  const n0 = sum(foe, 'n0'),
    m0 = sum(mine, 'n0'),
    add = (k, v) => v && !z[k].includes(v) && z[k].push(v);
  const keep = m0 > 0 ? sum(mine, 'n') / m0 : 0;
  if (n0 > 0 && sum(foe, 'n') / n0 <= (typeof ECHQ !== 'undefined' ? ECHQ.crush : 0.15) && keep >= TROQ.vern) z.vern++;
  z.ueber = Math.max(z.ueber, Math.floor((10 * repStr(R, 1)) / repStr(R, 0)) / 10);
  if (mine.length && mine.every(o => o.n > 0)) z.ohne++;
  if (m0 > 0 && keep <= TROQ.letzte) z.letzte++;
  if (t <= SCW.fastT * TROQ.blitz) z.blitz++;
  if (r.kd === 1) z.lager++;
  if (r.brk === 1) z.brk++;
  if (r.tb) z.knapp++;
  if (S.map && S.map.hsite) z.orte++;
  if (S.map && typeof hortIdx === 'function' && S.map.i === hortIdx() && (S.tmap || 0) >= TMQ.need) z.hort = 1;
  add('bio', S.map && typeof bioOf === 'function' ? bioOf(S.map.i) : '');
  add('wx', S.wx || 'klar');
  if (O.boss) add('boss', O.boss.k === 'monster' ? 'm' + O.boss.m : 'herr');
  else if (O.neu) z.neu++;
  else add('fac', O.fac);
}
/* Trophäen vergeben; gibt die neuen (oder aufgestiegenen) zurück */
function trPruef() {
  if (!trOn()) return [];
  const H = (S.troph = S.troph || {}),
    neu = [];
  for (const k in TROPH) {
    const s = trStufe(TROPH[k], TROPH[k].v());
    if (s > ((H[k] && H[k].s) || 0)) {
      H[k] = { s, r: S.round || 0 };
      neu.push(k);
    }
  }
  return neu;
}
const trName = k => `${TROPH[k].n} (${TRS[S.troph[k].s]})`;
hookOn('round', () => {
  if (!trOn()) return;
  /* Erzfeind dieser Runde merken: 33-glory.js löscht ihn nach seinem Fall (S.nem = null), die Stufe braucht trZaehl */
  S.troNem = typeof nemIsOpp === 'function' && nemIsOpp() ? S.nem.lv : 0;
  if (!S.troMsg) return;
  const t = ` <b>Trophäe errungen:</b> ${S.troMsg}.`;
  S.msg0 = (S.msg0 || '') + t;
  S.msg = (S.msg || '') + t;
  S.troMsg = '';
});
hookOn('battle', r => {
  if (!trOn() || !r || S.troR === S.round) return;
  S.troR = S.round;
  trZaehl(r);
  const neu = trPruef();
  if (!neu.length) return;
  S.troMsg = neu.map(trName).join(', ');
  if (typeof chronAdd === 'function') neu.forEach(k => chronAdd('troph', `Trophäe errungen: ${trName(k)}.`));
});
hookOn('newRun', () => {
  S.troph = {};
  S.troZ = null;
  S.troNem = 0;
  S.troMsg = '';
});
if (typeof CHRK !== 'undefined') CHRK.troph = '♕';

/* ---------- Anzeige ---------- */
/* Trophäen geordnet: Gold zuerst, dann nach Reihenfolge in TROPH */
const trListe = H =>
  Object.keys(H || {})
    .filter(k => TROPH[k] && H[k].s >= 1 && H[k].s <= 3)
    .sort((a, b) => H[b].s - H[a].s || Object.keys(TROPH).indexOf(a) - Object.keys(TROPH).indexOf(b));
/* für die Bestenliste: "serie3,erz1" (server.js prüft das Format) */
const trCode = () => {
  trPruef();
  return trListe(S.troph).map(k => k + S.troph[k].s).join(',');
};
const trLies = c =>
  String(c || '')
    .split(',')
    .map(x => /^([a-z]+)([1-3])$/.exec(x))
    .filter(m => m && TROPH[m[1]])
    .reduce((H, m) => ((H[m[1]] = { s: +m[2] }), H), {});
/* Leiste kleiner Zeichen in Stufenfarbe (Bestenliste); bei vielen Trophäen die besten TROQ.leiste und „+n“ */
function trLeiste(c) {
  const H = trLies(c),
    L = trListe(H),
    i = k => `<i class="tphk s${H[k].s}" title="${TROPH[k].n} (${TRS[H[k].s]})">${TROPH[k].ic}</i>`;
  if (!L.length) return '';
  const mehr = L.length - TROQ.leiste;
  return `<span class="tphl">${L.slice(0, TROQ.leiste).map(i).join('')}${mehr > 0 ? `<i class="tphk tphm" title="${L.slice(TROQ.leiste).map(k => TROPH[k].n).join(', ')}">+${mehr}</i>` : ''}</span>`;
}
/* Bild einer Trophäe im Saal: hier das Zeichen; 44-trophaeen-berg.js setzt ein Pixelbild ein (huelle) */
function trIcon(k, s) {
  return `<span class="tphk s${s}">${TROPH[k].ic}</span>`;
}
/* Trophäensaal am Ende des Feldzugs, nach Gruppen */
function trSaalHTML() {
  if (!trOn()) return '';
  trPruef();
  const H = S.troph,
    L = trListe(H),
    kopf = `<summary>Trophäensaal: <b>${L.length} von ${Object.keys(TROPH).length}</b></summary>`;
  if (!L.length) return `<details class="chron trsaal" open>${kopf}<p class="note">Dein Heer hat in diesem Feldzug keine Trophäe errungen.</p></details>`;
  const kachel = k => {
    const T = TROPH[k],
      v = T.v(),
      w = T.fix ? '' : `: ${T.x ? T.x(v) : v}`;
    return `<li class="tphc s${H[k].s}">${trIcon(k, H[k].s)}<span><b>${T.n}</b><small>${TRS[H[k].s]} · Schlacht ${H[k].r}</small><small>${T.d}${w}</small></span></li>`;
  };
  return `<details class="chron trsaal" open>${kopf}${Object.keys(TRG)
      .map(g => {
        const G = L.filter(k => TROPH[k].g === g);
        return G.length ? `<h4 class="tphg">${TRG[g]}</h4><ol class="tphs">${G.map(kachel).join('')}</ol>` : '';
      })
      .join('')}</details>`;
}
REAKX.push(() =>
  `<b>Trophäen:</b> Für Taten im Feldzug – Siegesserien, vernichtende Siege, Siege gegen die Übermacht, den Kopf des Erzfeinds, ein Heer voller Veteranen und vieles mehr – erringt dein Heer Trophäen in Bronze, Silber und Gold. Besondere Schlachten bringen eigene Beute: die Standarte jedes Volkes beim ersten Sieg gegen es, den Schädel eines Fürsten der Wildnis, die Krone eines Kriegsherrn, das Gold des Drachenhorts. Sie stehen am Ende im Trophäensaal und neben deinem Namen in der Bestenliste. Den Score ändern sie nicht.`);
