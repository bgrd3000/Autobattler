/* Autobattler · Schmiede: Alchemie mit Werkstoff und bis zu 5 Plätzen (Florens, 1.12.; Doc claude/alchemie-5-plaetze.md)
   · Ein Werkstoff (Kristall, Stein, Silber, Arkan, Kräuter) bestimmt die Form; seine Güte = Zahl der offenen Plätze (1–5).
   · Grundsteine (Feuer, Wasser, Erde, Luft, Dunkelheit) geben Werte, seltene Steine (Licht … Blut) Fähigkeiten.
   · Wert je Stein nach Güte (FORGE.qb, höchstens Güte 5): einfache Steine schwach, gute deutlich stärker. Seltene Steine
     geben zusätzlich Basis auf den Hauptwert der Form (FORGE.qr) – sie sind immer besser als Grundsteine gleicher Güte
     (Florens, 3.12., 20:34: „seltene Steine müssen besser sein als wilde Verknüpfungen"). Gesamtgüte G = Summe der Steine
     (je höchstens 5, seltene doppelt), Aufschlag × (1 + G/FORGE.gdiv). Der Werkstoff gibt 1 Basis auf den Hauptwert seiner Form.
   · Güte 6: zusätzliche Sonderfähigkeit des Steins bzw. der Form (zählt nicht weiter zur Güte).
   · Artefakte: ab G 8 mit (G − 7) % Chance; Name und ×1,3 auf alle Werte, manche nur mit bestimmtem seltenem Stein ab Güte 4.
   Gegenstände heißen fx…; ihre Einträge in RELI/RS entstehen bei Bedarf (forgeDef) und tragen exakte Werte (R.fx),
   die 17-gear.js ohne Gütefaktor übernimmt. Kennung: fx<Werkstoff><Güte>_<Stein><Güte>…[!<Artefakt>] */

