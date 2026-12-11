/* Autobattler · Lebendige Karte: Auren der Wahrzeichen, Wolken, Sonnenstrahlen, Niederschlag je Biom (Schnee, Hagel, Asche, Sand),
   Wellen auf Seen, fließende Flüsse, wogende Wiesen und Felder, Herbstlaub, Vögel, Kleintiere, drehende Mühlen, wehende Fahnen.
   Zwei 2D-Zeichenflächen: LO liegt unter den Truppen, HI darüber. Mit Grafik-Engine (39-gfx) werden sie als Sprites in
   GFX.L.ground bzw. GFX.L.sky eingehängt (folgen der Kamera), sonst als Leinwände im Spielfeld (#board / über #layer).
   Gerechnet wird in Spielschritten (LIFE.PX Bildpunkte je Schritt). Bei „Bewegung reduzieren“ ein ruhiges Standbild.
   Angebunden über das Ereignis 'paint' (neue Karte); läuft mit ca. 30 Bildern je Sekunde. */
/* LIFE.fps: Bilder je Sekunde der Umgebungs-Animation – in der Schlacht weniger (jedes Bild lädt zwei Leinwände
   auf die Grafikkarte; die Figuren selbst laufen davon unabhängig mit voller Bildrate). Der Leistungswächter
   (39-gfx-perf) senkt LIFE.fps.battle weiter. */
const LIFE = { fps: { idle: 30, battle: 20 }, hold: false, R: null, PX: 4, lo: null, hi: null, mask: null, tmp: null, sLo: null, sHi: null, tLo: null, tHi: null, t: 0, last: 0, run: false, st: null };

/* Farben und Art der Aura je Wahrzeichen */
const AURA = {
  portal: [168, 120, 255],
  tempel: [255, 214, 120],
  obelisk: [255, 214, 120],
  steinkreis: [120, 230, 200],
  turm: [170, 200, 255],
  riesenbaum: [150, 240, 120],
  koloss: [255, 190, 110],
  pyramide: [255, 214, 120],
  muehle: [255, 236, 170],
  friedhof: [170, 255, 170],
  kristall: [140, 220, 255],
  drachenschaedel: [255, 110, 70],
  schrein: [255, 200, 120],
  wrack: [120, 220, 220],
  brunnen: [130, 200, 255],
  statue: [240, 240, 255]
};
const lifeCalm = () => (typeof GFX !== 'undefined' && GFX.calm) || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const lr = (a, b) => a + zufallBild() * (b - a);

function lifeCanvas(id) {
  const c = document.createElement('canvas');
  c.width = GW * LIFE.PX;
  c.height = GH * LIFE.PX;
  c.id = id;
  c.className = 'lifecv';
  return c;
}

