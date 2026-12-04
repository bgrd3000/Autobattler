/* Autobattler · Figuren der neuen Einheiten von Moorbrut und Welkendem Hain (Florens, 4.12., 05:16: „Neue Grafiken
   für neue Einheiten“; die Einheiten selbst: claude/voelker-schaerfen.md, 19-volk-mb.js / 19-volk-gr.js).
   Jede Einheit bekommt eine eigene Gestalt über RFIG (48-gfx-rare.js) – das geht vor der Zeichnung des Volks.
   Fehlt die Einheit im Spiel, bleibt der Eintrag ungenutzt.
     Moorbrut: Fieberboten (Ratten mit Fieberbeulen, Giftphiolen, grüner Dunst), Speikröte (aufgeblähter Kehlsack,
               Schleimstrahl beim Schuss), Netzreiter (Kröte mit Reiter und Wurfnetz), Moorhydra (Koloss, fünf Hälse,
               Köpfe verschwinden mit den LP nicht im Bild – die Figur ist eine Textur je Einheit).
     Hain:     Knorrlinge (Strunk mit Wurzelfüßen und Glutaugen), Wandelnde Eiche (Laubkrone mit Eicheln, Gesicht in der
               Borke), Eichenwacht (Strunk mit Schild aus Rinde), Hainhüter (zwei verflochtene Stämme), Der Uralte
               (riesige Krone mit Moos, Flechten und grünen Lichtern, Wurzeln nach allen Seiten).
   Bilder: 0 Stand, 1/2 Gehen, 3/4 Hieb, 5 Schuss, 6 gefallen (wird von gfPaint gedreht). Neue Einheit: eine Zeile RF. */
const VNF = {
  mb: { toad: '#6a7a3a', sick: '#9ac040', slime: '#b8d050', boil: '#c8b050', net: '#c8b890', hyd: '#3e5238', hydB: '#d8a040' },
  gr: { bark: '#4e4234', barkL: '#6a5a44', moss: '#5a7a30', mossL: '#7a9a40', leaf: '#6a8a3a', wilt: '#9a7a2a', acorn: '#8a6a30', glow: '#8fe07a' }
};
const vnWalk = fr => (fr === 1 ? 1 : fr === 2 ? -1 : 0);
const vnHit = fr => (fr === 3 ? -0.22 : fr === 4 ? 0.18 : 0);

/* ── Moorbrut ── */
/* Kröte von oben (Grundform wie 19-volk-mb, hier mit Kehlsack k = 0 … 1) */
function vnToad(g, r, s, fr, sac, ride) {
  const c = VNF.mb.toad,
    hop = fr === 1 ? 0.12 : fr === 2 ? -0.08 : 0;
  for (const k of [-1, 1]) {
    gfPoly(g, [[k * 0.55 * r, 0.35 * r], [k * 1.15 * r, (0.55 + hop) * r], [k * 1.05 * r, (0.95 + hop) * r], [k * 0.45 * r, 0.7 * r]], gfMix(c, 0.8));
    gfEll(g, k * 0.75 * r, -0.45 * r, 0.16 * r, 0.24 * r, gfMix(c, 0.8), k * 0.5, 1.2);
  }
  gfEll(g, 0, 0.1 * r, 0.85 * r, 0.8 * r, c);
  for (const [x, y] of [[-0.4, 0.2], [0.35, 0.45], [0.1, -0.1], [-0.15, 0.55], [0.5, 0]]) gfEll(g, x * r, y * r, 0.09 * r, 0.08 * r, gfMix(c, 0.7), 0, 0);
  /* Kehlsack vor dem Kopf: hell, gespannt */
  if (sac) gfEll(g, 0, -0.95 * r, (0.3 + 0.18 * sac) * r, (0.2 + 0.14 * sac) * r, gfMix(VNF.mb.slime, 1.1), 0, 1.2);
  gfEll(g, 0, -0.62 * r, 0.62 * r, 0.32 * r, gfMix(c, 1.08));
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.36 * r, -0.72 * r, 0.16 * r, 0.16 * r, gfMix(c, 1.15));
    gfEll(g, k * 0.38 * r, -0.76 * r, 0.07 * r, 0.07 * r, '#e8d040', 0, 0);
  }
  gfEll(g, 0, 0.12 * r, 0.55 * r, ride ? 0.38 * r : 0.22 * r, GF_SIDE[s.side].cl, 0, 1.2);
}
/* Schleimtropfen und -strahl */
const vnDrops = (g, r, pts, c = VNF.mb.slime) => pts.forEach(([x, y, w]) => gfEll(g, x * r, y * r, w * r, w * 1.2 * r, c, 0, 0.8));

