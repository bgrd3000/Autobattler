/* Autobattler · Schein an den Einzelmodellen (Florens, 1.12.: „der Glow soll von den einzelnen Modellen ausgehen";
   2.12.: auch Waffenschein und Talisman-Aura). Drei Arten, jede als ein Sprite je Figur:
   1. Verzauberung (m.mg): weicher Saum aus der Silhouette der Figur, Farbe und Bewegung nach Element –
      Feuer flackert je Figur · Wasser wogt als Welle durch das Regiment · Luft weht seitlich · Erde steht still ·
      Dunkelheit legt einen dunklen Hof · seltene Elemente pulsieren hell. Ersetzt den Rahmen am Block (style.css .tk.mag).
   2. Verzauberte Waffen (m.ewc): nur die Waffe jeder Figur leuchtet (Maske aus dem Figurenbild: einmal mit, einmal
      ohne Waffe gemalt, der Unterschied ist die Waffe) – holt die Figur aus, leuchtet die Klinge mit. Vordere Glieder
      heller. Ersetzt den Balken an der Front (48-gfx-gear).
   3. Talisman-Aura: jede Figur der eigenen Seite im Umkreis der Aura (48-gfx-gear: Mitte, Halbmesser, Farbe) steht
      auf einem schwachen Lichtfleck – so zeigt sich die Reichweite an den Truppen selbst. Ersetzt den großen Ring.
   Gleiche Bilder wie die Figur (gleiches Bild, Drehung, Größe). Daten setzt gfxModels (48-gfx-units): m.mg, m.me, m.gc,
   m.ewc. Ohne Einzelmodelle (DOM-Modelle, Grafik aus) bleiben Rahmen, Balken und Ring. Einstellungen in GLW_K,
   GLW_W, GLW_T. Fehler schalten nur den Schein ab. */
const GLW = { M: new Map(), W: new Map(), T: new Map(), A: new Map(), F: new Map(), WF: new Map(), AF: new Map(), L: null, LW: null, LT: null, on: false, n: 0 };
/* Verzauberung je Art: a Grund-Deckkraft, s Größe (× Figur), add additiv mischen, v Stärke der Bewegung */
const GLW_K = {
  f: { a: 0.85, s: 1.08, add: 1, v: 0.45 },
  i: { a: 0.75, s: 1.1, add: 1, v: 0.4 },
  b: { a: 0.7, s: 1.06, add: 1, v: 0.3 },
  r: { a: 0.7, s: 1.12, add: 1, v: 0 },
  d: { a: 0.8, s: 1.12, add: 0, v: 0.25 },
  x: { a: 0.9, s: 1.08, add: 1, v: 0.5 }
};
/* Waffe: Deckkraft vorn/hinten, Puls, Saum (Halbmesser 0 = die Waffe selbst) */
/* stärker als zuerst: bei normaler Feldgröße war der Schein kaum zu sehen (Hauptthread, 2.12.) */
const GLW_W = { front: 1, back: 0.7, pulse: 0.25, ring: [[0, 1], [3, 0.42], [6, 0.24], [10, 0.13], [15, 0.07]] };
/* Talisman: Deckkraft, Größe des Lichtflecks (× Figur), Puls */
const GLW_T = { a: 0.42, s: 1.5, pulse: 0.25 };
/* Saum der Verzauberung: Silhouette in Ringen versetzt (Halbmesser in Bildpunkten der Textur, Deckkraft je Kopie) */
/* 4.12.: Saum breiter und kräftiger – bei Feldgröße war er kaum zu sehen (Florens: „Leuchtende Rüstungen habe ich noch
   nicht im Spiel gesehen“) */
const GLW_RING = [[4, 0.24], [8, 0.16], [13, 0.1], [19, 0.06]];
/* Glanz auf der Figur selbst (über ihr, additiv): Rüstung und Leib leuchten in der Farbe des Elements.
   a Deckkraft (× Bewegung des Elements), d Deckkraft bei Dunkelheit (abdunkeln statt leuchten) */
const GLW_A = { a: 0.42, d: 0.35 };

