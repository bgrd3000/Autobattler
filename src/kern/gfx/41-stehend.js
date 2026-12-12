/* Autobattler · Stehende Objekte (Faux-3D) auf der Schlachtkarte (Florens, 12.12.: „Auch die Schlachtenkarten, vor
   allem wälder und Gebäude sollten in faux-3d stehen.“).
   Bäume und Häuser liegen nicht mehr flach im Kartenbild, sondern stehen als Pixelbilder aufrecht auf der Bühne –
   im selben Behälter wie die Figuren (GFX.L.models, sortiert nach dem Fußpunkt): wer weiter unten steht, verdeckt die
   Dahinterstehenden. Steht eine Einheit hinter einem Baum oder Haus, wird es durchsichtig (STEH.blass), damit die
   Schlacht lesbar bleibt.
   Quellen melden sich an: regSteh(k, fn) – fn(R) liefert eine Liste { id, bild, x, y, k?, box? }:
     id    fester Name des Objekts auf dieser Karte (bleibt beim Teil-Neumalen gleich → Sprite bleibt stehen),
     bild  Schlüssel des Bildes aus stehBild(…) (gleiche Bilder teilen sich eine Stelle im Bildblatt),
     x, y  Fußpunkt in Spielschritten, k Maßstab (1 = STEH.px Bildpunkte je Schritt),
     box   [links, rechts, oben] in Schritten relativ zum Fuß, ab wann eine Einheit „dahinter“ steht (sonst Bildmaße),
     platt Bild, wenn eine Armee darüber gezogen ist (Sträucher, Marktstände, Zäune …; Florens 12.12.: „Bedenken, dass
           manches plattgedrückt wird, wenn die Armee drüber zieht“), tritt Halbmesser in Schritten dafür (0,6; negativ = nur von Hand, stehPlatt).
           Plattgedrücktes liegt unter den Figuren und bleibt so bis zur nächsten Schlacht (STEH.platt).
   Bilder: stehBild(key, b, h, fx, fy, malen) – malen(ImageData) zeichnet Bildpunkt für Bildpunkt, fx/fy = Fußpunkt.
   Alle Bilder einer Karte kommen in ein Bildblatt (eine Textur, ein Zeichenaufruf für viele Bäume).
   Ohne Grafik-Engine (oder ausgeschaltet: stehToggle() in der Konsole) bleibt alles flach wie bisher.
   Werte ändern: STEH. */
const STEH = {
  px: 12 /* Bildpunkte je Schritt in den Bildern */,
  blass: 0.34 /* Deckkraft, wenn eine Einheit dahinter steht */,
  takt: 120 /* ms zwischen zwei Prüfungen der Verdeckung */,
  Q: [] /* Quellen [k, fn] */,
  B: new Map() /* Bilder: key → { cv, fx, fy } */,
  S: new Map() /* Sprites: id → { sp, o, z, ziel } */,
  blatt: null /* { src, T: Map key → Texture, keys } */,
  wechsel: new Set(),
  grid: null,
  last: 0,
  flach: false /* letztes Malen war flach (Bühne noch nicht bereit) → neu malen, sobald sie steht */,
  platt: new Set() /* ids plattgedrückter Objekte in dieser Schlacht */,
  gross: 1.5 /* Florens 12.12.: „1.5 fach“ – Größe der stehenden Objekte gegenüber echt (Bäume, Häuser, Gebäude); stehGross(g) zum Ausprobieren */
};
STEH.on = (() => {
  try {
    return localStorage.getItem('faux3d') !== '0';
  } catch (e) {
    return true;
  }
})();

try {
  STEH.gross = +localStorage.getItem('faux3dGross') || STEH.gross;
} catch (e) {}
/* Größe umstellen (Konsole/Test): stehGross(1.5) – merkt sich den Wert und malt die Karte neu */
function stehGross(g) {
  STEH.gross = g > 0 ? g : 1;
  try {
    localStorage.setItem('faux3dGross', String(STEH.gross));
  } catch (e) {}
  if (typeof repaint === 'function') repaint(true);
  return STEH.gross;
}

