/* Autobattler · Kleine Gebäude im Gelände je Landschaft (Florens, 10.12.2026: „auch gebäude“, „Die Gebäude gerne sehr
   detailreich.“, claude/karten-details.md).
   Ergänzt die Fundstücke (41-terrain-finds.js, FINDS): gleiche Form { k, b, w, ok, d }, gleiche feste Lage je Karte,
   nur Bild. Mit Grafik-Engine wird jedes Fundstück fein aufgelöst gezeichnet (FIND_PX = 20 Bildpunkte je Schritt) –
   darum Ziegelreihen, Balken, Fenster, Fugen, Moos usw. Gebäude stehen an Wald, Feld, Dorf oder Wasser (Grasland bleibt
   ruhig). Sicht von oben, leicht schräg: Dach von oben, darunter ein Streifen der Vorderwand. Licht von oben links.
   Maße in Schritten, alles innerhalb von ±3,3 Schritten um die Mitte (Rand FIND_B / FIND_K). Neue Bauten: Eintrag
   unten anhängen. Faux-3D (12.12.): mit Grafik-Engine steht das Gebäude aufrecht auf der Bühne (details-bauten-3d.js,
   BAU3); dann ist C.steh gesetzt und hier wird nur der Boden samt Schatten gezeichnet (`if (!C.steh)`). */

/* fester Zufall je Gebäude (r) und Teil (k) */
const bauZ = (r, k) => {
  const v = Math.sin((r + 1) * 9301.7 + k * 497.3) * 43758.5453;
  return v - Math.floor(v);
};
const bauRect = (g, x, y, w, h, c, P) => {
  g.fillStyle = c;
  g.fillRect(x * P, y * P, w * P, h * P);
};
/* ── Verankern (Florens, 10.12.: „Die Gebäude sehen aus als würden sie schweben“) ──
   Schlagschatten beginnen an der Gebäudekante (kein Spalt), dazu ein dunkler Saum am Fuß, zertretener Boden,
   Grasbüschel, Steinchen bzw. Schneewehen und Asche je Landschaft. */
const BAU_SCH = { dx: 0.32, dy: 0.42 };
/* Boden je Landschaft: [Erde, Grasbüschel oder null, Steinchen] */
const BAU_BODEN = {
  gras: ['#6e5a3a', '#4e7a34', '#9a9284'],
  bluete: ['#76603e', '#5a8a3a', '#a49c8c'],
  herbst: ['#6a5232', '#7a6a30', '#9a9284'],
  heide: ['#5e5034', '#7a7040', '#8c8476'],
  steppe: ['#8a7448', '#a8984a', '#a49c8c'],
  wueste: ['#b8945e', '#9a8a4a', '#c8ac7c'],
  winter: ['#b4c0c8', null, '#8a9298'],
  asche: ['#2e2a28', null, '#5e5650'],
  sumpf: ['#3e3a28', '#4a6a34', '#6a6458'],
  totes: ['#4a4640', '#6a6a50', '#7e7c74'],
  dschungel: ['#4e4228', '#3e7a2a', '#8a8a72']
};
/* Punkt auf dem Umriss (t ∈ [0,1)), um off nach außen versetzt: Rechteck { x, y, w, h } oder Kreis { x, y, rad } */
function bauUm(F, t, off) {
  if (F.rad != null) {
    const a = t * 6.283;
    return [F.x + Math.cos(a) * (F.rad + off), F.y + Math.sin(a) * (F.rad + off) * 0.95];
  }
  const w = F.w + 2 * off,
    h = F.h + 2 * off,
    u = t * 2 * (w + h),
    x0 = F.x - off,
    y0 = F.y - off;
  if (u < w) return [x0 + u, y0];
  if (u < w + h) return [x0 + w, y0 + u - w];
  if (u < 2 * w + h) return [x0 + w - (u - w - h), y0 + h];
  return [x0, y0 + h - (u - 2 * w - h)];
}
/* Boden rund um den Fuß: zertretene Erde, Steinchen, Grasbüschel oder Schneewehen/Asche */
function bauGrund(g, F, P, C, r) {
  const [erde, gras, stein] = BAU_BODEN[(C && C.bio) || 'gras'] || BAU_BODEN.gras,
    n = 30;
  g.globalAlpha = 0.5;
  for (let k = 0; k < n; k++) {
    const [px, py] = bauUm(F, (k + bauZ(r, k + 600) * 0.6) / n, 0.08 + bauZ(r, k + 610) * 0.25);
    fdE(g, px, py, 0.2 + bauZ(r, k + 620) * 0.25, 0.14 + bauZ(r, k + 630) * 0.16, bauZ(r, k + 640) * 3, erde, P);
  }
  g.globalAlpha = 1;
  /* Steinchen am Fuß */
  for (let k = 0; k < 7; k++) {
    const [px, py] = bauUm(F, bauZ(r, k + 650), 0.15 + bauZ(r, k + 660) * 0.3);
    fdE(g, px + 0.03, py + 0.04, 0.07, 0.05, 0, 'rgba(20,14,8,.35)', P);
    fdE(g, px, py, 0.065, 0.05, k, stein, P);
  }
  if (gras)
    /* Grasbüschel: drei bis vier Halme, am Fuß der Wände dichter */
    for (let k = 0; k < 16; k++) {
      const [px, py] = bauUm(F, bauZ(r, k + 700), 0.04 + bauZ(r, k + 710) * 0.35),
        hh = 0.13 + bauZ(r, k + 720) * 0.1;
      for (const q of [-0.07, -0.02, 0.03, 0.07]) fdL(g, px, py, px + q, py - hh * (1 - Math.abs(q) * 3), 0.035, gras, P);
    }
  else if (C && C.snow)
    /* Schneewehen an der Wetterseite (oben links) */
    for (let k = 0; k < 6; k++) {
      const [px, py] = bauUm(F, 0.55 + bauZ(r, k + 730) * 0.45, 0.05);
      fdE(g, px, py, 0.35, 0.18, -0.6, 'rgba(250,252,255,.95)', P);
    }
  else
    for (let k = 0; k < 8; k++) {
      const [px, py] = bauUm(F, bauZ(r, k + 740), 0.1 + bauZ(r, k + 750) * 0.3);
      fdC(g, px, py, 0.08, 'rgba(120,114,110,.55)', P);
    }
}
/* Schlagschatten nach unten rechts, an der Kante angesetzt (Rechteck x, y, w, h); mit C: vorher Boden */
function bauSchatten(g, x, y, w, h, P, C, r) {
  if (C) bauGrund(g, { x, y, w, h }, P, C, r || 0);
  const { dx, dy } = BAU_SCH;
  [[1.3, 0.1], [1, 0.3]].forEach(([s, a]) => {
    g.fillStyle = `rgba(25,18,10,${a})`;
    g.beginPath();
    g.moveTo((x + w) * P, y * P);
    g.lineTo((x + w + dx * s) * P, (y + dy * s) * P);
    g.lineTo((x + w + dx * s) * P, (y + h + dy * s) * P);
    g.lineTo((x + dx * s) * P, (y + h + dy * s) * P);
    g.lineTo(x * P, (y + h) * P);
    g.lineTo(x * P, y * P);
    g.closePath();
    g.fill();
  });
  /* dunkler Saum direkt am Fuß (wo Wand und Boden sich treffen) */
  g.strokeStyle = 'rgba(20,14,8,.3)';
  g.lineWidth = 0.1 * P;
  g.strokeRect((x - 0.02) * P, (y - 0.02) * P, (w + 0.04) * P, (h + 0.04) * P);
}
/* dasselbe für runde Bauten (Mittelpunkt, Radius): Schatten als Kapsel vom Fuß nach unten rechts */
function bauSchattenRund(g, x, y, rad, P, C, r) {
  if (C) bauGrund(g, { x, y, rad }, P, C, r || 0);
  const { dx, dy } = BAU_SCH;
  [[1.3, 0.1], [1, 0.3]].forEach(([s, a]) => {
    g.strokeStyle = `rgba(25,18,10,${a})`;
    g.lineCap = 'round';
    g.lineWidth = 2 * rad * P;
    g.beginPath();
    g.moveTo(x * P, y * P);
    g.lineTo((x + dx * s) * P, (y + dy * s) * P);
    g.stroke();
  });
  g.strokeStyle = 'rgba(20,14,8,.3)';
  g.lineWidth = 0.1 * P;
  g.beginPath();
  g.arc(x * P, y * P, (rad + 0.02) * P, 0, 7);
  g.stroke();
}

/* Satteldach von oben: Hälften in Licht und Schatten, Ziegel- oder Schindelreihen, First, Traufkante.
   o: { c: [hell, dunkel, Fuge], art: 'ziegel' | 'stroh' | 'schindel', schnee, moos, r } */