const FORGE = {
  /* Werkstoff → Form: Platz, Hauptwert, Güte-6-Fähigkeit der Form.
     fn: Name nach Güte des Werkstoffs (1–6) mit Geschlecht für nameMod – der Gegenstand heißt nicht nach dem Werkstoff
     (Florens, 4.12.: „Keine Feldsteinharnische"). Waffen und Rüstungen tragen ganze Regimenter: Mehrzahl. */
  form: {
    k: {
      sl: 'w', main: 'atk', ic: 'LI', g6: { crit: 0.2 },
      fn: [['Kurzschwerter', 'pl'], ['Breitschwerter', 'pl'], ['Kriegsklingen', 'pl'], ['Meisterklingen', 'pl'], ['Heldenklingen', 'pl'], ['Königsklingen', 'pl']]
    },
    t: {
      sl: 'r', main: 'hp', ic: 'SI', g6: { rhalf: 1 },
      fn: [['Steppröcke', 'pl'], ['Kettenhemden', 'pl'], ['Schuppenpanzer', 'pl'], ['Plattenpanzer', 'pl'], ['Prunkharnische', 'pl'], ['Drachenharnische', 'pl']]
    },
    s: {
      sl: 'b', main: 'ld', ic: 'GE', g6: { banner: 1, aura: 1 },
      fn: [['Wimpel', 'm'], ['Fähnlein', 'n'], ['Banner', 'n'], ['Standarte', 'f'], ['Heerbanner', 'n'], ['Kriegsstandarte', 'f']]
    },
    /* Arkan Güte 6: Aura doppelt so stark; Kräuter Güte 6: Trank doppelt so stark (Florens, 1.12.) – in forgeDef */
    a: {
      sl: 't', main: 'atk', ic: 'u-star', g6: {}, x2: 'aura',
      fn: [['Glücksbringer', 'm'], ['Amulett', 'n'], ['Talisman', 'm'], ['Zauberreif', 'm'], ['Seherauge', 'n'], ['Weisenkrone', 'f']]
    },
    u: {
      sl: 'c', main: 'heal', ic: 'KL', g6: {}, x2: 'use',
      fn: [['Tinktur', 'f'], ['Trank', 'm'], ['Elixier', 'n'], ['Wundertrank', 'm'], ['Zaubersud', 'm'], ['Götternektar', 'm']]
    }
  },
  /* Grundsteine: Wert je Basis (atk/hp in Anteilen des Regiments, sonst Punkte) und Güte-6-Fähigkeit */
  base: {
    f: { v: { atk: 0.35 }, g6: { burn: 1 } },
    i: { v: { hp: 0.32 }, g6: { shield: 1 } },
    r: { v: { arm: 2.6 }, g6: { steady: 1 } },
    b: { v: { ini: 1.7, spd: 0.24 }, g6: { shade: 1 } } /* Luft: Initiative und Tempo je Basis (Florens, 1.12.: +20 %; nach Messung Lauf 7 angehoben) */,
    d: { v: { ld: 4, atk: 0.15, hp: 0.12 }, g6: { fear: 1 } }
  },
  /* Seltene Steine: Fähigkeit je Stufe 1–5 (Güte des Steins, gleiche addieren sich bis 5) und Güte-6-Sonderfähigkeit.
     Stufe 3 ≈ zwei Picks (Messung 1.12., Lauf 4: Leben und Tod im Ziel, die übrigen danach gestärkt bzw. ersetzt) */
  rare: {
    l: { lv: n => ({ guard: [0.18, 0.26, 0.33, 0.38, 0.42][n - 1] }), g6: { holy: 1 } },
    z: { lv: n => ({ chain: 1, chF: [0.7, 0.9, 1.1, 1.3, 1.5][n - 1] }), g6: { storm: 5 } },
    y: { lv: n => ({ rg: [2, 3, 4, 5, 6][n - 1] }), g6: { rebirth: 1 } },
    x: { lv: n => ({ hunt: [4, 5, 7, 8, 10][n - 1] }), g6: { plague: 2 } },
    g: { lv: n => ({ dread: 1, dcd: [2, 1.6, 1.2, 0.9, 0.7][n - 1], dM: [1, 1, 2, 2, 3][n - 1], dP: [0.12, 0.16, 0.2, 0.24, 0.28][n - 1] }), g6: { soul: 1 } },
    t: { lv: n => ({ crush: [4, 5, 6, 7, 8][n - 1], crD: [1, 1, 2, 2, 3][n - 1] }), g6: { pull: 1 } },
    v: { lv: n => ({ drain: 1, drN: [2, 3, 4, 5, 6][n - 1] }), g6: { dispel: 1 } },
    c: { lv: n => ({ echo: [0.22, 0.3, 0.38, 0.44, 0.5][n - 1], haste: [0.08, 0.13, 0.18, 0.23, 0.28][n - 1] }), g6: { rewind: 6 } },
    a: { lv: n => ({ ls: 1, lsF: [0.35, 0.45, 0.6, 0.7, 0.8][n - 1] }), g6: { berserk: 1 } }
  },
  /* Trank: Art nach dem stärksten Grundstein; v je Basis und Obergrenze */
  potion: {
    i: { k: 'heal', v: 12, max: 90 },
    b: { k: 'haste', v: 20, max: 150 },
    f: { k: 'rage', v: 2, max: 20 },
    r: { k: 'ward', v: 1.5, max: 15 },
    d: { k: 'fire', v: 6, max: 60 }
  },
  /* Talisman (Aura im Umkreis von 12): Punkte je Basis */
  aura: { atk: 1, hp: 1, arm: 1, ini: 1, ld: 1 },
  slots: 5,
  qmax: 5,
  /* Basis je Stein nach Güte 1–5 (3.12., vorher 1 + 0,5 je Stufe): Grundsteine, seltene Steine (Hauptwert der Form) */
  qb: [0.5, 1, 1.8, 2.5, 3.3],
  qr: [1, 1.5, 2.1, 2.8, 3.6],
  gdiv: 30,
  /* Artefakte */
  art: { g0: 8, p: 0.01, f: 1.3, being: 0.5 },
  artN: ['Drachenzahn', 'Sternenfall', 'Morgenrot', 'Eisenwille', 'Nachtschwur', 'Ahnenruf', 'Königsstolz', 'Schicksalsband'],
  artR: {
    l: 'Sonnenkrone',
    z: 'Donnerkeil der Alten',
    y: 'Weltenbaumherz',
    x: 'Sense des Fährmanns',
    g: 'Geisterlaterne',
    t: 'Abgrundanker',
    v: 'Leerenauge',
    c: 'Stundenglas der Ewigkeit',
    a: 'Blutschwur'
  }
};
/* Wert einer Basis je Größe (für den Werkstoff, Talisman-Aura und Trank) */
const FGU = { atk: 0.35, hp: 0.32, arm: 2.6, ini: 1.7, ld: 4, heal: 1 };
const FORMK = Object.keys(FORGE.form),
  isRareEl = e => !!FORGE.rare[e],
  /* Basis eines Steins nach seiner Güte, Gesamtgüte, Aufschlag */
  fgB = q => FORGE.qb[Math.min(FORGE.qmax, Math.max(1, q)) - 1],
  fgBR = q => FORGE.qr[Math.min(FORGE.qmax, Math.max(1, q)) - 1],
  fgG = els => els.reduce((s, [e, q]) => s + Math.min(FORGE.qmax, isRareEl(e) ? 2 * q : q), 0),
  fgM = G => 1 + G / FORGE.gdiv,
  /* Seltenheit (Anzeige, rarOf) nach Gesamtgüte: 1–5 Gewöhnlich … 20–25 Legendär */
  fgRarQ = G => (G >= 20 ? 6 : G >= 15 ? 5 : G >= 10 ? 4 : G >= 6 ? 3 : 2);

