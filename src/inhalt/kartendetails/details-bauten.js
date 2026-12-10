/* Autobattler · Kleine Gebäude im Gelände je Landschaft (Florens, 10.12.2026: „auch gebäude“, claude/karten-details.md).
   Ergänzt die Fundstücke (41-terrain-finds.js, FINDS): gleiche Form { k, b, w, ok, d }, gleiche feste Lage je Karte,
   nur Bild. Gebäude stehen nicht mitten auf der freien Ebene, sondern an Wald, Feld, Dorf oder Wasser (Grasland bleibt
   ruhig, Details nahe Geländestücken). Maße in Schritten, Licht von oben links. Neue Bauten: Eintrag unten anhängen. */

/* Dach von oben: zwei Hälften (Licht/Schatten), Schlagschatten, optional Schnee */
function bauDach(g, x, y, w, h, c1, c2, P, schnee) {
  g.fillStyle = 'rgba(30,20,12,.4)';
  g.fillRect((x - w / 2 + 0.3) * P, (y - h / 2 + 0.4) * P, w * P, h * P);
  g.fillStyle = c1;
  g.fillRect((x - w / 2) * P, (y - h / 2) * P, w * P, (h / 2) * P);
  g.fillStyle = c2;
  g.fillRect((x - w / 2) * P, y * P, w * P, (h / 2) * P);
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect((x - w / 2) * P, (y - 0.04) * P, w * P, 0.08 * P);
  if (schnee) {
    g.fillStyle = 'rgba(246,250,252,.9)';
    g.fillRect((x - w / 2) * P, (y - h / 2) * P, w * P, h * 0.4 * P);
  }
}
const bauRect = (g, x, y, w, h, c, P) => {
  g.fillStyle = c;
  g.fillRect(x * P, y * P, w * P, h * P);
};

