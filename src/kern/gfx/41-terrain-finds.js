/* Autobattler · Fundstücke: kleine Einzelheiten zum Entdecken im Gelände (nur Bild, keine Spielwirkung).
   Hexenringe, Maulwurfshügel, Baumstümpfe, verlorene Schilde, Wagenräder, Vogelscheuchen, Bienenkörbe, Heuhaufen,
   Feuerstellen, Steinmännchen, Seerosen, Ruderboote, Stege, Schneemänner, Tierschädel … – je Landschaft passend.
   Neues Fundstück: Eintrag in FINDS mit
     k   Name (nur zur Übersicht),
     b   Landschaften (Liste) oder '*' für alle,
     w   Gewicht (wie oft im Vergleich zu den anderen),
     ok  (C, x, y) → darf es hier liegen? (C = Ortshilfen, siehe paintFinds),
     d   (g, x, y, r, P, C) → zeichnen; x, y in Schritten, r ∈ [0,1) fester Zufall, P = Bildpunkte je Schritt.
   Platz: Raster von FIND_GRID Schritten mit Versatz; je Feld mit FIND_P eine Chance. Alles aus festen Zufallswerten –
   jede Karte zeigt immer dieselben Fundstücke. Licht von oben links, Schatten nach unten rechts. */
const FIND_GRID = 5,
  FIND_P = 0.13,
  /* mit Grafik-Engine: jedes Fundstück als eigenes, fein aufgelöstes Bild (FIND_PX Bildpunkte je Schritt, Rand FIND_B
     Schritte um die Mitte) – im Kartenbild (4 Bildpunkte je Schritt) wären es nur Krümel; beim Heranzoomen bleibt es scharf */
  FIND_PX = 20,
  FIND_B = 4.5,
  /* alles etwas größer als ganz echt, damit man es beim Heranzoomen erkennt */
  FIND_K = 1.3,
  FIND_GAP = 40,
  FIND_MAX = 3;

/* kleine Zeichenhilfen (Maße in Schritten) */
const fdC = (g, x, y, r, col, P) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x * P, y * P, r * P, 0, 7);
  g.fill();
};
const fdE = (g, x, y, rx, ry, a, col, P) => {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x * P, y * P, rx * P, ry * P, a, 0, 7);
  g.fill();
};
const fdL = (g, x1, y1, x2, y2, w, col, P) => {
  g.strokeStyle = col;
  g.lineWidth = w * P;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1 * P, y1 * P);
  g.lineTo(x2 * P, y2 * P);
  g.stroke();
};
const SHD = 'rgba(20,14,8,.35)';
const GREEN = ['gras', 'bluete', 'steppe', 'herbst', 'heide'];

