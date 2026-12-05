/* Autobattler · Monster auf der Grafik-Engine (PixiJS): Elementarwesen und andere Einzelmodelle als gemalte Figuren.
   Statt der runden Marke zeichnet die Bühne ein Wesen nach seiner Gestalt (U[t].ic: beast, golem, tree, wing,
   serpent, orb, wisp, cloud) in der Farbe seines Elements – mit Schatten, Atmen, Flügelschlag, Leuchten.
   Die DOM-Marke bleibt als kleines Abzeichen (Seite, Lebensbalken, Antippen); nur die Scheibe wird ausgeblendet.
   Angebunden aus drawLayer() (41-board.js): gmonModel(o, el, ms, seen) je Wesen, gmonSweep(seen) danach.
   Die 25 Beschwörungen haben eigene Gestalten mit Bewegungsbildern, Hauch und Teilchen (48-gfx-mon-art.js);
   GM_ART bleibt Ersatz für Wesen ohne eigene Gestalt. */
const GM = { M: new Map(), tex: new Map() };
const GM_PX = 256;
const gmonOn = () => typeof GFX !== 'undefined' && GFX.ok && GFX.useUnits !== false && !GFX.monFail;

/* ---------- Farben ---------- */
function gmRGB(h) {
  const n = parseInt(String(h || '#888').replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/* f < 1 abdunkeln, f > 1 aufhellen (zu Weiß hin) */
function gmShade(h, f, a) {
  const c = gmRGB(h).map(v => Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)));
  return `rgba(${c[0]},${c[1]},${c[2]},${a == null ? 1 : a})`;
}