/* Neue Karte: Orte für Wasser, Flüsse, Wiesen, Wälder, Tiere, Häuser, Mühlen und Fahnen einmal ermitteln */
/* Häuser im Dorf (gleiche Lagen wie paintDeco), ohne überschwemmte: [[x, y], …] */
function lifeHouses(R) {
  if (R.town) return R.town.houses.map(([x, y]) => [x, y]);
  const Jd = (a, b) => hsh((a * 7) | 0, (b * 13) | 0),
    E = typeof wahrzEigen === 'function' ? wahrzEigen(R) : null,
    out = [];
  for (let y = 1.6; y < GH; y += 4)
    for (let x = 1.6; x < GW; x += 4) {
      const jx = x + (Jd(x, y) - 0.5) * 1.4,
        jy = y + (Jd(y, x) - 0.5) * 1.4,
        i = ci(jx, jy);
      if (R.ter[i] !== TC.village || R.dep[i] > 0.15 || (E && E[i]) || Jd(x + 5, y) < 0.22) continue;
      out.push([jx, jy]);
    }
  return out;
}
function lifeSetup(R) {
  LIFE.R = R;
  LIFE.mdat = null;
  /* andere Kartengröße (große Karten): Leinwände und Sprites neu anlegen */
  if (LIFE.lo && LIFE.mask.width !== GW) {
    ['lo', 'hi'].forEach(k => LIFE[k].remove && LIFE[k].remove());
    ['sLo', 'sHi'].forEach(k => LIFE[k] && !LIFE[k].destroyed && LIFE[k].destroy());
    ['tLo', 'tHi'].forEach(k => LIFE[k] && LIFE[k].destroy(true));
    LIFE.lo = LIFE.sLo = LIFE.sHi = LIFE.tLo = LIFE.tHi = LIFE.mimg = null;
  }
  if (!LIFE.lo) {
    LIFE.lo = lifeCanvas('lifeLo');
    LIFE.hi = lifeCanvas('lifeHi');
    LIFE.mask = document.createElement('canvas');
    LIFE.mask.width = GW;
    LIFE.mask.height = GH;
    LIFE.tmp = document.createElement('canvas');
    LIFE.tmp.width = GW;
    LIFE.tmp.height = GH;
  }
  /* Wiesen- und Feldmaske (1 Bildpunkt je Schritt): Ebene halb, Felder voll */
  const mg = LIFE.mask.getContext('2d'),
    im = mg.createImageData(GW, GH);
  const st = { lake: [], river: [], forest: [], plain: [], marks: [], flags: [], mills: [] },
    brk = typeof aufBruecke === 'function' && (R.marks || []).some(m => m[0] === 'bruecke');
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      const i = y * GW + x,
        d = R.dep[i],
        t = R.ter[i];
      let a = 0;
      if (d < 0.1 && t === TC.plain) a = 120;
      if (d < 0.1 && t === TC.field) a = 255;
      /* Brücke (20-bruecken.js): keine wogende Wiese auf der Fahrbahn */
      if (a && d < 0.1 && brk && aufBruecke(R, x + 0.5, y + 0.5)) a = 0;
      im.data[i * 4 + 3] = a;
      if (d > 0.2 && !R.ice[i] && (x + y * 3) % 5 === 0) st.lake.push([x + 0.5, y + 0.5, d]);
      if (t === TC.forest && x % 3 === 0 && y % 3 === 0) st.forest.push([x + 0.5, y + 0.5]);
      if (d < 0.05 && t === TC.plain && x % 4 === 0 && y % 4 === 0 && y > 14 && y < GH - 14) st.plain.push([x + 0.5, y + 0.5]);
    }
  mg.putImageData(im, 0, 0);
  /* Flussläufe: Punkte entlang der Mittellinie mit Fließrichtung (nur wo wirklich Wasser ist) */
  (R.riv || []).forEach(F => {
    for (let k = 0; k < F.p.length - 1; k++) {
      const [x1, y1] = F.p[k],
        [x2, y2] = F.p[k + 1],
        L = Math.hypot(x2 - x1, y2 - y1),
        ux = (x2 - x1) / (L || 1),
        uy = (y2 - y1) / (L || 1);
      for (let s = 0; s < L; s += 1.2)
        for (let o = -F.w * 0.35; o <= F.w * 0.35; o += 1.4) {
          const x = x1 + ux * s - uy * o,
            y = y1 + uy * s + ux * o,
            i = ci(x, y);
          if (x > 0 && y > 0 && x < GW && y < GH && R.dep[i] > 0.15 && !R.ice[i] && !(brk && aufBruecke(R, x, y)))
            st.river.push([x, y, ux, uy, zufallBild()]);
        }
    }
  });
  /* Flusspunkte aus der Seenliste nehmen (sonst glitzern Flüsse doppelt) */
  if (st.river.length) {
    const rv = new Set(st.river.map(([x, y]) => ci(x, y)));
    st.lake = st.lake.filter(([x, y]) => !rv.has(ci(x, y)));
  }
  /* Halme auf Feldern (für wogendes Korn) und Wiesenmaske für Windböen */
  st.crop = [];
  for (let y = 0.3; y < GH; y += 0.55)
    for (let x = 0.3; x < GW; x += 0.5) {
      const i = ci(x, y);
      if (R.ter[i] === TC.field && R.dep[i] < 0.1) st.crop.push([x + ((y * 7.3) % 0.25), y]);
    }
  /* Dorfbewohner: laufen zwischen Häusern und Platz hin und her */
  st.folk = [];
  if (R.town)
    R.town.plazas.forEach(p => {
      const hs = R.town.houses.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) < 18);
      for (let k = 0; k < Math.min(p.market ? 9 : 4, hs.length + 2); k++) {
        const h = hs[k % Math.max(1, hs.length)] || [p.x + 2, p.y];
        st.folk.push({ p, h, f: zufallBild(), dir: zufallBild() < 0.5 ? 1 : -1, v: lr(0.05, 0.09), wait: lr(0, 3), c: ['#7a3a22', '#2c4a7a', '#5a6a2a', '#8a6a3a', '#6a2a4a'][k % 5] });
      }
    });
  /* Wahrzeichen: Aura, Fahnen, Mühlen */
  (R.marks || []).forEach(([k, x, y, z, rot]) => {
    /* Brücken (20-bruecken.js) sind Bauwerke, keine Wahrzeichen mit Aura */
    if (k === 'bruecke') return;
    /* Bauten der Stadt (regWahrzeichen mit aura: false) leuchten nicht */
    if (WAHRZ[k] && WAHRZ[k].aura === false) return;
    st.marks.push({ k, x, y, z, ph: zufallBild() * 6, motes: [] });
    if (k === 'muehle') st.mills.push({ x, y, z, a: zufallBild() * 6, v: lr(0.5, 0.9) });
    if (k === 'turm') st.flags.push({ x, y: y - z * 0.1, h: z * 0.9, c: '#9a2c34', ph: zufallBild() * 6 });
    if (k === 'tempel') {
      const a = ((rot || 0) * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a);
      [[-0.8, -0.5], [0.8, -0.5]].forEach(([u, v]) => st.flags.push({ x: x + (u * c - v * s) * z, y: y + (u * s + v * c) * z, h: z * 0.5, c: '#d9a63c', ph: zufallBild() * 6 }));
    }
    if (k === 'schrein') st.flags.push({ x: x + z * 0.4, y: y - z * 0.4, h: z * 0.6, c: '#c0392b', ph: zufallBild() * 6 });
    if (k === 'brunnen') st.flags.push({ x: x + z * 0.7, y: y - z * 0.6, h: z * 0.6, c: '#3c5d9c', ph: zufallBild() * 6 });
  });
  /* Häuser im Dorf (gleiche Lagen wie paintDeco): jedes dritte bekommt einen Wimpel */
  const FC = ['#9a2c34', '#d9a63c', '#3c5d9c', '#5a7a3a'];
  lifeHouses(R).forEach(([jx, jy], k) => {
    if (k % 3 === 0) st.flags.push({ x: jx + 0.8, y: jy - 0.4, h: 3, c: FC[(k + 1) % 4], ph: zufallBild() * 6 });
  });
  /* Kleintiere: je Biom eine Art, auf freier Ebene */
  const kind = (BIOME[R.bio] && BIOME[R.bio].tier) || 'hase'; /* Feld tier im Landschaftspaket */
  st.crit = kind
    ? st.plain
        .sort(() => zufallBild() - 0.5)
        .slice(0, kind === 'schaf' ? 9 : 7)
        .map(([x, y]) => ({ x, y, k: kind, a: lr(0, 6), t: lr(0, 3), hop: 0 }))
    : [];
  /* Vögel, Wolken, Laub, Niederschlag */
  st.birds = [];
  st.nextB = 2;
  st.clouds = [...Array(R.bio === 'wueste' ? 2 : 4)].map(() => ({ x: lr(-40, GW), y: lr(-10, GH), w: lr(30, 55), v: lr(1.2, 2.4), ph: zufallBild() * 6 }));
  st.leaves = [];
  st.pre = [];
  st.rays = [...Array(5)].map((_, k) => ({ o: k * 0.2 + lr(-0.05, 0.05), w: lr(4, 10), ph: zufallBild() * 6 }));
  /* gleiche Karte neu gemalt (z. B. Brand in der Schlacht): Himmel und Wetter laufen ohne Sprung weiter */
  const old = LIFE.st;
  if (old && old.bio === R.bio) ['birds', 'clouds', 'leaves', 'pre', 'nextB'].forEach(k => (st[k] = old[k]));
  st.bio = R.bio;
  LIFE.st = st;
  lifeAttach();
  if (!LIFE.run) {
    LIFE.run = true;
    requestAnimationFrame(lifeLoop);
  }
  if (lifeCalm()) lifeFrame(0.016, true);
}

