/* Autobattler · Schmiede: Gütebalken und Werkstatt je Volk (Florens, 3.12., 21:56: „Gütebalken beim Erschaffen von
   Gegenständen. Noch mehr Grafik in der Schmiede/Alchemie. Volksspezifisch.“)
   GÜTEBALKEN (unter der Fassung, sobald ein Werkstoff eingesetzt ist): die Gesamtgüte der Element-Steine (fgG,
   17-forge.js) als Balken über die Seltenheitsstufen (Gewöhnlich … Legendär, Grenzen 6/10/15/20); dazu blass, wie weit
   es mit den besten freien Element-Steinen aus dem Lager noch gehen könnte, und die Artefakt-Chance (FORGE.art).
   WERKSTATT JE VOLK: auf der Werkbank der Fassung stehen zwei Stücke des eigenen Volkes (FFPV, Pixel wie 42-forge-fx.js),
   die Fassung trägt oben einen Streifen in der Farbe des Volkes, und der Bildstreifen „Schmiede“ (TABSC.ench) bekommt
   Dinge des Volkes dazu (Runen, Schädel, Kristalle, Wurzeln, Bottich …) und wird höher.
   Hüllen um forgeHint, forgeDeco, forgeMountHTML und TABSC.ench.draw. Neues Volk: Eintrag in FFPV, FVC und FVSCN. */

/* ── Gütebalken ── */
const FGQ = { max: 25, cut: [6, 10, 15, 20] };
/* Beitrag eines Element-Steins zur Gesamtgüte (wie fgG) */
const fgPart = st => Math.min(FORGE.qmax, isRareEl(RES[st.k].el) ? 2 * stQ(st) : stQ(st));
function fgBarHTML(sel) {
  const w = sel.find(isForm);
  if (!w || FORGE.form[w.k].sl === undefined) return '';
  const els = sel.filter(isElSt),
    G = els.reduce((s, st) => s + fgPart(st), 0),
    free = Math.max(0, forgeSlots(w) - els.length),
    used = new Set(S.alc || []),
    more = (S.stash || [])
      .map((st, i) => [st, i])
      .filter(([st, i]) => st && isElSt(st) && !used.has(i))
      .map(([st]) => fgPart(st))
      .sort((a, b) => b - a)
      .slice(0, free)
      .reduce((a, b) => a + b, 0),
    Gp = G + more,
    M = Math.max(FGQ.max, Gp),
    pc = v => `${((100 * Math.min(v, M)) / M).toFixed(1)}%`,
    R = rarOf(fgRarQ(G)),
    art = G >= FORGE.art.g0 ? Math.min(100, Math.round((G - FORGE.art.g0 + 1) * FORGE.art.p * 100)) : 0,
    zones = [0, ...FGQ.cut, M].slice(0, -1).map((a, i, A) => {
      const b = i + 1 < A.length ? A[i + 1] : M;
      return `<i class="fgz" style="left:${pc(a)};width:calc(${pc(b)} - ${pc(a)});--zc:${RAR[i].c}"></i>`;
    });
  return `<div class="fgq" title="Gesamtgüte der Element-Steine">
    <div class="fgbar">${zones.join('')}${more ? `<i class="fgghost" style="width:${pc(Gp)}"></i>` : ''}<i class="fgfill" style="width:${pc(G)};--rc:${R.c}"></i>${FGQ.cut.map(c => `<i class="fgtick" style="left:${pc(c)}"></i>`).join('')}</div>
    <div class="fgtxt"><b style="color:${R.c}">Güte ${G} · ${R.n}</b>${art ? ` · Artefakt ${art} %` : G ? ` · Artefakt ab Güte ${FORGE.art.g0}` : ''}${more ? ` · mit den besten Steinen im Lager bis ${Gp} (${rarOf(fgRarQ(Gp)).n})` : ''}</div>
  </div>`;
}
{
  const h0 = forgeHint;
  forgeHint = function (sel) {
    return h0(sel) + (sel && sel.length ? fgBarHTML(sel) : '');
  };
}