RF('rFB', (g, r, s, fr) => {
  /* grüner Fieberdunst hinter der Ratte */
  g.save();
  g.globalAlpha = 0.35;
  for (const [x, y, w] of [[-0.5, 0.5, 0.42], [0.45, 0.3, 0.36], [0, 0.85, 0.3]]) gfEll(g, x * r, y * r, w * r, w * 0.8 * r, VNF.mb.sick, 0, 0);
  g.restore();
  gfMan(g, r, s, fr);
  /* Fieberbeulen auf Schultern und Kopf, Phiole am Gürtel */
  for (const [x, y, w] of [[-0.42, -0.05, 0.09], [0.4, 0.08, 0.075], [0.12, -0.3, 0.06]]) gfEll(g, x * r, y * r, w * r, w * r, VNF.mb.boil, 0, 0.8);
  gfEll(g, -0.36 * r, 0.32 * r, 0.09 * r, 0.13 * r, VNF.mb.sick, 0, 1);
  gfEll(g, -0.36 * r, 0.2 * r, 0.04 * r, 0.03 * r, '#5a4a30', 0, 0.6);
  return true;
});
RF('rSK', (g, r, s, fr) => {
  const spit = fr === 5,
    sac = spit ? 0.3 : fr === 3 || fr === 4 ? 0.7 : 1;
  g.save();
  g.scale(1.12, 1.12);
  vnToad(g, r, s, fr, sac, false);
  /* Warzen voller Gift auf dem Rücken */
  for (const [x, y] of [[-0.3, -0.05], [0.25, 0.15], [-0.05, 0.4], [0.45, 0.55], [-0.5, 0.5]]) gfEll(g, x * r, y * r, 0.07 * r, 0.07 * r, VNF.mb.boil, 0, 0.6);
  /* Schuss: Schleimstrahl weit nach vorn; sonst tropft es aus dem Maul */
  if (spit) {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(20,24,10,.8)';
    g.lineWidth = r * 0.26;
    g.beginPath();
    g.moveTo(0, -1.05 * r);
    g.quadraticCurveTo(0.15 * r, -1.55 * r, 0, -1.95 * r);
    g.stroke();
    g.strokeStyle = VNF.mb.slime;
    g.lineWidth = r * 0.17;
    g.stroke();
    vnDrops(g, r, [[0.18, -1.7, 0.07], [-0.14, -1.85, 0.06], [0.05, -2.05, 0.09]]);
  } else vnDrops(g, r, [[0.12, -1.18, 0.06], [-0.1, -1.12, 0.05]]);
  g.restore();
  return true;
});
RF('rNR', (g, r, s, fr) => {
  g.save();
  g.scale(GF_RIDE.m, GF_RIDE.m);
  vnToad(g, r, s, fr, 0, true);
  g.translate(0, 0.05 * r);
  g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
  gfMan(g, r, s, fr === 1 || fr === 2 ? 0 : fr);
  g.restore();
  g.save();
  g.scale(GF_RIDE.m, GF_RIDE.m);
  /* Wurfnetz an der linken Flanke der Kröte: Kreis mit Maschen und Gewichten; beim Wurf (5) weit offen vorn */
  const op = fr === 5,
    cx = op ? 0 : -0.95 * r,
    cy = op ? -1.25 * r : 0.05 * r,
    R = op ? 0.6 * r : 0.4 * r;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = 'rgba(200,184,144,.18)';
  g.fill();
  g.strokeStyle = VNF.mb.net;
  g.lineWidth = r * 0.04;
  for (let i = -2; i <= 2; i++) {
    const d = (i / 2.5) * R,
      h = Math.sqrt(Math.max(0, R * R - d * d));
    g.beginPath();
    g.moveTo(cx + d, cy - h);
    g.lineTo(cx + d, cy + h);
    g.moveTo(cx - h, cy + d);
    g.lineTo(cx + h, cy + d);
    g.stroke();
  }
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.strokeStyle = '#111';
  g.lineWidth = r * 0.07;
  g.stroke();
  g.strokeStyle = VNF.mb.net;
  g.lineWidth = r * 0.045;
  g.stroke();
  for (let i = 0; i < 6; i++) gfEll(g, cx + Math.cos(i * 1.05) * R, cy + Math.sin(i * 1.05) * R, 0.045 * r, 0.045 * r, '#6a6a6a', 0, 0.6);
  g.restore();
  return true;
});
/* Moorhydra: Koloss mit massigem Leib, Rückenkamm, Schwanz und fünf Hälsen im Fächer; beißt abwechselnd */
RF('rMH', (g, r, s, fr) => {
  const c = VNF.mb.hyd,
    walk = vnWalk(fr),
    bite = fr === 3 ? 1 : fr === 4 ? -1 : 0;
  g.save();
  g.scale(1.06, 1.06);
  g.translate(0, 0.25 * r);
  /* Schwanz mit Kamm */
  gfStick(g, 0, 0.6 * r, walk * 0.3 * r, 1.45 * r, r * 0.36, gfMix(c, 0.82));
  for (const k of [-1, 1])
    for (const [x, y, k2] of [[0.42, -0.25, 1], [0.48, 0.5, -1]]) gfStick(g, k * x * r, y * r, k * 1.0 * r, (y + 0.15 + k * k2 * walk * 0.15) * r, r * 0.2, gfMix(c, 0.72));
  gfEll(g, 0, 0.1 * r, 0.66 * r, 0.82 * r, c);
  /* Rückenkamm und Moor auf dem Rücken */
  for (const y of [-0.45, -0.15, 0.15, 0.45, 0.72]) gfPoly(g, [[-0.09 * r, y * r], [0.09 * r, y * r], [0, (y - 0.2) * r]], VNF.mb.hydB, 1);
  for (const [x, y] of [[-0.35, 0.3], [0.32, -0.1], [0.28, 0.55]]) gfEll(g, x * r, y * r, 0.12 * r, 0.08 * r, '#5a6a2a', 0.4, 0);
  gfEll(g, 0, 0.15 * r, 0.36 * r, 0.22 * r, GF_SIDE[s.side].cl, 0, 1.2);
  /* fünf Hälse, außen nach vorn gebogen; Köpfe mit Maul und Zähnen */
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.46,
      on = bite && (i % 2 === (bite > 0 ? 0 : 1)),
      L = (i === 2 ? 1.15 : 1.0) + (on ? 0.22 : 0),
      bx = Math.sin(a) * 0.32 * r,
      by = -0.55 * r,
      hx = Math.sin(a) * (L + 0.1) * r,
      hy = by - Math.cos(a) * L * r;
    g.lineCap = 'round';
    g.strokeStyle = '#111';
    g.lineWidth = r * 0.3;
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + Math.sin(a) * 0.45 * r, by - 0.5 * r, hx, hy);
    g.stroke();
    g.strokeStyle = gfMix(c, 1.05);
    g.lineWidth = r * 0.2;
    g.stroke();
    g.save();
    g.translate(hx, hy);
    g.rotate(a);
    gfEll(g, 0, 0, 0.17 * r, 0.22 * r, gfMix(c, 1.14));
    if (on) {
      gfEll(g, 0, -0.18 * r, 0.11 * r, 0.1 * r, '#5a1a1a', 0, 0.8);
      for (const k of [-1, 1]) gfPoly(g, [[k * 0.08 * r, -0.12 * r], [k * 0.03 * r, -0.12 * r], [k * 0.055 * r, -0.24 * r]], '#e8e0c8', 0.5);
    }
    for (const k of [-1, 1]) gfEll(g, k * 0.08 * r, -0.02 * r, 0.035 * r, 0.035 * r, '#e8d040', 0, 0);
    g.restore();
  }
  g.restore();
  return true;
});