/* Zeichenflächen einhängen: Grafik-Engine (Sprites) oder Spielfeld (Leinwände) */
function lifeAttach() {
  const on = typeof GFX !== 'undefined' && GFX.ok && GFX.L.ground;
  if (on) {
    if (!LIFE.tLo) {
      LIFE.tLo = PIXI.Texture.from(LIFE.lo);
      LIFE.tHi = PIXI.Texture.from(LIFE.hi);
    }
    const put = (key, tex, layer) => {
      let s = LIFE[key];
      if (!s || s.destroyed || s.parent !== layer) {
        s = new PIXI.Sprite(tex);
        s.width = GW;
        s.height = GH;
        LIFE[key] = s;
      }
      if (layer.children[layer.children.length - 1] !== s) layer.addChild(s);
    };
    put('sLo', LIFE.tLo, GFX.L.ground);
    put('sHi', LIFE.tHi, GFX.L.sky);
    return;
  }
  const bd = typeof $ === 'function' && $('board'),
    ly = typeof $ === 'function' && $('layer');
  if (bd && LIFE.lo.parentNode !== bd) bd.insertBefore(LIFE.lo, $('ovl'));
  if (ly && LIFE.hi.parentNode !== ly.parentNode) ly.parentNode.insertBefore(LIFE.hi, ly.nextSibling);
}

function lifeLoop(ts) {
  requestAnimationFrame(lifeLoop);
  /* Feld verborgen (Menü, Rüsten, weggescrollt): nichts zeichnen und nichts hochladen (39-gfx-ruhe.js) */
  if (!LIFE.st || document.hidden || (typeof feldZu === 'function' && feldZu())) return;
  const dt = (ts - LIFE.last) / 1000,
    fps = typeof S !== 'undefined' && S && S.phase === 'battle' ? LIFE.fps.battle : LIFE.fps.idle;
  /* kleine Toleranz, damit ein Bildschirm mit 60 Hz nicht jedes dritte statt jedes zweite Bild trifft */
  if (dt < 1 / fps - 0.004) return;
  LIFE.last = ts;
  if (lifeCalm()) return;
  lifeAttach();
  lifeFrame(Math.min(0.1, dt));
}

/* ---------- ein Bild ---------- */
function lifeFrame(dt, still) {
  const R = LIFE.R,
    st = LIFE.st,
    P = LIFE.PX,
    lo = LIFE.lo.getContext('2d'),
    hi = LIFE.hi.getContext('2d'),
    wx = (typeof S !== 'undefined' && S && S.wx) || 'klar',
    wind = wx === 'sturm' ? 2.6 : 1,
    t = (LIFE.t += dt);
  lo.setTransform(1, 0, 0, 1, 0, 0);
  hi.setTransform(1, 0, 0, 1, 0, 0);
  lo.clearRect(0, 0, LIFE.lo.width, LIFE.lo.height);
  hi.clearRect(0, 0, LIFE.hi.width, LIFE.hi.height);
  lo.setTransform(P, 0, 0, P, 0, 0);
  hi.setTransform(P, 0, 0, P, 0, 0);
  lifeMeadow(lo, t, wind);
  lifeWater(lo, st, t, dt);
  lifeAuras(lo, hi, st, t, dt);
  lifeCritters(lo, st, t, dt);
  lifeFolk(lo, st, t, dt);
  lifeMills(hi, st, t, dt, wind);
  lifeFlags(hi, st, t, wind);
  lifeLeaves(hi, st, R, dt, wind);
  lifeBirds(lo, hi, st, t, dt);
  lifeClouds(lo, hi, st, dt, wind);
  if (wx === 'klar' && R.bio !== 'asche') lifeRays(hi, st, t);
  lifePrecip(hi, st, R, wx, dt, wind);
  if (!LIFE.hold) lifeFlush();
}
/* beide Leinwände einmal je Bild an die Grafik-Engine übergeben (39-gfx-life-fx zeichnet vorher noch dazu) */
function lifeFlush() {
  if (!LIFE.tLo) return;
  LIFE.tLo.source.update();
  LIFE.tHi.source.update();
}

