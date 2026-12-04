/* Autobattler · Ausrüstung auf dem Schlachtfeld (0.15): Bannertuch am Feldzeichen, der Held vorn im Regiment,
   Schein der verzauberten Waffen an der Front, Aura-Ring des Talismans, Glanz der Rüstung (Blitzer auf den Figuren;
   die Färbung der Figuren selbst macht 48-gfx-units.js nach MAT).
   Angebunden aus drawLayer() (41-board.js): geDeco(o, el, deg, ms, seen) je Regiment, geSweep(seen) danach.
   Das Bannertuch ist DOM (immer), der Rest läuft auf der Grafik-Engine (ohne sie nur das Abzeichen am Feldzeichen). */
const GE = { M: new Map(), gl: [] };
const GE_GL = 80; /* höchstens so viele Blitzer gleichzeitig */
const geHex = c => parseInt(String(c || '#ffffff').slice(1, 7), 16) || 0xffffff;

function geDeco(o, el, deg, ms, seen) {
  /* Bannertuch in der Farbe des Banners unter der Regimentsfahne */
  const tin = el && el.querySelector('.tin');
  if (tin) {
    /* Banner aus der Ausrüstung (ebc) oder Element-Banner (bn): das Tuch selbst leuchtet in seiner Farbe */
    const bc = o.ebc || (o.bn && EL[o.bn[0]] ? EL[o.bn[0]].c : '');
    let f = tin.querySelector('.ebf');
    if (bc && !f) {
      f = document.createElement('span');
      f.className = 'ebf';
      tin.appendChild(f);
    }
    if (f) {
      f.hidden = !bc;
      if (bc) f.style.setProperty('--ebc', bc);
    }
    /* Ausrüstung als kleine Zeichen links am Feldzeichen, Umriss leuchtet in der Farbe des Stücks:
       Gegenstand (eigenes Symbol), Waffe (Schwerter), Rüstung (Schild, Farbe des Werkstoffs) */
    const mt = o.erm && MAT[o.erm],
      R = o.rl && RELI[o.rl],
      E = [
        R ? ['ic-' + R.ic, R.c, R.n] : 0,
        o.ewc ? ['b-swords', o.ewc, 'Waffen'] : 0,
        mt ? ['b-shield', mt.g || '#' + mt.t.toString(16).padStart(6, '0'), 'Rüstungen: ' + mt.n] : 0
      ].filter(Boolean),
      sig = E.map(x => x[0] + x[1]).join('|');
    let q = tin.querySelector('.eqi');
    if (E.length && !q) {
      q = document.createElement('span');
      q.className = 'eqi';
      tin.appendChild(q);
    }
    if (q && q.dataset.sig !== sig) {
      q.dataset.sig = sig;
      q.hidden = !E.length;
      q.innerHTML = E.map(([id, c, n]) => `<svg style="--qc:${c}" aria-label="${n}"><use href="#${id}"/></svg>`).join('');
    }
  }
  if (typeof GFX === 'undefined' || !GFX.ok || GFX.gearFail || !GFX.L || !GFX.L.units) return;
  if (!(o.chp >= 0) && !o.ewc && !o.tac && !(o.erm && MAT[o.erm] && MAT[o.erm].r)) return;
  try {
    geModel(o, deg, ms, seen);
  } catch (e) {
    GFX.gearFail = true;
    geClear();
    console.warn('Ausrüstungs-Grafik aus', e);
  }
}
function geModel(o, deg, ms, seen) {
  const k = 'ge' + o.k,
    L = GFX.L.units;
  let m = GE.M.get(k);
  if (!m) {
    m = { k, fresh: true, ph: Math.random() * 6 };
    m.aura = new PIXI.Graphics();
    m.ring = new PIXI.Graphics();
    m.glow = new PIXI.Graphics();
    m.glow.blendMode = 'add';
    m.sp = new PIXI.Sprite();
    m.sp.anchor.set(0.5);
    L.addChildAt(m.aura, 0);
    L.addChild(m.ring, m.glow, m.sp);
    GE.M.set(k, m);
  }
  seen.add(k);
  m.gone = 0;
  const a = (deg * Math.PI) / 180,
    side = o.side === 1 ? 1 : 0;
  /* Ziel: Mitte des Regiments, Drehung wie das Regiment; Bewegung weich wie bei den Modellen */
  gfxGlide(m, o.x, o.y, a);
  m.t0 = performance.now();
  m.du = Math.max(1, ms || 180);
  m.w = o.w || 4;
  m.d = o.d || 3;
  m.ac = o.ac || 'h';
  m.chp = o.chp;
  m.ok = o.k;
  m.erm = o.erm || '';
  m.side = side;
  /* Held: Figur seiner Truppe, größer, mit Goldring */
  if (o.chp >= 0) {
    const F = gfFrames(o.t, side),
      n = Math.max(1, o.n || 1),
      f = Math.max(1, Math.min(o.f || 1, n)),
      rk = Math.max(1, o.rk || Math.ceil(n / f)),
      sz = Math.min(m.w / f, m.d / rk) * 0.74;
    m.F = F;
    m.csz = Math.max(2.4, sz * 1.6);
  } else m.F = null;
  /* Waffenschein an der Front */
  if (o.ewc !== m.ewc || m.gw !== m.w) {
    m.ewc = o.ewc;
    m.gw = m.w;
    m.glow.clear();
    if (o.ewc) m.glow.rect(-m.w / 2, -0.7, m.w, 1.4).fill({ color: geHex(o.ewc), alpha: 1 });
  }
  /* Talisman-Aura: Ring im Umkreis von 12 um das Regiment */
  const ar = 12 + Math.max(m.w, m.d) / 2;
  if (o.tac !== m.tac || m.ar !== ar) {
    m.tac = o.tac;
    m.ar = ar;
    m.aura.clear();
    if (o.tac)
      m.aura
        .circle(0, 0, ar)
        .fill({ color: geHex(o.tac), alpha: 0.05 })
        .stroke({ width: 0.35, color: geHex(o.tac), alpha: 0.7 });
  }
}
function geSweep(seen) {
  if (!GE.M.size) return;
  const now = performance.now();
  for (const [k, m] of GE.M) if (!seen.has(k) && !m.gone) m.gone = now;
}
function geClear() {
  for (const m of GE.M.values()) [m.aura, m.ring, m.glow, m.sp].forEach(s => s.destroy());
  GE.M.clear();
  GE.gl.forEach(g => g.g.destroy());
  GE.gl = [];
}
/* Rüstungsglanz: ein kurzer Vierstrahl-Blitzer auf einer zufälligen Figur des Regiments */
function geGlint(m, now) {
  if (GE.gl.length >= GE_GL) return;
  const n = GU.rn.get(m.ok) || 0,
    st = GW_ST.get(m.ok),
    f = n && GU.M.get(guKey({ k: m.ok }, st && st.ids, Math.floor(Math.random() * n)));
  if (!f || f.gone) return;
  const g = new PIXI.Graphics(),
    r = Math.max(0.7, f.sz * 0.85),
    c = geHex(MAT[m.erm].g);
  g.poly([0, -r, r * 0.18, -r * 0.18, r, 0, r * 0.18, r * 0.18, 0, r, -r * 0.18, r * 0.18, -r, 0, -r * 0.18, -r * 0.18]).fill({ color: c, alpha: 1 });
  g.circle(0, 0, r * 0.22).fill({ color: 0xffffff, alpha: 1 });
  g.blendMode = 'add';
  g.x = f.x + (Math.random() - 0.5) * f.sz * 0.4;
  g.y = f.y + (Math.random() - 0.5) * f.sz * 0.4;
  g.rotation = Math.random() * 0.6;
  GFX.L.units.addChild(g);
  GE.gl.push({ g, t: now });
}
function geGlintTick(now) {
  for (let i = GE.gl.length - 1; i >= 0; i--) {
    const q = GE.gl[i],
      p = (now - q.t) / 450;
    if (p >= 1) {
      q.g.destroy();
      GE.gl.splice(i, 1);
      continue;
    }
    const s = Math.sin(p * Math.PI);
    q.g.scale.set(0.3 + 0.9 * s);
    q.g.alpha = s;
  }
}
function geTick() {
  const now = performance.now(),
    calm = GFX.calm;
  if (GE.gl.length) geGlintTick(now);
  if (!GE.M.size) return;
  for (const [k, m] of GE.M) {
    let al = 1;
    if (m.gone) {
      al = Math.max(0, 1 - (now - m.gone) / 300);
      if (al <= 0) {
        [m.aura, m.ring, m.glow, m.sp].forEach(s => s.destroy());
        GE.M.delete(k);
        continue;
      }
    }
    /* Rüstungsglanz: im Schnitt MAT.r Blitzer je Sekunde, mehr bei Bewegung und im Kampf */
    const mt = m.erm && MAT[m.erm];
    if (mt && mt.r && !calm && !m.gone) {
      const dt = Math.min(100, now - (m.lt || now));
      if (Math.random() < (dt / 1000) * mt.r * (m.ac === 'h' ? 1 : 1.6)) geGlint(m, now);
    }
    m.lt = now;
    const p = Math.max(0, Math.min(1, (now - m.t0) / m.du));
    m.x = m.fx + (m.tx - m.fx) * p;
    m.y = m.fy + (m.ty - m.fy) * p;
    m.r = m.fr + (m.tr - m.fr) * p;
    const ca = Math.cos(m.r),
      sa = Math.sin(m.r),
      at = (lx, ly) => [m.x + lx * ca - ly * sa, m.y + lx * sa + ly * ca],
      pulse = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 420 + m.ph);
    /* Aura */
    m.aura.x = m.x;
    m.aura.y = m.y;
    m.aura.alpha = al * (0.55 + 0.35 * pulse);
    /* liegt der Schein auf den Figuren (48-gfx-glow), entfallen Ring und Balken */
    const fig = typeof glwOn === 'function' && glwOn();
    m.aura.visible = !!m.tac && !fig;
    /* Waffenschein an der Front */
    const [gx, gy] = at(0, -m.d / 2);
    m.glow.x = gx;
    m.glow.y = gy;
    m.glow.rotation = m.r;
    m.glow.alpha = al * (0.18 + 0.22 * pulse);
    m.glow.visible = !!m.ewc && !fig;
    /* Held vor der Mitte der ersten Reihe */
    if (m.F) {
      const [hx, hy] = at(0, -m.d / 2 + m.csz * 0.25),
        fall = m.chp === 0,
        t = now / 300 + m.ph,
        fi = fall ? 6 : m.ac === 'm' ? 3 + (Math.floor(t) % 2) : m.ac === 'w' || m.ac === 'f' ? 1 + (Math.floor(t * 1.5) % 2) : m.ac === 's' ? 5 : 0;
      m.sp.texture = m.F[calm && !fall ? 0 : fi];
      m.sp.x = hx;
      m.sp.y = hy;
      m.sp.rotation = m.r;
      m.sp.width = m.sp.height = m.csz;
      m.sp.alpha = al * (fall ? 0.55 : 1);
      m.sp.visible = true;
      m.ring.clear();
      if (!fall)
        m.ring
          .circle(hx, hy, m.csz * 0.36)
          .stroke({ width: Math.max(0.2, m.csz * 0.07), color: 0xf2c64c, alpha: 0.9 * al });
    } else {
      m.sp.visible = false;
      m.ring.clear();
    }
  }
}
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (GFX.gearFail) return;
    try {
      geTick();
    } catch (e) {
      GFX.gearFail = true;
      geClear();
      console.warn('Ausrüstungs-Grafik aus', e);
    }
  })
);
