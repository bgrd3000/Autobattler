/* Autobattler · Gemalte Figuren für die Grafik-Engine (PixiJS): Fußvolk, Schwere, Reiter, Tiere, Flieger, Riesen, Geschütze.
   Draufsicht, Blick nach oben (−y). Jede Kombination aus Körper | Waffe | Volk | Seite | Art wird einmal als Streifen
   mit GF_N Bildern gemalt (Canvas 2D) und als Textur mit Einzelbildern geteilt:
     0 Stehen · 1/2 Gehen (Schritt links/rechts) · 3 Ausholen · 4 Zuschlagen/Stoßen · 5 Schießen · 6 Gefallen
   Seite = Farbe der Kleidung (Spieler dunkelrot, Gegner hell), Volk = Haut, Kopf, Rüstung, Schild, Reittier.
   Schatten folgt dem Umriss der Figur (weich, ohne Kontur, liegt unter ihr). Dünne schwarze Kontur.
   Volksgestalt (Rücken, Schultern, Kopf, Klingen) und neue Figuren in 48-gfx-folk.js.
   Genutzt von 48-gfx-units (gfFrames). Ohne DOM-Zugriff beim Laden. */
const GF_PX = 128, /* Kantenlänge eines Bildes; der Körper (Durchmesser) nimmt 1/2.4 davon ein */
  GF_SPAN = 2.4,
  GF_N = 7,
  GF = { tex: new Map() };