/* Wogende Wiesen und Felder: Windböen laufen als helle Wellen über das Gras (Bild 1 Punkt je Schritt, maskiert),
   auf Feldern biegen sich die Halme sichtbar mit der Welle */
function lifeMeadow(g, t, wind) {
  const c = LIFE.tmp,
    q = c.getContext('2d');
  if (!LIFE.mimg) LIFE.mimg = q.createImageData(GW, GH);
  if (!LIFE.mdat) {
    LIFE.mdat = LIFE.mask.getContext('2d').getImageData(0, 0, GW, GH).data;
    /* nur die Felder mit Gras merken; die übrigen bleiben im Bild durchsichtig (Leistung, 3.12.) */
    const L = [];
    for (let i = 3; i < LIFE.mdat.length; i += 4) if (LIFE.mdat[i]) L.push(i - 3);
    LIFE.midx = Int32Array.from(L);
    LIFE.mimg.data.fill(0); /* Reste einer früheren Karte gleicher Größe */
  }
  const im = LIFE.mimg.data,
    m = LIFE.mdat,
    sp = 1.5 * wind;
  /* die beiden Wellen sin(ax + by − ct) über sin(α + β) = sin α cos β + cos α sin β: je Spalte und Zeile einmal
     rechnen statt je Feld zweimal (vorher rund 36 000 Sinus je Bild) – das Bild bleibt gleich */
  const W = LIFE.mw && LIFE.mw.length === 4 * GW + 4 * GH ? LIFE.mw : (LIFE.mw = new Float64Array(4 * GW + 4 * GH)),
    a1 = t * sp * 2.2,
    a2 = t * sp * 0.9;
  for (let x = 0; x < GW; x++) {
    W[x] = Math.sin(x * 0.32 - a1);
    W[GW + x] = Math.cos(x * 0.32 - a1);
    W[2 * GW + x] = Math.sin(x * 0.11 - a2);
    W[3 * GW + x] = Math.cos(x * 0.11 - a2);
  }
  const o = 4 * GW;
  for (let y = 0; y < GH; y++) {
    W[o + y] = Math.sin(y * 0.12);
    W[o + GH + y] = Math.cos(y * 0.12);
    W[o + 2 * GH + y] = Math.sin(-y * 0.07);
    W[o + 3 * GH + y] = Math.cos(-y * 0.07);
  }
  const I = LIFE.midx;
  for (let n = 0; n < I.length; n++) {
    const i = I[n],
      c = i >> 2,
      y = (c / GW) | 0,
      x = c - y * GW,
      a = m[i + 3];
    /* zwei überlagerte Wellen in Windrichtung (von links oben), dazu langsame Böen-Flecken */
    const w =
        (W[x] * W[o + GH + y] + W[GW + x] * W[o + y]) * 0.6 + (W[2 * GW + x] * W[o + 3 * GH + y] + W[3 * GW + x] * W[o + 2 * GH + y]) * 0.4,
      v = w > 0 ? w * w : 0;
    im[i] = 255;
    im[i + 1] = 248;
    im[i + 2] = 190;
    im[i + 3] = (v * a * 0.55) | 0;
  }
  q.putImageData(LIFE.mimg, 0, 0);
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(c, 0, 0, GW, GH);
  g.restore();
  /* Korn: Halmspitzen neigen sich mit der Welle, Farbe von Schatten bis Glanz */
  const st = LIFE.st;
  if (!st.crop || !st.crop.length) return;
  const B = [new Path2D(), new Path2D(), new Path2D()];
  for (const [x, y] of st.crop) {
    const w = Math.sin(x * 0.32 + y * 0.12 - t * sp * 2.2) * 0.6 + Math.sin(x * 0.11 - y * 0.07 - t * sp * 0.9) * 0.4,
      b = w * 0.42 * wind,
      k = w > 0.3 ? 2 : w < -0.3 ? 0 : 1;
    B[k].moveTo(x, y + 0.25);
    B[k].lineTo(x + b + 0.1, y - 0.3 + Math.abs(b) * 0.25);
  }
  g.lineCap = 'round';
  g.lineWidth = 0.13;
  ['rgba(120,86,30,.55)', 'rgba(196,156,70,.55)', 'rgba(255,236,150,.75)'].forEach((c, k) => {
    g.strokeStyle = c;
    g.stroke(B[k]);
  });
}

