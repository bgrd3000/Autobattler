/* Autobattler · Figuren bei einer Wende: auf der Stelle drehen statt durch den Block laufen
   (Florens, 3.12.2026, 05:08: „Einige Einheiten flackern noch, weil sie sehr schnell die Richtung wechseln. Vor allem
   im Nahkampf“; claude/bewegung-reiter-wasser.md).
   Ursache: Bei einer 90°-Wende (im Nahkampf: Gegner an der Flanke → die Flanke wird zur Front, Wende-Kolonne) springt
   der Blick des Blocks am Ende der Wende in einem Takt um 90°. Jede Figur behält bisher ihren Platz im Raster (Nummer i
   → Platz i); mit dem gedrehten Raster liegt Platz i woanders, alle Figuren laufen in einer halben Sekunde quer durch
   den Block – das Flackern. Gemessen: 80 % der Rucke im Nahkampf sind das Ende einer solchen Wende.
   Jetzt: Dreht ein Block um mehr als GWX.dA zwischen zwei Kampfbildern, bekommt jede Figur den nächstgelegenen
   freien Platz im neuen Raster (gierige Zuordnung) und dreht sich dort über GWX.du ms – wie Männer, die auf der Stelle
   kehrt oder seitwärts machen. Fällt danach ein Mann, wird die Zuordnung ebenso neu gerechnet, sonst bleibt sie.
   Umformen (Florens, 3.12., 06:30): ändert ein Regiment seine Gestalt (Glieder, Breite, Formation) oder wendet, laufen
   seine Figuren die nächsten GWX.rfN Bilder höchstens mit dem Marschtempo der Einheit (guWalkDu) – wer weit muss,
   braucht entsprechend länger.
   Aufgerufen aus gfxModels (48-gfx-units.js). GWX.on = 0 → alte Zuordnung und altes Gleiten. */
const GWX = { on: 1, dA: 0.6, nMax: 160, du: 900, lauf: 1, vF: 1.1, vFrei: 2, rfN: 13 };
const GW_ST = new Map();
/* o: Regiment im Kampfbild, n: Zahl der Figuren, a: Blickwinkel (Bühne), off(j): Lage von Platz j relativ zur
   Blockmitte. Ergebnis: { P: Platz je Stelle oder null (= Stelle i auf Platz i), ids: Figur je Stelle oder null
   (= Figur i), turn: frisch gedreht, walk: Figuren laufen im Marschtempo, mv: Weg des Blocks in diesem Bild }
   Verluste (Florens, 3.12., 18:44: „bei Einheitenverlust sollten diese aus der letzten Reihe fallen“): Es fallen die
   Figuren auf den hintersten Plätzen (höchste Platznummer: letztes Glied, im Karree der innere Ring, im Keil die
   letzte Reihe). Die übrigen behalten ihren Platz – auch nach einer Wende –, niemand rückt quer durch den Block. */
function guPerm(o, n, a, off) {
  const st = GW_ST.get(o.k),
    res = { P: null, ids: null, turn: false, walk: false, mv: 0 };
  const sh = guShape(o);
  if (!GWX.on || !st) {
    GW_ST.set(o.k, { a, x: o.x, y: o.y, n, P: null, ids: null, nx: n, sh, rf: 0 });
    /* zu viele Regimenter gemerkt: das am längsten nicht gesehene vergessen (nicht alle – sonst stimmen die Nummern
       der Figuren nicht mehr, und gfxSweep hielte Lebende für gefallen) */
    if (GW_ST.size > 3000) GW_ST.delete(GW_ST.keys().next().value);
    return res;
  }
  let P = st.P,
    ids = st.ids,
    nx = st.nx || st.n;
  /* Verluste: es fallen die hintersten Figuren (im Glied zuerst die äußeren); die übrigen bekommen den nächstgelegenen
     Platz im kleineren Block – meist genau ihren alten. Karree: die Plätze mit der höchsten Nummer (innerer Ring).
     Zugänge kommen hinten dazu. */
  let lost = false;
  if (n < st.n) {
    const R = o.fm !== 'square' && n <= GWX.nMax ? guRear(o, st, ids) : null;
    let keep;
    if (R) {
      const die = new Set(R.slice(0, st.n - n));
      keep = [];
      for (let i = 0; i < st.n; i++) if (!die.has(i)) keep.push(i);
      lost = true;
    } else {
      keep = [];
      for (let i = 0; i < st.n; i++) if ((P ? P[i] : i) < n) keep.push(i);
      P = P ? keep.map(i => P[i]) : null;
    }
    ids = keep.map(i => (ids ? ids[i] : i));
  } else if (n > st.n) {
    ids = ids || Array.from({ length: st.n }, (_, i) => i);
    if (P) P = P.slice();
    for (let i = st.n; i < n; i++) {
      ids.push(nx++);
      if (P) P.push(i);
    }
  }
  if (ids && ids.every((v, i) => v === i)) ids = null;
  let dA = a - st.a;
  dA = Math.abs(dA - 2 * Math.PI * Math.round(dA / (2 * Math.PI)));
  if (n > GWX.nMax) P = null;
  else if (dA > GWX.dA) {
    P = guMatch(o, n, st, off, ids);
    res.turn = true;
  } else if (lost) P = guMatch(o, n, st, off, ids);
  if (P && P.every((v, i) => v === i)) P = null;
  res.P = P;
  res.ids = ids;
  /* Umformen (Breite, Tiefe, Glieder, Formation) oder Wende: die nächsten rfN Bilder laufen die Figuren in ihrem Tempo */
  const rf = sh !== st.sh || res.turn ? GWX.rfN : Math.max(0, (st.rf || 0) - 1);
  res.walk = rf > 0;
  /* Weg des Blocks in diesem Bild: läuft er schneller als sein Grundtempo (Sturm, Zusatztempo), folgen die Figuren */
  res.mv = Math.hypot(o.x - st.x, o.y - st.y);
  GW_ST.delete(o.k); /* ans Ende: zuletzt gesehen */
  GW_ST.set(o.k, { a, x: o.x, y: o.y, n, P, ids, nx: Math.max(nx, n), sh, rf });
  return res;
}
/* Stellen nach „hinten zuerst“: Tiefe im Block (gegen die Blickrichtung), bei gleicher Tiefe die äußeren zuerst.
   null, wenn eine Figur nicht gezeichnet ist (dann zählen die Platznummern) */
