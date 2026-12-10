/* Autobattler · Moorbrut: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
/* ── Moorbrut ── */
/* Schilfschleicher: Schilftarnung, zwei Wurfspeere */
RF('rSL', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'jav', heavy: false }, () => {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.9 + i * 0.15),
        R = 0.55;
      gfStick(g, Math.cos(a) * 0.25 * r, Math.sin(a) * 0.25 * r + 0.15 * r, Math.cos(a) * (R + 0.45) * r, Math.sin(a) * (R + 0.45) * r + 0.15 * r, r * 0.08, i % 2 ? '#8a9a4a' : '#6a7a34');
    }
    gfStick(g, -0.5 * r, 0.5 * r, -0.2 * r, -1.0 * r, r * 0.06, '#7a6040');
  })
);
/* Riesenmolch: flacher Leib, gespreizte Beine, Flecken, Ruderschwanz */
function rkNewt(g, r, fr) {
  const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    col = '#4a6a5a';
  g.strokeStyle = col;
  g.lineCap = 'round';
  g.lineWidth = r * 0.35;
  g.beginPath();
  g.moveTo(0, 0.9 * r);
  g.quadraticCurveTo(-walk * 0.5 * r, 1.6 * r, walk * 0.2 * r, 2.2 * r);
  g.stroke();
  for (const [x, y, k] of [[-1, -0.55, 1], [1, -0.55, -1], [-1, 0.55, -1], [1, 0.55, 1]]) {
    gfStick(g, x * 0.45 * r, y * r, x * 0.95 * r, (y + k * walk * 0.25 - 0.1) * r, r * 0.16, gfMix(col, 0.8));
    gfEll(g, x * 1.0 * r, (y + k * walk * 0.25 - 0.15) * r, 0.16 * r, 0.12 * r, gfMix(col, 0.7), 0, 1);
  }
  gfEll(g, 0, 0, 0.6 * r, 1.0 * r, col);
  for (const [x, y] of [[-0.3, -0.3], [0.25, 0.1], [-0.15, 0.5], [0.3, -0.55]]) gfEll(g, x * r, y * r, 0.1 * r, 0.1 * r, '#e0a030', 0, 0);
  gfEll(g, 0, -1.15 * r, 0.5 * r, 0.36 * r, gfMix(col, 1.08));
  for (const k of [-1, 1]) gfEll(g, k * 0.3 * r, -1.2 * r, 0.09 * r, 0.09 * r, '#e8e040', 0, 1);
}
RF('rAR', (g, r, s, fr) => RKIT.mounted(g, r, s, fr, rkNewt, { dy: 0.1, ry: 0.05, man: { w: 'spear' } }));
/* Moorschlange: gewundener Leib aus Ringen, Kopf mit Giftzähnen */
RF('rMS', (g, r, s, fr) => {
  const ph = fr === 1 ? 0.4 : fr === 2 ? -0.4 : 0,
    col = '#3a5a3a',
    N = 14;
  g.save();
  g.scale(0.85, 0.85);
  for (let i = N; i >= 0; i--) {
    const t = i / N,
      y = -1.6 * r + t * 3.6 * r,
      x = Math.sin(t * 6 + ph) * 0.75 * r * (0.4 + t * 0.6),
      w = (0.42 - t * 0.28) * r;
    gfEll(g, x, y, w, w * 1.1, i % 2 ? col : gfMix(col, 1.15), 0, i === N ? 1.2 : 0.8);
    if (i % 3 === 0) gfEll(g, x, y, w * 0.4, w * 0.4, '#c8b040', 0, 0);
  }
  gfEll(g, 0, -1.85 * r, 0.42 * r, 0.5 * r, gfMix(col, 1.1));
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.2 * r, -2.0 * r, 0.08 * r, 0.06 * r, '#e8e040', 0, 0);
    gfStick(g, k * 0.1 * r, -2.3 * r, k * 0.12 * r, -2.45 * r, r * 0.05, RFEL.bone);
  }
  g.restore();
  return true;
});
/* Seuchenglocke: Karren mit großer Glocke unter einem Galgen, Schädel */
RF('rSG', (g, r, s, fr) => {
  const S = GF_SIDE[s.side],
    sw = fr === 5 ? 0.35 : fr === 3 ? -0.35 : 0;
  g.save();
  g.scale(0.85, 0.85);
  for (const k of [-1, 1]) gfEll(g, k * 0.95 * r, 0.4 * r, 0.2 * r, 0.5 * r, '#2a221e', 0, 1.2);
  gfPoly(g, [[-0.85 * r, -0.2 * r], [0.85 * r, -0.2 * r], [0.75 * r, 1.1 * r], [-0.75 * r, 1.1 * r]], '#4a3a28');
  for (const k of [-1, 1]) gfStick(g, k * 0.7 * r, 0.9 * r, k * 0.6 * r, -1.0 * r, r * 0.14, '#3a2a1a');
  gfStick(g, -0.75 * r, -0.95 * r, 0.75 * r, -0.95 * r, r * 0.14, '#3a2a1a');
  g.save();
  g.translate(0, -0.95 * r);
  g.rotate(sw);
  gfStick(g, 0, 0, 0, 0.3 * r, r * 0.06, '#222');
  gfPoly(g, [[-0.25 * r, 0.3 * r], [0.25 * r, 0.3 * r], [0.48 * r, 0.95 * r], [-0.48 * r, 0.95 * r]], '#8a7a3a', 1.4);
  gfEll(g, 0, 0.98 * r, 0.12 * r, 0.1 * r, '#3a3a2a', 0, 0);
  g.restore();
  gfEll(g, 0, 0.6 * r, 0.22 * r, 0.2 * r, RFEL.bone, 0, 1);
  for (const k of [-1, 1]) gfEll(g, k * 0.08 * r, 0.57 * r, 0.05 * r, 0.05 * r, '#7ae04a', 0, 0);
  gfPoly(g, [[-0.5 * r, 0.85 * r], [0.5 * r, 0.85 * r], [0.5 * r, 1.08 * r], [-0.5 * r, 1.08 * r]], S.cl);
  g.restore();
  return true;
});
/* Sumpflicht-Hexe: Stab mit leuchtender Laterne, zerlumpter Mantel */
RF('rSH', (g, r, s, fr) => {
  for (let i = -3; i <= 3; i++) gfPoly(g, [[i * 0.18 * r, 0], [(i * 0.18 + 0.12) * r, 0], [(i * 0.2 + 0.06) * r, (0.9 + (i % 2) * 0.15) * r]], i % 2 ? '#3a4a34' : '#2a3628', 1);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, () => {
    gfStick(g, 0.45 * r, 0.4 * r, 0.6 * r, -1.35 * r, r * 0.12, '#4a3a28');
    gfStick(g, 0.6 * r, -1.35 * r, 0.95 * r, -1.5 * r, r * 0.08, '#4a3a28');
    gfEll(g, 0.95 * r, -1.3 * r, 0.22 * r, 0.26 * r, '#3a3a2a', 0, 1.2);
    gfEll(g, 0.95 * r, -1.3 * r, 0.14 * r, 0.17 * r, '#c8f060', 0, 0);
    gfEll(g, 0, -0.02 * r, 0.44 * r, 0.42 * r, '#2a3628', 0, 1.2);
  });
});
/* Kranich: weiß, schwarze Schwungfedern, langer Hals, roter Scheitel, Beine nach hinten */
function rkCrane(g, r, s, fr) {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.66, 0.66);
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.3, -0.3, 2.7 * up, '#f2f2ee', '#1a1a1e');
  for (const k of [-1, 1]) gfStick(g, k * 0.12 * r, 0.6 * r, k * 0.18 * r, 2.3 * r, r * 0.08, '#3a3a3a');
  gfEll(g, 0, 0.1 * r, 0.42 * r, 0.85 * r, '#f2f2ee');
  gfStick(g, 0, -0.6 * r, 0, -1.75 * r, r * 0.16, '#f2f2ee');
  gfStick(g, 0, -0.9 * r, 0, -1.6 * r, r * 0.1, '#1a1a1e');
  gfEll(g, 0, -1.9 * r, 0.2 * r, 0.24 * r, '#f2f2ee');
  gfEll(g, 0, -1.95 * r, 0.1 * r, 0.1 * r, '#d02020', 0, 0);
  gfPoly(g, [[-0.06 * r, -2.08 * r], [0.06 * r, -2.08 * r], [0, -2.5 * r]], '#5a5a40', 1);
  RKIT.saddle(g, r, s, 0.0, 0.4, 0.3);
  RKIT.rider(g, r, s, fr, 0.1, 0.6, { heavy: false, noLook: 1, w: 'jav' });
  g.restore();
  return true;
}
RF('rKN', rkCrane);

