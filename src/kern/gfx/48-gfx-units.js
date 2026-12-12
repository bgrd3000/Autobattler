/* Autobattler · Einzelmodelle auf der Grafik-Engine (PixiJS).
   Ersetzt die DOM-Modelle aus swarmModels(): gleiche Plätze im Block (fmSlot), gemalte Figuren aus 48-gfx-figures
   (je Volk, Körper, Waffe, Seite; Schatten eingemalt). Ein Sprite je Modell, Bildwechsel statt Zusatzteilen.
   Bewegung: weiches Gleiten zwischen den Kampfbildern, Schrittbilder beim Laufen.
   Kampf (Zustand ac aus dem Kampfbild): Nahkampf – vordere Glieder holen aus und schlagen/stoßen mit kleinem Ausfall;
   Schießen – Schützen spannen bzw. legen an; Flucht – Blick in Laufrichtung; Sturmangriff – Stangenwaffen gesenkt.
   Gefallene bleiben als liegende Figur am Boden (Ebene decals, verblasst langsam, Obergrenze).
   Menge: bis GU_REG Modelle je Regiment; übersteigt die Schlacht das Gesamtbudget (Handy kleiner), stellt jedes Modell
   mehrere Männer dar – das Verhältnis gilt für die ganze Schlacht.
   Schalter für Vergleiche: gfxUnitsToggle() in der Konsole (neu ⇄ alt), gemerkt im Browser. */
const GU = { M: new Map(), rn: new Map(), wpe: new Map(), regs: new Set(), dead: [], ratio: 1, fr: null },
  GU_REG = 400,
  GU_DEAD = 500;

/* Schalter: neue Einheiten an/aus (Standard an) */
GFX.useUnits = (() => {
  try {
    return localStorage.getItem('gfxUnits') !== '0';
  } catch (e) {
    return true;
  }
})();
const gfxUnitsOn = () => GFX.ok && GFX.useUnits && !GFX.unitFail;
const GU_RANGED = { bow: 1, gun: 1, xbow: 1, jav: 1, sling: 1, staff: 1 };

/* Gesamtbudget an Modellen: einmal je Schlacht aus dem ersten Kampfbild */
function guRatio() {
  if (typeof S === 'undefined' || !S.frames || !S.frames[0]) {
    GU.fr = null;
    return (GU.ratio = 1);
  }
  if (GU.fr === S.frames) return GU.ratio;
  GU.fr = S.frames;
  const cap = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 2600 : 6000,
    tot = S.frames[0].us.reduce((s, o) => s + (o.sg ? 0 : Math.min(GU_REG, o.n || 0)), 0);
  return (GU.ratio = tot > cap ? cap / tot : 1);
}

