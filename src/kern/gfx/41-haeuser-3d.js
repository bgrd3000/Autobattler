/* Autobattler · Stehende Häuser (Faux-3D, 41-stehend.js): die Häuser der Dörfer als aufrechte Pixelbilder – Vorderwand
   mit Tür, Fenstern und Läden, darüber das Dach (Satteldach traufseitig oder giebelseitig, in der Wüste Flachdach mit
   Brüstung), Schornstein, manchmal ein Anbau. Licht von oben links. Lage aus townPlan (41-board-details.js), Bauart
   je Landschaft aus H3_STIL. Am Boden bleibt nur der Schatten (h3Grund, aus paintDeco).
   Maße in Schritten: w Breite, d Tiefe (Grundfläche), hw Wandhöhe, hr Dachhöhe – auf dem Bild senkrecht um H3.kv gestaucht
   (schräg von oben gesehen). Neue Bauart: Eintrag in H3_STIL (Wand, Dach) bzw. H3_WAND / H3_DACH. */
const H3 = { gross: 1.2 /* Grundfläche größer als die flachen Dächer */, kv: 0.85 /* senkrechte Stauchung */, hw: 1.55, hr: 1.25 };

/* Bauart je Landschaft: wand, dach (Liste: Wahl je Haus), schnee */
const H3_STIL = {
  gras: { wand: ['fachwerk', 'fachwerk', 'stein'], dach: ['ziegel', 'ziegel', 'schiefer'] },
  bluete: { wand: ['fachwerk', 'putz'], dach: ['ziegel'] },
  herbst: { wand: ['fachwerk', 'holz'], dach: ['stroh', 'ziegel'] },
  heide: { wand: ['stein', 'stein', 'fachwerk'], dach: ['stroh'] },
  steppe: { wand: ['holz', 'putz'], dach: ['stroh'] },
  winter: { wand: ['holz', 'stein'], dach: ['schiefer', 'holzdach'], schnee: true },
  wueste: { wand: ['lehm'], dach: ['flach'] },
  sumpf: { wand: ['holz'], dach: ['stroh', 'holzdach'] },
  dschungel: { wand: ['holz'], dach: ['stroh'] },
  asche: { wand: ['dunkel'], dach: ['schiefer'] },
  totes: { wand: ['stein', 'holz'], dach: ['schiefer', 'holzdach'] }
};
/* Wandstoffe: Grundfarbe, Fugen/Balken */
const H3_WAND = {
  fachwerk: { c: '#e4d8bc', b: '#5a3e28' },
  putz: { c: '#e8dcc8', b: '#a8947a' },
  stein: { c: '#9c958a', b: '#6e685e' },
  holz: { c: '#8a6440', b: '#5a3e24' },
  lehm: { c: '#d4b080', b: '#b08a5c' },
  dunkel: { c: '#4e4844', b: '#2e2a28' }
};
const H3_DACH = {
  ziegel: { c: '#a8503a' },
  schiefer: { c: '#5e6470' },
  stroh: { c: '#c4a462' },
  holzdach: { c: '#7a5a3a' },
  flach: { c: '#c8a878' }
};

/* Maße und Bauart eines Hauses aus seiner Lage (fester Zufall) */
function h3Mass(jx, jy, bio) {
  const J = k => hsh(((jx * 10) | 0) + k * 37, ((jy * 10) | 0) - k * 11),
    St = H3_STIL[bio] || H3_STIL.gras,
    G = STEH.gross,
    w = (2 + J(1) * 0.8) * H3.gross * G,
    d = (1.5 + J(2) * 0.5) * H3.gross * G,
    dach = St.dach[(J(3) * St.dach.length) | 0];
  return {
    x: jx,
    y: jy,
    w,
    d,
    hw: H3.hw * G * (0.9 + J(4) * 0.25),
    hr: H3.hr * G * (0.85 + J(5) * 0.3),
    wand: St.wand[(J(6) * St.wand.length) | 0],
    dach,
    giebel: dach !== 'flach' && J(7) > 0.6,
    anbau: J(8) > 0.6,
    schlot: dach !== 'flach' && J(9) > 0.25,
    schnee: !!St.schnee,
    v: (J(10) * 1000) | 0
  };
}

