/* Autobattler · Gestalten der Beschwörungen (Draufsicht, Blick nach oben = −y, Mitte 128|128, Bild 256 px).
   Jedes der 25 Elementarwesen hat eine eigene Zeichnung mit zwei Bewegungsbildern (f = 0 | 1: Beine, Flügel,
   Windungen, Ranken) sowie einen Hauch (Aura) und Teilchen seines Elements. Die Bühne dazu steht in 48-gfx-monsters.js.
   Neues Wesen: Eintrag in GMD (art, mo, au, pt) und eine Zeichenfunktion in GMA. */

/* ---------- Zeichenhilfen ---------- */
const GMH = {
  S: (c, f, a) => gmShade(c, f, a),
  /* zufällig, aber je Aufruf gleich */
  rnd(seed) {
    let s = seed * 9301 + 49297;
    return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  },
  /* runder Körper mit Licht von oben links */
  blob(g, x, y, rx, ry, c, rot = 0, hi = 1.35, lo = 0.45) {
    const S = GMH.S,
      gr = g.createRadialGradient(x - rx * 0.3, y - ry * 0.35, Math.min(rx, ry) * 0.1, x, y, Math.max(rx, ry));
    gr.addColorStop(0, S(c, hi));
    gr.addColorStop(0.6, S(c, 0.85));
    gr.addColorStop(1, S(c, lo));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, 7);
    g.fill();
  },
  /* Glied: Linie mit runden Enden (Bein, Arm, Hals) */
  limb(g, x1, y1, x2, y2, w, col) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  },
  /* Bein von (x, y) in Richtung a mit Länge l, am Ende eine Pfote */
  leg(g, x, y, a, l, w, c) {
    const ex = x + Math.cos(a) * l,
      ey = y + Math.sin(a) * l;
    GMH.limb(g, x, y, ex, ey, w, GMH.S(c, 0.45));
    GMH.blob(g, ex, ey, w * 0.7, w * 0.7, c, 0, 1, 0.35);
  },
  /* Flammenzungen rund um (x, y), nach außen spitz */
  flames(g, x, y, r, n, len, c, ph = 0, inner = 1.6) {
    const S = GMH.S,
      R = GMH.rnd(n + Math.round(r));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ph,
        l = len * (0.7 + R() * 0.6),
        w = (Math.PI * 2 * r) / n / 1.4;
      g.save();
      g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.rotate(a + Math.PI / 2);
      const gr = g.createLinearGradient(0, 0, 0, -l);
      gr.addColorStop(0, S(c, inner));
      gr.addColorStop(0.5, S(c, 1));
      gr.addColorStop(1, S(c, 0.6, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-w, 4);
      g.quadraticCurveTo(-w * 0.8, -l * 0.5, (R() - 0.5) * w, -l);
      g.quadraticCurveTo(w * 0.8, -l * 0.5, w, 4);
      g.closePath();
      g.fill();
      g.restore();
    }
  },
  /* unregelmäßiger Stein */
  rock(g, x, y, r, c, seed, hi = 1.2) {
    const S = GMH.S,
      R = GMH.rnd(seed),
      n = 6 + Math.floor(R() * 3);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + R() * 0.4,
        rr = r * (0.78 + R() * 0.3);
      i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, S(c, hi));
    gr.addColorStop(0.55, S(c, 0.7));
    gr.addColorStop(1, S(c, 0.38));
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = S(c, 0.25);
    g.lineWidth = 2.5;
    g.stroke();
  },
  /* Spirale aus Strichen (Wind, Wirbel) */
  swirl(g, x, y, r0, r1, turns, arms, col, w, ph = 0) {
    g.strokeStyle = col;
    g.lineCap = 'round';
    for (let k = 0; k < arms; k++) {
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40,
          a = ph + (k / arms) * Math.PI * 2 + t * turns * Math.PI * 2,
          r = r0 + (r1 - r0) * t;
        i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.stroke();
    }
  },
  /* weiche Wolke aus Ballen */
  puff(g, x, y, r, n, c, a = 1, seed = 3) {
    const R = GMH.rnd(seed);
    for (let i = 0; i < n; i++) {
      const an = (i / n) * Math.PI * 2 + R(),
        d = r * 0.55 * R();
      const gr = g.createRadialGradient(x + Math.cos(an) * d, y + Math.sin(an) * d, 0, x + Math.cos(an) * d, y + Math.sin(an) * d, r * 0.6);
      gr.addColorStop(0, GMH.S(c, 1.25, a));
      gr.addColorStop(1, GMH.S(c, 0.8, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, r * 0.6, 0, 7);
      g.fill();
    }
  },
  /* leuchtende Augen */
  eyes(g, x, y, dx, r, col = '#fff6c8', glow = '#ffd060') {
    g.fillStyle = col;
    g.shadowColor = glow;
    g.shadowBlur = r * 3;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(x + s * dx, y, r, r * 0.7, 0, 0, 7);
      g.fill();
    }
    g.shadowBlur = 0;
  },
  /* Flügel (Draufsicht): Ansatz (x, y), Seite s, Spannweite w, Hebung f (0 ausgebreitet, 1 angelegt) */
  wing(g, x, y, s, w, c, f, kind = 'feather') {
    const S = GMH.S,
      span = w * (f ? 0.72 : 1),
      sweep = f ? 0.55 : 0.15;
    g.save();
    g.translate(x, y);
    g.scale(s, 1);
    g.rotate(sweep);
    if (kind === 'bat') {
      g.fillStyle = S(c, 0.55);
      g.beginPath();
      g.moveTo(0, -6);
      g.lineTo(span, -span * 0.45);
      g.quadraticCurveTo(span * 0.85, -span * 0.1, span * 0.95, span * 0.18);
      g.quadraticCurveTo(span * 0.7, span * 0.05, span * 0.62, span * 0.32);
      g.quadraticCurveTo(span * 0.45, span * 0.15, span * 0.3, span * 0.38);
      g.quadraticCurveTo(span * 0.2, span * 0.2, 0, 22);
      g.closePath();
      g.fill();
      g.strokeStyle = S(c, 0.3);
      g.lineWidth = 3;
      g.stroke();
      GMH.limb(g, 0, -4, span, -span * 0.45, 4, S(c, 0.35));
      for (const [px, py] of [[0.95, 0.18], [0.62, 0.32], [0.3, 0.38]]) GMH.limb(g, span * 0.45, -span * 0.2, span * px, span * py, 2.5, S(c, 0.35));
    } else {
      const n = 7;
      for (let i = n - 1; i >= 0; i--) {
        const t = i / (n - 1),
          len = span * (0.55 + 0.45 * Math.sin(t * Math.PI * 0.85 + 0.25)),
          a = -0.55 + t * 1.25;
        g.save();
        g.rotate(a);
        const gr = g.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, S(c, kind === 'storm' ? 0.95 : 0.75));
        gr.addColorStop(0.7, S(c, 1.25));
        gr.addColorStop(1, S(c, kind === 'fire' ? 1.6 : 1.4, kind === 'fire' ? 0.2 : 1));
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(len * 0.5, 0, len * 0.52, 7 + t * 2, 0, 0, 7);
        g.fill();
        g.strokeStyle = S(c, 0.4, 0.8);
        g.lineWidth = 1.5;
        g.stroke();
        g.restore();
      }
    }
    g.restore();
  },
  /* Glieder einer Schlange entlang einer Welle: Punkte von Kopf (oben) bis Schwanz */
  spine(n, len, amp, ph) {
    const P = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      P.push([128 + Math.sin(t * Math.PI * 2.2 + ph) * amp * (0.3 + t), 40 + t * len]);
    }
    return P;
  }
};