/* ---------- Gestalten: Draufsicht, Blick nach oben (−y), Mitte 128|128 ---------- */
const GM_ART = {
  /* Vierbeiner: Salamander, Höllenhund, Nachtmahr, Schlammkoloss */
  beast(g, c) {
    const S = gmShade;
    g.lineJoin = 'round';
    /* Beine */
    g.fillStyle = S(c, 0.42);
    for (const [x, y, r] of [
      [-38, -34, -0.5],
      [38, -34, 0.5],
      [-36, 40, 0.4],
      [36, 40, -0.4]
    ]) {
      g.save();
      g.translate(128 + x, 128 + y);
      g.rotate(r);
      g.beginPath();
      g.ellipse(0, 0, 11, 24, 0, 0, 7);
      g.fill();
      g.restore();
    }
    /* Schwanz */
    g.strokeStyle = S(c, 0.5);
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(128, 186);
    g.quadraticCurveTo(150, 220, 128, 244);
    g.stroke();
    /* Rumpf */
    let gr = g.createRadialGradient(118, 110, 8, 128, 132, 70);
    gr.addColorStop(0, S(c, 1.35));
    gr.addColorStop(0.6, S(c, 0.85));
    gr.addColorStop(1, S(c, 0.45));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(128, 132, 40, 64, 0, 0, 7);
    g.fill();
    g.strokeStyle = S(c, 0.3);
    g.lineWidth = 3;
    g.stroke();
    /* Rückenkamm */
    g.fillStyle = S(c, 0.35);
    for (let i = 0; i < 6; i++) {
      const y = 92 + i * 16;
      g.beginPath();
      g.moveTo(128, y - 7);
      g.lineTo(135, y + 4);
      g.lineTo(121, y + 4);
      g.closePath();
      g.fill();
    }
    /* Kopf */
    gr = g.createRadialGradient(122, 52, 4, 128, 60, 34);
    gr.addColorStop(0, S(c, 1.3));
    gr.addColorStop(1, S(c, 0.55));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(128, 60, 26, 32, 0, 0, 7);
    g.fill();
    g.strokeStyle = S(c, 0.3);
    g.stroke();
    /* Hörner / Ohren */
    g.fillStyle = S(c, 0.3);
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + sx * 14, 46);
      g.lineTo(128 + sx * 30, 22);
      g.lineTo(128 + sx * 22, 50);
      g.closePath();
      g.fill();
    }
    /* Augen */
    g.fillStyle = '#fff6c8';
    g.shadowColor = S(c, 1.6);
    g.shadowBlur = 10;
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.ellipse(128 + sx * 11, 50, 4.5, 3, 0, 0, 7);
      g.fill();
    }
    g.shadowBlur = 0;
  },
  /* Golem und Riesen: Steinblöcke mit leuchtenden Adern */
  golem(g, c) {
    const S = gmShade,
      rock = (x, y, w, h, r) => {
        const gr = g.createLinearGradient(x - w, y - h, x + w, y + h);
        gr.addColorStop(0, S(c, 1.15));
        gr.addColorStop(0.5, S(c, 0.6));
        gr.addColorStop(1, S(c, 0.32));
        g.fillStyle = gr;
        g.beginPath();
        g.roundRect(x - w, y - h, w * 2, h * 2, r);
        g.fill();
        g.strokeStyle = S(c, 0.22);
        g.lineWidth = 3;
        g.stroke();
      };
    /* Arme hängen seitlich, Fäuste vorn – Draufsicht von schräg oben */
    rock(64, 132, 16, 34, 12);
    rock(192, 132, 16, 34, 12);
    rock(60, 82, 22, 22, 12);
    rock(196, 82, 22, 22, 12);
    rock(62, 174, 21, 19, 10);
    rock(194, 174, 21, 19, 10);
    /* Rumpf */
    rock(128, 136, 44, 58, 20);
    /* Kopf */
    rock(128, 70, 22, 19, 10);
    /* Adern */
    g.strokeStyle = S(c, 1.7, 0.95);
    g.shadowColor = S(c, 1.5);
    g.shadowBlur = 12;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(104, 104);
    g.lineTo(120, 130);
    g.lineTo(110, 160);
    g.moveTo(152, 110);
    g.lineTo(140, 140);
    g.lineTo(156, 170);
    g.moveTo(120, 130);
    g.lineTo(140, 140);
    g.stroke();
    g.fillStyle = S(c, 1.8);
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(128 + sx * 9, 68, 4, 0, 7);
      g.fill();
    }
    g.shadowBlur = 0;
  },
  /* Waldhüter: Baumkrone mit Ästen */
  tree(g, c) {
    const S = gmShade;
    g.strokeStyle = '#4a3220';
    g.lineCap = 'round';
    for (const [a, l] of [
      [-2.4, 70],
      [-0.7, 70],
      [0.9, 66],
      [2.5, 64],
      [-1.6, 60]
    ]) {
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(128, 128);
      g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l);
      g.stroke();
    }
    const leaf = '#4f8a3a';
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39,
        r = 18 + (i % 5) * 11,
        x = 128 + Math.cos(a) * r,
        y = 128 + Math.sin(a) * r,
        s = 30 - (i % 4) * 3,
        gr = g.createRadialGradient(x - 6, y - 8, 2, x, y, s);
      gr.addColorStop(0, '#a6d878');
      gr.addColorStop(0.6, leaf);
      gr.addColorStop(1, '#244a1c');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, s, 0, 7);
      g.fill();
    }
    /* Elementfarbe als Blüten / Leuchtpunkte */
    g.fillStyle = S(c, 1.5);
    g.shadowColor = S(c, 1.3);
    g.shadowBlur = 8;
    for (let i = 0; i < 9; i++) {
      const a = i * 1.9 + 0.4,
        r = 20 + (i % 4) * 16;
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4, 0, 7);
      g.fill();
    }
    g.shadowBlur = 0;
  },
  /* Flieger: Phönix, Sturmvogel, Schattendrache – Flügel werden beim Zeichnen gespreizt (Flügelschlag über scale.x) */
  wing(g, c) {
    const S = gmShade;
    for (const sx of [-1, 1]) {
      const gr = g.createLinearGradient(128, 100, 128 + sx * 120, 120);
      gr.addColorStop(0, S(c, 0.8));
      gr.addColorStop(1, S(c, 1.35));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(128 + sx * 10, 96);
      g.quadraticCurveTo(128 + sx * 70, 40, 128 + sx * 124, 70);
      g.quadraticCurveTo(128 + sx * 100, 110, 128 + sx * 112, 138);
      g.quadraticCurveTo(128 + sx * 70, 128, 128 + sx * 14, 150);
      g.closePath();
      g.fill();
      g.strokeStyle = S(c, 0.35);
      g.lineWidth = 3;
      g.stroke();
      /* Federn / Spanten */
      g.strokeStyle = S(c, 0.45, 0.8);
      g.lineWidth = 2;
      for (let k = 1; k <= 4; k++) {
        g.beginPath();
        g.moveTo(128 + sx * 16, 104 + k * 8);
        g.lineTo(128 + sx * (40 + k * 18), 70 + k * 14);
        g.stroke();
      }
    }
    /* Schwanzfächer */
    g.fillStyle = S(c, 0.7);
    g.beginPath();
    g.moveTo(128, 150);
    g.lineTo(104, 222);
    g.lineTo(128, 206);
    g.lineTo(152, 222);
    g.closePath();
    g.fill();
    /* Leib und Kopf */
    const gr = g.createRadialGradient(124, 104, 4, 128, 120, 40);
    gr.addColorStop(0, S(c, 1.5));
    gr.addColorStop(1, S(c, 0.55));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(128, 122, 18, 44, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.ellipse(128, 70, 13, 17, 0, 0, 7);
    g.fill();
    g.fillStyle = '#e8c060';
    g.beginPath();
    g.moveTo(122, 58);
    g.lineTo(128, 40);
    g.lineTo(134, 58);
    g.closePath();
    g.fill();
    g.fillStyle = '#fff6c8';
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(128 + sx * 6, 66, 2.6, 0, 7);
      g.fill();
    }
  },
  /* Seeschlange: S-förmiger Leib mit Schuppen */
  serpent(g, c) {
    const S = gmShade,
      P = t => [128 + Math.sin(t * 5.2) * 50 * (1 - t * 0.3), 48 + t * 176];
    for (let i = 40; i >= 0; i--) {
      const t = i / 40,
        [x, y] = P(t),
        r = 30 - t * 18,
        gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
      gr.addColorStop(0, S(c, 1.35));
      gr.addColorStop(1, S(c, 0.45));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
      if (i % 3 === 0) {
        g.strokeStyle = S(c, 0.3, 0.6);
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(x, y, r * 0.75, 3.6, 5.8);
        g.stroke();
      }
    }
    const [hx, hy] = P(0);
    g.fillStyle = S(c, 0.6);
    g.beginPath();
    g.ellipse(hx, hy + 2, 28, 34, 0, 0, 7);
    g.fill();
    g.fillStyle = '#fff6c8';
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(hx + sx * 12, hy - 8, 4.5, 0, 7);
      g.fill();
    }
  },
  /* Feuerelementar, Sturmgeist, Feuerwirbel: glühender Kern mit Zungen */
  orb(g, c) {
    const S = gmShade;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.save();
      g.translate(128, 128);
      g.rotate(a);
      const gr = g.createLinearGradient(0, -20, 0, -110);
      gr.addColorStop(0, S(c, 1.2, 0.95));
      gr.addColorStop(1, S(c, 0.8, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-22, -20);
      g.quadraticCurveTo(-8, -70, 0, -112 + (i % 2) * 22);
      g.quadraticCurveTo(10, -70, 22, -20);
      g.closePath();
      g.fill();
      g.restore();
    }
    const gr = g.createRadialGradient(128, 128, 2, 128, 128, 54);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.35, S(c, 1.6));
    gr.addColorStop(1, S(c, 0.7, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(128, 128, 54, 0, 7);
    g.fill();
  },
  /* Geister: Nix, Windgeist, Schatten, Moorgeist, Nebelgeist – Tropfenleib mit Schleppe */
  wisp(g, c) {
    const S = gmShade,
      gr = g.createLinearGradient(128, 40, 128, 236);
    gr.addColorStop(0, S(c, 1.5, 0.95));
    gr.addColorStop(0.55, S(c, 1.0, 0.7));
    gr.addColorStop(1, S(c, 0.8, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(128, 36);
    g.bezierCurveTo(190, 40, 196, 128, 160, 160);
    g.quadraticCurveTo(150, 200, 170, 236);
    g.quadraticCurveTo(128, 206, 104, 238);
    g.quadraticCurveTo(108, 196, 96, 160);
    g.bezierCurveTo(60, 128, 66, 40, 128, 36);
    g.fill();
    g.fillStyle = 'rgba(10,8,20,.85)';
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.ellipse(128 + sx * 16, 92, 8, 12, sx * 0.2, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.ellipse(128, 124, 9, 6, 0, 0, 7);
    g.fill();
  },
  /* Sturmwolke, Klagegeist: dunkle Wolke mit Blitzen */
  cloud(g, c) {
    const S = gmShade;
    for (let i = 0; i < 14; i++) {
      const a = i * 2.2,
        r = (i % 3) * 34,
        x = 128 + Math.cos(a) * r,
        y = 128 + Math.sin(a) * r * 0.8,
        s = 56 - (i % 3) * 8,
        gr = g.createRadialGradient(x - 8, y - 10, 2, x, y, s);
      gr.addColorStop(0, '#c8ccd8');
      gr.addColorStop(0.55, '#6a6e80');
      gr.addColorStop(1, 'rgba(40,42,56,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, s, 0, 7);
      g.fill();
    }
    g.strokeStyle = S(c, 1.6);
    g.shadowColor = S(c, 1.4);
    g.shadowBlur = 14;
    g.lineWidth = 4;
    g.lineJoin = 'miter';
    g.beginPath();
    g.moveTo(112, 92);
    g.lineTo(136, 128);
    g.lineTo(116, 134);
    g.lineTo(146, 190);
    g.stroke();
    g.shadowBlur = 0;
  }
};
/* Gestalt eines Einzelmodells (Unbekanntes: Golem) */
const gmArch = t => (GM_ART[U[t].ic] ? U[t].ic : U[t].cls === 'fly' ? 'wing' : 'golem');
/* Elementfarbe: aus dem Element des Modells, sonst aus dem Rezeptschlüssel des Wesens */
function gmColor(o) {
  const k = (o.el || (Object.entries(CREC || {}).find(([, t]) => t === o.t) || ['r'])[0]).replace(/\d/g, ''),
    E = EL[k] || EL[k[0]];
  return (E && E.c) || '#9a8a7a';
}
function gmCanvas(arch, col) {
  const c = document.createElement('canvas');
  c.width = c.height = GM_PX;
  GM_ART[arch](c.getContext('2d'), col);
  /* gleiche dunkle Außenlinie wie bei den Figuren (Geister und Kerne zarter) */
  return gfOutline(c, GM_PX, 1, arch === 'wisp' || arch === 'orb' ? 4 : 7, arch === 'wisp' || arch === 'orb' ? 'rgba(16,10,6,.45)' : 'rgba(16,10,6,.92)');
}
/* Eigene Gestalt eines Wesens (48-gfx-mon-art.js): Bild je Bewegungsbild f, mit Außenlinie */
const gmHas = t => typeof GMD !== 'undefined' && !!GMD[t];
function gmCols(o) {
  const el = (U[o.t] && U[o.t].el) || o.el || 'r';
  return [...el].map(k => (EL[k] && EL[k].c) || '#9a8a7a');
}
function gmTexC(t, cols, f) {
  const k = 'c' + t + f + cols.join('');
  if (!GM.tex.has(k)) {
    const c = document.createElement('canvas'),
      D = GMD[t],
      soft = D.mo === 'float';
    c.width = c.height = GM_PX;
    GMA[D.art](c.getContext('2d'), cols, f);
    GM.tex.set(k, PIXI.Texture.from(gfOutline(c, GM_PX, 1, soft ? 4 : 6, soft ? 'rgba(16,10,6,.45)' : 'rgba(16,10,6,.9)')));
  }
  return GM.tex.get(k);
}
function gmAuraTex(au) {
  const k = 'au' + au;
  if (!GM.tex.has(k)) {
    const c = document.createElement('canvas');
    c.width = c.height = GM_PX;
    GMAU[au].draw(c.getContext('2d'));
    GM.tex.set(k, PIXI.Texture.from(c));
  }
  return GM.tex.get(k);
}
/* Teilchen eines Wesens: entstehen um die Mitte, wandern nach Art (GMP) und verblassen */
function gmPart(m, now, dt) {
  const D = GMD[m.t];
  if (!GFX.calm && !m.gone)
    for (const [kind, rate] of D.pt) {
      const P = GMP[kind],
        moving = m.mv > 0;
      /* Staub nur beim Gehen, sonst wenig */
      const r = rate * (kind === 'dust' ? (moving ? 1.6 : 0.15) : 1);
      m.acc[kind] = (m.acc[kind] || 0) + (r * dt) / 1000;
      while (m.acc[kind] >= 1 && m.P.length < 16) {
        m.acc[kind] -= 1;
        const a = Math.random() * Math.PI * 2,
          sp = new PIXI.Sprite(GM.dot);
        sp.anchor.set(0.5);
        sp.tint = P.col;
        sp.blendMode = P.add ? 'add' : 'normal';
        GFX.L.units.addChild(sp);
        m.P.push({ sp, P, a, d: P.ring * m.sz, t0: now, ox: m.x, oy: m.y - m.lift });
      }
      if (m.acc[kind] > 1) m.acc[kind] = 1;
    }
  for (let i = m.P.length - 1; i >= 0; i--) {
    const q = m.P[i],
      P = q.P,
      t = (now - q.t0) / P.life;
    if (t >= 1) {
      q.sp.destroy();
      m.P.splice(i, 1);
      continue;
    }
    const a = q.a + (P.spin || 0) * t,
      d = q.d + P.v * m.sz * t;
    q.sp.x = q.ox + Math.cos(a) * d;
    q.sp.y = q.oy + Math.sin(a) * d - P.up * m.sz * t;
    q.sp.width = q.sp.height = Math.max(0.05, m.sz * P.sz * (1 + P.grow * t));
    q.sp.alpha = (1 - t) * (t < 0.15 ? t / 0.15 : 1) * (P.add ? 0.9 : 0.6) * m.al;
  }
}
function gmTex(arch, col) {
  const k = arch + col;
  if (!GM.tex.has(k)) GM.tex.set(k, PIXI.Texture.from(gmCanvas(arch, col)));
  return GM.tex.get(k);
}

/* ---------- Bühne ---------- */
function gmNew(k, o) {
  const L = GFX.L.units,
    own = gmHas(o.t),
    arch = own ? 'c' : gmArch(o.t),
    m = { k, t: o.t, own, arch, fresh: true, ph: Math.random() * 6, t0: 0, du: 1, P: [], acc: {}, mv: 0, f: 0, al: 1, lift: 0 };
  /* Grundring in Seitenfarbe, Schatten, Leuchten (für Geister und Kerne), Figur */
  m.base = new PIXI.Graphics();
  m.sh = new PIXI.Sprite(GM.shadow);
  m.sh.anchor.set(0.5);
  m.glow = new PIXI.Sprite(GM.glow);
  m.glow.anchor.set(0.5);
  m.glow.blendMode = 'add';
  m.sp = new PIXI.Sprite(own ? gmTexC(o.t, gmCols(o), 0) : gmTex(arch, gmColor(o)));
  m.sp.anchor.set(0.5);
  if (own) {
    const A = GMAU[GMD[o.t].au];
    m.au = new PIXI.Sprite(gmAuraTex(GMD[o.t].au));
    m.au.anchor.set(0.5);
    m.au.blendMode = A.blend;
    m.mo = GMD[o.t].mo;
  }
  L.addChild(m.base, m.sh, ...(m.au ? [m.au] : []), m.glow, m.sp);
  GM.M.set(k, m);
  return m;
}
function gmBase(m, side, r) {
  if (m.bs === side + '|' + r) return;
  m.bs = side + '|' + r;
  m.base.clear();
  m.base
    .ellipse(0, 0, r, r * 0.8)
    .fill({ color: side ? 0x5a0f17 : armK() === 'perg' ? 0xe8d9b0 : armHex(armF(0).fl), alpha: 0.28 })
    .stroke({ width: Math.max(0.25, r * 0.09), color: side ? 0xd0404a : armHex(armF(0).mk), alpha: 0.9 });
}
/* je Wesen aus drawLayer(): Ziel setzen, die Bewegung läuft in gmTick */
function gmonModel(o, el, ms, seen) {
  if (!gmonOn() || !U[o.t] || !U[o.t].cre || !o.r) return false;
  try {
    if (!GM.shadow) {
      GM.shadow = gfxBlob(64, [[0, 'rgba(0,0,0,.55)'], [0.6, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
      GM.glow = gfxBlob(64, [[0, 'rgba(255,255,255,.8)'], [0.4, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]);
      GM.dot = gfxBlob(32, [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]);
    }
    const k = 'm' + o.k;
    let m = GM.M.get(k);
    if (!m) m = gmNew(k, o);
    seen.add(k);
    const col = gmColor(o);
    if (m.col !== col) {
      m.col = col;
      if (m.own) m.cols = gmCols(o);
      else m.sp.texture = gmTex(m.arch, col);
      m.glow.tint = parseInt(col.slice(1, 7), 16);
    }
    /* Monster dürfen größer wirken als ihre Marke: Riesen und Flieger am meisten */
    m.sz = o.r * ({ giant: 5.2, fly: 5, beast: 4.6 }[U[o.t].cls] || 4.2);
    m.side = o.side === 1 ? 1 : 0;
    m.fly = m.own ? m.mo === 'fly' || (m.mo === 'float' && !!U[o.t].fly) : U[o.t].cls === 'fly';
    m.flee = !!o.fl;
    m.ghost = !!o.ghost;
    m.gone = 0;
    m.hp = o.max ? o.hp / o.max : 1;
    m.ac = o.ac || 'h'; /* Kampf: Ausfall in 48-gfx-anim.js */
    const a = o.fa ?? (o.side ? Math.PI / 2 : -Math.PI / 2);
    if (!gfxGlide(m, o.x, o.y, a)) {
      m.t0 = performance.now();
      m.du = Math.max(1, ms || 180);
    }
    gmBase(m, m.side, m.sz * 0.42);
    if (el) el.classList.add('gmon');
    return true;
  } catch (e) {
    console.warn('Monster-Grafik aus', e);
    GFX.monFail = true;
    return false;
  }
}
function gmonSweep(seen) {
  if (!GM.M.size) return;
  const now = performance.now();
  for (const [k, m] of GM.M) if (!seen.has(k) && !m.gone) m.gone = now;
}
function gmTick() {
  if (!GM.M.size) return;
  const now = performance.now(),
    calm = GFX.calm;
  for (const [k, m] of GM.M) {
    const p = Math.max(0, Math.min(1, (now - m.t0) / m.du)),
      ox = m.x,
      oy = m.y;
    m.x = m.fx + (m.tx - m.fx) * p;
    m.y = m.fy + (m.ty - m.fy) * p;
    m.r = m.fr + (m.tr - m.fr) * p;
    const step = Math.hypot(m.x - ox, m.y - oy);
    if (!calm) m.ph += 0.05 + step * 1.2;
    m.mv = step > 0.002 ? now : m.mv && now - m.mv < 200 ? m.mv : 0;
    const breathe = calm ? 0 : Math.sin(m.ph),
      lift = m.fly ? m.sz * (0.18 + 0.04 * breathe) : 0,
      sc = m.sz / GM_PX,
      sp = m.sp,
      upright = m.own ? m.mo === 'float' : m.arch === 'orb' || m.arch === 'cloud' || m.arch === 'wisp';
    m.lift = lift;
    m.base.x = m.x;
    m.base.y = m.y;
    sp.x = m.x;
    sp.y = m.y - lift;
    sp.rotation = upright ? (calm ? 0 : Math.sin(m.ph * 0.4) * 0.15) : m.r + Math.PI / 2;
    /* Eigene Gestalten: Bewegungsbild wechseln (Beine beim Gehen, Flügel immer, Schweben langsam) */
    if (m.own) {
      const per = m.mo === 'walk' ? (m.mv ? 170 : 0) : m.mo === 'fly' ? 230 : m.mo === 'slither' ? (m.mv ? 260 : 700) : 520,
        f = calm || !per ? 0 : Math.floor((now + m.ph * 100) / per) % 2;
      if (f !== m.f || !m.texOk || m.colsT !== m.cols) {
        m.f = f;
        m.texOk = true;
        m.colsT = m.cols;
        sp.texture = gmTexC(m.t, m.cols || gmCols({ t: m.t }), f);
      }
      const bob = m.mo === 'walk' && m.mv ? Math.abs(Math.sin(now / 85)) * 0.03 : 0;
      sp.scale.set(sc * (1 + breathe * 0.03 + bob), sc * (1 + breathe * 0.03 + bob));
      if (m.mo === 'float' && !calm) sp.rotation = Math.sin(m.ph * 0.4) * 0.12 + (m.t === 'KUG' || m.t === 'MGO' ? now / 300 : 0);
      if (m.au) {
        const A = GMAU[GMD[m.t].au];
        m.au.x = m.x;
        m.au.y = m.y - lift * 0.4;
        m.au.width = m.au.height = m.sz * (1.25 + 0.06 * breathe);
        m.au.rotation = calm ? 0 : now / (GMD[m.t].au === 'x' ? 260 : 1600);
      }
    } else if (m.arch === 'wing') sp.scale.set(sc * (0.84 + 0.16 * Math.abs(Math.sin(m.ph * 1.6))), sc);
    else if (m.arch === 'serpent') {
      sp.scale.set(sc);
      sp.skew.x = calm ? 0 : Math.sin(m.ph * 1.3) * 0.12;
    } else sp.scale.set(sc * (1 + breathe * 0.025));
    m.sh.x = m.x + m.sz * 0.08 + lift * 0.6;
    m.sh.y = m.y + m.sz * 0.12 + lift * 0.9;
    m.sh.width = m.sz * (m.fly ? 0.7 : 0.95);
    m.sh.height = m.sz * (m.fly ? 0.5 : 0.75);
    const glowy = m.own ? m.mo === 'float' || GMD[m.t].au === 'f' : upright || m.arch === 'golem';
    m.glow.visible = glowy;
    if (glowy) {
      m.glow.x = sp.x;
      m.glow.y = sp.y;
      m.glow.width = m.glow.height = m.sz * (1.25 + 0.1 * breathe);
      m.glow.alpha = (m.arch === 'golem' ? 0.18 : 0.4) * (0.8 + 0.2 * breathe);
    }
    let al = m.ghost ? 0.55 : 1;
    if (m.gone) {
      al *= Math.max(0, 1 - (now - m.gone) / 350);
      if (al <= 0) {
        [m.base, m.sh, m.glow, m.sp, m.au].forEach(s => s && s.destroy());
        m.P.forEach(q => q.sp.destroy());
        GM.M.delete(k);
        continue;
      }
    }
    m.al = al;
    if (m.own) {
      if (m.au) m.au.alpha = al * GMAU[GMD[m.t].au].a * (0.8 + 0.2 * breathe);
      gmPart(m, now, Math.min(100, now - (m.lt || now)));
      m.lt = now;
    }
    sp.alpha = al * (m.arch === 'wisp' ? 0.85 : 1);
    m.sh.alpha = al * 0.8;
    m.base.alpha = al;
    m.glow.alpha *= al;
    /* Verwundet: dunkler; flieht: blass */
    const d = Math.round(255 * (0.6 + 0.4 * Math.max(0, Math.min(1, m.hp))));
    sp.tint = m.flee ? 0xc8b8b8 : (d << 16) | (d << 8) | d;
  }
}
function gmonClear() {
  for (const m of GM.M.values()) {
    [m.base, m.sh, m.glow, m.sp, m.au].forEach(s => s && s.destroy());
    (m.P || []).forEach(q => q.sp.destroy());
  }
  GM.M.clear();
}
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (GFX.monFail) return;
    try {
      gmTick();
    } catch (e) {
      GFX.monFail = true;
      gmonClear();
      console.warn('Monster-Grafik aus', e);
    }
  })
);