function bauDach(g, x, y, w, h, P, o) {
  const [c1, c2, cf] = o.c,
    x0 = x - w / 2,
    y0 = y - h / 2,
    r = o.r || 0;
  bauRect(g, x0, y0, w, h / 2, c1, P);
  bauRect(g, x0, y, w, h / 2, c2, P);
  if (o.art === 'stroh') {
    /* Halme: kurze Striche quer zum First, Strohlagen */
    for (let k = 0; k < w * 9; k++) {
      const sx = x0 + (k + 0.5) / 9,
        l = 0.25 + bauZ(r, k) * 0.2;
      bauRect(g, sx, y0 + bauZ(r, k + 50) * (h / 2 - l), 0.03, l, 'rgba(255,240,190,.28)', P);
      bauRect(g, sx + 0.05, y + bauZ(r, k + 90) * (h / 2 - l), 0.03, l, 'rgba(60,40,10,.25)', P);
    }
    for (let s = 0.3; s < h / 2; s += 0.3) {
      bauRect(g, x0, y - s, w, 0.04, 'rgba(70,50,20,.3)', P);
      bauRect(g, x0, y + s, w, 0.04, 'rgba(50,34,10,.35)', P);
    }
  } else {
    /* Ziegel/Schindeln: Reihen mit versetzten Fugen, einzelne hellere/dunklere */
    const rh = o.art === 'schindel' ? 0.22 : 0.17,
      bw = o.art === 'schindel' ? 0.32 : 0.22;
    for (let s = 0, n = 0; s < h / 2 - 0.02; s += rh, n++) {
      for (const [yy, hell] of [[y - s - rh, 1], [y + s, 0]]) {
        bauRect(g, x0, yy + rh - 0.035, w, 0.035, cf, P);
        for (let q = (n % 2) * bw * 0.5; q < w; q += bw) bauRect(g, x0 + q, yy, 0.03, rh - 0.035, cf, P);
        for (let q = 0; q < w / bw - 1; q++)
          if (bauZ(r, n * 17 + q + hell * 7) < 0.18) bauRect(g, x0 + q * bw + 0.04, yy + 0.02, bw - 0.08, rh - 0.07, hell ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.14)', P);
      }
    }
  }
  /* First und Traufe */
  bauRect(g, x0, y - 0.05, w, 0.1, 'rgba(0,0,0,.25)', P);
  bauRect(g, x0, y - 0.05, w, 0.04, 'rgba(255,255,255,.2)', P);
  bauRect(g, x0, y0, w, 0.05, 'rgba(255,255,255,.18)', P);
  bauRect(g, x0 + w - 0.06, y0, 0.06, h, 'rgba(0,0,0,.18)', P);
  if (o.moos)
    for (let k = 0; k < 5; k++) fdC(g, x0 + 0.2 + bauZ(r, k + 200) * (w - 0.4), y0 + 0.15 + bauZ(r, k + 210) * (h - 0.3), 0.08 + bauZ(r, k + 220) * 0.1, 'rgba(80,110,50,.55)', P);
  if (o.schnee) {
    bauRect(g, x0 - 0.04, y0 - 0.04, w + 0.08, h * 0.45, 'rgba(246,250,252,.95)', P);
    bauRect(g, x0 - 0.04, y + 0.05, w + 0.08, h * 0.32, 'rgba(226,236,242,.92)', P);
    for (let k = 0; k < w * 4; k++) bauRect(g, x0 + k * 0.25 + 0.05, y + 0.05 + h * 0.32, 0.12, 0.06 + bauZ(r, k + 300) * 0.12, 'rgba(226,236,242,.92)', P);
  }
}
/* Vorderwand unter der Traufe (Ansicht leicht schräg): Putz, Fachwerk, Stein oder Holz, mit Tür und Fenstern */
function bauWand(g, x0, y0, w, hw, P, o) {
  const r = o.r || 0;
  bauRect(g, x0, y0, w, hw, o.c, P);
  if (o.art === 'fachwerk') {
    for (let q = 0; q <= w + 0.01; q += w / 4) bauRect(g, x0 + Math.min(q, w - 0.06), y0, 0.06, hw, '#4a3220', P);
    bauRect(g, x0, y0, w, 0.05, '#4a3220', P);
    bauRect(g, x0, y0 + hw - 0.05, w, 0.05, '#4a3220', P);
  } else if (o.art === 'stein') {
    for (let s = 0, n = 0; s < hw; s += 0.14, n++) {
      bauRect(g, x0, y0 + s, w, 0.025, 'rgba(0,0,0,.25)', P);
      for (let q = (n % 2) * 0.12; q < w; q += 0.24) bauRect(g, x0 + q, y0 + s, 0.025, Math.min(0.14, hw - s), 'rgba(0,0,0,.2)', P);
    }
  } else if (o.art === 'holz') {
    for (let s = 0; s < hw; s += 0.1) {
      bauRect(g, x0, y0 + s, w, 0.02, 'rgba(0,0,0,.3)', P);
      bauRect(g, x0, y0 + s + 0.02, w, 0.02, 'rgba(255,255,255,.1)', P);
      fdC(g, x0 + 0.03, y0 + s + 0.05, 0.05, '#8a6a44', P);
      fdC(g, x0 + w - 0.03, y0 + s + 0.05, 0.05, '#8a6a44', P);
    }
  }
  /* Tür mit Brettern und Griff */
  if (o.tuer != null) {
    bauRect(g, x0 + o.tuer, y0 + hw * 0.25, 0.28, hw * 0.75, '#3a2616', P);
    bauRect(g, x0 + o.tuer + 0.03, y0 + hw * 0.28, 0.22, hw * 0.72, '#5a3c22', P);
    bauRect(g, x0 + o.tuer + 0.13, y0 + hw * 0.28, 0.02, hw * 0.72, '#3a2616', P);
    fdC(g, x0 + o.tuer + 0.2, y0 + hw * 0.65, 0.025, '#c8a860', P);
  }
  /* Fenster mit Läden, Sprossen, mal mit Licht */
  (o.fenster || []).forEach(fx => {
    const fy = y0 + hw * 0.3;
    bauRect(g, x0 + fx - 0.06, fy, 0.06, 0.2, o.laden || '#3a5a2a', P);
    bauRect(g, x0 + fx + 0.2, fy, 0.06, 0.2, o.laden || '#3a5a2a', P);
    bauRect(g, x0 + fx, fy, 0.2, 0.2, '#2a2a30', P);
    bauRect(g, x0 + fx + 0.02, fy + 0.02, 0.07, 0.07, bauZ(r, fx * 10) < 0.4 ? 'rgba(255,214,120,.9)' : 'rgba(140,170,190,.8)', P);
    bauRect(g, x0 + fx + 0.09, fy, 0.02, 0.2, '#5a4a3a', P);
    bauRect(g, x0 + fx, fy + 0.09, 0.2, 0.02, '#5a4a3a', P);
  });
  /* Schatten unter der Traufe und Sockel */
  bauRect(g, x0, y0, w, 0.06, 'rgba(0,0,0,.35)', P);
  bauRect(g, x0, y0 + hw - 0.04, w, 0.04, 'rgba(0,0,0,.25)', P);
}
/* Schornstein von oben, ggf. mit Schneehaube */
function bauSchlot(g, x, y, P, schnee) {
  bauRect(g, x + 0.08, y + 0.1, 0.3, 0.3, 'rgba(30,20,12,.35)', P);
  bauRect(g, x, y, 0.3, 0.3, '#7a6a5a', P);
  bauRect(g, x, y, 0.3, 0.06, '#9a8a78', P);
  bauRect(g, x + 0.06, y + 0.06, 0.18, 0.18, '#1e1a18', P);
  if (schnee) bauRect(g, x - 0.02, y - 0.03, 0.34, 0.06, '#f4f8fa', P);
}
/* Holzstoß in Draufsicht wie die Gebäude: Scheite liegen von hinten nach vorn, oben ihre Rinde, im schmalen
   Streifen der Vorderseite die Schnittflächen mit Jahresringen; o.schnee: Schneehaube */
function bauHolzstoss(g, x0, y0, w, h, P, o) {
  const r = (o && o.r) || 0,
    n = Math.max(2, Math.round(w / 0.17)),
    b = w / n,
    vorn = 0.2;
  bauSchatten(g, x0, y0, w, h + vorn, P);
  for (let k = 0; k < n; k++) {
    const sx = x0 + k * b,
      kurz = bauZ(r, k + 800) * 0.12;
    bauRect(g, sx, y0 + kurz, b - 0.015, h - kurz, k % 2 ? '#6a4a2c' : '#5e4228', P);
    bauRect(g, sx + 0.02, y0 + kurz, 0.03, h - kurz, 'rgba(255,230,190,.22)', P);
    bauRect(g, sx + b - 0.05, y0 + kurz, 0.03, h - kurz, 'rgba(0,0,0,.25)', P);
    for (let q = 0; q < 3; q++) if (bauZ(r, k * 5 + q + 820) < 0.35) bauRect(g, sx + 0.04, y0 + kurz + 0.1 + bauZ(r, k * 5 + q + 840) * (h - 0.3), b - 0.08, 0.04, 'rgba(40,24,10,.45)', P);
    /* Schnittfläche vorn */
    fdE(g, sx + b / 2, y0 + h + vorn / 2, b / 2 - 0.01, vorn / 2 - 0.01, 0, '#8a6040', P);
    fdE(g, sx + b / 2, y0 + h + vorn / 2, b * 0.33, vorn * 0.33, 0, '#c8a070', P);
    fdC(g, sx + b / 2, y0 + h + vorn / 2, 0.02, '#8a6040', P);
  }
  if (o && o.schnee) {
    bauRect(g, x0 - 0.03, y0 - 0.03, w + 0.06, h * 0.7, 'rgba(246,250,252,.95)', P);
    for (let k = 0; k < n; k++) bauRect(g, x0 + k * b + 0.03, y0 + h * 0.7 - 0.03, b - 0.06, 0.05 + bauZ(r, k + 860) * 0.15, 'rgba(240,246,250,.9)', P);
  }
}
/* Holzscheit von vorn (Jahresringe) */
const bauScheit = (g, x, y, rr, P) => {
  fdC(g, x, y, rr, '#8a6040', P);
  fdC(g, x, y, rr * 0.7, '#c8a070', P);
  fdC(g, x, y, rr * 0.25, '#8a6040', P);
};
const bauBusch = (g, x, y, s, P) => {
  fdC(g, x + 0.08, y + 0.1, s, 'rgba(20,30,10,.35)', P);
  fdC(g, x, y, s, '#3e6a2e', P);
  fdC(g, x - s * 0.3, y - s * 0.3, s * 0.55, '#58883c', P);
};
const bauBlumen = (g, x, y, r, P) => {
  for (let k = 0; k < 7; k++) fdC(g, x + (bauZ(r, k + 400) - 0.5) * 0.8, y + (bauZ(r, k + 410) - 0.5) * 0.5, 0.05, ['#f0d24a', '#e86a5a', '#b48ad2', '#f4f0e0'][k % 4], P);
};
/* Vogel/Huhn von oben */
const bauVogel = (g, x, y, a, c, kopf, P) => {
  fdE(g, x, y, 0.12, 0.07, a, c, P);
  fdC(g, x + Math.cos(a) * 0.1, y + Math.sin(a) * 0.1, 0.04, kopf, P);
};