/* ---------- die 25 Gestalten ---------- */
const GMA = {
  /* Salamander: Echse mit Flammenkamm */
  salamander(g, C, f) {
    const { S, leg, blob, flames, eyes } = GMH,
      c = C[0],
      sw = f ? 0.45 : -0.45;
    for (const [x, y, a] of [[-22, 96, Math.PI + 0.6 + sw], [22, 96, -0.6 - sw], [-22, 160, Math.PI - 0.5 - sw], [22, 160, 0.5 + sw]]) leg(g, 128 + x, y, a, 30, 9, c);
    g.strokeStyle = S(c, 0.6);
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(128, 175);
    g.bezierCurveTo(128 + (f ? 30 : -30), 205, 128 + (f ? -25 : 25), 225, 128 + (f ? 12 : -12), 248);
    g.stroke();
    blob(g, 128, 130, 25, 52, c);
    flames(g, 128, 130, 6, 9, 22, '#ffb040', f * 0.3);
    blob(g, 128, 66, 20, 26, c);
    eyes(g, 128, 56, 10, 3.5);
  },
  /* Feuerelementar: Gestalt aus Flammen mit Glutkern */
  fireElemental(g, C, f) {
    const { S, blob, flames, eyes } = GMH,
      c = C[0];
    flames(g, 128, 128, 44, 14, 46, c, f * 0.22);
    for (const s of [-1, 1]) {
      g.save();
      g.translate(128 + s * 52, 128 + (f ? -8 : 6) * s);
      flames(g, 0, 0, 8, 7, 26, c, f);
      blob(g, 0, 0, 13, 13, '#ffd27a', 0, 1.5, 0.8);
      g.restore();
    }
    blob(g, 128, 128, 40, 36, '#ff9a3a', 0, 1.6, 0.7);
    blob(g, 128, 124, 22, 20, '#fff0b0', 0, 1.3, 0.9);
    blob(g, 128, 96, 16, 15, '#ffcf6a', 0, 1.5, 0.8);
    eyes(g, 128, 94, 7, 3, '#fff', '#fff3a0');
  },
  /* Phönix: Feuervogel mit langen Schwanzfedern */
  phoenix(g, C, f) {
    const { S, blob, wing, flames, eyes } = GMH,
      c = C[0];
    for (let i = -2; i <= 2; i++) {
      g.save();
      g.translate(128, 150);
      g.rotate(i * 0.16 + (f ? 0.05 : -0.05));
      const gr = g.createLinearGradient(0, 0, 0, 100);
      gr.addColorStop(0, S(c, 1.1));
      gr.addColorStop(1, S('#ffd040', 1.3, 0.1));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(0, 50, 7, 52, 0, 0, 7);
      g.fill();
      g.restore();
    }
    for (const s of [-1, 1]) wing(g, 128 + s * 14, 112, s, 104, c, f, 'fire');
    blob(g, 128, 120, 20, 36, c, 0, 1.5);
    flames(g, 128, 112, 4, 6, 16, '#ffe080', 0);
    blob(g, 128, 76, 13, 15, '#ffb040');
    g.fillStyle = '#ffe9a0';
    g.beginPath();
    g.moveTo(122, 64);
    g.lineTo(128, 50);
    g.lineTo(134, 64);
    g.fill();
    eyes(g, 128, 74, 6, 2.5);
  },
  /* Nix: kleiner Wassergeist mit wehendem Haar und Flossen */
  nix(g, C, f) {
    const { S, blob, limb, eyes } = GMH,
      c = C[0];
    for (let i = 0; i < 5; i++) {
      const x = 128 + (i - 2) * 9,
        w = (f ? 1 : -1) * (i % 2 ? 8 : -8);
      g.strokeStyle = S(c, 0.8, 0.85);
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, 120);
      g.bezierCurveTo(x + w, 150, x - w, 170, x + w * 0.6, 196);
      g.stroke();
    }
    for (const s of [-1, 1]) {
      limb(g, 128 + s * 18, 132, 128 + s * (40 + f * 6), 120 - f * 10, 7, S(c, 0.7));
      blob(g, 128 + s * (42 + f * 6), 118 - f * 10, 7, 9, c);
      g.fillStyle = S(c, 1.3, 0.8);
      g.beginPath();
      g.moveTo(128 + s * 20, 122);
      g.quadraticCurveTo(128 + s * 44, 104, 128 + s * 30, 92);
      g.quadraticCurveTo(128 + s * 26, 108, 128 + s * 14, 112);
      g.fill();
    }
    blob(g, 128, 140, 22, 26, c, 0, 1.5);
    blob(g, 128, 108, 20, 20, c, 0, 1.55);
    eyes(g, 128, 104, 8, 3.2, '#e8fbff', '#9fe0ff');
  },
  /* Flutgolem: Wasserblöcke mit Luftblasen */
  floodGolem(g, C, f) {
    const { S, blob, eyes } = GMH,
      c = C[0],
      block = (x, y, w, h) => {
        const gr = g.createLinearGradient(x - w, y - h, x + w, y + h);
        gr.addColorStop(0, S(c, 1.45, 0.95));
        gr.addColorStop(0.6, S(c, 0.85, 0.9));
        gr.addColorStop(1, S(c, 0.45, 0.95));
        g.fillStyle = gr;
        g.beginPath();
        g.roundRect(x - w, y - h, w * 2, h * 2, Math.min(w, h) * 0.7);
        g.fill();
        g.strokeStyle = S(c, 1.6, 0.7);
        g.lineWidth = 2;
        g.stroke();
      };
    const a = f ? 8 : -8;
    block(66, 130 + a, 18, 30);
    block(190, 130 - a, 18, 30);
    blob(g, 66, 92 + a, 16, 14, c, 0, 1.6);
    blob(g, 190, 92 - a, 16, 14, c, 0, 1.6);
    block(128, 138, 46, 40);
    block(128, 90, 20, 18);
    const R = GMH.rnd(7);
    g.strokeStyle = 'rgba(235,250,255,.85)';
    g.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.arc(96 + R() * 64, 108 + R() * 62, 2 + R() * 4, 0, 7);
      g.stroke();
    }
    eyes(g, 128, 88, 8, 3, '#f0fdff', '#7fd8ff');
  },
  /* Seeschlange: lange Windungen mit Rückenflosse */
  seaSerpent(g, C, f) {
    const { S, blob, eyes } = GMH,
      c = C[0],
      P = GMH.spine(16, 196, 34, f ? Math.PI * 0.55 : 0);
    for (let i = P.length - 1; i >= 0; i--) {
      const t = i / (P.length - 1),
        r = 22 - t * 15;
      blob(g, P[i][0], P[i][1], r, r * 1.05, c, 0, 1.3);
      if (i % 2 === 0 && i > 1) {
        g.fillStyle = S('#9ff0ff', 1, 0.8);
        g.beginPath();
        g.ellipse(P[i][0], P[i][1], 3, r * 0.75, 0, 0, 7);
        g.fill();
      }
    }
    const [hx, hy] = P[0];
    blob(g, hx, hy - 6, 22, 28, c, 0, 1.4);
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 1.4, 0.85);
      g.beginPath();
      g.moveTo(hx + s * 14, hy - 4);
      g.lineTo(hx + s * 38, hy + 6);
      g.lineTo(hx + s * 16, hy + 14);
      g.fill();
    }
    eyes(g, hx, hy - 16, 10, 3.4, '#eaffff', '#80f0ff');
  },
  /* Windgeist: heller Wisch mit Windschweif */
  windSpirit(g, C, f) {
    const { S, swirl, blob, eyes } = GMH,
      c = C[0];
    swirl(g, 128, 128, 14, 70, 0.9, 3, S('#ffffff', 1, 0.75), 6, f * 0.6);
    swirl(g, 128, 128, 10, 52, 0.7, 3, S('#bfe6ff', 1, 0.6), 3, f * 0.6 + 0.5);
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 34);
    gr.addColorStop(0, 'rgba(255,255,255,.95)');
    gr.addColorStop(1, S(c, 0.9, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(128, 128, 34, 0, 7);
    g.fill();
    blob(g, 128, 120, 14, 14, '#ffffff', 0, 1.2, 0.85);
    eyes(g, 128, 118, 6, 2.6, '#2a4a7a', '#bfe6ff');
  },
  /* Sturmgeist: Wirbel mit Armen aus Wind und Blitzaugen */
  stormSpirit(g, C, f) {
    const { S, swirl, blob, eyes } = GMH,
      c = C[0];
    swirl(g, 128, 128, 18, 98, 1.1, 4, S('#c8dcff', 0.9, 0.55), 9, f * 0.4);
    swirl(g, 128, 128, 14, 80, 1.0, 4, 'rgba(255,255,255,.8)', 3, f * 0.4 + 0.3);
    for (const s of [-1, 1]) {
      g.strokeStyle = S(c, 1.1, 0.85);
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + s * 26, 120);
      g.quadraticCurveTo(128 + s * 60, 100 - f * 14, 128 + s * 74, 70 - f * 8);
      g.stroke();
    }
    blob(g, 128, 124, 34, 30, '#7d90b8', 0, 1.6, 0.7);
    blob(g, 128, 104, 18, 16, '#9fb2d8', 0, 1.5);
    eyes(g, 128, 102, 8, 3.2, '#ffffff', '#ffe96a');
    g.strokeStyle = '#fff6a0';
    g.lineWidth = 3;
    g.shadowColor = '#ffe96a';
    g.shadowBlur = 8;
    g.beginPath();
    g.moveTo(118, 132);
    g.lineTo(130, 140);
    g.lineTo(122, 146);
    g.lineTo(136, 156);
    g.stroke();
    g.shadowBlur = 0;
  },
  /* Sturmvogel: Adler mit Windfedern */
  stormBird(g, C, f) {
    const { S, blob, wing, eyes } = GMH;
    const c = '#9fb4d8';
    for (let i = -2; i <= 2; i++) {
      g.save();
      g.translate(128, 150);
      g.rotate(i * 0.12);
      g.fillStyle = S(c, 0.8);
      g.beginPath();
      g.ellipse(0, 26, 8, 30, 0, 0, 7);
      g.fill();
      g.restore();
    }
    for (const s of [-1, 1]) wing(g, 128 + s * 14, 112, s, 110, c, f, 'storm');
    blob(g, 128, 122, 22, 34, c);
    blob(g, 128, 82, 14, 16, '#e8eef8');
    g.fillStyle = '#e8c050';
    g.beginPath();
    g.moveTo(122, 72);
    g.lineTo(128, 58);
    g.lineTo(134, 72);
    g.fill();
    eyes(g, 128, 80, 7, 2.6, '#ffe96a', '#ffe96a');
  },
  /* Felsling: Steinhaufen auf kurzen Beinen, Moos */
  stoneling(g, C, f) {
    const { S, rock, leg, eyes } = GMH,
      c = C[0],
      sw = f ? 0.5 : -0.5;
    for (const [x, y, a] of [[-26, 108, Math.PI + 0.4 + sw], [26, 108, -0.4 - sw], [-26, 150, Math.PI - 0.4 - sw], [26, 150, 0.4 + sw]]) leg(g, 128 + x, y, a, 18, 11, '#8a7a68');
    rock(g, 128, 132, 40, c, 3);
    rock(g, 110, 116, 18, c, 5, 1.35);
    rock(g, 148, 140, 16, c, 9, 1.3);
    rock(g, 128, 96, 20, c, 11, 1.4);
    g.fillStyle = 'rgba(110,150,60,.75)';
    for (const [x, y, r] of [[106, 140, 8], [146, 118, 6], [124, 150, 5]]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    eyes(g, 128, 92, 7, 3);
  },
  /* Waldhüter: Baumwesen – Krone mit Ästen, Arme aus Wurzeln */
  forestWarden(g, C, f) {
    const { S, blob, limb, eyes } = GMH,
      wood = '#7a5a36',
      leaf = '#4f8a3a';
    for (const s of [-1, 1]) {
      limb(g, 128 + s * 26, 128, 128 + s * 70, 96 + (f ? -12 : 10) * s, 14, S(wood, 0.8));
      limb(g, 128 + s * 66, 98 + (f ? -12 : 10) * s, 128 + s * 86, 80 + (f ? -14 : 8) * s, 7, S(wood, 0.9));
      limb(g, 128 + s * 66, 98 + (f ? -12 : 10) * s, 128 + s * 88, 108 + (f ? -6 : 12) * s, 6, S(wood, 0.9));
    }
    const R = GMH.rnd(21);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2,
        d = 30 + R() * 10;
      blob(g, 128 + Math.cos(a) * d, 132 + Math.sin(a) * d, 26, 24, leaf, R(), 1.3, 0.5);
    }
    blob(g, 128, 132, 34, 34, leaf, 0, 1.45, 0.6);
    g.fillStyle = 'rgba(220,240,140,.6)';
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.arc(96 + R() * 64, 100 + R() * 64, 2.5, 0, 7);
      g.fill();
    }
    blob(g, 128, 96, 14, 12, wood, 0, 1.2);
    eyes(g, 128, 94, 6, 2.6, '#f0ffb0', '#c8ff6a');
  },
  /* Berggigant: breite Schultern aus Fels, Kristalle, Faustblöcke */
  mountainGiant(g, C, f) {
    const { S, rock, eyes } = GMH,
      c = C[0],
      a = f ? 10 : -10;
    rock(g, 56, 136 + a, 22, c, 31);
    rock(g, 200, 136 - a, 22, c, 37);
    rock(g, 52, 96 + a, 26, c, 41, 1.3);
    rock(g, 204, 96 - a, 26, c, 43, 1.3);
    rock(g, 128, 134, 58, c, 47);
    rock(g, 98, 120, 26, c, 53, 1.3);
    rock(g, 158, 120, 26, c, 59, 1.3);
    rock(g, 128, 92, 24, c, 61, 1.4);
    g.fillStyle = 'rgba(160,230,255,.85)';
    for (const [x, y, s] of [[108, 152, 1], [150, 158, -1], [128, 170, 1]]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 6 * s, y - 16);
      g.lineTo(x + 12 * s, y);
      g.fill();
    }
    eyes(g, 128, 88, 9, 3.4, '#fff0c0', '#ffb040');
  },
  /* Nebelgeist (Dampf): Nebelschwaden mit hellem Kern */
  mistSpirit(g, C, f) {
    const { puff, blob, eyes } = GMH;
    puff(g, 128, 132, 92, 9, '#d8e4ec', 0.55, f ? 5 : 9);
    puff(g, 128, 128, 60, 6, '#ffffff', 0.6, f ? 2 : 4);
    blob(g, 128, 118, 16, 16, '#ffd8b0', 0, 1.3, 0.8);
    eyes(g, 128, 116, 7, 2.8, '#ffffff', '#ffb070');
  },
  /* Feuerwirbel (Glutwind): Flammenspirale */
  fireWhirl(g, C, f) {
    const { swirl, blob } = GMH;
    swirl(g, 128, 128, 6, 92, 1.25, 3, 'rgba(255,120,40,.75)', 16, f * 0.5);
    swirl(g, 128, 128, 6, 80, 1.25, 3, 'rgba(255,200,90,.85)', 7, f * 0.5 + 0.2);
    swirl(g, 128, 128, 4, 60, 1.25, 3, 'rgba(255,250,210,.9)', 3, f * 0.5 + 0.4);
    blob(g, 128, 128, 18, 18, '#ffe7a0', 0, 1.4, 0.9);
  },
  /* Lavagolem (Magma): dunkler Fels mit glühenden Adern */
  lavaGolem(g, C, f) {
    const { rock, eyes } = GMH,
      c = '#4a3a34',
      a = f ? 9 : -9;
    rock(g, 64, 132 + a, 22, c, 71);
    rock(g, 192, 132 - a, 22, c, 73);
    rock(g, 128, 134, 52, c, 79);
    rock(g, 128, 92, 22, c, 83, 1.3);
    g.strokeStyle = '#ffb040';
    g.shadowColor = '#ff5a10';
    g.shadowBlur = 12;
    g.lineWidth = 4;
    g.lineCap = 'round';
    for (const L of [[[100, 112], [118, 134], [108, 160]], [[156, 110], [140, 136], [150, 162]], [[118, 134], [140, 136]], [[56, 120], [70, 142]], [[200, 122], [186, 144]]]) {
      g.beginPath();
      L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    g.shadowBlur = 0;
    eyes(g, 128, 88, 8, 3.2, '#fff0a0', '#ff6a10');
  },
  /* Sturmwolke: dunkle Wolke mit Blitzen */
  stormCloud(g, C, f) {
    const { puff } = GMH;
    puff(g, 128, 128, 96, 10, '#6a7890', 0.95, 13);
    puff(g, 118, 120, 64, 7, '#8a98b0', 0.9, 17);
    g.strokeStyle = '#fff6a0';
    g.shadowColor = '#ffe96a';
    g.shadowBlur = 12;
    g.lineWidth = 3.5;
    const pts = f ? [[100, 100], [116, 124], [104, 128], [124, 158]] : [[150, 96], [138, 122], [152, 126], [134, 160]];
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.shadowBlur = 0;
  },
  /* Schlammkoloss: Schlammleib mit Tropfen, Steinbrocken darin */
  mudColossus(g, C, f) {
    const { S, blob, rock, leg, eyes } = GMH,
      c = '#6a5434',
      sw = f ? 0.4 : -0.4;
    for (const [x, y, a] of [[-40, 104, Math.PI + 0.5 + sw], [40, 104, -0.5 - sw], [-40, 166, Math.PI - 0.5 - sw], [40, 166, 0.5 + sw]]) leg(g, 128 + x, y, a, 22, 18, c);
    blob(g, 128, 136, 52, 62, c, 0, 1.4, 0.45);
    g.fillStyle = 'rgba(90,140,170,.45)';
    for (const [x, y, r] of [[108, 120, 10], [150, 150, 8], [126, 170, 7]]) {
      g.beginPath();
      g.ellipse(x, y, r, r * 0.7, 0.3, 0, 7);
      g.fill();
    }
    rock(g, 146, 116, 11, '#8a7a68', 3);
    rock(g, 110, 156, 9, '#8a7a68', 5);
    blob(g, 128, 78, 24, 22, c, 0, 1.4);
    eyes(g, 128, 74, 9, 3.2);
  },
  /* Windhose (Fels+Luft): Staubwirbel mit kreisenden Steinen */
  dustDevil(g, C, f) {
    const { swirl, rock } = GMH;
    swirl(g, 128, 128, 6, 88, 1.3, 3, 'rgba(200,170,120,.6)', 14, f * 0.5);
    swirl(g, 128, 128, 6, 74, 1.3, 3, 'rgba(240,230,210,.75)', 4, f * 0.5 + 0.3);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + f * 0.6;
      rock(g, 128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62, 9, '#a08060', 90 + i, 1.3);
    }
    rock(g, 128, 128, 14, '#a08060', 99, 1.3);
  },
  /* Schatten: rauchige Gestalt mit Klauen */
  shade(g, C, f) {
    const { S, puff, limb, eyes } = GMH,
      c = C[0];
    puff(g, 128, 146, 80, 8, '#2a1e3a', 0.85, f ? 3 : 6);
    for (const s of [-1, 1]) {
      limb(g, 128 + s * 20, 120, 128 + s * 56, 92 + (f ? -10 : 6), 9, 'rgba(30,20,44,.95)');
      for (const d of [-8, 0, 8]) limb(g, 128 + s * 56, 92 + (f ? -10 : 6), 128 + s * 64 + d * 0.3, 74 + (f ? -10 : 6) + Math.abs(d), 3, 'rgba(30,20,44,.95)');
    }
    puff(g, 128, 112, 46, 5, '#3a2a54', 0.95, 4);
    eyes(g, 128, 106, 8, 3.2, '#e8d0ff', S(c, 1.3));
  },
  /* Nachtmahr: dunkles Pferd mit Rauchmähne */
  nightmare(g, C, f) {
    const { S, blob, leg, puff, eyes } = GMH,
      c = '#3a2e48',
      sw = f ? 0.55 : -0.55;
    /* Beine von oben: vorn nach vorn, hinten nach hinten ausgreifend, diagonal im Wechsel */
    for (const [x, y, a, d] of [[-16, 96, -Math.PI / 2 - 0.35, 1], [16, 96, -Math.PI / 2 + 0.35, -1], [-16, 172, Math.PI / 2 + 0.35, -1], [16, 172, Math.PI / 2 - 0.35, 1]])
      leg(g, 128 + x, y, a + d * sw * 0.6, 26, 9, c);
    puff(g, 128, 204, 28, 4, '#6a4a9a', 0.7, f ? 5 : 8);
    blob(g, 128, 136, 26, 58, c, 0, 1.6, 0.5);
    blob(g, 128, 68, 14, 28, c, 0, 1.6);
    puff(g, 128, 92, 26, 5, '#8a6bb8', 0.75, f ? 2 : 7);
    eyes(g, 128, 56, 8, 3, '#ffb0ff', '#c060ff');
  },
  /* Schattendrache: Fledermausflügel, Hörner, Schwanz */
  shadowDragon(g, C, f) {
    const { S, blob, wing, eyes } = GMH,
      c = '#4a3a64';
    g.strokeStyle = S(c, 0.7);
    g.lineCap = 'round';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(128, 160);
    g.bezierCurveTo(128 + (f ? 26 : -26), 196, 128 + (f ? -20 : 20), 224, 128, 250);
    g.stroke();
    for (const s of [-1, 1]) wing(g, 128 + s * 16, 112, s, 112, '#5a4878', f, 'bat');
    blob(g, 128, 128, 24, 44, c, 0, 1.5);
    blob(g, 128, 70, 16, 22, c, 0, 1.6);
    g.fillStyle = '#cbb8e8';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + s * 8, 60);
      g.lineTo(128 + s * 22, 40);
      g.lineTo(128 + s * 14, 64);
      g.fill();
    }
    eyes(g, 128, 62, 7, 2.8, '#d8a0ff', '#b050ff');
  },
  /* Höllenhund: dunkler Hund mit Flammenmähne */
  hellhound(g, C, f) {
    const { S, blob, leg, flames, eyes } = GMH,
      c = '#3a2a2a',
      sw = f ? 0.5 : -0.5;
    for (const [x, y, a] of [[-24, 100, Math.PI + 1 + sw * 0.6], [24, 100, -1 - sw * 0.6], [-24, 168, Math.PI - 1 - sw * 0.6], [24, 168, 1 + sw * 0.6]]) leg(g, 128 + x, y, a, 26, 10, c);
    g.strokeStyle = S(c, 0.8);
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(128, 186);
    g.quadraticCurveTo(128 + (f ? 20 : -20), 212, 128 + (f ? 6 : -6), 232);
    g.stroke();
    blob(g, 128, 136, 30, 54, c, 0, 1.7, 0.5);
    flames(g, 128, 96, 18, 10, 26, '#ff6a20', f * 0.4);
    blob(g, 128, 70, 18, 24, c, 0, 1.7);
    eyes(g, 128, 60, 8, 3.2, '#fff0a0', '#ff3a10');
  },
  /* Moorgeist: trüber Geist mit Schilf und Tropfen */
  bogSpirit(g, C, f) {
    const { puff, limb, blob, eyes } = GMH;
    puff(g, 128, 134, 84, 8, '#4a6a5a', 0.8, f ? 3 : 8);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3,
        w = f ? 6 : -6;
      limb(g, 128 + Math.cos(a) * 22, 134 + Math.sin(a) * 22, 128 + Math.cos(a) * 58 + w, 134 + Math.sin(a) * 58, 3, 'rgba(110,140,70,.9)');
    }
    blob(g, 128, 122, 22, 22, '#5a7a6a', 0, 1.5, 0.6);
    eyes(g, 128, 118, 8, 3, '#d8ffb0', '#90ff60');
  },
  /* Klagegeist: zerfetzter Schleier, weit offenes Gesicht */
  banshee(g, C, f) {
    const { S, blob, eyes } = GMH;
    for (let i = 0; i < 7; i++) {
      const x = 128 + (i - 3) * 13,
        w = (f ? 1 : -1) * (i % 2 ? 10 : -10);
      g.fillStyle = `rgba(200,210,235,${0.35 + (i % 2) * 0.2})`;
      g.beginPath();
      g.moveTo(x - 9, 120);
      g.quadraticCurveTo(x + w, 170, x + w * 0.5, 220 - (i % 3) * 14);
      g.quadraticCurveTo(x + w * 0.2, 170, x + 9, 120);
      g.fill();
    }
    for (const s of [-1, 1]) {
      g.strokeStyle = 'rgba(210,220,245,.6)';
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + s * 20, 116);
      g.quadraticCurveTo(128 + s * 52, 96 - f * 10, 128 + s * 60, 64);
      g.stroke();
    }
    blob(g, 128, 112, 26, 26, '#c8d0e8', 0, 1.3, 0.7);
    g.fillStyle = '#1a1030';
    g.beginPath();
    g.ellipse(128, 118, 6, 9, 0, 0, 7);
    g.fill();
    eyes(g, 128, 104, 9, 3.6, '#1a1030', '#6a4aff');
  },
  /* Gruftkoloss: Grabsteinrücken, Knochenarme, Schädel */
  cryptColossus(g, C, f) {
    const { S, rock, limb, blob, eyes } = GMH,
      c = '#6a6470',
      a = f ? 10 : -10;
    for (const s of [-1, 1]) {
      limb(g, 128 + s * 40, 120, 128 + s * 74, 110 + a * s, 10, '#d8d0c0');
      blob(g, 128 + s * 76, 108 + a * s, 13, 13, '#e8e0d0', 0, 1.2, 0.6);
    }
    rock(g, 128, 138, 50, c, 113);
    g.fillStyle = S(c, 0.9);
    g.beginPath();
    g.roundRect(104, 140, 48, 44, [24, 24, 4, 4]);
    g.fill();
    g.strokeStyle = S(c, 0.4);
    g.lineWidth = 3;
    g.stroke();
    limb(g, 128, 150, 128, 172, 4, S(c, 0.45));
    limb(g, 118, 158, 138, 158, 4, S(c, 0.45));
    blob(g, 128, 92, 20, 22, '#e8e0d0', 0, 1.2, 0.55);
    eyes(g, 128, 90, 7, 3.4, '#b0ffd0', '#40ff90');
  }
};