/* ---------- Bilder ---------- */
/* weiße Maske → weicher Saum in Ringen, je Bild beschnitten; liefert Texturen je Bild */
function glwHalo(mask, n, ring) {
  const P = GF_PX,
    out = document.createElement('canvas');
  out.width = mask.width;
  out.height = mask.height;
  const g = out.getContext('2d');
  for (let i = 0; i < n; i++) {
    g.save();
    g.beginPath();
    g.rect(i * P, 0, P, P);
    g.clip();
    for (const [rd, al] of ring) {
      g.globalAlpha = al;
      if (!rd) g.drawImage(mask, i * P, 0, P, P, i * P, 0, P, P);
      else
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          g.drawImage(mask, i * P, 0, P, P, i * P + Math.cos(a) * rd, Math.sin(a) * rd, P, P);
        }
    }
    g.restore();
  }
  const so = PIXI.Texture.from(out).source,
    G = [];
  for (let i = 0; i < n; i++) G.push(new PIXI.Texture({ source: so, frame: new PIXI.Rectangle(i * P, 0, P, P) }));
  return G;
}
const glwWhite = src => {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  return c;
};
/* Glanz: die Figur selbst als weiße Maske */
function glwArmor(F) {
  let G = GLW.AF.get(F.key);
  if (!G) GLW.AF.set(F.key, (G = glwHalo(glwWhite(F.canvas), F.length, [[0, 1]])));
  return G;
}
/* Saum der ganzen Figur (Verzauberung) */
function glwFrames(F) {
  let G = GLW.F.get(F.key);
  if (!G) GLW.F.set(F.key, (G = glwHalo(glwWhite(F.canvas), F.length, GLW_RING)));
  return G;
}
/* Nur die Waffe: Figurenstreifen mit und ohne Waffe malen (gfWeapon/gfBow kurz stumm), Unterschied = Waffe.
   Braucht F.spec (48-gfx-figures gfFrames). null, wenn die Figur keine Waffe hat. */
function glwWeaponFrames(F) {
  if (GLW.WF.has(F.key)) return GLW.WF.get(F.key);
  let G = null;
  const s = F.spec;
  if (s && s.w) {
    const P = GF_PX,
      n = F.length,
      strip = () => {
        const c = document.createElement('canvas');
        c.width = P * n;
        c.height = P;
        const g = c.getContext('2d');
        for (let i = 0; i < n; i++) {
          g.save();
          g.translate(i * P, 0);
          g.beginPath();
          g.rect(0, 0, P, P);
          g.clip();
          gfPaint(g, s, i);
          g.restore();
        }
        return c;
      },
      A = strip(),
      w0 = gfWeapon,
      b0 = gfBow;
    let B;
    gfWeapon = gfBow = () => {};
    try {
      B = strip();
    } finally {
      gfWeapon = w0;
      gfBow = b0;
    }
    const ga = A.getContext('2d'),
      da = ga.getImageData(0, 0, A.width, A.height),
      db = B.getContext('2d').getImageData(0, 0, B.width, B.height).data,
      d = da.data;
    let hit = 0;
    for (let i = 0; i < d.length; i += 4) {
      const diff = Math.abs(d[i] - db[i]) + Math.abs(d[i + 1] - db[i + 1]) + Math.abs(d[i + 2] - db[i + 2]) + Math.abs(d[i + 3] - db[i + 3]);
      if (diff > 40 && d[i + 3] > 0) {
        d[i] = d[i + 1] = d[i + 2] = 255;
        hit++;
      } else d[i + 3] = 0;
    }
    if (hit) {
      ga.putImageData(da, 0, 0);
      G = glwHalo(A, n, GLW_W.ring);
    }
  }
  GLW.WF.set(F.key, G);
  return G;
}
/* weicher runder Lichtfleck (Talisman) */
function glwDisc() {
  if (GLW.disc) return GLW.disc;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return (GLW.disc = PIXI.Texture.from(c));
}

