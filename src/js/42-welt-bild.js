/* Autobattler · Lebende Welt – Zeichnen (Doc: claude/lebende-welt.md). Hängt sich in das Kartenbild (42-kartenbild.js, KBH)
   und in die Karte der Kartenwahl (42-feldzugkarte.js, FZLAYER):
   - Reiche: Schleier und Grenzlinie in der Farbe ihres Herrn, unter dem Namen Herr und Halt (33-welt-reiche.js)
   - Orte: geplündert als Ruinen mit Rauch, befreit mit goldener Fahne, Burgen besetzter Reiche mit dem Banner des Herrn
   - Heere: kleine Trupps mit Banner (Tiere bei Monstern); bedrohte Dörfer pulsieren rot, ein Strich zeigt das Ziel;
     Tippen/Hovern zeigt Name, Art und Stufe */
const WBILD = {
  fig: { nb: ['#3f6a2a', '#a8392f'], nr: ['#7d838a', '#a8392f'], nk: ['#2a2420', '#d8b040'], nm: ['#6a625a', null] },
  hex: c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)),
  /* Abzeichen auf der Karte: [Zeichen, Grund] */
  mark: { nb: ['#e8dcc0', '#3f6a2a'], nr: ['#f0e0c8', '#a8392f'], nk: ['#d8b040', '#2a2420'], nm: ['#f0e0c8', '#6a625a'] },
  /* kleines Zeichen im Banner: Dolch, Pike, Krone, Kralle */
  glyph: {
    nb: 'M0.4 -2.3L0.6 -2.3L0.6 -1.3L0.9 -1.3L0.9 -1.1L0.1 -1.1L0.1 -1.3L0.4 -1.3Z',
    nr: 'M0.4 -2.4L0.6 -2.4L0.6 -0.8L0.4 -0.8ZM0.2 -2.2L0.5 -2.6L0.8 -2.2Z',
    nk: 'M-0.1 -1.1L-0.1 -2.1L0.3 -1.7L0.5 -2.3L0.7 -1.7L1.1 -2.1L1.1 -1.1Z',
    nm: 'M-0.2 -2.3L0.1 -1L0.2 -2.3L0.5 -1L0.6 -2.3L0.9 -1L1 -2.3L1 -0.9L-0.2 -0.9Z'
  }
};
let WORTI = null;
const wOrtIdx = o => (WORTI || (WORTI = new Map(fzOrte().map((x, i) => [x, i])))).get(o);
/* Trupp eines Heeres: 2–5 Figuren je Stufe, Banner in der Farbe der Bande (Monster ohne Banner) */
KBD.trupp = (g, x, y, u, art, st) => {
  const s = u * 0.3,
    [c, fl] = WBILD.fig[art] || WBILD.fig.nb,
    n = 1 + Math.min(4, st || 1);
  for (let j = 0; j < n; j++) {
    const fx = x + (j - (n - 1) / 2) * s * 2.1,
      fy = y + (j % 2) * s * 0.8;
    kbShadow(g, fx, fy + s * 0.3, s * 0.9, s * 0.3);
    if (art === 'nm') {
      /* Tier: Rumpf, Kopf, Beine */
      kbR(g, fx - s * 1.1, fy - s * 1.1, s * 2, s * 0.9, c);
      kbR(g, fx + s * 0.8, fy - s * 1.5, s * 0.7, s * 0.7, c);
      kbR(g, fx - s * 1, fy - s * 0.25, s * 0.3, s * 0.5, '#3a322c');
      kbR(g, fx + s * 0.5, fy - s * 0.25, s * 0.3, s * 0.5, '#3a322c');
      kbR(g, fx + s * 1.25, fy - s * 1.35, s * 0.15, s * 0.15, '#e8c040');
    } else {
      kbR(g, fx - s * 0.45, fy - s * 1.4, s * 0.9, s * 1.4, c);
      kbC(g, fx, fy - s * 1.75, s * 0.42, '#d9b48a');
      kbR(g, fx - s * 0.5, fy - s * 2.15, s * 1, s * 0.35, art === 'nk' ? '#bba060' : c);
      kbR(g, fx + s * 0.5, fy - s * 2.4, s * 0.12, s * 2.4, '#cfcfc8');
    }
  }
  return fl ? { fl: [x - (n / 2) * s * 2.1, y - s * 0.2, u * 0.5, fl] } : null;
};
KBH.key.push(() => (S && S.welt ? 'w' + S.welt.v : ''));
KBH.tint.push(T => {
  const W = S && S.welt;
  if (!W) return;
  for (const k in W.reich) if (W.reich[k].herr) T[k] = WBILD.hex(weltCol(W.reich[k].herr));
});
KBH.ort.push(o => {
  const W = S && S.welt;
  if (!W) return null;
  const st = W.ort[wOrtIdx(o)];
  if (st && st.s === 'pl') return { s: 'pl', fl: null };
  if (st && st.s === 'bef') return { s: 'bef', fl: WCOL_ICH };
  const R = W.reich[o.k];
  return o.t === 'burg' && R && R.herr ? { s: '', fl: weltCol(R.herr) } : null;
});
KBH.stat.push(L => {
  const W = S && S.welt;
  if (!W) return;
  for (const h of W.heere) {
    const [x, y] = ortPos(h.ort);
    if (kbIn(x, y, 2) && heerSicht(h)) L.push([y + 1, 'trupp', h.art, h.st, x + 1.4]);
  }
});
/* Karte: Heere antippbar, Ziel als Strich, bedrohte Dörfer pulsieren */
FZLAYER.push(({ V, s, f1, tr }) => {
  const W = S && S.welt;
  if (!W) return '';
  const inV = (x, y) => x > V.x - 2 && x < V.x + V.w + 2 && y > V.y - 2 && y < V.y + V.h + 2;
  return W.heere
    .map(h => {
      const [x, y] = ortPos(h.ort),
        z = heerDroht(h),
        zz = h.ziel >= 0 ? ortPos(h.ziel) : null;
      if (!inV(x, y) || !heerSicht(h)) return '';
      const tip = `${heerTxt(h)}${h.ziel >= 0 ? ` – Ziel: ${ortN(h.ziel)}` : ''}`,
        line = zz ? `<line x1="${f1(x + 1.2)}" y1="${f1(y + 0.6)}" x2="${f1(zz[0])}" y2="${f1(zz[1])}" class="wziel" vector-effect="non-scaling-stroke"/>` : '',
        puls = z >= 0 ? `<circle cx="${f1(zz[0])}" cy="${f1(zz[1])}" r="${f1(2.2 * s * 2)}" class="wdroht" vector-effect="non-scaling-stroke"><title>${ortN(z)} ist bedroht</title></circle>` : '';
      /* Abzeichen wie die Kreuze gleich groß: Banner in der Farbe der Bande, Punkte = Stufe */
      const [fg, bg] = WBILD.mark[h.art] || WBILD.mark.nb,
        pips = Array.from({ length: h.st }, (_, j) => `<circle cx="${f1((j - (h.st - 1) / 2) * 0.9)}" cy="2.3" r="0.35" class="wpip"/>`).join('');
      return `${line}${puls}<g class="wheer" transform="${tr(x + 1.4, y + 0.6)} scale(1.5)"><title>${tip}</title><circle r="2.6" class="whit"/><path d="M-0.9 1.5V-2.6" class="wpole"/><path d="M-0.9 -2.6H1.7L1.1 -1.6L1.7 -0.6H-0.9Z" fill="${bg}" stroke="${fg}" stroke-width="0.25"/><path d="${WBILD.glyph[h.art] || ''}" fill="${fg}"/>${pips}</g>`;
    })
    .join('');
});
/* zweite Zeile unter dem Reichsnamen auf der Karte */
FZREGSUB.push(k => {
  const W = S.welt,
    A = W && weltHerr(k);
  if (W && !weltSicht(k)) return 'unerforscht';
  return A ? `${A.n} ${haltTxt(W.reich[k].halt)}` : W && W.reich[k] ? 'frei' : '';
});
/* Kreuz eines Feldes, das ein Heer der Karte hält: beim Heer statt am festen Ort des Schlachtfelds */
{
  const fs0 = fzSpots;
  fzSpots = function (L, cur) {
    const P = fs0(L, cur),
      W = S && S.welt,
      j = W && S.rneu && S.rneu.h ? L.indexOf(S.rneu.i) : -1,
      h = j >= 0 ? W.heere.find(x => x.id === S.rneu.h) : null;
    if (h) {
      const [x, y] = ortPos(h.ort);
      P[j] = [x + 1.2, y - 1.8];
    }
    return P;
  };
}
/* Nebel: verhüllte Reiche (33-welt-nebel.js) – grauer Boden, keine Zeichen, ziehende Schwaden, keine Ortsnamen */
KBH.key.push(() => (S && S.welt && S.welt.seen ? Object.keys(S.welt.seen).join('') : ''));
KBH.fog.push(F => {
  const W = S && S.welt;
  if (W && W.seen) for (const k of Object.keys(BIOM)) if (!W.seen[k]) F[k] = 1;
});
KBH.skip.push((x, y) => Object.keys(KB.fog || {}).length > 0 && !!KB.fog[fzBio(x, y)]);
FZHIDE.push((x, y) => !!(S && S.welt && S.welt.seen) && nebelAt(x, y));
/* Schwaden und Fronten: Punkte im Bild einmal je Standbild sammeln, dann bewegt zeichnen */
KBH.stat.push(() => {
  if (!KB.an || !KB.V || !KB.u) return;
  const P = [],
    F = { schnee: [], asche: [] },
    W = S && S.welt,
    fr = (W && W.front) || [];
  for (let y = KB.V.y; y < KB.V.y + KB.V.h; y += 1.6)
    for (let x = KB.V.x; x < KB.V.x + KB.V.w; x += 1.6) {
      const k = fzBio(x, y),
        p = kbP(x, y);
      if (KB.fog && KB.fog[k]) P.push(p);
      else if (fr.some(f => f.k === 'winter' && frontIn(f, k))) F.schnee.push(p);
      else if (fr.some(f => f.k === 'ausbruch' && frontIn(f, k))) F.asche.push(p);
    }
  KB.an.nebel = P;
  KB.an.front = F;
});
KBH.anim.push((ctx, t) => {
  const u = KB.u,
    an = KB.an;
  /* Nebelschwaden */
  for (let i = 0; i < (an.nebel || []).length; i += 3) {
    const [x, y] = an.nebel[i],
      dx = Math.sin(t * 0.15 + i) * u * 0.8;
    ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t * 0.4 + i * 1.7);
    kbC(ctx, x + dx, y, u * 1.6, '#e4e8ec');
  }
  ctx.globalAlpha = 1;
  /* Schnee- und Aschefall im Gebiet einer Front */
  for (const [L, c, v] of [
    [an.front ? an.front.schnee : [], '#ffffff', 0.5],
    [an.front ? an.front.asche : [], '#3a3430', 0.3]
  ])
    for (let i = 0; i < L.length; i++) {
      const [x, y] = L[i],
        f = (t * v + fzHash(i, 3)) % 1;
      kbR(ctx, x + Math.sin(t + i) * u * 0.3, y - u * 0.8 + f * u * 1.6, Math.max(1, u * 0.06), Math.max(1, u * 0.06), c);
    }
});
