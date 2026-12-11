/* Autobattler · Der Held eines Regiments als eigene Figur vorne rechts neben dem Regiment (Florens, 11.12.: „helden
   haben noch das alte modell. ich hätte gerne, dass sie neben den einheiten stehen (vorne rechts) und ein eigenes
   modell haben“; Doc claude/helden-pixel.md).
   Bild: Pixel-Figur des Charakters (held-<volk>-sprites.js, erzeugt von tools/sprites/ aus HELDEN in
   tools/sprites/voelker/<volk>.py). Fehlt sie, die Pixel-Figur der Truppe, ohne Pixel-Sprites die gemalte (wie früher).
   Größe: Maßstab der Männer daneben (GU.wpe, 48-gfx-units.js) × HELD.gross; dünner Goldring am Boden, damit man ihn
   im Gewühl findet. Gefallen (chp 0): liegt blass am Boden.
   Angebunden aus drawLayer() (41-board-ebenen.js): heldFigur(o, deg, ms, seen) je Regiment, heldSweep(seen) danach. */
const HELD = { M: new Map(), gross: 1.12, abstand: 1.5 };

/* Bilder des Helden: eigene Figur, sonst die seiner Truppe; null, solange eine Bildseite noch lädt */
function heldBilder(o, side) {
  const c = o.ch;
  let F = c && pxFrames(c, side, true);
  if (F) return F;
  if (c && pxWartet(c, true)) return null;
  F = pxFrames(o.t, side);
  if (F) return F;
  if (pxWartet(o.t)) return null;
  return gfFrames(o.t, side);
}

