/* Autobattler · Figuren der Einheiten des Welkenden Hains (Florens, 4.12., 05:16: „Neue Grafiken für neue Einheiten“;
   die Einheiten selbst: claude/voelker-schaerfen.md, 19-volk-gr.js).
   Jede Einheit bekommt eine eigene Gestalt über RFIG (48-gfx-rare.js) – das geht vor der Zeichnung des Volks.
     Hain:     Knorrlinge (Strunk mit Wurzelfüßen und Glutaugen), Der Uralte (riesige Krone mit Moos, Flechten und
               grünen Lichtern, Wurzeln nach allen Seiten).
   Die Figuren der mit den sechs Bäumen gestrichenen Einheiten (Moorbrut: Fieberboten, Speikröte, Netzreiter, Moorhydra;
   Hain: Eichenwacht, Wandelnde Eiche, Hainhüter) sind beim Aufräumen am 10.12. entfernt (claude/aufraeumen-code-stile.md).
   Bilder: 0 Stand, 1/2 Gehen, 3/4 Hieb, 5 Schuss, 6 gefallen (wird von gfPaint gedreht). Neue Einheit: eine Zeile RF. */
const VNF = volkTeil('neufarben');
const vnWalk = fr => (fr === 1 ? 1 : fr === 2 ? -1 : 0);
const vnHit = fr => (fr === 3 ? -0.22 : fr === 4 ? 0.18 : 0);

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
