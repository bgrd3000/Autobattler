/* Autobattler · Kamera in der Schlacht: zoomen und verschieben.
   Nur in Schlacht und Ergebnis und nur mit Grafik-Engine; beim Aufstellen bleibt das Feld fest (Ziehen = Einheiten bewegen).
   Bedienung: Mausrad oder zwei Finger zoomen, Ziehen verschiebt (wenn gezoomt), Doppeltippen oder ⟲ setzt zurück,
   Knöpfe + − ⟲ im Spielfeld.
   Die Bühne (PixiJS) bekommt die Kamera in gfxTick (39-gfx), die DOM-Ebenen (#ovl, #layer, #fx) dieselbe Verschiebung per CSS.
   camWorld() rechnet Bildschirmpunkte im Spielfeld in Spielkoordinaten um (41-board, Antippen in der Schlacht).
   Wird vor 39-gfx geladen; nutzt GFX erst zur Laufzeit. */
const CAM = { s: 1, x: 0, y: 0, ts: 1, tx: 0, ty: 0, max: 3.5, P: new Map(), pan: null, pinch: null, last: '', tap: 0 };

/* größter Zoom; auf den Testkarten „Karten 4×“ (KGR, 20-karten-gross.js) weiter */
const camMax = () => (kgrAn() && GWD > 200 ? KGR.cam : CAM.max);
const camOn = () =>
  typeof GFX !== 'undefined' && GFX.ok && typeof S !== 'undefined' && (S.phase === 'battle' || S.phase === 'result') && !!S.frames;

/* Ziel in die Grenzen bringen: das Feld füllt immer die ganze Fläche */
function camClamp() {
  CAM.ts = Math.max(1, Math.min(camMax(), CAM.ts));
  CAM.tx = Math.max(0, Math.min(GW - GW / CAM.ts, CAM.tx));
  CAM.ty = Math.max(0, Math.min(GH - GH / CAM.ts, CAM.ty));
}
/* Zoom um einen Punkt (Spielkoordinaten): der Punkt bleibt unter Finger bzw. Maus */
function camZoomAt(f, wx, wy) {
  const s0 = CAM.ts,
    s1 = Math.max(1, Math.min(camMax(), s0 * f));
  CAM.tx = wx - (wx - CAM.tx) * (s0 / s1);
  CAM.ty = wy - (wy - CAM.ty) * (s0 / s1);
  CAM.ts = s1;
  camClamp();
}
function camReset() {
  CAM.ts = 1;
  CAM.tx = CAM.ty = 0;
}
/* Bildschirmpunkt → Spielkoordinaten (mit Kamera) */
function camWorld(px, py) {
  return [CAM.x + px / CAM.s, CAM.y + py / CAM.s];
}
const camLocal = e => {
  const b = $('board').getBoundingClientRect();
  return [((e.clientX - b.left) / b.width) * GW, ((e.clientY - b.top) / b.height) * GH];
};

/* Jedes Bild: weich zum Ziel gleiten, DOM-Ebenen nachführen */
function camTick(tk) {
  if (!camOn() && (CAM.ts !== 1 || CAM.s !== 1)) camReset();
  const k = GFX.calm ? 1 : Math.min(1, (tk.deltaMS / 1000) * 14);
  CAM.s += (CAM.ts - CAM.s) * k;
  CAM.x += (CAM.tx - CAM.x) * k;
  CAM.y += (CAM.ty - CAM.y) * k;
  if (Math.abs(CAM.s - CAM.ts) < 0.001) CAM.s = CAM.ts;
  if (Math.abs(CAM.x - CAM.tx) < 0.01) CAM.x = CAM.tx;
  if (Math.abs(CAM.y - CAM.ty) < 0.01) CAM.y = CAM.ty;
  const key = CAM.s.toFixed(4) + '|' + CAM.x.toFixed(3) + '|' + CAM.y.toFixed(3);
  if (key === CAM.last) return;
  CAM.last = key;
  const z = CAM.s > 1.0005,
    tf = z ? `scale(${CAM.s}) translate(${(-CAM.x / GW) * 100}%,${(-CAM.y / GH) * 100}%)` : '';
  ['ovl', 'fogc', 'layer', 'fx'].forEach(id => {
    const el = $(id);
    if (el) el.style.transform = tf;
  });
  /* Feldzeichen, Zahlen und Lebensbalken behalten ihre Bildschirmgröße (41-board: scale(var(--camk))) */
  $('layer').style.setProperty('--camk', z ? (1 / CAM.s).toFixed(4) : '1');
  const bw = $('board').parentElement;
  if (bw) bw.classList.toggle('camz', z);
  const ui = $('camui');
  if (ui) ui.hidden = !camOn();
}