function guLayers() {
  if (!GFX.L.models) {
    GFX.L.models = GFX.L.units.addChild(new PIXI.Container());
    /* Pixel-Sprites (48-gfx-pixel.js) sind schräg von oben gesehen: weiter unten Stehende verdecken die hinteren */
    GFX.L.models.sortableChildren = true;
  }
  if (!GFX.L.decals) GFX.L.decals = GFX.L.units.addChildAt(new PIXI.Container(), 0);
}
function guNew(key) {
  guLayers();
  const sp = new PIXI.Sprite(PIXI.Texture.EMPTY);
  sp.anchor.set(0.5);
  GFX.L.models.addChild(sp);
  const m = {
    sp,
    F: null,
    fi: -1,
    jx: (zufallBild() - 0.5) * 0.3,
    jy: (zufallBild() - 0.5) * 0.3,
    df: 0.92 + zufallBild() * 0.16,
    ph: zufallBild() * 6.3,
    /* eigener Takt im Kampf: Schlag- bzw. Schussrhythmus leicht verschieden */
    cp: zufallBild(),
    cr: 0.8 + zufallBild() * 0.5,
    fx: 0, fy: 0, fr: 0, tx: 0, ty: 0, tr: 0, t0: 0, dl: 0, du: 1,
    x: 0, y: 0, r: 0, hd: null,
    gone: 0,
    fresh: true
  };
  GU.M.set(key, m);
  return m;
}
/* Ersatz für swarmModels(): gleiche Geometrie, gezeichnet auf der Bühne */
function gfxModels(o, deg, ms, seen) {
  if (MD.size) gfxDomClear();
  /* Pixel-Sprites, wenn das Volk einen Atlas hat und er geladen ist (48-gfx-pixel.js); sonst die gemalte Figur */
  let F = pxFrames(o.t, o.side === 1 ? 1 : 0);
  /* Bildseite lädt noch: Figuren kurz weglassen statt die gemalten aufblitzen zu lassen (pxWartet); stehende behalten */
  if (!F && pxWartet(o.t)) {
    for (const k of GU.M.keys()) if (k.startsWith(o.k + '|')) seen.add(k);
    return;
  }
  try {
    if (!F) F = gfFrames(o.t, o.side === 1 ? 1 : 0);
  } catch (e) {
    /* Figur nicht malbar: zurück zu den DOM-Modellen */
    console.warn('Figur fehlgeschlagen, alte Einheiten bleiben', e);
    GFX.unitFail = true;
    gfxUnitsClear();
    return swarmModels(o, deg, ms, seen);
  }
  const n0 = Math.max(1, o.n || 1),
    n = Math.max(1, Math.min(GU_REG, Math.round(n0 * guRatio()))),
    { f, rk, cw, chh } = fmGrid(o, n),
    a = (deg * Math.PI) / 180,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cls = U[o.t].cls,
    big = bigCls(cls),
    sx = (GFX.app.screen.width || 1) / GW,
    /* im Keil stehen Reiter versetzt dicht hintereinander: Größe nach der Breite, damit sie nicht schrumpfen */
    /* Einzelmodell als Pixel-Figur: fester Maßstab statt der Markengröße (pxSoloSz, 48-gfx-pixel.js) */
    sz = o.solo && F.px ? pxSoloSz(F) * (o.gross || 1) : Math.max(1.6 / sx, ((o.fm === 'wedge' ? cw : Math.min(cw, chh)) / skSp(o.t, o.fm)) * (big ? 0.8 : 0.74)),
    w = wpnOf(o.t),
    side = o.side === 1 ? 1 : 0,
    loose = o.fm === 'skirm' || o.fm === 'horde',
    now = performance.now();
  /* Wende: Figuren drehen auf der Stelle statt durch den Block zu laufen (48-gfx-wende.js) */
  const GP = guPerm(o, n, a, j => {
    const [cx, cy] = guSlot(o.fm, j, n, f, rk),
      lx = cx * cw - o.w / 2,
      ly = cy * chh - o.d / 2;
    return [lx * ca - ly * sa, lx * sa + ly * ca];
  });
  /* Mannstärke je Regiment merken: wer über dieser Zahl verschwindet, ist gefallen (nicht bloß außer Sicht) */
  GU.rn.set(o.k, n);
  GU.regs.add(o.k);
  /* Maßstab der Pixel-Figuren (Feld je Figureinheit): der Held daneben steht im selben Maßstab (48-gfx-held.js) */
  if (F.px) GU.wpe.set(o.k, sz / F.bez);
  for (let i = 0; i < n; i++) {
    const key = guKey(o, GP.ids, i);
    let m = GU.M.get(key);
    if (!m) m = guNew(key);
    seen.add(key);
    /* vorderste Figur des Regiments mit dem Anführer eines neutralen Heeres (42-neutral-bild.js) */
    const FF = i === 0 && o.nld && !F.px ? gfFrames(o.t, side, 'L') : F;
    if (m.F !== FF) {
      m.F = FF;
      m.fi = -1;
      m.px = !!FF.px;
      m.sp.anchor.set(...(m.px ? FF.anc : [0.5, 0.5]));
      if (!m.px) m.sp.zIndex = 0;
    }
    const [cx, cy] = guSlot(o.fm, GP.P ? GP.P[i] : i, n, f, rk),
      pk = o.fm === 'horde' && pulkVon(o.t),
      jit = o.fm === 'skirm' ? (big ? 1.2 : 2.2) : pk ? PULK.jit : o.fm === 'horde' ? 1.4 : 1,
      /* Pulk (11-units.js): jede zweite Reihe um eine halbe Zelle versetzt – keine geraden Glieder */
      lx = (cx + m.jx * jit + (pk && Math.floor(cy) % 2 ? 0.5 : 0)) * cw - o.w / 2,
      ly = (cy + m.jy * jit) * chh - o.d / 2,
      gx = o.x + lx * ca - ly * sa,
      gy = o.y + lx * sa + ly * ca,
      dl = Math.round(Math.min(ms * 0.25, (cy / Math.max(1, rk)) * ms * 0.25));
    m.gone = 0;
    m.sz = sz;
    m.big = big;
    /* für die Bewegungen (48-gfx-anim.js): Einheit, Einzelmodell, Lebensanteil des Regiments */
    m.t = o.t;
    m.solo = n0 <= 2;
    m.hpf = o.max ? Math.max(0, Math.min(1, o.hp / o.max)) : 1;
    m.ghost = !!o.ghost;
    /* Spuren (38-gfx-tracks): nur ein Teil der Modelle, Feuerwesen hinterlassen Brandspuren */
    if (m.tk === undefined) m.tk = zufallBild() < TRK.per / n ? trkKind(o.t, o.ghost) : null;
    m.tf = /f/.test(U[o.t].el || '');
    m.side = side;
    m.w = w;
    m.ac = o.ac || 'h';
    m.cg = !!o.cg;
    m.fl = !!o.fl;
    /* Verzauberung: Schein je Figur (48-gfx-glow); Art und Farbe wie beim früheren Rahmen am Block */
    m.mg = o.en || '';
    m.ewc = o.ewc ? geHex(o.ewc) : 0; /* verzauberte Waffen: Schein an der Waffe jeder Figur */
    if (m.mg) {
      m.me = EK.includes(m.mg[0]) ? m.mg[0] : 'x';
      m.gc = geHex(EL[m.mg[m.mg.length - 1]].c);
    }
    /* verzauberte Rüstung: Element und Farbe für den Zauberschein (48-gfx-zauberschein.js) */
    m.re = o.ere ? (EK.includes(o.ere) ? o.ere : 'x') : '';
    m.rc = o.ere && EL[o.ere] ? geHex(EL[o.ere].c) : 0;
    /* Rüstung färbt die Figuren (17-gear.js MAT) */
    m.tn = o.erm && MAT[o.erm] ? MAT[o.erm].t : 0xffffff;
    /* vorne steht, wer im ersten oder zweiten Glied ist; lockere Ordnungen kämpfen alle */
    m.front = loose || cy < 2 || big;
    m.ranged = !!GU_RANGED[w] || cls === 'siege';
    m.fly = cls === 'fly' || !!U[o.t].fly;
    /* Gedränge (48-gfx-gedraenge.js): Figuren weichen eingebrochener Reiterei, Fußvolk steht zwischeneinander */
    const gd = GD.n > 0 && gdSchieb(o, gx, gy);
    if (gfxGlide(m, gd ? GD.x : gx, gd ? GD.y : gy, a)) m.du = 1;
    else {
      m.t0 = now;
      m.dl = dl;
      m.du = Math.max(1, ms * m.df - dl);
      if (GP.turn) m.du = Math.max(m.du, GWX.du);
      /* Umformen: jede Figur läuft in ihrem Tempo zur neuen Stelle (48-gfx-wende.js) */
      m.du = guWalkDu(m, o, m.du, ms, GP.walk, GP.mv);
    }
  }
}
/* Ersatz für swarmSweep(): nicht mehr gesehene Modelle verschwinden; Gefallene bleiben liegen */
function gfxSweep(seen) {
  const now = performance.now();
  for (const [k, m] of GU.M)
    if (!seen.has(k) && !m.gone) {
      m.gone = now;
      const j = k.lastIndexOf('|'),
        rk = k.slice(0, j);
      /* gefallen: das Regiment ist in diesem Bild zu sehen, die Figur aber nicht mehr dabei (seit 48-gfx-wende.js fallen
         die Figuren der hintersten Plätze; ihre Nummern müssen nicht die höchsten sein) */
      if (GU.regs.has(rk) && (GWX.on || +k.slice(j + 1) >= GU.rn.get(rk))) {
        guCorpse(m);
        m.gone = now - 1e4; /* sofort weg, die Leiche liegt schon */
        gfxFallen(m.x, m.y, m.sz, m.side, true);
      }
    }
  GU.regs.clear();
}
/* Liegende Figur am Boden; nur in der Schlacht */
function guCorpse(m) {
  if (typeof S === 'undefined' || S.phase !== 'battle' || !m.F) return;
  guLayers();
  if (GU.dead.length >= GU_DEAD) GU.dead.shift().sp.destroy();
  const sp = new PIXI.Sprite(m.px ? m.F[pxRichtung(m.r)][6] : m.F[6]);
  sp.anchor.set(...(m.px ? m.F.anc : [0.5, 0.5]));
  sp.x = m.x;
  sp.y = m.y;
  /* Pixel-Sprites liegen schon fertig gedreht im Blatt (je Richtung etwas anders) */
  sp.rotation = m.px ? 0 : m.r + (zufallBild() - 0.5) * 1.2;
  sp.scale.set(m.px ? m.sz * m.F.mass : (m.sz * GF_SPAN) / GF_PX);
  sp.alpha = 0.95;
  GFX.L.decals.addChild(sp);
  GU.dead.push({ sp, t: performance.now(), m });
}
function guClearDead() {
  GU.dead.forEach(d => d.sp.destroy());
  GU.dead = [];
}
/* DOM-Modelle entfernen (beim Umschalten auf die Bühne) */
function gfxDomClear() {
  for (const el of MD.values()) el.remove();
  MD.clear();
}
/* Bühnen-Modelle entfernen (beim Umschalten zurück) */
function gfxUnitsClear() {
  for (const m of GU.M.values()) m.sp.destroy();
  GU.M.clear();
  guClearDead();
}

