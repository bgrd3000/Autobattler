/* Autobattler · Zoomen beim Aufstellen (Florens, 1.12.).
   Die Schlacht-Kamera (37-gfx-cam.js) braucht die Grafik-Engine und laufende Kampfbilder; beim Aufstellen ist die
   Karte ein Standbild. Darum hier der einfache Weg: Spielfeld, Feldzeichen und Effekte (#board, #layer, #fx) werden
   gemeinsam per CSS vergrößert und verschoben. Alle Tipp- und Zieh-Rechnungen messen das Spielfeld am Bildschirm
   (getBoundingClientRect) und stimmen deshalb ohne Änderung weiter.
   Bedienung: zwei Finger oder Mausrad zoomen (1× bis 3×) um die Stelle unter den Fingern; gezoomt verschiebt ein
   Finger auf freiem Boden die Karte (auf einer Einheit zieht er wie immer die Einheit); Knöpfe + − ⟲ in der Karte.
   Die Zuhörer sitzen in der Fangphase am Rahmen (.bwrap), also vor denen des Spielfelds (41-board.js): Zoomen und
   Verschieben verschlucken ihre Ereignisse, damit dabei nichts aufgestellt wird. */
const DZ = { s: 1, x: 0, y: 0, max: 3, P: new Map(), pinch: null, pan: null, ate: false, ui: null, bw: null };
/* größter Zoom; auf den Testkarten „Karten 4×“ (KGR, 20-karten-gross.js) weiter */
const dzMax = () => (kgrAn() && GWD > 200 ? KGR.cam : DZ.max);
const dzOn = () => typeof S !== 'undefined' && S && S.phase === 'build' && S.step === 'deploy';
/* Zustand in die Grenzen bringen und anwenden; die Karte füllt den Rahmen immer ganz */
function dzApply() {
  const bw = DZ.bw;
  if (!bw) return;
  const W = bw.clientWidth,
    H = bw.clientHeight;
  DZ.s = Math.max(1, Math.min(dzMax(), DZ.s));
  DZ.x = Math.min(0, Math.max(W - W * DZ.s, DZ.x));
  DZ.y = Math.min(0, Math.max(H - H * DZ.s, DZ.y));
  const z = DZ.s > 1.001 && dzOn();
  bw.classList.toggle('dz', z);
  bw.style.setProperty('--dzs', z ? DZ.s.toFixed(4) : '1');
  bw.style.setProperty('--dzx', (z ? DZ.x : 0).toFixed(1) + 'px');
  bw.style.setProperty('--dzy', (z ? DZ.y : 0).toFixed(1) + 'px');
  if (DZ.ui) {
    DZ.ui.hidden = !dzOn();
    DZ.ui.querySelector('[data-dz="out"]').disabled = DZ.ui.querySelector('[data-dz="reset"]').disabled = !z;
    DZ.ui.querySelector('[data-dz="in"]').disabled = DZ.s >= dzMax() - 0.001;
    const mb = DZ.ui.querySelector('[data-dz="map"]'),
      half = typeof mapHalfOk === 'function' && mapHalfOk();
    mb.hidden = !half;
    if (half) mb.innerHTML = `${ico('b-map')}<small>${S.mapFull ? '½' : 'ganz'}</small>`;
  }
}
/* um den Faktor f zoomen; (px, py) = fester Punkt in Bildpunkten des Rahmens */
function dzZoomAt(f, px, py) {
  const s0 = DZ.s,
    s1 = Math.max(1, Math.min(dzMax(), s0 * f));
  DZ.x = px - ((px - DZ.x) / s0) * s1;
  DZ.y = py - ((py - DZ.y) / s0) * s1;
  DZ.s = s1;
  dzApply();
}
function dzReset() {
  DZ.s = 1;
  DZ.x = DZ.y = 0;
  dzApply();
}
/* bei jedem Neuzeichnen (aus dpBar, 42-deploy.js): außerhalb des Aufstellens zurück auf die ganze Karte */
function dzSync() {
  if (!DZ.bw) return;
  if (!dzOn()) {
    /* außerhalb des Aufstellens nur einmal zurücksetzen: dzApply misst den Rahmen (der Browser muss dafür das Layout
       neu rechnen), und dpBar läuft in der Schlacht bei jedem Schritt – das kostete dort fast die Hälfte des Schritts */
    if (DZ.idle) return;
    DZ.idle = true;
    return dzReset();
  }
  DZ.idle = false;
  dzApply();
}
/* liegt unter dem Punkt eine eigene Einheit? (dann zieht der Finger die Einheit, nicht die Karte) */
function dzOnUnit(e) {
  const bd = document.getElementById('board'),
    b = bd.getBoundingClientRect(),
    [fu, fv] = bdFrac(b, e.clientX, e.clientY),
    [x, y] = latIn(fu * GWD, fv * GHD);
  return fielded().some(o => !isK(o) && hitU(o, x, y));
}
function dzBind() {
  const bd = document.getElementById('board'),
    bw = bd && bd.parentElement;
  if (!bw || !bw.addEventListener || DZ.bw) return;
  DZ.bw = bw;
  const ui = document.createElement('div');
  ui.className = 'dzui';
  ui.hidden = true;
  ui.innerHTML =
    '<button type="button" data-dz="in" aria-label="Hineinzoomen">+</button><button type="button" data-dz="out" aria-label="Herauszoomen">−</button><button type="button" data-dz="reset" aria-label="Zoom zurücksetzen">⟲</button><button type="button" data-dz="map" aria-label="Ganze Karte oder nur die eigene Hälfte zeigen"></button>';
  bw.appendChild(ui);
  DZ.ui = ui;
  const mid = () => [bw.clientWidth / 2, bw.clientHeight * (bw.classList.contains('half') ? 0.7 : 0.5)],
    loc = e => {
      const r = bw.getBoundingClientRect();
      return [e.clientX - r.left - bw.clientLeft, e.clientY - r.top - bw.clientTop];
    },
    eat = e => {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
    };
  /* Knöpfe: eigene Zuhörer, damit ein Tipp darauf nie als Tipp auf die Karte zählt */
  ['pointerdown', 'pointerup', 'click'].forEach(ev =>
    ui.addEventListener(ev, e => {
      e.stopPropagation();
      if (ev !== 'click') return;
      const bt = e.target.closest && e.target.closest('[data-dz]'),
        k = bt && bt.dataset.dz;
      if (k === 'in') dzZoomAt(1.5, ...mid());
      if (k === 'out') dzZoomAt(1 / 1.5, ...mid());
      if (k === 'reset') dzReset();
      if (k === 'map') {
        /* schmaler Schirm: nur die eigene Hälfte oder die ganze Karte (mapHalf in 42-panels.js) */
        S.mapFull = !S.mapFull;
        dzReset();
        render();
      }
    })
  );
  bw.addEventListener(
    'wheel',
    e => {
      if (!dzOn()) return;
      e.preventDefault();
      dzZoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...loc(e));
    },
    { passive: false }
  );
  bw.addEventListener(
    'pointerdown',
    e => {
      if (!dzOn() || ui.contains(e.target)) return;
      DZ.P.set(e.pointerId, loc(e));
      if (DZ.P.size === 2) {
        /* zweiter Finger: ab jetzt wird gezoomt – ein begonnenes Ziehen der Einheit ist damit abgebrochen */
        const [a, b] = [...DZ.P.values()];
        DZ.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: DZ.s };
        DZ.pan = null;
        DZ.ate = true;
        eat(e);
      } else if (DZ.P.size === 1) {
        DZ.ate = false;
        DZ.pan = DZ.s > 1.001 && !dzOnUnit(e) ? { p: loc(e), x: DZ.x, y: DZ.y, mv: false } : null;
      }
    },
    true
  );
  bw.addEventListener(
    'pointermove',
    e => {
      if (!DZ.P.has(e.pointerId)) return;
      DZ.P.set(e.pointerId, loc(e));
      if (DZ.pinch && DZ.P.size >= 2) {
        const [a, b] = [...DZ.P.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        dzZoomAt((DZ.pinch.s * (d / DZ.pinch.d)) / DZ.s, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        eat(e);
      } else if (DZ.pan) {
        const p = loc(e);
        if (!DZ.pan.mv && Math.hypot(p[0] - DZ.pan.p[0], p[1] - DZ.pan.p[1]) < 7) return;
        DZ.pan.mv = DZ.ate = true;
        DZ.x = DZ.pan.x + p[0] - DZ.pan.p[0];
        DZ.y = DZ.pan.y + p[1] - DZ.pan.p[1];
        dzApply();
        eat(e);
      } else if (DZ.ate) eat(e);
    },
    true
  );
  const up = e => {
    if (!DZ.P.has(e.pointerId)) return;
    DZ.P.delete(e.pointerId);
    if (DZ.P.size < 2) DZ.pinch = null;
    if (!DZ.P.size) DZ.pan = null;
    if (DZ.ate) {
      /* gezoomt oder verschoben: das Loslassen ist kein Tipp. Ein angefangenes Ziehen einer Einheit neu zeichnen. */
      eat(e);
      if (!DZ.P.size && typeof render === 'function') render();
    }
  };
  bw.addEventListener('pointerup', up, true);
  bw.addEventListener('pointercancel', up, true);
  dzApply();
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  const go = () => {
    try {
      dzBind();
    } catch (e) {
      /* ohne Zoom weiter (Test-Attrappe) */
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
}