/* Stehen Bäume und Häuser auf der Bühne? (sonst malen die Quellen flach ins Kartenbild) */
const stehAn = () => STEH.on && typeof GFX !== 'undefined' && GFX.ok && typeof gfxUnitsOn === 'function' && gfxUnitsOn();
function regSteh(k, fn) {
  STEH.Q = STEH.Q.filter(q => q[0] !== k).concat([[k, fn]]);
}
function stehToggle() {
  STEH.on = !STEH.on;
  try {
    localStorage.setItem('faux3d', STEH.on ? '1' : '0');
  } catch (e) {}
  if (!STEH.on) stehLeeren();
  if (typeof repaint === 'function') repaint(true);
  return STEH.on ? 'Faux-3D an' : 'Faux-3D aus (flach)';
}

/* ---------- Farben und Bildpunkte ---------- */
const stehRGB = hex => {
  const n = parseInt(String(hex).slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
/* f > 1 heller (zu Weiß), f < 1 dunkler; w leicht warm/kalt (Licht gelblich, Schatten bläulich) */
const stehTon = (c, f) =>
  f >= 1
    ? [c[0] + (255 - c[0]) * (f - 1), c[1] + (255 - c[1]) * (f - 1) * 0.96, c[2] + (255 - c[2]) * (f - 1) * 0.85].map(v => Math.round(Math.min(255, v)))
    : [c[0] * f * 0.97, c[1] * f, c[2] * Math.min(1, f * 1.06)].map(v => Math.round(Math.max(0, v)));
/* Tonleiter aus einer Grundfarbe: dunkel → hell */
const stehLeiter = (hex, F = [0.42, 0.58, 0.74, 0.88, 1, 1.12, 1.26]) => F.map(f => stehTon(stehRGB(hex), f));
/* Bayer 4×4 (geordnetes Rastern), Werte −0,5 … 0,5 */
const STEH_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
const stehRaster = (x, y) => STEH_BAYER[(y & 3) * 4 + (x & 3)];
/* fester Zufall je Bildpunkt */
const stehZ = (x, y, s = 0) => hsh((x * 7 + s * 131) | 0, (y * 13 - s * 17) | 0);
/* Zeichenfläche als Bildpunkt-Feld: set(x, y, rgb, a), get(x, y) */
function stehFeld(b, h) {
  const D = new Uint8ClampedArray(b * h * 4);
  return {
    b,
    h,
    D,
    set(x, y, c, a = 255) {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= b || y >= h) return;
      const o = (y * b + x) * 4;
      D[o] = c[0];
      D[o + 1] = c[1];
      D[o + 2] = c[2];
      D[o + 3] = a;
    },
    voll(x, y) {
      x |= 0;
      y |= 0;
      return x >= 0 && y >= 0 && x < b && y < h && D[(y * b + x) * 4 + 3] > 0;
    },
    /* dunkler Rand um die Form (Pixelkunst): leere Nachbarn eines vollen Punktes bekommen die Randfarbe */
    rand(c, a = 255, nurUnten) {
      const M = new Uint8Array(b * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (D[(y * b + x) * 4 + 3] > 0) M[y * b + x] = 1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < b; x++) {
          if (M[y * b + x]) continue;
          const n = (dx, dy) => {
            const X = x + dx,
              Y = y + dy;
            return X >= 0 && Y >= 0 && X < b && Y < h && M[Y * b + X];
          };
          if (n(0, -1) || n(-1, 0) || n(1, 0) || (!nurUnten && n(0, 1))) this.set(x, y, c, a);
        }
    }
  };
}

/* Bild anlegen (einmal je Schlüssel; bleibt für spätere Karten im Speicher) */
function stehBild(key, b, h, fx, fy, malen) {
  if (STEH.B.has(key)) return key;
  b = Math.max(1, Math.round(b));
  h = Math.max(1, Math.round(h));
  const F = stehFeld(b, h);
  malen(F);
  STEH.B.set(key, { F, fx, fy });
  return key;
}
/* Plattgedrückte Fassung eines Bildes: umgekippt (nach rechts geneigt, auf ein Drittel der Höhe gestaucht), dunkler
   und zerrissen (einzelne Bildpunkte fehlen). Für alles, was die Armee niedertrampelt – eigene Bilder gehen auch. */
function stehPlattBild(key) {
  const k2 = key + '|platt',
    Q = STEH.B.get(key);
  if (STEH.B.has(k2) || !Q) return k2;
  const { F, fx, fy } = Q,
    hoch = Math.max(1, fy),
    nh = Math.ceil(hoch * 0.3) + 3,
    nb = F.b + Math.ceil(hoch * 0.4) + 2;
  return stehBild(k2, nb, nh, fx, nh - 2, G => {
    for (let y = 0; y < F.h; y++)
      for (let x = 0; x < F.b; x++) {
        const o = (y * F.b + x) * 4;
        if (!F.D[o + 3] || stehZ(x, y, 77) < 0.14) continue;
        const up = fy - y,
          X = x + up * 0.38,
          Y = nh - 2 - up * 0.28;
        G.set(X, Y, [F.D[o] * 0.74, F.D[o + 1] * 0.72, F.D[o + 2] * 0.7]);
      }
    G.rand([30, 24, 18], 140, true);
  });
}

/* ---------- Bildblatt: alle Bilder einer Karte in einer Textur ---------- */
function stehBlatt(keys) {
  const alt = STEH.blatt;
  if (alt && keys.every(k => alt.T.has(k))) return alt;
  /* Bilder früherer Karten nicht ewig behalten */
  if (STEH.B.size > 600) {
    const keep = new Set(keys);
    for (const k of [...STEH.B.keys()]) if (!keep.has(k)) STEH.B.delete(k);
  }
  const L = [...new Set(keys)].map(k => [k, STEH.B.get(k)]).sort((a, b) => b[1].F.h - a[1].F.h),
    W = 1024,
    P = 3;
  let x = P,
    y = P,
    zeile = 0;
  const lage = [];
  for (const [k, B] of L) {
    if (x + B.F.b + P > W) {
      x = P;
      y += zeile + P;
      zeile = 0;
    }
    lage.push([k, B, x, y]);
    x += B.F.b + P;
    zeile = Math.max(zeile, B.F.h);
  }
  const H = Math.max(4, y + zeile + P),
    cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  for (const [, B, px, py] of lage) g.putImageData(new ImageData(B.F.D, B.F.b, B.F.h), px, py);
  const src = new PIXI.ImageSource({ resource: cv, scaleMode: 'nearest', autoGenerateMipmaps: true }),
    T = new Map();
  for (const [k, B, px, py] of lage) T.set(k, new PIXI.Texture({ source: src, frame: new PIXI.Rectangle(px, py, B.F.b, B.F.h) }));
  STEH.blatt = { src, T, alt };
  return STEH.blatt;
}

/* ---------- Sprites abgleichen ---------- */
/* Zwei Plätze für die Sprites: ohne Figuren in der Nähe stehen sie im ruhigen Behälter unter allen Figuren (eigene
   Render-Gruppe: wird nur neu zusammengestellt, wenn sich etwas ändert); steht eine Figur in ihrem Bild, wechseln sie in
   GFX.L.models und werden mit den Figuren nach dem Fuß sortiert (stehPruefen). So sortiert die Bühne jedes Bild nur die
   Bäume, die gerade zwischen Figuren stehen, statt aller (Waldkarten: rund 1000). */
function stehRuhig() {
  if (typeof guLayers === 'function') guLayers();
  const M = GFX.L.models;
  if (!M) return null;
  let R = STEH.ruhig;
  if (!R || R.destroyed || R.parent !== M.parent) {
    R = STEH.ruhig = new PIXI.Container({ isRenderGroup: true });
    R.sortableChildren = true;
    M.parent.addChildAt(R, M.parent.getChildIndex(M));
  }
  return R;
}
function stehPlatz(e, nah) {
  const Z = nah ? GFX.L.models : STEH.ruhig;
  if (Z && e.sp.parent !== Z) Z.addChild(e.sp);
}
function stehLeeren() {
  STEH.S.forEach(e => e.sp.destroy());
  STEH.S.clear();
  STEH.wechsel.clear();
}
function stehSync(R) {
  if (!stehAn()) return stehLeeren();
  const L = stehRuhig();
  if (!L) return;
  const O = [];
  for (const [k, fn] of STEH.Q) {
    try {
      for (const o of fn(R) || []) O.push(o);
    } catch (e) {
      console.warn('Faux-3D: Quelle ' + k + ' fehlgeschlagen', e);
    }
  }
  const BL = stehBlatt(O.flatMap(o => (o.platt ? [o.bild, o.platt] : [o.bild]))),
    neu = BL !== STEH.aktiv,
    seen = new Set();
  for (const o of O) {
    seen.add(o.id);
    let e = STEH.S.get(o.id);
    if (e && !neu && e.o.bild === o.bild && e.o.x === o.x && e.o.y === o.y && e.o.k === o.k) continue;
    if (!e) {
      const sp = new PIXI.Sprite(BL.T.get(o.bild));
      sp._steh = true;
      L.addChild(sp);
      e = { sp, ziel: 1 };
      STEH.S.set(o.id, e);
    }
    e.o = o;
    stehZeigen(e, BL);
  }
  for (const [id, e] of STEH.S)
    if (!seen.has(id)) {
      e.sp.destroy();
      STEH.S.delete(id);
      STEH.wechsel.delete(e);
    }
  STEH.aktiv = BL;
  stehEimer();
  /* altes Bildblatt erst freigeben, wenn kein Sprite mehr darauf zeigt */
  if (BL.alt) {
    BL.alt.src.destroy();
    BL.alt = null;
  }
  stehTicker();
}

/* Bild, Lage, Tiefe und Verdeckungsfeld eines Objekts setzen (stehend oder plattgedrückt) */
function stehZeigen(e, BL) {
  const o = e.o,
    flach = !!o.platt && STEH.platt.has(o.id),
    bild = flach ? o.platt : o.bild,
    B = STEH.B.get(bild),
    k = (o.k || 1) / STEH.px,
    sp = e.sp;
  sp.texture = BL.T.get(bild);
  sp.anchor.set(B.fx / B.F.b, B.fy / B.F.h);
  sp.scale.set(k);
  sp.x = o.x;
  sp.y = o.y;
  /* plattgedrückt: unter allen Figuren */
  sp.zIndex = flach ? -100000 + Math.round(o.y * 8) : Math.round(o.y * 8);
  /* Verdeckungsfeld in Schritten: [x0, x1, y0] (oben), unten = Fuß; platt: nichts mehr zu verdecken */
  const bx = flach ? [0, 0, 0] : o.box || [-B.fx * k, (B.F.b - B.fx) * k, -B.fy * k];
  e.box = [o.x + bx[0], o.x + bx[1], o.y + bx[2]];
}
/* Eine Armee zieht darüber: Objekt plattdrücken (bleibt bis zur nächsten Schlacht) */
function stehPlatt(e) {
  STEH.platt.add(e.o.id);
  stehZeigen(e, STEH.aktiv);
  e.ziel = 1;
  e.sp.alpha = 1;
  STEH.wechsel.delete(e);
  STEH.neuEimer = true;
}
/* Steht eine Figur auf dem Objekt? (Fußpunkt-Raster G wie in stehPruefen) */
function stehGetreten(e, G, W, H) {
  const r = e.o.tritt || 0.6,
    { x, y } = e.o;
  for (let yy = Math.max(0, (y - r) | 0); yy <= Math.min(H - 1, (y + r) | 0); yy++)
    for (let xx = Math.max(0, (x - r) | 0); xx <= Math.min(W - 1, (x + r) | 0); xx++) {
      const v = G[yy * W + xx];
      if (v >= 0 && Math.abs(v - y) <= r + 0.5) return true;
    }
  return false;
}

/* ---------- Verdeckung: steht eine Einheit dahinter, wird das Objekt durchsichtig ---------- */
/* Objekte nach groben Feldern (STEH_EIMER Schritte) einsortieren: geprüft werden nur Objekte in Feldern mit Figuren */
const STEH_EIMER = 4;
function stehEimer() {
  const E = (STEH.eimer = new Map()),
    q = STEH_EIMER;
  for (const e of STEH.S.values()) {
    const [x0, x1, y0] = e.box;
    for (let y = Math.floor(y0 / q); y <= Math.floor(e.o.y / q); y++)
      for (let x = Math.floor(x0 / q); x <= Math.floor(x1 / q); x++) {
        const k = y * 4096 + x;
        let L = E.get(k);
        if (!L) E.set(k, (L = []));
        L.push(e);
      }
  }
}
function stehTicker() {
  if (STEH.tick || !GFX.app) return;
  STEH.tick = tk => stehFrame(tk);
  GFX.app.ticker.add(STEH.tick);
}
function stehFrame(tk) {
  if (!STEH.S.size) return;
  const now = performance.now();
  if (now - STEH.last > STEH.takt) {
    STEH.last = now;
    stehPruefen();
  }
  if (!STEH.wechsel.size) return;
  const k = GFX.calm ? 1 : Math.min(1, (tk.deltaMS / 1000) * 8);
  for (const e of STEH.wechsel) {
    const a = e.sp.alpha + (e.ziel - e.sp.alpha) * k;
    e.sp.alpha = Math.abs(a - e.ziel) < 0.02 ? e.ziel : a;
    if (e.sp.alpha === e.ziel) STEH.wechsel.delete(e);
  }
}
/* Fußpunkte aller Figuren in ein grobes Raster (1 Schritt), dann je Objekt: steht jemand in seinem Bild, aber dahinter? */
function stehPruefen() {
  const L = GFX.L.models;
  if (!L) return;
  const W = Math.ceil(GW),
    H = Math.ceil(GH);
  if (!STEH.grid || STEH.grid.length !== W * H) STEH.grid = new Float32Array(W * H);
  const G = STEH.grid,
    q = STEH_EIMER,
    belegt = new Set();
  G.fill(-1);
  const merk = (px, py) => {
    const x = px | 0,
      y = py | 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    /* je Feld die vorderste Figur (größtes y) */
    const i = y * W + x;
    if (py > G[i]) G[i] = py;
    belegt.add(Math.floor(py / q) * 4096 + Math.floor(px / q));
  };
  for (const c of L.children) if (!c._steh && c.visible && c.alpha >= 0.05) merk(c.x, c.y);
  /* Monster und große Wesen stehen in GFX.L.units (eigene Sprites): grob mitnehmen */
  if (typeof GM !== 'undefined' && GM.M) for (const m of GM.M.values()) if (m.sp && !m.sp.destroyed) merk(m.sp.x, m.sp.y);
  /* nur Objekte in belegten Feldern genau prüfen; alle anderen werden wieder voll sichtbar */
  const pruef = new Set();
  if (STEH.eimer) for (const k of belegt) for (const e of STEH.eimer.get(k) || []) pruef.add(e);
  const schlacht = typeof S !== 'undefined' && S && S.phase === 'battle';
  for (const e of STEH.S.values()) {
    let hinter = false;
    if (schlacht && e.o.platt && !(e.o.tritt < 0) && pruef.has(e) && !STEH.platt.has(e.o.id) && stehGetreten(e, G, W, H)) stehPlatt(e);
    if (pruef.has(e)) {
      const [x0, x1, y0] = e.box,
        yf = e.o.y - 0.15,
        X0 = Math.max(0, x0 | 0),
        X1 = Math.min(W - 1, x1 | 0),
        Y0 = Math.max(0, y0 | 0),
        Y1 = Math.min(H - 1, yf | 0);
      for (let y = Y0; y <= Y1 && !hinter; y++)
        for (let x = X0; x <= X1; x++) {
          const v = G[y * W + x];
          if (v >= y0 && v < yf) {
            hinter = true;
            break;
          }
        }
    }
    stehPlatz(e, pruef.has(e));
    const z = hinter ? STEH.blass : 1;
    if (e.ziel !== z) {
      e.ziel = z;
      STEH.wechsel.add(e);
    }
  }
  if (STEH.neuEimer) {
    STEH.neuEimer = false;
    stehEimer();
  }
}

/* Nach jedem Malen (auch Teil-Neumalen: Brand, Krater) abgleichen. Das Ereignis 'paint' kommt nach gfxTerrain (39-gfx). */
hookOn('paint', (cv, R, part) => {
  /* neue Schlacht oder neues Feld: alles steht wieder */
  if (!part) STEH.platt.clear();
  if (stehAn()) {
    STEH.flach = false;
    stehSync(R);
  } else if (STEH.S.size) stehLeeren();
});
/* Bühne erst nach dem ersten Malen bereit: Karte neu malen, damit Bäume und Häuser nicht doppelt (flach und stehend) erscheinen */
hookOn('gfxReady', () => {
  if (STEH.on && STEH.flach && typeof repaint === 'function') setTimeout(() => repaint(true), 0);
});