/* Kennung lesen: fxk3_F2I1Z3!2 → { w: 'k', wq: 3, els: [['f',2],['i',1],['z',3]], art: 2 } */
function fgParse(id) {
  const m = /^fx([a-z])(\d)_((?:[A-Z]\d)+)(?:!(\d+))?$/.exec(id);
  if (!m || !FORGE.form[m[1]]) return null;
  const els = (m[3].match(/[A-Z]\d/g) || []).map(s => [RES[s[0]] && RES[s[0]].el, +s[1]]);
  if (els.some(([e]) => !e) || els.length > Math.min(FORGE.slots, +m[2])) return null;
  return { w: m[1], wq: +m[2], els, art: m[4] != null ? +m[4] : -1 };
}
/* Kennung bauen: Werkstoff + Element-Steine (sortiert), optional Artefakt */
function fgKey(w, wq, stones, art) {
  const s = stones
    .map(st => st.k + Math.min(6, stQ(st)))
    .sort()
    .join('');
  return `fx${w}${Math.min(9, wq)}_${s}${art != null && art >= 0 ? '!' + art : ''}`;
}

/* Werte, Fähigkeiten, Name eines geschmiedeten Gegenstands */
function fgCalc(P) {
  const F = FORGE.form[P.w],
    G = fgG(P.els),
    sec = typeof isSecretArt === 'function' && isSecretArt(P) /* Geheimrezept (17-secret.js) */,
    M = fgM(G) * (sec ? SECF : P.art >= 0 ? FORGE.art.f : 1),
    B = {}; /* Basis je Grundstein */
  let BR = 0; /* Basis der seltenen Steine auf den Hauptwert */
  for (const [e, q] of P.els) if (FORGE.base[e]) B[e] = (B[e] || 0) + fgB(q);
  else BR += fgBR(q);
  /* Werte je Basis; Werkstoff (1 Basis) und seltene Steine gehen auf den Hauptwert der Form (FGU = Wert einer Basis) */
  const val = { atk: 0, hp: 0, arm: 0, ini: 0, ld: 0, heal: 0, spd: 0 };
  for (const e in B) for (const k in FORGE.base[e].v) val[k] += FORGE.base[e].v[k] * B[e];
  val[F.main] += FGU[F.main] * (1 + BR);
  for (const k in val) val[k] *= M;
  const basis = (Object.values(B).reduce((a, b) => a + b, 0) + 1 + BR) * M;
  /* Fähigkeiten: seltene Steine nach Stufe, Güte 6 dazu die Sonderfähigkeit */
  const tr = {},
    lv = {};
  for (const [e, q] of P.els) if (isRareEl(e)) lv[e] = Math.min(FORGE.qmax, (lv[e] || 0) + Math.min(FORGE.qmax, q));
  /* Artefakt: jede Fähigkeit eine Stufe höher (höchstens 5) */
  for (const e in lv) Object.assign(tr, FORGE.rare[e].lv(Math.min(FORGE.qmax, lv[e] + (P.art >= 0 ? 1 : 0))));
  for (const [e, q] of P.els) if (q >= 6) Object.assign(tr, (FORGE.rare[e] || FORGE.base[e]).g6);
  if (P.wq >= 6) Object.assign(tr, F.g6);
  if (sec) Object.assign(tr, sec.tr);
  /* Name: Grundname nach Form und Güte des Werkstoffs (F.fn), Beiwort und Beiname aus den zwei stärksten Steinen;
     Artefakte eigener Name */
  const top = [...P.els]
      .sort((a, b) => b[1] - a[1] || isRareEl(b[0]) - isRareEl(a[0]))
      .map(([e]) => e)
      .filter((e, i, A) => A.indexOf(e) === i)
      .slice(0, 2),
    [base, g] = F.fn[Math.min(F.fn.length, Math.max(1, P.wq)) - 1],
    n = P.art >= 0 ? fgArtName(P) : nameMod(base, g, top);
  return { F, G, val, tr, n, top, basis };
}
/* Artefakt-Name: mit seltenem Stein ab Güte 4 sein eigenes, sonst einer der allgemeinen (Index art) */
function fgArtName(P) {
  if (typeof isSecretArt === 'function' && isSecretArt(P)) return isSecretArt(P).n;
  const r = P.els.find(([e, q]) => isRareEl(e) && q >= 4);
  return r && P.art === 99 ? FORGE.artR[r[0]] : FORGE.artN[P.art % FORGE.artN.length];
}
/* Eintrag in RELI/RS anlegen (einmal je Kennung) */
function forgeDef(id) {
  if (Object.prototype.hasOwnProperty.call(RELI, id)) return id;
  const P = fgParse(id);
  if (!P) return null;
  const C = fgCalc(P),
    F = C.F,
    v = C.val,
    dom = C.top.find(e => FORGE.base[e]) || C.top[0],
    R = {
      n: C.n,
      sl: F.sl,
      ic: F.ic,
      c: (EL[dom] && EL[dom].c) || '#c9b27a',
      tr: F.sl === 'c' ? {} : C.tr,
      alc: 1,
      fx: { G: C.G, atkP: v.atk, hpP: v.hp, arm: v.arm, ini: v.ini, ld: v.ld, spdP: v.spd, art: P.art >= 0, top: C.top } /* top: stärkste Steine, fürs Bild (40-forgeicons.js) */
    };
  /* Talisman: Aura in Punkten (je Basis FORGE.aura) */
  if (F.sl === 't')
    R.fx.aura = {
      atk: (v.atk / FGU.atk) * FORGE.aura.atk,
      arm: (v.arm / FGU.arm) * FORGE.aura.arm,
      ld: (v.ld / FGU.ld) * FORGE.aura.ld,
      ini: (v.ini / FGU.ini) * FORGE.aura.ini,
      heal: (v.hp / FGU.hp) * FORGE.aura.hp
    };
  if (F.sl === 't' && P.wq >= 6) for (const k in R.fx.aura) R.fx.aura[k] *= 2;
  if (F.sl === 't' && typeof isSecretArt === 'function' && isSecretArt(P)) for (const k in R.fx.aura) R.fx.aura[k] *= SECAURA;
  /* Trank oder Zauber: Art nach den Steinen (17-kraeuter.js), Stärke nach der Basis aller Steine */
  if (F.sl === 'c') {
    /* Zauber aus seltenen Steinen und Paaren von Grundsteinen, sonst der Trank des Grundsteins (17-kraeuter.js) */
    const Pt = FORGE.potion[C.top.find(e => FORGE.potion[e]) || 'i'];
    const x = P.wq >= 6 ? 2 : 1;
    R.use = typeof kzWahl === 'function' ? kzWahl(P, C.basis) : { k: Pt.k, v: Math.min(Pt.max * x, Math.round(Pt.v * C.basis * x)) };
    /* Würfe je Schlacht nach Güte des Werkstoffs */
    R.use.x = typeof KZ !== 'undefined' ? KZ.wurf(P.wq) : 1;
  }
  RELI[id] = R;
  RS[id] = {};
  return id;
}
/* Kennungen fx… entstehen beim ersten Zugriff (gespeicherte Spielstände, Mehrspieler, Kampf) */
{
  const lazy = (obj, mk) =>
    Object.setPrototypeOf(
      obj,
      new Proxy(
        {},
        {
          /* andere Schlüssel wie bei einem gewöhnlichen Objekt (hasOwnProperty, toString …) */
          get: (t, k) => (typeof k === 'string' && k.startsWith('fx') ? (forgeDef(k) ? mk(k) : undefined) : Reflect.get(Object.prototype, k)),
          has: (t, k) => (typeof k === 'string' && k.startsWith('fx') ? !!forgeDef(k) : k in Object.prototype)
        }
      )
    );
  lazy(RELI, k => RELI[k]);
  lazy(RS, k => RS[k]);
}