/* ---------- Zeichnen ---------- */
/* Vieleck füllen: farbe(x, y) je Bildpunkt (Mittelpunkt im Vieleck) */
function h3Fuellen(F, P, farbe) {
  const xs = P.map(p => p[0]),
    ys = P.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      let inn = false;
      const px = x + 0.5,
        py = y + 0.5;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [xi, yi] = P[i],
          [xj, yj] = P[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inn = !inn;
      }
      if (inn) {
        const c = farbe(x, y);
        if (c) F.set(x, y, c);
      }
    }
}
/* Wandfläche (Rechteck x0..x1, y0..y1) im Stoff; licht: 1 Lichtseite, 0 Schattenseite */
function h3Wand(F, x0, y0, x1, y1, art, licht, v, farbe) {
  const W = farbe ? { ...(H3_WAND[art] || H3_WAND.putz), c: farbe } : H3_WAND[art] || H3_WAND.putz,
    L = stehLeiter(W.c, [0.55, 0.7, 0.84, 0.94, 1, 1.08]),
    Lb = stehLeiter(W.b, [0.6, 0.8, 1, 1.15]),
    hoch = y1 - y0;
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) {
      const u = x - x0,
        t = y - y0,
        z = stehZ(x, y, v);
      let c = L[licht ? (z > 0.85 ? 3 : 4) : z > 0.85 ? 1 : 2];
      /* unter der Traufe Schatten */
      if (t < 2) c = L[licht ? 2 : 1];
      if (art === 'fachwerk') {
        /* Ständer alle 7 Bildpunkte, Riegel in halber Höhe, Schwelle und Rähm; Streben im ersten und letzten Feld */
        const feld = Math.floor(u / 7),
          letzt = Math.floor((x1 - x0 - 1) / 7),
          mitte = Math.round(hoch / 2),
          bal = t < 1 || y >= y1 - 1 || u < 1 || x >= x1 - 1 || Math.floor(u) % 7 === 0 || Math.round(t) === mitte,
          st = (feld === 0 || feld === letzt) && t > mitte && Math.abs((feld === 0 ? u % 7 : 7 - (u % 7)) - ((t - mitte) * 7) / (hoch - mitte)) < 0.9;
        if (bal || st) c = Lb[licht ? 1 : 0];
      } else if (art === 'stein' || art === 'dunkel') {
        const reihe = Math.floor(t / 3),
          fuge = t % 3 === 2 || (u + (reihe % 2) * 3) % 6 === 0;
        if (fuge) c = Lb[licht ? 1 : 0];
        else if (stehZ(Math.floor((u + (reihe % 2) * 3) / 6), reihe, v + 2) > 0.7) c = L[licht ? 5 : 2];
      } else if (art === 'holz') {
        if (t % 3 === 2) c = Lb[licht ? 1 : 0];
        else if (t % 3 === 0) c = L[licht ? 5 : 3];
        if (u < 1 || x >= x1 - 1) c = Lb[2];
      } else if (art === 'lehm') {
        if (z > 0.93) c = L[licht ? 2 : 1];
      }
      F.set(x, y, c);
    }
}
/* Tür und Fenster in die Vorderwand */
function h3Oeffnungen(F, x0, y0, x1, y1, m) {
  const b = x1 - x0,
    h = y1 - y0,
    J = k => stehZ(m.v, k, 5),
    /* m.tuer: Lage der Tür (0–1), m.gitter: Gittertür (Gruft), m.fenster === false: keine Fenster */
    tuerX = Math.round(x0 + b * (m.tuer != null ? m.tuer : 0.3 + J(1) * 0.4)),
    tb = Math.max(3, Math.round(b * 0.16)),
    th = Math.max(5, Math.round(h * 0.62)),
    holz = stehLeiter('#5a3a22', [0.6, 0.8, 1, 1.2]),
    laden = [stehRGB(['#3c5d9c', '#2e6a3a', '#9a2c34', '#6a4a2a'][m.v % 4])].map(c => [stehTon(c, 0.8), c])[0];
  /* Tür mit Rahmen und Schwelle */
  for (let y = y1 - th; y < y1; y++)
    for (let x = tuerX - (tb >> 1); x < tuerX - (tb >> 1) + tb; x++) {
      const rand = x === tuerX - (tb >> 1) || x === tuerX - (tb >> 1) + tb - 1 || y === y1 - th;
      F.set(x, y, rand ? holz[0] : m.gitter ? ((x - tuerX) & 1 ? [26, 26, 30] : [74, 74, 82]) : holz[(x + y) % 3 === 0 ? 1 : 2]);
    }
  F.set(tuerX + (tb >> 1) - 2, y1 - Math.round(th / 2), [214, 180, 90]);
  /* Fenster: dunkles Glas mit Lichtpunkt, Läden daneben */
  const fenster = fx => {
    const fy = Math.round(y0 + h * 0.3),
      fw = 3,
      fh = 3;
    for (let y = fy - 1; y < fy + fh + 1; y++) for (let x = fx - 1; x < fx + fw + 1; x++) F.set(x, y, holz[0]);
    for (let y = fy; y < fy + fh; y++) for (let x = fx; x < fx + fw; x++) F.set(x, y, y === fy && x === fx ? [236, 214, 150] : [34, 40, 52]);
    for (let y = fy; y < fy + fh; y++) {
      F.set(fx - 2, y, laden[1]);
      F.set(fx + fw + 1, y, laden[0]);
    }
  };
  if (m.fenster === false) return;
  for (const fx of [x0 + 3, x1 - 7]) if (Math.abs(fx + 1 - tuerX) > tb / 2 + 4 && fx > x0 + 1 && fx + 5 < x1) fenster(Math.round(fx));
}
/* Dachfläche: Ziegelreihen, Schiefer, Stroh, Bretter; licht 0..2 */
function h3DachFarbe(m, licht) {
  const D = H3_DACH[m.dach] || H3_DACH.ziegel,
    L = stehLeiter(D.c, [0.5, 0.64, 0.78, 0.9, 1, 1.12, 1.24]),
    S = B3.schnee;
  return (x, y, u, t) => {
    const z = stehZ(x, y, m.v + 7);
    let i = 2 + licht;
    if (m.dach === 'ziegel') {
      if (t % 3 === 2) i -= 2;
      else if ((x + (Math.floor(t / 3) % 2) * 2) % 4 === 0) i -= 1;
    } else if (m.dach === 'schiefer') {
      if (t % 2 === 1 && (x + Math.floor(t / 2) * 3) % 5 === 0) i -= 2;
      else if (t % 2 === 1) i -= 1;
    } else if (m.dach === 'stroh') {
      i += z > 0.7 ? 1 : z < 0.25 ? -1 : 0;
      if (stehZ(x, Math.floor(t / 2), m.v) > 0.88) i -= 1;
    } else if (m.dach === 'holzdach') {
      if (x % 4 === 0) i -= 2;
    }
    if (m.schnee && t > 0 && stehZ(x >> 1, y >> 1, m.v + 9) > 0.03) return S[Math.max(0, Math.min(6, 2 + licht * 2 - (z > 0.9 ? 1 : 0)))];
    return L[Math.max(0, Math.min(6, i))];
  };
}
/* ein Haus ins Bildpunkt-Feld: Ursprung (ox, oy) = Fuß der Vorderwand unten links; P Bildpunkte je Schritt */
function h3Haus(F, m, ox, oy, P) {
  const W = Math.round(m.w * P),
    D = Math.round(m.d * P),
    HW = Math.round(m.hw * P * H3.kv),
    HR = Math.round(m.hr * P * H3.kv),
    ov = Math.max(1, Math.round(P * 0.15)),
    yE = oy - HW;
  /* Vorderwand */
  h3Wand(F, ox, yE, ox + W, oy, m.wand, 1, m.v, m.wandFarbe);
  if (m.dach === 'flach') {
    /* Flachdach: Dachfläche von oben (Tiefe D), Brüstung, Treppe zum Dach */
    const df = h3DachFarbe(m, 1),
      Lb = stehLeiter(H3_DACH.flach.c, [0.6, 0.8, 1, 1.15]);
    for (let y = yE - D; y < yE; y++)
      for (let x = ox; x < ox + W; x++) {
        const rand = y < yE - D + 2 || y >= yE - 2 || x < ox + 2 || x >= ox + W - 2;
        F.set(x, y, rand ? Lb[y >= yE - 2 ? 1 : 3] : df(x, y, x - ox, y - yE + D));
      }
    for (let k = 0; k < 3; k++) F.set(ox + W - 5 + k, yE - D + 3 + k, Lb[0]);
    h3Oeffnungen(F, ox, yE, ox + W, oy, m);
    return { top: yE - D, sx: ox + W * 0.3, sy: yE - D };
  }
  h3Oeffnungen(F, ox, yE, ox + W, oy, m);
  if (!m.giebel) {
    /* traufseitig: vordere Dachfläche von der Traufe bis zum First, dahinter ein Streifen der hinteren */
    const yR = oy - Math.round(D / 2) - HW - HR,
      yB = oy - D - HW,
      vorn = h3DachFarbe(m, 1),
      hinten = h3DachFarbe(m, 0);
    if (yB < yR) h3Fuellen(F, [[ox - ov, yR], [ox + W + ov, yR], [ox + W + ov, yB], [ox - ov, yB]], (x, y) => hinten(x, y, x - ox, y - yB));
    h3Fuellen(F, [[ox - ov, yE + 1], [ox + W + ov, yE + 1], [ox + W + ov, yR], [ox - ov, yR]], (x, y) => vorn(x, y, x - ox, y - yR));
    /* First hell, Traufkante dunkel */
    for (let x = ox - ov; x < ox + W + ov; x++) {
      F.set(x, yR, stehTon(stehRGB((H3_DACH[m.dach] || H3_DACH.ziegel).c), m.schnee ? 1.5 : 1.3));
      F.set(x, yE + 1, stehTon(stehRGB((H3_DACH[m.dach] || H3_DACH.ziegel).c), 0.45));
    }
    return { top: Math.min(yR, yB), sx: ox + W * 0.72, sy: yR + 2, fx: ox + W / 2, fy: yR };
  }
  /* giebelseitig: Dachflächen links (Licht) und rechts (Schatten) laufen nach hinten, vorn der Giebel in Wandstoff */
  const hg = Math.round(W * 0.42 + HR * 0.4),
    mx = ox + W / 2,
    links = h3DachFarbe(m, 2),
    rechts = h3DachFarbe(m, 0);
  h3Fuellen(F, [[ox - ov, yE + 1], [mx, yE - hg], [mx, yE - hg - D], [ox - ov, yE + 1 - D]], (x, y) => links(x, y, x - ox, Math.round(y - yE + D)));
  h3Fuellen(F, [[mx, yE - hg], [ox + W + ov, yE + 1], [ox + W + ov, yE + 1 - D], [mx, yE - hg - D]], (x, y) => rechts(x, y, x - ox, Math.round(y - yE + D)));
  /* Giebeldreieck */
  const Wd = H3_WAND[m.wand] || H3_WAND.putz;
  h3Fuellen(F, [[ox, yE], [mx, yE - hg + 1], [ox + W, yE]], (x, y) => {
    const z = stehZ(x, y, m.v + 3),
      c = stehRGB(Wd.c);
    if (m.wand === 'fachwerk' && (Math.abs(x + 0.5 - mx) < 1 || y === yE - 1)) return stehTon(stehRGB(Wd.b), 1);
    if (m.wand === 'holz' && y % 3 === 2) return stehTon(stehRGB(Wd.b), 1);
    return stehTon(c, z > 0.85 ? 0.88 : 0.96);
  });
  /* Ortgang (Windbretter) dunkel */
  const Lo = stehTon(stehRGB((H3_DACH[m.dach] || H3_DACH.ziegel).c), 0.4);
  for (let s = 0; s <= 1; s += 1 / (W * 1.2)) {
    F.set(ox - ov + (mx - ox + ov) * s, yE + 1 - (hg + 1) * s, Lo);
    F.set(ox + W + ov - (ox + W + ov - mx) * s, yE + 1 - (hg + 1) * s, Lo);
  }
  /* Luke im Giebel */
  F.set(mx - 1, yE - Math.round(hg * 0.45), [40, 34, 30]);
  F.set(mx, yE - Math.round(hg * 0.45), [40, 34, 30]);
  return { top: yE - hg - D, sx: ox + W * 0.75, sy: yE - hg * 0.55 - D * 0.5, fx: mx, fy: yE - hg - D / 2 };
}
/* Schornstein: Ziegelkasten, oben dunkle Öffnung */
function h3Schlot(F, x, y, P) {
  const b = Math.max(3, Math.round(P * 0.28)),
    h = Math.round(P * 0.75),
    L = stehLeiter('#8a4a36', [0.55, 0.75, 0.95, 1.1]);
  for (let yy = y - h; yy < y; yy++)
    for (let xx = x; xx < x + b; xx++) F.set(xx, yy, yy === y - h ? [40, 32, 28] : L[xx === x ? 3 : xx === x + b - 1 ? 0 : (yy % 3 === 0 ? 1 : 2)]);
  return [x + b / 2, y - h];
}