/* Dorfbewohner gehen die Gassen entlang, bleiben am Platz kurz stehen */
function lifeFolk(g, st, t, dt) {
  (st.folk || []).forEach(f => {
    if (f.wait > 0) f.wait -= dt;
    else {
      f.f += f.dir * f.v * dt * 3;
      if (f.f >= 1 || f.f <= 0) {
        f.f = Math.max(0, Math.min(1, f.f));
        f.dir *= -1;
        f.wait = lr(1, 4);
      }
    }
    const [hx, hy] = f.h,
      p = f.p,
      u = f.f,
      mx = (hx + p.x) / 2 + (hy - p.y) * 0.12,
      my = (hy + p.y) / 2 - (hx - p.x) * 0.12,
      x = (1 - u) * (1 - u) * hx + 2 * (1 - u) * u * mx + u * u * (p.x + Math.cos(f.c.length + u * 9) * p.r * 0.4),
      y = (1 - u) * (1 - u) * hy + 2 * (1 - u) * u * my + u * u * (p.y + Math.sin(f.c.length + u * 9) * p.r * 0.4),
      step = f.wait > 0 ? 0 : Math.sin(t * 12 + f.h[0]) * 0.06;
    g.fillStyle = 'rgba(20,14,8,.3)';
    g.beginPath();
    g.ellipse(x + 0.15, y + 0.2, 0.3, 0.18, 0, 0, 7);
    g.fill();
    g.fillStyle = f.c;
    g.beginPath();
    g.ellipse(x, y + step, 0.26, 0.2, 0, 0, 7);
    g.fill();
    g.fillStyle = '#e8c8a0';
    g.beginPath();
    g.arc(x, y + step, 0.12, 0, 7);
    g.fill();
  });
}

/* Wasser: Glitzern und Kreise auf Seen, Strömungsstriche in Flüssen */
function lifeWater(g, st, t, dt) {
  /* Leistung (Runde 3): Farbe einmal setzen, Deckkraft je Strich über globalAlpha – dasselbe Bild, aber ohne für jeden
     der oft Hunderte Striche eine neue Farbangabe zu lesen (das kostete am meisten) */
  g.lineCap = 'round';
  g.fillStyle = 'rgb(235,248,255)';
  g.strokeStyle = 'rgb(220,240,250)';
  g.lineWidth = 0.08;
  st.lake.forEach(([x, y, d], k) => {
    const ph = Math.sin(t * 1.6 + k * 1.7 + x * 0.3);
    if (ph > 0.55) {
      g.globalAlpha = Math.min(1, (ph - 0.55) * 1.2);
      g.fillRect(x - 0.35 + Math.sin(t + k) * 0.3, y, 0.7, 0.12);
    }
    if (k % 23 === 0) {
      const r = ((t * 0.6 + k * 0.37) % 1) * 2.4;
      g.globalAlpha = 0.35 * (1 - r / 2.4);
      g.beginPath();
      g.ellipse(x, y, r, r * 0.55, 0, 0, 7);
      g.stroke();
    }
  });
  g.strokeStyle = 'rgb(225,242,250)';
  g.lineWidth = 0.12;
  st.river.forEach(p => {
    p[4] = (p[4] + dt * 0.55) % 1;
    const [x, y, ux, uy, f] = p,
      a = Math.sin(f * Math.PI) * 0.5,
      ox = ux * (f - 0.5) * 2.2,
      oy = uy * (f - 0.5) * 2.2;
    g.globalAlpha = a;
    g.beginPath();
    g.moveTo(x + ox - ux * 0.5, y + oy - uy * 0.5);
    g.lineTo(x + ox + ux * 0.5, y + oy + uy * 0.5);
    g.stroke();
  });
  g.globalAlpha = 1;
}