/* ── Schmieden ────────────────────────────────────────────────────────────────────────────────────── */
const isForm = st => !!(st && st.type === 'st' && FORGE.form[st.k]);
const isElSt = st => !!(st && st.type === 'st' && RES[st.k] && RES[st.k].el);
/* passt die Auswahl? genau ein Werkstoff und 1 bis (Güte des Werkstoffs) Element-Steine */
function forgeOk(stones) {
  const w = stones.filter(isForm),
    e = stones.filter(isElSt);
  return w.length === 1 && e.length >= 1 && e.length + w.length === stones.length && e.length <= forgeSlots(w[0]);
}
const forgeSlots = w => Math.min(FORGE.slots, Math.max(1, stQ(w)));
/* Artefakt würfeln: Index oder −1 */
function forgeArt(G, els) {
  if (G < FORGE.art.g0 || Math.random() >= (G - FORGE.art.g0 + 1) * FORGE.art.p) return -1;
  const r = els.some(([e, q]) => isRareEl(e) && q >= 4);
  return r && Math.random() < 0.5 ? 99 : Math.floor(Math.random() * FORGE.artN.length);
}
/* Wesen und Charaktere gibt es nur noch als Artefakt der Schmiede (Florens, 1.12.): passt eine Auswahl von 2–3 der
   Element-Steine zu einem alten Wesen- oder Charakter-Rezept (ALC), wird das Artefakt zur Hälfte dieses Wesen bzw.
   dieser Charakter (Arkan bevorzugt Charaktere, sonst Wesen) */
