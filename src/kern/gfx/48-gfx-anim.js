/* Autobattler · Bewegungen der Figuren (Florens, 5.12., 19:48: „ich hätte gerne animationen für große monster. auch für
   einheiten, wenn möglich.“)
   Legt sich nach guTick (48-gfx-units.js) über jede Figur auf der Bühne und verändert nur Lage, Drehung und Maßstab
   des Bildes – die Bilder selbst (0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen, 6 gefallen) bleiben.
   Was sich bewegt, nach Art der Figur (ANIM_ART):
     Atmen       im Stehen hebt und senkt sich der Leib (Maßstab, je Figur versetzt)
     Gang        beim Gehen wiegt der Körper, Riesen stampfen (Wippen im Schritt, bei jedem Tritt Staub)
     Ausholen    vor dem Schlag richtet sich die Figur auf (größer), beim Schlag streckt sie sich nach vorn
     Wucht       Riesen und Ungeheuer: beim Schlag Staub und ein kurzes Stauchen
     Treffer     verliert das Regiment Leben, zucken seine Figuren kurz und leuchten rot auf
     Flug        Flieger schweben auf und ab
     Fallen      große Figuren kippen beim Tod langsam um statt sofort zu liegen
   Bei „ruhiger Darstellung“ (GFX.calm) bleibt alles still. Läuft nach guTick und vor Schein und Waffenglanz
   (Reihenfolge in module.json), die Lage und Drehung vom Bild übernehmen. Neue Art: Eintrag in ANIM_ART und in animArt. */
const ANIM = { on: true, hitT: 260 };
/* je Art: br Atmen (Anteil), bf Atemtempo, sw Wiegen beim Gehen (rad), bob Wippen im Schritt, up Aufrichten beim
   Ausholen, st Strecken beim Schlag, sq Stauchen beim Aufprall, dust Staub beim Schlag/Tritt, fl Schweben (× Größe) */
const ANIM_ART = {
  man: { br: 0.012, bf: 1.6, sw: 0.035, bob: 0.025, up: 0.04, st: 0.05, sq: 0, dust: 0, fl: 0 },
  beast: { br: 0.02, bf: 1.2, sw: 0.05, bob: 0.035, up: 0.05, st: 0.1, sq: 0.04, dust: 0, fl: 0 },
  giant: { br: 0.035, bf: 0.8, sw: 0.09, bob: 0.05, up: 0.09, st: 0.08, sq: 0.08, dust: 1, fl: 0 },
  fly: { br: 0.02, bf: 2.2, sw: 0.04, bob: 0, up: 0.05, st: 0.08, sq: 0, dust: 0, fl: 0.08 },
  siege: { br: 0, bf: 0, sw: 0, bob: 0, up: 0, st: 0.03, sq: 0.03, dust: 0, fl: 0 }
};
/* Art der Figur aus Klasse und Körper; gemerkt an der Figur */
function animArt(m) {
  if (m.art && m.artT === m.t) return m.art;
  const u = U[m.t] || {},
    c = u.cls;
  m.artT = m.t;
  return (m.art =
    c === 'siege' ? 'siege' : c === 'fly' || u.fly ? 'fly' : c === 'giant' || bodyOf(m.t) === 'giant' || m.solo ? 'giant' : m.big ? 'beast' : 'man');
}
function animTick() {
  if (!ANIM.on || GFX.calm || typeof GU === 'undefined') return;
  const now = performance.now(),
    ts = now / 1000;
  for (const m of GU.M.values()) {
    const sp = m.sp;
    if (!sp || sp.destroyed || m.gone) continue;
    const A = ANIM_ART[animArt(m)];
    if (m.aph == null) m.aph = zufallBild() * 6.28;
    /* Treffer: der Lebensanteil des Regiments sank seit dem letzten Bild */
    if (m.hpL != null && m.hpf < m.hpL - 0.001) m.hit = now;
    m.hpL = m.hpf;
    const fi = m.fi,
      walk = fi === 1 || fi === 2,
      base = sp.scale.x;
    let sx = 1,
      sy = 1,
      rot = 0,
      fwd = 0,
      lift = 0;
    /* Atmen im Stehen, Wiegen und Wippen im Gehen */
    if (!walk) sy += A.br * Math.sin(ts * A.bf * 2 + m.aph);
    else {
      rot += A.sw * Math.sin(m.ph);
      const b = Math.abs(Math.sin(m.ph));
      sx += A.bob * b;
      sy += A.bob * b;
      /* Riesen: bei jedem Tritt Staub */
      if (A.dust && typeof gfxStepDust === 'function') {
        const tr = Math.sin(m.ph) > 0;
        if (tr !== m.trit) {
          m.trit = tr;
          gfxStepDust(m.x, m.y, m.sz * 0.6);
        }
      }
    }
    /* Ausholen und Schlagen */
    if (fi === 3) {
      sx += A.up;
      sy += A.up;
    } else if (fi === 4) {
      sy += A.st;
      sx -= A.sq;
      fwd += m.sz * A.st * 0.6;
      if (A.dust && m.whd !== 4 && typeof gfxStepDust === 'function') gfxStepDust(m.x + Math.sin(sp.rotation) * m.sz * 0.4, m.y - Math.cos(sp.rotation) * m.sz * 0.4, m.sz);
    }
    m.whd = fi;
    /* Flieger schweben */
    if (A.fl) lift = m.sz * A.fl * Math.sin(ts * 2.4 + m.aph);
    /* Treffer: kurzes Zucken und rotes Aufleuchten */
    const hd = m.hit ? now - m.hit : 1e9;
    if (hd < ANIM.hitT) {
      const k = 1 - hd / ANIM.hitT;
      rot += Math.sin(hd / 22) * 0.12 * k;
      sp.tint = animRed(sp.tint, k);
    }
    /* Pixel-Sprites (48-gfx-pixel.js): nicht drehen und nicht stauchen – Pixel blieben sonst nicht scharf; Richtung aus m.r */
    const r = m.px ? m.r : sp.rotation;
    if (!m.px) {
      sp.rotation = r + rot;
      sp.scale.set(base * sx, base * sy);
    }
    sp.x += Math.sin(r) * fwd;
    sp.y += -Math.cos(r) * fwd - lift;
  }
  /* große Gefallene kippen um: in 0,5 s vom Stand zur Lage, dabei etwas kleiner */
  for (const d of GU.dead) {
    if (!d.m || d.done) continue;
    const A = animArt(d.m);
    if (A === 'man' || d.m.px) {
      d.done = true;
      continue;
    }
    if (d.r1 == null) {
      d.r1 = d.sp.rotation;
      d.r0 = d.m.r;
      d.s1 = d.sp.scale.x;
    }
    const p = Math.min(1, (now - d.t) / 500),
      e = p * p;
    d.sp.rotation = d.r0 + (d.r1 - d.r0) * e;
    d.sp.scale.set(d.s1 * (1.08 - 0.08 * e));
    if (p >= 1) {
      d.done = true;
      if (A !== 'fly' && typeof gfxStepDust === 'function') gfxStepDust(d.sp.x, d.sp.y, d.m.sz);
    }
  }
}
/* Beschwörungen (48-gfx-monsters, gmTick atmet und wiegt schon): im Nahkampf Ausfall nach vorn mit Strecken und
   Aufprall-Staub, bei Verlust von Leben Zucken und Rot. Läuft nach gmTick (niedrige Rangfolge im Ticker). */
