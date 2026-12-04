/* Autobattler · Gestalten der Beschwörungen (Draufsicht, Blick nach oben = −y, Mitte 128|128, Bild 256 px).
   Jedes der 25 Elementarwesen hat eine eigene Zeichnung mit zwei Bewegungsbildern (f = 0 | 1: Beine, Flügel,
   Windungen, Ranken) sowie einen Hauch (Aura) und Teilchen seines Elements. Die Bühne dazu steht in 48-gfx-monsters.js.
   0.18: alle Gestalten neu und feiner gezeichnet; Feinzeichen-Werkzeuge in GMX (Schuppen, Risse, Krallen, Hörner,
   Federn, Flügel, Augen, Strähnen, Platten, Tropfen, Glühen, Zähne, Flammenzungen).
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

/* ---------- Feinzeichnung (0.18): Schuppen, Risse, Krallen, Hörner, Federn, Augen, Strähnen, Platten ---------- */
const GMX = {
  /* Ellipse als Pfad */
  ep(g, x, y, rx, ry, rot = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, 7);
  },
  /* gefüllte Fläche mit Verlauf von oben links (Licht) nach unten rechts */
  shade(g, x, y, r, c, hi = 1.3, lo = 0.45) {
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, gmShade(c, hi));
    gr.addColorStop(0.55, gmShade(c, 0.85));
    gr.addColorStop(1, gmShade(c, lo));
    return gr;
  },
  /* Zeichnen nur innerhalb eines Pfades (path: g => …) */
  clip(g, path, draw) {
    g.save();
    path(g);
    g.clip();
    draw();
    g.restore();
  },
  /* Schuppen in Reihen über eine Fläche (innerhalb von clip benutzen) */
  scales(g, x0, y0, w, h, s, c, a = 0.55) {
    g.lineWidth = Math.max(1, s * 0.16);
    for (let row = 0, y = y0; y < y0 + h + s; y += s * 0.62, row++)
      for (let x = x0 - (row % 2) * s * 0.5; x < x0 + w + s; x += s) {
        g.strokeStyle = gmShade(c, 0.35, a);
        g.beginPath();
        g.arc(x, y, s * 0.52, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
        g.strokeStyle = gmShade(c, 1.45, a * 0.6);
        g.beginPath();
        g.arc(x - s * 0.08, y - s * 0.1, s * 0.4, 1.15 * Math.PI, 1.6 * Math.PI);
        g.stroke();
      }
  },
  /* Sprenkel (Hauttextur, Moos, Poren) */
  dots(g, x, y, rx, ry, n, col, r0, r1, seed) {
    const R = GMH.rnd(seed);
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const a = R() * 7,
        d = Math.sqrt(R());
      g.beginPath();
      g.arc(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, r0 + R() * (r1 - r0), 0, 7);
      g.fill();
    }
  },
  /* verzweigte Risse, optional leuchtend (Glut, Magie) */
  cracks(g, x, y, r, n, col, w, seed, glow) {
    const R = GMH.rnd(seed);
    g.save();
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (glow) {
      g.shadowColor = glow;
      g.shadowBlur = w * 4;
    }
    for (let i = 0; i < n; i++) {
      let a = R() * 7,
        px = x + Math.cos(a) * r * 0.15,
        py = y + Math.sin(a) * r * 0.15;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(px, py);
      const k = 3 + Math.floor(R() * 3);
      for (let j = 0; j < k; j++) {
        a += (R() - 0.5) * 1.1;
        const l = (r / k) * (0.7 + R() * 0.6);
        px += Math.cos(a) * l;
        py += Math.sin(a) * l;
        g.lineTo(px, py);
        if (R() < 0.35) {
          const b = a + (R() < 0.5 ? 0.9 : -0.9);
          g.moveTo(px, py);
          g.lineTo(px + Math.cos(b) * l * 0.6, py + Math.sin(b) * l * 0.6);
          g.moveTo(px, py);
        }
      }
      g.stroke();
    }
    g.restore();
  },
  /* Krallen am Ende eines Glieds: Punkt (x, y), Richtung a */
  claws(g, x, y, a, n, len, w, col) {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const b = a + (i - (n - 1) / 2) * 0.42;
      g.save();
      g.translate(x + Math.cos(b) * w * 0.6, y + Math.sin(b) * w * 0.6);
      g.rotate(b);
      g.beginPath();
      g.moveTo(0, -w * 0.28);
      g.quadraticCurveTo(len * 0.7, -w * 0.25, len, w * 0.12);
      g.quadraticCurveTo(len * 0.5, w * 0.1, 0, w * 0.28);
      g.closePath();
      g.fill();
      g.restore();
    }
  },
  /* gebogenes Horn von (x, y) in Richtung a, Biegung b */
  horn(g, x, y, a, len, w, c, b = 0.5) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, gmShade(c, 0.6));
    gr.addColorStop(1, gmShade(c, 1.5));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, -w);
    g.quadraticCurveTo(len * 0.6, -w - len * b * 0.4, len, -len * b * 0.5);
    g.quadraticCurveTo(len * 0.55, w * 0.2 - len * b * 0.2, 0, w);
    g.closePath();
    g.fill();
    g.strokeStyle = gmShade(c, 0.3, 0.8);
    g.lineWidth = 1.2;
    for (let t = 0.25; t < 0.9; t += 0.2) {
      g.beginPath();
      g.moveTo(len * t, -w * (1 - t) - len * b * 0.35 * t);
      g.lineTo(len * t, w * (1 - t) * 0.8 - len * b * 0.2 * t);
      g.stroke();
    }
    g.restore();
  },
  /* einzelne Feder mit Kiel: Ansatz (x, y), Richtung a */
  feather(g, x, y, a, len, w, c, tip) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, gmShade(c, 0.7));
    gr.addColorStop(0.65, gmShade(c, 1.15));
    gr.addColorStop(1, tip || gmShade(c, 1.5));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -w, len, -w * 0.15);
    g.quadraticCurveTo(len * 0.5, w * 0.9, 0, 0);
    g.fill();
    g.strokeStyle = gmShade(c, 0.35, 0.7);
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = gmShade(c, 1.6, 0.8);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(2, 0);
    g.quadraticCurveTo(len * 0.5, -w * 0.15, len * 0.96, -w * 0.12);
    g.stroke();
    g.restore();
  },
  /* Vogelflügel aus Federn in drei Lagen; Ansatz (x, y), Seite s, Spanne w, f: 0 ausgebreitet, 1 angehoben */
  birdWing(g, x, y, s, w, c, f, tip, c2) {
    g.save();
    g.translate(x, y);
    g.scale(s, 1);
    g.rotate(f ? -0.35 : 0.1);
    const sp = f ? 0.8 : 1;
    /* Handschwingen (lang, außen) */
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      GMX.feather(g, w * (0.32 + 0.5 * t) * sp, -6 + t * 18, -0.55 + t * 1.15, w * (0.62 - 0.12 * t) * sp, 9, c2 || c, tip);
    }
    /* Armschwingen */
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      GMX.feather(g, w * 0.08 + w * 0.32 * t * sp, 4 + t * 6, 0.9 + t * 0.35, w * 0.42 * sp, 8, c, tip);
    }
    /* Deckfedern */
    g.fillStyle = GMX.shade(g, w * 0.3, 0, w * 0.4, c, 1.35, 0.6);
    g.beginPath();
    g.moveTo(0, -8);
    g.quadraticCurveTo(w * 0.45 * sp, -16, w * 0.78 * sp, 2);
    g.quadraticCurveTo(w * 0.45 * sp, 22, 0, 18);
    g.closePath();
    g.fill();
    g.strokeStyle = gmShade(c, 0.4, 0.6);
    g.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.arc(w * 0.12 * i * sp, 6, 7, 0.2, Math.PI - 0.2);
      g.stroke();
    }
    g.restore();
  },
  /* Hautflügel (Fledermaus/Drache) mit Fingerknochen und Membranadern */
  batWing(g, x, y, s, w, c, f, bone) {
    g.save();
    g.translate(x, y);
    g.scale(s, 1);
    g.rotate(f ? -0.3 : 0.12);
    const sp = f ? 0.78 : 1,
      tips = [
        [w * 0.55 * sp, -w * 0.5],
        [w * 0.98 * sp, -w * 0.18],
        [w * 0.9 * sp, w * 0.22],
        [w * 0.58 * sp, w * 0.44],
        [w * 0.22 * sp, w * 0.5]
      ],
      wrist = [w * 0.42 * sp, -w * 0.18];
    g.beginPath();
    g.moveTo(0, -10);
    g.lineTo(wrist[0], wrist[1]);
    g.lineTo(tips[0][0], tips[0][1]);
    for (let i = 1; i < tips.length; i++) {
      const [px, py] = tips[i - 1],
        [qx, qy] = tips[i];
      g.quadraticCurveTo((px + qx) / 2 - w * 0.06, (py + qy) / 2 + w * 0.02, qx, qy);
    }
    g.quadraticCurveTo(w * 0.1, w * 0.35, 0, 26);
    g.closePath();
    const gr = g.createRadialGradient(wrist[0], wrist[1], 4, wrist[0], wrist[1], w);
    gr.addColorStop(0, gmShade(c, 0.95));
    gr.addColorStop(1, gmShade(c, 0.5));
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = gmShade(c, 0.28);
    g.lineWidth = 2.4;
    g.stroke();
    /* Adern */
    g.strokeStyle = gmShade(c, 0.4, 0.5);
    g.lineWidth = 1;
    for (const [tx, ty] of tips)
      for (const k of [0.35, 0.65]) {
        g.beginPath();
        g.moveTo(wrist[0] + (tx - wrist[0]) * k, wrist[1] + (ty - wrist[1]) * k);
        g.quadraticCurveTo(wrist[0] + (tx - wrist[0]) * k + 10, wrist[1] + (ty - wrist[1]) * k + 18, wrist[0] + (tx - wrist[0]) * (k + 0.1) - 6, wrist[1] + (ty - wrist[1]) * (k + 0.1) + 24);
        g.stroke();
      }
    /* Knochen */
    const B = bone || gmShade(c, 0.32);
    GMH.limb(g, 0, -8, wrist[0], wrist[1], 6, B);
    for (const [tx, ty] of tips.slice(0, 4)) GMH.limb(g, wrist[0], wrist[1], tx, ty, 3, B);
    GMX.claws(g, wrist[0], wrist[1], -2.2, 1, 12, 6, gmShade('#e8dcc0', 0.9));
    g.restore();
  },
  /* Auge mit Iris und Pupille (schlitz = Reptil/Katze) */
  eye(g, x, y, r, iris, slit, glow) {
    g.save();
    if (glow) {
      g.shadowColor = glow;
      g.shadowBlur = r * 3;
    }
    g.fillStyle = iris;
    GMX.ep(g, x, y, r, r * 0.78);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(10,6,4,.95)';
    if (slit) GMX.ep(g, x, y, r * 0.22, r * 0.7);
    else GMX.ep(g, x, y, r * 0.42, r * 0.42);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    GMX.ep(g, x - r * 0.35, y - r * 0.3, r * 0.22, r * 0.18);
    g.fill();
    g.restore();
  },
  /* fließende Strähnen (Haar, Wasser, Nebel, Mähne) von (x, y) aus, Richtung a */
  strands(g, x, y, a, n, len, spread, w, c, wave, seed) {
    const R = GMH.rnd(seed);
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const b = a + (i / Math.max(1, n - 1) - 0.5) * spread,
        l = len * (0.75 + R() * 0.5),
        ex = x + Math.cos(b) * l,
        ey = y + Math.sin(b) * l,
        nx = -Math.sin(b) * wave * (R() < 0.5 ? 1 : -1),
        ny = Math.cos(b) * wave * (R() < 0.5 ? 1 : -1);
      g.strokeStyle = gmShade(c, 0.7 + R() * 0.8, 0.85);
      g.lineWidth = w * (0.6 + R() * 0.6);
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (ex - x) * 0.33 + nx, y + (ey - y) * 0.33 + ny, x + (ex - x) * 0.66 - nx, y + (ey - y) * 0.66 - ny, ex, ey);
      g.stroke();
    }
  },
  /* Platte/Panzerstück aus Punkten mit Kante (Stein, Obsidian, Rüstung) */
  plate(g, pts, c, hi = 1.3, edge) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    const xs = pts.map(p => p[0]),
      ys = pts.map(p => p[1]),
      cx = (Math.min(...xs) + Math.max(...xs)) / 2,
      cy = (Math.min(...ys) + Math.max(...ys)) / 2,
      r = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
    g.fillStyle = GMX.shade(g, cx, cy, r, c, hi, 0.4);
    g.fill();
    g.strokeStyle = edge || gmShade(c, 0.25);
    g.lineWidth = 2;
    g.stroke();
    /* Lichtkante oben links */
    g.strokeStyle = gmShade(c, 1.7, 0.6);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    g.lineTo(pts[1][0], pts[1][1]);
    g.stroke();
  },
  /* unregelmäßiges Vieleck um (x, y) als Punktliste */
  poly(x, y, r, n, seed, jit = 0.3, rot = 0) {
    const R = GMH.rnd(seed),
      P = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2 + (R() - 0.5) * jit,
        rr = r * (1 - jit / 2 + R() * jit);
      P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    return P;
  },
  /* Tropfen (Wasser, Schlamm, Lava) nach unten im Bild */
  drip(g, x, y, l, w, c) {
    g.fillStyle = GMX.shade(g, x, y + l / 2, l, c, 1.4, 0.5);
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w, y + l * 0.7, x, y + l);
    g.quadraticCurveTo(x + w, y + l * 0.7, x + w, y);
    g.closePath();
    g.fill();
  },
  /* Glanzlicht */
  gloss(g, x, y, rx, ry, a = 0.45, rot = -0.5) {
    const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    gr.addColorStop(0, `rgba(255,255,255,${a})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    GMX.ep(g, x, y, rx, ry, rot);
    g.fill();
  },
  /* Glühen (Kern, Laterne, Auge) */
  glow(g, x, y, r, col, a = 0.8) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, gmShade(col, 1.6, a));
    gr.addColorStop(0.4, gmShade(col, 1.1, a * 0.6));
    gr.addColorStop(1, gmShade(col, 1, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  },
  /* Zahnreihe im offenen Maul: Bogen um (x, y) */
  teeth(g, x, y, r, n, a0, a1, l, col = '#f2ead6') {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5)) / n,
        px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      g.beginPath();
      g.moveTo(px - Math.sin(a) * 2.2, py + Math.cos(a) * 2.2);
      g.lineTo(px - Math.cos(a) * l, py - Math.sin(a) * l);
      g.lineTo(px + Math.sin(a) * 2.2, py - Math.cos(a) * 2.2);
      g.fill();
    }
  },
  /* Flammenzunge als Form (für Kämme, Mähnen) von (x, y) Richtung a */
  tongue(g, x, y, a, len, w, c, inner) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, inner || gmShade(c, 1.6));
    gr.addColorStop(0.5, gmShade(c, 1.05));
    gr.addColorStop(1, gmShade(c, 0.7, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, -w);
    g.bezierCurveTo(len * 0.4, -w * 1.1, len * 0.7, w * 0.3, len, -w * 0.2);
    g.bezierCurveTo(len * 0.6, w * 0.9, len * 0.3, w * 1.1, 0, w);
    g.closePath();
    g.fill();
    g.restore();
  }
};

/* ---------- die 25 Gestalten (0.18 neu gezeichnet: Schuppen, Federn, Risse, Gesichter, Krallen) ---------- */
const GMA = {
  /* Salamander: Feuerechse mit Schuppenrücken, Flammenkamm, Krallenfüßen und glühender Schwanzspitze */
  salamander(g, C, f) {
    const { S } = GMH,
      { ep, clip, scales, claws, eye, tongue, cracks, glow } = GMX,
      c = C[0],
      sw = f ? 1 : -1;
    /* Schwanz: geschwungen, glühende Spitze */
    const tail = [
      [128, 168],
      [128 + 26 * sw, 196],
      [128 - 22 * sw, 222],
      [128 + 8 * sw, 248]
    ];
    g.lineCap = 'round';
    for (const [w, k] of [[20, 0.45], [14, 0.8], [6, 1.2]]) {
      g.strokeStyle = S(c, k);
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...tail[0]);
      g.bezierCurveTo(...tail[1], ...tail[2], ...tail[3]);
      g.stroke();
    }
    tongue(g, tail[3][0], tail[3][1] - 4, Math.PI / 2 + 0.3 * sw, 18, 6, '#ffb040');
    /* Beine mit Ellbogen und Krallen */
    for (const [x, y, s, fw] of [[-20, 102, -1, 1], [20, 102, 1, -1], [-20, 158, -1, -1], [20, 158, 1, 1]]) {
      const st = fw * sw * 0.45,
        kx = 128 + x + s * 22,
        ky = y + (fw > 0 ? -6 : 6) + st * 18,
        fx = kx + s * 6,
        fy = ky + (y < 130 ? -22 : 22) - st * 10;
      GMH.limb(g, 128 + x, y, kx, ky, 12, S(c, 0.42));
      GMH.limb(g, kx, ky, fx, fy, 9, S(c, 0.5));
      GMH.blob(g, fx, fy, 7, 6, c, 0, 1, 0.4);
      claws(g, fx, fy, y < 130 ? -Math.PI / 2 + s * 0.4 : Math.PI / 2 - s * 0.4, 4, 9, 7, S('#2a1206', 1));
    }
    /* Rumpf mit Schuppen und Bauchglut */
    const body = gg => ep(gg, 128, 132, 26, 52);
    g.fillStyle = GMX.shade(g, 128, 132, 52, c, 1.35, 0.42);
    body(g);
    g.fill();
    clip(g, body, () => {
      scales(g, 98, 80, 60, 110, 9, c, 0.6);
      cracks(g, 128, 140, 26, 4, 'rgba(255,200,90,.85)', 1.6, 7, '#ffb040');
    });
    /* Flammenkamm entlang der Wirbelsäule */
    for (let i = 0; i < 9; i++) {
      const y = 86 + i * 11,
        s = i % 2 ? 1 : -1;
      tongue(g, 128, y, -Math.PI / 2 + s * (0.5 + 0.15 * sw) - 0.2, 20 - Math.abs(i - 4) * 1.5, 5, '#ff8a30', '#fff0a0');
    }
    g.strokeStyle = S(c, 0.3);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(128, 86);
    g.lineTo(128, 182);
    g.stroke();
    /* Kopf: keilförmig mit Nüstern und Schlitzaugen */
    g.fillStyle = GMX.shade(g, 128, 64, 26, c, 1.4, 0.45);
    g.beginPath();
    g.moveTo(128, 30);
    g.bezierCurveTo(146, 34, 152, 60, 146, 80);
    g.quadraticCurveTo(128, 90, 110, 80);
    g.bezierCurveTo(104, 60, 110, 34, 128, 30);
    g.fill();
    clip(g, gg => {
      gg.beginPath();
      gg.moveTo(128, 30);
      gg.bezierCurveTo(146, 34, 152, 60, 146, 80);
      gg.quadraticCurveTo(128, 90, 110, 80);
      gg.bezierCurveTo(104, 60, 110, 34, 128, 30);
    }, () => scales(g, 104, 40, 48, 50, 7, c, 0.5));
    g.fillStyle = S(c, 0.25);
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 5, 36, 1.6, 2.4);
      g.fill();
    }
    for (const s of [-1, 1]) eye(g, 128 + s * 13, 58, 5.5, '#ffd84a', true, '#ffa020');
    glow(g, 128, 140, 34, '#ff8a30', 0.25);
  },
  /* Feuerelementar: Gestalt aus drei Flammenschichten, Glutkörper mit Rissen, Flammenarme mit Händen */
  fireElemental(g, C, f) {
    const { S, flames } = GMH,
      { ep, cracks, glow, tongue, eye } = GMX,
      c = C[0],
      R = GMH.rnd(5);
    /* Flammenmantel: drei Ringe, außen dunkelrot, innen gelb */
    flames(g, 128, 136, 50, 16, 50, '#c8341a', f * 0.2, 1.1);
    flames(g, 128, 136, 42, 14, 40, c, 0.3 + f * 0.25, 1.4);
    flames(g, 128, 132, 30, 11, 30, '#ffc24a', 0.6 + f * 0.3, 1.6);
    /* Arme mit flammenden Händen */
    for (const s of [-1, 1]) {
      const hx = 128 + s * (f ? 66 : 60),
        hy = 112 + s * (f ? -10 : 10);
      g.lineCap = 'round';
      for (const [w, k] of [[18, 0.6], [11, 1.1]]) {
        g.strokeStyle = S(c, k);
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(128 + s * 24, 116);
        g.quadraticCurveTo(128 + s * 44, 130, hx, hy);
        g.stroke();
      }
      for (let i = 0; i < 5; i++) tongue(g, hx, hy, -Math.PI / 2 + s * 0.4 + (i - 2) * 0.4, 20 + R() * 8, 4, '#ffb040', '#fff4c0');
      GMH.blob(g, hx, hy, 9, 9, '#ffe7a0', 0, 1.4, 0.8);
    }
    /* Körper: Glut mit dunklen Schlacken und leuchtenden Rissen */
    g.fillStyle = GMX.shade(g, 128, 132, 34, '#7a2410', 1.1, 0.45);
    ep(g, 128, 134, 28, 34);
    g.fill();
    cracks(g, 128, 134, 30, 6, '#ffd060', 2.4, 11, '#ff8a20');
    glow(g, 128, 130, 22, '#fff0b0', 0.7);
    /* Kopf mit Flammenhaar */
    for (let i = 0; i < 7; i++) tongue(g, 128 + (i - 3) * 5, 88, -Math.PI / 2 + (i - 3) * 0.28 + (f ? 0.08 : -0.08), 28 - Math.abs(i - 3) * 3, 5, '#ff9a30', '#fff7c8');
    GMH.blob(g, 128, 94, 15, 15, '#ffb84a', 0, 1.6, 0.75);
    eye(g, 122, 94, 3.6, '#ffffff', false, '#fff3a0');
    eye(g, 134, 94, 3.6, '#ffffff', false, '#fff3a0');
  },
  /* Phönix: Feuervogel mit dreilagigen Federflügeln, Federkrone, Pfauenaugen am Schwanz */
  phoenix(g, C, f) {
    const { S, flames } = GMH,
      { ep, feather, birdWing, eye, tongue, glow } = GMX,
      c = C[0];
    /* Schwanzfedern mit Augenflecken */
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * 0.13 + (f ? 0.04 : -0.04),
        len = 104 - Math.abs(i) * 9;
      feather(g, 128, 150, a, len, 11, c, 'rgba(255,230,120,.2)');
      const ex = 128 + Math.cos(a) * len * 0.82,
        ey = 150 + Math.sin(a) * len * 0.82;
      g.fillStyle = '#ffe070';
      ep(g, ex, ey, 6, 7);
      g.fill();
      g.fillStyle = '#b8240e';
      ep(g, ex, ey, 3, 3.6);
      g.fill();
    }
    /* Flügel */
    for (const s of [-1, 1]) birdWing(g, 128 + s * 12, 108, s, 78, c, f, 'rgba(255,240,140,.5)', '#ff9030');
    /* Körper mit Brustgefieder */
    g.fillStyle = GMX.shade(g, 128, 118, 36, c, 1.5, 0.55);
    ep(g, 128, 118, 20, 38);
    g.fill();
    g.strokeStyle = S('#ffd060', 1, 0.7);
    g.lineWidth = 1.5;
    for (let r = 0; r < 5; r++)
      for (let k = -1; k <= 1; k++) {
        g.beginPath();
        g.arc(128 + k * 9, 100 + r * 10, 6, 0.2, Math.PI - 0.2);
        g.stroke();
      }
    flames(g, 128, 116, 6, 8, 16, '#ffe080', f * 0.4);
    glow(g, 128, 118, 30, '#ffd060', 0.35);
    /* Kopf: Federkrone, Hakenschnabel */
    for (let i = -2; i <= 2; i++) tongue(g, 128 + i * 3, 70, -Math.PI / 2 + i * 0.32, 26 - Math.abs(i) * 4, 4, '#ffb030', '#fff6c0');
    GMH.blob(g, 128, 78, 13, 15, '#ffa030', 0, 1.6, 0.6);
    g.fillStyle = '#f2d080';
    g.beginPath();
    g.moveTo(122, 70);
    g.quadraticCurveTo(128, 54, 134, 70);
    g.quadraticCurveTo(128, 66, 122, 70);
    g.fill();
    g.strokeStyle = '#6a3a10';
    g.lineWidth = 1;
    g.stroke();
    eye(g, 121, 78, 3, '#fff2a0', false, '#ffd040');
    eye(g, 135, 78, 3, '#fff2a0', false, '#ffd040');
  },
  /* Nix: Wassergeist mit durchscheinendem Leib, wehendem Wasserhaar, Flossenohren, Schwimmhäuten */
  nix(g, C, f) {
    const { S } = GMH,
      { ep, strands, eye, gloss, dots, claws } = GMX,
      c = C[0],
      sw = f ? 1 : -1;
    /* Beine mit Flossen */
    for (const s of [-1, 1]) {
      const st = s * sw * 10;
      GMH.limb(g, 128 + s * 10, 150, 128 + s * 16, 186 + st, 11, S(c, 0.6));
      g.fillStyle = S(c, 1.1, 0.75);
      g.beginPath();
      g.moveTo(128 + s * 10, 186 + st);
      g.lineTo(128 + s * 30, 206 + st);
      g.lineTo(128 + s * 14, 208 + st);
      g.closePath();
      g.fill();
    }
    /* Wasserhaar weht nach hinten */
    strands(g, 128, 80, Math.PI / 2 + sw * 0.1, 11, 46, 0.55, 4, c, 6, 3);
    /* Arme mit Schwimmhäuten */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 44,
        hy = 110 + s * sw * 12;
      GMH.limb(g, 128 + s * 16, 108, hx, hy, 9, S(c, 0.65));
      g.fillStyle = S(c, 1.25, 0.7);
      g.beginPath();
      g.moveTo(hx, hy);
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + s * (0.6 + i * 0.35);
        g.lineTo(hx + Math.cos(a) * 14, hy + Math.sin(a) * 14);
      }
      g.closePath();
      g.fill();
      claws(g, hx, hy, -Math.PI / 2 + s * 0.9, 3, 7, 5, S(c, 0.4));
    }
    /* Leib: durchscheinend, Blasen im Inneren */
    const gr = g.createRadialGradient(118, 110, 4, 128, 126, 40);
    gr.addColorStop(0, S(c, 1.7, 0.95));
    gr.addColorStop(0.6, S(c, 1.05, 0.85));
    gr.addColorStop(1, S(c, 0.55, 0.9));
    g.fillStyle = gr;
    ep(g, 128, 126, 22, 32);
    g.fill();
    dots(g, 128, 130, 16, 24, 9, 'rgba(255,255,255,.55)', 1.2, 3, 9);
    gloss(g, 120, 114, 8, 14, 0.5);
    /* Kopf mit Flossenohren */
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 1.2, 0.85);
      g.beginPath();
      g.moveTo(128 + s * 14, 84);
      g.quadraticCurveTo(128 + s * 34, 70, 128 + s * 32, 92);
      g.quadraticCurveTo(128 + s * 24, 86, 128 + s * 14, 92);
      g.fill();
      g.strokeStyle = S(c, 0.5, 0.6);
      g.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(128 + s * 15, 87);
        g.lineTo(128 + s * (18 + i * 5), 76 + i * 3);
        g.stroke();
      }
    }
    GMH.blob(g, 128, 86, 15, 16, c, 0, 1.6, 0.6);
    eye(g, 122, 86, 3.6, '#e8fbff', false, '#8fe0ff');
    eye(g, 134, 86, 3.6, '#e8fbff', false, '#8fe0ff');
  },
  /* Flutgolem: Riese aus Wasser und Eis, Brandungskämme auf den Schultern, Muscheln, leuchtender Kern */
  floodGolem(g, C, f) {
    const { S } = GMH,
      { plate, poly, glow, gloss, dots, drip, eye } = GMX,
      c = C[0],
      sw = f ? 1 : -1;
    /* Beine (Eisblöcke) */
    for (const s of [-1, 1]) plate(g, poly(128 + s * 26, 186 + s * sw * 8, 18, 6, 40 + s), c, 1.2);
    /* Arme: Wellenstränge mit Faust aus Eis */
    for (const s of [-1, 1]) {
      const fx = 128 + s * 74,
        fy = 132 + s * sw * 14;
      g.lineCap = 'round';
      for (const [w, k] of [[26, 0.6], [16, 1], [6, 1.5]]) {
        g.strokeStyle = S(c, k, 0.95);
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(128 + s * 40, 100);
        g.quadraticCurveTo(128 + s * 70, 100, fx, fy);
        g.stroke();
      }
      plate(g, poly(fx, fy + 6, 16, 7, 60 + s), '#cfeeff', 1.5);
    }
    /* Rumpf: Wassermasse mit Eisplatten */
    const gr = g.createRadialGradient(116, 112, 8, 128, 130, 60);
    gr.addColorStop(0, S(c, 1.6, 0.95));
    gr.addColorStop(0.65, S(c, 0.95, 0.95));
    gr.addColorStop(1, S(c, 0.5, 0.95));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(128, 132, 46, 50, 0, 0, 7);
    g.fill();
    for (const [x, y, r, s] of [[104, 120, 14, 3], [150, 118, 13, 4], [128, 160, 16, 5], [110, 152, 10, 6], [150, 154, 11, 7]])
      plate(g, poly(x, y, r, 6, s, 0.4), '#d8f2ff', 1.4, 'rgba(40,90,140,.7)');
    dots(g, 128, 132, 36, 40, 14, 'rgba(255,255,255,.5)', 1.5, 3.5, 21);
    glow(g, 128, 134, 20, '#9ff0ff', 0.9);
    /* Brandungskämme auf den Schultern */
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 1.2);
      g.beginPath();
      g.moveTo(128 + s * 20, 104);
      g.quadraticCurveTo(128 + s * 44, 74, 128 + s * 62, 92);
      g.quadraticCurveTo(128 + s * 52, 84, 128 + s * 50, 96);
      g.quadraticCurveTo(128 + s * 40, 110, 128 + s * 20, 112);
      g.fill();
      g.fillStyle = '#f4fcff';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(128 + s * (40 + i * 6), 84 + i * 2, 3.5 - i * 0.5, 0, 7);
        g.fill();
      }
    }
    /* Muscheln */
    for (const [x, y] of [[100, 138], [158, 144]]) {
      g.fillStyle = '#f0d8c0';
      g.beginPath();
      g.arc(x, y, 6, Math.PI, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = '#a07858';
      g.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + i * 2.6, y - 5.5);
        g.stroke();
      }
    }
    /* Kopf: Eisblock mit leuchtenden Augen */
    plate(g, poly(128, 82, 16, 6, 77, 0.25, 0.3), '#bfe6ff', 1.5);
    gloss(g, 122, 78, 6, 4, 0.6);
    eye(g, 122, 84, 3.2, '#e0ffff', false, '#60f0ff');
    eye(g, 134, 84, 3.2, '#e0ffff', false, '#60f0ff');
    for (const x of [100, 156]) drip(g, x, 170, 12, 3.5, c);
  },
  /* Seeschlange: Schuppenleib in Windungen, Rückenflosse mit Strahlen, Kopf mit Kiemenfächern, Schwanzflosse */
  seaSerpent(g, C, f) {
    const { S } = GMH,
      { ep, eye, teeth } = GMX,
      c = C[0],
      P = GMH.spine(16, 196, 34, f ? 0.7 : 0);
    /* Schwanzflosse */
    const [tx, ty] = P[P.length - 1];
    g.fillStyle = S(c, 1.1, 0.9);
    g.beginPath();
    g.moveTo(tx, ty - 6);
    g.quadraticCurveTo(tx - 26, ty + 8, tx - 18, ty + 18);
    g.quadraticCurveTo(tx, ty + 8, tx + 18, ty + 18);
    g.quadraticCurveTo(tx + 26, ty + 8, tx, ty - 6);
    g.fill();
    /* Rückenflosse: Saum mit Strahlen, folgt den Windungen */
    for (let i = P.length - 2; i >= 1; i--) {
      const [x, y] = P[i],
        [px, py] = P[i - 1],
        a = Math.atan2(y - py, x - px),
        w = 22 - i * 0.9;
      for (const s of [-1, 1]) {
        g.fillStyle = S(c, 1.25, 0.55);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a + s * 1.9) * w, y + Math.sin(a + s * 1.9) * w);
        g.lineTo(px + Math.cos(a + s * 1.9) * w * 0.9, py + Math.sin(a + s * 1.9) * w * 0.9);
        g.lineTo(px, py);
        g.fill();
        g.strokeStyle = S(c, 0.5, 0.6);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a + s * 1.9) * w, y + Math.sin(a + s * 1.9) * w);
        g.stroke();
      }
    }
    /* Leib: Segmente von hinten nach vorn, Schuppenbögen und heller Bauchstreif */
    for (let i = P.length - 1; i >= 0; i--) {
      const [x, y] = P[i],
        r = 15 - i * 0.55;
      GMH.blob(g, x, y, r, r * 1.05, c, 0, 1.35, 0.5);
      g.strokeStyle = S(c, 0.35, 0.7);
      g.lineWidth = 1.4;
      for (const k of [-0.5, 0, 0.5]) {
        g.beginPath();
        g.arc(x + k * r, y - r * 0.15, r * 0.42, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      g.fillStyle = S('#e8f6d8', 1, 0.5);
      ep(g, x, y + r * 0.1, r * 0.22, r * 0.55);
      g.fill();
    }
    /* Kopf mit Kiemenfächern, offenem Maul */
    const [hx, hy] = P[0];
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 1.3, 0.85);
      g.beginPath();
      g.moveTo(hx + s * 10, hy + 6);
      g.quadraticCurveTo(hx + s * 36, hy - 4, hx + s * 30, hy + 22);
      g.quadraticCurveTo(hx + s * 20, hy + 16, hx + s * 10, hy + 14);
      g.fill();
      g.strokeStyle = S(c, 0.5, 0.7);
      g.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(hx + s * 11, hy + 10);
        g.lineTo(hx + s * (24 + i * 2), hy + i * 6);
        g.stroke();
      }
    }
    g.fillStyle = GMX.shade(g, hx, hy, 22, c, 1.4, 0.45);
    g.beginPath();
    g.moveTo(hx, hy - 30);
    g.bezierCurveTo(hx + 18, hy - 24, hx + 20, hy + 8, hx, hy + 16);
    g.bezierCurveTo(hx - 20, hy + 8, hx - 18, hy - 24, hx, hy - 30);
    g.fill();
    g.fillStyle = '#4a1020';
    ep(g, hx, hy - 22, 6, 7);
    g.fill();
    teeth(g, hx, hy - 22, 6, 6, Math.PI * 1.1, Math.PI * 1.9, 4);
    for (const s of [-1, 1]) eye(g, hx + s * 10, hy - 6, 4.5, '#d8ff60', true, '#a0ff40');
  },
  /* Windgeist: kleines Luftwesen aus Bändern, Kopf mit Gesicht, Arme aus Wirbeln */
  windSpirit(g, C, f) {
    const { S, swirl } = GMH,
      { ep, eye, glow, gloss } = GMX,
      c = C[0],
      ph = f ? 0.6 : 0;
    /* Wirbelschweif */
    swirl(g, 128, 150, 6, 70, 0.9, 4, 'rgba(230,246,255,.45)', 6, ph);
    swirl(g, 128, 150, 4, 50, 1.2, 3, 'rgba(255,255,255,.75)', 3, ph + 1);
    /* Bänder wie wehende Tücher */
    for (let i = 0; i < 5; i++) {
      const a = ph + (i / 5) * Math.PI * 2;
      g.strokeStyle = S(c, 1.3 + (i % 2) * 0.3, 0.7);
      g.lineWidth = 7 - i * 0.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 18, 120 + Math.sin(a) * 18);
      g.bezierCurveTo(128 + Math.cos(a + 0.8) * 50, 120 + Math.sin(a + 0.8) * 50, 128 + Math.cos(a + 1.5) * 60, 120 + Math.sin(a + 1.5) * 60, 128 + Math.cos(a + 2.2) * 72, 120 + Math.sin(a + 2.2) * 72);
      g.stroke();
    }
    /* Arme: kleine Wirbel als Hände */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 40,
        hy = 116 + (f ? -6 : 6) * s;
      g.strokeStyle = S(c, 1.2, 0.85);
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(128 + s * 14, 118);
      g.quadraticCurveTo(128 + s * 28, 108, hx, hy);
      g.stroke();
      swirl(g, hx, hy, 1, 10, 1.2, 2, 'rgba(255,255,255,.9)', 2.4, ph);
    }
    /* Leib und Kopf, durchscheinend */
    const gr = g.createRadialGradient(122, 112, 3, 128, 122, 26);
    gr.addColorStop(0, S(c, 1.8, 0.95));
    gr.addColorStop(1, S(c, 1, 0.55));
    g.fillStyle = gr;
    ep(g, 128, 124, 15, 22);
    g.fill();
    GMH.blob(g, 128, 98, 14, 13, c, 0, 1.8, 0.85);
    gloss(g, 123, 94, 5, 4, 0.7);
    eye(g, 123, 99, 3, '#ffffff', false, '#c8f0ff');
    eye(g, 133, 99, 3, '#ffffff', false, '#c8f0ff');
    g.strokeStyle = S(c, 0.5, 0.8);
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(128, 104, 4, 0.2, Math.PI - 0.2);
    g.stroke();
    glow(g, 128, 118, 30, '#ffffff', 0.25);
  },
  /* Sturmgeist: Gestalt im Wolkenring, Blitzarme, Kugelblitz in der Brust */
  stormSpirit(g, C, f) {
    const { S, puff, swirl } = GMH,
      { ep, eye, glow } = GMX,
      c = C[0],
      bolt = (x1, y1, x2, y2, n, w, seed) => {
        const R = GMH.rnd(seed);
        g.save();
        g.strokeStyle = '#fff8c0';
        g.shadowColor = '#fff060';
        g.shadowBlur = 10;
        g.lineWidth = w;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(x1, y1);
        for (let i = 1; i < n; i++) {
          const t = i / n;
          g.lineTo(x1 + (x2 - x1) * t + (R() - 0.5) * 16, y1 + (y2 - y1) * t + (R() - 0.5) * 16);
        }
        g.lineTo(x2, y2);
        g.stroke();
        g.restore();
      };
    /* Wolkenring */
    puff(g, 128, 128, 120, 16, '#5a6a88', 0.9, 31);
    swirl(g, 128, 128, 50, 96, 0.5, 6, 'rgba(210,225,245,.5)', 6, f * 0.5);
    puff(g, 128, 128, 80, 10, '#8a9ab8', 0.7, 7);
    /* Blitzarme */
    for (const s of [-1, 1]) bolt(128 + s * 12, 116, 128 + s * 70, 100 + (f ? -14 : 14) * s, 6, 3.5, 3 + s + f);
    /* Leib aus dunkler Wolke */
    GMH.blob(g, 128, 128, 22, 30, '#4a5878', 0, 1.5, 0.5);
    glow(g, 128, 130, 16, '#fff6b0', 0.95);
    bolt(122, 126, 134, 136, 3, 1.6, 9 + f);
    /* Kopf mit Sturmkrone */
    for (let i = -2; i <= 2; i++) bolt(128 + i * 4, 88, 128 + i * 12, 64 - (2 - Math.abs(i)) * 6, 3, 1.6, 20 + i + f);
    GMH.blob(g, 128, 94, 14, 14, '#6a7aa0', 0, 1.6, 0.5);
    eye(g, 123, 94, 3.2, '#fffbe0', false, '#fff060');
    eye(g, 133, 94, 3.2, '#fffbe0', false, '#fff060');
  },
  /* Sturmvogel: Greifvogel mit Blitzfedern, Hakenschnabel, Krallen, Schopf */
  stormBird(g, C, f) {
    const { S } = GMH,
      { ep, birdWing, feather, eye, claws } = GMX,
      c = C[0];
    /* Schwanzfächer */
    for (let i = -3; i <= 3; i++) feather(g, 128, 152, Math.PI / 2 + i * 0.16, 62 - Math.abs(i) * 4, 10, '#7888a8', '#e8f0ff');
    /* Flügel mit Blitzzeichnung */
    for (const s of [-1, 1]) {
      birdWing(g, 128 + s * 14, 110, s, 80, '#8a9cc0', f, '#f4f8ff', '#5a6a90');
      g.save();
      g.strokeStyle = '#fff3a0';
      g.shadowColor = '#ffe040';
      g.shadowBlur = 6;
      g.lineWidth = 2;
      g.beginPath();
      const y0 = f ? 98 : 112;
      g.moveTo(128 + s * 30, y0);
      g.lineTo(128 + s * 52, y0 - 8);
      g.lineTo(128 + s * 50, y0 + 2);
      g.lineTo(128 + s * 76, y0 - 6);
      g.stroke();
      g.restore();
    }
    /* Fänge unter dem Körper */
    for (const s of [-1, 1]) claws(g, 128 + s * 9, 156, Math.PI / 2, 3, 10, 8, '#2a2a30');
    /* Körper mit Brustgefieder */
    g.fillStyle = GMX.shade(g, 128, 120, 36, '#9aaccc', 1.4, 0.5);
    ep(g, 128, 122, 20, 36);
    g.fill();
    g.strokeStyle = 'rgba(60,70,100,.6)';
    g.lineWidth = 1.3;
    for (let r = 0; r < 6; r++)
      for (let k = -1; k <= 1; k++) {
        g.beginPath();
        g.moveTo(128 + k * 9 - 4, 100 + r * 9);
        g.lineTo(128 + k * 9, 104 + r * 9);
        g.lineTo(128 + k * 9 + 4, 100 + r * 9);
        g.stroke();
      }
    /* Kopf mit Schopf und Hakenschnabel */
    for (let i = -2; i <= 2; i++) feather(g, 128 + i * 2, 80, Math.PI / 2 + i * 0.25, 22, 5, '#5a6a90', '#dfe8ff');
    GMH.blob(g, 128, 78, 13, 15, '#b8c8e8', 0, 1.5, 0.55);
    g.fillStyle = '#f0c040';
    g.beginPath();
    g.moveTo(121, 70);
    g.quadraticCurveTo(128, 50, 135, 70);
    g.quadraticCurveTo(130, 64, 128, 60);
    g.quadraticCurveTo(126, 64, 121, 70);
    g.fill();
    g.strokeStyle = '#6a4a10';
    g.lineWidth = 1;
    g.stroke();
    eye(g, 121, 76, 3.2, '#fff060', false, '#ffe040');
    eye(g, 135, 76, 3.2, '#fff060', false, '#ffe040');
  },
  /* Felsling: kleines Wesen aus gestapelten Steinen, Moospolster, Kristallsplitter, Augenschlitz */
  stoneling(g, C, f) {
    const { S } = GMH,
      { plate, poly, dots, eye, glow } = GMX,
      c = C[0],
      sw = f ? 1 : -1;
    /* Stummelbeine */
    for (const s of [-1, 1]) plate(g, poly(128 + s * 18, 166 + s * sw * 8, 12, 6, 5 + s), c, 1.1);
    /* Arme: zwei Steine je Arm */
    for (const s of [-1, 1]) {
      plate(g, poly(128 + s * 40, 124 + s * sw * 6, 11, 6, 9 + s), c, 1.2);
      plate(g, poly(128 + s * 54, 112 + s * sw * 10, 12, 7, 13 + s), c, 1.25);
    }
    /* Rumpf aus mehreren Steinen */
    for (const [x, y, r, sd] of [[128, 138, 30, 1], [112, 120, 15, 2], [146, 122, 16, 3], [128, 150, 16, 4]]) plate(g, poly(x, y, r, 7, sd, 0.35), c, 1.3);
    /* Moospolster */
    for (const [x, y, r] of [[116, 128, 9], [146, 140, 7], [128, 112, 6]]) {
      GMH.blob(g, x, y, r, r * 0.75, '#5a8a3a', 0, 1.3, 0.6);
      dots(g, x, y, r * 0.8, r * 0.6, 8, 'rgba(160,210,110,.7)', 0.8, 1.6, x + y);
    }
    /* Kristallsplitter auf dem Rücken */
    for (const [x, y, a, l] of [[140, 150, 0.4, 16], [114, 150, -0.5, 12], [128, 160, 0, 14]]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = '#b8f0ff';
      g.beginPath();
      g.moveTo(-4, 0);
      g.lineTo(0, l);
      g.lineTo(4, 0);
      g.lineTo(0, -3);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)';
      g.beginPath();
      g.moveTo(-1, 0);
      g.lineTo(0, l * 0.8);
      g.lineTo(1.5, 0);
      g.fill();
      g.restore();
    }
    /* Kopf: Stein mit leuchtendem Augenschlitz */
    plate(g, poly(128, 98, 14, 6, 17, 0.25), c, 1.35);
    g.save();
    g.fillStyle = '#ffd27a';
    g.shadowColor = '#ffb030';
    g.shadowBlur = 8;
    g.fillRect(119, 95, 18, 3);
    g.restore();
    glow(g, 128, 97, 12, '#ffb030', 0.35);
  },
  /* Waldhüter: Baumriese mit Rindenleib, Blätterkrone, Astarmen, Wurzelfüßen, Gesicht in der Rinde, Pilzen */
  forestWarden(g, C, f) {
    const { S } = GMH,
      { ep, clip, dots, eye, glow } = GMX,
      bark = '#6a4a2a',
      leaf = '#4f8a32',
      sw = f ? 1 : -1;
    /* Wurzelfüße */
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x0 = 128 + s * 22,
          y0 = 176 + s * sw * 6;
        g.strokeStyle = S(bark, 0.7 - i * 0.1);
        g.lineWidth = 9 - i * 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + s * (10 + i * 8), y0 + 14, x0 + s * (6 + i * 14), y0 + 30 - i * 4);
        g.stroke();
      }
    /* Astarme mit Zweigen und Blattbüscheln */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 82,
        hy = 106 + s * sw * 12;
      g.strokeStyle = S(bark, 0.75);
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + s * 30, 116);
      g.quadraticCurveTo(128 + s * 56, 126, hx, hy);
      g.stroke();
      g.lineWidth = 5;
      for (const [dx, dy] of [[-10, -18], [6, -20], [12, 6]]) {
        g.beginPath();
        g.moveTo(hx - s * 8, hy);
        g.lineTo(hx + s * dx, hy + dy);
        g.stroke();
      }
      for (const [dx, dy, r] of [[-10, -22, 11], [8, -22, 10], [14, 6, 9], [0, -6, 12]]) {
        GMH.blob(g, hx + s * dx, hy + dy, r, r * 0.85, leaf, 0, 1.4, 0.5);
        dots(g, hx + s * dx, hy + dy, r * 0.7, r * 0.6, 6, 'rgba(180,230,120,.6)', 0.8, 1.6, dx + dy + s);
      }
    }
    /* Stamm mit Rindenfurchen */
    const trunk = gg => ep(gg, 128, 140, 36, 44);
    g.fillStyle = GMX.shade(g, 128, 140, 44, bark, 1.3, 0.4);
    trunk(g);
    g.fill();
    clip(g, trunk, () => {
      g.strokeStyle = S(bark, 0.4, 0.9);
      g.lineWidth = 2.4;
      const R = GMH.rnd(4);
      for (let i = 0; i < 12; i++) {
        const x = 96 + i * 6 + R() * 3;
        g.beginPath();
        g.moveTo(x, 96);
        g.bezierCurveTo(x + (R() - 0.5) * 10, 130, x + (R() - 0.5) * 10, 150, x + (R() - 0.5) * 6, 186);
        g.stroke();
      }
      dots(g, 116, 166, 18, 10, 18, 'rgba(110,170,70,.75)', 1, 2.6, 8);
    });
    /* Gesicht in der Rinde */
    g.fillStyle = S(bark, 0.25);
    ep(g, 128, 156, 9, 4);
    g.fill();
    eye(g, 118, 138, 4, '#d8ff80', false, '#a0ff40');
    eye(g, 138, 138, 4, '#d8ff80', false, '#a0ff40');
    g.strokeStyle = S(bark, 0.3);
    g.lineWidth = 3;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + s * 4, 132);
      g.lineTo(128 + s * 16, 128);
      g.stroke();
    }
    /* Pilze am Stamm */
    for (const [x, y, r] of [[154, 160, 6], [150, 168, 4.5]]) {
      g.fillStyle = '#c8402a';
      g.beginPath();
      g.arc(x, y, r, Math.PI, 0);
      g.fill();
      g.fillStyle = '#fff';
      for (const d of [-0.4, 0.3]) {
        g.beginPath();
        g.arc(x + d * r, y - r * 0.5, 1.1, 0, 7);
        g.fill();
      }
    }
    /* Blätterkrone oben (hinter dem Kopf ragend) */
    for (const [x, y, r, s] of [[128, 86, 26, 1], [104, 96, 18, 2], [152, 96, 18, 3], [116, 74, 16, 4], [142, 74, 16, 5], [128, 64, 14, 6]]) {
      GMH.blob(g, x, y, r, r * 0.85, leaf, 0, 1.45, 0.45);
      dots(g, x, y, r * 0.8, r * 0.7, 10, 'rgba(190,240,130,.55)', 1, 2.2, s * 7);
      g.strokeStyle = S(leaf, 0.35, 0.6);
      g.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.arc(x - r * 0.3 + k * r * 0.3, y + r * 0.2, r * 0.3, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      }
    }
    glow(g, 128, 138, 24, '#a0ff40', 0.15);
  },
  /* Berggigant: Felsriese mit Felsblock-Schultern, Kristalladern, Moos, mächtigen Fäusten */
  mountainGiant(g, C, f) {
    const { S } = GMH,
      { plate, poly, dots, cracks, eye } = GMX,
      c = C[0],
      sw = f ? 1 : -1;
    /* Beine */
    for (const s of [-1, 1]) {
      plate(g, poly(128 + s * 26, 188 + s * sw * 8, 18, 6, 31 + s), c, 1.1);
      plate(g, poly(128 + s * 28, 206 + s * sw * 12, 15, 6, 35 + s), c, 1.15);
    }
    /* Arme und Fäuste */
    for (const s of [-1, 1]) {
      const fx = 128 + s * 86,
        fy = 136 + s * sw * 14;
      plate(g, poly(128 + s * 64, 118, 17, 6, 41 + s), c, 1.15);
      plate(g, poly(fx, fy, 22, 8, 45 + s, 0.25), c, 1.3);
      g.strokeStyle = S(c, 0.3, 0.8);
      g.lineWidth = 2;
      for (let k = -1; k <= 1; k++) {
        g.beginPath();
        g.moveTo(fx - 10, fy + k * 7 - 6);
        g.lineTo(fx + 10, fy + k * 7 - 6);
        g.stroke();
      }
    }
    /* Rumpf aus Felsplatten mit Kristalladern */
    for (const [x, y, r, sd] of [[128, 146, 40, 51], [104, 122, 22, 52], [152, 122, 22, 53], [128, 172, 24, 54]]) plate(g, poly(x, y, r, 8, sd, 0.3), c, 1.3);
    cracks(g, 128, 146, 38, 4, '#9ff4ff', 2, 61, '#60e0ff');
    for (const [x, y, a] of [[100, 112, -0.6], [156, 112, 0.6], [128, 128, 0]]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      for (const [dx, l] of [[-5, 14], [0, 20], [5, 12]]) {
        g.fillStyle = '#c8f6ff';
        g.beginPath();
        g.moveTo(dx - 3.5, 0);
        g.lineTo(dx, -l);
        g.lineTo(dx + 3.5, 0);
        g.fill();
        g.fillStyle = 'rgba(80,170,220,.6)';
        g.beginPath();
        g.moveTo(dx, 0);
        g.lineTo(dx, -l);
        g.lineTo(dx + 3.5, 0);
        g.fill();
      }
      g.restore();
    }
    /* Moos auf den Schultern */
    for (const [x, y] of [[96, 124], [160, 126]]) {
      GMH.blob(g, x, y, 10, 7, '#5a8a3a', 0, 1.3, 0.6);
      dots(g, x, y, 8, 5, 8, 'rgba(170,220,110,.7)', 0.8, 1.6, x);
    }
    /* Kopf: kantiger Fels, tief liegende Augen */
    plate(g, poly(128, 98, 18, 7, 57, 0.2, 0.2), c, 1.4);
    g.fillStyle = S(c, 0.25);
    g.fillRect(116, 94, 24, 6);
    eye(g, 121, 97, 2.8, '#c8fcff', false, '#60e0ff');
    eye(g, 135, 97, 2.8, '#c8fcff', false, '#60e0ff');
  },
  /* Nebelgeist: Schleier in mehreren Lagen, Gesicht im Dunst, nachziehende Fahnen, Tautropfen */
  mistSpirit(g, C, f) {
    const { S, puff } = GMH,
      { ep, strands, eye, dots } = GMX,
      c = C[0],
      ph = f ? 0.25 : -0.25;
    /* nachziehende Nebelfahnen */
    /* nachziehende Schwaden: weiche Ballen, nach hinten kleiner und blasser */
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        x = 128 + Math.sin(t * 5 + ph * 4) * 18 * t,
        y = 140 + t * 92;
      puff(g, x, y, 46 - t * 26, 4, '#e4ecf4', 0.55 - t * 0.35, 30 + i);
    }
    puff(g, 128, 150, 70, 10, '#cfdbe8', 0.55, 9);
    /* Schleierlagen */
    for (const [y, rx, ry, a] of [[146, 52, 40, 0.35], [130, 42, 34, 0.5], [116, 30, 26, 0.65]]) {
      const gr = g.createRadialGradient(128, y - ry * 0.3, 2, 128, y, rx);
      gr.addColorStop(0, `rgba(250,252,255,${a})`);
      gr.addColorStop(1, 'rgba(210,225,240,0)');
      g.fillStyle = gr;
      ep(g, 128, y, rx, ry);
      g.fill();
    }
    /* Arme aus Dunst */
    /* Arme aus Dunst */
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) puff(g, 128 + s * (22 + i * 11), 116 + i * (ph > 0 ? -3 : 3) * s, 18 - i * 3, 3, '#f0f5fa', 0.5 - i * 0.08, 50 + i + s);
    /* Gesicht */
    GMH.blob(g, 128, 104, 16, 18, '#e8f0f8', 0, 1.2, 0.75);
    g.fillStyle = 'rgba(40,50,70,.55)';
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 6, 102, 4, 5.5);
      g.fill();
    }
    eye(g, 122, 102, 2.2, '#bff4ff', false, '#80e8ff');
    eye(g, 134, 102, 2.2, '#bff4ff', false, '#80e8ff');
    g.fillStyle = 'rgba(40,50,70,.4)';
    ep(g, 128, 113, 3, 4);
    g.fill();
    dots(g, 128, 140, 50, 46, 14, 'rgba(180,230,255,.8)', 1, 2.2, 13);
  },
  /* Feuerwirbel: Feuerhose aus geschichteten Flammenbändern, Glutkern, Funkenkranz */
  fireWhirl(g, C, f) {
    const { S, swirl } = GMH,
      { glow, tongue } = GMX,
      ph = f ? 0.5 : 0;
    glow(g, 128, 128, 96, '#ff6a20', 0.3);
    swirl(g, 128, 128, 16, 84, 1.1, 4, 'rgba(200,50,20,.85)', 9, ph);
    swirl(g, 128, 128, 12, 70, 1.25, 4, 'rgba(255,130,40,.9)', 6, ph + 0.4);
    swirl(g, 128, 128, 8, 54, 1.4, 3, 'rgba(255,210,90,.95)', 4, ph + 0.8);
    swirl(g, 128, 128, 5, 38, 1.6, 3, 'rgba(255,250,210,.9)', 2.4, ph + 1.2);
    /* Flammenzungen am Außenrand, im Drehsinn */
    for (let i = 0; i < 12; i++) {
      const a = ph + (i / 12) * Math.PI * 2,
        r = 66 + (i % 3) * 6;
      tongue(g, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, a + 1.9, 24, 5, '#ff8a30', '#ffe7a0');
    }
    glow(g, 128, 128, 30, '#fff6c0', 1);
    /* Funken */
    const R = GMH.rnd(3 + f);
    for (let i = 0; i < 26; i++) {
      const a = R() * 7,
        d = 30 + R() * 74;
      g.fillStyle = R() < 0.5 ? '#fff2a0' : '#ffb040';
      g.beginPath();
      g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 1 + R() * 2, 0, 7);
      g.fill();
    }
  },
  /* Lavagolem: Obsidianplatten mit glühenden Fugen, Magmatropfen, Hörner, schwere Fäuste */
  lavaGolem(g, C, f) {
    const { S } = GMH,
      { plate, poly, cracks, glow, drip, horn, eye } = GMX,
      ob = '#3a2a2e',
      sw = f ? 1 : -1;
    glow(g, 128, 140, 80, '#ff6a20', 0.3);
    /* Beine */
    for (const s of [-1, 1]) plate(g, poly(128 + s * 26, 190 + s * sw * 8, 18, 6, 71 + s), ob, 1.6, '#ff7a20');
    /* Arme und Fäuste mit Magma */
    for (const s of [-1, 1]) {
      const fx = 128 + s * 80,
        fy = 136 + s * sw * 14;
      plate(g, poly(128 + s * 58, 116, 17, 6, 75 + s), ob, 1.6, '#ff7a20');
      plate(g, poly(fx, fy, 21, 7, 79 + s), ob, 1.7, '#ff9a30');
      cracks(g, fx, fy, 18, 3, '#ffcf50', 1.8, 83 + s, '#ff7a20');
      drip(g, fx, fy + 16, 12, 4, '#ff7a20');
    }
    /* Rumpf: Platten mit Glutfugen */
    glow(g, 128, 146, 50, '#ff8a30', 0.8);
    for (const [x, y, r, sd] of [[110, 130, 22, 91], [148, 130, 22, 92], [128, 160, 24, 93], [104, 160, 14, 94], [152, 162, 14, 95], [128, 112, 16, 96]]) plate(g, poly(x, y, r, 6, sd, 0.3), ob, 1.7, '#ff8a30');
    cracks(g, 128, 146, 40, 5, '#ffe080', 2, 97, '#ff7a20');
    for (const x of [112, 146]) drip(g, x, 178, 14, 4, '#ff6a20');
    /* Kopf mit Hörnern */
    for (const s of [-1, 1]) horn(g, 128 + s * 12, 84, -Math.PI / 2 + s * 0.7, 26, 6, '#2a1a1e', 0.6 * -s);
    plate(g, poly(128, 92, 16, 6, 99, 0.2, 0.3), ob, 1.6, '#ff7a20');
    eye(g, 122, 92, 3.2, '#fff2a0', false, '#ff9a30');
    eye(g, 134, 92, 3.2, '#fff2a0', false, '#ff9a30');
    g.fillStyle = '#ffb040';
    g.fillRect(122, 99, 12, 2.4);
  },
  /* Sturmwolke: Wolkenberg mit hellen Kuppen und dunkler Unterseite, Gesicht, Blitze, Regenschleier */
  stormCloud(g, C, f) {
    const { S, puff } = GMH,
      { ep, eye, glow } = GMX,
      R = GMH.rnd(17 + f);
    /* Regenschleier unten */
    g.strokeStyle = 'rgba(160,200,240,.55)';
    g.lineWidth = 1.6;
    for (let i = 0; i < 34; i++) {
      const x = 70 + R() * 116,
        y = 150 + R() * 70;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 4, y + 12);
      g.stroke();
    }
    /* Wolkenmasse in Ballen: dunkle Basis, helle Kuppen */
    for (const [x, y, r] of [[92, 140, 34], [164, 140, 34], [128, 152, 38], [104, 112, 30], [152, 112, 30], [128, 100, 30]]) GMH.blob(g, x, y, r, r * 0.9, '#4a5670', 0, 1.2, 0.5);
    for (const [x, y, r] of [[96, 124, 20], [160, 124, 20], [116, 96, 18], [142, 96, 18], [128, 82, 16], [82, 140, 14], [174, 140, 14]]) GMH.blob(g, x, y, r, r * 0.9, '#c8d2e4', 0, 1.35, 0.6);
    puff(g, 128, 124, 90, 8, '#dfe6f2', 0.35, 41);
    /* Blitze */
    for (const [x1, y1, x2, y2, sd] of [[104, 150, 86, 214, 1], [150, 152, 168, 222, 2]]) {
      if ((sd + f) % 2 === 0 && sd === 2) continue;
      const Rb = GMH.rnd(sd * 7 + f);
      g.save();
      g.strokeStyle = '#fff8c0';
      g.shadowColor = '#fff060';
      g.shadowBlur = 12;
      g.lineWidth = 3;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(x1, y1);
      for (let i = 1; i < 5; i++) g.lineTo(x1 + ((x2 - x1) * i) / 5 + (Rb() - 0.5) * 18, y1 + ((y2 - y1) * i) / 5);
      g.lineTo(x2, y2);
      g.stroke();
      g.restore();
    }
    /* finsteres Gesicht */
    g.fillStyle = 'rgba(30,36,56,.8)';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + s * 6, 118);
      g.lineTo(128 + s * 22, 112);
      g.lineTo(128 + s * 20, 124);
      g.closePath();
      g.fill();
    }
    eye(g, 116, 120, 3.4, '#fff8c0', false, '#fff060');
    eye(g, 140, 120, 3.4, '#fff8c0', false, '#fff060');
    g.strokeStyle = 'rgba(30,36,56,.85)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(116, 136);
    g.quadraticCurveTo(128, 130, 140, 136);
    g.stroke();
    glow(g, 128, 150, 40, '#fff6b0', f ? 0.35 : 0.15);
  },
  /* Schlammkoloss: Vierbeiner aus Schlamm mit eingebackenen Steinen, Schilf, tropfendem Maul */
  mudColossus(g, C, f) {
    const { S } = GMH,
      { ep, clip, dots, plate, poly, drip, eye, teeth } = GMX,
      mud = '#6a5038',
      sw = f ? 1 : -1;
    /* Beine: dicke Säulen mit Tropfen */
    for (const [x, y, fw] of [[-40, 98, 1], [40, 98, -1], [-42, 172, -1], [42, 172, 1]]) {
      const st = fw * sw * 10;
      GMH.blob(g, 128 + x, y + st, 17, 20, mud, 0, 1.2, 0.45);
      drip(g, 128 + x + 6, y + st + 14, 10, 3.5, mud);
    }
    /* Rumpf */
    const body = gg => ep(gg, 128, 138, 50, 64);
    g.fillStyle = GMX.shade(g, 128, 138, 64, mud, 1.25, 0.4);
    body(g);
    g.fill();
    clip(g, body, () => {
      dots(g, 128, 138, 46, 60, 40, 'rgba(40,28,18,.5)', 1.5, 4.5, 33);
      dots(g, 120, 120, 40, 46, 24, 'rgba(200,170,120,.35)', 1, 3, 34);
      /* glänzende Pfützen */
      for (const [x, y, r] of [[112, 120, 9], [150, 150, 7], [118, 170, 6]]) {
        g.fillStyle = 'rgba(120,150,170,.55)';
        ep(g, x, y, r, r * 0.6);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)';
        ep(g, x - r * 0.3, y - r * 0.2, r * 0.3, r * 0.15);
        g.fill();
      }
    });
    /* eingebackene Steine */
    for (const [x, y, r, sd] of [[146, 118, 9, 1], [104, 146, 8, 2], [140, 172, 7, 3], [158, 140, 6, 4]]) plate(g, poly(x, y, r, 6, sd), '#8a8478', 1.3);
    /* Schilf auf dem Rücken */
    g.lineCap = 'round';
    for (const [x, y, a] of [[118, 150, -0.2], [124, 156, 0.1], [134, 152, 0.3], [112, 160, -0.4]]) {
      g.strokeStyle = '#7a8a3a';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.sin(a) * 20, y + 16, x + Math.sin(a) * 30, y + 30);
      g.stroke();
      g.fillStyle = '#5a3a20';
      ep(g, x + Math.sin(a) * 22, y + 20, 2.4, 6, a);
      g.fill();
    }
    /* Kopf: breites Maul, das tropft */
    GMH.blob(g, 128, 74, 30, 22, mud, 0, 1.3, 0.45);
    g.fillStyle = '#2a1a10';
    ep(g, 128, 64, 18, 7);
    g.fill();
    teeth(g, 128, 60, 13, 7, Math.PI * 0.15, Math.PI * 0.85, 4, '#d8cca0');
    for (const x of [118, 132, 142]) drip(g, x, 60, 10, 3, mud);
    eye(g, 112, 78, 4.2, '#f0e070', false, '#c0b040');
    eye(g, 144, 78, 4.2, '#f0e070', false, '#c0b040');
  },
  /* Windhose: Staubtrichter mit Schichten, mitgerissene Steine, Äste, Blätter */
  dustDevil(g, C, f) {
    const { S, swirl } = GMH,
      { glow, plate, poly, ep } = GMX,
      ph = f ? 0.6 : 0;
    glow(g, 128, 128, 96, '#b89a70', 0.35);
    swirl(g, 128, 128, 18, 92, 1, 5, 'rgba(150,120,80,.75)', 11, ph);
    swirl(g, 128, 128, 12, 76, 1.2, 4, 'rgba(200,170,120,.85)', 7, ph + 0.5);
    swirl(g, 128, 128, 8, 56, 1.5, 3, 'rgba(235,215,170,.9)', 4, ph + 1);
    GMH.blob(g, 128, 128, 16, 16, '#d8c098', 0, 1.3, 0.7);
    /* mitgerissene Steine, Äste und Blätter auf Kreisbahnen */
    const R = GMH.rnd(23);
    for (let i = 0; i < 14; i++) {
      const a = ph * 1.4 + (i / 14) * Math.PI * 2 + R() * 0.3,
        d = 36 + R() * 56,
        x = 128 + Math.cos(a) * d,
        y = 128 + Math.sin(a) * d,
        k = i % 3;
      if (k === 0) plate(g, poly(x, y, 4 + R() * 4, 5, i), '#8a7a68', 1.3);
      else if (k === 1) {
        g.strokeStyle = '#5a4028';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x - Math.cos(a + 1.6) * 8, y - Math.sin(a + 1.6) * 8);
        g.lineTo(x + Math.cos(a + 1.6) * 8, y + Math.sin(a + 1.6) * 8);
        g.stroke();
      } else {
        g.fillStyle = R() < 0.5 ? '#7a9a3a' : '#b08a30';
        ep(g, x, y, 4.5, 2.2, a);
        g.fill();
      }
    }
  },
  /* Schatten: hagere Gestalt mit zerfransten Rändern, Klauen, Kapuze, glühenden Augen, Rauchschleppe */
  shade(g, C, f) {
    const { S, puff } = GMH,
      { ep, strands, claws, eye } = GMX,
      c = '#2a1a40',
      sw = f ? 1 : -1;
    /* Rauchschleppe */
    puff(g, 128, 168, 70, 10, '#3a2a54', 0.55, 11);
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      puff(g, 128 + Math.sin(t * 4 + sw) * 14 * t, 150 + t * 84, 36 - t * 20, 4, '#2a1a40', 0.6 - t * 0.35, 70 + i);
    }
    /* Arme mit langen Klauen */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 56,
        hy = 104 + s * sw * 12;
      g.strokeStyle = S(c, 0.8);
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + s * 18, 118);
      g.quadraticCurveTo(128 + s * 40, 124, hx, hy);
      g.stroke();
      claws(g, hx, hy, -Math.PI / 2 + s * 0.6, 4, 18, 7, '#14081e');
    }
    /* Leib mit zerfranstem Saum */
    g.fillStyle = GMX.shade(g, 128, 130, 30, c, 1.4, 0.4);
    g.beginPath();
    g.moveTo(128, 92);
    g.quadraticCurveTo(156, 100, 154, 140);
    for (let i = 0; i <= 8; i++) g.lineTo(154 - i * 6.5, 150 + (i % 2 ? 14 : 0) + (i % 3) * 3);
    g.quadraticCurveTo(100, 100, 128, 92);
    g.fill();
    /* Kapuze und Augen */
    g.fillStyle = S(c, 0.6);
    ep(g, 128, 98, 16, 18);
    g.fill();
    g.fillStyle = '#0a0410';
    ep(g, 128, 100, 11, 12);
    g.fill();
    eye(g, 123, 100, 2.6, '#e8d0ff', false, '#b070ff');
    eye(g, 133, 100, 2.6, '#e8d0ff', false, '#b070ff');
  },
  /* Nachtmahr: schwarzes Ross mit violett lodernder Mähne und Schweif, Flammenhufen, glühenden Augen */
  nightmare(g, C, f) {
    const { S } = GMH,
      { ep, tongue, eye, glow, clip, strands } = GMX,
      c = '#2c2238',
      fire = '#a060ff',
      sw = f ? 1 : -1;
    /* Schweif aus violetten Flammen */
    for (let i = 0; i < 6; i++) tongue(g, 128, 176, Math.PI / 2 + (i - 2.5) * 0.16 + sw * 0.15, 54 - Math.abs(i - 2.5) * 6, 6, fire, '#f0e0ff');
    /* Beine: von der Seite des Rumpfs schräg nach außen, Hufe mit Flammenschweif */
    for (const [y, s, fw] of [[104, -1, 1], [104, 1, -1], [160, -1, -1], [160, 1, 1]]) {
      const st = fw * sw * 16,
        front = y < 130,
        kx = 128 + s * 26,
        ky = y + (front ? -10 : 10) + st * 0.5,
        hx = 128 + s * 30,
        hy = y + (front ? -30 : 30) + st;
      g.lineCap = 'round';
      g.strokeStyle = S(c, 0.55);
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(128 + s * 16, y);
      g.lineTo(kx, ky);
      g.stroke();
      g.strokeStyle = S(c, 0.75);
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(kx, ky);
      g.lineTo(hx, hy);
      g.stroke();
      tongue(g, hx, hy, front ? Math.PI / 2 : -Math.PI / 2, 18, 5, fire, '#f4e8ff');
      GMH.blob(g, hx, hy, 6, 5, '#120a18', 0, 1.2, 0.5);
    }
    /* Rumpf mit Glanz und sichtbaren Rippen */
    const body = gg => ep(gg, 128, 132, 26, 52);
    g.fillStyle = GMX.shade(g, 128, 132, 50, c, 1.5, 0.4);
    body(g);
    g.fill();
    clip(g, body, () => {
      g.strokeStyle = 'rgba(160,110,220,.35)';
      g.lineWidth = 1.6;
      for (let i = 0; i < 5; i++)
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(128, 112 + i * 8);
          g.quadraticCurveTo(128 + s * 18, 116 + i * 8, 128 + s * 22, 124 + i * 8);
          g.stroke();
        }
      GMX.gloss(g, 120, 116, 8, 22, 0.25, 0);
    });
    /* Hals und Kopf mit langem Maul */
    g.fillStyle = GMX.shade(g, 128, 70, 30, c, 1.5, 0.45);
    g.beginPath();
    g.moveTo(116, 98);
    g.quadraticCurveTo(114, 62, 120, 42);
    g.quadraticCurveTo(128, 34, 136, 42);
    g.quadraticCurveTo(142, 62, 140, 98);
    g.fill();
    g.fillStyle = '#120a18';
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 4, 42, 1.8, 2.6);
      g.fill();
    }
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 0.8);
      g.beginPath();
      g.moveTo(128 + s * 8, 72);
      g.lineTo(128 + s * 14, 60);
      g.lineTo(128 + s * 12, 74);
      g.fill();
    }
    /* Mähne aus Flammen: vom Scheitel den Hals entlang nach hinten */
    for (let i = 0; i < 9; i++) {
      const y = 52 + i * 6,
        s2 = i % 2 ? 1 : -1;
      tongue(g, 128 + s2 * 2, y, Math.PI / 2 + s2 * 0.5 + sw * 0.15, 26 - Math.abs(i - 4) * 1.5, 4.5, fire, '#f4e8ff');
    }
    eye(g, 120, 58, 3.2, '#f0d0ff', false, '#c080ff');
    eye(g, 136, 58, 3.2, '#f0d0ff', false, '#c080ff');
  },
  /* Schattendrache: Hautflügel mit Fingerknochen, Schuppenleib, Rückenstacheln, gehörnter Kopf, Stachelschwanz */
  shadowDragon(g, C, f) {
    const { S } = GMH,
      { ep, clip, scales, horn, eye, batWing, teeth } = GMX,
      c = '#3a2a52',
      sw = f ? 1 : -1;
    /* Schwanz mit Stachelende */
    const P = [
      [128, 160],
      [128 + 22 * sw, 190],
      [128 - 16 * sw, 220],
      [128 + 6 * sw, 244]
    ];
    g.lineCap = 'round';
    for (const [w, k] of [[16, 0.4], [10, 0.75]]) {
      g.strokeStyle = S(c, k);
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...P[0]);
      g.bezierCurveTo(...P[1], ...P[2], ...P[3]);
      g.stroke();
    }
    g.fillStyle = S(c, 0.5);
    g.beginPath();
    g.moveTo(P[3][0] - 9, P[3][1] - 6);
    g.lineTo(P[3][0], P[3][1] + 10);
    g.lineTo(P[3][0] + 9, P[3][1] - 6);
    g.fill();
    /* Flügel */
    for (const s of [-1, 1]) batWing(g, 128 + s * 14, 108, s, 100, c, f, '#1a1026');
    /* Hinterbeine mit Krallen */
    for (const s of [-1, 1]) {
      GMH.limb(g, 128 + s * 14, 150, 128 + s * 30, 168, 9, S(c, 0.45));
      GMX.claws(g, 128 + s * 30, 168, Math.PI / 2 + s * 0.3, 3, 9, 7, '#d8ccb0');
    }
    /* Leib mit Schuppen und Rückenstacheln */
    const body = gg => ep(gg, 128, 128, 22, 40);
    g.fillStyle = GMX.shade(g, 128, 128, 40, c, 1.45, 0.4);
    body(g);
    g.fill();
    clip(g, body, () => scales(g, 104, 88, 50, 84, 8, c, 0.6));
    g.fillStyle = S(c, 0.3);
    for (let i = 0; i < 7; i++) {
      const y = 94 + i * 10;
      g.beginPath();
      g.moveTo(124, y);
      g.lineTo(128, y - 9);
      g.lineTo(132, y);
      g.fill();
    }
    /* Hals und Kopf */
    g.fillStyle = GMX.shade(g, 128, 74, 20, c, 1.5, 0.45);
    ep(g, 128, 80, 11, 16);
    g.fill();
    for (const s of [-1, 1]) horn(g, 128 + s * 9, 62, -Math.PI / 2 + s * 0.55, 24, 4.5, '#c8bca0', -s * 0.5);
    g.fillStyle = GMX.shade(g, 128, 56, 18, c, 1.5, 0.45);
    g.beginPath();
    g.moveTo(128, 34);
    g.bezierCurveTo(140, 38, 144, 58, 140, 68);
    g.quadraticCurveTo(128, 74, 116, 68);
    g.bezierCurveTo(112, 58, 116, 38, 128, 34);
    g.fill();
    g.fillStyle = '#12081c';
    ep(g, 128, 40, 5, 4);
    g.fill();
    teeth(g, 128, 40, 5, 5, Math.PI * 1.1, Math.PI * 1.9, 3);
    eye(g, 121, 56, 3.4, '#e8b0ff', true, '#c060ff');
    eye(g, 135, 56, 3.4, '#e8b0ff', true, '#c060ff');
  },
  /* Höllenhund: muskulöser Hund mit Glutrissen, Flammenmähne, Stachelhalsband, geifernden Fängen */
  hellhound(g, C, f) {
    const { S } = GMH,
      { ep, clip, cracks, claws, tongue, eye, teeth, glow } = GMX,
      c = '#3a2420',
      sw = f ? 1 : -1;
    /* Schwanz aus Flammen */
    for (let i = 0; i < 4; i++) tongue(g, 128, 178, Math.PI / 2 + (i - 1.5) * 0.18 + sw * 0.3, 40 - Math.abs(i - 1.5) * 6, 5, '#ff7a20', '#ffe080');
    /* Beine mit Pfoten und Krallen */
    for (const [y, s, fw] of [[108, -1, 1], [108, 1, -1], [166, -1, -1], [166, 1, 1]]) {
      const st = fw * sw * 14,
        front = y < 130,
        px = 128 + s * 32,
        py = y + (front ? -22 : 22) + st;
      g.lineCap = 'round';
      g.strokeStyle = S(c, 0.6);
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(128 + s * 18, y);
      g.quadraticCurveTo(128 + s * 34, y, px, py);
      g.stroke();
      GMH.blob(g, px, py, 8, 7, c, 0, 1.2, 0.45);
      claws(g, px, py, front ? -Math.PI / 2 : Math.PI / 2, 4, 8, 7, '#e0d4b8');
    }
    /* Rumpf mit Rippen und Glutrissen */
    const body = gg => ep(gg, 128, 138, 26, 46);
    g.fillStyle = GMX.shade(g, 128, 138, 46, c, 1.5, 0.4);
    body(g);
    g.fill();
    clip(g, body, () => {
      cracks(g, 128, 140, 40, 5, '#ffb040', 2, 41 + f, '#ff6a10');
      g.strokeStyle = 'rgba(0,0,0,.35)';
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(128, 120 + i * 9);
          g.quadraticCurveTo(128 + s * 20, 124 + i * 9, 128 + s * 26, 132 + i * 9);
          g.stroke();
        }
    });
    glow(g, 128, 140, 34, '#ff6a10', 0.25);
    /* Flammenmähne um Nacken und Schultern */
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i - 5) * 0.42;
      tongue(g, 128 + Math.cos(a) * 18, 100 + Math.sin(a) * 12, a, 26, 5.5, '#ff7a20', '#fff2a0');
    }
    /* Stachelhalsband */
    g.strokeStyle = '#3a3a40';
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(128, 92, 17, 8, 0, 0, 7);
    g.stroke();
    g.fillStyle = '#c8c8d0';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        x = 128 + Math.cos(a) * 17,
        y = 92 + Math.sin(a) * 8;
      g.beginPath();
      g.moveTo(x - Math.sin(a) * 2.5, y + Math.cos(a) * 1.2);
      g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 4);
      g.lineTo(x + Math.sin(a) * 2.5, y - Math.cos(a) * 1.2);
      g.fill();
    }
    /* Kopf mit Schnauze, offenen Fängen, Ohren */
    for (const s of [-1, 1]) {
      g.fillStyle = S(c, 0.7);
      g.beginPath();
      g.moveTo(128 + s * 8, 76);
      g.lineTo(128 + s * 20, 60);
      g.lineTo(128 + s * 16, 80);
      g.fill();
    }
    g.fillStyle = GMX.shade(g, 128, 66, 22, c, 1.6, 0.45);
    g.beginPath();
    g.moveTo(128, 40);
    g.bezierCurveTo(142, 42, 146, 70, 142, 84);
    g.quadraticCurveTo(128, 92, 114, 84);
    g.bezierCurveTo(110, 70, 114, 42, 128, 40);
    g.fill();
    g.fillStyle = '#5a0a08';
    ep(g, 128, 48, 8, 7);
    g.fill();
    teeth(g, 128, 48, 8, 7, Math.PI * 1.05, Math.PI * 1.95, 5);
    glow(g, 128, 46, 12, '#ff8a20', 0.6);
    eye(g, 120, 66, 3.6, '#ffd040', false, '#ff7a10');
    eye(g, 136, 66, 3.6, '#ffd040', false, '#ff7a10');
  },
  /* Moorgeist: verfaulter Leib aus Moos und Wurzeln, Irrlicht-Laterne, Knochenfinger, Sumpfwasserring, Schilf */
  bogSpirit(g, C, f) {
    const { S, puff } = GMH,
      { ep, dots, strands, eye, glow, claws } = GMX,
      moss = '#4a5a2a',
      sw = f ? 1 : -1;
    /* Sumpfwasser mit Wellenringen und Schilf */
    g.fillStyle = 'rgba(40,60,40,.55)';
    ep(g, 128, 140, 84, 70);
    g.fill();
    g.strokeStyle = 'rgba(160,200,150,.45)';
    g.lineWidth = 2;
    for (const r of [56, 72]) {
      g.beginPath();
      g.ellipse(128, 140, r, r * 0.82, 0, 0.3 + f * 0.4, Math.PI * 1.6 + f * 0.4);
      g.stroke();
    }
    for (const [x, y] of [[62, 120], [70, 168], [192, 130], [184, 176], [96, 196]]) {
      g.strokeStyle = '#6a7a30';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 4, y - 20);
      g.moveTo(x + 4, y);
      g.lineTo(x + 10, y - 16);
      g.stroke();
      g.fillStyle = '#4a2e18';
      ep(g, x + 4, y - 22, 2.4, 5);
      g.fill();
    }
    puff(g, 128, 150, 90, 8, '#9ab0a0', 0.25, 81);
    /* Arme: Wurzeln mit Knochenfingern; einer hält die Laterne */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 52,
        hy = 108 + s * sw * 10;
      strands(g, 128 + s * 16, 118, Math.atan2(hy - 118, hx - 128 - s * 16), 3, Math.hypot(hx - 128 - s * 16, hy - 118), 0.15, 4, '#5a4a2a', 4, 3 + s);
      if (s > 0) {
        GMH.limb(g, hx, hy, hx + 6, hy - 22, 2, '#3a2a1a');
        glow(g, hx + 6, hy - 30, 26, '#a0ff80', 0.8);
        g.fillStyle = '#e8ffd0';
        g.beginPath();
        g.arc(hx + 6, hy - 30, 5, 0, 7);
        g.fill();
        g.strokeStyle = '#3a2a1a';
        g.lineWidth = 1.6;
        g.strokeRect(hx, hy - 37, 12, 14);
      } else claws(g, hx, hy, -Math.PI / 2 - 0.5, 4, 12, 6, '#d8d0b0');
    }
    /* Leib aus Moos mit Löchern und Rinnsalen */
    GMH.blob(g, 128, 128, 28, 36, moss, 0, 1.4, 0.45);
    dots(g, 128, 128, 24, 32, 30, 'rgba(140,170,80,.7)', 1, 2.8, 83);
    dots(g, 128, 132, 20, 28, 8, 'rgba(20,24,10,.7)', 2, 4, 84);
    strands(g, 128, 150, Math.PI / 2, 6, 30, 0.8, 2.4, '#3a4a20', 4, 85);
    /* Kopf: Schädel mit Moos */
    GMH.blob(g, 128, 94, 15, 16, '#d8d0b0', 0, 1.2, 0.55);
    dots(g, 128, 86, 12, 6, 14, 'rgba(90,120,50,.85)', 1, 2.4, 86);
    g.fillStyle = '#1a1a10';
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 6, 95, 4.5, 4);
      g.fill();
    }
    eye(g, 122, 95, 2, '#d0ffb0', false, '#80ff60');
    eye(g, 134, 95, 2, '#d0ffb0', false, '#80ff60');
  },
  /* Klagegeist: Geisterfrau mit wehendem Haar, zerrissenem Gewand, klagend offenem Mund, ausgestreckten Armen */
  banshee(g, C, f) {
    const { S, puff } = GMH,
      { ep, strands, eye, glow, claws } = GMX,
      c = '#c8d4e8',
      sw = f ? 1 : -1;
    /* zerrissenes Gewand: Fetzen nach hinten */
    for (let i = 0; i < 9; i++) {
      const x = 92 + i * 9,
        len = 70 + ((i * 37) % 23) + (i % 2 ? sw : -sw) * 8;
      g.fillStyle = `rgba(200,212,232,${0.55 - Math.abs(i - 4) * 0.05})`;
      g.beginPath();
      g.moveTo(x - 6, 140);
      g.quadraticCurveTo(x + sw * 4, 140 + len * 0.6, x + (i % 2 ? 4 : -4), 140 + len);
      g.lineTo(x + 2, 140 + len - 12);
      g.lineTo(x + 6, 140);
      g.fill();
    }
    puff(g, 128, 150, 70, 8, '#dfe6f2', 0.3, 91);
    /* Arme ausgestreckt mit langen Fingern */
    for (const s of [-1, 1]) {
      const hx = 128 + s * 62,
        hy = 96 + s * sw * 10;
      g.strokeStyle = 'rgba(220,228,240,.9)';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(128 + s * 16, 112);
      g.quadraticCurveTo(128 + s * 40, 110, hx, hy);
      g.stroke();
      claws(g, hx, hy, -Math.PI / 2 + s * 0.9, 4, 14, 6, 'rgba(230,236,246,.95)');
    }
    /* Leib */
    const gr = g.createRadialGradient(124, 112, 4, 128, 124, 34);
    gr.addColorStop(0, 'rgba(250,252,255,.95)');
    gr.addColorStop(1, 'rgba(180,196,220,.7)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(128, 96);
    g.quadraticCurveTo(152, 104, 152, 146);
    g.lineTo(104, 146);
    g.quadraticCurveTo(104, 104, 128, 96);
    g.fill();
    /* langes, wehendes Haar */
    strands(g, 128, 82, Math.PI / 2 + sw * 0.12, 16, 70, 1.3, 3.2, '#e8eef8', 12, 93);
    /* Gesicht: hohle Augen, klagender Mund */
    GMH.blob(g, 128, 88, 13, 15, '#eef2f8', 0, 1.15, 0.7);
    g.fillStyle = '#2a3048';
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 5, 86, 3.6, 4.6);
      g.fill();
    }
    ep(g, 128, 97, 3.4, 5.4);
    g.fill();
    eye(g, 123, 86, 1.8, '#c8f0ff', false, '#80d8ff');
    eye(g, 133, 86, 1.8, '#c8f0ff', false, '#80d8ff');
    glow(g, 128, 110, 50, '#c8e0ff', 0.2);
  },
  /* Gruftkoloss: Konstrukt aus Grabsteinen und Gebeinen, Rippenkorb mit grünem Seelenlicht, Schädelkopf, Ketten */
  cryptColossus(g, C, f) {
    const { S } = GMH,
      { ep, plate, poly, glow, eye, dots } = GMX,
      st = '#6a6a72',
      bone = '#e2d8c0',
      sw = f ? 1 : -1;
    /* Beine aus Knochen und Stein */
    for (const s of [-1, 1]) {
      GMH.limb(g, 128 + s * 20, 168, 128 + s * 28, 196 + s * sw * 10, 10, S(bone, 0.85));
      plate(g, poly(128 + s * 28, 204 + s * sw * 10, 13, 6, 3 + s), st, 1.2);
    }
    /* Arme: Oberarm Knochen, Unterarm Grabstein, Ketten */
    for (const s of [-1, 1]) {
      const ex = 128 + s * 60,
        ey = 120 + s * sw * 8,
        hx = 128 + s * 84,
        hy = 144 + s * sw * 16;
      GMH.limb(g, 128 + s * 34, 106, ex, ey, 9, S(bone, 0.9));
      GMH.blob(g, ex, ey, 7, 7, bone, 0, 1.2, 0.6);
      g.save();
      g.translate((ex + hx) / 2, (ey + hy) / 2);
      g.rotate(Math.atan2(hy - ey, hx - ex) - Math.PI / 2);
      g.fillStyle = GMX.shade(g, 0, 0, 20, st, 1.3, 0.45);
      g.beginPath();
      g.roundRect(-11, -18, 22, 36, [11, 11, 2, 2]);
      g.fill();
      g.strokeStyle = S(st, 0.35);
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      /* Kette */
      g.strokeStyle = '#8a8a90';
      g.lineWidth = 2.2;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.ellipse(hx + s * (4 + i * 5), hy + 12 + i * 6, 3, 2, s * 0.6, 0, 7);
        g.stroke();
      }
    }
    /* Grabstein-Schultern mit Kreuz und Moos */
    for (const s of [-1, 1]) {
      g.save();
      g.translate(128 + s * 40, 102);
      g.rotate(s * 0.3);
      g.fillStyle = GMX.shade(g, 0, 0, 22, st, 1.35, 0.45);
      g.beginPath();
      g.roundRect(-16, -20, 32, 40, [16, 16, 3, 3]);
      g.fill();
      g.strokeStyle = S(st, 0.3);
      g.lineWidth = 2;
      g.stroke();
      g.strokeStyle = S(st, 0.4);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, -10);
      g.lineTo(0, 8);
      g.moveTo(-7, -3);
      g.lineTo(7, -3);
      g.stroke();
      dots(g, -6, 12, 10, 5, 10, 'rgba(110,150,70,.8)', 1, 2.2, 5 + s);
      g.restore();
    }
    /* Rippenkorb mit Seelenlicht */
    glow(g, 128, 132, 34, '#60ff90', 0.85);
    g.strokeStyle = bone;
    g.lineCap = 'round';
    g.lineWidth = 2;
    GMH.limb(g, 128, 110, 128, 168, 6, S(bone, 0.85));
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1]) {
        g.strokeStyle = S(bone, 1 - i * 0.06);
        g.lineWidth = 4.5;
        g.beginPath();
        g.moveTo(128, 116 + i * 10);
        g.bezierCurveTo(128 + s * 22, 112 + i * 10, 128 + s * 30, 126 + i * 10, 128 + s * 20, 136 + i * 9);
        g.stroke();
      }
    plate(g, poly(128, 176, 18, 6, 9, 0.2), st, 1.2);
    /* Schädel */
    GMH.blob(g, 128, 82, 16, 18, bone, 0, 1.25, 0.6);
    g.fillStyle = '#1a1410';
    for (const s of [-1, 1]) {
      ep(g, 128 + s * 6, 82, 4.8, 5.2);
      g.fill();
    }
    g.beginPath();
    g.moveTo(128, 88);
    g.lineTo(125, 93);
    g.lineTo(131, 93);
    g.fill();
    g.fillStyle = bone;
    for (let i = -2; i <= 2; i++) g.fillRect(126 + i * 3 - 1, 96, 2.2, 3.5);
    eye(g, 122, 82, 2.2, '#c0ffd0', false, '#40ff90');
    eye(g, 134, 82, 2.2, '#c0ffd0', false, '#40ff90');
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