function forgeBeing(es, w) {
  const L = es.map(st => RES[st.k].el),
    keys = new Set();
  for (let a = 0; a < L.length; a++)
    for (let b = a + 1; b < L.length; b++) {
      keys.add(essKey(L[a] + L[b]));
      for (let c = b + 1; c < L.length; c++) keys.add(essKey(L[a] + L[b] + L[c]));
    }
  const hit = [...keys].map(k => [k, alcResult(k)]).filter(([, R]) => R && (R.type === 'u' || R.type === 'ch'));
  if (!hit.length) return null;
  const want = w.k === 'a' ? 'ch' : 'u';
  hit.sort((x, y) => (y[1].type === want) - (x[1].type === want) || y[0].length - x[0].length);
  return hit[0][0];
}
/* ab dieser Artefakt-Nummer: Geheimrezept (17-secret.js, SECA) */
const SECA0 = 100;
function forgeMake(stones, stash, units, chr) {
  const w = stones.find(isForm),
    es = stones.filter(isElSt),
    els = es.map(st => [RES[st.k].el, Math.min(6, stQ(st))]),
    G = fgG(els),
    /* Geheimrezept (17-secret.js): mit Glück das einmalige Artefakt, sonst glühen die Steine nur auf */
    sx = typeof secretRoll === 'function' ? secretRoll(w, es) : null,
    art = sx && sx.hit ? SECA + sx.i : forgeArt(G, els);
  /* Artefakt als Wesen oder Charakter */
  if (art >= 0 && art < SECA0 && units && chr) {
    const k = forgeBeing(es, w);
    if (k && Math.random() < FORGE.art.being) {
      const o = alcMake(k, units, chr, stash, Math.min(6, fgRarQ(G) + 1));
      if (o) return Object.assign(o, { art: true, d: '✦ Artefakt · ' + o.d });
    }
  }
  const id = forgeDef(fgKey(w.k, stQ(w), es, art)),
    q = art >= SECA0 ? 6 : fgRarQ(G) + (art >= 0 ? 1 : 0);
  stash.push({ type: 'rel', r: id, q: Math.min(6, q) });
  return {
    R: { type: 'rel', r: id },
    n: RELI[id].n,
    d: `${art >= SECA0 ? '✦✦ Geheimrezept · ' : art >= 0 ? '✦ Artefakt · ' : ''}${SLN[slotOf(id)]} · Güte ${G} · ${relDescQ(id, q)}${sx && !sx.hit ? ' · Die Steine glühen seltsam auf – das Rezept stimmt, nur das Glück fehlte.' : ''}`,
    q: Math.min(6, q),
    art: art >= 0,
    secret: sx ? { i: sx.i, hit: sx.hit } : null
  };
}
/* Beschreibung mit exakten Werten (relDescQ ruft dies für fx-Gegenstände) */
function forgeDesc(id) {
  const R = RELI[id],
    X = R.fx,
    pt = v => `+${Math.round(v * 100)} %`,
    num = v => `+${Math.round(v * 10) / 10}`;
  if (R.use) return USEN[R.use.k](R.use.v) + (typeof kzWurfTxt === 'function' ? kzWurfTxt(R.use.x || 1) : '');
  const s = [];
  if (R.sl === 't') {
    const A = X.aura;
    for (const [k, n] of [['atk', 'Angriff'], ['arm', 'Rüstung'], ['ld', 'Standhaftigkeit'], ['ini', 'Initiative'], ['heal', 'Heilung je Zug']])
      if (Math.round(A[k])) s.push(`${num(Math.round(A[k]))} ${n}`);
    const t = Object.entries(R.tr || {})
      .filter(([k]) => !FGP.includes(k))
      .map(([k, v]) => (FGTX[k] ? FGTX[k](v, R.tr) : TRC[k] ? TRC[k](v) : ''))
      .filter(Boolean);
    /* Fähigkeiten seltener Steine wirken auf das Regiment des Trägers (chFx, 14-chars.js) */
    return 'Aura im Umkreis von 12: ' + (s.join(', ') || '–') + (t.length ? ' · Regiment des Trägers: ' + t.join(' · ') : '');
  }
  if (X.atkP) s.push(`${pt(X.atkP)} Angriff`);
  if (X.hpP) s.push(`${pt(X.hpP)} LP`);
  if (X.arm) s.push(`${num(X.arm)} Rüstung`);
  if (X.ini) s.push(`${num(X.ini)} Initiative`);
  if (X.ld) s.push(`${num(X.ld)} Standhaftigkeit`);
  if (X.spdP) s.push(`${pt(X.spdP)} Tempo`);
  const T = R.tr || {};
  for (const [t, v] of Object.entries(T)) if (!FGP.includes(t)) s.push(FGTX[t] ? FGTX[t](v, T) : TRC[t] ? TRC[t](v) : '');
  return s.filter(Boolean).join(' · ');
}
/* Zusatzwerte einzelner Fähigkeiten (nur Schmiede) und ihre Texte */
const FGP = ['chF', 'crD', 'dcd', 'dM', 'dP', 'drN', 'lsF'],
  FGTX = {
    chain: (v, T) => `Blitzkette: Treffer springen auf zwei weitere Gegner (${Math.round((T.chF || 0.6) * 100)} % Schaden)`,
    dread: (v, T) => `Grauen: Getroffene müssen eine Mutprobe bestehen${T.dM ? `, um ${T.dM} erschwert` : ''}${T.dP ? `; Getroffene machen 4 s lang ${Math.round(T.dP * 100)} % weniger Schaden` : ''} (höchstens alle ${String(T.dcd || 3).replace('.', ',')} s)`,
    drain: (v, T) => `Leerenschlund: jeder Treffer stiehlt dem Ziel 1 Angriff (höchstens ${T.drN || 3} je Ziel)`,
    crush: (v, T) => `Tiefendruck: Gegner im Umkreis verlieren ${v} Rüstung${T.crD ? ` und nehmen jeden Zug ${T.crD} Schaden` : ''}`,
    ls: (v, T) => `Lebensraub: heilt sich um ${Math.round((T.lsF || 1 / 3) * 100)} % des Schadens`
  };