/* ── Werkstatt je Volk ── */
/* Farbe des Volkes (Streifen über der Fassung) */
const FVC = { ba: '#9c2f2c', de: '#6a4a9a', zw: '#c9a24a', or: '#5a8a2a', he: '#5fb8ff', gr: '#4f9a5c', mb: '#8ab03a' };
/* Pixel-Stücke: [x, y, b, h, Farbe, Klasse?] – Klasse fl a/b flackert, bu a/b/c steigt (Animationen aus 42-forge-fx.js) */
const FFPV = {
  ba: {
    schaedel: [
      [0, 0, 2, 1, '#c8b890'], [0, 1, 1, 3, '#c8b890'], [12, 0, 2, 1, '#c8b890'], [13, 1, 1, 3, '#c8b890'], [3, 2, 8, 6, '#e8e0c8'], [2, 4, 1, 3, '#e8e0c8'],
      [11, 4, 1, 3, '#e8e0c8'], [4, 4, 2, 2, '#1a1614'], [8, 4, 2, 2, '#1a1614'], [6, 6, 2, 1, '#1a1614'], [4, 8, 6, 2, '#d8d0b8'], [5, 9, 1, 1, '#1a1614'], [8, 9, 1, 1, '#1a1614']
    ],
    fell: [
      [1, 3, 14, 6, '#7a5634'], [0, 5, 16, 3, '#6a4a2a'], [2, 2, 3, 1, '#8a6a44'], [9, 2, 4, 1, '#8a6a44'], [3, 9, 2, 2, '#5a3d22'],
      [8, 9, 2, 2, '#5a3d22'], [12, 9, 2, 1, '#5a3d22'], [4, 4, 1, 1, '#a88a5a'], [10, 5, 1, 1, '#a88a5a']
    ]
  },
  de: {
    kristall: [
      [6, 0, 2, 9, '#b07cff'], [6, 0, 1, 7, '#e0c8ff'], [3, 3, 2, 6, '#8a5ad8'], [10, 2, 2, 7, '#8a5ad8'], [10, 2, 1, 4, '#c8a8ff'],
      [1, 6, 2, 3, '#6a3ab0'], [2, 9, 11, 2, '#2a2040'], [7, 0, 1, 1, '#fff', 'fl a'], [11, 3, 1, 1, '#fff', 'fl b']
    ],
    kette: [
      [0, 1, 3, 2, '#8a8a9a'], [2, 2, 1, 1, '#2a2a34'], [3, 3, 3, 2, '#9a9aaa'], [6, 5, 3, 2, '#8a8a9a'], [8, 6, 1, 1, '#2a2a34'],
      [9, 7, 3, 2, '#9a9aaa'], [12, 9, 3, 2, '#8a8a9a'], [13, 11, 1, 2, '#6a2a3a'], [12, 13, 3, 1, '#6a2a3a']
    ]
  },
  zw: {
    rune: [
      [2, 1, 10, 10, '#6a6460'], [2, 1, 10, 1, '#8a847e'], [1, 11, 12, 2, '#4b4643'], [6, 3, 2, 6, '#ffd27a', 'fl a'], [4, 4, 6, 1, '#ffd27a', 'fl a'],
      [4, 7, 2, 1, '#ffd27a', 'fl b'], [8, 7, 2, 1, '#ffd27a', 'fl b']
    ],
    krug: [
      [2, 2, 8, 9, '#8a5a2e'], [2, 2, 8, 1, '#a8743e'], [2, 5, 8, 1, '#6a6e75'], [2, 9, 8, 1, '#6a6e75'], [10, 4, 2, 1, '#8a5a2e'], [11, 5, 1, 3, '#8a5a2e'],
      [10, 8, 2, 1, '#8a5a2e'], [2, 0, 8, 2, '#f4f0e0'], [3, 0, 2, 1, '#fff', 'bu a'], [7, 0, 2, 1, '#fff', 'bu b']
    ]
  },
  or: {
    keule: [
      [6, 5, 2, 8, '#6b4a2a'], [4, 0, 6, 6, '#7a5634'], [3, 1, 1, 4, '#7a5634'], [10, 1, 1, 4, '#7a5634'], [2, 2, 1, 1, '#c9cdd2'], [11, 2, 1, 1, '#c9cdd2'],
      [6, 0, 1, 1, '#c9cdd2'], [5, 3, 1, 1, '#c9cdd2'], [8, 4, 1, 1, '#c9cdd2'], [5, 6, 4, 1, '#3a2a1a']
    ],
    zaehne: [
      [0, 1, 16, 1, '#5a3d22'], [1, 2, 2, 3, '#f0e8d0'], [4, 2, 2, 4, '#f0e8d0'], [7, 2, 2, 5, '#f8f0dc'], [10, 2, 2, 4, '#f0e8d0'], [13, 2, 2, 3, '#f0e8d0'],
      [7, 6, 2, 1, '#9a2a22']
    ]
  },
  he: {
    phiole: [
      [5, 0, 3, 2, '#c8d4d8'], [5, 2, 3, 2, '#9ab8c8'], [3, 4, 7, 6, '#5fb8ff'], [2, 5, 9, 4, '#5fb8ff'], [3, 4, 2, 2, '#d8f0ff'], [4, 10, 5, 1, '#3d8bc0'],
      [6, 5, 1, 1, '#fff', 'bu a'], [8, 7, 1, 1, '#fff', 'bu b'], [5, 7, 1, 1, '#e4f6ff', 'bu c']
    ],
    astrolab: [
      [3, 0, 8, 1, '#d9a441'], [1, 1, 2, 2, '#d9a441'], [11, 1, 2, 2, '#d9a441'], [0, 3, 1, 6, '#d9a441'], [13, 3, 1, 6, '#d9a441'], [1, 9, 2, 2, '#d9a441'],
      [11, 9, 2, 2, '#d9a441'], [3, 11, 8, 1, '#d9a441'], [6, 2, 1, 9, '#b8862a'], [2, 6, 10, 1, '#b8862a'], [6, 6, 1, 1, '#fff3c4', 'fl a']
    ]
  },
  gr: {
    pilz: [
      [1, 4, 6, 2, '#b84a3a'], [2, 3, 4, 1, '#c85a4a'], [3, 6, 2, 4, '#e8e0c8'], [8, 2, 7, 3, '#5fd0a0'], [9, 1, 5, 1, '#8fe8c0'], [10, 5, 3, 5, '#d8e8d0'],
      [2, 4, 1, 1, '#f4f0e0'], [5, 4, 1, 1, '#f4f0e0'], [11, 2, 1, 1, '#fff', 'fl a'], [0, 10, 16, 1, '#3a2a1a']
    ],
    wurzel: [
      [6, 0, 3, 4, '#5a3d22'], [4, 3, 2, 3, '#5a3d22'], [9, 3, 2, 4, '#5a3d22'], [2, 6, 2, 3, '#4a3020'], [11, 7, 2, 3, '#4a3020'], [7, 4, 1, 3, '#7ad88a', 'fl a'],
      [3, 8, 1, 2, '#7ad88a', 'fl b'], [12, 9, 1, 2, '#7ad88a', 'fl a']
    ]
  },
  mb: {
    bottich: [
      [1, 3, 14, 1, '#5a5048'], [2, 4, 12, 6, '#3a3430'], [3, 10, 10, 1, '#3a3430'], [3, 3, 10, 1, '#8ab03a'], [5, 3, 2, 1, '#c8e870'],
      [5, 1, 1, 1, '#c8e870', 'bu a'], [9, 0, 1, 1, '#c8e870', 'bu b'], [7, 2, 1, 1, '#e8ff9a', 'bu c'], [2, 11, 1, 2, '#3a3430'], [12, 11, 1, 2, '#3a3430']
    ],
    knochen: [
      [1, 2, 2, 2, '#e8e0c8'], [3, 3, 9, 1, '#e8e0c8'], [12, 2, 2, 2, '#e8e0c8'], [2, 7, 2, 2, '#d8d0b8'], [4, 8, 7, 1, '#d8d0b8'], [11, 7, 2, 2, '#d8d0b8'],
      [6, 10, 3, 2, '#c8c0a8'], [7, 11, 1, 1, '#3a3430']
    ]
  }
};
const fvFac = () => (typeof S !== 'undefined' && S && FFPV[S.fac] ? S.fac : '');
const fvP = (f, k) => {
  const p = FFPV[f][k],
    w = Math.max(...p.map(r => r[0] + r[2])),
    h = Math.max(...p.map(r => r[1] + r[3]));
  return ffxSvg(w, h, p, `ffp-${k} fvp`);
};
if (typeof forgeDeco === 'function') {
  const d0 = forgeDeco;
  forgeDeco = function (sel) {
    const h = d0(sel),
      f = fvFac();
    if (!f) return h;
    const [a, b] = Object.keys(FFPV[f]);
    /* zwei Stücke des Volkes mitten auf die Werkbank */
    return h.replace(/<div class="fmbank"><span>([\s\S]*?)<\/span><span>/, (m, x) => `<div class="fmbank"><span>${x}</span><span class="fmvolk">${fvP(f, a)}${fvP(f, b)}</span><span>`);
  };
}
if (typeof forgeMountHTML === 'function') {
  const m0 = forgeMountHTML;
  forgeMountHTML = function (idx, sel) {
    const h = m0(idx, sel),
      f = fvFac();
    return f ? h.replace('class="fmount ', `style="--fvc:${FVC[f]}" class="fmount fv fv-${f} `) : h;
  };
}