const FINDS = [
  {
    k: 'Hexenring',
    b: GREEN,
    w: 1.5,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      const n = 9 + ((r * 5) | 0),
        R = 1 + r * 0.7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + r * 3,
          mx = x + Math.cos(a) * R,
          my = y + Math.sin(a) * R * 0.9;
        fdC(g, mx + 0.06, my + 0.08, 0.2, SHD, P);
        fdC(g, mx, my, 0.18, r > 0.6 ? '#b03a2a' : '#e8dcc0', P);
        if (r > 0.6) fdC(g, mx - 0.05, my - 0.05, 0.05, '#f4f0e8', P);
      }
    }
  },
  {
    k: 'Maulwurfshügel',
    b: GREEN,
    w: 1.5,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      for (let i = 0; i < 4 + ((r * 4) | 0); i++) {
        const mx = x + Math.cos(i * 2.4 + r * 9) * (0.6 + i * 0.35),
          my = y + Math.sin(i * 2.4 + r * 9) * (0.6 + i * 0.3);
        fdC(g, mx + 0.08, my + 0.1, 0.34, SHD, P);
        fdC(g, mx, my, 0.3, '#6a4a2c', P);
        fdC(g, mx - 0.08, my - 0.08, 0.14, '#8a6440', P);
      }
    }
  },
  {
    k: 'Baumstumpf',
    b: ['gras', 'bluete', 'herbst', 'heide', 'winter', 'steppe'],
    w: 4,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P, C) => {
      const s = 0.45 + r * 0.25;
      fdC(g, x + 0.12, y + 0.15, s + 0.05, SHD, P);
      fdC(g, x, y, s, '#5a4028', P);
      fdC(g, x, y, s * 0.8, C.snow ? '#eef2f4' : '#c8a070', P);
      g.strokeStyle = 'rgba(110,76,40,.7)';
      g.lineWidth = 0.05 * P;
      g.beginPath();
      g.arc(x * P, y * P, s * 0.45 * P, 0, 7);
      g.stroke();
      if (r > 0.5) fdL(g, x + s * 0.7, y + s * 0.3, x + s * 2.2, y + s * 0.9, 0.12, '#5a4028', P);
    }
  },
  {
    k: 'Ameisenhaufen',
    b: ['gras', 'herbst', 'heide', 'steppe'],
    w: 2,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P) => {
      fdC(g, x + 0.1, y + 0.12, 0.65, SHD, P);
      fdC(g, x, y, 0.6, '#7a5a36', P);
      fdC(g, x - 0.12, y - 0.12, 0.35, '#9a7648', P);
      for (let i = 0; i < 6; i++) fdC(g, x + Math.cos(i * 1.7) * 0.4, y + Math.sin(i * 2.3) * 0.4, 0.04, '#2a1a0e', P);
    }
  },
  {
    k: 'Verlorener Schild',
    b: '*',
    w: 1.4,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      const col = ['#8a2c24', '#2c4a7a', '#6a6a2a', '#3a5a3a'][(r * 4) | 0];
      fdC(g, x + 0.08, y + 0.1, 0.5, SHD, P);
      fdC(g, x, y, 0.45, '#7a6a50', P);
      fdC(g, x, y, 0.38, col, P);
      fdC(g, x, y, 0.12, '#c0b8a0', P);
      /* Speer daneben */
      fdL(g, x + 0.4, y + 0.6, x + 2.2, y - 0.4 + r, 0.09, '#6a5034', P);
      fdL(g, x + 2.2, y - 0.4 + r, x + 2.5, y - 0.55 + r, 0.12, '#a0a4a8', P);
    }
  },
  {
    k: 'Wagenrad',
    b: '*',
    w: 1.2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdC(g, x + 0.1, y + 0.12, 0.7, SHD, P);
      g.strokeStyle = '#5a4028';
      g.lineWidth = 0.14 * P;
      g.beginPath();
      g.arc(x * P, y * P, 0.6 * P, 0, 7);
      g.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * 0.785 + r;
        fdL(g, x - Math.cos(a) * 0.55, y - Math.sin(a) * 0.55, x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.55, 0.07, '#6a5034', P);
      }
      fdC(g, x, y, 0.14, '#4a3420', P);
      if (r > 0.5) {
        /* Karrenbrett daneben */
        g.save();
        g.translate((x + 1.4) * P, (y + 0.5) * P);
        g.rotate(r * 2);
        g.fillStyle = SHD;
        g.fillRect(-0.9 * P + 2, -0.3 * P + 2, 1.8 * P, 0.6 * P);
        g.fillStyle = '#7a5a3a';
        g.fillRect(-0.9 * P, -0.3 * P, 1.8 * P, 0.6 * P);
        g.fillStyle = 'rgba(40,26,14,.5)';
        g.fillRect(-0.9 * P, -0.02 * P, 1.8 * P, 0.05 * P);
        g.restore();
      }
    }
  },
  {
    k: 'Alte Feuerstelle',
    b: '*',
    w: 1.6,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      fdC(g, x, y, 0.6, C.snow ? '#9a9a9a' : '#3a3430', P);
      fdC(g, x - 0.1, y, 0.3, '#1e1a18', P);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        fdC(g, x + Math.cos(a) * 0.72 + 0.05, y + Math.sin(a) * 0.72 + 0.06, 0.18, SHD, P);
        fdC(g, x + Math.cos(a) * 0.72, y + Math.sin(a) * 0.72, 0.16, '#8a8478', P);
      }
      fdL(g, x - 0.3, y + 0.1, x + 0.3, y - 0.15, 0.1, '#2a1e14', P);
      /* Sitzstamm */
      if (r > 0.4) {
        fdL(g, x + 1.2, y - 0.8, x + 1.6, y + 0.6, 0.38, SHD, P);
        fdL(g, x + 1.1, y - 0.9, x + 1.5, y + 0.5, 0.32, '#6a5038', P);
      }
    }
  },
  {
    k: 'Vogelscheuche',
    b: ['gras', 'bluete', 'herbst', 'heide', 'steppe'],
    w: 4,
    ok: C => C.open && C.nearField,
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.4, y + 0.6, 1.1, 0.35, 0.5, SHD, P);
      fdL(g, x - 0.9, y, x + 0.9, y, 0.14, '#6a5034', P);
      fdC(g, x, y, 0.42, '#7a5a3c', P);
      fdC(g, x, y - 0.05, 0.3, '#c8a050', P);
      fdC(g, x - 0.06, y - 0.12, 0.12, '#e0c070', P);
      fdC(g, x - 0.95, y, 0.12, '#c8a050', P);
      fdC(g, x + 0.95, y, 0.12, '#c8a050', P);
      /* Krähe auf dem Arm */
      if (r > 0.6) fdE(g, x + 0.7, y - 0.1, 0.2, 0.12, 0.3, '#1a1a1e', P);
    }
  },
  {
    k: 'Heuhaufen',
    b: ['gras', 'steppe', 'herbst', 'bluete'],
    w: 3,
    ok: C => C.open && (C.nearField || C.nearV),
    d: (g, x, y, r, P) => {
      for (let i = 0; i < 1 + ((r * 2) | 0); i++) {
        const hx = x - 0.6 + i * 1.5,
          hy = y + (i % 2) * 0.8;
        fdC(g, hx + 0.2, hy + 0.25, 0.75, SHD, P);
        fdC(g, hx, hy, 0.7, '#c8a44a', P);
        fdC(g, hx - 0.15, hy - 0.15, 0.4, '#dcbc62', P);
        fdC(g, hx - 0.25, hy - 0.25, 0.12, '#ecd88a', P);
      }
    }
  },
  {
    k: 'Bienenkörbe',
    b: ['gras', 'bluete', 'herbst', 'heide'],
    w: 3,
    ok: C => C.open && (C.nearV || C.nearField),
    d: (g, x, y, r, P) => {
      fdL(g, x - 0.7, y + 0.45, x + 1.5, y + 0.45, 0.16, '#6a5034', P);
      for (let i = 0; i < 3; i++) {
        const bx = x - 0.4 + i * 0.8;
        fdC(g, bx + 0.08, y + 0.1, 0.36, SHD, P);
        fdC(g, bx, y, 0.32, '#b08a40', P);
        g.strokeStyle = 'rgba(90,64,24,.7)';
        g.lineWidth = 0.04 * P;
        g.beginPath();
        g.arc(bx * P, y * P, 0.2 * P, 0, 7);
        g.stroke();
        fdC(g, bx - 0.05, y - 0.06, 0.07, '#e0c070', P);
      }
    }
  },
  {
    k: 'Grenzstein',
    b: '*',
    w: 1.5,
    ok: C => C.open,
    d: (g, x, y, r, P, C) => {
      g.fillStyle = SHD;
      g.fillRect((x - 0.25) * P + 2, (y - 0.35) * P + 2, 0.5 * P, 0.7 * P);
      g.fillStyle = C.sand ? '#b08860' : '#9a948a';
      g.fillRect((x - 0.25) * P, (y - 0.35) * P, 0.5 * P, 0.7 * P);
      g.fillStyle = C.snow ? '#f4f6f8' : '#bcb6aa';
      g.fillRect((x - 0.25) * P, (y - 0.35) * P, 0.5 * P, 0.18 * P);
      fdL(g, x - 0.1, y, x + 0.1, y, 0.05, '#5a544c', P);
    }
  },
  {
    k: 'Holzstapel',
    b: ['gras', 'herbst', 'heide', 'winter', 'bluete'],
    w: 2,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P, C) => {
      g.save();
      g.translate(x * P, y * P);
      g.rotate((r - 0.5) * 0.8);
      g.fillStyle = SHD;
      g.fillRect(-1 * P + 2, -0.5 * P + 2, 2 * P, 1 * P);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#6a4c30';
        g.fillRect(-1 * P, (-0.5 + i * 0.25) * P, 2 * P, 0.22 * P);
        g.fillStyle = '#c09a68';
        g.beginPath();
        g.arc(-1 * P, (-0.39 + i * 0.25) * P, 0.11 * P, 0, 7);
        g.fill();
      }
      if (C.snow) {
        g.fillStyle = 'rgba(244,248,250,.9)';
        g.fillRect(-1 * P, -0.5 * P, 2 * P, 0.15 * P);
      }
      g.restore();
    }
  },
  {
    k: 'Hochsitz',
    b: ['gras', 'herbst', 'heide', 'winter'],
    w: 1,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.9, y + 1.1, 0.9, 0.5, 0.5, SHD, P);
      for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) fdC(g, x + a, y + b, 0.09, '#4a3420', P);
      g.fillStyle = '#7a5a3a';
      g.fillRect((x - 0.45) * P, (y - 0.45) * P, 0.9 * P, 0.9 * P);
      g.fillStyle = '#5a4028';
      g.fillRect((x - 0.55) * P, (y - 0.55) * P, 1.1 * P, 0.22 * P);
      fdL(g, x, y + 0.45, x + 0.2 * (r - 0.5), y + 1.6, 0.08, '#6a5034', P);
    }
  },
  {
    k: 'Steinmännchen',
    b: '*',
    w: 3,
    ok: C => C.open && C.h > 0.45,
    d: (g, x, y, r, P, C) => {
      fdC(g, x + 0.15, y + 0.2, 0.5, SHD, P);
      const cols = C.sand ? ['#a07048', '#b88458', '#cc9a6c'] : ['#7c766a', '#948e80', '#b0aa9c'];
      fdC(g, x, y, 0.45, cols[0], P);
      fdC(g, x - 0.05, y - 0.06, 0.32, cols[1], P);
      fdC(g, x - 0.09, y - 0.1, 0.19, cols[2], P);
      if (C.snow) fdC(g, x - 0.1, y - 0.12, 0.12, '#f4f8fa', P);
    }
  },
  {
    k: 'Windgebeugter Baum',
    b: ['gras', 'heide', 'steppe', 'herbst', 'bluete'],
    w: 2,
    ok: C => C.open && C.h > 0.4,
    d: (g, x, y, r, P, C) => {
      const L = TREES[C.bio] || TREES.gras;
      fdE(g, x + 1, y + 1.1, 1.3, 0.8, 0.6, 'rgba(10,22,8,.3)', P);
      fdL(g, x - 0.4, y + 0.4, x + 0.5, y - 0.2, 0.18, '#4a3420', P);
      taTree(g, { x: x + 0.4, y: y - 0.2, s: 1.1, c: L[0].c[0], r, sp: { k: 'akazie' } }, P, false);
    }
  },
  {
    k: 'Seerosen',
    b: ['gras', 'bluete', 'herbst', 'heide', 'steppe'],
    w: 6,
    ok: C => C.water && C.d < 0.9 && !C.river,
    d: (g, x, y, r, P) => {
      for (let i = 0; i < 5 + ((r * 5) | 0); i++) {
        const lx = x + Math.cos(i * 2.3 + r * 7) * (0.4 + i * 0.25),
          ly = y + Math.sin(i * 2.3 + r * 7) * (0.4 + i * 0.22),
          s = 0.3 + ((i * 7) % 3) * 0.06;
        g.fillStyle = i % 2 ? '#4a8a3c' : '#5a9a44';
        g.beginPath();
        g.moveTo(lx * P, ly * P);
        g.arc(lx * P, ly * P, s * P, 0.4 + i, 6 + i);
        g.closePath();
        g.fill();
        if (i % 3 === 0) fdC(g, lx, ly, 0.1, r > 0.5 ? '#f4f0f4' : '#f0b0c8', P);
      }
    }
  },
  {
    k: 'Ruderboot',
    b: ['gras', 'bluete', 'herbst', 'heide', 'steppe', 'wueste'],
    w: 4,
    ok: C => C.shore,
    d: (g, x, y, r, P, C) => {
      g.save();
      g.translate(x * P, y * P);
      g.rotate(C.sa);
      g.fillStyle = 'rgba(10,30,40,.35)';
      g.beginPath();
      g.ellipse(0.2 * P, 0.3 * P, 1.3 * P, 0.5 * P, 0, 0, 7);
      g.fill();
      g.fillStyle = '#5a3c22';
      g.beginPath();
      g.ellipse(0, 0, 1.25 * P, 0.48 * P, 0, 0, 7);
      g.fill();
      g.fillStyle = '#8a6440';
      g.beginPath();
      g.ellipse(0, 0, 1.05 * P, 0.34 * P, 0, 0, 7);
      g.fill();
      for (const bx of [-0.4, 0.3]) {
        g.fillStyle = '#5a3c22';
        g.fillRect((bx - 0.05) * P, -0.34 * P, 0.12 * P, 0.68 * P);
      }
      g.strokeStyle = '#6a5034';
      g.lineWidth = 0.07 * P;
      g.beginPath();
      g.moveTo(-0.2 * P, -0.2 * P);
      g.lineTo(0.5 * P, -0.9 * P);
      g.stroke();
      g.restore();
    }
  },
  {
    k: 'Steg',
    b: ['gras', 'bluete', 'herbst', 'heide', 'winter', 'steppe'],
    w: 3,
    ok: C => C.shore && !C.river,
    d: (g, x, y, r, P, C) => {
      g.save();
      g.translate(x * P, y * P);
      g.rotate(C.sa);
      g.fillStyle = 'rgba(10,30,40,.3)';
      g.fillRect(-1.6 * P + 3, -0.4 * P + 3, 3 * P, 0.8 * P);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = i % 2 ? '#8a6a46' : '#7a5c3c';
        g.fillRect((-1.6 + i * 0.43) * P, -0.4 * P, 0.4 * P, 0.8 * P);
      }
      for (const px of [-1.5, 1.2]) for (const py of [-0.45, 0.45]) fdC(g, px, py, 0.1, '#4a3420', 1 * P);
      g.restore();
    }
  },
  {
    k: 'Schneemann',
    b: ['winter'],
    w: 1.2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdC(g, x + 0.2, y + 0.25, 0.6, 'rgba(80,100,120,.3)', P);
      fdC(g, x, y, 0.55, '#f6f8fa', P);
      fdC(g, x - 0.05, y - 0.05, 0.36, '#ffffff', P);
      fdC(g, x - 0.08, y - 0.1, 0.06, '#1a1a1a', P);
      fdL(g, x - 0.08, y - 0.06, x + 0.18, y + 0.05, 0.06, '#e07020', P);
      fdL(g, x - 0.5, y + 0.1, x - 0.9, y - 0.2, 0.06, '#5a4028', P);
      fdL(g, x + 0.5, y + 0.1, x + 0.9, y + 0.3, 0.06, '#5a4028', P);
      fdL(g, x - 0.3, y + 0.25, x + 0.3, y + 0.25, 0.1, '#b03030', P);
    }
  },
  {
    k: 'Eisloch mit Angel',
    b: ['winter'],
    w: 3,
    ok: C => C.water && C.d > 0.3,
    d: (g, x, y, r, P) => {
      fdE(g, x, y, 0.5, 0.4, 0, '#2a4a64', P);
      fdE(g, x - 0.05, y - 0.05, 0.38, 0.28, 0, '#3a6a8a', P);
      fdL(g, x + 0.4, y + 0.3, x + 1.6, y + 1.2, 0.07, '#6a5034', P);
      fdL(g, x, y, x + 0.4, y + 0.3, 0.02, 'rgba(240,240,240,.8)', P);
      fdC(g, x + 1.9, y + 1.4, 0.3, '#6a5a4a', P);
    }
  },
  {
    k: 'Schlitten',
    b: ['winter'],
    w: 1.2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      g.save();
      g.translate(x * P, y * P);
      g.rotate(r * 3);
      g.fillStyle = 'rgba(80,100,120,.3)';
      g.fillRect(-0.6 * P + 2, -0.9 * P + 2, 1.2 * P, 1.8 * P);
      g.fillStyle = '#7a5a3a';
      g.fillRect(-0.55 * P, -0.8 * P, 1.1 * P, 1.6 * P);
      g.strokeStyle = '#3a3a40';
      g.lineWidth = 0.08 * P;
      g.beginPath();
      g.moveTo(-0.6 * P, 0.9 * P);
      g.lineTo(-0.6 * P, -1.1 * P);
      g.moveTo(0.6 * P, 0.9 * P);
      g.lineTo(0.6 * P, -1.1 * P);
      g.stroke();
      g.restore();
      /* Kufenspur */
      for (let i = 1; i < 4; i++) fdC(g, x - i * 0.6 * Math.cos(r * 3 - 1.57), y - i * 0.6 * Math.sin(r * 3 - 1.57), 0.05, 'rgba(120,140,160,.4)', P);
    }
  },
  {
    k: 'Tierschädel',
    b: ['wueste', 'asche', 'steppe'],
    w: 3,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.08, y + 0.1, 0.32, 0.42, 0, SHD, P);
      fdE(g, x, y, 0.28, 0.4, 0, '#ece4d0', P);
      fdC(g, x - 0.1, y - 0.08, 0.07, '#3a3028', P);
      fdC(g, x + 0.1, y - 0.08, 0.07, '#3a3028', P);
      /* Hörner */
      g.strokeStyle = '#dcd0b4';
      g.lineWidth = 0.08 * P;
      g.beginPath();
      g.arc((x - 0.45) * P, (y - 0.3) * P, 0.3 * P, -0.2, 1.6);
      g.moveTo((x + 0.75) * P, (y - 0.3) * P);
      g.arc((x + 0.45) * P, (y - 0.3) * P, 0.3 * P, 0, 1.6);
      g.stroke();
      /* Rippen */
      if (r > 0.4)
        for (let i = 0; i < 5; i++) {
          const yy = y + 1 + i * 0.3;
          g.strokeStyle = '#e4dac4';
          g.lineWidth = 0.06 * P;
          g.beginPath();
          g.arc(x * P, yy * P, 0.45 * P, 0.3, 2.8);
          g.stroke();
        }
    }
  },
  {
    k: 'Kaktus',
    b: ['wueste'],
    w: 4,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      for (let i = 0; i < 1 + ((r * 3) | 0); i++) {
        const cx = x + i * 0.9,
          cy = y + (i % 2) * 0.6;
        fdC(g, cx + 0.12, cy + 0.15, 0.36, SHD, P);
        fdC(g, cx, cy, 0.32, '#5a8040', P);
        g.strokeStyle = 'rgba(30,50,20,.6)';
        g.lineWidth = 0.04 * P;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.283;
          fdL(g, cx, cy, cx + Math.cos(a) * 0.3, cy + Math.sin(a) * 0.3, 0.03, 'rgba(30,50,20,.6)', P);
        }
        if (r > 0.7 && i === 0) fdC(g, cx, cy, 0.09, '#e05080', P);
      }
    }
  },
  {
    k: 'Tonkrüge',
    b: ['wueste', 'steppe'],
    w: 1.5,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      for (let i = 0; i < 3; i++) {
        const jx = x + i * 0.65,
          jy = y + (i === 1 ? 0.4 : 0);
        fdC(g, jx + 0.1, jy + 0.12, 0.34, SHD, P);
        fdC(g, jx, jy, 0.3, '#a8643a', P);
        fdC(g, jx, jy, 0.13, '#3a2014', P);
        fdC(g, jx - 0.12, jy - 0.12, 0.06, '#d89a6a', P);
      }
      if (r > 0.5) {
        /* zerbrochener Krug */
        fdC(g, x + 0.4, y + 1.1, 0.12, '#a8643a', P);
        fdC(g, x + 0.75, y + 1.0, 0.1, '#a8643a', P);
        fdC(g, x + 0.55, y + 1.35, 0.08, '#a8643a', P);
      }
    }
  },
  {
    k: 'Verkohlter Karren',
    b: ['asche'],
    w: 2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      g.save();
      g.translate(x * P, y * P);
      g.rotate(r * 3);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(-1 * P + 2, -0.6 * P + 2, 2 * P, 1.2 * P);
      g.fillStyle = '#2a221c';
      g.fillRect(-1 * P, -0.6 * P, 2 * P, 1.2 * P);
      g.fillStyle = '#4a3a2c';
      for (let i = 0; i < 4; i++) g.fillRect((-0.95 + i * 0.5) * P, -0.55 * P, 0.4 * P, 1.1 * P);
      g.restore();
      fdC(g, x + 0.3, y + 0.2, 0.12, 'rgba(240,120,40,.8)', P);
    }
  },
  {
    k: 'Zerbrochene Waffen',
    b: ['asche', 'heide', 'herbst', 'wueste'],
    w: 2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdL(g, x - 0.8, y - 0.3, x + 0.6, y + 0.4, 0.1, '#5a4430', P);
      fdL(g, x + 0.6, y + 0.4, x + 0.9, y + 0.55, 0.14, '#9a9ca0', P);
      fdL(g, x - 0.2, y + 0.6, x + 0.9, y - 0.5, 0.08, '#a0a4a8', P);
      fdL(g, x - 0.35, y + 0.75, x - 0.05, y + 0.45, 0.14, '#5a4430', P);
      fdC(g, x - 0.6, y + 0.9, 0.3, '#6a6e72', P);
      fdC(g, x - 0.65, y + 0.85, 0.18, '#8a8e92', P);
    }
  },
  {
    k: 'Hügelgrab mit Schwert',
    b: ['heide', 'gras', 'herbst', 'steppe'],
    w: 0.6,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.2, y + 0.25, 1, 0.65, 0, SHD, P);
      fdE(g, x, y, 0.95, 0.6, 0, '#6a7a44', P);
      fdE(g, x - 0.15, y - 0.12, 0.6, 0.35, 0, '#7e8e52', P);
      fdL(g, x, y + 0.3, x, y - 0.6, 0.1, '#b0b4b8', P);
      fdL(g, x - 0.25, y - 0.25, x + 0.25, y - 0.25, 0.1, '#7a6040', P);
    }
  }
];