/* ---------- Zuordnung: Wesen → Gestalt, Bewegung, Hauch, Teilchen ----------
   mo: walk (Beine im Wechsel), fly (Flügelschlag, schwebt), float (schwebt, dreht sich nicht), slither (Windungen)
   au: Hauch unter dem Wesen (f Flammen, i Wellen, b Wind, r Staub, d Rauch, x Wirbel)
   pt: Teilchen [Art, je Sekunde]; Arten: ember, drop, wind, dust, smoke, mist, spark, leaf, ash */
const GMD = {
  SAL: { art: 'salamander', mo: 'walk', au: 'f', pt: [['ember', 3]] },
  FEL: { art: 'fireElemental', mo: 'float', au: 'f', pt: [['ember', 9]] },
  PHX: { art: 'phoenix', mo: 'fly', au: 'f', pt: [['ember', 8]] },
  KOB: { art: 'nix', mo: 'walk', au: 'i', pt: [['drop', 3]] },
  EGO: { art: 'floodGolem', mo: 'walk', au: 'i', pt: [['drop', 5]] },
  WYR: { art: 'seaSerpent', mo: 'slither', au: 'i', pt: [['drop', 4]] },
  IRL: { art: 'windSpirit', mo: 'float', au: 'b', pt: [['wind', 4]] },
  SGE: { art: 'stormSpirit', mo: 'float', au: 'b', pt: [['wind', 6], ['spark', 1]] },
  DVO: { art: 'stormBird', mo: 'fly', au: 'b', pt: [['wind', 4], ['spark', 0.6]] },
  FLS: { art: 'stoneling', mo: 'walk', au: 'r', pt: [['dust', 2]] },
  WHU: { art: 'forestWarden', mo: 'walk', au: 'r', pt: [['leaf', 2]] },
  BGI: { art: 'mountainGiant', mo: 'walk', au: 'r', pt: [['dust', 4]] },
  NGE: { art: 'mistSpirit', mo: 'float', au: 'i', pt: [['mist', 4]] },
  KUG: { art: 'fireWhirl', mo: 'float', au: 'x', pt: [['ember', 10]] },
  LGO: { art: 'lavaGolem', mo: 'walk', au: 'f', pt: [['ember', 4], ['ash', 2]] },
  HWO: { art: 'stormCloud', mo: 'float', au: 'b', pt: [['drop', 6], ['spark', 0.8]] },
  MAM: { art: 'mudColossus', mo: 'walk', au: 'r', pt: [['drop', 2], ['dust', 2]] },
  MGO: { art: 'dustDevil', mo: 'float', au: 'x', pt: [['dust', 6]] },
  SCH: { art: 'shade', mo: 'float', au: 'd', pt: [['smoke', 4]] },
  NMA: { art: 'nightmare', mo: 'walk', au: 'd', pt: [['smoke', 4]] },
  SDR: { art: 'shadowDragon', mo: 'fly', au: 'd', pt: [['smoke', 4]] },
  HHU: { art: 'hellhound', mo: 'walk', au: 'f', pt: [['ember', 4], ['smoke', 2]] },
  MGE: { art: 'bogSpirit', mo: 'float', au: 'd', pt: [['mist', 3], ['drop', 1]] },
  BSH: { art: 'banshee', mo: 'float', au: 'd', pt: [['mist', 4]] },
  GRU: { art: 'cryptColossus', mo: 'walk', au: 'd', pt: [['smoke', 3], ['dust', 1]] }
};

