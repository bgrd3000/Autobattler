/* Autobattler · Ausrüstung (0.15)
   Regimenter tragen Banner, Rüstung und Waffe; Charaktere Talisman, Artefakt und einen Trank oder Zauber (einmalig).
   Ein Gegenstand gehört genau zu einem Platz (slotOf). Gespeichert in o.eq = { b, r, w } bzw. { t, a, c }, je { r: Kennung, q: Güte }.
   Talismane wirken als Aura (Angriff, Rüstung, Standhaftigkeit, Heilung) auf das eigene und benachbarte Regimenter.
   Gegenstände entstehen in der Schmiede (17-forge.js: Werkstoff + Element-Steine) oder als Artefakte (Helden, Orte, Rezepte).
   Die alten Rezept-Gegenstände (gq…, al…, ar…, tl… und die festen aus 12-items.js) sind am 10.12. entfernt
   (claude/aufraeumen-code-stile.md). */

/* ── Plätze ───────────────────────────────────────────────────────────────────────────────────── */
const SLU = grpListe(g => g.traeger === 'regiment'),
  SLC = grpListe(g => g.traeger === 'charakter'),
  SLN = grpTeil('n'),
  SLI = grpTeil('zeichen');
const isChr = o => !!(o && o.c && CHR[o.c] && o.uid == null);
/* der Feldhauptmann (CHR.free) hat keine Plätze */
/* seltene Einheiten (18-rare.js) können einen Platz mehr haben (U[t].xs, z. B. ✦ Artefakt) */
/* Magier (Charakter oder Regiment) haben dazu den Platz „Zauber“ (magSlot, 18-magie.js) */
const slotsOf = o => {
  const L = isChr(o) ? (CHR[o.c].free ? [] : SLC) : U[o.t] && U[o.t].xs ? [...SLU, ...U[o.t].xs] : SLU;
  return typeof magSlot === 'function' && magSlot(o) ? [...L, 'm'] : L;
};
/* fehlende Merkmal-Texte (Fähigkeiten, die es bisher nur angeboren gab) */
Object.assign(TRC, {
  aura: v => `Kriegsbanner: +${v} Angriff für Verbündete im Umkreis von 12`,
  ward: v => `Schutzbanner: +${v} Rüstung für Verbündete im Umkreis von 12`,
  banner: () => 'Standarte: Verbündete im Umkreis von 15 +1 bei Mutproben'
});

/* Platz eines Gegenstands ohne festen Platz (sl) aus seinen Fähigkeiten und Werten */
const TRSL = grpTeil('kraefte');
function slotOf(id) {
  const R = RELI[id];
  if (!R) return 'w';
  if (R.sl) return R.sl;
  let s = '';
  const tr = Object.keys(R.tr || {});
  for (const k of ['a', 'b', 'w', 'r']) if (tr.some(t => TRSL[k].includes(t))) s = s || k;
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
  if (RELI[e.r].fx) return { use: U0.k, v: U0.v, n: RELI[e.r].n, x: U0.x || 1 };
  const v = Math.round(U0.v * rqF(e.q));
  return { use: U0.k, v: U0.k === 'heal' ? Math.min(90, v) : U0.k === 'haste' ? Math.min(150, v) : v, n: RELI[e.r].n };
}
/* Farbe für die Anzeige auf dem Feld */
const eqCol = (o, sl) => {
  const e = eqOf(o)[sl];
  return e && RELI[e.r] ? RELI[e.r].c : '';
};
/* Element eines Gegenstands für den Zauberschein (48-gfx-zauberschein.js): Artefakt mit Element, sonst der stärkste
   Stein eines geschmiedeten Stücks (fx.top); '' = keins */
const eqEl = (o, sl) => {
  const e = eqOf(o)[sl],
    R = e && RELI[e.r];
  return (R && (R.el || (R.fx && R.fx.top && R.fx.top[0]))) || '';
};
/* Element eines Charakters für den Zauberschein: Artefakt, sonst Talisman */
const chEl = c => (c && (eqEl(c, 'a') || eqEl(c, 't'))) || '';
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
  if (R.mag) return magDesc(r);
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
  fire: v => `Schattenfeuer: einmal eine Kugel aus schwarzem Feuer auf den ersten Gegner in 30 Schritt (${v} Schaden im Umkreis von 5)`,
  frost: v => `Frostrolle: einmal ein Eisstoß auf den ersten Gegner in 30 Schritt (${v} Schaden, erstarren 2 s)`
};

/* ── Güte 4–6 für Kristall, Knochen (seit 12.12., vorher Arkan), Kräuter, Silber, Stein ───────────────────────────────────────── */
const GQ6 = ['k', 'c', 'u', 's', 't'];
/* Die Namen für Güte 4–6 aller Rohstoffe stehen im Paket des Rohstoffs (guete, steine-rohstoffe.js). Als edle Zutat der
   Ausrüstungs-Alchemie zählen weiter nur die Steine aus GQ6. */
/* Name je Güte (stName in 10-resources kennt nur 1–3) */
const stNameQ = st => (!RES[st.k].el && GRN[st.k] && GRN[st.k][stQ(st) - 1]) || stName(st);

/* ── Werkstoffe ──────────────────────────────────────────────────────────────────────────────── */
/* Werkstoffe (Rohstoffe mit eigener Ziffer in den Gruppen): Kristall, Knochen, Kräuter, Silber, Stein */
const GRK = Object.fromEntries(Object.entries(grpTeil('ziffer', 'stoff')).map(([w, z]) => [w, z[0]]));
const isGearRes = st => !!(st && st.type === 'st' && GRK[st.k]);
/* ── Seltenheit einer Zutat (Anzeige beim Veredeln, 19-refine.js) ───────────────────────────────────
   einfacher Element-Stein 1, seltener 2, veredelt je Güte über 1 einen Punkt mehr; Rohstoff Güte 1–3: 1, 4–5: 2, 6: 3. */
const alcVal = st =>
  RES[st.k].el ? (ESR.includes(st.k) ? 2 : 1) + stQ(st) - 1 : stQ(st) >= 6 ? 3 : stQ(st) >= 4 ? 2 : 1;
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