FINDS.push(
  {
    k: 'Wegkapelle',
    b: ['gras', 'bluete', 'herbst', 'heide'],
    w: 0.8,
    ok: C => C.open && (C.nearF || C.nearField),
    d: (g, x, y, r, P, C) => {
      bauDach(g, x, y, 1.5, 2.2, '#a85a3a', '#8a4430', P);
      /* Glockenturm vorn mit Spitzdach und Kreuz */
      bauRect(g, x - 0.45, y - 1.75, 0.9, 0.8, '#a49c8c', P);
      fdC(g, x, y - 1.35, 0.32, '#6a5a4a', P);
      fdC(g, x - 0.08, y - 1.43, 0.15, '#8a7a68', P);
      fdL(g, x, y - 1.75, x, y - 2.25, 0.07, '#d8c890', P);
      fdL(g, x - 0.15, y - 2.08, x + 0.15, y - 2.08, 0.07, '#d8c890', P);
      fdC(g, x + 1.1, y + 0.9, 0.18, '#b0aa9c', P);
    }
  },
  {
    k: 'Bauernkate mit Garten',
    b: ['gras', 'bluete', 'herbst'],
    w: 1,
    ok: C => C.open && C.nearField,
    d: (g, x, y, r, P) => {
      /* Garten mit Beeten und Zaun */
      bauRect(g, x - 0.2, y - 1.1, 2.2, 2.2, '#6a5a34', P);
      for (let k = 0; k < 4; k++) bauRect(g, x + 0.05, y - 0.95 + k * 0.52, 1.75, 0.26, ['#4a7a34', '#5a8a3a', '#8a7a3a', '#4a7a34'][(k + ((r * 4) | 0)) % 4], P);
      g.strokeStyle = '#8a6a44';
      g.lineWidth = 0.07 * P;
      g.strokeRect((x - 0.2) * P, (y - 1.1) * P, 2.2 * P, 2.2 * P);
      /* Kate mit Strohdach */
      bauDach(g, x - 1.2, y, 1.6, 1.7, '#c8a860', '#a8884a', P);
      fdC(g, x - 1.6, y - 0.45, 0.14, '#6a6058', P);
    }
  },
  {
    k: 'Ziehbrunnen',
    b: ['gras', 'bluete', 'herbst', 'steppe', 'wueste', 'heide'],
    w: 0.8,
    ok: C => C.open && (C.nearV || C.nearField || C.sand),
    d: (g, x, y, r, P, C) => {
      fdC(g, x + 0.2, y + 0.25, 0.65, SHD, P);
      fdC(g, x, y, 0.6, C.sand ? '#b89a6a' : '#8c8476', P);
      fdC(g, x, y, 0.38, '#1e2a30', P);
      fdC(g, x - 0.08, y - 0.08, 0.12, 'rgba(140,190,220,.5)', P);
      fdL(g, x - 0.7, y, x + 0.7, y, 0.1, '#6a5034', P);
      fdL(g, x + 0.7, y, x + 1.4, y - 1.1, 0.08, '#7a5a3a', P);
      fdC(g, x + 0.25, y + 0.05, 0.12, '#5a4028', P);
    }
  },
  {
    k: 'Turmruine',
    b: ['gras', 'herbst', 'heide', 'winter', 'steppe', 'totes', 'asche', 'sumpf'],
    w: 0.6,
    ok: C => C.open && C.h > 0.25,
    d: (g, x, y, r, P, C) => {
      fdC(g, x + 0.35, y + 0.45, 1.3, SHD, P);
      const st = C.bio === 'asche' ? ['#4a4440', '#5e5650'] : ['#8c8476', '#a49c8c'];
      /* Mauerring, an einer Seite eingestürzt */
      g.strokeStyle = st[0];
      g.lineWidth = 0.5 * P;
      g.beginPath();
      g.arc(x * P, y * P, 0.95 * P, r * 6, r * 6 + 4.6);
      g.stroke();
      g.strokeStyle = st[1];
      g.lineWidth = 0.2 * P;
      g.beginPath();
      g.arc((x - 0.05) * P, (y - 0.07) * P, 1.05 * P, r * 6 + 0.3, r * 6 + 4.2);
      g.stroke();
      fdC(g, x, y, 0.65, C.snow ? '#e8eef2' : '#5a5a3a', P);
      /* Trümmer, wo die Mauer fehlt */
      const a = r * 6 + 5.4;
      for (let k = 0; k < 5; k++) fdC(g, x + Math.cos(a + k * 0.2) * (1.2 + k * 0.25), y + Math.sin(a + k * 0.2) * (1.2 + k * 0.25), 0.22 - k * 0.02, st[k % 2], P);
      if (C.snow) fdE(g, x - 0.3, y - 0.5, 0.5, 0.2, 0.6, 'rgba(246,250,252,.9)', P);
    }
  },
  {
    k: 'Köhlermeiler',
    b: ['herbst', 'gras', 'heide', 'winter'],
    w: 0.7,
    ok: C => C.open && C.nearF,
    d: (g, x, y, r, P, C) => {
      fdC(g, x + 0.25, y + 0.3, 1.1, SHD, P);
      fdC(g, x, y, 1.05, '#3a3430', P);
      fdC(g, x - 0.2, y - 0.2, 0.7, '#4a443e', P);
      fdC(g, x, y, 0.18, '#d8602a', P);
      fdC(g, x, y, 0.08, '#ffc060', P);
      /* Holzstoß und Hütte */
      for (let k = 0; k < 4; k++) fdL(g, x + 1.3, y + 0.5 + k * 0.18, x + 2.1, y + 0.5 + k * 0.18, 0.15, k % 2 ? '#8a6a44' : '#7a5a3a', P);
      bauDach(g, x - 1.7, y + 0.5, 1, 1.1, '#6a5a3a', '#5a4a2e', P, C.snow);
    }
  },
  {
    k: 'Jurte',
    b: ['steppe'],
    w: 1.4,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      fdC(g, x + 0.25, y + 0.35, 1.15, SHD, P);
      fdC(g, x, y, 1.1, '#d8ccb0', P);
      fdC(g, x - 0.15, y - 0.15, 0.75, '#e8dec6', P);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 6.283;
        fdL(g, x + Math.cos(a) * 0.25, y + Math.sin(a) * 0.25, x + Math.cos(a) * 1.05, y + Math.sin(a) * 1.05, 0.05, '#9a2c34', P);
      }
      fdC(g, x, y, 0.25, '#5a4a3a', P);
      /* Pfosten mit Pferd */
      fdC(g, x + 1.6, y - 0.6, 0.08, '#5a4028', P);
      fdE(g, x + 1.9, y - 0.2, 0.45, 0.17, 1.2, '#8a5a32', P);
      fdC(g, x + 2.05, y + 0.22, 0.12, '#7a4a28', P);
    }
  },
  {
    k: 'Verschneite Blockhütte',
    b: ['winter'],
    w: 1.2,
    ok: C => C.open && (C.nearF || C.nearV),
    d: (g, x, y, r, P) => {
      bauDach(g, x, y, 2, 1.6, '#6a4a2e', '#5a3e26', P, true);
      g.fillStyle = 'rgba(246,250,252,.85)';
      g.fillRect((x - 1) * P, (y + 0.1) * P, 2 * P, 0.5 * P);
      fdC(g, x + 0.6, y - 0.5, 0.15, '#4a4440', P);
      for (let k = 0; k < 3; k++) fdL(g, x - 1.4, y - 0.6 + k * 0.2, x - 1.4, y + 0.6 + k * 0.2, 0.17, '#7a5a3a', P);
      fdE(g, x - 1.4, y - 0.7, 0.22, 0.1, 0, '#f4f8fa', P);
      /* Spuren im Schnee */
      for (let k = 0; k < 4; k++) fdC(g, x + 0.2 + k * 0.4, y + 1.1 + (k % 2) * 0.15, 0.07, 'rgba(120,140,160,.4)', P);
    }
  },
  {
    k: 'Lehmhaus',
    b: ['wueste'],
    w: 1.2,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      bauRect(g, x - 0.9 + 0.3, y - 0.8 + 0.4, 1.8, 1.6, 'rgba(60,40,20,.35)', P);
      bauRect(g, x - 0.9, y - 0.8, 1.8, 1.6, '#c89a64', P);
      bauRect(g, x - 0.75, y - 0.65, 1.5, 1.3, '#d8ac74', P);
      bauRect(g, x - 0.9, y - 0.8, 1.8, 0.12, '#e8c08a', P);
      /* Treppe aufs Dach, Krüge, Sonnensegel */
      for (let k = 0; k < 3; k++) bauRect(g, x + 0.9, y + 0.2 + k * 0.2, 0.4 - k * 0.1, 0.16, '#b08854', P);
      fdC(g, x - 1.15, y + 0.5, 0.17, '#a85a34', P);
      fdC(g, x - 1.2, y + 0.85, 0.14, '#b86a3c', P);
      g.fillStyle = 'rgba(176,52,48,.85)';
      g.fillRect((x - 0.6) * P, (y - 0.5) * P, 0.7 * P, 0.6 * P);
    }
  },
  {
    k: 'Pfahlhaus',
    b: ['sumpf', 'dschungel'],
    w: 1.4,
    ok: C => C.shore || (C.water && C.d < 0.8),
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.3, y + 0.4, 1.2, 0.9, 0, 'rgba(10,20,20,.35)', P);
      for (const [a, b] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]]) fdC(g, x + a, y + b, 0.1, '#3a2a1a', P);
      /* Steg und Schilfdach */
      fdL(g, x, y + 0.6, x + Math.cos(r * 6) * 2.2, y + 0.6 + Math.abs(Math.sin(r * 6)) * 1.5, 0.3, '#6a5034', P);
      fdE(g, x, y, 1.05, 0.85, 0, '#8a7a44', P);
      fdE(g, x - 0.15, y - 0.15, 0.7, 0.55, 0, '#a8985a', P);
      fdC(g, x, y, 0.15, '#5a4a2a', P);
      fdE(g, x + 1.2, y + 1.3, 0.55, 0.18, 0.4, '#4a3a24', P);
    }
  },
  {
    k: 'Gruft',
    b: ['totes', 'heide', 'sumpf'],
    w: 0.9,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      bauDach(g, x, y, 1.6, 2, '#6a6a70', '#55555c', P);
      bauRect(g, x - 0.35, y + 1, 0.7, 0.3, '#2a2a2e', P);
      fdL(g, x, y - 0.95, x, y - 0.55, 0.08, '#8a8a90', P);
      /* Grabsteine ringsum, schief */
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + r * 2,
          gx = x + Math.cos(a) * 1.9,
          gy = y + Math.sin(a) * 1.7;
        fdE(g, gx + 0.08, gy + 0.12, 0.2, 0.1, 0, SHD, P);
        fdE(g, gx, gy, 0.18, 0.1, a * 0.3, k % 2 ? '#8a8a8e' : '#9a9a9e', P);
      }
    }
  },
  {
    k: 'Galgen',
    b: ['totes', 'heide', 'asche'],
    w: 0.6,
    ok: C => C.open && C.h > 0.15,
    d: (g, x, y, r, P) => {
      fdE(g, x + 0.1, y + 0.6, 0.75, 0.14, 0.2, SHD, P);
      fdL(g, x - 0.6, y + 0.5, x - 0.6, y - 1, 0.14, '#4a3828', P);
      fdL(g, x - 0.7, y - 0.95, x + 0.6, y - 0.95, 0.12, '#4a3828', P);
      fdL(g, x - 0.6, y - 0.4, x - 0.15, y - 0.95, 0.07, '#4a3828', P);
      fdL(g, x + 0.45, y - 0.95, x + 0.45, y - 0.45, 0.04, '#b8a070', P);
      fdC(g, x + 0.45, y - 0.42, 0.07, '#b8a070', P);
      fdC(g, x + 1.1, y - 0.3, 0.14, '#1c1a1e', P);
    }
  },
  {
    k: 'Götzenstatue',
    b: ['dschungel'],
    w: 1.2,
    ok: C => C.open || C.nearF,
    d: (g, x, y, r, P) => {
      /* gestufter Sockel, bemoost */
      bauRect(g, x - 1.3 + 0.3, y - 1.1 + 0.4, 2.6, 2.2, 'rgba(20,30,10,.35)', P);
      bauRect(g, x - 1.3, y - 1.1, 2.6, 2.2, '#7a7a64', P);
      bauRect(g, x - 0.95, y - 0.8, 1.9, 1.6, '#8e8e74', P);
      bauRect(g, x - 0.6, y - 0.5, 1.2, 1, '#a0a084', P);
      fdC(g, x - 1, y + 0.8, 0.35, 'rgba(70,120,40,.75)', P);
      fdC(g, x + 0.9, y - 0.7, 0.28, 'rgba(70,120,40,.7)', P);
      /* Kopf des Götzen mit Augen */
      fdC(g, x, y, 0.42, '#6a6a56', P);
      fdC(g, x - 0.06, y - 0.06, 0.32, '#82826a', P);
      fdC(g, x - 0.13, y - 0.05, 0.06, '#2ad0a0', P);
      fdC(g, x + 0.13, y - 0.05, 0.06, '#2ad0a0', P);
    }
  },
  {
    k: 'Verkohlte Hütte',
    b: ['asche', 'totes'],
    w: 1,
    ok: C => C.open,
    d: (g, x, y, r, P) => {
      bauRect(g, x - 1 + 0.25, y - 0.8 + 0.35, 2, 1.6, 'rgba(10,8,6,.35)', P);
      bauRect(g, x - 1, y - 0.8, 2, 1.6, '#2a2624', P);
      g.strokeStyle = '#4a4440';
      g.lineWidth = 0.18 * P;
      g.beginPath();
      g.moveTo((x - 1) * P, (y + 0.4) * P);
      g.lineTo((x - 1) * P, (y - 0.8) * P);
      g.lineTo((x + 0.6) * P, (y - 0.8) * P);
      g.moveTo((x + 1) * P, (y - 0.3) * P);
      g.lineTo((x + 1) * P, (y + 0.8) * P);
      g.lineTo((x - 0.2) * P, (y + 0.8) * P);
      g.stroke();
      fdL(g, x - 0.7, y - 0.5, x + 0.6, y + 0.4, 0.14, '#1a1614', P);
      fdL(g, x - 0.4, y + 0.5, x + 0.5, y - 0.4, 0.12, '#1e1a18', P);
      fdC(g, x + 0.2, y + 0.1, 0.1, '#c8502a', P);
    }
  }
);
