/* Autobattler · Hintergrund des Startbildschirms: Heerlager in der Abenddämmerung, selbst gezeichnet (keine Bilddateien).
   Schichten: Himmel mit Sternen und Mond, drei Bergketten, Burg mit Lichtern, Ebene mit Lagerfeuern, Nebel,
   fünf Volksbanner im Vordergrund (wehen), aufsteigende Funken. Bewegt sich nur, solange der Startbildschirm offen ist;
   bei „Bewegung reduzieren“ steht das Bild still. Die Maus/Neigung verschiebt die Schichten leicht (Tiefe). */
const SBG = { cv: null, raf: 0, t0: 0, mx: 0, my: 0, E: [], stars: null };
/* Bannerfarben je Volk (Grund, Saum) */
const SBG_FLAG = { ba: ['#7a2a1e', '#d8a050'], de: ['#3a2350', '#b89ae0'], zw: ['#24425e', '#e0c070'], or: ['#2f4a24', '#c8b070'], he: ['#e8e2d0', '#4a6ab0'] };
const sbgCalm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function sbgRnd(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
/* Bergkette als Linie aus Zufallszacken (fest je Saat) */
function sbgRidge(W, H, base, amp, seed, step) {
  const R = sbgRnd(seed),
    P = [];
  let y = base;
  for (let x = -40; x <= W + 40; x += step) {
    y += (R() - 0.5) * amp;
    y = Math.max(base - amp * 1.6, Math.min(base + amp * 0.6, y));
    P.push([x, y]);
  }
  return P;
}
function sbgFill(g, P, H, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(P[0][0], H);
  P.forEach(([x, y]) => g.lineTo(x, y));
  g.lineTo(P[P.length - 1][0], H);
  g.closePath();
  g.fill();
}
function sbgDraw(now) {
  const cv = SBG.cv;
  if (!cv || !cv.isConnected) return sbgStop();
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    SBG.stars = null;
  }
  const g = cv.getContext('2d'),
    t = (now - SBG.t0) / 1000,
    px = SBG.mx,
    py = SBG.my,
    hz = H * 0.62; /* Horizont der Ebene */
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* Himmel */
  let gr = g.createLinearGradient(0, 0, 0, hz);
  gr.addColorStop(0, '#0d1022');
  gr.addColorStop(0.55, '#2a1e3a');
  gr.addColorStop(0.85, '#7a3a2a');
  gr.addColorStop(1, '#c8642e');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  /* Sterne (funkeln leicht) */
  if (!SBG.stars) {
    const R = sbgRnd(7);
    SBG.stars = Array.from({ length: Math.round((W * H) / 5000) }, () => [R() * W, R() * hz * 0.7, R() * 1.3 + 0.3, R() * 6]);
  }
  for (const [x, y, r, ph] of SBG.stars) {
    g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.3 + ph) * (y < hz * 0.5 ? 1 : 0.4);
    g.fillStyle = '#fff6e0';
    g.fillRect(x - px * 4, y - py * 3, r, r);
  }
  g.globalAlpha = 1;
  /* Mond */
  const mx = W * (W < 700 ? 0.86 : 0.88) - px * 6,
    my = H * (W < 700 ? 0.3 : 0.12) - py * 4;
  gr = g.createRadialGradient(mx, my, 0, mx, my, 120);
  gr.addColorStop(0, 'rgba(255,236,200,.35)');
  gr.addColorStop(1, 'rgba(255,236,200,0)');
  g.fillStyle = gr;
  g.fillRect(mx - 120, my - 120, 240, 240);
  g.fillStyle = '#f4e6c8';
  g.beginPath();
  g.arc(mx, my, 26, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(200,180,150,.35)';
  for (const [dx, dy, r] of [[-8, -6, 6], [9, 5, 4], [-2, 10, 3]]) {
    g.beginPath();
    g.arc(mx + dx, my + dy, r, 0, 7);
    g.fill();
  }
  /* Berge: drei Ketten, je näher desto dunkler und beweglicher */
  const ridges = [
    [hz - H * 0.16, 26, 11, 34, '#3a2a40', 8],
    [hz - H * 0.08, 30, 23, 46, '#2a1e2c', 14],
    [hz - H * 0.01, 22, 37, 60, '#1c1418', 22]
  ];
  for (const [b, a, s, st, col, k] of ridges) {
    g.save();
    g.translate(-px * k, -py * k * 0.5);
    sbgFill(g, sbgRidge(W, H, b, a, s, st), H, col);
    g.restore();
  }
  /* Burg auf dem Hügel links, Fenster flackern */
  g.save();
  g.translate(W * 0.2 - px * 18, hz - H * 0.03 - py * 9);
  g.fillStyle = '#120d10';
  g.beginPath();
  g.moveTo(-90, 40);
  g.quadraticCurveTo(0, -30, 90, 40);
  g.fill();
  for (const [x, w, h] of [[-46, 22, 70], [-20, 40, 50], [22, 18, 86], [44, 26, 58]]) {
    g.fillRect(x, -h + 10, w, h);
    for (let i = 0; i < w; i += 8) g.fillRect(x + i, -h + 4, 5, 7);
  }
  g.beginPath();
  g.moveTo(22, -76);
  g.lineTo(31, -100);
  g.lineTo(40, -76);
  g.fill();
  for (const [x, y, ph] of [[-38, -40, 0], [-6, -22, 2], [28, -58, 4], [52, -30, 1], [-30, -20, 3]]) {
    g.fillStyle = `rgba(255,${180 + 40 * Math.sin(t * 3 + ph)},90,${0.75 + 0.25 * Math.sin(t * 5 + ph)})`;
    g.fillRect(x, y, 4, 6);
  }
  g.restore();
  /* Ebene */
  gr = g.createLinearGradient(0, hz, 0, H);
  gr.addColorStop(0, '#2a1c16');
  gr.addColorStop(1, '#0e0a09');
  g.fillStyle = gr;
  g.fillRect(0, hz, W, H - hz);
  /* Lagerfeuer und Zelte über die Ebene */
  const R = sbgRnd(31);
  for (let i = 0; i < 16; i++) {
    const d = R(),
      x = R() * W - px * (10 + d * 30),
      y = hz + 8 + d * d * (H - hz) * 0.55 - py * (4 + d * 10),
      s = 0.5 + d * 1.6,
      fl = 0.75 + 0.25 * Math.sin(t * (6 + R() * 4) + i);
    gr = g.createRadialGradient(x, y, 0, x, y, 30 * s);
    gr.addColorStop(0, `rgba(255,170,70,${0.45 * fl})`);
    gr.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = gr;
    g.fillRect(x - 30 * s, y - 30 * s, 60 * s, 60 * s);
    g.fillStyle = '#0c0807';
    g.beginPath();
    g.moveTo(x + 10 * s, y + 2 * s);
    g.lineTo(x + 18 * s, y - 10 * s);
    g.lineTo(x + 26 * s, y + 2 * s);
    g.fill();
    g.fillStyle = `rgba(255,${200 + 40 * fl},120,.95)`;
    g.beginPath();
    g.ellipse(x, y, 2 * s, 3.2 * s * fl, 0, 0, 7);
    g.fill();
  }
  /* Nebelbänke ziehen langsam */
  for (let k = 0; k < 3; k++) {
    const y = hz + 10 + k * 26,
      off = ((t * (6 + k * 4)) % (W + 400)) - 200;
    gr = g.createLinearGradient(0, y - 30, 0, y + 30);
    gr.addColorStop(0, 'rgba(120,100,120,0)');
    gr.addColorStop(0.5, `rgba(120,100,120,${0.12 - k * 0.03})`);
    gr.addColorStop(1, 'rgba(120,100,120,0)');
    g.fillStyle = gr;
    for (let x = -400; x < W + 400; x += 400) g.fillRect(x + off, y - 30, 300, 60);
  }
  /* Volksbanner im Vordergrund: Stange und wehendes Tuch mit Wappenzeichen */
  const fk = typeof FK !== 'undefined' ? FK : Object.keys(SBG_FLAG),
    n = fk.length;
  fk.forEach((f, i) => {
    const [c1, c2] = SBG_FLAG[f] || ['#555', '#ccc'],
      x = W * (0.12 + (0.76 * i) / (n - 1)) - px * 40,
      base = H + 10 - py * 16,
      top = base - H * (0.34 + (i % 2) * 0.05),
      fw = Math.min(90, W * 0.08),
      fh = fw * 1.5;
    g.strokeStyle = '#1a120c';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, base);
    g.lineTo(x, top - 10);
    g.stroke();
    g.fillStyle = '#c8a050';
    g.beginPath();
    g.arc(x, top - 12, 4.5, 0, 7);
    g.fill();
    /* Tuch: in Streifen, jeder mit eigener Welle */
    const N = 14;
    for (let s = 0; s < N; s++) {
      const u0 = s / N,
        u1 = (s + 1) / N,
        w0 = Math.sin(t * 2.2 + u0 * 5 + i) * 6 * u0,
        w1 = Math.sin(t * 2.2 + u1 * 5 + i) * 6 * u1,
        sh = 0.75 + 0.25 * Math.cos(t * 2.2 + u0 * 5 + i);
      g.fillStyle = c1;
      g.globalAlpha = 1;
      g.beginPath();
      g.moveTo(x + u0 * fw, top + w0);
      g.lineTo(x + u1 * fw + 0.6, top + w1);
      g.lineTo(x + u1 * fw + 0.6, top + w1 + fh * (1 - 0.18 * u1));
      g.lineTo(x + u0 * fw, top + w0 + fh * (1 - 0.18 * u0));
      g.closePath();
      g.fill();
      g.fillStyle = `rgba(0,0,0,${(1 - sh) * 0.7})`;
      g.fill();
    }
    /* Saum und Zeichen */
    const wm = Math.sin(t * 2.2 + 2.5 + i) * 3;
    g.strokeStyle = c2;
    g.lineWidth = 2;
    g.strokeRect(x + 3, top + 3 + wm * 0.5, fw - 6, fh * 0.86 - 6);
    g.fillStyle = c2;
    g.globalAlpha = 0.9;
    g.beginPath();
    const cx = x + fw / 2,
      cy = top + fh * 0.42 + wm;
    if (f === 'he') {
      g.ellipse(cx, cy, fw * 0.16, fw * 0.22, 0, 0, 7);
    } else if (f === 'de') {
      g.moveTo(cx, cy - fw * 0.22);
      g.lineTo(cx + fw * 0.18, cy);
      g.lineTo(cx, cy + fw * 0.22);
      g.lineTo(cx - fw * 0.18, cy);
    } else if (f === 'zw') {
      g.rect(cx - fw * 0.16, cy - fw * 0.06, fw * 0.32, fw * 0.12);
      g.rect(cx - fw * 0.05, cy - fw * 0.2, fw * 0.1, fw * 0.4);
    } else if (f === 'or') {
      g.moveTo(cx - fw * 0.18, cy - fw * 0.2);
      g.lineTo(cx + fw * 0.18, cy - fw * 0.2);
      g.lineTo(cx + fw * 0.14, cy + fw * 0.06);
      g.lineTo(cx, cy + fw * 0.22);
      g.lineTo(cx - fw * 0.14, cy + fw * 0.06);
    } else {
      for (let k = 0; k < 3; k++) {
        g.moveTo(cx - fw * 0.18 + k * fw * 0.12, cy + fw * 0.2);
        g.lineTo(cx - fw * 0.12 + k * fw * 0.12, cy - fw * 0.2);
        g.lineTo(cx - fw * 0.06 + k * fw * 0.12, cy + fw * 0.2);
      }
    }
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  });
  /* Funken steigen von unten auf */
  if (SBG.E.length < 60 && Math.random() < 0.5) SBG.E.push({ x: Math.random() * W, y: H + 5, v: 20 + Math.random() * 40, s: Math.random() * 2 + 1, ph: Math.random() * 6, t: t });
  for (let i = SBG.E.length - 1; i >= 0; i--) {
    const e = SBG.E[i],
      a = t - e.t,
      y = e.y - a * e.v,
      x = e.x + Math.sin(a * 1.5 + e.ph) * 14;
    if (y < H * 0.3) {
      SBG.E.splice(i, 1);
      continue;
    }
    g.fillStyle = `rgba(255,${150 + 60 * Math.sin(a * 6 + e.ph)},60,${Math.min(1, (y - H * 0.3) / (H * 0.4))})`;
    g.fillRect(x, y, e.s, e.s);
  }
  /* Rand abdunkeln, damit Titel und Menü lesbar bleiben */
  gr = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
