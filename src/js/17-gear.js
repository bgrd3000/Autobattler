/* Autobattler · Ausrüstung (0.15)
   Regimenter tragen Banner, Rüstung und Waffe; Charaktere Talisman, Artefakt und einen Trank oder Zauber (einmalig).
   Ein Gegenstand gehört genau zu einem Platz (slotOf). Gespeichert in o.eq = { b, r, w } bzw. { t, a, c }, je { r: Kennung, q: Güte }.
   Talismane wirken als Aura (Angriff, Rüstung, Standhaftigkeit, Heilung) auf das eigene und benachbarte Regimenter.
   Neue Rezepte: Kristall, Arkan, Kräuter, Silber und Stein lassen sich in der Alchemie mit Elementen mischen (gearResult). */

/* ── Plätze ───────────────────────────────────────────────────────────────────────────────────── */
const SLU = ['b', 'r', 'w'],
  SLC = ['t', 'a', 'c'],
  SLN = { b: 'Banner', r: 'Rüstung', w: 'Waffe', t: 'Talisman', a: 'Artefakt', c: 'Trank/Zauber' },
  SLI = { b: '⚑', r: '⛨', w: '⚔', t: '✧', a: '✦', c: '⚗' };
const isChr = o => !!(o && o.c && CHR[o.c] && o.uid == null);
/* der Feldhauptmann (CHR.free) hat keine Plätze */
/* seltene Einheiten (18-rare.js) können einen Platz mehr haben (U[t].xs, z. B. ✦ Artefakt) */
const slotsOf = o => (isChr(o) ? (CHR[o.c].free ? [] : SLC) : U[o.t] && U[o.t].xs ? [...SLU, ...U[o.t].xs] : SLU);
/* fehlende Merkmal-Texte (Fähigkeiten, die es bisher nur angeboren gab) */
Object.assign(TRC, {
  aura: v => `Kriegsbanner: +${v} Angriff für Verbündete im Umkreis von 12`,
  ward: v => `Schutzbanner: +${v} Rüstung für Verbündete im Umkreis von 12`,
  banner: () => 'Standarte: Verbündete im Umkreis von 15 +1 bei Mutproben'
});

/* Platz eines Gegenstands aus seinen Fähigkeiten und Werten (alte Gegenstände haben keinen festen Platz) */
const TRSL = {
  w: ['burn', 'freeze', 'jump', 'chain', 'stun', 'splash', 'pierceM', 'hunt', 'ls', 'berserk', 'echo', 'haste', 'root', 'crit'],
  r: ['rhalf', 'shield', 'rg', 'dodge', 'imm', 'rebirth', 'mist', 'shade', 'steady', 'glare', 'gravity', 'deathB', 'mend'],
  b: ['fear', 'dread', 'sap', 'pull', 'dispel', 'blink', 'aura', 'ward', 'banner'],
  a: ['holy', 'storm', 'revive', 'plague', 'soul', 'crush', 'drain', 'rewind', 'bloodP']
};
const RELSL = { sw: 'w', va: 'w', kl: 'w', hm: 'w', zgk: 'w', zdn: 'w', ba: 'b', am: 't', rk: 't', ft: 'c', sh2: 'c' };
function slotOf(id) {
  const R = RELI[id];
  if (!R) return 'w';
  if (R.sl) return R.sl;
  let s = RELSL[id] || (R.tal ? 't' : '');
  if (!s) {
    const tr = Object.keys(R.tr || {});
    for (const k of ['a', 'b', 'w', 'r']) if (tr.some(t => TRSL[k].includes(t))) s = s || k;
  }
  if (!s) {
    const st = RS[id] || {};
    s = st.atk > 0 ? 'w' : st.ld && !st.arm ? 'b' : 'r';
  }
  R.sl = s;
  return s;
}
/* Güte → Stärke eines Gegenstands (Güte 2 = 1,0; je Stufe +25 %, höchstens ×2,5) */
const rqF = q => Math.min(2.5, 0.75 + 0.25 * Math.max(0, (q || 2) - 2));

/* Ausrüstung eines Regiments/Charakters; alte Speicherstände (o.rel) werden einmal umgestellt */
function eqOf(o) {
  if (!o) return {};
  if (!o.eq) o.eq = {};
  if (o.rel) {
    const s = slotOf(o.rel),
      ok = slotsOf(o).includes(s) ? s : isChr(o) ? 'a' : SLU.includes(s) ? s : '';
    if (ok && !o.eq[ok]) o.eq[ok] = { r: o.rel, q: o.relq || 2 };
    else if (typeof S !== 'undefined' && S && S.stash) S.stash.push({ type: 'rel', r: o.rel, q: o.relq || 2 });
    o.rel = '';
    o.relq = 0;
  }
  return o.eq;
}
const eqList = o =>
  Object.entries(eqOf(o))
    .filter(([, e]) => e && RELI[e.r])
    .map(([sl, e]) => [sl, e.r, e.q || 2]);
const eqHas = (o, id) => eqList(o).some(([, r]) => r === id);
/* Gegenstandswerte in Prozent (0.19): Angriff und LP von Waffe, Rüstung und Banner zählen als Anteil der Werte des
   Regiments, damit ein Gegenstand bei großen und verschmolzenen Regimentern nicht verpufft. Je Punkt des
   Gegenstands GEARP.atk bzw. GEARP.hp (Anteil), mal Güte (gearQ: Güte 3 = 1, je Stufe ±GEARP.q). Der Kampf
   rechnet mit dem genauen Angriff (stats().atkF), die Karte zeigt ihn gerundet. Rüstung bleibt in Punkten (gearArm, im Kampf
   ebenfalls genau: stats().armF), Initiative, Standhaftigkeit und Tempo ebenso.
   tn, tp, tq: Stärke der Fähigkeiten (trQ). Eingestellt mit tools/gear-tune.js (Ziel und Messung: claude/gegenstaende-wirkung.md). */
const GEARP = { atk: 0.07, hp: 0.012, q: 0.33, arm: 0.6, aq: 0.25, tn: 2, tp: 1.6, tq: 0.25 },
  GEARPK = ['atk', 'hp'],
  gearQ = q => Math.max(0.4, 1 + GEARP.q * ((q || 2) - 3)),
  /* Rüstungspunkte der Regiments-Ausrüstung: Grundfaktor GEARP.arm, je Gütestufe ±GEARP.aq (genauer Wert) */
  gearArm = (v, q) => v * GEARP.arm * Math.max(0.4, 1 + GEARP.aq * ((q || 2) - 3)),
  gearPctOn = sl => sl === 'w' || sl === 'r' || sl === 'b';
/* Anteile eines Gegenstands: { atk, hp } als Bruchteil der Regimentswerte */
function gearPct(r, q) {
  /* geschmiedet (17-forge.js): exakte Anteile ohne Gütefaktor */
  if (RELI[r] && RELI[r].fx) return { atk: RELI[r].fx.atkP || 0, hp: RELI[r].fx.hpP || 0 };
  const st = RS[r] || {},
    f = gearQ(q);
  return { atk: (st.atk || 0) * GEARP.atk * f, hp: (st.hp || 0) * GEARP.hp * f };
}
/* Summe der Anteile aller Gegenstände eines Regiments */
function eqPct(o) {
  const p = { atk: 0, hp: 0 };
  for (const [sl, r, q] of eqList(o)) {
    if (!gearPctOn(sl)) continue;
    const g = gearPct(r, q);
    p.atk += g.atk;
    p.hp += g.hp;
  }
  return p;
}
/* Feste Werte aller Gegenstände (ohne Talisman-Aura und Verbrauchsgüter); Angriff und LP von Regiments-Ausrüstung
   stehen in eqPct */