/* Auren: weicher Schein, kreisender Runenring, aufsteigende Lichtpunkte – unten der Schein, oben die Lichtpunkte */
function lifeAuras(lo, hi, st, t, dt) {
  st.marks.forEach(m => {
    const [r, gg, b] = AURA[m.k] || [255, 230, 160],
      rad = m.z * (m.k === 'steinkreis' ? 1.35 : m.k === 'riesenbaum' ? 1.25 : 1.05),
      pu = 0.75 + Math.sin(t * 1.8 + m.ph) * 0.25,
      gr = lo.createRadialGradient(m.x, m.y, rad * 0.2, m.x, m.y, rad * 1.3);
    gr.addColorStop(0, `rgba(${r},${gg},${b},${0.0})`);
    gr.addColorStop(0.6, `rgba(${r},${gg},${b},${0.22 * pu})`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    lo.fillStyle = gr;
    lo.beginPath();
    lo.arc(m.x, m.y, rad * 1.3, 0, 7);
    lo.fill();
    lo.save();
    lo.translate(m.x, m.y);
    lo.rotate(t * 0.25 + m.ph);
    lo.strokeStyle = `rgba(${r},${gg},${b},${0.55 * pu})`;
    lo.lineWidth = 0.22;
    lo.setLineDash([0.9, 0.7]);
    lo.beginPath();
    lo.arc(0, 0, rad * 1.12, 0, 7);
    lo.stroke();
    lo.setLineDash([]);
    lo.restore();
    if (zufallBild() < dt * 4 && m.motes.length < 14) m.motes.push({ x: m.x + lr(-rad, rad), y: m.y + lr(-rad, rad) * 0.7, a: 1, v: lr(1.5, 3) });
    m.motes = m.motes.filter(q => (q.a -= dt * 0.6) > 0);
    m.motes.forEach(q => {
      q.y -= q.v * dt;
      hi.fillStyle = `rgba(${r},${gg},${b},${q.a * 0.9})`;
      hi.beginPath();
      hi.arc(q.x + Math.sin(t * 2 + q.v) * 0.3, q.y, 0.22, 0, 7);
      hi.fill();
    });
  });
}

/* Kleintiere: Hasen hoppeln, Schafe grasen, Füchse schnüren, Echsen huschen */
function lifeCritters(g, st, t, dt) {
  st.crit.forEach(c => {
    /* weitere Arten (Frosch, Krähe, Affe …): Gang und Zeichnung aus KLEINT (39-gfx-kleintiere.js) */
    const K = typeof KLEINT !== 'undefined' && KLEINT[c.k];
    c.t -= dt;
    if (c.t <= 0) {
      c.a += lr(-1.2, 1.2);
      c.t = K ? lr(K.t[0], K.t[1]) : c.k === 'schaf' ? lr(2, 5) : lr(0.6, 2.2);
      c.hop = K ? K.hop : c.k === 'schaf' ? 0.25 : c.k === 'echse' ? 4 : 1.6;
      if (zufallBild() < (K ? K.ruhe : 0.35)) c.hop = 0;
      else if (K && K.flug && zufallBild() < K.flug) c.hop = 5;
    }
    const nx = c.x + Math.cos(c.a) * c.hop * dt,
      ny = c.y + Math.sin(c.a) * c.hop * dt,
      i = ci(nx, ny);
    if (nx > 2 && ny > 14 && nx < GW - 2 && ny < GH - 14 && LIFE.R.dep[i] < 0.05 && LIFE.R.ter[i] !== TC.lava) {
      c.x = nx;
      c.y = ny;
    } else c.a += Math.PI;
    const up = c.k === 'hase' && c.hop ? Math.abs(Math.sin(t * 9)) * 0.35 : K && K.sprung && c.hop ? Math.abs(Math.sin(t * 7)) * K.sprung : 0;
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.a);
    g.fillStyle = 'rgba(20,14,8,.3)';
    g.beginPath();
    g.ellipse(0.1, 0.15, 0.45, 0.25, 0, 0, 7);
    g.fill();
    g.translate(0, -up);
    if (K) K.draw(g, c, t);
    else if (c.k === 'schaf') {
      g.fillStyle = '#efeae0';
      g.beginPath();
      g.ellipse(0, 0, 0.55, 0.38, 0, 0, 7);
      g.fill();
      g.fillStyle = '#2a2420';
      g.beginPath();
      g.arc(0.55, 0, 0.18, 0, 7);
      g.fill();
    } else if (c.k === 'echse') {
      g.fillStyle = '#7a6a3a';
      g.fillRect(-0.45, -0.08, 0.9, 0.16);
      g.fillRect(-0.15, -0.25, 0.08, 0.5);
      g.fillRect(0.15, -0.25, 0.08, 0.5);
    } else {
      g.fillStyle = c.k === 'fuchs' ? '#c0602a' : '#8a6a48';
      g.beginPath();
      g.ellipse(0, 0, 0.38, 0.22, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(0.36, 0, 0.15, 0, 7);
      g.fill();
      g.fillRect(0.38, -0.2, 0.18, 0.06);
      g.fillRect(0.38, 0.14, 0.18, 0.06);
      if (c.k === 'fuchs') {
        g.fillStyle = '#f0e8dc';
        g.beginPath();
        g.arc(-0.48, 0, 0.12, 0, 7);
        g.fill();
      }
    }
    g.restore();
  });
}

/* Mühlenflügel drehen sich im Wind (Turm und Kappe malt paintMarks) */
function lifeMills(g, st, t, dt, wind) {
  st.mills.forEach(m => {
    m.a += dt * m.v * wind;
    g.save();
    g.translate(m.x, m.y);
    g.rotate(m.a);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      g.fillStyle = 'rgba(20,14,8,.25)';
      g.fillRect(-m.z * 0.08 + 0.3, -m.z * 0.95 + 0.4, m.z * 0.18, m.z * 0.75);
      g.fillStyle = '#5a3e22';
      g.fillRect(-0.06, -m.z * 0.95, 0.12, m.z * 0.95);
      g.fillStyle = '#efe8d6';
      g.strokeStyle = 'rgba(30,22,14,.85)';
      g.lineWidth = 0.07;
      g.fillRect(0.06, -m.z * 0.95, m.z * 0.17, m.z * 0.7);
      g.strokeRect(0.06, -m.z * 0.95, m.z * 0.17, m.z * 0.7);
      g.strokeStyle = 'rgba(60,40,20,.6)';
      g.lineWidth = 0.04;
      for (let j = 1; j < 5; j++) {
        g.beginPath();
        g.moveTo(0.06, -m.z * 0.95 + j * m.z * 0.14);
        g.lineTo(0.06 + m.z * 0.17, -m.z * 0.95 + j * m.z * 0.14);
        g.stroke();
      }
    }
    g.fillStyle = '#3b2a18';
    g.beginPath();
    g.arc(0, 0, 0.3, 0, 7);
    g.fill();
    g.restore();
  });
}

/* Wehende Fahnen: Mast mit Tuch, das im Wind flattert */
function lifeFlags(g, st, t, wind) {
  st.flags.forEach(f => {
    const top = f.y - f.h,
      L = 2.6,
      H = 1.3;
    g.strokeStyle = '#3b2a18';
    g.lineWidth = 0.14;
    g.beginPath();
    g.moveTo(f.x, f.y);
    g.lineTo(f.x, top);
    g.stroke();
    g.beginPath();
    const N = 6,
      w = k => Math.sin(t * 6 * wind + f.ph - k * 0.9) * 0.22 * (k / N) * wind;
    g.moveTo(f.x, top);
    for (let k = 1; k <= N; k++) g.lineTo(f.x + (L * k) / N, top + w(k));
    for (let k = N; k >= 0; k--) g.lineTo(f.x + (L * k) / N, top + H + w(k) * 1.1);
    g.closePath();
    g.fillStyle = f.c;
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.7)';
    g.lineWidth = 0.06;
    g.stroke();
    g.fillStyle = '#d9a63c';
    g.beginPath();
    g.arc(f.x, top, 0.16, 0, 7);
    g.fill();
  });
}