/* ---------- Farben ---------- */
const GF_SIDE = [
  { cl: '#6c2230', dk: '#3e141c', tr: '#c9a24a' } /* Spieler: dunkelrot, Goldsaum */,
  { cl: '#e8dcc2', dk: '#b8a684', tr: '#7a2630' } /* Gegner: hell, roter Saum */
];
const GF_FAC = {
  ...volkTeil('figurfarben'),
  '': { sk: '#b89a80', hr: '#4a3a2a', mt: '#8a8a8a', fur: '#6a5a44', wood: '#6a4a2c', horse: '#6a5040' }
};
/* neue Völker (19-volk-*.js): Farben der Figuren */
for (const f in VOLK) if (VOLK[f].gfx && VOLK[f].gfx.pal) GF_FAC[f] = VOLK[f].gfx.pal;
const gfMix = (h, f) => {
  const n = parseInt(h.slice(1, 7), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/* ---------- Grundformen mit Kontur ---------- */
const GF_LW = 1.7;
function gfEll(g, x, y, rx, ry, fill, rot = 0, lw = GF_LW) {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (lw) {
    g.lineWidth = lw;
    g.strokeStyle = '#111';
    g.stroke();
  }
}
function gfPoly(g, pts, fill, lw = GF_LW) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (lw) {
    g.lineWidth = lw;
    g.strokeStyle = '#111';
    g.stroke();
  }
}
/* Stange: dunkle Kontur, helle Füllung */
function gfStick(g, x0, y0, x1, y1, w, col) {
  g.lineCap = 'round';
  g.strokeStyle = '#111';
  g.lineWidth = w + GF_LW * 1.6;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.strokeStyle = col;
  g.lineWidth = w;
  g.stroke();
}
/* Waffenebene (Florens, 10.12.: „realistischer, aber gleichzeitig gut erkennbar … viel zu große waffen“): Waffen und Bögen
   werden zusätzlich in GF.wl gemalt (gleiche Lage), damit gfFrames sie nur dünn umrandet – die dicke Kontur der Figur
   (GF_OL) machte aus jedem Schaft einen Knüppel. fn bekommt die Zeichenfläche. */
function gfWl(g, fn) {
  fn(g);
  const w = GF.wl;
  if (!w) return;
  w.save();
  w.setTransform(g.getTransform());
  fn(w);
  w.restore();
}
/* Licht von oben links auf allem bisher Gemalten (nur wo Farbe ist) */
function gfLight(g, r) {
  const lg = g.createRadialGradient(-r * 0.5, -r * 0.6, r * 0.1, 0, 0, r * 2.3);
  lg.addColorStop(0, 'rgba(255,246,220,.28)');
  lg.addColorStop(0.45, 'rgba(255,246,220,0)');
  lg.addColorStop(0.75, 'rgba(0,0,0,0)');
  lg.addColorStop(1, 'rgba(0,0,0,.3)');
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lg;
  g.fillRect(-GF_PX, -GF_PX, GF_PX * 2, GF_PX * 2);
  g.restore();
}
const GF_THRUST = { spear: 1, sspear: 1, pike: 1, lance: 1, halb: 1 },
  GF_SWING = { sword: 1, shield: 1, axe: 1, hammer: 1, '': 1, torch: 1, banner: 0, taxe: 1 };
/* Haltung je Bild: [Drehung um die Hand, Versatz nach vorn] */
function gfPose(w, fr) {
  if (fr === 3) return GF_THRUST[w] ? [0, 0.35] : GF_SWING[w] ? [1.15, 0.05] : [0, 0];
  if (fr === 4) return GF_THRUST[w] ? [0, -0.5] : GF_SWING[w] ? [-0.55, -0.25] : [0, 0];
  return [0, 0];
}
function gfWeapon(g, w, r, P, fr, F, side) {
  const S = GF_SIDE[side],
    mt = P.mt,
    wood = P.wood;
  /* Hellebarde, Wurfaxt (48-gfx-folk) */
  if (gfFolkWeapon(g, w, r, P)) return;
  switch (w) {
    case 'sword':
    case 'shield':
      /* Klinge je Volk (48-gfx-folk) */
      gfFolkSword(g, r, P, F);
      break;
    /* Axt und Hammer: Kopf etwa handbreit (vorher so groß wie der Kopf des Trägers) */
    case 'axe':
      gfStick(g, 0, 0.25 * r, 0, -1.2 * r, r * 0.08, wood);
      gfPoly(g, [[0, -1.16 * r], [0.34 * r, -1.28 * r], [0.37 * r, -0.94 * r], [0, -0.98 * r]], gfMix(mt, 1.15), 1.2);
      break;
    case 'hammer':
      gfStick(g, 0, 0.25 * r, 0, -1.12 * r, r * 0.08, wood);
      gfPoly(g, [[-0.2 * r, -1.26 * r], [0.2 * r, -1.26 * r], [0.2 * r, -1.0 * r], [-0.2 * r, -1.0 * r]], gfMix(mt, 1.05), 1.2);
      break;
    case 'spear':
    case 'sspear':
      gfStick(g, 0, 0.7 * r, 0, -1.85 * r, r * 0.09, wood);
      gfPoly(g, [[0, -2.15 * r], [0.13 * r, -1.85 * r], [0, -1.75 * r], [-0.13 * r, -1.85 * r]], gfMix(mt, 1.3));
      break;
    case 'pike':
      gfStick(g, 0, 0.9 * r, 0, -2.15 * r, r * 0.08, wood);
      gfPoly(g, [[0, -2.38 * r], [0.1 * r, -2.15 * r], [-0.1 * r, -2.15 * r]], gfMix(mt, 1.3));
      break;
    case 'lance':
      gfStick(g, 0, 0.6 * r, 0, -2.2 * r, r * 0.12, S.tr);
      gfPoly(g, [[0, -2.38 * r], [0.1 * r, -2.15 * r], [-0.1 * r, -2.15 * r]], gfMix(mt, 1.3));
      gfEll(g, 0, -0.35 * r, 0.2 * r, 0.12 * r, gfMix(mt, 1.1));
      break;
    case 'jav':
      gfStick(g, 0, 0.3 * r, 0, -1.45 * r, r * 0.07, wood);
      gfPoly(g, [[0, -1.62 * r], [0.08 * r, -1.42 * r], [-0.08 * r, -1.42 * r]], gfMix(mt, 1.3));
      break;
    case 'staff':
      gfStick(g, 0, 0.55 * r, 0, -1.4 * r, r * 0.08, wood);
      {
        /* Leuchten am Stabende: kleiner als ein Kopf (vorher 0.42 r) */
        const gl = g.createRadialGradient(0, -1.5 * r, 0, 0, -1.5 * r, 0.28 * r);
        gl.addColorStop(0, 'rgba(230,250,255,1)');
        gl.addColorStop(0.4, 'rgba(140,210,255,.85)');
        gl.addColorStop(1, 'rgba(140,210,255,0)');
        g.fillStyle = gl;
        g.beginPath();
        g.arc(0, -1.5 * r, 0.28 * r, 0, Math.PI * 2);
        g.fill();
      }
      break;
    case 'torch':
      gfStick(g, 0, 0.2 * r, 0, -0.85 * r, r * 0.11, wood);
      {
        const gl = g.createRadialGradient(0, -1.0 * r, 0, 0, -1.0 * r, 0.38 * r);
        gl.addColorStop(0, 'rgba(255,250,200,1)');
        gl.addColorStop(0.45, 'rgba(255,150,40,.9)');
        gl.addColorStop(1, 'rgba(255,80,20,0)');
        g.fillStyle = gl;
        g.beginPath();
        g.arc(0, -1.0 * r, 0.38 * r, 0, Math.PI * 2);
        g.fill();
      }
      break;
    case 'banner':
      gfStick(g, 0, 0.6 * r, 0, -1.7 * r, r * 0.09, wood);
      gfPoly(g, [[0, -1.7 * r], [0.75 * r, -1.62 * r], [0.68 * r, -1.25 * r], [0, -1.2 * r]], S.cl);
      gfStick(g, 0.1 * r, -1.46 * r, 0.6 * r, -1.42 * r, r * 0.06, S.tr);
      break;
    case 'gun':
      gfStick(g, 0, 0.35 * r, 0, -1.55 * r, r * 0.1, wood);
      gfStick(g, 0, -0.4 * r, 0, -1.68 * r, r * 0.05, gfMix(mt, 0.7));
      break;
    case 'xbow':
      gfStick(g, 0, 0.25 * r, 0, -1.05 * r, r * 0.1, wood);
      g.lineWidth = r * 0.1;
      g.strokeStyle = '#111';
      g.beginPath();
      g.moveTo(-0.55 * r, -0.72 * r);
      g.quadraticCurveTo(0, -1.15 * r, 0.55 * r, -0.72 * r);
      g.stroke();
      g.lineWidth = r * 0.05;
      g.strokeStyle = gfMix(mt, 1.1);
      g.stroke();
      break;
  }
}
/* Bogen in der linken Hand; beim Schießen gespannt mit Pfeil */
function gfBow(g, r, drawn, wood) {
  g.save();
  g.translate(-0.3 * r, -0.6 * r);
  g.scale(0.8, 0.8);
  g.lineCap = 'round';
  g.lineWidth = r * 0.16;
  g.strokeStyle = '#111';
  g.beginPath();
  g.moveTo(-0.62 * r, 0.12 * r);
  g.quadraticCurveTo(0, -0.42 * r, 0.62 * r, 0.12 * r);
  g.stroke();
  g.lineWidth = r * 0.08;
  g.strokeStyle = wood;
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = '#eee';
  g.beginPath();
  g.moveTo(-0.62 * r, 0.12 * r);
  g.lineTo(0, drawn ? 0.75 * r : 0.12 * r);
  g.lineTo(0.62 * r, 0.12 * r);
  g.stroke();
  if (drawn) gfStick(g, 0, 0.75 * r, 0, -0.45 * r, r * 0.05, '#d8c8a0');
  g.restore();
}
/* Schild am linken Arm, Form je Volk */
function gfShield(g, r, fc, side, P) {
  const S = GF_SIDE[side],
    x = -0.62 * r,
    y = -0.42 * r;
  if (fc === 'de') {
    gfEll(g, x, y, 0.55 * r, 0.55 * r, P.mt);
    gfEll(g, x, y, 0.38 * r, 0.38 * r, gfMix(P.mt, 1.15), 0, 0);
    gfEll(g, x, y, 0.12 * r, 0.12 * r, S.cl, 0, 1);
  } else if (fc === 'or') {
    gfPoly(g, [[x - 0.45 * r, y - 0.42 * r], [x + 0.45 * r, y - 0.42 * r], [x + 0.4 * r, y + 0.12 * r], [x, y + 0.55 * r], [x - 0.4 * r, y + 0.12 * r]], S.cl);
    gfStick(g, x, y - 0.38 * r, x, y + 0.45 * r, r * 0.12, S.tr);
  } else if (fc === 'zw') {
    gfPoly(g, [[x - 0.4 * r, y - 0.5 * r], [x + 0.4 * r, y - 0.5 * r], [x + 0.4 * r, y + 0.5 * r], [x - 0.4 * r, y + 0.5 * r]], S.cl);
    gfEll(g, x, y, 0.16 * r, 0.16 * r, S.tr, 0, 1);
  } else if (fc === 'he') {
    gfEll(g, x, y, 0.38 * r, 0.38 * r, gfMix(P.mt, 1.1));
    gfEll(g, x, y, 0.1 * r, 0.1 * r, P.plume || S.tr, 0, 1);
  } else {
    gfEll(g, x, y, 0.52 * r, 0.52 * r, P.wood);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 1;
    for (const d of [-0.2, 0.2]) {
      g.beginPath();
      g.moveTo(x + d * r, y - 0.48 * r);
      g.lineTo(x + d * r, y + 0.48 * r);
      g.stroke();
    }
    gfEll(g, x, y, 0.15 * r, 0.15 * r, gfMix(P.mt, 1.2), 0, 1);
  }
}
/* ---------- Gestalten ---------- */
/* Mensch von oben: Füße, Schultern, Arme, Schild/Waffe, Kopf */
function gfMan(g, r, s, fr) {
  const { w, fc, side, heavy } = s,
    P = GF_FAC[fc] || GF_FAC[''],
    S = GF_SIDE[side],
    F = GF_FOLK[fc] || GF_FOLK[''],
    walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    ranged = w === 'bow' || w === 'gun' || w === 'xbow',
    two = w === 'pike' || w === 'halb';
  /* Gestalt je Volk (48-gfx-folk): Zwerge klein und breit, Orks groß, Elfen schlank */
  g.save();
  g.scale(F.sc * gfLookSc(s), F.sc * gfLookSc(s));
  /* Füße */
  gfEll(g, -0.32 * r, 0.12 * r - walk * 0.42 * r, 0.16 * r, 0.24 * r, '#2a221e', 0, 1.2);
  gfEll(g, 0.32 * r, 0.12 * r + walk * 0.42 * r, 0.16 * r, 0.24 * r, '#2a221e', 0, 1.2);
  /* Umhang, Fell, Wappenrock hinten */
  gfFolkBack(g, r, s, P, S);
  /* Umhang der Stufe 3 (48-gfx-look) */
  gfLookBack(g, r, s, P, S);
  /* Rumpf (Seitenfarbe) mit Saum, Breite und Tiefe je Volk */
  const bw = (heavy ? F.sw + 0.1 : F.sw) * r,
    bd = (heavy ? F.sd + 0.06 : F.sd) * r;
  gfEll(g, 0, 0.05 * r, bw, bd, S.cl);
  g.strokeStyle = S.tr;
  g.lineWidth = r * 0.08;
  g.beginPath();
  g.ellipse(0, 0.05 * r, bw - 0.14 * r, bd - 0.14 * r, 0, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  if (heavy) gfEll(g, 0, 0.02 * r, bw * 0.55, bd * 0.7, gfMix(P.mt, 0.95), 0, 1.2);
  /* Schulterstücke, Dornen, Puffärmel */
  gfFolkShoulders(g, r, s, P, S, F);
  const hand = heavy ? P.mt : P.sk,
    arm = (fr === 1 ? -0.1 : fr === 2 ? 0.1 : 0) * r;
  /* linke Hand: Schild, Bogen, Zweithand */
  if (w === 'shield' || w === 'sspear') gfShield(g, r, fc, side, P);
  else if (w === 'bow') {
    /* Bogen größer: Schützen an der Silhouette erkennbar (48-gfx-look) */
    g.save();
    g.scale(LOOK.wsc.bow, LOOK.wsc.bow);
    gfWl(g, x => gfBow(x, r, fr === 5, P.wood));
    g.restore();
  }
  /* rechte Hand mit Waffe, Haltung je Bild */
  const [rot, fwd] = gfPose(w, fr);
  const hx = ranged || two || w === 'gun' ? 0.32 * r : (F.sw - 0.28) * r,
    hy = -0.32 * r + arm + fwd * r;
  if (w && w !== 'bow') {
    g.save();
    g.translate(hx, hy);
    /* Haltung je Waffenart schräg, damit Klinge, Axt, Büchse und Stange verschieden aussehen (48-gfx-look) */
    g.rotate(rot + (LOOK.wrot[w] || 0));
    /* Waffe größer, je Art (48-gfx-look) */
    g.scale(LOOK.wsc[w] || LOOK.wsc._, LOOK.wsc[w] || LOOK.wsc._);
    gfWl(g, x => gfWeapon(x, w, r, P, fr, fc, side));
    g.restore();
  }
  gfEll(g, hx, hy, 0.15 * r, 0.15 * r, hand, 0, 1.2);
  if (w === 'gun' || w === 'xbow' || two) gfEll(g, hx - 0.05 * r, hy - 0.5 * r, 0.14 * r, 0.14 * r, hand, 0, 1.2);
  else if (w !== 'shield' && w !== 'sspear' && w !== 'bow') gfEll(g, -(F.sw - 0.28) * r, -0.28 * r - arm, 0.15 * r, 0.15 * r, hand, 0, 1.2);
  /* Wurfäxte: zwei weitere am Gürtel */
  if (w === 'taxe') for (const k of [-0.35, 0.05]) gfPoly(g, [[k * r, 0.42 * r], [(k + 0.22) * r, 0.36 * r], [(k + 0.24) * r, 0.58 * r], [k * r, 0.56 * r]], gfMix(P.mt, 1.1), 1);
  /* Kopf je Volk (48-gfx-folk) */
  gfFolkHead(g, r, fc, side, P, heavy);
  /* Helmbusch der Stufe 2 und 3 (48-gfx-look) */
  gfLookHead(g, r, s, P, S);
  /* Zeichen der Gabe bei geheimen Abarten (48-gfx-rare) */
  if (s.mark) rkMark(g, r, s);
  g.restore();
}
/* Vierbeiner von oben (Pferd, Hund, Bär, Tiger): Körper, Hals/Kopf vorn, Schweif hinten, Beine im Schritt */
function gfQuad(g, r, s, fr, kind) {
  const P = GF_FAC[s.fc] || GF_FAC[''],
    S = GF_SIDE[s.side],
    walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    T = {
      horse: { col: s.hc || P.horse, bw: 0.6, bl: 1.4, nk: 0.6, hd: 0.3 },
      hound: { col: s.fc === 'or' ? '#5a3a2a' : '#7a6a58', bw: 0.42, bl: 0.95, nk: 0.32, hd: 0.26 },
      bear: { col: s.fc === 'zw' ? '#d88a30' : '#4e3626', bw: 0.72, bl: 1.05, nk: 0.15, hd: 0.36 },
      tiger: { col: '#d88a30', bw: 0.56, bl: 1.15, nk: 0.2, hd: 0.3 },
      boar: { col: '#5a4434', bw: 0.84, bl: 1.05, nk: 0.08, hd: 0.42 },
      wolf: { col: '#6e6a66', bw: 0.46, bl: 1.05, nk: 0.28, hd: 0.28 },
      /* Löwe: Hochelfen weiß, sonst sandfarben; Mähne um den Kopf */
      lion: { col: s.fc === 'he' ? '#ece4d2' : '#d4a050', bw: 0.6, bl: 1.2, nk: 0.18, hd: 0.32 },
      /* Greif: Löwenleib, Adlerhals und -kopf (Kopf unten bei kind === 'griffin') */
      griffin: { col: s.hc || '#b8925a', bw: 0.62, bl: 1.25, nk: 0.45, hd: 0.3 }
    }[kind],
    c = T.col;
  for (const [x, y, k] of [[-1, -0.62, 1], [1, -0.62, -1], [-1, 0.6, -1], [1, 0.6, 1]])
    gfEll(g, x * T.bw * 0.78 * r, (y * T.bl + k * walk * 0.22) * r, 0.14 * r, 0.24 * r, gfMix(c, 0.6), 0, 1.2);
  /* Schweif */
  gfStick(g, 0, T.bl * 0.9 * r, walk * 0.12 * r, (T.bl + (kind === 'horse' ? 0.35 : 0.45)) * r, r * (kind === 'horse' ? 0.2 : 0.1), gfMix(c, 0.7));
  gfEll(g, 0, 0, T.bw * r, T.bl * r, c);
  /* Schabracke bei Rittern */
  if (s.ride) {
    const big = s.heavy || s.fc === 'or' || s.fc === 'he';
    gfEll(g, 0, 0.1 * r, T.bw * (big ? 0.92 : 0.8) * r, T.bl * (big ? 0.72 : 0.5) * r, S.cl);
    gfStick(g, -T.bw * 0.85 * r, 0.1 * r, T.bw * 0.85 * r, 0.1 * r, r * 0.08, S.tr);
  }
  /* Keiler: borstiger Kamm auf dem Rücken */
  if (kind === 'boar') gfStick(g, 0, -T.bl * 0.85 * r, 0, T.bl * 0.7 * r, r * 0.16, gfMix(c, 0.55));
  if (kind === 'tiger')
    for (const y of [-0.5, -0.15, 0.2, 0.55]) gfStick(g, -0.4 * r, y * r, 0.4 * r, (y + 0.08) * r, r * 0.07, '#2a1a10');
  /* Kriegskeiler ohne Reiter: gepanzert (48-gfx-folk) */
  if (kind === 'boar' && !s.ride) gfBarding(g, r, s, T, c);
  /* Hals und Kopf */
  gfEll(g, 0, -(T.bl + T.nk * 0.6) * r, T.bw * 0.45 * r, T.nk * r + 0.1 * r, c);
  if (!s.ride) {
    gfEll(g, 0, -T.bl * 0.55 * r, T.bw * 0.95 * r, 0.22 * r, S.cl);
    gfStick(g, -T.bw * 0.8 * r, -T.bl * 0.55 * r, T.bw * 0.8 * r, -T.bl * 0.55 * r, r * 0.06, S.tr);
  }
  /* Mähne des Löwen: zottiger Kranz um den Kopf */
  if (kind === 'lion') {
    const my = -(T.bl + T.nk + T.hd * 0.6) * r,
      mc = s.fc === 'he' ? '#d8b060' : '#8a5a2a';
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      gfEll(g, Math.cos(a) * 0.36 * r, my + Math.sin(a) * 0.36 * r, 0.2 * r, 0.2 * r, mc, 0, 1);
    }
    gfEll(g, 0, my, 0.42 * r, 0.42 * r, mc, 0, 0);
  }
  gfEll(g, 0, -(T.bl + T.nk + T.hd * 0.8) * r, T.hd * 0.8 * r, T.hd * 1.15 * r, gfMix(c, 1.05));
  if (kind === 'horse') gfStick(g, 0, -(T.bl - 0.1) * r, 0, -(T.bl + T.nk) * r, r * 0.1, gfMix(c, 0.45));
  if (kind === 'griffin') {
    /* weißer Adlerkopf mit gelbem Hakenschnabel */
    const hy = -(T.bl + T.nk + T.hd * 0.8) * r;
    gfEll(g, 0, hy, T.hd * 0.95 * r, T.hd * 1.1 * r, '#f0ebe0');
    gfPoly(g, [[-0.12 * r, hy - T.hd * 0.9 * r], [0.12 * r, hy - T.hd * 0.9 * r], [0, hy - T.hd * 2 * r]], '#e0b030', 1.2);
    for (const k of [-1, 1]) gfEll(g, k * 0.14 * r, hy - 0.08 * r, 0.05 * r, 0.05 * r, '#111', 0, 0);
    return;
  }
  if (kind === 'boar') {
    const hy = -(T.bl + T.nk + T.hd * 1.55) * r;
    gfStick(g, -0.16 * r, hy + 0.12 * r, -0.3 * r, hy - 0.12 * r, r * 0.07, '#f2ead6');
    gfStick(g, 0.16 * r, hy + 0.12 * r, 0.3 * r, hy - 0.12 * r, r * 0.07, '#f2ead6');
  }
  else {
    gfEll(g, -T.hd * 0.6 * r, -(T.bl + T.nk + T.hd * 0.2) * r, 0.1 * r, 0.12 * r, gfMix(c, 0.7), 0, 1);
    gfEll(g, T.hd * 0.6 * r, -(T.bl + T.nk + T.hd * 0.2) * r, 0.1 * r, 0.12 * r, gfMix(c, 0.7), 0, 1);
  }
}
/* Streitwagen: zwei Pferde vorn, Wagenkasten mit Rädern dahinter, Lenker im Kasten */
function gfChariot(g, r, s, fr) {
  const P = GF_FAC[s.fc] || GF_FAC[''],
    S = GF_SIDE[s.side];
  g.translate(0, 0.25 * r);
  g.save();
  g.translate(0, -0.55 * r);
  for (const k of [-1, 1]) {
    g.save();
    g.translate(k * 0.62 * r, 0);
    g.scale(GF_BIG.chh, GF_BIG.chh);
    gfQuad(g, r, { ...s, ride: false }, fr, 'horse');
    g.restore();
  }
  g.restore();
  gfStick(g, 0, -0.2 * r, 0, 0.6 * r, r * 0.12, P.wood);
  for (const k of [-1, 1]) gfPoly(g, [[k * 0.62 * r, 0.55 * r], [k * 0.86 * r, 0.55 * r], [k * 0.86 * r, 1.3 * r], [k * 0.62 * r, 1.3 * r]], '#2a221e');
  gfPoly(g, [[-0.6 * r, 0.5 * r], [0.6 * r, 0.5 * r], [0.55 * r, 1.35 * r], [-0.55 * r, 1.35 * r]], S.cl);
  gfStick(g, -0.5 * r, 0.6 * r, 0.5 * r, 0.6 * r, r * 0.08, S.tr);
  g.save();
  g.translate(0, 0.95 * r);
  g.scale(GF_RIDE.r / GF_BIG.ch, GF_RIDE.r / GF_BIG.ch);
  gfMan(g, r, { ...s, heavy: false }, fr === 1 || fr === 2 ? 0 : fr);
  g.restore();
}
/* Kentaur: Pferdeleib, vorn der menschliche Oberkörper statt Hals und Kopf */
function gfCentaur(g, r, s, fr) {
  const c = '#7a5a3e',
    walk = fr === 1 ? 1 : fr === 2 ? -1 : 0;
  for (const [x, y, k] of [[-1, -0.55, 1], [1, -0.55, -1], [-1, 0.6, -1], [1, 0.6, 1]])
    gfEll(g, x * 0.5 * r, (y * 1.3 + 0.1 + k * walk * 0.22) * r, 0.14 * r, 0.24 * r, gfMix(c, 0.6), 0, 1.2);
  gfStick(g, 0, 1.25 * r, walk * 0.12 * r, 1.8 * r, r * 0.2, gfMix(c, 0.45));
  gfEll(g, 0, 0.2 * r, 0.6 * r, 1.35 * r, c);
  gfEll(g, 0, 0.25 * r, 0.54 * r, 0.45 * r, GF_SIDE[s.side].cl);
  g.save();
  g.translate(0, -0.75 * r);
  g.scale(GF_RIDE.r / GF_BIG.cen, GF_RIDE.r / GF_BIG.cen);
  gfMan(g, r, { ...s, heavy: false }, fr === 1 || fr === 2 ? 0 : fr);
  g.restore();
}
/* Flieger: Schwingen im Schlag (Bild 1/2), Leib, Reiter wenn bewaffnet */
function gfFly(g, r, s, fr) {
  const c = s.fc === 'de' ? '#e6e2ee' : '#8a6a4a',
    up = (fr === 1 ? 0.75 : fr === 2 ? 1.12 : 1) * GF_BIG.flw;
  for (const k of [-1, 1])
    gfPoly(
      g,
      [[k * 0.25 * r, -0.4 * r], [k * 2.05 * up * r, -0.55 * r], [k * 1.75 * up * r, 0.05 * r], [k * 1.2 * up * r, 0.35 * r], [k * 0.3 * r, 0.4 * r]],
      gfMix(c, 0.92)
    );
  gfStick(g, 0, 0.5 * r, 0, 1.2 * r, r * 0.22, gfMix(c, 0.8));
  gfEll(g, 0, 0, 0.45 * r, 0.75 * r, c);
  gfEll(g, 0, -0.95 * r, 0.24 * r, 0.3 * r, gfMix(c, 1.08));
  /* Geschirr in Seitenfarbe */
  gfEll(g, 0, 0.05 * r, 0.47 * r, 0.3 * r, GF_SIDE[s.side].cl);
  gfStick(g, -0.4 * r, 0.05 * r, 0.4 * r, 0.05 * r, r * 0.07, GF_SIDE[s.side].tr);
  if (s.w) {
    g.save();
    g.scale(GF_RIDE.r / GF_BIG.fly, GF_RIDE.r / GF_BIG.fly);
    gfMan(g, r, { ...s, heavy: false }, fr === 1 || fr === 2 ? 0 : fr);
    g.restore();
  }
}
/* Pegasus: Reitpferd mit Schwingen an den Schultern (Bild 1/2 Flügelschlag), Reiter wie bei der Reiterei */
function gfPegasus(g, r, s, fr) {
  const up = fr === 1 ? 0.78 : fr === 2 ? 1.1 : 1,
    W = GF_PEG.wg * up,
    c = gfMix(GF_PEG.col, 0.95),
    y0 = -0.75 * r;
  g.save();
  g.scale(GF_PEG.m, GF_PEG.m);
  g.translate(0, GF_RIDE.dy * r);
  for (const k of [-1, 1]) {
    gfPoly(g, [[k * 0.3 * r, y0 - 0.25 * r], [k * W * 0.55 * r, y0 - 0.55 * r], [k * W * r, y0 - 0.35 * r], [k * W * 0.92 * r, y0 + 0.15 * r], [k * W * 0.6 * r, y0 + 0.55 * r], [k * 0.3 * r, y0 + 0.5 * r]], c);
    for (const q of [0.45, 0.7]) gfStick(g, k * W * q * r, y0 - 0.3 * r, k * W * (q + 0.08) * r, y0 + 0.35 * r, r * 0.04, gfMix(c, 0.8));
  }
  gfQuad(g, r, { ...s, ride: true, hc: GF_PEG.col }, fr === 1 || fr === 2 ? 0 : fr, 'horse');
  g.translate(0, 0.28 * r);
  g.scale(GF_PEG.r / GF_PEG.m, GF_PEG.r / GF_PEG.m);
  gfMan(g, r, { ...s, heavy: false }, fr === 1 || fr === 2 ? 0 : fr);
  g.restore();
}
/* Geschütze: Kanone, Schleuder/Raketen (Rahmen mit Wurfarm), Skorpion (Bogen) */
function gfEngine(g, r, s, fr) {
  const P = GF_FAC[s.fc] || GF_FAC[''],
    S = GF_SIDE[s.side],
    wood = P.wood,
    rec = fr === 5 ? 0.3 * r : 0;
  if (s.b === 'cannon') {
    gfPoly(g, [[-0.42 * r, -0.3 * r], [0.42 * r, -0.3 * r], [0.34 * r, 1.25 * r], [-0.34 * r, 1.25 * r]], wood);
    for (const k of [-1, 1]) gfPoly(g, [[k * 0.48 * r, -0.2 * r], [k * 0.82 * r, -0.2 * r], [k * 0.82 * r, 0.7 * r], [k * 0.48 * r, 0.7 * r]], gfMix(wood, 0.7));
    gfStick(g, 0, 0.55 * r + rec, 0, -1.55 * r + rec, r * 0.42, s.fc === 'zw' ? '#b8893e' : '#4a4a4e');
    gfEll(g, 0, -1.55 * r + rec, 0.2 * r, 0.2 * r, '#111', 0, 0);
    gfPoly(g, [[-0.34 * r, 0.75 * r], [0.34 * r, 0.75 * r], [0.3 * r, 1.22 * r], [-0.3 * r, 1.22 * r]], S.cl);
  } else if (s.b === 'balli') {
    gfStick(g, 0, 1.1 * r, 0, -1.2 * r + (fr === 5 ? -0.25 * r : 0), r * 0.26, wood);
    g.lineWidth = r * 0.16;
    g.strokeStyle = '#111';
    g.beginPath();
    g.moveTo(-1.15 * r, -0.45 * r);
    g.quadraticCurveTo(0, -1.25 * r, 1.15 * r, -0.45 * r);
    g.stroke();
    g.lineWidth = r * 0.08;
    g.strokeStyle = P.mt;
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = '#ddd';
    g.beginPath();
    g.moveTo(-1.15 * r, -0.45 * r);
    g.lineTo(0, fr === 5 ? -0.85 * r : 0.25 * r);
    g.lineTo(1.15 * r, -0.45 * r);
    g.stroke();
    gfEll(g, 0, 0.8 * r, 0.22 * r, 0.22 * r, S.cl);
  } else {
    /* Rahmen mit Wurfarm: zurückgezogen, beim Schuss nach vorn geschlagen */
    for (const k of [-1, 1]) gfStick(g, k * 0.7 * r, -0.9 * r, k * 0.7 * r, 1.0 * r, r * 0.2, wood);
    gfStick(g, -0.7 * r, 0.75 * r, 0.7 * r, 0.75 * r, r * 0.18, wood);
    gfStick(g, -0.7 * r, -0.6 * r, 0.7 * r, -0.6 * r, r * 0.18, gfMix(wood, 0.85));
    const ay = fr === 5 ? -1.2 * r : 0.95 * r;
    gfStick(g, 0, 0.2 * r, 0, ay, r * 0.16, gfMix(wood, 1.15));
    gfEll(g, 0, ay, 0.24 * r, 0.24 * r, s.u === 'zRW' ? '#c04020' : '#555');
    gfPoly(g, [[-0.6 * r, 0.6 * r], [0.6 * r, 0.6 * r], [0.6 * r, 1.0 * r], [-0.6 * r, 1.0 * r]], S.cl);
    gfEll(g, 0, 0.2 * r, 0.16 * r, 0.16 * r, S.tr, 0, 1);
  }
}
/* Riese: großer Mensch mit Keule */
function gfGiant(g, r, s, fr) {
  gfMan(g, r, { ...s, w: s.w || 'hammer', heavy: false }, fr);
}

/* Reiterei: Maßstab des Reittiers und des Reiters im Bild */
const GF_RIDE = { m: 0.96, r: 0.53, dy: 0.42 };
/* Pegasus: Feldgröße folgt seinem weiteren Abstand (SPU in 11-units), darum kleinere Maßstäbe im Bild – auf dem Feld so groß
   wie ein Reitpferd (GF_RIDE), dazu Schwingen; wg = halbe Spannweite im Maßstab des Pferdes */
const GF_PEG = { m: 0.55, r: 0.3, wg: 3.1, col: '#ece8f2' };
/* Maßstab im Bild je Körper: Streitwagen (Gespann ch, Pferde chh), Kentaur, Flieger (Leib fly, Spannweite flw), Tiere je Art.
   Menschen auf Wagen, Kentaur und Flieger sind so groß wie Reiter (GF_RIDE.r). */
const GF_BIG = { ch: 0.86, chh: 0.9, cen: 0.86, fly: 0.9, flw: 0.75, beast: { bear: 1, tiger: 1, hound: 0.86, wolf: 0.9, boar: 1, lion: 1 } };
/* Ein Bild malen (ohne Schatten, der kommt in gfShade dazu); fr 6 = gefallen (liegend, dunkler) */
function gfPaint(g, s, fr) {
  const S = GF_PX / GF_SPAN,
    r = S / 2;
  g.save();
  g.translate(GF_PX / 2, GF_PX / 2);
  const dead = fr === 6,
    f = dead ? 0 : fr;
  if (dead) {
    g.rotate(1.35);
    g.scale(1, 0.8);
  }
  g.save();
  /* neue Völker zeichnen eigene Gestalten (Hirsche, Kröten, Krähen, Baumriesen …) selbst (19-volk-*.js) */
  /* seltene Einheiten haben eigene Figuren (48-gfx-rare). Geheime Abarten (19-rare-combo, Feld gift): mit Fähigkeit,
     Wert oder Zusatzplatz als gewöhnliche Kombination mit Zeichen der Gabe (rkSecret), als neue Truppengattung mit der
     Figur ihrer seltenen Einheit */
  s = rkSecret(s);
  RMK.hit = 0;
  /* Anführer eines neutralen Heeres: größer, Umhang und Standarte (48-gfx-neutral.js) */
  NGF.hit = 0;
  if (s.lead && s.b !== 'giant') g.scale(NGF.lead.sc, NGF.lead.sc);
  const RF0 = RFIG[s.u] || RFIG[(U[s.u] || {}).gift];
  if (RF0 && RF0(g, r, s, f)) s = { ...s, done: 1 };
  const VX = typeof VOLK !== 'undefined' && VOLK[s.fc] && VOLK[s.fc].gfx;
  if (!s.done && VX && VX.paint && VX.paint(g, r, s, f)) s = { ...s, done: 1 };
  if (!s.done) switch (s.b) {
    case 'cav':
      if (s.mount === 'chariot') {
        g.scale(GF_BIG.ch, GF_BIG.ch);
        gfChariot(g, r, s, f);
      } else if (s.mount === 'centaur') {
        g.scale(GF_BIG.cen, GF_BIG.cen);
        gfCentaur(g, r, s, f);
      } else {
        /* Reittier deutlich größer als ein Mann (GF_RIDE.m), der Reiter bleibt etwa so groß wie Fußvolk (GF_RIDE.r) */
        g.scale(GF_RIDE.m, GF_RIDE.m);
        /* langes Pferd: etwas nach hinten, damit Kopf und Schweif ins Bild passen */
        if (s.mount === 'horse') g.translate(0, GF_RIDE.dy * r);
        gfQuad(g, r, { ...s, ride: true }, f, s.mount);
        /* Reiter etwas weiter hinten, damit Kopf und Hals des Reittiers sichtbar bleiben */
        g.translate(0, 0.28 * r);
        g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
        gfMan(g, r, { ...s, heavy: s.heavy || s.fc === 'or' }, f === 1 || f === 2 ? 0 : f);
      }
      break;
    case 'beast': {
      /* Tierfigur: Löwe nach Namen, sonst fest im Profil (bk, z. B. Kriegskeiler) oder aus dem Symbol */
      const u = U[s.u] || {},
        k = /löwe/i.test(u.n || '') ? 'lion' : u.bk || (/bear/.test(s.sym) ? (s.u === 'zTI' ? 'tiger' : 'bear') : 'hound'),
        m = GF_BIG.beast[k] || 1;
      g.scale(m, m);
      gfQuad(g, r, s, f, k);
      break;
    }
    case 'fly':
      if (s.mount === 'pegasus') {
        gfPegasus(g, r, s, f);
        break;
      }
      /* Greifenreiter (48-gfx-rare) */
      if (s.mount === 'griffin') {
        rkGriffin(g, r, s, f);
        break;
      }
      g.scale(GF_BIG.fly, GF_BIG.fly);
      gfFly(g, r, s, f);
      break;
    case 'cannon':
    case 'cata':
    case 'balli':
      g.scale(0.8, 0.8);
      gfEngine(g, r, s, f);
      break;
    case 'giant':
      /* Minotauren: eigene Gestalt (48-gfx-folk) */
      if (/minotaur/i.test((U[s.u] || {}).n || '')) gfMinotaur(g, r, s, f);
      else gfGiant(g, r, s, f);
      break;
    default:
      gfMan(g, r, s, f);
  }
  /* Zeichen der Gabe, wenn keine Mannsfigur es schon auf den Rücken gemalt hat (Wesen, Geschütze) */
  if (s.mark && !RMK.hit) rkMark(g, r, s, 0.2, 1.3);
  if (s.lead && !NGF.hit) gfLeadLate(g, r, s);
  g.restore();
  gfLight(g, r);
  if (dead) {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(30,20,16,.35)';
    g.fillRect(-GF_PX, -GF_PX, GF_PX * 2, GF_PX * 2);
  }
  g.restore();
}

/* Reittier der Reiterei: aus Symbol und Name; Orks reiten Keiler */
function gfMount(t, u, fc, sym) {
  if (/wheel/.test(sym) || /wagen/i.test(u.n || '')) return 'chariot';
  if (/kentaur/i.test(u.n || '')) return 'centaur';
  /* Orks reiten immer Keiler – auch mit Wolfs- oder Bärensymbol (Königliche Jagd, 10.12.) */
  if (fc === 'or') return 'boar';
  if (/wolf/.test(sym)) return 'wolf';
  if (/bear/.test(sym) || /bär/i.test(u.n || '')) return 'bear';
  if (fc === 'or') return 'boar';
  return 'horse';
}
/* Bilder einer Kombination (einmal gemalt, geteilt). Liefert Array von GF_N Texturen. */
/* v: Abart der Figur – 'L' = Anführer eines neutralen Heeres (48-gfx-neutral.js) */
function gfFrames(t, side, v) {
  const u = U[t] || {},
    b = bodyOf(t),
    w = b === 'cannon' || b === 'cata' || b === 'balli' ? '' : gfWpn(t),
    fc = u.cre ? '' : u.fac || '',
    sym = String(u.sym || u.icon || ''),
    mount = b === 'cav' ? gfMount(t, u, fc, sym) : b === 'fly' && /pegasus/i.test(u.n || '') ? 'pegasus' : b === 'fly' && /greif/i.test(u.n || '') ? 'griffin' : '',
    /* eigene Figur (RFIG) → eigener Eintrag im Speicher; sonst bekam z. B. die Königliche Jagd das Bild des Großen
       Ritterordens, wenn der zuerst gezeichnet wurde (10.12.) */
    key = [b, w, fc, side, b === 'beast' || b === 'cata' || b === 'giant' || u.rare || RFIG[t] || (typeof VOLK !== 'undefined' && VOLK[fc]) ? t : '', mount, gfLookKey(t), v || ''].join('|');
  let F = GF.tex.get(key);
  if (F) return F;
  const s = { b, w, fc, side, sym, u: t, mount, heavy: b === 'hvy' || (b === 'cav' && (u.arm || 0) >= 2), lead: v === 'L' ? 1 : 0 },
    c = document.createElement('canvas');
  c.width = GF_PX * GF_N;
  c.height = GF_PX;
  const g = c.getContext('2d'),
    /* Waffenebene (gfWl): dieselben Waffen noch einmal, für die dünne Kontur */
    wc = document.createElement('canvas');
  wc.width = c.width;
  wc.height = c.height;
  const wl = wc.getContext('2d');
  GF.wl = wl;
  try {
    for (let i = 0; i < GF_N; i++) {
      g.save();
      wl.save();
      wl.beginPath();
      wl.rect(i * GF_PX, 0, GF_PX, GF_PX);
      wl.clip();
      g.translate(i * GF_PX, 0);
      g.beginPath();
      g.rect(0, 0, GF_PX, GF_PX);
      g.clip();
      gfPaint(g, s, i);
      wl.restore();
      g.restore();
    }
  } finally {
    GF.wl = null;
  }
  /* Geschütze werden auf dem Feld viel größer gezogen: dünnere Kontur und knapperer Schatten im Bild, damit sie nicht klobig wirken */
  const eng = b === 'cannon' || b === 'cata' || b === 'balli',
    ol = eng ? GF_OL_SIEGE : RFOL[t] || (mount === 'pegasus' || mount === 'griffin' ? GF_OL_PEG : b === 'cav' ? GF_OL_RIDE : GF_OL),
    oc = gfShade(c, gfOutline(c, GF_PX, GF_N, ol, undefined, wc), GF_PX, GF_N, [6], eng ? 0.4 : 1),
    src = PIXI.Texture.from(oc).source;
  F = [];
  for (let i = 0; i < GF_N; i++) F.push(new PIXI.Texture({ source: src, frame: new PIXI.Rectangle(i * GF_PX, 0, GF_PX, GF_PX) }));
  F.key = key;
  F.canvas = oc;
  F.spec = s; /* für den Waffenschein (48-gfx-glow: Bild mit und ohne Waffe) */
  GF.tex.set(key, F);
  return F;
}
/* Deutliche dunkle Außenlinie um jede Figur (auch die Gefallenen): Umriss in 12 Richtungen versetzt, eingefärbt,
   die Figur darüber. Je Bild mit Ausschnitt, damit nichts ins Nachbarbild blutet. Stärke GF_OL in Bildpunkten der Textur. */
const GF_OL = 5,
  /* Waffen (Waffenebene aus gfWl): dünne Kontur, damit Schäfte und Klingen schlank bleiben (10.12.) */
  GF_OL_W = 1.5,
  GF_OL_SIEGE = 1 /* Geschütze */,
  GF_OL_RIDE = 3 /* Reiterei: großes Bild, sonst wirkt die Kontur dick */,
  GF_OL_PEG = 2 /* Pegasus: noch größer gezogen */;
/* wc (Waffenebene): die Waffen bekommen nur GF_OL_W – der Rumpf wird ohne sie umrandet, die Waffen für sich dünn */
function gfOutline(c, px, n, ol = GF_OL, col = 'rgba(16,10,6,.92)', wc = null) {
  const o = document.createElement('canvas');
  o.width = c.width;
  o.height = c.height;
  const g = o.getContext('2d');
  let body = c;
  if (wc) {
    body = document.createElement('canvas');
    body.width = c.width;
    body.height = c.height;
    const bg = body.getContext('2d');
    bg.drawImage(c, 0, 0);
    bg.globalCompositeOperation = 'destination-out';
    bg.drawImage(wc, 0, 0);
  }
  const stamp = (src, w) => {
    for (let i = 0; i < n; i++) {
      g.save();
      g.beginPath();
      g.rect(i * px, 0, px, c.height);
      g.clip();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.drawImage(src, i * px, 0, px, c.height, i * px + Math.cos(a) * w, Math.sin(a) * w, px, c.height);
      }
      g.restore();
    }
  };
  stamp(body, ol);
  if (wc) stamp(wc, Math.min(ol, GF_OL_W));
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = col;
  g.fillRect(0, 0, o.width, o.height);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(c, 0, 0);
  return o;
}
/* Bodenschatten aus dem Umriss der Figur: Silhouette dunkel, weich gestreut (Stempel im Kreis), leicht nach hinten
   versetzt, unter die umrandete Figur gelegt. So hat ein Reiter einen länglichen Schatten statt eines runden Flecks,
   und die Kontur umläuft nur die Figur. skip = Bilder ohne Schatten (Gefallene), k = Streuung (Geschütze knapper). */