/* Bild je Zustand: 0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen; Pixel-Sprites (m.px) dazu
   7 Nachschwung/Nachladen und 8 Deckung/Anlegen (Florens 10.12.: „wenn es geht, kampf animationen“) */
const GU_FLUG = 0.75; /* Flügelschläge je Sekunde (Florens 10.12.: „adler schlagen zu schnell mit den flügeln“) */
function guFrame(m, moving, now) {
  const tsec = now / 1000;
  /* Flieger: Flügelschlag nach der Zeit statt nach dem Weg (sonst flattern schnelle Flieger hektisch), dazwischen Gleiten */
  if (m.fly && !(m.ac === 'm' && m.front)) {
    const p = (tsec * GU_FLUG + m.cp) % 1;
    return p < 0.3 ? 1 : p < 0.55 ? 2 : 0;
  }
  /* Nahkampf vorn: Gedränge schiebt die Figuren ständig ein wenig – das soll nicht als Gehen erscheinen (Florens 11.12.:
     „Kampfanimationen sehe ich nicht“); nur der Sturmangriff (cg) läuft weiter mit gesenkter Waffe */
  if (moving && m.ac === 'm' && m.front && !m.cg) moving = false;
  if (m.px) return guFramePx(m, moving, tsec);
  if (moving) {
    if (m.cg && !m.ranged && (m.w === 'spear' || m.w === 'sspear' || m.w === 'pike' || m.w === 'lance')) return 4;
    return Math.sin(m.ph) > 0 ? 1 : 2;
  }
  if (m.ac === 'm' && m.front && !m.ranged) {
    const p = (tsec * m.cr + m.cp) % 1;
    return p < 0.35 ? 0 : p < 0.62 ? 3 : p < 0.82 ? 4 : 0;
  }
  if (m.ac === 'm' && m.front && m.ranged) {
    const p = (tsec * m.cr + m.cp) % 1;
    return p < 0.5 ? 0 : p < 0.75 ? 3 : 4;
  }
  if (m.ac === 's' && m.ranged) {
    const p = (tsec * m.cr * 0.55 + m.cp) % 1;
    return p < 0.4 ? 5 : 0;
  }
  return 0;
}