function eqStats(o) {
  const st = {};
  for (const [sl, r, q] of eqList(o)) {
    if (sl === 'c' || sl === 't') continue;
    /* geschmiedet: Rüstung, Initiative, Standhaftigkeit exakt (17-forge.js) */
    if (RELI[r].fx) {
      for (const k of ['arm', 'ini', 'ld']) if (RELI[r].fx[k]) st[k] = (st[k] || 0) + (k === 'arm' ? RELI[r].fx[k] : Math.round(RELI[r].fx[k]));
      if (RELI[r].fx.spdP) st.spdP = (st.spdP || 0) + RELI[r].fx.spdP;
      continue;
    }
    for (const k in RS[r] || {}) {
      if (gearPctOn(sl) && GEARPK.includes(k)) continue;
      st[k] = (st[k] || 0) + (k === 'arm' && gearPctOn(sl) ? gearArm(RS[r][k], q) : Math.round(RS[r][k] * rqF(q)));
    }
  }
  /* Rüstung: genauer Wert für den Kampf (armF), gerundet für die Karte */
  if (st.arm) {
    st.armF = st.arm;
    st.arm = Math.round(st.arm);
  }
  return st;
}
/* Fähigkeiten aller Gegenstände (Talisman und Verbrauchsgut ausgenommen) */
function eqTr(o) {
  const tr = {};
  for (const [sl, r, q] of eqList(o)) if (sl !== 'c' && sl !== 't') Object.assign(tr, RELI[r].fx ? RELI[r].tr : trQ(RELI[r].tr, q));
  return tr;
}
/* Talisman als Aura: Angriff, Rüstung, Standhaftigkeit, Heilung (aus LP) */
function eqAura(o) {
  const e = eqOf(o).t;
  if (!e || !RELI[e.r]) return null;
  /* geschmiedeter Talisman: Aura exakt */
  if (RELI[e.r].fx && RELI[e.r].fx.aura) {
    const A = RELI[e.r].fx.aura;
    return { atk: Math.round(A.atk), arm: Math.round(A.arm), ld: Math.round(A.ld), heal: Math.round(A.heal), ini: Math.round(A.ini), c: RELI[e.r].c };
  }
  const st = RS[e.r] || {},
    f = rqF(e.q);
  return {
    atk: Math.round((st.atk || 0) * f),
    arm: Math.round((st.arm || 0) * f),
    ld: Math.round((st.ld || 0) * f),
    heal: Math.round(((st.hp || 0) / 6) * f),
    ini: Math.round((st.ini || 0) * f),
    c: RELI[e.r].c
  };
}
/* Verbrauchsgut eines Charakters: { use, v } (einmal je Schlacht) */
function eqUse(o) {
  const e = eqOf(o).c;
  if (!e || !RELI[e.r] || !RELI[e.r].use) return null;
  const U0 = RELI[e.r].use;
  if (RELI[e.r].fx) return { use: U0.k, v: U0.v, n: RELI[e.r].n };
  const v = Math.round(U0.v * rqF(e.q));
  return { use: U0.k, v: U0.k === 'heal' ? Math.min(90, v) : U0.k === 'haste' ? Math.min(150, v) : v, n: RELI[e.r].n };
}
/* Farbe für die Anzeige auf dem Feld */
const eqCol = (o, sl) => {
  const e = eqOf(o)[sl];
  return e && RELI[e.r] ? RELI[e.r].c : '';
};
/* Rüstungs-Werkstoffe: wie das Regiment auf der Karte aussieht
   t = Färbung der Figuren, g = Farbe des Glanzes (leer = matt), r = Glanz-Takt (Blitzer je Sekunde und Regiment) */