/* Herbstlaub weht aus den Wäldern */
function lifeLeaves(g, st, R, dt, wind) {
  if (R.bio !== 'herbst' || !st.forest.length) return;
  if (st.leaves.length < 70 && zufallBild() < dt * 14) {
    const [x, y] = st.forest[(zufallBild() * st.forest.length) | 0];
    st.leaves.push({ x, y, a: 1, r: zufallBild() * 6, c: ['#d0622a', '#e0a030', '#a8401e', '#c8902a'][(zufallBild() * 4) | 0], v: lr(3, 6) });
  }
  st.leaves = st.leaves.filter(l => (l.a -= dt * 0.18) > 0 && l.x < GW + 2);
  st.leaves.forEach(l => {
    l.x += l.v * wind * dt;
    l.y += Math.sin(l.r * 3) * 1.2 * dt + 0.6 * dt;
    l.r += dt * 2.4;
    g.save();
    g.translate(l.x, l.y);
    g.rotate(l.r);
    g.globalAlpha = Math.min(1, l.a * 2);
    g.fillStyle = l.c;
    g.beginPath();
    g.ellipse(0, 0, 0.32, 0.16 * Math.abs(Math.cos(l.r * 1.3)) + 0.04, 0, 0, 7);
    g.fill();
    g.restore();
  });
}

/* Vögel: kleine Schwärme mit Flügelschlag, ihr Schatten zieht unten mit */
function lifeBirds(lo, hi, st, t, dt) {
  st.nextB -= dt;
  if (st.nextB <= 0 && st.birds.length < 2) {
    st.nextB = lr(6, 14);
    const fromL = zufallBild() < 0.5,
      y = lr(20, GH - 20),
      n = (lr(3, 7) | 0) + 1,
      ang = fromL ? lr(-0.3, 0.3) : Math.PI + lr(-0.3, 0.3);
    st.birds.push({ x: fromL ? -8 : GW + 8, y, ang, v: lr(10, 15), n, ph: zufallBild() * 6, dark: st && LIFE.R.bio === 'asche' });
  }
  st.birds = st.birds.filter(b => b.x > -15 && b.x < GW + 15 && b.y > -15 && b.y < GH + 15);
  st.birds.forEach(b => {
    b.x += Math.cos(b.ang) * b.v * dt;
    b.y += Math.sin(b.ang) * b.v * dt;
    const c = Math.cos(b.ang),
      s = Math.sin(b.ang);
    for (let k = 0; k < b.n; k++) {
      const row = Math.ceil(k / 2),
        side = k % 2 ? 1 : -1,
        bx = b.x - c * row * 1.6 - s * side * row * 1.2,
        by = b.y - s * row * 1.6 + c * side * row * 1.2,
        fl = Math.sin(t * 11 + k + b.ph) * 0.45;
      lo.fillStyle = 'rgba(20,14,8,.18)';
      lo.beginPath();
      lo.ellipse(bx + 2.5, by + 3.5, 0.5, 0.3, 0, 0, 7);
      lo.fill();
      hi.save();
      hi.translate(bx, by);
      hi.rotate(b.ang);
      hi.strokeStyle = b.dark ? '#1a1410' : '#2a2420';
      hi.lineWidth = 0.16;
      hi.lineJoin = 'round';
      hi.beginPath();
      hi.moveTo(-0.3, -0.75 - fl * 0.4);
      hi.quadraticCurveTo(-0.05, -0.3, 0.15, 0);
      hi.quadraticCurveTo(-0.05, 0.3, -0.3, 0.75 + fl * 0.4);
      hi.stroke();
      hi.restore();
    }
  });
}

/* Wolken ohne Grafik-Engine: weiche helle Wolken hoch oben und ihr Schatten am Boden */
function lifeClouds(lo, hi, st, dt, wind) {
  /* mit Grafik-Engine zieht gfxSky (39-gfx) die Wolken samt Schatten – hier nur die einfache Fassung ohne */
  if (typeof GFX !== 'undefined' && GFX.ok) return;
  const shadow = true;
  st.clouds.forEach(c => {
    c.x += c.v * wind * dt;
    c.y += c.v * 0.3 * dt;
    if (c.x - c.w > GW) {
      c.x = -c.w;
      c.y = lr(-10, GH * 0.8);
    }
    const blob = (g, x, y, r, col) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col);
      gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };
    for (let k = 0; k < 5; k++) {
      const ox = Math.cos(k * 1.3 + c.ph) * c.w * 0.28,
        oy = Math.sin(k * 1.7 + c.ph) * c.w * 0.12,
        r = c.w * (0.28 + (k % 3) * 0.06);
      if (shadow) blob(lo, c.x + ox + 10, c.y + oy + 14, r, 'rgba(10,16,24,.12)');
      blob(hi, c.x + ox, c.y + oy, r, 'rgba(255,255,255,.2)');
    }
  });
}

