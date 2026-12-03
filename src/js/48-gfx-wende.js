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
   Blockmitte. Ergebnis: { P: Platz je Figur oder null (= Figur i auf Platz i), turn: frisch gedreht } */
function guPerm(o, n, a, off) {
  const st = GW_ST.get(o.k),
    res = { P: null, turn: false };
  const sh = guShape(o);
  if (!GWX.on || !st) {
    GW_ST.set(o.k, { a, x: o.x, y: o.y, n, P: null, sh, rf: 0 });
    if (GW_ST.size > 3000) GW_ST.clear();
    return res;
  }
  let dA = a - st.a;
  dA = Math.abs(dA - 2 * Math.PI * Math.round(dA / (2 * Math.PI)));
  let P = st.P;
  if (n > GWX.nMax) P = null;
  else if (dA > GWX.dA) {
    P = guMatch(o, n, st, off);
    res.turn = true;
  } else if (P && st.n !== n) P = guMatch(o, n, st, off);
  res.P = P;
  /* Umformen (Breite, Tiefe, Glieder, Formation) oder Wende: die nächsten rfN Bilder laufen die Figuren in ihrem Tempo */
  const rf = sh !== st.sh || res.turn ? GWX.rfN : Math.max(0, (st.rf || 0) - 1);
  res.walk = rf > 0;
  /* Weg des Blocks in diesem Bild: läuft er schneller als sein Grundtempo (Sturm, Zusatztempo), folgen die Figuren */
  res.mv = Math.hypot(o.x - st.x, o.y - st.y);
  GW_ST.set(o.k, { a, x: o.x, y: o.y, n, P, sh, rf });
  return res;
}
/* gierige Zuordnung: Figur für Figur der nächste freie Platz (Lage der Figur relativ zur alten Blockmitte,
   Plätze relativ zur neuen – so zählt nur die Drehung, nicht das Vorrücken) */
function guMatch(o, n, st, off) {
  const S = [];
  for (let j = 0; j < n; j++) S.push(off(j));
  const free = new Uint8Array(n),
    P = new Array(n);
  for (let i = 0; i < n; i++) {
    const m = GU.M.get(o.k + '|' + i);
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