const MAT = {
  mithril: { n: 'Mithril', t: 0xd2e4ff, g: '#eef7ff', r: 3.2 },
  silber: { n: 'Silber', t: 0xe8e8f2, g: '#ffffff', r: 2.4 },
  gold: { n: 'Gold', t: 0xffe3a0, g: '#fff0b0', r: 2.6 },
  kristall: { n: 'Kristall', t: 0xd4f6ff, g: '#a8f0ff', r: 2.8 },
  runen: { n: 'Runen', t: 0xdcd2ff, g: '#c8a8ff', r: 1.6 },
  adamant: { n: 'Adamant', t: 0xa8b0c0, g: '#dfe8ff', r: 2.2 },
  orichalkum: { n: 'Orichalkum', t: 0xffc89a, g: '#ffe2b8', r: 3 },
  obsidian: { n: 'Obsidian', t: 0x9a90a8, g: '#d8b0ff', r: 1.2 },
  schuppe: { n: 'Schuppen', t: 0xcce8c4, g: '#d8ffc8', r: 1 },
  stein: { n: 'Stein', t: 0xc8c0b4, g: '', r: 0 },
  rinde: { n: 'Rinde', t: 0xdcd0a8, g: '', r: 0 },
  schatten: { n: 'Schatten', t: 0x9890ac, g: '', r: 0 },
  nebel: { n: 'Nebel', t: 0xe4ecf4, g: '', r: 0 }
};
/* Werkstoff der angelegten Rüstung ('' = keine) */
const eqMat = o => {
  const e = eqOf(o).r,
    m = e && RELI[e.r] && RELI[e.r].mat;
  return m && MAT[m] ? m : e ? 'stein' : '';
};
/* Text eines Gegenstands bei seiner Güte (für Menüs) */
function relDescQ(r, q) {
  const R = RELI[r];
  if (!R) return '';
  if (R.fx) return forgeDesc(r);
  if (R.use) {
    const v = Math.round(R.use.v * rqF(q));
    return USEN[R.use.k](R.use.k === 'heal' ? Math.min(90, v) : R.use.k === 'haste' ? Math.min(150, v) : v);
  }
  const f = rqF(q),
    st = {},
    pc = gearPctOn(slotOf(r)),
    P = pc ? gearPct(r, q) : null;
  for (const k in RS[r] || {}) if (!(pc && GEARPK.includes(k))) st[k] = pc && k === 'arm' ? Math.round(gearArm(RS[r][k], q) * 10) / 10 : Math.round(RS[r][k] * f);
  const pt = v => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(v * 100))} %`,
    ps = pc ? [P.atk ? `${pt(P.atk)} Angriff` : '', P.hp ? `${pt(P.hp)} LP` : ''].filter(Boolean).join(', ') : '';
  const s = [ps, stTxt(st), ...Object.entries(trQ(R.tr, q)).map(([t, v]) => (TRC[t] ? TRC[t](v) : ''))].filter(Boolean).join(' · ');
  if (slotOf(r) === 't') return 'Aura im Umkreis von 12: ' + s;
  /* Rüstung: wie das Regiment auf der Karte aussieht */
  const M = R.mat && MAT[R.mat];
  return M ? s + ' · auf dem Feld ' + (M.g ? 'glänzt das Regiment in ' + M.n : 'trägt das Regiment ' + M.n) : s;
}

/* ── Verbrauchsgüter (Tränke und Zauber, einmal je Schlacht) ─────────────────────────────────────── */
const USEN = {
  heal: v => `Heiltrank: einmal, wenn das Regiment unter 40 % fällt – heilt ${v} % der LP`,
  rage: v => `Wuttrank: beim ersten Nahkampf ${v === 1 ? '' : ''}+${v} Angriff für 8 s`,
  ward: v => `Steinhaut: beim ersten Treffer +${v} Rüstung für 8 s`,
  haste: v => `Eiltrank: zu Beginn ${v} % schneller für 10 s`,
  rally: () => 'Mutelixier: die erste verpatzte Mutprobe gilt als bestanden',
  fire: v => `Feuerrolle: einmal ein Feuerball auf den ersten Gegner in 30 Schritt (${v} Schaden im Umkreis von 5)`,
  frost: v => `Frostrolle: einmal ein Eisstoß auf den ersten Gegner in 30 Schritt (${v} Schaden, erstarren 2 s)`
};

/* ── Güte 4–6 für Kristall, Arkan, Kräuter, Silber, Stein ───────────────────────────────────────── */
const GQ6 = ['k', 'a', 'u', 's', 't'];
Object.assign(GRN, {
  k: [...GRN.k, 'Sternsaphir', 'Mondopal', 'Urkristall'],
  a: [...GRN.a, 'Ätherstaub', 'Leerenfunke', 'Urarkan'],
  u: [...GRN.u, 'Mondblume', 'Drachenwurz', 'Weltenbaumblatt'],
  s: [...GRN.s, 'Mithril', 'Adamant', 'Orichalkum'],
  t: [...GRN.t, 'Obsidian', 'Runenstein', 'Weltenstein']
});
/* Namen für Güte 4–6 der übrigen Rohstoffe (kommen seit 1.12. auch edel im Draft; als edle Zutat der Ausrüstungs-Alchemie
   zählen weiter nur die Steine aus GQ6) */
Object.assign(GRN, {
  e: [...GRN.e, 'Damaszener', 'Meteoreisen', 'Götterstahl'],
  h: [...GRN.h, 'Eisenholz', 'Mondholz', 'Weltenesche'],
  l: [...GRN.l, 'Basiliskenhaut', 'Behemothhaut', 'Urwyrmhaut'],
  o: [...GRN.o, 'Elfenrösser', 'Sturmrösser', 'Himmelsrösser'],
  n: [...GRN.n, 'Spinnenseide', 'Mondseide', 'Sternengarn'],
  p: [...GRN.p, 'Höllenpulver', 'Sternenpulver', 'Weltenfeuer'],
  c: [...GRN.c, 'Titanenknochen', 'Wyrmgebein', 'Urgebein']
});
/* Name je Güte (stName in 10-resources kennt nur 1–3) */
const stNameQ = st => (!RES[st.k].el && GRN[st.k] && GRN[st.k][stQ(st) - 1]) || stName(st);
/* früher die Güte 4–6 im Draft; seit 2.12. würfelt 30-state.js (rollRawQ, QHI) alle Güten zusammen.
   Bleibt für ältere Aufrufer: jeder Rohstoff kommt manchmal edel (Güte 4–6). */
function rollQ6(it, r) {
  if (!it || !RES[it.k] || RES[it.k].el) return it;
  const y = Math.random(),
    b = Math.min(0.04, r * 0.004);
  if (y < 0.006 + b / 4) it.q = 6;
  else if (y < 0.025 + b / 2) it.q = 5;
  else if (y < 0.08 + b) it.q = 4;
  return it;
}

/* ── Ausrüstungs-Alchemie: Rohstoffe (Ziffern) + Elemente ─────────────────────────────────────────── */
/* Ziffern je Rohstoff: Güte 1–3 → 1–5, edle Güte 4–6 → 6–0 (eigene Zutat mit eigenen Rezepten) */
const GRK = { k: '1', a: '2', u: '3', s: '4', t: '5' },
  GRKH = { k: '6', a: '7', u: '8', s: '9', t: '0' },
  GRD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  GHI = ['6', '7', '8', '9', '0'],
  GSYM = [...ELS, ...GRD];
const grSym = st => (stQ(st) >= 4 ? GRKH : GRK)[st.k];
const grRes = d => Object.keys(GRK).find(r => GRK[r] === d || GRKH[r] === d);
/* ── Seltenheit der Zutaten → Güte des Ergebnisses (für alle Alchemie) ──────────────────────────────
   je Stein: einfacher Element-Stein 1, seltener 2; Rohstoff Güte 1–3: 1, Güte 4–5: 2, Güte 6: 3.
   Güte = 1 + Summe, zwischen 2 und 6: ein Stein 2, zwei 3, drei 4, mit seltenen Zutaten bis 6. */
/* veredelte Element-Steine (19-refine.js) zählen je Güte über 1 einen Punkt mehr */
const alcVal = st =>
  RES[st.k].el ? (ESR.includes(st.k) ? 2 : 1) + stQ(st) - 1 : stQ(st) >= 6 ? 3 : stQ(st) >= 4 ? 2 : 1;
const alcQ = stones => Math.max(2, Math.min(6, 1 + stones.reduce((a, st) => a + alcVal(st), 0)));
/* Fähigkeiten, deren Zahl mit der Güte wächst (der Rest sind Schalter) */
const TRQ = { rg: 1, hunt: 1, haste: 1, echo: 1, crit: 1, mend: 1, deathB: 1, storm: 1, plague: 1, crush: 1, dodge: 1, aura: 1, ward: 1 };
/* Fähigkeiten von Gegenständen sind stärker als angeborene (0.19): Zahlen ×GEARP.tn, Anteile ×GEARP.tp, je Gütestufe
   ±GEARP.tq (Güte 3 = 1), je mit Obergrenze TRCAP */
const TRCAP = { dodge: 0.45, echo: 0.5, crit: 0.5, haste: 0.6 };
function trQ(tr, q) {
  const f = Math.min(2.5, Math.max(0.4, 1 + GEARP.tq * ((q || 2) - 3))),
    o = {};
  for (const t in tr || {}) {
    const v = tr[t];
    o[t] = !TRQ[t]
      ? v
      : v < 1
        ? Math.min(TRCAP[t] || 0.6, Math.round(v * GEARP.tp * f * 20) / 20)
        : Math.max(1, Math.round(v * GEARP.tn * f));
  }
  return o;
}
/* Fähigkeit vom Gegenstand zur angeborenen: Zahlen addieren sich (mit Obergrenze), Schalter bleiben */
function trAdd(B0, tr) {
  const o = {};
  for (const t in tr) {
    const a = B0[t],
      v = tr[t];
    o[t] = TRQ[t] && typeof a === 'number' && a > 0 ? (v < 1 ? Math.min(TRCAP[t] || 0.6, +(a + v).toFixed(2)) : a + v) : v;
  }
  return o;
}
const gearKey = s =>
  [...(s || '')]
    .filter(e => GSYM.includes(e))
    .sort((a, b) => GSYM.indexOf(a) - GSYM.indexOf(b))
    .join('');
/* Rezepte: th = bevorzugte Zutaten (Ziffern = Rohstoffe), sl = Platz, st/tr = Werte/Fähigkeiten, use = Verbrauch */
const GEARR = [
  /* Banner */
  { th: '44', n: 'Ahnenbanner', pw: 2, ic: 'GE', sl: 'b', st: { ld: 1 }, tr: { aura: 1 } },
  { th: '4r', n: 'Schutzstandarte', pw: 2, ic: 'SI', sl: 'b', tr: { ward: 1 } },
  { th: '4b', n: 'Sturmstandarte', ic: 'b', sl: 'b', st: { ld: 1 }, tr: { haste: 0.15 } },
  { th: '4d', n: 'Schreckensbanner', pw: 2, ic: 'd', sl: 'b', tr: { fear: 1 } },
  { th: '45', n: 'Banner der Standhaftigkeit', ic: 'GE', sl: 'b', st: { ld: 3 }, tr: { steady: 1 } },
  { th: '43', n: 'Heilerbanner', pw: 2, ic: 'KL', sl: 'b', tr: { mend: 1 } },
  { th: '42', n: 'Runenbanner', pw: 2, ic: 'MA', sl: 'b', tr: { dispel: 1 } },
  { th: '41', n: 'Kristallwimpel', ic: 'u-star', sl: 'b', st: { ini: 2, ld: 1 } },
  { th: '4l', n: 'Mondstandarte', pw: 2, ic: 'u-star', sl: 'b', st: { ld: 2 }, tr: { banner: 1 } },
  { th: '4x', n: 'Totenbanner', pw: 2, ic: 'r', sl: 'b', tr: { sap: 1 } },
  /* Rüstungen */
  { th: '55', n: 'Steinhautharnisch', mat: 'stein', ic: 'SI', sl: 'r', st: { arm: 3, hp: 6 } },
  { th: '15', n: 'Kristallpanzer', mat: 'kristall', ic: 'SI', sl: 'r', st: { arm: 2 }, tr: { glare: 1 } },
  { th: '25', n: 'Runenpanzer', mat: 'runen', ic: 'MA', sl: 'r', st: { arm: 2 }, tr: { rhalf: 1 } },
  { th: '35', n: 'Kräuterwams', mat: 'rinde', ic: 'ctree', sl: 'r', st: { arm: 1, hp: 10 }, tr: { rg: 1 } },
  { th: '5i', n: 'Schuppenpanzer', mat: 'schuppe', ic: 'cserpent', sl: 'r', st: { arm: 2, hp: 8 } },
  { th: '5f', n: 'Obsidianplatte', mat: 'obsidian', ic: 'cgolem', sl: 'r', st: { arm: 4, ini: -1 } },
  { th: '5d', n: 'Schattenharnisch', mat: 'schatten', ic: 'd', sl: 'r', st: { arm: 1 }, tr: { shade: 1 } },
  { th: '3b', n: 'Nebelumhang', pw: 2, mat: 'nebel', ic: 'ccloud', sl: 'r', tr: { mist: 1 } },
  { th: '45', n: 'Silberkettenhemd', mat: 'silber', ic: 'SI', sl: 'r', st: { arm: 2, ld: 1 } },
  { th: '4l', n: 'Goldschuppenpanzer', pw: 2, mat: 'gold', ic: 'SI', sl: 'r', st: { arm: 2, ld: 2 } },
  { th: '5y', n: 'Lebensborke', pw: 2, mat: 'rinde', ic: 'ctree', sl: 'r', st: { arm: 1, hp: 6 }, tr: { rg: 2 } },
  /* Waffen */
  { th: '11', n: 'Diamantklinge', pw: 2, ic: 'LI', sl: 'w', st: { atk: 2 }, tr: { crit: 0.2 } },
  { th: '1b', n: 'Kristalllanze', pw: 2, ic: 'u-lance', sl: 'w', st: { atk: 1 }, tr: { pierceM: 1 } },
  { th: '1f', n: 'Glutkristall', ic: 'f', sl: 'w', st: { atk: 1 }, tr: { burn: 1 } },
  { th: '1i', n: 'Frostklinge', ic: 'i', sl: 'w', tr: { freeze: 1 } },
  { th: '1z', n: 'Donnerkeil', pw: 2, ic: 'b', sl: 'w', st: { atk: 2 }, tr: { chain: 1 } },
  { th: '12', n: 'Runenaxt', pw: 2, ic: 'u-axe', sl: 'w', st: { atk: 1 }, tr: { splash: 1 } },
  { th: '14', n: 'Silberklinge', ic: 'LI', sl: 'w', st: { atk: 1 }, tr: { hunt: 3 } },
  { th: '3a', n: 'Blutdorn', pw: 2, ic: 'cserpent', sl: 'w', tr: { ls: 1 } },
  { th: '1c', n: 'Echoklinge', pw: 2, ic: 'cwisp', sl: 'w', tr: { echo: 0.2 } },
  { th: '1d', n: 'Schwarzstahl', pw: 2, ic: 'd', sl: 'w', st: { atk: 2 }, tr: { dread: 1 } },
  { th: '15', n: 'Steinbrecher', pw: 2, ic: 'cgolem', sl: 'w', st: { atk: 3 }, tr: { stun: 1 } },
  /* Talismane (Aura) */
  { th: '22', n: 'Arkanes Auge', pw: 2, ic: 'u-star', sl: 't', st: { atk: 2 } },
  { th: '12', n: 'Kristallamulett', ic: 'KL', sl: 't', st: { atk: 1, arm: 1 } },
  { th: '23', n: 'Kräutertalisman', ic: 'ctree', sl: 't', st: { hp: 12 } },
  { th: '24', n: 'Silberner Talisman', ic: 'KL', sl: 't', st: { ld: 2 } },
  { th: '25', n: 'Steintalisman', ic: 'cgolem', sl: 't', st: { arm: 2 } },
  { th: '2l', n: 'Sonnenstein', pw: 2, ic: 'u-star', sl: 't', st: { atk: 1, ld: 2 } },
  { th: '2a', n: 'Blutstein', pw: 2, ic: 'cserpent', sl: 't', st: { atk: 2, hp: 6 } },
  /* Artefakte (Spezialwaffen der Charaktere) */
  { th: '2z', n: 'Stab der Stürme', pw: 2, ic: 'b', sl: 'a', tr: { storm: 4 } },
  { th: '2x', n: 'Kristallschädel', pw: 2, ic: 'r', sl: 'a', tr: { sap: 1, fear: 1 } },
  { th: '21', n: 'Runenschwert', pw: 2, ic: 'LI', sl: 'a', st: { atk: 3 }, tr: { pierceM: 1 } },
  { th: '2t', n: 'Horn der Tiefe', pw: 2, ic: 'i', sl: 'a', tr: { pull: 1 } },
  { th: '2c', n: 'Spiegel der Zeit', pw: 2, ic: 'cwisp', sl: 'a', tr: { echo: 0.3 } },
  { th: '2y', n: 'Lebensstab', pw: 2, ic: 'ctree', sl: 'a', tr: { mend: 2 } },
  { th: '2g', n: 'Seelenstein', pw: 2, ic: 'ccloud', sl: 'a', tr: { soul: 1 } },
  { th: '1v', n: 'Leerenkristall', pw: 2, ic: 'MA', sl: 'a', tr: { dispel: 1, imm: 1 } },
  /* Tränke und Zauber (einmalig) */
  /* ── edle Rezepte (pw 3): nur mit Rohstoffen der Güte 4–6 (Ziffern 6–0) ── */
  { th: '9', pw: 3, n: '%-Kettenhemden', mat: '%', ic: 'SI', sl: 'r', st: { arm: 3, ini: 2 } },
  { th: '96', pw: 3, n: '%-Plattenpanzer', mat: '%', ic: 'SI', sl: 'r', st: { arm: 5, hp: 8 } },
  { th: '09', pw: 3, n: '%harnische', mat: '%', ic: 'SI', sl: 'r', st: { arm: 5, ini: -1 }, tr: { steady: 1 } },
  { th: '6', pw: 3, n: 'Sternenstahlplatte', mat: 'kristall', ic: 'SI', sl: 'r', st: { arm: 4 }, tr: { glare: 1 } },
  { th: '7', pw: 3, n: 'Runenrüstung der Ahnen', mat: 'runen', ic: 'MA', sl: 'r', st: { arm: 3 }, tr: { rhalf: 1, imm: 1 } },
  { th: '8', pw: 3, n: 'Lebende Rinde', mat: 'rinde', ic: 'ctree', sl: 'r', st: { arm: 2, hp: 12 }, tr: { rg: 3 } },
  { th: '9', pw: 3, n: '%klingen', ic: 'LI', sl: 'w', st: { atk: 3, ini: 2 }, tr: { crit: 0.15 } },
  { th: '6', pw: 3, n: 'Sternenstahlklinge', ic: 'LI', sl: 'w', st: { atk: 5 }, tr: { pierceM: 1 } },
  { th: '7', pw: 3, n: 'Runenklinge der Ahnen', ic: 'MA', sl: 'w', st: { atk: 3 }, tr: { echo: 0.3, dispel: 1 } },
  { th: '8', pw: 3, n: 'Giftdornklinge', ic: 'cserpent', sl: 'w', st: { atk: 2 }, tr: { plague: 2 } },
  { th: '09', pw: 3, n: '%hämmer', ic: 'cgolem', sl: 'w', st: { atk: 4 }, tr: { stun: 1, splash: 1 } },
  { th: '9', pw: 3, n: 'Drachenbanner', ic: 'GE', sl: 'b', st: { ld: 3 }, tr: { fear: 1, aura: 1 } },
  { th: '8', pw: 3, n: 'Banner des Lebensbaums', ic: 'KL', sl: 'b', st: { ld: 2 }, tr: { mend: 3 } },
  { th: '6', pw: 3, n: 'Sternenbanner', ic: 'u-star', sl: 'b', st: { ini: 2, ld: 2 }, tr: { banner: 1, haste: 0.15 } },
  { th: '0', pw: 3, n: 'Steinwächterbanner', ic: 'SI', sl: 'b', st: { ld: 3 }, tr: { ward: 2, steady: 1 } },
  { th: '0', pw: 3, n: 'Herz der Berge', ic: 'cgolem', sl: 't', st: { arm: 3, hp: 10 } },
  { th: '7', pw: 3, n: 'Arkanes Siegel', ic: 'MA', sl: 't', st: { atk: 3, ini: 1 } },
  { th: '9', pw: 3, n: '%amulett', ic: 'KL', sl: 't', st: { ld: 3, atk: 1 } },
  { th: '6', pw: 3, n: 'Sternenkrone', ic: 'b', sl: 'a', tr: { storm: 6 } },
  { th: '7', pw: 3, n: 'Stab der Ahnen', ic: 'MA', sl: 'a', st: { atk: 2 }, tr: { sap: 1, dread: 1 } },
  { th: '8', pw: 3, n: 'Kelch des Lebens', ic: 'KL', sl: 'a', tr: { mend: 3, rg: 2 } },
  { th: '8', pw: 3, n: 'Elixier des Lebens', ic: 'KL', sl: 'c', use: { k: 'heal', v: 60 } },
  { th: '67', pw: 3, n: 'Drachenfeuerrolle', ic: 'MA', sl: 'c', use: { k: 'fire', v: 16 } },
  { th: '87', pw: 3, n: 'Sturmelixier', ic: 'cwing', sl: 'c', use: { k: 'haste', v: 80 } },
  { th: '33', n: 'Heiltrank', ic: 'KL', sl: 'c', use: { k: 'heal', v: 30 } },
  { th: '3i', n: 'Großer Heiltrank', pw: 2, ic: 'KL', sl: 'c', use: { k: 'heal', v: 45 } },
  { th: '3f', n: 'Wuttrank', pw: 2, ic: 'f', sl: 'c', use: { k: 'rage', v: 3 } },
  { th: '3b', n: 'Eiltrank', ic: 'cwing', sl: 'c', use: { k: 'haste', v: 50 } },
  { th: '35', n: 'Steinhauttrank', ic: 'cgolem', sl: 'c', use: { k: 'ward', v: 3 } },
  { th: '34', n: 'Mutelixier', ic: 'KL', sl: 'c', use: { k: 'rally', v: 1 } },
  { th: '2f', n: 'Feuerrolle', pw: 2, ic: 'MA', sl: 'c', use: { k: 'fire', v: 10 } },
  { th: '2i', n: 'Frostrolle', pw: 2, ic: 'MA', sl: 'c', use: { k: 'frost', v: 6 } }
];
/* alle Schlüssel mit mindestens einem Rohstoff, 2–3 Zutaten, höchstens ein seltenes Element */
function gearAll() {
  const out = [],
    n = GSYM.length;
  for (let i = 0; i < n; i++)
    for (let j = i; j < n; j++) {
      out.push(GSYM[i] + GSYM[j]);
      for (let m = j; m < n; m++) out.push(GSYM[i] + GSYM[j] + GSYM[m]);
    }
  const rare = e => ELS.includes(e) && !'fibrd'.includes(e);
  return out.filter(k => [...k].some(e => GRD.includes(e)) && [...k].filter(rare).length <= 1);
}
/* herstellbar in der Fassung: nur Rohstoffe, und nicht dreimal derselbe (das wäre Veredeln) */
const gearPure = k => [...k].every(e => GRD.includes(e)) && !(k.length === 3 && k[0] === k[1] && k[1] === k[2]);
/* feste Saat: thematisch, aber ohne Muster (wie ALC) */
const GALC = {};
(function () {
  let seed = 20261128;
  const RNG = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296,
    keys = gearAll(),
    used = new Set(),
    order = GEARR.map(r => ({ r, o: RNG() }))
      .sort((x, y) => x.o - y.o)
      .map(x => x.r);
  for (const R of order) {
    /* pw 1 = einfach: nur aus einfachen Elementen und Rohstoffen der Güte 1–3;
       pw 2 = stark: braucht einen seltenen Element-Stein oder einen edlen Rohstoff; pw 3: edle Rohstoffe laut Thema */
    const th = [...R.th],
      d = th.filter(e => GRD.includes(e)),
      el = th.filter(e => !GRD.includes(e)),
      pw = R.pw || 1,
      top = k => [...k].some(e => GHI.includes(e) || (ELS.includes(e) && !'fibrd'.includes(e))),
      fit = k => !used.has(k) && d.every(e => k.includes(e)) && (pw === 1 ? !top(k) : top(k)),
      pref = keys.filter(k => fit(k) && el.some(e => k.includes(e))),
      pool = pref.length && RNG() < 0.7 ? pref : keys.filter(fit);
    if (!pool.length) continue;
    const k = pool[Math.floor(RNG() * pool.length)];
    used.add(k);
    GALC[k] = R;
  }
  /* Neu gewürfelt (Florens, 4.12.): Seit der Schmiede-Fassung passen Element-Steine nur noch zu einem einzelnen
     Werkstoff. Rezepte, deren Schlüssel oben einen Element-Stein neben Rohstoffen bekam, ließen sich nicht mehr
     herstellen – sie ziehen hier mit eigener Saat einen freien Schlüssel nur aus Rohstoffen (gearPure). Der erste
     Durchgang bleibt unverändert, damit die Rezepte, die schon gingen, ihre Mischung behalten. */
  let seed2 = 20261204;
  const RNG2 = () => (seed2 = (Math.imul(seed2, 1103515245) + 12345) >>> 0) / 4294967296,
    pure = keys.filter(gearPure),
    hi = k => [...k].some(e => GHI.includes(e)),
    moved = Object.keys(GALC).filter(k => !gearPure(k));
  /* Reihenfolge der Tabelle, nicht die der Schlüssel: bleibt gleich, wenn sich oben nichts ändert */
  moved.sort((a, b) => GEARR.indexOf(GALC[a]) - GEARR.indexOf(GALC[b]));
  for (const k0 of moved) {
    const R = GALC[k0],
      d = [...R.th].filter(e => GRD.includes(e)),
      pw = R.pw || 1,
      free = k => !GALC[k] && ((pw === 1) === !hi(k)),
      themed = pure.filter(k => free(k) && d.every(e => k.includes(e))),
      pool = themed.length ? themed : pure.filter(free);
    if (!pool.length) continue; /* kein freier Schlüssel: Rezept bleibt, wo es war (kommt bei 275 Schlüsseln nicht vor) */
    delete GALC[k0];
    GALC[pool[Math.floor(RNG2() * pool.length)]] = R;
  }
})();
/* Ohne Rezept: der häufigste Rohstoff bestimmt Platz und Grundwert (nicht aufsummiert), Elemente geben ihre kleinen Boni dazu; Namen aus GNM */
const GDOM = {
  1: { sl: 'w', st: { atk: 2 }, ic: 'LI' },
  2: { sl: 't', st: { atk: 1 }, ic: 'u-star' },
  3: { sl: 'c', use: { k: 'heal', v: 20 }, ic: 'KL' },
  4: { sl: 'b', st: { ld: 2 }, ic: 'GE' },
  5: { mat: 'stein', sl: 'r', st: { arm: 2 }, ic: 'SI' },
  6: { sl: 'w', st: { atk: 3 }, ic: 'LI' },
  7: { sl: 't', st: { atk: 1, ini: 1 }, ic: 'u-star' },
  8: { sl: 'c', use: { k: 'heal', v: 30 }, ic: 'KL' },
  9: { sl: 'b', st: { ld: 3 }, ic: 'GE' },
  0: { mat: 'runen', sl: 'r', st: { arm: 3 }, ic: 'SI' }
};
/* Arkan verzaubert: ein einzelnes Arkan (bzw. edles Arkan) mit Element-Steinen ergibt Regiments-Ausrüstung statt Talisman.
   Der erste Element-Stein bestimmt den Platz; Werte = kleiner Grundwert + Boni der Steine. n = [Arkan, edles Arkan] */
const isArk = d => (d === '2' || d === '7' ? 1 : 0),
  ARKSL = { f: 'w', x: 'w', a: 'w', z: 'w', i: 'r', r: 'r', t: 'r', y: 'r', v: 'r', b: 'b', d: 'b', l: 'b', g: 'b', c: 'b' },
  arkSlot = els => ARKSL[els[0]],
  GARK = {
    w: { sl: 'w', st: { atk: 1 }, ic: 'MA', n: ['Zauberklingen', 'Ätherklingen'], g: 'pl' },
    r: { sl: 'r', st: { arm: 1 }, ic: 'SI', mat: 'runen', n: ['Zauberharnische', 'Ätherharnische'], g: 'pl' },
    b: { sl: 'b', st: { ld: 1 }, ic: 'GE', n: ['Zauberbanner', 'Ätherbanner'], g: 'n' }
  };
/* Grundnamen ohne Rezept: je Rohstoff (Ziffer der Güte 1–3) nach Zahl gewöhnlicher und edler Stücke dieses Rohstoffs
   ('nE': n gewöhnliche, E edle) – so heißen nur gleich starke Gegenstände gleich. [Name, Geschlecht für nameMod] */
const GNM = {
  1: { 10: 'Kristallklingen', 20: 'Kristallschwerter', 30: 'Kristallsensen', '01': 'Sternkristallklingen', '02': 'Sternkristallschwerter',
    '03': 'Sternkristallsensen', 11: 'Splitterklingen', 21: 'Splitterschwerter', 12: 'Sternsplitterschwerter', g: 'pl' },
  2: { 10: ['Arkanamulett', 'n'], 20: ['Arkanreif', 'm'], 30: ['Arkanauge', 'n'], '01': ['Ätheramulett', 'n'], '02': ['Ätherreif', 'm'],
    '03': ['Ätherauge', 'n'], 11: ['Zauberknoten', 'm'], 21: ['Zauberspiegel', 'm'], 12: ['Ätherspiegel', 'm'] },
  3: { 10: ['Kräutertrank', 'm'], 20: ['Kräutersud', 'm'], 30: ['Kräuterelixier', 'n'], '01': ['Mondblumentrank', 'm'], '02': ['Mondblumensud', 'm'],
    '03': ['Mondblumenelixier', 'n'], 11: ['Mondtautrank', 'm'], 21: ['Mondtausud', 'm'], 12: ['Mondtauelixier', 'n'] },
  4: { 10: ['Silberwimpel', 'm'], 20: ['Silberfahne', 'f'], 30: ['Silberstandarte', 'f'], '01': ['Mithrilwimpel', 'm'], '02': ['Mithrilfahne', 'f'],
    '03': ['Mithrilstandarte', 'f'], 11: ['Glanzwimpel', 'm'], 21: ['Glanzfahne', 'f'], 12: ['Glanzstandarte', 'f'] },
  5: { 10: 'Steinpanzer', 20: 'Steinschuppen', 30: 'Felsplatten', '01': 'Runensteinpanzer', '02': 'Runensteinschuppen',
    '03': 'Runenfelsplatten', 11: 'Kieselpanzer', 21: 'Kieselschuppen', 12: 'Runenkieselplatten', g: 'pl' }
};
/* Name einer Mischung ohne Rezept: Rohstoff dom, Ziffern ds, Element-Steine els */
function gearFbName(dom, ds, els) {
  const r = grRes(dom),
    T = GNM[GRK[r]],
    n = ds.filter(d => d === GRK[r]).length,
    e = ds.filter(d => d === GRKH[r]).length,
    v = T['' + n + e],
    [nm, g] = Array.isArray(v) ? v : [v, T.g];
  return nameMod(nm, g, els);
}
/* Waffen und Rüstungen tragen ganze Regimenter: Namen in der Mehrzahl (Grundname ohne Element-Zusatz in Klammern) */
const PLUR = {
  Aschensense: 'Aschensensen', Berserkerhalsband: 'Berserkerhalsbänder', Blutdorn: 'Blutdornen', Blutklinge: 'Blutklingen',
  Diamantklinge: 'Diamantklingen', Donnerkeil: 'Donnerkeile', Donnerklinge: 'Donnerklingen', Echoklinge: 'Echoklingen',
  Flammenschwert: 'Flammenschwerter', Frostklinge: 'Frostklingen', Gewitterhorn: 'Gewitterhörner', Giftdornklinge: 'Giftdornklingen',
  Glutklinge: 'Glutklingen', Glutkristall: 'Glutkristalle', Höllenbrand: 'Höllenbrände', Jägermantel: 'Jägermäntel',
  Kriegsklinge: 'Kriegsklingen', Kristallklinge: 'Kristallklingen', Kristalllanze: 'Kristalllanzen', Magmahammer: 'Magmahämmer',
  Moorlaterne: 'Moorlaternen', Runenaxt: 'Runenäxte', 'Runenklinge der Ahnen': 'Runenklingen der Ahnen',
  Schwarzstahl: 'Schwarzstahlklingen', Silberklinge: 'Silberklingen', Sonnenschwert: 'Sonnenschwerter',
  Sternenstahlklinge: 'Sternenstahlklingen', Sternkristallklinge: 'Sternkristallklingen', Streithammer: 'Streithämmer',
  Sturmglocke: 'Sturmglocken', Sturmrohr: 'Sturmrohre', Vampirzahn: 'Vampirzähne', Zeitglas: 'Zeitgläser',
  Ankerkette: 'Ankerketten', Dampfhelm: 'Dampfhelme', Dornenkranz: 'Dornenkränze', Erdschild: 'Erdschilde',
  Geistermantel: 'Geistermäntel', Grabstein: 'Grabsteine', 'Heiliger Kelch': 'Heilige Kelche', Kettenhemd: 'Kettenhemden',
  Kräuterwams: 'Kräuterwämser', Lebensquelle: 'Lebensquellen', Lederwams: 'Lederwämser', Leerenamulett: 'Leerenamulette',
  Lichtschild: 'Lichtschilde', Nebelumhang: 'Nebelumhänge', Obsidianplatte: 'Obsidianplatten', Quellstein: 'Quellsteine',
  'Runenrüstung der Ahnen': 'Runenrüstungen der Ahnen', Schattenharnisch: 'Schattenharnische', Schattenmantel: 'Schattenmäntel',
  Silberkettenhemd: 'Silberkettenhemden', Steinhautharnisch: 'Steinhautharnische', Sternenstahlplatte: 'Sternenstahlplatten',
  Totenkrone: 'Totenkronen', Turmschild: 'Turmschilde', Uhrwerk: 'Uhrwerke', Wurzelharnisch: 'Wurzelharnische',
  Zwielichtmantel: 'Zwielichtmäntel'
};
const plN = (n, sl) => {
  if (sl !== 'w' && sl !== 'r') return n;
  const m = n.match(/^(.*?)( \(.*\))?$/);
  return (PLUR[m[1]] || m[1]) + (m[2] || '');
};
/* Gegenstand zu einem Schlüssel anlegen (einmal, dann in RELI/RS) */
function gearDef(key) {
  const k = gearKey(key),
    id = 'gq' + k;
  if (RELI[id]) return id;
  let R = GALC[k];
  if (!R) {
    const ds = [...k].filter(e => GRD.includes(e)),
      cnt = d => ds.filter(x => x === d).length,
      /* bei Gleichstand verliert Arkan: Talismane sollen selten sein */
      dom = [...GRD].sort((a, b) => cnt(b) - cnt(a) || isArk(a) - isArk(b) || GRD.indexOf(a) - GRD.indexOf(b))[0],
      els = [...k].filter(e => ELS.includes(e)),
      /* ein einzelnes Arkan mit Element-Steinen verzaubert statt einen Talisman zu geben (GARK) */
      ark = isArk(dom) && cnt(dom) === 1 && els.length ? arkSlot(els) : '',
      G = ark ? GARK[ark] : GDOM[dom],
      st = {};
    /* nur der Grundwert des häufigsten Rohstoffs, einmal: mehr Rohstoffe heben die Güte (alcQ), nicht den Grundwert –
       sonst schlügen drei gewöhnliche Rohstoffe jedes Rezept */
    Object.assign(st, G.st || {});
    /* ein seltener Stein gibt auch ohne Rezept seine Kraft dazu (RAREF in 15-alchemy.js) */
    const RR = !G.use && rareRelic(els.join(''));
    if (!G.use) for (const e of plainStones(els)) for (const s in STONE[e]) st[s] = +((st[s] || 0) + STONE[e][s]).toFixed(1);
    R = {
      /* eigener Name: Grundname nach Zahl des Rohstoffs, Beiwort und Beiname aus den Element-Steinen */
      n: ark ? nameMod(GARK[ark].n[dom === '7' ? 1 : 0], GARK[ark].g, els) : gearFbName(dom, ds, els),
      sl: G.sl,
      st,
      tr: RR ? RR.tr : undefined,
      ic: G.ic,
      mat: G.mat,
      use: G.use ? { k: G.use.k, v: G.use.v } : undefined
    };
  }
  const e0 = [...k].find(e => ELS.includes(e)),
    col = e0 ? EL[e0].c : RES[grRes([...k].find(e => GRD.includes(e)))].c;
  RELI[id] = {
    n: plN(R.n.replace('%', 'Mithril'), R.sl),
    ic: R.ic,
    /* Rüstung leuchtet in der Farbe ihres Werkstoffs (Mithril silberblau, Gold golden …) */
    c: R.mat && MAT[R.mat === '%' ? 'mithril' : R.mat] ? '#' + MAT[R.mat === '%' ? 'mithril' : R.mat].t.toString(16).padStart(6, '0') : col,
    sl: R.sl,
    mat: R.mat === '%' ? 'mithril' : R.mat,
    tr: R.tr || {},
    use: R.use,
    alc: 1,
    gear: 1,
    d: R.use ? USEN[R.use.k](R.use.v) : itemTxt(R.st, R.tr)
  };
  RS[id] = { ...(R.st || {}) };
  return id;
}
gearAll().forEach(gearDef);
/* Edelmetall-Rezepte (Name mit %): heißen nach dem besten Silber der Mischung – Mithril (4), Adamant (5), Orichalkum (6) */
const METAL = { 4: 'mithril', 5: 'adamant', 6: 'orichalkum' };
function gearMetal(id, g) {
  const R = GALC[id.slice(2)];
  if (!R || !R.n.includes('%') || !METAL[g] || g === 4) return id;
  const vid = id + '-' + g;
  if (!RELI[vid]) {
    const m = METAL[g];
    RELI[vid] = { ...RELI[id], n: plN(R.n.replace('%', MAT[m].n), R.sl), mat: R.mat === '%' ? m : RELI[id].mat };
    if (R.mat === '%') RELI[vid].c = '#' + MAT[m].t.toString(16).padStart(6, '0');
    RS[vid] = { ...RS[id] };
  }
  return vid;
}
for (const k in GALC) if (GALC[k].n.includes('%')) [5, 6].forEach(g => gearMetal('gq' + k, g));
/* übrige Gegenstände (Element-Alchemie, alte Werkstätten) für Regimenter in die Mehrzahl */
/* ── Einfache Rezepte für jede Mischung aus gewöhnlichen Element-Steinen (0.17) ──────────────────────
   Die verteilten Rezepte (ALCR in 15-alchemy.js) lassen 44 einfache Mischungen frei; hier bekommt jede ein
   eigenes, schlichtes Ergebnis mit festem Schlüssel – so verschiebt sich kein bestehendes Rezept.
   Schlüssel in Steinfolge f, i, b, r, d. sl = Platz, st = Werte, tr = Fähigkeit, use = Trank/Zauber. */
const ALCS = {
  f: { n: 'Glutsaft', ic: 'f', sl: 'c', use: { k: 'rage', v: 2 } },
  i: { n: 'Quellwasser', ic: 'i', sl: 'c', use: { k: 'heal', v: 20 } },
  b: { n: 'Windhauch', ic: 'b', sl: 'c', use: { k: 'haste', v: 30 } },
  r: { n: 'Lehmsalbe', ic: 'r', sl: 'c', use: { k: 'ward', v: 2 } },
  d: { n: 'Schattentrunk', ic: 'd', sl: 'c', use: { k: 'rally', v: 1 } },
  ff: { n: 'Brandpfeile', ic: 'f', sl: 'w', tr: { burn: 1 } },
  fi: { n: 'Dampfschleier', ic: 'cwisp', sl: 'r', tr: { dodge: 0.1 } },
  fd: { n: 'Aschemäntel', ic: 'd', sl: 'r', st: { arm: 1, ld: 1 } },
  ii: { n: 'Eisklingen', ic: 'i', sl: 'w', tr: { freeze: 1 } },
  id: { n: 'Moorstiefel', ic: 'cgolem', sl: 'r', st: { hp: 6 }, tr: { steady: 1 } },
  bb: { n: 'Windbanner', ic: 'b', sl: 'b', st: { ini: 2 } },
  br: { n: 'Sandklingen', ic: 'LI', sl: 'w', st: { atk: 1, ini: 1 } },
  bd: { n: 'Flüsterbanner', ic: 'd', sl: 'b', st: { ld: 2 } },
  rr: { n: 'Felsschilde', ic: 'SI', sl: 'r', st: { arm: 2 } },
  rd: { n: 'Totenwache', ic: 'r', sl: 'b', st: { ld: 1, arm: 1 } },
  dd: { n: 'Nachtmäntel', ic: 'ccloud', sl: 'r', tr: { shade: 1 } },
  ffb: { n: 'Flammenpeitschen', ic: 'f', sl: 'w', st: { atk: 2 } },
  ffr: { n: 'Schmiedehämmer', ic: 'cgolem', sl: 'w', st: { atk: 1, arm: 1 } },
  ffd: { n: 'Rußklingen', ic: 'LI', sl: 'w', st: { atk: 1 }, tr: { hunt: 2 } },
  fib: { n: 'Dampfhörner', ic: 'b', sl: 'b', st: { ini: 1, ld: 1 } },
  fir: { n: 'Quellamulett', ic: 'KL', sl: 't', st: { hp: 8 } },
  fid: { n: 'Ascheurne', ic: 'd', sl: 'a', st: { atk: 1, ld: 1 } },
  fbb: { n: 'Funkenflug', ic: 'cwing', sl: 'c', use: { k: 'haste', v: 40 } },
  fbd: { n: 'Glutflasche', ic: 'f', sl: 'c', use: { k: 'fire', v: 6 } },
  frr: { n: 'Glutpanzer', ic: 'SI', sl: 'r', st: { arm: 2, hp: 4 } },
  frd: { n: 'Schlackeschilde', ic: 'SI', sl: 'r', st: { arm: 1, ld: 2 } },
  fdd: { n: 'Dämmerklingen', ic: 'LI', sl: 'w', st: { atk: 1, ini: 1 } },
  iii: { n: 'Gletscherharnische', ic: 'i', sl: 'r', st: { arm: 1, hp: 10 } },
  iib: { n: 'Gischtumhänge', ic: 'ccloud', sl: 'r', tr: { dodge: 0.1 }, st: { hp: 4 } },
  iir: { n: 'Lehmharnische', ic: 'cgolem', sl: 'r', st: { arm: 1, hp: 8 } },
  iid: { n: 'Brackwasser-Phiole', ic: 'MA', sl: 'c', use: { k: 'frost', v: 4 } },
  ibb: { n: 'Nebelbanner', ic: 'ccloud', sl: 'b', st: { ini: 2, ld: 1 } },
  ibr: { n: 'Regenbogenamulett', ic: 'KL', sl: 't', st: { atk: 1, hp: 6 } },
  ibd: { n: 'Sturmlaterne', ic: 'b', sl: 'a', st: { ini: 2 } },
  ird: { n: 'Sumpfwurzelpanzer', ic: 'ctree', sl: 'r', tr: { rg: 1 } },
  idd: { n: 'Tiefseeperle', ic: 'i', sl: 't', st: { ld: 1, hp: 6 } },
  bbb: { n: 'Federstiefel', ic: 'cwing', sl: 'r', st: { ini: 2, spd: 0.5 } },
  bbr: { n: 'Sandsturm-Standarte', ic: 'b', sl: 'b', st: { ini: 1, arm: 1 } },
  brr: { n: 'Geröllschleudern', ic: 'r', sl: 'w', st: { atk: 2, ini: -1 } },
  brd: { n: 'Wirbelklingen', ic: 'LI', sl: 'w', tr: { haste: 0.1 } },
  bdd: { n: 'Nachtwinddolche', ic: 'LI', sl: 'w', st: { atk: 1, ini: 2 } },
  rrr: { n: 'Felsenpanzer', ic: 'SI', sl: 'r', st: { arm: 3, ini: -1 } },
  rdd: { n: 'Grabwächter-Amulett', ic: 'KL', sl: 't', st: { arm: 1, ld: 1 } },
  ddd: { n: 'Schattenstandarte', ic: 'd', sl: 'b', st: { ld: 3 } }
};
for (const k in ALCS) {
  if (ALC[k]) continue;
  const it = ALCS[k],
    id = 'al' + k;
  ALC[k] = { it };
  RELI[id] = { n: it.n, ic: it.ic, c: EL[k[0]].c, sl: it.sl, tr: it.tr || {}, use: it.use, alc: 1, d: it.use ? USEN[it.use.k](it.use.v) : itemTxt(it.st, it.tr) };
  RS[id] = { ...(it.st || {}) };
}
for (const id in RELI) if (!RELI[id].gear) RELI[id].n = plN(RELI[id].n, slotOf(id));
/* Ergebnis einer Mischung mit Rohstoffen: Rezept nach Zutaten (edle Rohstoffe zählen eigens), Güte nach Seltenheit */
function gearMake(stones, stash) {
  const key = stones.map(st => (RES[st.k].el ? RES[st.k].el : grSym(st))).join(''),
    /* ohne Rezept und nur aus gewöhnlichen Zutaten (kein seltener Stein, kein edler Rohstoff): eine Güte niedriger */
    plain = !GALC[gearKey(key)] && !stones.some(st => alcVal(st) > 1),
    q = plain ? plainQ(alcQ(stones)) : alcQ(stones),
    sg = Math.max(0, ...stones.filter(st => st.k === 's').map(stQ)),
    id = gearMetal(gearDef(key), sg);
  stash.push({ type: 'rel', r: id, q });
  return { R: { type: 'rel', r: id }, n: RELI[id].n, d: `${SLN[slotOf(id)]} · ${relDescQ(id, q)}`, q };
}
const isGearRes = st => !!(st && st.type === 'st' && GRK[st.k]);

/* ── Charaktere kämpfen im Regiment: Werte des Helden ──────────────────────────────────────────── */
/* LP und Angriff des Charakters selbst (dazu kommen die Werte seines Artefakts) */
function champOf(ch) {
  if (!ch || !CHR[ch.c]) return null;
  const C = CHR[ch.c],
    rk = chRk(ch.c) || 1,
    lv = chLv(ch),
    A = eqOf(ch).a,
    ast = A && RS[A.r] ? RS[A.r] : {},
    f = A ? rqF(A.q) : 0;
  return {
    hp: 8 + 8 * rk * lv + Math.round((ast.hp || 0) * f),
    atk: 1 + rk * lv + Math.round((ast.atk || 0) * f),
    arm: 1 + rk + Math.round((ast.arm || 0) * f)
  };
}
