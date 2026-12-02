/* Autobattler · Schein verzauberter Regimenter, je Einzelmodell (Florens, 1.12.: „der Glow soll von den einzelnen
   Modellen ausgehen"). Statt des leuchtenden Rahmens um den Block (style.css .tk.mag) trägt jede Figur einen
   weichen Lichthof in der Farbe ihrer Verzauberung. Das Element bestimmt die Bewegung wie beim alten Rahmen:
   Der Schein folgt dem Umriss der Figur (weicher heller Saum aus ihrer eigenen Silhouette, gleiches Bild wie die
   Figur – holt sie aus, holt der Schein mit aus).
   Feuer flackert je Figur · Wasser wogt als Welle durch das Regiment · Luft weht seitlich · Erde steht still und
   schwer · Dunkelheit legt einen dunklen Hof · seltene Elemente pulsieren hell.
   Daten setzt gfxModels (48-gfx-units): m.mg (Verzauberung), m.me (Art), m.gc (Farbe). Ohne Einzelmodelle
   (DOM-Modelle, Grafik aus) bleibt der Rahmen am Block. Einstellungen in GLW_K. */
const GLW = { M: new Map(), L: null, on: false, F: new Map() };
/* je Art: a Grund-Deckkraft, s Größe (× Figur), add additiv mischen, v Stärke der Bewegung */
const GLW_K = {
  f: { a: 0.85, s: 1.08, add: 1, v: 0.45 },
  i: { a: 0.75, s: 1.1, add: 1, v: 0.4 },
  b: { a: 0.7, s: 1.06, add: 1, v: 0.3 },
  r: { a: 0.7, s: 1.12, add: 1, v: 0 },
  d: { a: 0.8, s: 1.12, add: 0, v: 0.25 },
  x: { a: 0.9, s: 1.08, add: 1, v: 0.5 }
};
/* Saum: Silhouette in Ringen versetzt (Halbmesser in Bildpunkten der Textur, Deckkraft je Kopie) */
const GLW_RING = [[3, 0.16], [6, 0.11], [10, 0.07], [15, 0.045]];

/* Schein-Bilder zu einem Figurenstreifen (48-gfx-figures gfFrames: F.canvas): weiße, weiche Silhouette je Bild */
function glwFrames(F) {
  let G = GLW.F.get(F.key);
  if (G) return G;
  const src = F.canvas,
    P = GF_PX,
    n = F.length,
    sil = document.createElement('canvas'),
    out = document.createElement('canvas');
  sil.width = out.width = src.width;
  sil.height = out.height = src.height;
  const s = sil.getContext('2d'),
    g = out.getContext('2d');
  s.drawImage(src, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#fff';
  s.fillRect(0, 0, sil.width, sil.height);
  for (let i = 0; i < n; i++) {
    g.save();
    g.beginPath();
    g.rect(i * P, 0, P, P);
    g.clip();
    for (const [rd, al] of GLW_RING) {
      g.globalAlpha = al;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.drawImage(sil, i * P, 0, P, P, i * P + Math.cos(a) * rd, Math.sin(a) * rd, P, P);
      }
    }
    g.restore();
  }
  const so = PIXI.Texture.from(out).source;
  G = [];
  for (let i = 0; i < n; i++) G.push(new PIXI.Texture({ source: so, frame: new PIXI.Rectangle(i * P, 0, P, P) }));
  GLW.F.set(F.key, G);
  return G;
}
/* Ebene direkt unter den Figuren */
function glwLayer() {
  if (GLW.L && !GLW.L.destroyed) return GLW.L;
  guLayers();
  const U0 = GFX.L.units;
  GLW.L = U0.addChildAt(new PIXI.Container(), U0.getChildIndex(GFX.L.models));
  return GLW.L;
}
function glwClear() {
  for (const s of GLW.M.values()) s.destroy();
  GLW.M.clear();
}
/* Rahmen am Block aus, sobald die Figuren selbst leuchten */
function glwBoard(on) {
  if (GLW.on === on || typeof document === 'undefined') return;
  GLW.on = on;
  const b = document.getElementById('board');
  if (b) b.classList.toggle('gu-on', on);
}
function glwTick() {
  const on = gfxUnitsOn();
  glwBoard(on);
  if (!on) {
    if (GLW.M.size) glwClear();
    return;
  }
  const t = performance.now() / 1000,
    calm = GFX.calm,
    n = (GLW.n = (GLW.n || 0) + 1);
  for (const [k, m] of GU.M) {
    let s = GLW.M.get(k);
    if (!m.mg || !m.sp || m.sp.destroyed) {
      if (s) {
        s.destroy();
        GLW.M.delete(k);
      }
      continue;
    }
    const K = GLW_K[m.me] || GLW_K.x;
    if (s) s.n = n;
    if (!m.F || !m.F.canvas) continue;
    if (!s) {
      s = new PIXI.Sprite(PIXI.Texture.EMPTY);
      s.anchor.set(0.5);
      s.ph = Math.random() * 6.3;
      glwLayer().addChild(s);
      GLW.M.set(k, s);
      s.n = n;
    }
    if (s.me !== m.me) {
      s.me = m.me;
      s.blendMode = K.add ? 'add' : 'normal';
    }
    s.tint = m.me === 'd' ? 0x1a0e24 : m.gc;
    /* gleiches Bild wie die Figur */
    const G = glwFrames(m.F),
      fi = m.fi >= 0 ? m.fi : 0;
    if (s.G !== G || s.fi !== fi) {
      s.G = G;
      s.fi = fi;
      s.texture = G[fi];
    }
    /* Bewegung je Element */
    let f = 1,
      ox = 0;
    if (!calm && K.v)
      switch (m.me) {
        case 'f':
          f = 1 - K.v * (0.5 + 0.5 * Math.sin(t * 11 + s.ph) * Math.sin(t * 7.3 + s.ph * 2));
          break;
        case 'i':
          f = 1 - K.v * (0.5 + 0.5 * Math.sin(t * 2 - (m.x + m.y) * 0.35));
          break;
        case 'b':
          ox = Math.sin(t * 2.8 + s.ph * 0.3) * m.sz * 0.35;
          f = 1 - K.v * 0.5;
          break;
        default:
          f = 1 - K.v * (0.5 + 0.5 * Math.sin(t * 4.4 + s.ph * 0.2));
      }
    s.x = m.sp.x + Math.cos(m.r) * ox;
    s.y = m.sp.y + Math.sin(m.r) * ox;
    s.rotation = m.sp.rotation;
    s.scale.set(m.sp.scale.x * K.s);
    s.alpha = K.a * f * m.sp.alpha;
  }
  /* Schein von Modellen, die es nicht mehr gibt */
  for (const [k, s] of GLW.M)
    if (s.n !== n) {
      s.destroy();
      GLW.M.delete(k);
    }
}
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (GLW.fail) return;
    try {
      glwTick();
    } catch (e) {
      /* Schein ist Zierde: bei Fehler aus, der Rahmen am Block kommt zurück */
      GLW.fail = true;
      glwClear();
      glwBoard(false);
      console.warn('Modell-Schein aus', e);
    }
  })
);