function heldFigur(o, deg, ms, seen) {
  if (!(o.chp >= 0) || typeof GFX === 'undefined' || !GFX.ok || GFX.heldFail || !GFX.L || !GFX.L.units) return;
  try {
    heldModel(o, deg, ms, seen);
  } catch (e) {
    GFX.heldFail = true;
    heldClear();
    console.warn('Helden-Figur aus', e);
  }
}
function heldModel(o, deg, ms, seen) {
  const k = 'held' + o.k,
    side = o.side === 1 ? 1 : 0,
    F = heldBilder(o, side);
  let m = HELD.M.get(k);
  if (!F) {
    if (m) seen.add(k);
    return;
  }
  if (!m) {
    guLayers();
    m = { k, fresh: true, ph: zufallBild() * 6.3, cp: zufallBild(), cr: 0.9 + zufallBild() * 0.3, fi: -1, dir: -1 };
    m.ring = new PIXI.Graphics();
    m.sp = new PIXI.Sprite(PIXI.Texture.EMPTY);
    GFX.L.decals.addChild(m.ring);
    GFX.L.models.addChild(m.sp);
    HELD.M.set(k, m);
  }
  seen.add(k);
  m.gone = 0;
  if (m.F !== F) {
    m.F = F;
    m.px = !!F.px;
    m.fi = m.dir = -1;
    m.sp.anchor.set(...(m.px ? F.anc : [0.5, 0.5]));
  }
  /* vorne rechts neben dem Regiment (aus Sicht des Regiments: vorn = −y, rechts = +x) */
  const a = (deg * Math.PI) / 180,
    w = o.w || 4,
    d = o.d || 3,
    lx = w / 2 + HELD.abstand,
    ly = -d / 2 + 0.6;
  gfxGlide(m, o.x + lx * Math.cos(a) - ly * Math.sin(a), o.y + lx * Math.sin(a) + ly * Math.cos(a), a);
  m.t0 = performance.now();
  m.du = Math.max(1, ms || 180);
  /* Maßstab: wie die Männer daneben (Feld je Figureinheit), ohne Pixel-Regiment wie das Fußvolk */
  const wpe = GU.wpe.get(o.k) || PX_WELT;
  m.sk = m.px ? wpe * HELD.gross * F.bez * F.mass : 0;
  m.csz = Math.max(2.4, Math.min(w / Math.max(1, o.f || 1), d / Math.max(1, o.rk || 1)) * 0.74 * 1.6);
  m.side = side;
  m.ac = o.ac || 'h';
  m.cg = !!o.cg;
  m.fl = !!o.fl;
  m.fall = o.chp === 0;
  /* Kampfbilder wie bei den Männern (guFrame): Held steht immer vorn; Fernkampf, wenn seine Figur eine Fernwaffe trägt */
  m.front = true;
  m.ranged = !!(F.fk || (!F.held && GU_RANGED[wpnOf(o.t)]));
  m.w = '';
  m.tn = o.erm && MAT[o.erm] ? MAT[o.erm].t : 0xffffff;
  /* Gegenstand des Helden mit Element: Zauberschein an Saum, Rüstung und Waffe (48-gfx-zauberschein.js) */
  m.held = true;
  m.mg = o.che || '';
  if (m.mg) {
    m.me = EK.includes(m.mg[0]) ? m.mg[0] : 'x';
    m.gc = geHex(EL[m.mg[m.mg.length - 1]].c);
  }
}
function heldSweep(seen) {
  if (!HELD.M.size) return;
  const now = performance.now();
  for (const [k, m] of HELD.M) if (!seen.has(k) && !m.gone) m.gone = now;
}
function heldClear() {
  for (const m of HELD.M.values()) [m.ring, m.sp].forEach(s => s.destroy());
  HELD.M.clear();
}
function heldTick() {
  if (!HELD.M.size) return;
  const now = performance.now(),
    calm = GFX.calm;
  for (const [k, m] of HELD.M) {
    let al = 1;
    if (m.gone) {
      al = Math.max(0, 1 - (now - m.gone) / 300);
      if (al <= 0) {
        heldWeg(k, m);
        continue;
      }
    }
    const p = Math.max(0, Math.min(1, (now - m.t0) / m.du)),
      ox = m.x,
      oy = m.y;
    m.x = m.fx + (m.tx - m.fx) * p;
    m.y = m.fy + (m.ty - m.fy) * p;
    m.r = m.fr + (m.tr - m.fr) * p;
    const step = Math.hypot(m.x - ox, m.y - oy),
      moving = step > 0.004;
    if (!calm) m.ph += step * 3.2;
    const fi = m.fall ? 6 : calm ? 0 : guFrame(m, moving, now),
      sp = m.sp;
    if (m.px) {
      const dir = pxRichtung(m.r);
      if (fi !== m.fi || dir !== m.dir) {
        m.fi = fi;
        m.dir = dir;
        sp.texture = m.F[dir][fi];
      }
      sp.rotation = 0;
      sp.scale.set(m.sk);
    } else {
      if (fi !== m.fi) {
        m.fi = fi;
        sp.texture = m.F[fi];
      }
      sp.rotation = m.r;
      sp.width = sp.height = m.csz;
    }
    sp.x = m.x;
    sp.y = m.y;
    const z = Math.round(sp.y * 8);
    if (sp.zIndex !== z) sp.zIndex = z;
    sp.alpha = al * (m.fall ? 0.55 : 1);
    sp.tint = m.fl ? 0xd8c8c8 : m.tn;
    /* Goldring am Boden unter den Füßen (flach, wie von schräg oben gesehen) */
    const rr = m.px ? 0.75 * HELD.gross : m.csz * 0.36;
    m.ring.clear();
    if (!m.fall)
      m.ring
        .ellipse(m.x, m.y, rr, rr * 0.6)
        .stroke({ width: Math.max(0.15, rr * 0.16), color: 0xf2c64c, alpha: 0.85 * al });
  }
}
function heldWeg(k, m) {
  [m.ring, m.sp].forEach(s => s.destroy());
  HELD.M.delete(k);
}
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (GFX.heldFail) return;
    try {
      heldTick();
    } catch (e) {
      GFX.heldFail = true;
      heldClear();
      console.warn('Helden-Figur aus', e);
    }
  })
);