/* ---------- Ebenen: Lichtfleck und Saum unter den Figuren, Waffenschein darüber ---------- */
function glwLayers() {
  if (GLW.L && !GLW.L.destroyed) return;
  guLayers();
  const U0 = GFX.L.units;
  GLW.LT = U0.addChildAt(new PIXI.Container(), U0.getChildIndex(GFX.L.models));
  GLW.L = U0.addChildAt(new PIXI.Container(), U0.getChildIndex(GFX.L.models));
  GLW.LW = U0.addChildAt(new PIXI.Container(), U0.getChildIndex(GFX.L.models) + 1);
}
function glwClear() {
  for (const M of [GLW.M, GLW.W, GLW.T, GLW.A]) {
    for (const s of M.values()) s.destroy();
    M.clear();
  }
}
/* Schein liegt auf den Figuren: dann kein Rahmen am Block (Klasse gu-on), kein Balken, kein Ring (48-gfx-gear) */
const glwOn = () => GLW.on && !GLW.fail;
function glwBoard(on) {
  if (GLW.on === on || typeof document === 'undefined') return;
  GLW.on = on;
  const b = document.getElementById('board');
  if (b) b.classList.toggle('gu-on', on);
}
/* Sprite je Modell holen oder anlegen */
function glwGet(M, k, L, n, blend) {
  let s = M.get(k);
  if (!s) {
    s = new PIXI.Sprite(PIXI.Texture.EMPTY);
    s.anchor.set(0.5);
    s.ph = Math.random() * 6.3;
    s.blendMode = blend;
    L.addChild(s);
    M.set(k, s);
  }
  s.n = n;
  return s;
}
/* Bild, Drehung und Größe der Figur übernehmen */
function glwPose(s, m, G, k) {
  const fi = m.fi >= 0 ? m.fi : 0;
  if (s.G !== G || s.fi !== fi) {
    s.G = G;
    s.fi = fi;
    s.texture = G[fi];
  }
  s.rotation = m.sp.rotation;
  s.scale.set(m.sp.scale.x * k);
}
/* Talisman-Auren aus 48-gfx-gear: [x, y, r², Farbe, Seite] */
function glwAuras() {
  const A = [];
  if (typeof GE !== 'undefined')
    for (const g of GE.M.values()) if (g.tac && !g.gone && g.ar) A.push([g.x, g.y, g.ar * g.ar, geHex(g.tac), g.side]);
  return A;
}
function glwTick() {
  const on = gfxUnitsOn();
  glwBoard(on);
  if (!on) {
    if (GLW.M.size || GLW.W.size || GLW.T.size || GLW.A.size) glwClear();
    return;
  }
  glwLayers();
  const t = performance.now() / 1000,
    calm = GFX.calm,
    n = ++GLW.n,
    AU = glwAuras(),
    pw = calm ? 1 : 1 - GLW_W.pulse * (0.5 + 0.5 * Math.sin(t * 3.2)),
    pt = calm ? 1 : 1 - GLW_T.pulse * (0.5 + 0.5 * Math.sin(t * 1.6));
  for (const [k, m] of GU.M) {
    if (!m.sp || m.sp.destroyed || !m.F || !m.F.canvas) continue;
    /* 1. Verzauberung */
    if (m.mg) {
      const K = GLW_K[m.me] || GLW_K.x,
        s = glwGet(GLW.M, k, GLW.L, n, K.add ? 'add' : 'normal');
      if (s.me !== m.me) {
        s.me = m.me;
        s.blendMode = K.add ? 'add' : 'normal';
      }
      s.tint = m.me === 'd' ? 0x1a0e24 : m.gc;
      glwPose(s, m, glwFrames(m.F), K.s);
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
      s.alpha = K.a * f * m.sp.alpha;
      /* Glanz auf Rüstung und Leib, gleiche Bewegung wie der Saum */
      const dk = m.me === 'd',
        a = glwGet(GLW.A, k, GLW.LW, n, dk ? 'normal' : 'add');
      a.blendMode = dk ? 'normal' : 'add';
      a.tint = dk ? 0x1a0e24 : m.gc;
      glwPose(a, m, glwArmor(m.F), 1);
      a.x = m.sp.x;
      a.y = m.sp.y;
      a.alpha = (dk ? GLW_A.d : GLW_A.a * f) * m.sp.alpha;
    }
    /* 2. Verzauberte Waffe */
    if (m.ewc) {
      const G = glwWeaponFrames(m.F);
      if (G) {
        const s = glwGet(GLW.W, k, GLW.LW, n, 'add');
        s.tint = m.ewc;
        glwPose(s, m, G, 1);
        s.x = m.sp.x;
        s.y = m.sp.y;
        s.alpha = (m.front ? GLW_W.front : GLW_W.back) * pw * m.sp.alpha;
      }
    }
    /* 3. Talisman-Aura: erste Aura der eigenen Seite, in deren Umkreis die Figur steht */
    if (AU.length) {
      let c = -1;
      for (const a of AU)
        if (a[4] === m.side) {
          const dx = m.sp.x - a[0],
            dy = m.sp.y - a[1];
          if (dx * dx + dy * dy <= a[2]) {
            c = a[3];
            break;
          }
        }
      if (c >= 0) {
        const s = glwGet(GLW.T, k, GLW.LT, n, 'add'),
          D = glwDisc();
        if (s.texture !== D) s.texture = D;
        s.tint = c;
        s.x = m.sp.x;
        s.y = m.sp.y;
        s.scale.set((m.sz * GLW_T.s) / 32);
        s.alpha = GLW_T.a * pt * m.sp.alpha;
      }
    }
  }
  /* Schein von Modellen, die es nicht mehr gibt oder die ihn verloren haben */
  for (const M of [GLW.M, GLW.W, GLW.T, GLW.A])
    for (const [k, s] of M)
      if (s.n !== n) {
        s.destroy();
        M.delete(k);
      }
}
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (GLW.fail) return;
    try {
      glwTick();
    } catch (e) {
      /* Schein ist Zierde: bei Fehler aus, Rahmen, Balken und Ring kommen zurück */
      GLW.fail = true;
      glwClear();
      glwBoard(false);
      console.warn('Modell-Schein aus', e);
    }
  })
);