/* Sonnenstrahlen bei klarem Wetter: schräge Lichtbahnen von oben links, die langsam atmen */
function lifeRays(g, st, t) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  st.rays.forEach(r => {
    const a = 0.05 + Math.sin(t * 0.35 + r.ph) * 0.035,
      x0 = r.o * GW * 1.4 - 20;
    if (a <= 0) return;
    const gr = g.createLinearGradient(x0, 0, x0 + GH * 0.55, GH);
    gr.addColorStop(0, `rgba(255,236,180,${a})`);
    gr.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0, -5);
    g.lineTo(x0 + r.w, -5);
    g.lineTo(x0 + r.w * 2.4 + GH * 0.55, GH + 5);
    g.lineTo(x0 + GH * 0.55, GH + 5);
    g.closePath();
    g.fill();
  });
  g.restore();
}

/* Niederschlag je Biom: Winter Schnee (bei Regen/Sturm Hagel), Aschland Asche und Glut, Wüste Sandschleier.
   Frost bringt eigenen Schneefall aus 39-gfx-wx mit – dann hier nichts doppelt. */
function lifePrecip(g, st, R, wx, dt, wind) {
  let k = null;
  if (R.bio === 'winter') k = wx === 'regen' || wx === 'sturm' ? 'hagel' : wx === 'frost' && typeof GFX !== 'undefined' && GFX.ok ? null : 'schnee';
  else if (R.bio === 'asche') k = 'asche';
  else if (R.bio === 'wueste') k = 'sand';
  if (!k) return;
  const max = { schnee: 90, hagel: 110, asche: 70, sand: 40 }[k];
  while (st.pre.length < max)
    st.pre.push({ x: lr(-10, GW), y: lr(-10, GH), v: lr(0.7, 1.3), ph: zufallBild() * 6, a: lr(0.5, 1), e: k === 'asche' && zufallBild() < 0.18 });
  st.pre.forEach(p => {
    if (k === 'schnee') {
      p.y += 5 * p.v * dt;
      p.x += (Math.sin(p.y * 0.3 + p.ph) * 0.8 + wind) * dt;
      g.fillStyle = `rgba(255,255,255,${p.a})`;
      g.beginPath();
      g.arc(p.x, p.y, 0.22 * p.v, 0, 7);
      g.fill();
    } else if (k === 'hagel') {
      p.y += 70 * p.v * dt;
      p.x += 10 * wind * dt;
      g.strokeStyle = `rgba(235,245,255,${p.a})`;
      g.lineWidth = 0.18;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - 0.3, p.y - 1.2);
      g.stroke();
      if (zufallBild() < 0.02) {
        g.fillStyle = 'rgba(240,248,255,.8)';
        g.fillRect(p.x - 0.3, p.y + 0.4, 0.6, 0.2);
      }
    } else if (k === 'asche') {
      if (p.e) {
        p.y -= 3 * p.v * dt;
        p.x += (wind + Math.sin(p.y + p.ph)) * dt;
        g.fillStyle = `rgba(255,${140 + ((p.ph * 20) | 0)},60,${0.5 + Math.sin(p.y * 2) * 0.4})`;
        g.beginPath();
        g.arc(p.x, p.y, 0.16, 0, 7);
        g.fill();
      } else {
        p.y += 2.2 * p.v * dt;
        p.x += (Math.sin(p.y * 0.2 + p.ph) * 1.2 + wind * 0.8) * dt;
        g.fillStyle = `rgba(90,86,80,${p.a * 0.8})`;
        g.fillRect(p.x, p.y, 0.32, 0.22);
      }
    } else {
      p.x += 16 * wind * p.v * dt;
      p.y += Math.sin(p.x * 0.1 + p.ph) * 0.6 * dt;
      g.strokeStyle = `rgba(236,214,160,${p.a * 0.35})`;
      g.lineWidth = 0.3;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - 5, p.y);
      g.stroke();
    }
    if (p.y > GH + 4 || p.y < -12 || p.x > GW + 8) {
      p.x = k === 'sand' ? lr(-20, 0) : lr(-10, GW);
      p.y = k === 'sand' ? lr(0, GH) : p.e ? GH + 2 : lr(-10, -2);
    }
  });
}

/* nur ein Ausschnitt neu gemalt (Krater, Eis, Totholz mitten in der Schlacht): nicht alles neu aufbauen – das kostete
   jedes Mal so viel wie ein ganzes Bild und setzte Mühlen, Tiere und Funkeln zurück (Leistung, 3.12.). Nur die
   Wiesenmaske und die Halme folgen dem neuen Gelände. */
function lifePart(R) {
  LIFE.R = R;
  const mg = LIFE.mask.getContext('2d'),
    im = mg.createImageData(GW, GH);
  for (let i = 0; i < GW * GH; i++) {
    const d = R.dep[i],
      t = R.ter[i];
    im.data[i * 4 + 3] = d < 0.1 && t === TC.field ? 255 : d < 0.1 && t === TC.plain ? 120 : 0;
  }
  mg.putImageData(im, 0, 0);
  LIFE.mdat = null;
  if (LIFE.st.crop) LIFE.st.crop = LIFE.st.crop.filter(([x, y]) => R.ter[ci(x, y)] === TC.field && R.dep[ci(x, y)] < 0.1);
}
hookOn('paint', (cv, R, part) => (part && LIFE.st && LIFE.mask && LIFE.mask.width === GW ? lifePart(R) : lifeSetup(R)));
hookOn('gfxReady', () => LIFE.st && lifeAttach());