function animMonTick() {
  if (!ANIM.on || GFX.calm || typeof GM === 'undefined' || !GM.M.size) return;
  const now = performance.now(),
    ts = now / 1000;
  for (const m of GM.M.values()) {
    const sp = m.sp;
    if (!sp || sp.destroyed || m.gone) continue;
    if (m.aph == null) m.aph = zufallBild() * 6.28;
    if (m.hpL != null && m.hp < m.hpL - 0.001) m.hit = now;
    m.hpL = m.hp;
    if (m.ac === 'm') {
      /* Schlag alle ~1,4 s: 0–0,5 ausholen (zurück, größer), 0,5–0,7 zustoßen, danach zurück */
      const p = (ts / 1.4 + m.aph) % 1,
        back = p < 0.5 ? p / 0.5 : 0,
        hitp = p >= 0.5 && p < 0.7 ? Math.sin(((p - 0.5) / 0.2) * Math.PI) : 0,
        d = m.sz * (0.14 * hitp - 0.05 * back),
        a = m.r;
      sp.x += Math.cos(a) * d;
      sp.y += Math.sin(a) * d;
      sp.scale.set(sp.scale.x * (1 + 0.05 * back - 0.03 * hitp), sp.scale.y * (1 + 0.05 * back + 0.08 * hitp));
      const ph = p >= 0.6;
      if (ph && !m.whd && typeof gfxStepDust === 'function') gfxStepDust(m.x + Math.cos(a) * m.sz * 0.35, m.y + Math.sin(a) * m.sz * 0.35, m.sz * 0.5);
      m.whd = ph && p < 0.7;
    }
    const hd = m.hit ? now - m.hit : 1e9;
    if (hd < ANIM.hitT) {
      const k = 1 - hd / ANIM.hitT;
      sp.rotation += Math.sin(hd / 22) * 0.1 * k;
      sp.tint = animRed(sp.tint, k);
    }
  }
}
/* Farbe zum Rot hin mischen (k = 0 … 1) */
function animRed(c, k) {
  const r = (c >> 16) & 255,
    g = (c >> 8) & 255,
    b = c & 255,
    f = 0.55 * k;
  return (Math.round(r + (255 - r) * f) << 16) | (Math.round(g * (1 - f)) << 8) | Math.round(b * (1 - f));
}
const animSafe = f => () => {
  try {
    f();
  } catch (e) {
    ANIM.on = false;
    console.warn('Bewegungen aus', e);
  }
};
hookOn('gfxReady', () => {
  GFX.app.ticker.add(animSafe(animTick));
  /* nach allen übrigen Tickern, also auch nach gmTick */
  GFX.app.ticker.add(animSafe(animMonTick), null, -25);
});