/* Pixel-Sprites: längere Kampffolgen (Deckung → Ausholen → Schlag → Nachschwung; Anlegen → Schuss → Nachladen) */
function guFramePx(m, moving, tsec) {
  if (moving) {
    if (m.cg && !m.ranged && (m.w === 'spear' || m.w === 'sspear' || m.w === 'pike' || m.w === 'lance')) return 4;
    return Math.sin(m.ph) > 0 ? 1 : 2;
  }
  if (m.ac === 'm' && m.front && !m.ranged) {
    const p = (tsec * m.cr + m.cp) % 1;
    return p < 0.3 ? 8 : p < 0.5 ? 3 : p < 0.64 ? 4 : p < 0.8 ? 7 : 8;
  }
  if (m.ac === 'm' && m.front && m.ranged) {
    const p = (tsec * m.cr + m.cp) % 1;
    return p < 0.5 ? 0 : p < 0.75 ? 3 : 4;
  }
  if (m.ac === 's' && m.ranged) {
    const p = (tsec * m.cr * 0.55 + m.cp) % 1;
    return p < 0.12 ? 5 : p < 0.6 ? 7 : p < 0.9 ? 8 : 0;
  }
  return 0;
}

/* Jedes Bild: Lage zwischen zwei Kampfbildern, Bildwahl, Ausfall im Nahkampf, Ausblenden */
function guTick() {
  const now = performance.now(),
    calm = GFX.calm;
  for (const [k, m] of GU.M) {
    const p = Math.max(0, Math.min(1, (now - m.t0 - m.dl) / m.du)),
      ox = m.x,
      oy = m.y;
    m.x = m.fx + (m.tx - m.fx) * p;
    m.y = m.fy + (m.ty - m.fy) * p;
    m.r = m.fr + (m.tr - m.fr) * p;
    const dx = m.x - ox,
      dy = m.y - oy,
      step = Math.hypot(dx, dy),
      moving = step > 0.004;
    if (!calm) m.ph += step * (m.big ? 1.6 : 3.2);
    /* Reiter und Tiere wirbeln beim Laufen Staub auf */
    if (m.big && step > 0.05) gfxStepDust(m.x, m.y, m.sz);
    if (moving && m.tk) gfxTrack(m, dx, dy, step);
    /* Flucht: Blick in Laufrichtung statt zum Feind */
    let rot = m.r;
    if (m.fl && moving) m.hd = Math.atan2(dy, dx) + Math.PI / 2;
    if (m.fl && m.hd != null) rot = m.hd;
    else m.hd = null;
    const fi = calm || !m.F ? 0 : guFrame(m, moving, now),
      sp = m.sp;
    if (m.F && m.px) {
      /* Pixel-Sprite: Bild nach Blickrichtung statt Drehen */
      const dir = pxRichtung(rot);
      if (fi !== m.fi || dir !== m.dir) {
        m.fi = fi;
        m.dir = dir;
        sp.texture = m.F[dir][fi];
      }
    } else if (m.F && fi !== m.fi) {
      m.fi = fi;
      sp.texture = m.F[fi];
    }
    /* kleiner Ausfall nach vorn beim Zuschlagen */
    const lunge = fi === 4 && !moving ? m.sz * 0.22 : fi === 3 && !moving ? -m.sz * 0.08 : 0;
    sp.x = m.x + Math.sin(rot) * lunge;
    sp.y = m.y - Math.cos(rot) * lunge;
    if (m.px) {
      sp.rotation = 0;
      sp.scale.set(m.sz * m.F.mass);
      const z = Math.round(sp.y * 8);
      if (sp.zIndex !== z) sp.zIndex = z;
    } else {
      sp.rotation = rot;
      sp.scale.set((m.sz * GF_SPAN) / GF_PX);
    }
    let al = m.ghost ? 0.55 : 1;
    if (m.gone) {
      al *= Math.max(0, 1 - (now - m.gone) / 300);
      if (al <= 0) {
        sp.destroy();
        GU.M.delete(k);
        continue;
      }
    }
    sp.alpha = al;
    sp.tint = m.fl ? 0xd8c8c8 : m.tn || 0xffffff;
  }
  /* Gefallene verblassen langsam auf halbe Deckkraft */
  for (const d of GU.dead) {
    const a = Math.max(0.5, 0.95 - (now - d.t) / 8000);
    if (d.sp.alpha !== a) d.sp.alpha = a;
  }
}

/* Schalter (Konsole): neue ⇄ alte Einheiten */
function gfxUnitsToggle() {
  GFX.useUnits = !GFX.useUnits;
  try {
    localStorage.setItem('gfxUnits', GFX.useUnits ? '1' : '0');
  } catch (e) {
    /* ohne Speicher gilt der Schalter nur bis zum Neuladen */
  }
  if (GFX.useUnits) gfxDomClear();
  else gfxUnitsClear();
  render();
}

hookOn('gfxReady', () => {
  GFX.app.ticker.add(guTick);
  /* bereits gezeichnete Einheiten sofort auf die Bühne holen */
  if (gfxUnitsOn()) render();
});
/* neues Gelände (neue Schlacht): Gefallene weg */
hookOn('paint', (cv, R, part) => part || guClearDead());