/* Bedienung */
function camBind() {
  const bd = $('board'),
    bw = bd.parentElement;
  /* Knöpfe */
  const ui = document.createElement('div');
  ui.id = 'camui';
  ui.hidden = true;
  ui.innerHTML =
    '<button type="button" data-z="in" aria-label="Hineinzoomen">+</button><button type="button" data-z="out" aria-label="Herauszoomen">−</button><button type="button" data-z="0" aria-label="Ganzes Feld">⟲</button>';
  bw.appendChild(ui);
  ['pointerdown', 'pointerup'].forEach(ev => ui.addEventListener(ev, e => e.stopPropagation()));
  ui.addEventListener('click', e => {
    const z = e.target.closest('button');
    if (!z) return;
    e.stopPropagation();
    const cx = CAM.tx + GW / CAM.ts / 2,
      cy = CAM.ty + GH / CAM.ts / 2;
    if (z.dataset.z === 'in') camZoomAt(1.5, cx, cy);
    else if (z.dataset.z === 'out') camZoomAt(1 / 1.5, cx, cy);
    else camReset();
  });
  /* Mausrad */
  bd.addEventListener(
    'wheel',
    e => {
      if (!camOn()) return;
      e.preventDefault();
      const [lx, ly] = camLocal(e),
        [wx, wy] = [CAM.tx + lx / CAM.ts, CAM.ty + ly / CAM.ts];
      camZoomAt(Math.exp(-e.deltaY * 0.0015), wx, wy);
    },
    { passive: false }
  );
  /* Ziehen und zwei Finger – vor den Spielfeld-Handlern (capture), damit Verschieben nichts auswählt */
  bd.addEventListener(
    'pointerdown',
    e => {
      if (!camOn()) return;
      CAM.P.set(e.pointerId, camLocal(e));
      if (CAM.P.size === 2) {
        const [a, b] = [...CAM.P.values()];
        CAM.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: CAM.ts };
        CAM.pan = null;
      } else if (CAM.P.size === 1) {
        const [lx, ly] = camLocal(e);
        CAM.pan = { lx, ly, x: CAM.tx, y: CAM.ty, mv: false };
        /* Doppeltippen: zurück aufs ganze Feld bzw. auf die Stelle zoomen */
        const now = performance.now();
        if (now - CAM.tap < 300) {
          if (CAM.ts > 1) camReset();
          else camZoomAt(2, CAM.tx + lx / CAM.ts, CAM.ty + ly / CAM.ts);
          CAM.tap = 0;
        } else CAM.tap = now;
      }
    },
    true
  );
  bd.addEventListener(
    'pointermove',
    e => {
      if (!CAM.P.has(e.pointerId)) return;
      CAM.P.set(e.pointerId, camLocal(e));
      if (CAM.pinch && CAM.P.size >= 2) {
        const [a, b] = [...CAM.P.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
          mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2;
        camZoomAt((CAM.pinch.s * (d / CAM.pinch.d)) / CAM.ts, CAM.tx + mx / CAM.ts, CAM.ty + my / CAM.ts);
        CAM.pan = null;
        e.stopPropagation();
        return;
      }
      if (CAM.pan && CAM.ts > 1) {
        const [lx, ly] = camLocal(e),
          dx = lx - CAM.pan.lx,
          dy = ly - CAM.pan.ly;
        if (!CAM.pan.mv && Math.hypot(dx, dy) < 1.2) return;
        CAM.pan.mv = true;
        CAM.tx = CAM.pan.x - dx / CAM.ts;
        CAM.ty = CAM.pan.y - dy / CAM.ts;
        /* beim Ziehen sofort folgen, ohne Nachgleiten */
        camClamp();
        CAM.x = CAM.tx;
        CAM.y = CAM.ty;
        e.stopPropagation();
      }
    },
    true
  );
  const up = e => {
    if (!CAM.P.has(e.pointerId)) return;
    CAM.P.delete(e.pointerId);
    /* verschoben oder gezoomt: das Loslassen gilt nicht als Antippen */
    if ((CAM.pan && CAM.pan.mv) || CAM.pinch) e.stopPropagation();
    if (CAM.P.size < 2) CAM.pinch = null;
    if (!CAM.P.size) CAM.pan = null;
  };
  bd.addEventListener('pointerup', up, true);
  bd.addEventListener('pointercancel', up, true);
}
hookOn('gfxReady', () => {
  camBind();
  GFX.app.ticker.add(camTick);
});