/* ── Bildstreifen „Schmiede“: Dinge des Volkes ── */
const FVSCN = {
  /* Schädel mit Hörnern an der Wand, Fellteppich */
  ba(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    for (const [dx, dy] of [[0, 3], [9, 6]]) {
      tpx(g, x + dx, dy, 5, 4, '#e8e0c8');
      tpx(g, x + dx + 1, dy + 1, 1, 1, '#1a1614');
      tpx(g, x + dx + 3, dy + 1, 1, 1, '#1a1614');
      tpx(g, x + dx - 1, dy - 1, 1, 2, '#c8b890');
      tpx(g, x + dx + 5, dy - 1, 1, 2, '#c8b890');
    }
    tpx(g, x - 4, gy - 1, 22, 2, '#7a5634');
    tpx(g, x - 3, gy - 1, 3, 1, '#8a6a44');
  },
  /* violetter Kristall, der pulsiert, Ketten an der Wand */
  de(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.54),
      p = 0.5 + 0.5 * Math.sin(t * 2.2);
    bglow(g, x + 2, gy - 6, 14, 0.4 + 0.4 * p);
    tpx(g, x, gy - 9, 2, 9, '#8a5ad8');
    tpx(g, x + 3, gy - 12, 2, 12, '#b07cff');
    tpx(g, x + 6, gy - 7, 2, 7, '#8a5ad8');
    tpx(g, x + 3, gy - 12, 1, 6, '#e0c8ff');
    for (let i = 0; i < 5; i++) tpx(g, x - 6 + i * 2, 2 + i, 2, 1, i % 2 ? '#8a8a9a' : '#6a6a7a');
  },
  /* glühende Runen an der Wand, Bierfass */
  zw(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5),
      a = 0.5 + 0.5 * Math.sin(t * 1.7);
    g.globalAlpha = 0.5 + 0.5 * a;
    for (let i = 0; i < 3; i++) {
      const rx = x + i * 6;
      tpx(g, rx + 1, 3, 1, 5, '#ffd27a');
      tpx(g, rx, 4 + (i % 2) * 2, 3, 1, '#ffd27a');
    }
    g.globalAlpha = 1;
    tpx(g, x + 4, gy - 7, 7, 7, '#7a5632');
    tpx(g, x + 4, gy - 5, 7, 1, '#4b4643');
    tpx(g, x + 4, gy - 2, 7, 1, '#4b4643');
    tpx(g, x + 6, gy - 4, 2, 1, '#2a1a10');
  },
  /* Totem mit Schädel, Zähne an der Schnur */
  or(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.52);
    tpx(g, x + 3, gy - 16, 2, 16, '#5a3d22');
    tpx(g, x + 1, gy - 19, 6, 4, '#e8e0c8');
    tpx(g, x + 2, gy - 18, 1, 1, '#1a1614');
    tpx(g, x + 5, gy - 18, 1, 1, '#1a1614');
    tpx(g, x + 2, gy - 16, 4, 1, '#f0e8d0');
    for (let i = 0; i < 6; i++) tpx(g, x + 10 + i * 2, 3 + (i % 2), 1, 2, '#f0e8d0');
    tpx(g, x + 9, 2, 13, 1, '#5a3d22');
  },
  /* Sternlaterne mit blauem Licht, Sternenkarte */
  he(g, W, H, t) {
    const x = Math.round(W * 0.54),
      p = 0.6 + 0.4 * Math.sin(t * 1.4);
    tpx(g, x + 2, 0, 1, 4, '#8a8a94');
    bglow(g, x + 2, 7, 12, 0.35 * p);
    tpx(g, x, 4, 5, 5, '#d9a441');
    tpx(g, x + 1, 5, 3, 3, '#bfe6ff');
    tpx(g, x + 8, 2, 12, 8, '#1c2a44');
    for (let i = 0; i < 6; i++) tpx(g, x + 9 + bhash(i, 3) * 10, 3 + bhash(i, 5) * 6, 1, 1, '#fff3c4');
    tpx(g, x + 8, 2, 12, 1, '#d9a441');
  },
  /* Wurzeln von der Decke, leuchtende Pilze */
  gr(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    for (let i = 0; i < 4; i++) {
      const rx = x + i * 5;
      tpx(g, rx, 0, 2, 4 + (i % 2) * 3, '#5a3d22');
      tpx(g, rx + 1, 4 + (i % 2) * 3, 1, 2, '#4a3020');
    }
    const p = 0.5 + 0.5 * Math.sin(t * 2);
    bglow(g, x + 8, gy - 3, 10, 0.3 + 0.3 * p);
    for (let i = 0; i < 3; i++) {
      tpx(g, x + 4 + i * 4, gy - 3, 1, 3, '#d8e8d0');
      tpx(g, x + 3 + i * 4, gy - 5, 3, 2, '#5fd0a0');
    }
  },
  /* grüner Bottich, der blubbert, Knochenhaufen */
  mb(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    tpx(g, x, gy - 8, 12, 8, '#3a3430');
    tpx(g, x + 1, gy - 8, 10, 2, '#8ab03a');
    bglow(g, x + 6, gy - 8, 10, 0.35);
    for (let i = 0; i < 3; i++) {
      const b = (t * 0.8 + i * 0.33) % 1;
      g.globalAlpha = 1 - b;
      tpx(g, x + 3 + i * 3, gy - 9 - b * 8, 1, 1, '#c8e870');
    }
    g.globalAlpha = 1;
    tpx(g, x + 14, gy - 2, 6, 1, '#e8e0c8');
    tpx(g, x + 15, gy - 3, 4, 1, '#d8d0b8');
  }
};
if (typeof TABSC !== 'undefined' && TABSC.ench) {
  const draw0 = TABSC.ench.draw;
  TABSC.ench.draw = function (g, W, H, t) {
    draw0.call(this, g, W, H, t);
    const f = typeof S !== 'undefined' && S && S.fac;
    if (FVSCN[f]) FVSCN[f](g, W, H, t);
  };
}