/* Fundstücke legen: Liste [{ f, x, y, r, C }]. C = Ortshilfen für die Prüfung ok() und das Zeichnen */
function findList(R) {
  const out = [],
    cnt = {};
  const bio = R.bio || 'gras',
    J = (a, b, s) => hsh(((a + s * 3.7) * 31) | 0, ((b - s * 1.9) * 17) | 0),
    ter = (x, y) => (x < 0 || y < 0 || x >= GW || y >= GH ? -2 : R.ter[ci(x, y)]),
    dep = (x, y) => (x < 0 || y < 0 || x >= GW || y >= GH ? 0 : R.dep[ci(x, y)]),
    near = (x, y, f, d) => {
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        if (f(x + Math.cos(a) * d, y + Math.sin(a) * d)) return true;
      }
      return false;
    },
    L = FINDS.filter(f => f.b === '*' || f.b.includes(bio)),
    rivs = R.riv || [];
  const onRiver = (x, y) =>
    rivs.some(F =>
      F.p.some((p, k) => {
        const q = F.p[k + 1];
        if (!q) return false;
        const vx = q[0] - p[0],
          vy = q[1] - p[1],
          s = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1)));
        return Math.hypot(x - p[0] - s * vx, y - p[1] - s * vy) < F.w;
      })
    );
  for (let y = FIND_GRID / 2; y < GH; y += FIND_GRID)
    for (let x = FIND_GRID / 2; x < GW; x += FIND_GRID) {
      if (J(x, y, 1) > FIND_P) continue;
      const jx = x + (J(x, y, 2) - 0.5) * FIND_GRID * 0.8,
        jy = y + (J(x, y, 3) - 0.5) * FIND_GRID * 0.8;
      if (jx < 2 || jy < 2 || jx > GW - 2 || jy > GH - 2) continue;
      const d = dep(jx, jy),
        t = ter(jx, jy),
        water = d > 0.15 && !R.ice[ci(jx, jy)],
        open = t === TC.plain && d <= 0.05 && !near(jx, jy, (a, b) => dep(a, b) > 0.1, 1.2),
        C = {
          bio,
          snow: bio === 'winter',
          sand: bio === 'wueste',
          d,
          h: R.hgt[ci(jx, jy)],
          water: bio === 'winter' ? d > 0.15 : water,
          open,
          nearF: near(jx, jy, (a, b) => ter(a, b) === TC.forest, 2.6),
          nearField: near(jx, jy, (a, b) => ter(a, b) === TC.field, 3),
          nearV: near(jx, jy, (a, b) => ter(a, b) === TC.village, 4),
          river: water && onRiver(jx, jy),
          shore: false,
          sa: 0
        };
      /* Ufer: Wasser hier, Land in der Nähe → Richtung zum Land (Boot und Steg liegen quer dazu) */
      if (water && d < 1.2) {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          if (dep(jx + Math.cos(a) * 2, jy + Math.sin(a) * 2) < 0.05) {
            C.shore = true;
            C.sa = a;
            break;
          }
        }
      }
      /* Abwechslung: dieselbe Art nicht näher als FIND_GAP Schritte und höchstens FIND_MAX-mal je Karte */
      const ok = L.filter(
        f => f.ok(C, jx, jy) && (cnt[f.k] || 0) < FIND_MAX && !out.some(o => o.f === f && Math.hypot(o.x - jx, o.y - jy) < FIND_GAP)
      );
      if (!ok.length) continue;
      const f = taPick(ok, J(x, y, 4));
      cnt[f.k] = (cnt[f.k] || 0) + 1;
      out.push({ f, x: jx, y: jy, r: J(x, y, 5), C });
    }
  return out;
}
/* ein Fundstück zeichnen, um seine Mitte vergrößert (FIND_K) */
function findDraw(g, o, P) {
  /* Gebäude stehen mit Grafik-Engine aufrecht auf der Bühne (details-bauten-3d.js): hier nur ihr Boden */
  o.C.steh = typeof stehBau === 'function' && stehBau(o);
  g.save();
  g.translate(o.x * P, o.y * P);
  g.scale(FIND_K, FIND_K);
  g.translate(-o.x * P, -o.y * P);
  /* kleine stehende Dinge (details-klein-3d.js) malen hier nur ihren Boden */
  const K3 = o.C.steh && typeof KLEIN3 !== 'undefined' && KLEIN3[o.f.k];
  (K3 ? K3.boden : o.f.d)(g, o.x, o.y, o.r, P, o.C);
  g.restore();
}
const gfxFindsOn = () => typeof GFX !== 'undefined' && GFX.ok && GFX.L.finds;
/* ohne Grafik-Engine: ins Kartenbild malen (grob, aber vorhanden) */
function paintFinds(g, R, PX) {
  if (gfxFindsOn()) return;
  for (const o of findList(R)) {
    if (paintOut(o.x, o.y)) continue;
    findDraw(g, o, PX);
  }
}
/* mit Grafik-Engine: je Fundstück ein Sprite in der Ebene GFX.L.finds (über dem Gelände, unter den Truppen) */
function gfxFinds(R) {
  if (!gfxFindsOn()) return;
  const L = GFX.L.finds,
    B = FIND_B,
    N = Math.round(2 * B * FIND_PX);
  L.removeChildren().forEach(s => s.destroy({ texture: true, textureSource: true }));
  for (const o of findList(R)) {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    /* Ortsbezug bleibt (x, y in Schritten), nur verschoben: so zeichnet d() dasselbe wie ins Kartenbild */
    g.translate((B - o.x) * FIND_PX, (B - o.y) * FIND_PX);
    findDraw(g, o, FIND_PX);
    const s = new PIXI.Sprite(PIXI.Texture.from(c)),
      /* stehende Gebäude dürfen größer sein (STEH.gross): ihr Boden wächst mit */
      G = o.C.steh ? STEH.gross : 1;
    s.x = o.x - B * G;
    s.y = o.y - B * G;
    s.width = s.height = 2 * B * G;
    L.addChild(s);
  }
}