function sbgLoop(now) {
  sbgDraw(now);
  if (SBG.cv && !sbgCalm()) SBG.raf = requestAnimationFrame(sbgLoop);
}
/* in den Startbildschirm einhängen (nach jedem Neuzeichnen von #startP aufgerufen) */
function sbgStart(host) {
  /* Server und Tests laden die Module ohne Browser (Attrappe statt DOM, kein performance/requestAnimationFrame) */
  if (!host || typeof document === 'undefined' || typeof performance === 'undefined' || typeof requestAnimationFrame !== 'function') return;
  let cv = host.querySelector('canvas.stbg');
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'stbg';
    host.prepend(cv);
  }
  if (SBG.cv === cv && SBG.raf) return;
  SBG.cv = cv;
  if (!SBG.t0) SBG.t0 = performance.now();
  cancelAnimationFrame(SBG.raf);
  SBG.raf = requestAnimationFrame(sbgLoop);
  if (!SBG.mv) {
    SBG.mv = true;
    addEventListener('pointermove', e => {
      SBG.mx = (e.clientX / innerWidth - 0.5) * 0.6;
      SBG.my = (e.clientY / innerHeight - 0.5) * 0.6;
    });
    addEventListener('resize', () => SBG.cv && sbgDraw(performance.now()));
  }
}
function sbgStop() {
  cancelAnimationFrame(SBG.raf);
  SBG.raf = 0;
  SBG.cv = null;
  SBG.E = [];
}