/* Bild eines Hauses (mit Anbau und Schornstein); Fußpunkt = Mitte der Vorderwand unten */
function h3Bild(m) {
  const P = STEH.px,
    W = Math.round(m.w * P),
    D = Math.round(m.d * P),
    an = m.anbau ? Math.round(W * 0.42) : 0,
    b = W + an + Math.round(P * 0.6),
    h = D + Math.round((m.hw + m.hr) * P * H3.kv) + Math.round(m.w * P * 0.45) + P + 4,
    ox = Math.round(P * 0.3) + 1,
    oy = h - 2;
  const key = 'h3|' + [m.wand, m.dach, m.giebel ? 1 : 0, m.anbau ? 1 : 0, m.schlot ? 1 : 0, m.schnee ? 1 : 0, W, D, Math.round(m.hw * 10), Math.round(m.hr * 10), m.v % 7].join('|');
  stehBild(key, b, h, ox + W / 2, oy, F => {
    if (an) {
      /* Anbau rechts, etwas zurückgesetzt und niedriger, Pultdach */
      const am = { ...m, w: an / P, d: m.d * 0.7, hw: m.hw * 0.72, hr: m.hr * 0.5, giebel: false, anbau: false, v: m.v + 1 };
      h3Haus(F, am, ox + W - 1, oy - Math.round(P * 0.35), P);
    }
    const r = h3Haus(F, m, ox, oy, P);
    if (m.schlot) h3Schlot(F, Math.round(r.sx), Math.round(r.sy), P);
    F.rand([38, 28, 22], 230, true);
  });
  return key;
}
/* Rauch steigt aus dem Schornstein des stehenden Hauses (39-gfx-life-fx.js): Lage der Öffnung in Schritten */
function h3Rauch(jx, jy, bio) {
  const m = h3Mass(jx, jy, bio);
  return [jx + m.w * 0.22, jy + m.d / 2 - m.hw * H3.kv - m.hr * H3.kv - 0.6];
}