TRC.guard = v => `Lichtschild: ${Math.round(v * 100)} % weniger Schaden`;

/* Zahl der Fassungen in der Alchemie: mit Werkstoff 1 + seine Plätze, sonst ALCMAX (15-alchemy.js) */
function alcCap(sel) {
  const w = (sel || []).find(isForm);
  return w ? 1 + forgeSlots(w) : ALCMAX;
}
/* Hinweis unter den Fassungen, solange ein Werkstoff gewählt ist */
function forgeHint(sel) {
  const w = sel.find(isForm);
  if (!w) return '';
  const F = FORGE.form[w.k],
    n = sel.filter(isElSt).length,
    k = forgeSlots(w),
    ok = forgeOk(sel),
    G = fgG(sel.filter(isElSt).map(st => [RES[st.k].el, stQ(st)]));
  return `<p class="note">${stName(w)}: ${SLN[F.sl]}, ${k} ${k === 1 ? 'Platz' : 'Plätze'} für Element-Steine (${n}/${k})${n ? ` · Güte ${G} (${rarOf(fgRarQ(G)).n})` : ''}${
    ok ? '' : sel.some(st => !isForm(st) && !isElSt(st)) || sel.filter(isForm).length > 1 ? ' · nur ein Werkstoff und Element-Steine' : n ? '' : ' · setze Element-Steine dazu'
  }</p>`;
}