/* ---------- Hauch (Aura) je Art: weiche Textur, die sich dreht und pulsiert ---------- */
const GMAU = {
  f: { blend: 'add', a: 0.42, draw: g => GMH.flames(g, 128, 128, 58, 18, 46, '#ff7a2f', 0, 1.2) },
  i: {
    blend: 'add',
    a: 0.5,
    draw(g) {
      for (const [r, a] of [[70, 0.5], [92, 0.35], [112, 0.2]]) {
        g.strokeStyle = `rgba(140,210,255,${a})`;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(128, 128, r, 0.2, Math.PI * 1.7);
        g.stroke();
      }
    }
  },
  b: { blend: 'add', a: 0.5, draw: g => GMH.swirl(g, 128, 128, 40, 118, 0.6, 5, 'rgba(230,245,255,.55)', 4) },
  r: {
    blend: 'normal',
    a: 0.35,
    draw: g => {
      const gr = g.createRadialGradient(128, 128, 40, 128, 128, 120);
      gr.addColorStop(0, 'rgba(120,90,50,.0)');
      gr.addColorStop(0.6, 'rgba(120,90,50,.45)');
      gr.addColorStop(1, 'rgba(120,90,50,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    }
  },
  d: { blend: 'normal', a: 0.5, draw: g => GMH.puff(g, 128, 128, 140, 12, '#2a1a40', 0.6, 19) },
  x: { blend: 'add', a: 0.45, draw: g => GMH.swirl(g, 128, 128, 30, 122, 1.1, 4, 'rgba(255,200,140,.5)', 7) }
};

/* ---------- Teilchen: Aussehen und Verhalten ----------
   col Farbe, add leuchtend, sz Größe (Anteil der Wesengröße), life ms, v Tempo nach außen, up Aufstieg (nach oben im Bild),
   grow Wachstum über die Lebenszeit, spin Kreisen um das Wesen, ring Startabstand */
const GMP = {
  ember: { col: 0xffa040, add: 1, sz: 0.105, life: 900, v: 0.25, up: 0.55, grow: -0.7, ring: 0.25 },
  spark: { col: 0xfff3a0, add: 1, sz: 0.09, life: 260, v: 1.1, up: 0, grow: -0.5, ring: 0.2 },
  drop: { col: 0x8fd4ff, add: 0, sz: 0.075, life: 700, v: 0.45, up: -0.2, grow: -0.3, ring: 0.3 },
  wind: { col: 0xeef8ff, add: 1, sz: 0.09, life: 900, v: 0.1, up: 0, grow: 0.2, spin: 2.2, ring: 0.45 },
  dust: { col: 0xb89a70, add: 0, sz: 0.15, life: 800, v: 0.3, up: 0.05, grow: 1.2, ring: 0.35 },
  smoke: { col: 0x3a2a54, add: 0, sz: 0.24, life: 1300, v: 0.15, up: 0.25, grow: 1.4, ring: 0.2 },
  mist: { col: 0xdfe8f0, add: 0, sz: 0.3, life: 1600, v: 0.12, up: 0.1, grow: 1, ring: 0.3 },
  leaf: { col: 0x6aa040, add: 0, sz: 0.09, life: 1400, v: 0.35, up: -0.05, grow: 0, spin: 0.8, ring: 0.35 },
  ash: { col: 0x5a5050, add: 0, sz: 0.075, life: 1400, v: 0.15, up: 0.45, grow: 0, ring: 0.2 }
};