/* Schatten am Boden (aus paintDeco): Grundfläche dunkel, Schlagschatten nach unten rechts */
function h3Grund(g, jx, jy, bio, PX) {
  const m = h3Mass(jx, jy, bio),
    x0 = (jx - m.w / 2) * PX,
    y0 = (jy - m.d / 2) * PX,
    w = m.w * PX,
    d = m.d * PX,
    hoch = (m.hw + m.hr * 0.6) * PX;
  /* Hülle aus Grundfläche und verschobener Grundfläche, zweimal (weicher Rand) */
  const schatten = (dx, dy, a) => {
    g.fillStyle = `rgba(30,20,12,${a})`;
    g.beginPath();
    [[x0, y0], [x0 + w, y0], [x0 + w + dx, y0 + dy], [x0 + w + dx, y0 + d + dy], [x0 + dx, y0 + d + dy], [x0, y0 + d]].forEach(([x, y], k) =>
      g[k ? 'lineTo' : 'moveTo'](x, y)
    );
    g.fill();
  };
  schatten(hoch * 0.62, hoch * 0.3, 0.14);
  schatten(hoch * 0.45, hoch * 0.2, 0.16);
  g.fillStyle = 'rgba(30,20,12,.3)';
  g.fillRect(x0 - 0.1 * PX, y0 + d - 0.15 * PX, w + 0.2 * PX, 0.3 * PX);
}

/* Quelle für die Bühne: alle Häuser der Dörfer */
regSteh('haeuser', R => {
  const T = R.town || townPlan(R),
    bio = R.bio || 'gras';
  return T.houses.map(([jx, jy]) => {
    const m = h3Mass(jx, jy, bio);
    return {
      id: 'h' + jx.toFixed(2) + ',' + jy.toFixed(2),
      bild: h3Bild(m),
      x: jx,
      y: jy + m.d / 2,
      box: [-m.w / 2 - 0.3, m.w / 2 + 0.3, -(m.d + (m.hw + m.hr) * H3.kv + 0.5)]
    };
  });
});