/* ── Welkender Hain ── */
/* Moospolster und Laubbüschel */
const vnMoss = (g, r, pts) => pts.forEach(([x, y, w, c]) => gfEll(g, x * r, y * r, w * r, w * 0.72 * r, c || VNF.gr.moss, 0, 0.8));
/* Wurzelfüße, beim Gehen versetzt */
function vnRoots(g, r, fr, n, len, w) {
  const walk = vnWalk(fr);
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + ((i - (n - 1) / 2) / n) * 2.4,
      k = i % 2 ? 1 : -1;
    gfStick(g, Math.cos(a) * 0.3 * r, Math.sin(a) * 0.3 * r, Math.cos(a) * len * r, (Math.sin(a) * len + k * walk * 0.12) * r, r * w, gfMix(VNF.gr.bark, 0.8));
  }
}
/* Gesicht in der Borke: zwei Glutaugen und ein Mundloch */
function vnFace(g, r, y, sc = 1) {
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.14 * sc * r, y * r, 0.07 * sc * r, 0.05 * sc * r, '#1a1612', 0, 0);
    gfEll(g, k * 0.14 * sc * r, y * r, 0.035 * sc * r, 0.03 * sc * r, VNF.gr.glow, 0, 0);
  }
  gfEll(g, 0, (y + 0.17 * sc) * r, 0.08 * sc * r, 0.05 * sc * r, '#1a1612', 0, 0);
}
/* Krone von oben: dichtes Blätterdach aus sich überlappenden Laubballen (welk und grün), vorn offen, damit Stamm und
   Gesicht zu sehen sind; darunter wenige dicke Äste. R Halbmesser, n Ballen, sway Wiegen im Gehen */