/* ── Neue Einheiten aus „Völker schärfen“ (Aufträge B–E, 9./10.12.) – Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ (claude/grafik-neu-12.md). Solange die Einheit im Spiel fehlt, bleibt der Eintrag ungenutzt. ── */
/* Spießschwarm: Ratte mit langem Spieß, dahinter eine kleinere, die schiebt (nur unter diesem Namen – vorher hieß die
   Einheit rFK Fängerkolonne und behält dann ihre Grundfigur) */
RF('rFK', (g, r, s, fr) => {
  if (!/spieß/i.test((U[s.u] || {}).n || '')) return false;
  g.save();
  g.translate(0.45 * r, 0.6 * r);
  g.scale(0.62, 0.62);
  gfMan(g, r, { ...s, w: '', heavy: false, noLook: 1 }, fr);
  g.restore();
  return RKIT.man(g, r, s, fr, { w: 'pike', heavy: false });
});
/* Der Rattenkönig: drei Ratten, die Schwänze in der Mitte verknotet, die vorderste mit Krone */
RF('rRX', (g, r, s, fr) => {
  const P = [[-0.55, 0.45], [0.55, 0.45], [0, -0.35]];
  g.strokeStyle = '#d8a0a0';
  g.lineWidth = r * 0.08;
  g.lineCap = 'round';
  for (const [x, y] of P) {
    g.beginPath();
    g.moveTo(x * r, (y + 0.3) * r);
    g.quadraticCurveTo(x * 0.2 * r + 0.25 * r, 0.75 * r, 0, 0.55 * r);
    g.stroke();
  }
  gfEll(g, 0, 0.55 * r, 0.16 * r, 0.14 * r, '#c08888', 0, 1);
  P.forEach(([x, y], i) => {
    g.save();
    g.translate(x * r, y * r);
    g.scale(0.62, 0.62);
    gfMan(g, r, { ...s, w: i === 2 ? 'hammer' : 'sword', heavy: false, noLook: 1 }, fr);
    if (i === 2) RKIT.crown(g, r, -0.05, 1.05);
    g.restore();
  });
  return true;
});