FINDS.push(
  {
    k: 'Wegkapelle',
    b: ['gras', 'bluete', 'herbst', 'heide'],
    w: 0.8,
    ok: C => C.open && (C.nearF || C.nearField),
    d: (g, x, y, r, P, C) => {
      /* Trittsteine zur Tür */
      for (let k = 0; k < 4; k++) fdE(g, x + (bauZ(r, k) - 0.5) * 0.2, y + 1.65 + k * 0.38, 0.17, 0.11, 0, k % 2 ? '#a49c8c' : '#b4ac9c', P);
      bauSchatten(g, x - 0.8, y - 1.2, 1.6, 2.6, P, C, r);
      if (!C.steh) {
      bauDach(g, x, y - 0.15, 1.6, 2.1, P, { c: ['#b4623e', '#8e4630', '#6a3222'], art: 'ziegel', moos: C.bio !== 'bluete', r });
        bauWand(g, x - 0.8, y + 0.9, 1.6, 0.5, P, { c: '#c8bfae', art: 'stein', tuer: 0.66, r });
        fdC(g, x + 0.06, y + 0.98, 0.06, '#3a4a6a', P);
        /* Glockenturm in der Mitte auf dem First: Vorderwand mit Schallöffnungen und Glocke, Zeltdach von oben
           (vier Flächen in Licht und Schatten), Knauf auf der Spitze – ohne Kreuz */
        const tx = x - 0.4,
          ty = y - 0.75,
          tw = 0.8;
        bauSchatten(g, tx, ty, tw, tw + 0.45, P);
        bauWand(g, tx, ty + tw, tw, 0.45, P, { c: '#b8b0a0', art: 'stein', r });
        [0.12, 0.48].forEach(u => {
          bauRect(g, tx + u, ty + tw + 0.1, 0.2, 0.3, '#1e1e24', P);
          for (let k = 0; k < 3; k++) bauRect(g, tx + u, ty + tw + 0.14 + k * 0.09, 0.2, 0.03, '#6a5a48', P);
        });
        fdC(g, tx + 0.22, ty + tw + 0.36, 0.05, '#c8a040', P);
        const sp = (a, b, c, col) => {
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(a[0] * P, a[1] * P);
          g.lineTo(b[0] * P, b[1] * P);
          g.lineTo(c[0] * P, c[1] * P);
          g.fill();
        };
        const m = [tx + tw / 2, ty + tw / 2],
          e = [[tx - 0.06, ty - 0.06], [tx + tw + 0.06, ty - 0.06], [tx + tw + 0.06, ty + tw + 0.06], [tx - 0.06, ty + tw + 0.06]];
        sp(e[0], e[1], m, '#b4623e');
        sp(e[3], e[0], m, '#a4583a');
        sp(e[1], e[2], m, '#7a3a28');
        sp(e[2], e[3], m, '#8e4630');
        /* Ziegelreihen parallel zu den Traufen */
        g.strokeStyle = 'rgba(60,24,14,.45)';
        g.lineWidth = 0.025 * P;
        for (let k = 1; k < 4; k++) {
          const q = k / 4,
            L = e.map(([a, b]) => [a + (m[0] - a) * q, b + (m[1] - b) * q]);
          g.beginPath();
          g.moveTo(L[0][0] * P, L[0][1] * P);
          L.slice(1).forEach(([a, b]) => g.lineTo(a * P, b * P));
          g.closePath();
          g.stroke();
        }
        /* Grate */
        e.forEach(([a, b]) => fdL(g, a, b, m[0], m[1], 0.035, 'rgba(255,230,200,.3)', P));
        fdC(g, m[0], m[1], 0.08, '#c8a040', P);
        fdC(g, m[0] - 0.025, m[1] - 0.025, 0.035, '#f0d890', P);
      }
      /* Bank, Blumen, Busch, Laterne */
      bauRect(g, x + 0.95, y + 0.9, 0.7, 0.14, '#7a5a3a', P);
      bauRect(g, x + 0.95, y + 0.9, 0.7, 0.04, '#9a7a54', P);
      bauBlumen(g, x - 1.2, y + 1.2, r, P);
      bauBusch(g, x - 1.25, y - 0.5, 0.3, P);
      fdC(g, x + 0.55, y + 1.5, 0.08, '#2a2a2a', P);
      fdC(g, x + 0.55, y + 1.5, 0.04, '#ffd878', P);
    }
  },
  {
    k: 'Bauernkate mit Garten',
    b: ['gras', 'bluete', 'herbst'],
    w: 1,
    ok: C => C.open && C.nearField,
    d: (g, x, y, r, P, C) => {
      /* Garten: Beete mit einzelnen Pflanzen, Zaun aus Pfosten und Latten */
      const gx = x + 0.1,
        gy = y - 1.3;
      bauGrund(g, { x: gx, y: gy, w: 2.3, h: 2.6 }, P, C, r + 1);
      bauRect(g, gx, gy, 2.3, 2.6, '#6a5434', P);
      for (let k = 0; k < 5; k++) {
        const by = gy + 0.15 + k * 0.5,
          art = (k + ((r * 5) | 0)) % 4;
        bauRect(g, gx + 0.15, by, 2, 0.32, '#5a4428', P);
        for (let q = 0; q < 9; q++) {
          const px = gx + 0.27 + q * 0.22,
            py = by + 0.16;
          if (art === 0) fdC(g, px, py, 0.09, '#5a9a3a', P);
          else if (art === 1) fdL(g, px, py + 0.08, px, py - 0.1, 0.05, '#7aaa44', P);
          else if (art === 2) {
            fdC(g, px, py, 0.07, '#3a7a2a', P);
            fdC(g, px + 0.03, py - 0.03, 0.035, '#d84a3a', P);
          } else fdC(g, px, py, 0.06, '#c88a3a', P);
        }
      }
      for (let q = 0; q <= 2.3; q += 0.29) {
        fdC(g, gx + q, gy, 0.05, '#5a4028', P);
        fdC(g, gx + q, gy + 2.6, 0.05, '#5a4028', P);
      }
      for (let q = 0; q <= 2.6; q += 0.29) fdC(g, gx + 2.3, gy + q, 0.05, '#5a4028', P);
      [gy, gy + 2.6].forEach(v => bauRect(g, gx, v - 0.02, 2.3, 0.04, '#8a6a44', P));
      bauRect(g, gx + 2.28, gy, 0.04, 2.6, '#8a6a44', P);
      /* Kate mit Strohdach, Fachwerkwand, Schornstein */
      bauSchatten(g, x - 2.15, y - 1.1, 1.9, 2.1, P, C, r);
      if (!C.steh) {
      bauDach(g, x - 1.2, y - 0.25, 1.9, 1.7, P, { c: ['#cdae66', '#a88a4a', '#806a34'], art: 'stroh', r });
        bauWand(g, x - 2.15, y + 0.6, 1.9, 0.45, P, { c: '#e8e0cc', art: 'fachwerk', tuer: 0.8, fenster: [0.25, 1.4], r });
        bauSchlot(g, x - 1.75, y - 0.85, P);
      }
      /* Hühner, Regentonne, Schubkarre */
      [[x - 0.6, y + 1.5], [x - 0.3, y + 1.75], [x - 1, y + 1.8]].forEach(([a, b], k) => bauVogel(g, a, b, k * 2, '#f4efe4', '#d83a2a', P));
      fdC(g, x - 2.35, y + 0.95, 0.17, '#5a4028', P);
      fdC(g, x - 2.35, y + 0.95, 0.12, '#2a3a44', P);
      fdL(g, x - 1.7, y + 1.5, x - 1.2, y + 1.3, 0.12, '#7a5a3a', P);
      fdC(g, x - 1.72, y + 1.52, 0.08, '#3a2a1a', P);
    }
  },
  {
    k: 'Ziehbrunnen',
    b: ['gras', 'bluete', 'herbst', 'steppe', 'wueste', 'heide'],
    w: 0.8,
    ok: C => C.open && (C.nearV || C.nearField || C.sand),
    d: (g, x, y, r, P, C) => {
      const st = C.sand ? ['#b89a6a', '#d4b888', '#8a7048'] : ['#8c8476', '#aca494', '#5e584e'];
      bauGrund(g, { x, y, rad: 1.15 }, P, C, r);
      /* gepflasterter Platz */
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * 6.283;
        fdE(g, x + Math.cos(a) * 1.05, y + Math.sin(a) * 0.95, 0.17, 0.12, a, k % 2 ? st[0] : st[1], P);
      }
      bauSchattenRund(g, x, y, 0.72, P);
      if (!C.steh) {
      /* Brunnenrand aus Steinen, Wasser mit Spiegelung */
        fdC(g, x, y, 0.72, st[2], P);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * 6.283;
          fdE(g, x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.6, 0.16, 0.11, a + 1.57, k % 3 ? st[0] : st[1], P);
        }
        fdC(g, x, y, 0.42, '#14202a', P);
        fdC(g, x - 0.05, y + 0.05, 0.3, '#22404e', P);
        fdE(g, x - 0.12, y - 0.08, 0.12, 0.05, -0.5, 'rgba(200,230,250,.45)', P);
        /* Ziehgerüst: Pfosten, Walze mit Seil, Kurbel, Eimer */
        fdC(g, x - 0.75, y, 0.09, '#4a3420', P);
        fdC(g, x + 0.75, y, 0.09, '#4a3420', P);
        fdL(g, x - 0.75, y, x + 0.75, y, 0.12, '#7a5a3a', P);
        fdL(g, x - 0.2, y - 0.04, x + 0.2, y - 0.04, 0.14, '#b89a6a', P);
        fdL(g, x + 0.75, y, x + 0.98, y + 0.22, 0.06, '#5a4028', P);
        fdL(g, x + 0.98, y + 0.22, x + 1.1, y + 0.15, 0.06, '#5a4028', P);
        fdC(g, x + 0.05, y + 0.18, 0.13, '#6a4a2a', P);
        fdC(g, x + 0.05, y + 0.18, 0.08, '#2a3a44', P);
      }
      /* Tränke und zweiter Eimer */
      bauRect(g, x - 1.7, y + 0.6, 0.9, 0.35, '#6a4a2a', P);
      bauRect(g, x - 1.63, y + 0.66, 0.76, 0.23, '#3a5a6a', P);
      bauRect(g, x - 1.6, y + 0.68, 0.3, 0.05, 'rgba(220,240,255,.5)', P);
      fdC(g, x + 1.2, y + 0.8, 0.14, '#7a5a3a', P);
      fdC(g, x + 1.2, y + 0.8, 0.09, '#3a4a54', P);
    }
  },
  {
    k: 'Turmruine',
    b: ['gras', 'herbst', 'heide', 'winter', 'steppe', 'totes', 'asche', 'sumpf'],
    w: 0.6,
    ok: C => C.open && C.h > 0.25,
    d: (g, x, y, r, P, C) => {
      const st = C.bio === 'asche' ? ['#4a4440', '#5e5650', '#363230'] : C.bio === 'totes' ? ['#6a6862', '#7e7c74', '#4a4844'] : ['#8c8476', '#a49c8c', '#6a6458'],
        a0 = r * 6,
        bruch = 1.4;
      bauSchattenRund(g, x, y, 1.3, P, C, r);
      /* Boden innen: Steinplatten, Gras dringt durch */
      fdC(g, x, y, 1, C.snow ? '#e8eef2' : '#5e5a48', P);
      for (let k = 0; k < 9; k++) bauRect(g, x - 0.72 + (k % 3) * 0.49, y - 0.72 + ((k / 3) | 0) * 0.49, 0.45, 0.45, bauZ(r, k) < 0.6 ? st[1] : 'rgba(80,110,50,.7)', P);
      if (!C.steh) {
      /* Mauerring aus einzelnen Quadern, an einer Stelle eingestürzt */
        for (let k = 0; k < 30; k++) {
          if ((k / 30) * 6.283 > 6.283 - bruch) continue;
          const a = a0 + (k / 30) * 6.283,
            hoch = bauZ(r, k + 30) < 0.35;
          g.save();
          g.translate((x + Math.cos(a) * 1.15) * P, (y + Math.sin(a) * 1.15) * P);
          g.rotate(a + 1.57);
          g.fillStyle = 'rgba(0,0,0,.35)';
          g.fillRect(-0.14 * P, -0.2 * P, 0.3 * P, 0.42 * P);
          g.fillStyle = hoch ? st[1] : st[0];
          g.fillRect(-0.12 * P, -0.2 * P, 0.24 * P, 0.38 * P);
          g.fillStyle = 'rgba(255,255,255,.14)';
          g.fillRect(-0.12 * P, -0.2 * P, 0.24 * P, 0.06 * P);
          g.restore();
        }
        /* Efeu (im Winter Schnee) an der Mauer */
        for (let k = 0; k < 6; k++) {
          const a = a0 + bauZ(r, k + 60) * (6.283 - bruch);
          fdC(g, x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, 0.13, C.snow ? 'rgba(240,246,250,.9)' : '#4a7a34', P);
        }
      }
      /* Geröll: große Quader vor der Lücke, kleinere Brocken ringsum (auch innen), dazu Kies und Staub */
      const brocken = (bx, by, sz, rot, k) => {
        g.save();
        g.translate(bx * P, by * P);
        g.rotate(rot);
        g.fillStyle = 'rgba(25,18,10,.38)';
        g.fillRect((-sz + 0.05) * P, (-sz * 0.7 + 0.07) * P, sz * 2 * P, sz * 1.4 * P);
        g.fillStyle = k % 3 ? st[0] : st[1];
        g.fillRect(-sz * P, -sz * 0.7 * P, sz * 2 * P, sz * 1.4 * P);
        g.fillStyle = 'rgba(255,255,255,.16)';
        g.fillRect(-sz * P, -sz * 0.7 * P, sz * 2 * P, sz * 0.3 * P);
        g.fillStyle = 'rgba(0,0,0,.22)';
        g.fillRect(-sz * P, sz * 0.4 * P, sz * 2 * P, sz * 0.3 * P);
        g.restore();
      };
      for (let k = 0; k < 40; k++) {
        const a = a0 - bruch * (0.05 + bauZ(r, k + 80) * 0.9),
          d = 1 + Math.pow(bauZ(r, k + 90), 0.7) * 1.9;
        brocken(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.08 + bauZ(r, k + 99) * (0.24 - d * 0.04), bauZ(r, k + 95) * 3, k);
      }
      for (let k = 0; k < 16; k++) {
        const a = bauZ(r, k + 120) * 6.283,
          d = 0.4 + bauZ(r, k + 130) * 1.9;
        brocken(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.06 + bauZ(r, k + 140) * 0.1, bauZ(r, k + 150) * 3, k + 1);
      }
      g.globalAlpha = 0.45;
      for (let k = 0; k < 6; k++) {
        const a = a0 - bruch * (0.2 + bauZ(r, k + 160) * 0.6),
          d = 1.4 + bauZ(r, k + 170) * 1;
        fdE(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.35, 0.22, a, st[2], P);
      }
      g.globalAlpha = 1;
      for (let k = 0; k < 45; k++) {
        const a = a0 - bruch * bauZ(r, k + 180) * 1.1,
          d = 0.9 + bauZ(r, k + 190) * 2.2;
        fdC(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.025 + bauZ(r, k + 200) * 0.03, k % 2 ? st[1] : st[2], P);
      }
      const ab = a0 - bruch * 0.5;
      fdL(g, x + Math.cos(ab) * 0.4, y + Math.sin(ab) * 0.4, x + Math.cos(ab) * 2, y + Math.sin(ab) * 2 + 0.3, 0.14, '#4a3828', P);
    }
  },
  {
    k: 'Köhlermeiler',
    b: ['herbst', 'gras', 'heide', 'winter'],
    w: 0.7,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P, C) => {
      /* Meiler: Kuppel aus Erde und Grassoden, Rauchlöcher mit Glut */
      bauSchattenRund(g, x, y, 1.15, P, C, r);
      if (!C.steh) {
      fdC(g, x, y, 1.15, '#3a322c', P);
        fdC(g, x - 0.15, y - 0.15, 0.85, '#4a4038', P);
        fdC(g, x - 0.3, y - 0.3, 0.45, '#5a5044', P);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * 6.283 + r,
            d = 0.5 + bauZ(r, k) * 0.5;
          bauRect(g, x + Math.cos(a) * d - 0.12, y + Math.sin(a) * d - 0.08, 0.24, 0.16, bauZ(r, k + 5) < 0.5 ? '#4a5a2e' : '#3e4a28', P);
        }
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * 6.283 + r * 3;
          fdC(g, x + Math.cos(a) * 0.65, y + Math.sin(a) * 0.65, 0.07, '#d8602a', P);
          fdC(g, x + Math.cos(a) * 0.65, y + Math.sin(a) * 0.65, 0.035, '#ffd060', P);
        }
        fdC(g, x, y, 0.14, '#1a1410', P);
        fdC(g, x, y, 0.07, '#ff9040', P);
        /* Leiter am Meiler */
        fdL(g, x + 0.3, y + 0.2, x + 1.3, y + 0.75, 0.05, '#8a6a44', P);
        fdL(g, x + 0.4, y + 0.38, x + 1.2, y + 0.92, 0.05, '#8a6a44', P);
        for (let k = 1; k < 5; k++) fdL(g, x + 0.3 + k * 0.2, y + 0.2 + k * 0.11, x + 0.4 + k * 0.2, y + 0.38 + k * 0.11, 0.04, '#6a4a2a', P);
      }
      /* Holzstapel mit Stirnseiten */
      bauHolzstoss(g, x + 1.3, y - 1.2, 1, 0.85, P, { r, schnee: C.snow });
      /* Rindenhütte des Köhlers */
      bauSchatten(g, x - 2.3, y + 0.35, 1.1, 1.1, P, C, r);
      if (!C.steh) {
      bauDach(g, x - 1.75, y + 0.8, 1.1, 0.9, P, { c: ['#6a5a3a', '#54462c', '#3a3020'], art: 'schindel', schnee: C.snow, r });
        bauWand(g, x - 2.3, y + 1.25, 1.1, 0.3, P, { c: '#5a4430', art: 'holz', tuer: 0.4, r });
      }
      /* Axt im Hackklotz */
      fdC(g, x - 1.7, y - 0.5, 0.16, '#7a5a3a', P);
      fdC(g, x - 1.7, y - 0.5, 0.1, '#b08a5a', P);
      fdL(g, x - 1.7, y - 0.5, x - 1.4, y - 0.75, 0.05, '#6a4a2a', P);
      fdL(g, x - 1.75, y - 0.55, x - 1.62, y - 0.42, 0.08, '#9aa0a8', P);
    }
  },
  {
    k: 'Jurte',
    b: ['steppe'],
    w: 1.4,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      /* Teppich vor dem Eingang */
      bauRect(g, x - 0.45, y + 1.15, 0.9, 0.7, '#8a2a2a', P);
      bauRect(g, x - 0.38, y + 1.22, 0.76, 0.56, '#c8a040', P);
      bauRect(g, x - 0.3, y + 1.3, 0.6, 0.4, '#6a2020', P);
      for (let k = 0; k < 3; k++) bauRect(g, x - 0.22 + k * 0.17, y + 1.42, 0.1, 0.16, '#e8d8a8', P);
      /* Filzkuppel mit Schmuckband und Seilen */
      bauSchattenRund(g, x, y, 1.2, P, C, r);
      if (!C.steh) {
      fdC(g, x, y, 1.2, '#cfc2a4', P);
        fdC(g, x - 0.12, y - 0.12, 0.95, '#e2d8bc', P);
        g.strokeStyle = '#2c4a7a';
        g.lineWidth = 0.12 * P;
        g.beginPath();
        g.arc(x * P, y * P, 0.98 * P, 0, 7);
        g.stroke();
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * 6.283;
          fdC(g, x + Math.cos(a) * 0.98, y + Math.sin(a) * 0.98, 0.035, k % 2 ? '#d9a63c' : '#9a2c34', P);
        }
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * 6.283;
          fdL(g, x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, 0.03, 'rgba(90,60,30,.55)', P);
        }
        /* Dachkranz mit Speichen, bemalte Tür nach Süden */
        fdC(g, x, y, 0.3, '#8a5a2a', P);
        fdC(g, x, y, 0.22, '#2a1e14', P);
        fdL(g, x - 0.22, y, x + 0.22, y, 0.04, '#c88a4a', P);
        fdL(g, x, y - 0.22, x, y + 0.22, 0.04, '#c88a4a', P);
        bauRect(g, x - 0.2, y + 0.95, 0.4, 0.25, '#c84a2a', P);
        bauRect(g, x - 0.14, y + 0.99, 0.28, 0.17, '#e8b040', P);
      }
      /* Feuerstelle mit Kessel */
      fdC(g, x + 1.55, y + 0.9, 0.28, '#5a5048', P);
      fdC(g, x + 1.55, y + 0.9, 0.18, '#d8602a', P);
      fdC(g, x + 1.55, y + 0.9, 0.13, '#2a2624', P);
      fdC(g, x + 1.52, y + 0.87, 0.06, '#8a8a7a', P);
      /* Pfosten mit gesatteltem Pferd */
      fdC(g, x + 1.5, y - 0.8, 0.07, '#5a4028', P);
      fdL(g, x + 1.5, y - 0.8, x + 1.85, y - 0.55, 0.025, '#3a2a1a', P);
      g.save();
      g.translate((x + 2.15) * P, (y - 0.3) * P);
      g.rotate(1.25);
      g.fillStyle = 'rgba(25,18,10,.3)';
      g.beginPath();
      g.ellipse(0.2 * P, -0.25 * P, 0.7 * P, 0.28 * P, 0, 0, 7);
      g.fill();
      [[0.35, -0.24], [0.35, 0.2], [-0.35, -0.24], [-0.35, 0.2]].forEach(([u, v]) => {
        g.fillStyle = '#3a2418';
        g.fillRect((u - 0.04) * P, v * P, 0.08 * P, 0.08 * P);
      });
      g.fillStyle = '#8a5a32';
      g.beginPath();
      g.ellipse(0, 0, 0.55 * P, 0.2 * P, 0, 0, 7);
      g.fill();
      g.fillStyle = '#9a2c34';
      g.fillRect(-0.15 * P, -0.22 * P, 0.3 * P, 0.44 * P);
      g.fillStyle = '#d9a63c';
      g.fillRect(-0.15 * P, -0.04 * P, 0.3 * P, 0.08 * P);
      g.fillStyle = '#7a4a28';
      g.beginPath();
      g.ellipse(0.62 * P, 0, 0.18 * P, 0.11 * P, 0, 0, 7);
      g.fill();
      g.strokeStyle = '#2a1a10';
      g.lineWidth = 0.06 * P;
      g.beginPath();
      g.moveTo(0.3 * P, 0);
      g.lineTo(0.55 * P, 0);
      g.moveTo(-0.55 * P, 0);
      g.lineTo(-0.8 * P, 0.05 * P);
      g.stroke();
      g.restore();
    }
  },
  {
    k: 'Verschneite Blockhütte',
    b: ['winter'],
    w: 1.2,
    ok: C => C.open && (C.nearF || C.nearV),
    d: (g, x, y, r, P, C) => {
      bauSchatten(g, x - 1.05, y - 1, 2.1, 2.1, P, C, r);
      if (!C.steh) {
      bauDach(g, x, y - 0.25, 2.1, 1.6, P, { c: ['#6a4a2e', '#5a3e26', '#3a2818'], art: 'schindel', schnee: true, r });
        bauWand(g, x - 1.05, y + 0.55, 2.1, 0.5, P, { c: '#7a5434', art: 'holz', tuer: 1.25, fenster: [0.35], laden: '#8a2a2a', r });
        /* Eiszapfen an der Traufe */
        for (let k = 0; k < 9; k++) fdL(g, x - 0.95 + k * 0.23, y + 0.55, x - 0.95 + k * 0.23, y + 0.62 + bauZ(r, k + 500) * 0.14, 0.035, 'rgba(210,235,250,.95)', P);
        bauSchlot(g, x + 0.45, y - 0.75, P, true);
      }
      /* Holzstoß mit Schneehaube */
      bauHolzstoss(g, x - 2.05, y - 0.65, 0.75, 1.15, P, { r, schnee: true });
      /* Schlitten, Spuren, Laterne */
      fdL(g, x + 1.3, y + 1.4, x + 2.2, y + 1.4, 0.05, '#5a4028', P);
      fdL(g, x + 1.3, y + 1.75, x + 2.2, y + 1.75, 0.05, '#5a4028', P);
      bauSchatten(g, x + 1.4, y + 1.35, 0.7, 0.45, P);
      bauRect(g, x + 1.4, y + 1.35, 0.7, 0.45, '#8a5a32', P);
      for (let k = 0; k < 3; k++) bauRect(g, x + 1.45 + k * 0.23, y + 1.37, 0.18, 0.41, '#9a6a3e', P);
      fdL(g, x + 2.2, y + 1.4, x + 2.35, y + 1.28, 0.05, '#5a4028', P);
      for (let k = 0; k < 6; k++) fdE(g, x + 0.35 + (k % 2) * 0.18, y + 1.25 + k * 0.32, 0.07, 0.1, 0, 'rgba(120,140,160,.45)', P);
      fdC(g, x - 0.6, y + 1.2, 0.08, '#2a2a2a', P);
      fdC(g, x - 0.6, y + 1.2, 0.045, '#ffcc66', P);
    }
  },
  {
    k: 'Lehmhaus',
    b: ['wueste'],
    w: 1.2,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      /* Flachdach mit Brüstung, Flecken, Matte mit Datteln */
      bauSchatten(g, x - 1.1, y - 1, 2.2, 2.1, P, C, r);
      if (!C.steh) {
      bauRect(g, x - 1.1, y - 1, 2.2, 1.6, '#c89a64', P);
        bauRect(g, x - 0.95, y - 0.85, 1.9, 1.3, '#d8ae78', P);
        bauRect(g, x - 1.1, y - 1, 2.2, 0.1, '#e8c890', P);
        bauRect(g, x - 1.1, y - 1, 0.1, 1.6, '#e0bc84', P);
        for (let k = 0; k < 5; k++) fdC(g, x - 0.85 + bauZ(r, k) * 1.7, y - 0.7 + bauZ(r, k + 9) * 1.1, 0.1, 'rgba(140,110,70,.35)', P);
        bauRect(g, x - 0.75, y - 0.65, 0.8, 0.55, '#a87a3a', P);
        for (let k = 0; k < 10; k++) fdC(g, x - 0.65 + (k % 5) * 0.15, y - 0.52 + ((k / 5) | 0) * 0.25, 0.05, '#6a2a1a', P);
        /* Sonnensegel gestreift */
        bauRect(g, x + 0.15, y - 0.7, 0.7, 0.9, '#e8e0cc', P);
        for (let k = 0; k < 4; k++) bauRect(g, x + 0.15 + k * 0.18, y - 0.7, 0.09, 0.9, '#b03430', P);
        /* Vorderwand mit vorstehenden Balken, Tür, Fensterchen, Außentreppe */
        bauWand(g, x - 1.1, y + 0.6, 2.2, 0.5, P, { c: '#b88a54', tuer: 0.95, r });
        for (let k = 0; k < 6; k++) bauRect(g, x - 0.95 + k * 0.38, y + 0.58, 0.08, 0.12, '#6a4a2a', P);
        bauRect(g, x - 0.85, y + 0.75, 0.18, 0.15, '#2a2420', P);
        for (let k = 0; k < 3; k++) bauRect(g, x + 1.1, y - 0.2 + k * 0.25, 0.45 - k * 0.12, 0.2, k % 2 ? '#a07a48' : '#b08854', P);
      }
      /* Krüge, Palme */
      fdC(g, x - 1.4, y + 0.95, 0.2, '#a85a34', P);
      fdC(g, x - 1.44, y + 0.9, 0.08, '#4a2414', P);
      fdC(g, x - 1.5, y + 1.38, 0.16, '#b86a3c', P);
      fdC(g, x - 1.53, y + 1.34, 0.06, '#4a2414', P);
      fdC(g, x + 1.65, y + 1.25, 0.16, 'rgba(30,20,12,.3)', P);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * 6.283 + r;
        fdL(g, x + 1.6, y + 1.15, x + 1.6 + Math.cos(a) * 0.8, y + 1.15 + Math.sin(a) * 0.65, 0.14, k % 2 ? '#4a7a2a' : '#5a8a34', P);
        fdL(g, x + 1.6, y + 1.15, x + 1.6 + Math.cos(a) * 0.75, y + 1.15 + Math.sin(a) * 0.6, 0.03, '#2e5a1e', P);
      }
      fdC(g, x + 1.6, y + 1.15, 0.12, '#7a5a2a', P);
    }
  },
  {
    k: 'Pfahlhaus',
    b: ['sumpf', 'dschungel'],
    w: 1.4,
    ok: C => C.shore || (C.water && C.d < 0.8),
    d: (g, x, y, r, P, C) => {
      /* Fischerhütte auf Pfählen: Wasserringe, Schilf und Seerosen ringsum */
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + r * 3,
          d = 1.9 + bauZ(r, k + 900) * 0.9,
          sx = x + Math.cos(a) * d,
          sy = y + Math.sin(a) * d * 0.9;
        if (k % 2) {
          fdC(g, sx, sy, 0.16, '#3e6a34', P);
          g.fillStyle = 'rgba(30,50,30,.9)';
          g.beginPath();
          g.moveTo(sx * P, sy * P);
          g.arc(sx * P, sy * P, 0.16 * P, a, a + 0.5);
          g.fill();
          if (k === 3) fdC(g, sx + 0.05, sy - 0.05, 0.05, '#f0e8f0', P);
        } else
          for (let q = 0; q < 5; q++) {
            const hx = sx + (q - 2) * 0.07;
            fdL(g, hx, sy + 0.12, hx + (q - 2) * 0.04, sy - 0.3, 0.03, '#5a7a3a', P);
            if (q % 2) fdE(g, hx + (q - 2) * 0.04, sy - 0.3, 0.03, 0.07, 0, '#6a4424', P);
          }
      }
      /* Steg aus Bohlen zum Ufer, Pfosten mit Seil, Fischer mit Angel am Ende */
      g.save();
      g.translate(x * P, y * P);
      g.rotate(r * 6);
      g.fillStyle = 'rgba(10,20,20,.35)';
      g.fillRect(1.1 * P, 0.05 * P, 1.9 * P, 0.5 * P);
      for (let k = 0; k < 10; k++) {
        g.fillStyle = k % 2 ? '#6a5034' : '#7a5e3e';
        g.fillRect((0.9 + k * 0.2) * P, -0.25 * P, 0.17 * P, 0.5 * P);
        g.fillStyle = 'rgba(255,230,190,.18)';
        g.fillRect((0.9 + k * 0.2) * P, -0.25 * P, 0.17 * P, 0.04 * P);
        g.fillStyle = 'rgba(30,20,10,.5)';
        g.fillRect((0.93 + k * 0.2) * P, -0.2 * P, 0.025 * P, 0.025 * P);
        g.fillRect((0.93 + k * 0.2) * P, 0.17 * P, 0.025 * P, 0.025 * P);
      }
      g.fillStyle = '#3a2a1a';
      [1.1, 1.9, 2.7].forEach(u => [-0.32, 0.25].forEach(v => g.fillRect(u * P, v * P, 0.08 * P, 0.08 * P)));
      g.strokeStyle = 'rgba(200,180,130,.8)';
      g.lineWidth = 0.025 * P;
      g.beginPath();
      g.moveTo(1.14 * P, -0.28 * P);
      g.quadraticCurveTo(1.5 * P, -0.24 * P, 1.94 * P, -0.28 * P);
      g.quadraticCurveTo(2.3 * P, -0.24 * P, 2.74 * P, -0.28 * P);
      g.stroke();
      g.restore();
      const ca = Math.cos(r * 6),
        sa = Math.sin(r * 6),
        at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca],
        [fx, fy] = at(2.55, 0.05),
        [ax, ay] = at(3.25, 0.25),
        [kx, ky] = at(2.3, -0.1);
      /* Fischer: Strohhut, Schultern, Angelrute, Schnur mit Pose und Ringen im Wasser */
      fdE(g, fx + 0.06, fy + 0.08, 0.2, 0.14, 0, 'rgba(10,20,20,.35)', P);
      fdE(g, fx, fy, 0.17, 0.12, r * 6, '#4a5a7a', P);
      fdC(g, fx, fy, 0.13, '#d8c078', P);
      fdC(g, fx - 0.02, fy - 0.02, 0.07, '#e8d498', P);
      fdL(g, fx, fy, ax, ay, 0.025, '#7a5a34', P);
      g.strokeStyle = 'rgba(230,230,220,.6)';
      g.lineWidth = 0.012 * P;
      g.beginPath();
      g.moveTo(ax * P, ay * P);
      g.lineTo((ax + 0.1) * P, (ay + 0.35) * P);
      g.stroke();
      fdC(g, ax + 0.1, ay + 0.35, 0.035, '#d83a2a', P);
      g.strokeStyle = 'rgba(210,235,240,.45)';
      g.lineWidth = 0.02 * P;
      [0.1, 0.18].forEach(rr => {
        g.beginPath();
        g.ellipse((ax + 0.1) * P, (ay + 0.35) * P, rr * P, rr * 0.6 * P, 0, 0, 7);
        g.stroke();
      });
      /* Korb mit Fang neben dem Fischer */
      fdC(g, kx, ky, 0.13, '#8a6a3a', P);
      fdC(g, kx, ky, 0.09, '#5a4224', P);
      fdE(g, kx - 0.02, ky, 0.06, 0.025, 0.5, '#b8c4cc', P);
      fdE(g, kx + 0.03, ky + 0.03, 0.05, 0.02, -0.3, '#a8b4bc', P);
      /* Pfähle mit Seilwicklung und Wasserringen; Schatten der Plattform aufs Wasser */
      g.fillStyle = 'rgba(10,20,20,.4)';
      g.fillRect((x - 0.95 + 0.35) * P, (y - 0.75 + 0.45) * P, 1.9 * P, 1.85 * P);
      for (const [a, b] of [[-0.85, -0.65], [0.85, -0.65], [-0.85, 1.05], [0.85, 1.05], [0, 1.05]]) {
        g.strokeStyle = 'rgba(210,235,240,.35)';
        g.lineWidth = 0.025 * P;
        g.beginPath();
        g.ellipse((x + a) * P, (y + b + 0.05) * P, 0.2 * P, 0.08 * P, 0, 0, 7);
        g.stroke();
      }
      /* Plattform aus Brettern mit Vorderkante, darunter die Pfähle (Vorderansicht) */
      for (let k = 0; k < 10; k++) bauRect(g, x - 0.95 + k * 0.19, y - 0.75, 0.18, 1.6, k % 2 ? '#6a5034' : '#5e4630', P);
      bauRect(g, x - 0.95, y - 0.75, 1.9, 0.04, 'rgba(255,230,190,.2)', P);
      bauRect(g, x - 0.95, y + 0.85, 1.9, 0.12, '#4a3624', P);
      [-0.85, 0, 0.85].forEach(a => {
        bauRect(g, x + a - 0.05, y + 0.97, 0.1, 0.12, '#2e2014', P);
        bauRect(g, x + a - 0.06, y + 1, 0.12, 0.03, '#b8a070', P);
      });
      /* Hütte: Schilfdach in Lagen, Wand aus geflochtenem Schilf mit Tür-Vorhang und Fensterluke */
      bauSchatten(g, x - 0.7, y - 0.6, 1.4, 1.25, P);
      if (!C.steh) {
      bauDach(g, x, y - 0.2, 1.4, 1, P, { c: ['#a8985a', '#8a7a44', '#6a5a30'], art: 'stroh', r });
        fdC(g, x - 0.35, y - 0.2, 0.06, '#2a2218', P);
        bauRect(g, x - 0.7, y + 0.3, 1.4, 0.35, '#8a7a4a', P);
        for (let k = 0; k < 14; k++) bauRect(g, x - 0.7 + k * 0.1, y + 0.3, 0.03, 0.35, 'rgba(60,46,20,.4)', P);
        bauRect(g, x - 0.7, y + 0.42, 1.4, 0.025, 'rgba(60,46,20,.5)', P);
        bauRect(g, x - 0.7, y + 0.3, 1.4, 0.05, 'rgba(0,0,0,.35)', P);
        bauRect(g, x - 0.12, y + 0.38, 0.26, 0.27, '#9a3a2a', P);
        bauRect(g, x - 0.12, y + 0.38, 0.08, 0.27, '#b84a34', P);
        bauRect(g, x + 0.32, y + 0.4, 0.18, 0.12, '#1e1a14', P);
      }
      /* Trockengestell mit Fischen, Laterne, Reusen und Schilfbündel auf der Veranda */
      fdL(g, x + 0.75, y - 0.7, x + 0.75, y + 0.2, 0.05, '#5a4028', P);
      for (let k = 0; k < 5; k++) {
        const hy = y - 0.6 + k * 0.18;
        fdE(g, x + 0.83, hy, 0.09, 0.035, 0, k % 2 ? '#a8b4bc' : '#c0ccd4', P);
        fdC(g, x + 0.9, hy, 0.025, '#7a8a94', P);
      }
      fdC(g, x - 0.8, y + 0.72, 0.06, '#2a2a2a', P);
      fdC(g, x - 0.8, y + 0.72, 0.035, '#ffcc66', P);
      [[-0.82, -0.6], [-0.82, -0.32]].forEach(([u, v]) => {
        fdE(g, x + u, y + v, 0.11, 0.09, 0, '#7a6a3a', P);
        fdE(g, x + u + 0.04, y + v, 0.05, 0.05, 0, '#3a2e18', P);
      });
      fdL(g, x + 0.55, y + 0.72, x + 0.8, y + 0.5, 0.1, '#9a8a4a', P);
      fdL(g, x + 0.45, y + 0.75, x + 0.68, y + 0.48, 0.1, '#aa9a5a', P);
      /* Netz auf Stangen zum Trocknen, mit Schwimmern */
      fdL(g, x - 1.95, y - 1, x - 1.05, y - 1, 0.06, '#5a4028', P);
      fdC(g, x - 1.95, y - 1, 0.06, '#3a2a1a', P);
      fdC(g, x - 1.05, y - 1, 0.06, '#3a2a1a', P);
      g.strokeStyle = 'rgba(200,190,160,.8)';
      g.lineWidth = 0.022 * P;
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        g.moveTo((x - 1.9 + k * 0.15) * P, (y - 1) * P);
        g.lineTo((x - 1.8 + k * 0.15) * P, (y - 0.25) * P);
        g.stroke();
        g.beginPath();
        g.moveTo((x - 1.92) * P, (y - 0.92 + k * 0.13) * P);
        g.lineTo((x - 1.08) * P, (y - 0.92 + k * 0.13) * P);
        g.stroke();
      }
      [0, 1, 2, 3].forEach(k => fdC(g, x - 1.85 + k * 0.24, y - 0.24, 0.045, '#d8b040', P));
      /* Einbaum mit Paddel und Fisch, am Pfahl festgebunden */
      fdE(g, x + 1.25, y + 1.6, 0.8, 0.22, 0.4, 'rgba(10,20,20,.35)', P);
      fdE(g, x + 1.15, y + 1.5, 0.75, 0.2, 0.4, '#4a3a24', P);
      fdE(g, x + 1.15, y + 1.5, 0.6, 0.12, 0.4, '#2a2014', P);
      fdE(g, x + 1.05, y + 1.45, 0.08, 0.03, 0.4, '#b8c4cc', P);
      fdL(g, x + 0.8, y + 1.25, x + 1.6, y + 1.7, 0.04, '#8a6a44', P);
      fdE(g, x + 1.62, y + 1.71, 0.09, 0.05, 0.4, '#8a6a44', P);
      g.strokeStyle = 'rgba(200,180,130,.8)';
      g.lineWidth = 0.02 * P;
      g.beginPath();
      g.moveTo((x + 0.55) * P, (y + 1.25) * P);
      g.quadraticCurveTo((x + 0.75) * P, (y + 1.1) * P, (x + 0.85) * P, (y + 1.05) * P);
      g.stroke();
    }
  },
  {
    k: 'Gruft',
    b: ['totes', 'heide', 'sumpf'],
    w: 0.9,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      /* Grabsteine ringsum: gerundet oder Kreuz, Moos */
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + r * 2,
          gx = x + Math.cos(a) * 2.1,
          gy = y + 0.2 + Math.sin(a) * 1.8;
        if (gy > y + 0.8 && Math.abs(gx - x) < 0.7) continue;
        fdE(g, gx + 0.06, gy + 0.16, 0.18, 0.08, 0, 'rgba(25,18,10,.3)', P);
        if (k % 3 === 0) {
          fdL(g, gx, gy + 0.2, gx, gy - 0.25, 0.08, '#8a8a8e', P);
          fdL(g, gx - 0.13, gy - 0.1, gx + 0.13, gy - 0.1, 0.07, '#8a8a8e', P);
        } else {
          bauRect(g, gx - 0.15, gy - 0.12, 0.3, 0.26, '#8e8e92', P);
          fdC(g, gx, gy - 0.12, 0.15, '#9a9a9e', P);
          bauRect(g, gx - 0.08, gy - 0.07, 0.16, 0.03, '#5a5a5e', P);
        }
        if (bauZ(r, k) < 0.4) fdC(g, gx - 0.1, gy + 0.08, 0.06, 'rgba(80,110,50,.7)', P);
      }
      /* Mausoleum: Plattendach, Front mit Säulen, Gittertür, Schädel */
      bauSchatten(g, x - 0.85, y - 1.1, 1.7, 2.3, P, C, r);
      if (!C.steh) {
      bauDach(g, x, y - 0.2, 1.7, 1.8, P, { c: ['#7a7a80', '#606066', '#46464c'], art: 'schindel', moos: true, r });
        bauWand(g, x - 0.85, y + 0.7, 1.7, 0.5, P, { c: '#9a9aa0', art: 'stein', r });
        [0.08, 0.3, 1.3, 1.52].forEach(u => {
          bauRect(g, x - 0.85 + u, y + 0.68, 0.1, 0.52, '#c0c0c4', P);
          bauRect(g, x - 0.85 + u + 0.07, y + 0.68, 0.03, 0.52, '#7a7a80', P);
        });
        bauRect(g, x - 0.3, y + 0.84, 0.6, 0.36, '#2a2a2e', P);
        for (let k = 0; k < 4; k++) bauRect(g, x - 0.26 + k * 0.15, y + 0.86, 0.03, 0.32, '#4a4a50', P);
        fdC(g, x, y + 0.77, 0.06, '#d8d4c8', P);
        fdC(g, x - 0.02, y + 0.76, 0.015, '#2a2a2e', P);
        fdC(g, x + 0.02, y + 0.76, 0.015, '#2a2a2e', P);
      }
      /* toter Baum mit Krähe */
      fdL(g, x + 1.5, y - 1, x + 1.6, y - 2, 0.12, '#3a3028', P);
      fdL(g, x + 1.58, y - 1.6, x + 2, y - 2.05, 0.06, '#3a3028', P);
      fdL(g, x + 1.55, y - 1.4, x + 1.15, y - 1.85, 0.06, '#3a3028', P);
      bauVogel(g, x + 1.95, y - 2.1, 0.3, '#1c1a1e', '#2a2a2e', P);
      /* Kerzen vor der Tür */
      [-0.45, 0.45].forEach(u => {
        fdC(g, x + u, y + 1.35, 0.05, '#e8e0cc', P);
        fdC(g, x + u, y + 1.31, 0.035, '#ffcc55', P);
      });
    }
  },
  {
    k: 'Galgen',
    b: ['totes', 'heide', 'asche'],
    w: 0.6,
    ok: C => C.open && C.h > 0.15,
    d: (g, x, y, r, P, C) => {
      /* Podest aus Bohlen mit Treppe und Falltür */
      bauSchatten(g, x - 1, y - 0.3, 2, 1.2, P, C, r);
      for (let k = 0; k < 8; k++) bauRect(g, x - 1 + k * 0.25, y - 0.3, 0.23, 1.2, k % 2 ? '#6a5038' : '#5e4630', P);
      for (let k = 0; k < 4; k++) bauRect(g, x + 1, y + 0.1 + k * 0.18, 0.4 - k * 0.08, 0.15, '#4a3828', P);
      bauRect(g, x - 0.05, y + 0.05, 0.5, 0.5, '#3a2a1c', P);
      bauRect(g, x - 0.02, y + 0.08, 0.44, 0.44, '#4a3626', P);
      /* Galgen von oben: Pfosten als Vierkant, Querbalken und Kopfband als Balken auf Höhe – erkennbar an ihrem
         langen Schatten auf dem Podest; unter dem Balkenende hängt die Schlinge über der Falltür */
      const px = x - 0.75,
        py = y + 0.3,
        bx = x + 0.2,
        hoch = 2.2,
        sx = BAU_SCH.dx * hoch,
        sy = BAU_SCH.dy * hoch;
      g.strokeStyle = 'rgba(20,14,8,.35)';
      g.lineCap = 'butt';
      g.lineWidth = 0.16 * P;
      g.beginPath();
      g.moveTo(px * P, py * P);
      g.lineTo((px + sx) * P, (py + sy) * P);
      g.lineTo((bx + sx) * P, (py + sy) * P);
      g.stroke();
      g.lineWidth = 0.03 * P;
      g.beginPath();
      g.moveTo((bx + sx) * P, (py + sy) * P);
      g.lineTo((bx + sx * 0.35) * P, (py + sy * 0.35) * P);
      g.stroke();
      fdE(g, bx + sx * 0.3, py + sy * 0.3, 0.13, 0.1, 0, 'rgba(20,14,8,.3)', P);
      if (!C.steh) {
      /* Schlinge (von oben ein Ring) und Seil */
        g.strokeStyle = '#b8a070';
        g.lineWidth = 0.04 * P;
        g.beginPath();
        g.ellipse(bx * P, (py + 0.05) * P, 0.12 * P, 0.1 * P, 0, 0, 7);
        g.stroke();
        fdC(g, bx, py, 0.04, '#d8c090', P);
        /* Querbalken mit Holzmaserung, Kopfband, Pfosten */
        bauRect(g, px - 0.08, py - 0.08, bx - px + 0.2, 0.16, '#3a2a1c', P);
        bauRect(g, px - 0.08, py - 0.08, bx - px + 0.2, 0.04, '#5e4630', P);
        for (let k = 0; k < 4; k++) bauRect(g, px + 0.1 + k * 0.22, py - 0.01, 0.12, 0.02, 'rgba(0,0,0,.35)', P);
        fdL(g, px + 0.05, py + 0.05, px + 0.4, py + 0.05, 0.08, '#4a3624', P);
        bauRect(g, px - 0.11, py - 0.11, 0.22, 0.22, '#2e2014', P);
        bauRect(g, px - 0.11, py - 0.11, 0.22, 0.05, '#5a4430', P);
        bauVogel(g, px + 0.55, py - 0.02, 0.2, '#1c1a1e', '#2a2a2e', P);
      }
      /* Krähen am Boden; Schild mit Bekanntmachung von oben (Brett auf Pfahl, mit Schatten) */
      bauVogel(g, x + 1.6, y - 0.6, 0, '#1c1a1e', '#2a2a2e', P);
      bauVogel(g, x + 1.9, y - 0.3, 1, '#1c1a1e', '#2a2a2e', P);
      bauRect(g, x - 1.8 + 0.35, y + 0.55 + 0.45, 0.6, 0.08, 'rgba(20,14,8,.3)', P);
      bauRect(g, x - 1.8, y + 0.55, 0.6, 0.09, '#8a7050', P);
      bauRect(g, x - 1.8, y + 0.55, 0.6, 0.03, '#a88a64', P);
      bauRect(g, x - 1.8, y + 0.64, 0.6, 0.06, '#6a5238', P);
      fdC(g, x - 1.5, y + 0.6, 0.04, '#3a2a1c', P);
    }
  },
  {
    k: 'Götzenstatue',
    b: ['dschungel'],
    w: 1.2,
    ok: C => C.open || C.nearF,
    d: (g, x, y, r, P, C) => {
      /* Stufenpyramide aus Quadern mit Fugen, Treppe nach Süden */
      bauSchatten(g, x - 1.5, y - 1.3, 3, 2.6, P, C, r);
      if (!C.steh) {
      [[1.5, 1.3, '#6e6e5a'], [1.15, 1, '#82826c'], [0.8, 0.7, '#96967e']].forEach(([w, h, c], s) => {
          bauRect(g, x - w, y - h, w * 2, h * 2, c, P);
          bauRect(g, x - w, y - h, w * 2, 0.06, 'rgba(255,255,255,.15)', P);
          for (let q = -w; q < w - 0.05; q += 0.3) bauRect(g, x + q + (s % 2) * 0.15, y - h, 0.025, 0.28, 'rgba(0,0,0,.25)', P);
          bauRect(g, x - w, y - h + 0.28, w * 2, 0.025, 'rgba(0,0,0,.25)', P);
        });
        for (let k = 0; k < 6; k++) bauRect(g, x - 0.3, y + 0.7 + k * 0.1, 0.6, 0.08, k % 2 ? '#8a8a72' : '#9e9e86', P);
        /* Ranken und Moos */
        for (let k = 0; k < 8; k++) fdC(g, x - 1.4 + bauZ(r, k) * 2.8, y - 1.2 + bauZ(r, k + 20) * 2.4, 0.12 + bauZ(r, k + 40) * 0.15, 'rgba(60,110,40,.75)', P);
        fdL(g, x - 1.5, y - 0.4, x - 0.9, y + 0.3, 0.05, '#3a6a2a', P);
        fdL(g, x + 1.5, y - 0.9, x + 1, y - 0.2, 0.05, '#3a6a2a', P);
        /* Kopf des Götzen: Federkrone, Ohrpflöcke, Jadeaugen, Zähne */
        for (let k = 0; k < 7; k++) {
          const a = Math.PI + (k / 6) * Math.PI;
          fdL(g, x, y - 0.05, x + Math.cos(a) * 0.65, y - 0.05 + Math.sin(a) * 0.55, 0.12, ['#2a9a6a', '#d8b040', '#c8402a'][k % 3], P);
        }
        fdC(g, x, y, 0.45, '#5e5e4c', P);
        fdC(g, x - 0.06, y - 0.06, 0.36, '#7a7a64', P);
        fdC(g, x - 0.46, y + 0.05, 0.09, '#d8b040', P);
        fdC(g, x + 0.46, y + 0.05, 0.09, '#d8b040', P);
        bauRect(g, x - 0.2, y - 0.12, 0.14, 0.09, '#1e2a20', P);
        bauRect(g, x + 0.06, y - 0.12, 0.14, 0.09, '#1e2a20', P);
        fdC(g, x - 0.13, y - 0.08, 0.04, '#3af0b0', P);
        fdC(g, x + 0.13, y - 0.08, 0.04, '#3af0b0', P);
        bauRect(g, x - 0.17, y + 0.15, 0.34, 0.08, '#2a2a20', P);
        for (let k = 0; k < 4; k++) bauRect(g, x - 0.14 + k * 0.08, y + 0.15, 0.04, 0.05, '#d8d4c0', P);
      }
      /* Opfergaben und Fackeln */
      [['#e8a030', -0.5], ['#c83a2a', -0.3], ['#e8d040', 0.35]].forEach(([c, u]) => fdC(g, x + u, y + 0.6, 0.07, c, P));
      [-0.6, 0.6].forEach(u => {
        fdC(g, x + u, y + 1.25, 0.07, '#4a3020', P);
        fdC(g, x + u, y + 1.2, 0.06, '#ff9030', P);
        fdC(g, x + u, y + 1.19, 0.03, '#ffe080', P);
      });
    }
  },
  {
    k: 'Verkohlte Hütte',
    b: ['asche', 'totes'],
    w: 1,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      /* Grundriss mit Asche, verkohlte Wände, eingestürzte Sparren */
      bauSchatten(g, x - 1.1, y - 0.9, 2.2, 1.8, P, C, r);
      bauRect(g, x - 1.1, y - 0.9, 2.2, 1.8, '#2a2624', P);
      for (let k = 0; k < 7; k++) fdC(g, x - 0.9 + bauZ(r, k) * 1.8, y - 0.7 + bauZ(r, k + 7) * 1.4, 0.15 + bauZ(r, k + 14) * 0.15, '#4a4440', P);
      g.strokeStyle = '#1a1614';
      g.lineWidth = 0.2 * P;
      g.beginPath();
      g.moveTo((x - 1.1) * P, (y + 0.4) * P);
      g.lineTo((x - 1.1) * P, (y - 0.9) * P);
      g.lineTo((x + 0.6) * P, (y - 0.9) * P);
      g.moveTo((x + 1.1) * P, (y - 0.3) * P);
      g.lineTo((x + 1.1) * P, (y + 0.9) * P);
      g.lineTo((x - 0.2) * P, (y + 0.9) * P);
      g.stroke();
      for (let k = 0; k < 11; k++) bauRect(g, x - 1.1 + k * 0.15, y - 0.93, 0.05, 0.06, '#3a3430', P);
      [[-0.8, -0.6, 0.7, 0.5], [-0.5, 0.6, 0.6, -0.5], [-0.9, 0.1, 0.4, 0.6]].forEach(([a, b, c, d]) => {
        fdL(g, x + a, y + b, x + c, y + d, 0.14, '#141210', P);
        fdL(g, x + a, y + b - 0.04, x + c, y + d - 0.04, 0.04, '#3a3430', P);
      });
      /* stehen gebliebener Kamin aus Feldsteinen */
      bauRect(g, x + 0.45, y - 0.75, 0.5, 0.5, '#5e5650', P);
      for (let k = 0; k < 6; k++) bauRect(g, x + 0.47 + (k % 2) * 0.24, y - 0.73 + ((k / 2) | 0) * 0.16, 0.2, 0.13, k % 3 ? '#6e6660' : '#7e766e', P);
      bauRect(g, x + 0.57, y - 0.63, 0.26, 0.26, '#141210', P);
      /* Glut, Rauchfahne, Topf, verkohlter Zaun */
      [[0.1, 0.2], [-0.4, -0.3], [0.5, 0.5]].forEach(([u, v]) => {
        fdC(g, x + u, y + v, 0.09, '#a83a1a', P);
        fdC(g, x + u, y + v, 0.045, '#ffa040', P);
      });
      fdE(g, x + 0.9, y - 1.4, 0.5, 0.25, -0.5, 'rgba(120,114,110,.35)', P);
      fdC(g, x - 1.5, y + 0.9, 0.17, '#3a3634', P);
      fdC(g, x - 1.5, y + 0.9, 0.1, '#1a1816', P);
      for (let k = 0; k < 4; k++) fdL(g, x + 1.5, y - 1 + k * 0.5, x + 1.55, y - 0.75 + k * 0.5, 0.08, '#2a2420', P);
    }
  }
);