function vnCrown(g, r, cx, cy, R, n, sway, cols) {
  for (const a of [-2.3, -0.85, 0.85, 2.3, Math.PI / 2]) gfStick(g, cx, cy, cx + Math.cos(a + sway) * R * 0.8 * r, cy + Math.sin(a + sway) * R * 0.7 * r, r * 0.13, VNF.gr.bark);
  for (let i = 0; i < n; i++) {
    /* Ballen auf einem Bogen von −40° bis 220° (vorn, oben im Bild, bleibt eine Lücke) mit festem Versatz */
    const a = -Math.PI * 0.22 + (i / (n - 1)) * Math.PI * 1.44 + sway,
      j = ((i * 37) % 7) / 7,
      d = R * (0.72 + 0.28 * j),
      x = cx + Math.cos(a) * d * r,
      y = cy + Math.sin(a) * d * 0.86 * r,
      w = (0.3 + 0.12 * j) * r;
    gfEll(g, x, y, w, w * 0.86, cols[i % cols.length], a, 1);
    gfEll(g, x - 0.06 * r, y - 0.06 * r, w * 0.5, w * 0.4, gfMix(cols[i % cols.length], 1.15), a, 0);
  }
}

/* Knorrlinge: niedriger Strunk, Wurzelfüße, Stummeläste, Moos und Glutaugen */
RF('gKN', (g, r, s, fr) => {
  const h = vnHit(fr);
  vnRoots(g, r, fr, 3, 0.68, 0.13);
  gfEll(g, 0, 0, 0.56 * r, 0.5 * r, VNF.gr.bark);
  /* Jahresringe angedeutet */
  gfEll(g, 0, -0.04 * r, 0.32 * r, 0.26 * r, VNF.gr.barkL, 0, 0.7);
  gfEll(g, 0, 0.1 * r, 0.36 * r, 0.22 * r, GF_SIDE[s.side].cl, 0, 1);
  for (const k of [-1, 1]) gfStick(g, k * 0.38 * r, -0.12 * r, k * 0.78 * r, (-0.48 + (k > 0 ? h : -h)) * r, r * 0.11, VNF.gr.bark);
  vnMoss(g, r, [[-0.2, -0.3, 0.24], [0.25, -0.22, 0.16, VNF.gr.mossL], [-0.8, -0.52, 0.12, VNF.gr.leaf], [0.8, -0.52, 0.11, VNF.gr.wilt]]);
  vnFace(g, r, -0.1, 1.3);
  gfEll(g, 0.36 * r, 0.3 * r, 0.11 * r, 0.08 * r, '#c8a878', 0, 0.6);
  return true;
});
/* Eichenwacht: Knorrling mit großem Schild aus Rinde vorn und Wurzeldornen */
RF('gEW', (g, r, s, fr) => {
  const h = vnHit(fr);
  vnRoots(g, r, fr, 3, 0.7, 0.13);
  gfEll(g, 0, 0.05 * r, 0.58 * r, 0.52 * r, VNF.gr.bark);
  gfEll(g, 0, 0.15 * r, 0.36 * r, 0.22 * r, GF_SIDE[s.side].cl, 0, 1);
  gfStick(g, 0.42 * r, -0.05 * r, 0.82 * r, (-0.55 + h) * r, r * 0.12, VNF.gr.bark);
  gfPoly(g, [[0.7 * r, (-0.62 + h) * r], [0.95 * r, (-0.66 + h) * r], [0.84 * r, (-0.9 + h) * r]], '#8a7a5a', 1);
  /* Schild: dicke Rindenplatte mit Maserung und Moos */
  g.save();
  g.translate(-0.12 * r, -0.62 * r);
  gfPoly(g, [[-0.62 * r, -0.1 * r], [0.42 * r, -0.16 * r], [0.48 * r, 0.12 * r], [-0.58 * r, 0.18 * r]], VNF.gr.barkL, 1.4);
  g.strokeStyle = 'rgba(30,24,16,.7)';
  g.lineWidth = r * 0.03;
  for (const x of [-0.4, -0.1, 0.2]) {
    g.beginPath();
    g.moveTo(x * r, -0.12 * r);
    g.quadraticCurveTo((x + 0.06) * r, 0.02 * r, x * r, 0.15 * r);
    g.stroke();
  }
  vnMoss(g, r, [[-0.3, -0.12, 0.12], [0.3, 0.1, 0.1, VNF.gr.mossL]]);
  g.restore();
  vnMoss(g, r, [[-0.25, -0.15, 0.2], [0.2, 0.25, 0.14, VNF.gr.wilt]]);
  vnFace(g, r, 0.02, 1.2);
  return true;
});
/* Wandelnde Eiche: Stamm mit Gesicht, breite Laubkrone mit Eicheln, Wurzeln */
RF('gWE', (g, r, s, fr) => {
  const sway = vnWalk(fr) * 0.08 + vnHit(fr) * 0.4;
  g.save();
  g.scale(0.94, 0.94);
  vnRoots(g, r, fr, 4, 1.0, 0.16);
  vnCrown(g, r, 0, -0.1 * r, 1.25, 8, sway, [VNF.gr.leaf, VNF.gr.wilt, VNF.gr.moss, '#7a8a34']);
  gfEll(g, 0, -0.1 * r, 0.62 * r, 0.56 * r, VNF.gr.bark);
  vnMoss(g, r, [[-0.3, -0.35, 0.22], [0.32, 0.15, 0.18, VNF.gr.mossL]]);
  gfEll(g, 0, 0.1 * r, 0.36 * r, 0.22 * r, GF_SIDE[s.side].cl, 0, 1);
  vnFace(g, r, -0.45, 1.1);
  /* Eicheln zwischen den Blättern */
  for (const [x, y] of [[-1.05, 0.1], [0.95, -0.25], [0.3, 0.95], [-0.7, 0.7], [1.1, 0.45]]) {
    gfEll(g, x * r, y * r, 0.08 * r, 0.1 * r, VNF.gr.acorn, 0, 0.7);
    gfEll(g, x * r, (y - 0.07) * r, 0.085 * r, 0.05 * r, '#5a4a2a', 0, 0.6);
  }
  g.restore();
  return true;
});
/* Hainhüter: zwei Stämme, umeinander verflochten, Krone aus kahlen Ästen mit welkem Laub */
RF('gHT', (g, r, s, fr) => {
  const sway = vnWalk(fr) * 0.1,
    h = vnHit(fr);
  g.save();
  g.scale(1.02, 1.02);
  vnRoots(g, r, fr, 5, 1.05, 0.15);
  vnCrown(g, r, 0, -0.2 * r, 1.15, 7, sway + 0.3, [VNF.gr.wilt, '#7a6a2a', VNF.gr.leaf]);
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.32 * r, 0, 0.42 * r, 0.5 * r, k < 0 ? VNF.gr.bark : VNF.gr.barkL);
    gfStick(g, k * 0.55 * r, -0.1 * r, k * 1.15 * r, (-0.75 + (k > 0 ? h : -h)) * r, r * 0.16, VNF.gr.bark);
  }
  /* verflochtene Ranken über beiden Stämmen */
  g.lineCap = 'round';
  for (const [col, wd] of [['#111', 0.17], [VNF.gr.barkL, 0.1]]) {
    g.strokeStyle = col;
    g.lineWidth = r * wd;
    g.beginPath();
    g.moveTo(-0.6 * r, 0.35 * r);
    g.bezierCurveTo(-0.1 * r, -0.4 * r, 0.1 * r, 0.4 * r, 0.6 * r, -0.35 * r);
    g.moveTo(-0.6 * r, -0.35 * r);
    g.bezierCurveTo(-0.1 * r, 0.4 * r, 0.1 * r, -0.4 * r, 0.6 * r, 0.35 * r);
    g.stroke();
  }
  vnMoss(g, r, [[-0.35, -0.3, 0.2], [0.4, 0.25, 0.18, VNF.gr.mossL], [0, 0.45, 0.14]]);
  gfEll(g, 0, 0.12 * r, 0.32 * r, 0.2 * r, GF_SIDE[s.side].cl, 0, 1);
  vnFace(g, r, -0.32, 1);
  g.restore();
  return true;
});
/* Der Uralte: riesige Krone mit Moos und Flechten, grüne Lichter darin, Wurzeln nach allen Seiten, Schädel im Wurzelwerk */
RF('gUR', (g, r, s, fr) => {
  const sway = vnWalk(fr) * 0.05 + vnHit(fr) * 0.25;
  g.save();
  g.scale(1.08, 1.08);
  vnRoots(g, r, fr, 7, 1.35, 0.18);
  for (const [x, y] of [[-1.15, 0.55], [1.05, 0.75]]) gfEll(g, x * r, y * r, 0.12 * r, 0.1 * r, '#d8d0b8', 0, 0.8);
  vnCrown(g, r, 0, -0.15 * r, 1.55, 11, sway, [VNF.gr.moss, VNF.gr.leaf, VNF.gr.wilt, VNF.gr.mossL, '#4e6a2a']);
  vnCrown(g, r, 0, -0.15 * r, 0.95, 7, sway + 0.4, [VNF.gr.mossL, VNF.gr.moss, VNF.gr.wilt]);
  gfEll(g, 0, -0.15 * r, 0.58 * r, 0.54 * r, VNF.gr.bark);
  gfEll(g, 0, -0.15 * r, 0.36 * r, 0.32 * r, VNF.gr.barkL, 0, 0.8);
  gfEll(g, 0, -0.15 * r, 0.16 * r, 0.14 * r, VNF.gr.bark, 0, 0.6);
  /* Flechten hängen von den Ästen */
  for (const [x, y] of [[-0.9, -0.2], [0.95, 0.1], [-0.35, 0.95], [0.6, 0.85]]) gfEll(g, x * r, y * r, 0.1 * r, 0.07 * r, '#b8c8a0', 0.5, 0.6);
  /* grüne Lichter in der Krone */
  for (const [x, y] of [[-1.25, 0.1], [1.2, -0.35], [0.2, 1.15], [-0.85, 0.85], [1.3, 0.6]]) {
    gfEll(g, x * r, y * r, 0.1 * r, 0.1 * r, 'rgba(143,224,122,.35)', 0, 0);
    gfEll(g, x * r, y * r, 0.045 * r, 0.045 * r, VNF.gr.glow, 0, 0);
  }
  gfEll(g, 0, 0.25 * r, 0.34 * r, 0.2 * r, GF_SIDE[s.side].cl, 0, 1);
  vnFace(g, r, -0.55, 1.25);
  g.restore();
  return true;
});
