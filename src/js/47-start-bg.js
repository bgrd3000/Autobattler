/* Autobattler · Hintergrund des Startbildschirms: bewusst schlicht (Florens, 1.12.) – ruhiger Abendhimmel,
   ein paar Sterne, zwei Bergketten als Schattenriss. Selbst gezeichnet (keine Bilddateien), steht still:
   keine Animation, keine Banner, Burg, Feuer oder Funken. Gezeichnet wird einmal und bei geänderter Fenstergröße. */
const SBG = { cv: null, on: false };
function sbgRnd(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
/* Bergkette als gefüllte Zackenlinie (fest je Saat) */
function sbgRidge(g, W, H, base, amp, seed, step, fill) {
  const R = sbgRnd(seed);
  let y = base;
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-40, H);
  for (let x = -40; x <= W + 40; x += step) {
    y += (R() - 0.5) * amp;
    y = Math.max(base - amp * 1.6, Math.min(base + amp * 0.6, y));
    g.lineTo(x, y);
  }
  g.lineTo(W + 40, H);
  g.closePath();
  g.fill();
}
function sbgDraw() {
  const cv = SBG.cv;
  if (!cv || !cv.isConnected) return sbgStop();
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H) return;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* Himmel: von Nachtblau oben zu einem schmalen warmen Streifen am Horizont */
  let gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0e1220');
  gr.addColorStop(0.5, '#1c1f33');
  gr.addColorStop(0.7, '#3a2a36');
  gr.addColorStop(0.8, '#6e4030');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  /* wenige ruhige Sterne im oberen Teil */
  const R = sbgRnd(7);
  for (let i = 0, n = Math.round((W * H) / 9000); i < n; i++) {
    g.globalAlpha = 0.25 + R() * 0.45;
    g.fillStyle = '#e8e2d0';
    g.fillRect(R() * W, R() * H * 0.55, 1.5, 1.5);
  }
  g.globalAlpha = 1;
  /* zwei Bergketten, die vordere geht in den dunklen Boden über */
  sbgRidge(g, W, H, H * 0.74, H * 0.05, 11, 46, '#231d2c');
  sbgRidge(g, W, H, H * 0.84, H * 0.035, 23, 34, '#14121a');
  /* Rand abdunkeln, damit Titel und Menü lesbar bleiben */
  gr = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
/* in den Startbildschirm einhängen (nach jedem Neuzeichnen von #startP aufgerufen) */
function sbgStart(host) {
  /* Server und Tests laden die Module ohne Browser (Attrappe statt DOM) */
  if (!host || typeof document === 'undefined' || typeof host.querySelector !== 'function') return;
  let cv = host.querySelector('canvas.stbg');
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'stbg';
    host.prepend(cv);
  }
  if (SBG.cv === cv) return;
  SBG.cv = cv;
  sbgDraw();
  if (!SBG.on && typeof addEventListener === 'function') {
    SBG.on = true;
    addEventListener('resize', () => SBG.cv && sbgDraw());
  }
}
function sbgStop() {
  SBG.cv = null;
}