/* ── Eigene Figuren der drei Faulgeschütze, bisher gleiches Bild (Florens, 10.12., claude/figuren-eigen.md) ── */
/* Rattenknecht als Bedienung neben dem Geschütz (x, y in r, k Größe) */
const mbKnecht = (g, r, s, fr, x, y, k = 0.6) => {
  g.save();
  g.translate(x * r, y * r);
  g.scale(k, k);
  RKIT.man(g, r, { ...s, b: 'inf' }, fr === 5 ? 0 : fr, { w: '', heavy: false });
  g.restore();
};
/* Faulgasmörser: kurzer, weiter Mörser auf Holzklotz, grüner Dunst aus der Mündung */
RF('rFM', (g, r, s, fr) => {
  const S = GF_SIDE[s.side];
  g.save();
  g.scale(0.8, 0.8);
  gfPoly(g, [[-0.7 * r, -0.2 * r], [0.7 * r, -0.2 * r], [0.7 * r, 0.9 * r], [-0.7 * r, 0.9 * r]], '#4a3a28');
  gfEll(g, 0, 0.1 * r, 0.55 * r, 0.55 * r, '#5a6a4a', 0, 1.4);
  gfEll(g, 0, 0.1 * r, 0.36 * r, 0.36 * r, '#1a1e14', 0, 0);
  gfEll(g, 0, 0.1 * r, 0.2 * r, 0.2 * r, fr === 5 ? RFEL.toxic : '#3a5a2a', 0, 0);
  if (fr === 5) for (const [x, y] of [[-0.2, -0.5], [0.25, -0.65], [0, -0.95]]) gfEll(g, x * r, y * r, 0.24 * r, 0.2 * r, '#9ab84a', 0, 0.6);
  gfPoly(g, [[-0.55 * r, 0.75 * r], [0.55 * r, 0.75 * r], [0.55 * r, 1.0 * r], [-0.55 * r, 1.0 * r]], S.cl);
  mbKnecht(g, r, s, fr, -1.05, 0.55);
  g.restore();
  return true;
});
/* Glaskugeln voll Faulgas (grün, mit Lichtpunkt) */
const mbKugel = (g, r, x, y, rad = 0.16) => {
  gfEll(g, x * r, y * r, rad * r, rad * r, '#8ad04a', 0, 1);
  gfEll(g, (x - rad * 0.35) * r, (y - rad * 0.35) * r, rad * 0.3 * r, rad * 0.3 * r, '#eaffd0', 0, 0);
};
/* Faulglaswerfer: Schleuder mit Korb voll Glaskugeln daneben, die Kugel im Wurfarm leuchtet */
RF('rFG', (g, r, s, fr) => {
  const S = GF_SIDE[s.side],
    ay = fr === 5 ? -1.15 * r : 0.3 * r;
  g.save();
  g.scale(0.8, 0.8);
  for (const k of [-1, 1]) gfStick(g, k * 0.65 * r, -0.8 * r, k * 0.65 * r, 0.95 * r, r * 0.18, '#4a3a28');
  gfStick(g, -0.65 * r, 0.7 * r, 0.65 * r, 0.7 * r, r * 0.16, '#4a3a28');
  gfStick(g, 0, 0.6 * r, 0, ay, r * 0.14, '#5a4630');
  mbKugel(g, r, 0, ay / r, 0.22);
  gfEll(g, 1.05 * r, 0.35 * r, 0.36 * r, 0.36 * r, '#6a5434', 0, 1.2);
  for (const [x, y] of [[0.92, 0.25], [1.15, 0.28], [1.02, 0.48]]) mbKugel(g, r, x, y, 0.12);
  gfPoly(g, [[-0.55 * r, 0.6 * r], [0.55 * r, 0.6 * r], [0.55 * r, 0.95 * r], [-0.55 * r, 0.95 * r]], S.cl);
  mbKnecht(g, r, s, fr, -1.05, 0.5);
  g.restore();
  return true;
});
/* Die Faulwolke: zwei Schleudern in einem Gestell, darüber eine grüne Giftwolke mit Totenkopf */
RF('rFW', (g, r, s, fr) => {
  const S = GF_SIDE[s.side],
    ay = fr === 5 ? -0.9 * r : 0.75 * r;
  g.save();
  g.scale(0.8, 0.8);
  for (const [x, y, w] of [[-0.6, -1.35, 0.42], [0.55, -1.4, 0.4], [0, -1.65, 0.48], [-0.1, -1.1, 0.4]]) gfEll(g, x * r, y * r, w * r, w * 0.8 * r, '#7a9a3a', 0, 0.8);
  gfEll(g, 0, -1.35 * r, 0.2 * r, 0.18 * r, RFEL.bone, 0, 0.8);
  for (const k of [-1, 1]) gfEll(g, k * 0.07 * r, -1.38 * r, 0.05 * r, 0.05 * r, '#1a1e14', 0, 0);
  for (const x of [-1.1, -0.2, 0.2, 1.1]) gfStick(g, x * r, -0.6 * r, x * r, 0.95 * r, r * 0.16, '#4a3a28');
  gfStick(g, -1.1 * r, 0.7 * r, 1.1 * r, 0.7 * r, r * 0.16, '#4a3a28');
  for (const x of [-0.65, 0.65]) {
    gfStick(g, x * r, 0.2 * r, x * r, ay, r * 0.12, '#5a4630');
    mbKugel(g, r, x, ay / r, 0.18);
  }
  gfPoly(g, [[-0.9 * r, 0.6 * r], [0.9 * r, 0.6 * r], [0.9 * r, 0.95 * r], [-0.9 * r, 0.95 * r]], S.cl);
  g.restore();
  return true;
});