const GF_SH = { a: 0.07, rad: [3, 6, 9], dy: 3 };
function gfShade(c, oc, px, n, skip = [], k = 1) {
  const sil = document.createElement('canvas');
  sil.width = c.width;
  sil.height = c.height;
  const sg = sil.getContext('2d');
  sg.drawImage(c, 0, 0);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#000';
  sg.fillRect(0, 0, sil.width, sil.height);
  const o = document.createElement('canvas');
  o.width = c.width;
  o.height = c.height;
  const g = o.getContext('2d');
  for (let i = 0; i < n; i++) {
    if (skip.includes(i)) continue;
    g.save();
    g.beginPath();
    g.rect(i * px, 0, px, c.height);
    g.clip();
    g.globalAlpha = GF_SH.a;
    g.drawImage(sil, i * px, 0, px, c.height, i * px, GF_SH.dy * k, px, c.height);
    for (const rd of GF_SH.rad)
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2 + rd;
        g.drawImage(sil, i * px, 0, px, c.height, i * px + Math.cos(a) * rd * k, (GF_SH.dy + Math.sin(a) * rd) * k, px, c.height);
      }
    g.restore();
  }
  g.globalAlpha = 1;
  g.drawImage(oc, 0, 0);
  return o;
}
/* Für Tests und Vorschau (Konsole, Bildbögen): alle Bilder einer Einheit als Canvas */
const gfSheet = (t, side) => gfFrames(t, side).canvas;