function guRear(o, st, ids) {
  const ca = Math.cos(st.a),
    sa = Math.sin(st.a),
    L = [];
  for (let i = 0; i < st.n; i++) {
    const m = GU.M.get(guKey(o, ids, i));
    if (!m || m.gone) return null;
    const x = m.tx - st.x,
      y = m.ty - st.y;
    L.push({ i, d: -x * sa + y * ca, s: Math.abs(x * ca + y * sa) });
  }
  L.sort((p, q) => (Math.abs(q.d - p.d) > 0.05 ? q.d - p.d : q.s - p.s || q.i - p.i));
  return L.map(e => e.i);
}
/* Schlüssel der Figur an Stelle i */
const guKey = (o, ids, i) => o.k + '|' + (ids ? ids[i] : i);
/* gierige Zuordnung: Figur für Figur der nächste freie Platz (Lage der Figur relativ zur alten Blockmitte,
   Plätze relativ zur neuen – so zählt nur die Drehung, nicht das Vorrücken) */
function guMatch(o, n, st, off, ids) {
  const S = [];
  for (let j = 0; j < n; j++) S.push(off(j));
  const free = new Uint8Array(n),
    P = new Array(n);
  for (let i = 0; i < n; i++) {
    const m = GU.M.get(guKey(o, ids, i));
    if (!m || m.gone) {
      P[i] = -1;
      continue;
    }
    const x = m.tx - st.x,
      y = m.ty - st.y;
    let b = -1,
      bd = 1e9;
    for (let j = 0; j < n; j++) {
      if (free[j]) continue;
      const d = (S[j][0] - x) ** 2 + (S[j][1] - y) ** 2;
      if (d < bd) {
        bd = d;
        b = j;
      }
    }
    P[i] = b;
    if (b >= 0) free[b] = 1;
  }
  /* neue Figuren (ohne alte Lage) auf die übrigen Plätze */
  let j = 0;
  for (let i = 0; i < n; i++)
    if (P[i] < 0) {
      while (j < n && free[j]) j++;
      P[i] = j < n ? j : i;
      if (j < n) free[j] = 1;
    }
  return P;
}
/* Platz im Block: wie fmSlot, nur rückt im unvollständigen letzten Glied niemand nach, wenn einer fällt – die Plätze
   füllen sich von der Mitte nach außen, fällt einer, ist es der äußerste (vorher rückte das ganze Glied um eine halbe
   Breite zur Seite) */
const GW_CO = new Map();
function guSlot(fm, s, n, f, rk) {
  if (!GWX.on || fm === 'wedge' || fm === 'square' || f < 2) return fmSlot(fm, s, n, f, rk);
  const rkN = Math.max(1, Math.ceil(n / f)),
    r = Math.floor(s / f);
  if (r !== rkN - 1 || n - r * f >= f) return fmSlot(fm, s, n, f, rk);
  let co = GW_CO.get(f);
  if (!co) {
    co = Array.from({ length: f }, (_, i) => i).sort((p, q) => Math.abs(p + 0.5 - f / 2) - Math.abs(q + 0.5 - f / 2) || p - q);
    GW_CO.set(f, co);
  }
  return [co[s % f] + 0.5, r + 0.5];
}
/* Gestalt eines Regiments im Kampfbild – ändert sie sich, formt es um */
const guShape = o => [o.fm || '', o.f, o.rk, Math.round(o.w * 2), Math.round(o.d * 2)].join('|');
/* Laufzeit einer Figur zu ihrem Ziel (Florens, 3.12., 06:30: „beim Umformen (Glieder erweitern etc.) sollten einzelne
   Modelle mit ihrer Geschwindigkeit an die neue Position laufen“): höchstens so schnell wie das Regiment marschiert
   (vF), nach einem Umformen also sichtbar laufend statt in einer halben Sekunde hinüberzugleiten. Sonst nur eine weite
   Grenze (vFrei), damit Figuren dem Block auch bei Zusatztempo folgen. base: bisherige Dauer, ms: Bilddauer. */
function guWalkDu(m, o, base, ms, walk, mv) {
  if (!GWX.on || !GWX.lauf) return base;
  const v = Math.max(Math.max(0.5, (U[o.t] && U[o.t].spd) || 4) * DT, mv || 0) * (walk ? GWX.vF : GWX.vFrei),
    d = Math.hypot(m.tx - m.fx, m.ty - m.fy);
  return Math.max(base, (ms * d) / v);
}
