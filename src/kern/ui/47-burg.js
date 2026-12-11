/* Autobattler · Burgleben in den Menüs (Florens, 1.12.): die Menüs sollen wie die Schlachtkarten leben – dezent.
   Ein Zeichen-Takt für drei Ebenen, alle grob gepixelt (kleine Leinwand, per CSS vergrößert) wie die Oberfläche:
     1. Startbildschirme   – Burg in der Dämmerung (gezeichnet in 47-start-bg.js, hier nur angemeldet)
     2. Übersicht / Lobby   – Burgsaal: Mauerwerk, zwei Wandfackeln, ab und zu Fledermaus, Spinne, Maus (#burgBg)
     3. Fenster             – Feuerschalen auf dem Fensterrahmen, ab und zu ein Rabe oder eine Maus (#burgFx)
   Erweitern: neue Ebene mit burgLayer({...}) anmelden; neue Kleinigkeit = ein Eintrag in der Liste `ev` der Ebene
   ({ dur: Sekunden, draw(g, W, H, p, s) } – p läuft von 0 bis 1, s ist ein freier Merker je Auftritt).
   Dezent heißt: Fackeln und Banner laufen ständig, alle 10–20 Sekunden passiert eine Kleinigkeit.
   Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt ein Standbild. */
const BURG = { layers: [], run: false, last: 0, t: 0, calm: false, seed: 1 };
const BURG_FPS = 14,
  BURG_GAP = [10, 20]; /* Sekunden zwischen zwei Kleinigkeiten */

/* ---------- Werkzeug: Pixel, Sprites, Zufall ---------- */
const bpx = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
/* Pixel auf halbe Einheiten genau: im Feinraster (Ebene mit k > 1) ein echter Bildpunkt, sonst wie bpx gerundet */
function bfein(g, x, y, w, h, c) {
  const k = (g.getTransform && g.getTransform().a) || 1;
  if (k <= 1) return bpx(g, x, y, w, h, c);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  bpx(g, x * k, y * k, w * k, h * k, c);
  g.restore();
}
/* Sprite aus Textzeilen; pal ordnet Zeichen Farben zu, '.' bleibt leer; flip spiegelt waagerecht */
function bspr(g, rows, x, y, pal, flip) {
  x = Math.round(x);
  y = Math.round(y);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[c]];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x + (flip ? row.length - 1 - c : c), y + r, 1, 1);
    }
  }
}
/* fester Zufall je Stelle (Mauersteine, Sterne): gleiche Eingabe, gleiche Zahl 0..1 */
const bhash = (a, b) => {
  let h = (a * 374761393 + b * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const brand = () => ((BURG.seed = (BURG.seed * 16807) % 2147483647) / 2147483647);
/* warmer Lichtschein (Fackel); a = Stärke 0..1 */
function bglow(g, x, y, r, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,170,70,${0.55 * a})`);
  gr.addColorStop(0.4, `rgba(230,110,40,${0.22 * a})`);
  gr.addColorStop(1, 'rgba(200,80,30,0)');
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
/* Flamme, 3 Pixel breit, flackert mit der Zeit; (x, y) = Fuß der Flamme */
function bflame(g, x, y, t, k) {
  const f = Math.floor(t * 9 + k * 3) % 4,
    h = [4, 5, 3, 5][f],
    lean = [0, 1, 0, -1][f];
  bpx(g, x - 1, y - 2, 3, 2, '#f08a2c');
  bpx(g, x - 1 + (lean > 0 ? 1 : 0), y - h + 1, 2, h - 2, '#f08a2c');
  bpx(g, x + lean, y - h, 1, 2, '#b8431c');
  bpx(g, x, y - 2, 1, 2, '#ffe08a');
}
const BSPR = {
  /* Rabe im Flug, zwei Flügelschläge */
  rav: [
    ['x.....x', '.x...x.', '..xxx..', '...x...'],
    ['.......', '..xxx..', '.xxxxx.', 'x..x..x']
  ],
  /* Rabe sitzt (Blick nach rechts), zweites Bild: Kopf gedreht */
  sit: [
    ['..xx..', '..xxo.', '.xxx..', 'xxxx..', '.xxx..', '..l.l.'],
    ['..xx..', '.oxx..', '.xxx..', 'xxxx..', '.xxx..', '..l.l.']
  ],
  bat: [
    ['x...x', 'xxxxx', '.x.x.'],
    ['.....', '.xxx.', 'x.x.x']
  ],
  mouse: [
    ['..xx.', 'xxxxo', 't.l.l'],
    ['..xx.', 'xxxxo', 't..l.']
  ],
  spider: ['x.x', 'xxx', 'x.x']
};
const BPAL = { x: '#0b0a10', o: '#d9a441', l: '#3a3340', t: '#55495a' };

/* ---------- Ebenen und Takt ---------- */
/* L: { cv(): Leinwand oder null (null = gerade nicht sichtbar), px: Pixelgröße oder Funktion(cssBreite),
        draw(g, W, H, t), ev: [Kleinigkeiten], clear: true = vor jedem Bild leeren } */
function burgLayer(L) {
  L.cur = null;
  L.next = 0;
  BURG.layers.push(L);
  return L;
}
function burgSize(L, cv) {
  const cw = cv.clientWidth,
    ch = cv.clientHeight;
  if (!cw || !ch) return false;
  const px = typeof L.px === 'function' ? L.px(cw) : L.px || 3,
    W = Math.max(40, Math.round(cw / px)),
    H = Math.max(12, Math.round(ch / px)); /* auch schmale Bildstreifen (42-tabscene.js) */
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  L.pxNow = cw / W;
  return true;
}
/* Kleinigkeiten einer Ebene: höchstens eine zugleich, dazwischen 10–20 s Ruhe */
function burgEvents(L, g, W, H, t) {
  if (!L.ev || !L.ev.length || BURG.calm) return;
  if (!L.next) L.next = t + 3 + brand() * 5;
  if (!L.cur && t >= L.next) {
    const pool = L.ev.filter(e => !e.ok || e.ok(W, H, L));
    if (pool.length) L.cur = { e: pool[Math.floor(brand() * pool.length)], t0: t, s: {} };
    else L.next = t + 4;
  }
  if (L.cur) {
    const p = (t - L.cur.t0) / L.cur.e.dur;
    if (p >= 1) {
      L.cur = null;
      L.next = t + BURG_GAP[0] + brand() * (BURG_GAP[1] - BURG_GAP[0]);
    } else L.cur.e.draw(g, W, H, p, L.cur.s, L);
  }
}
function burgFrame(now) {
  if (!BURG.run) return;
  let any = false;
  const due = now - BURG.last >= 1000 / BURG_FPS;
  for (const L of BURG.layers) {
    const cv = L.cv();
    if (!cv) {
      L.cur = null;
      continue;
    }
    any = true;
    if (!due || !burgSize(L, cv)) continue;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    if (L.clear) g.clearRect(0, 0, cv.width, cv.height);
    /* Feinraster (L.k, Bildstreifen am PC): gezeichnet wird in Einheiten zu k Pixeln – alte Zeichnungen behalten
       ihre Größe, feine Teile setzen mit bfein einzelne Pixel (halbe Einheiten) */
    const k = typeof L.k === 'function' ? L.k(cv.width, cv.height) : 1,
      W = Math.ceil(cv.width / k),
      H = Math.ceil(cv.height / k);
    if (k > 1 && g.setTransform) g.setTransform(k, 0, 0, k, 0, 0);
    L.draw(g, W, H, BURG.t, L);
    burgEvents(L, g, W, H, BURG.t);
    if (L.after) L.after(g, W, H, BURG.t, L);
    if (k > 1 && g.setTransform) g.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (due) {
    if (!BURG.calm) BURG.t += Math.min(0.25, (now - BURG.last) / 1000);
    BURG.last = now;
  }
  /* Standbild bei „Bewegung reduzieren“; sonst weiter, solange eine Ebene zu sehen ist */
  if (any && !BURG.calm) requestAnimationFrame(burgFrame);
  else BURG.run = false;
}
/* anstoßen, sobald eine Ebene sichtbar geworden sein könnte (Start, Menü auf, Fenster auf) */
function burgKick() {
  if (BURG.run || typeof requestAnimationFrame !== 'function') return;
  if (!BURG.layers.some(L => L.cv())) return;
  BURG.run = true;
  BURG.last = 0;
  requestAnimationFrame(burgFrame);
}

/* ---------- Ebene 2: Burgsaal hinter Übersicht und Lobby ---------- */
/* Einheitenbaum offen (49-tree.js, <details id="treeD">)? */
function burgBaumOffen() {
  const d = typeof document !== 'undefined' && document.getElementById && document.getElementById('treeD');
  return !!(d && d.open);
}
/* erste freie Mauerzeile unter den Menüpunkten (Leinwand-Pixel); die Übersicht scrollt, darum je Bild neu */
function hallFree(H, L) {
  const m = document.querySelector('body.lobbyOn #lobbyP, body.menuOn #menuP'),
    last = m && m.lastElementChild;
  if (!last) return Math.round(H * 0.6);
  let b = 0;
  for (const c of m.children) {
    const r = c.getBoundingClientRect();
    if (r.height) b = Math.max(b, r.bottom);
  }
  return Math.round(b / (L.pxNow || 3)) + 6;
}
function hallDraw(g, W, H, t, L) {
  /* Mauerwerk: versetzte Quader, jeder mit fester leichter Tönung */
  bpx(g, 0, 0, W, H, '#191b23');
  const bw = 14,
    bh = 7;
  for (let r = 0; r * bh < H; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let c = -1; c * bw < W; c++) {
      const v = bhash(r, c),
        x = c * bw + off,
        y = r * bh;
      bpx(g, x + 1, y + 1, bw - 1, bh - 1, v < 0.33 ? '#22252f' : v < 0.66 ? '#272a35' : '#2c303c');
      if (v > 0.9) bpx(g, x + 3 + v * 4, y + 3, 2, 1, '#1c1e27'); /* Kerbe */
    }
  }
  /* Wandbanner in der Mitte, schwingt ganz leicht */
  const free = hallFree(H, L),
    room = H - free >= 44 /* Platz für Banner und Fackeln unter den Menüpunkten? */,
    by = room ? free + 4 : Math.round(H * 0.56),
    bx = Math.round(W / 2) + Math.round(Math.sin(t * 0.9) * 0.6);
  bpx(g, W / 2 - 9, by - 2, 18, 1, '#4a3b28');
  bpx(g, bx - 7, by - 1, 14, 22, '#7d2a2a');
  bpx(g, bx - 7, by - 1, 1, 22, '#5e1f20');
  bpx(g, bx - 5, by + 1, 10, 1, '#d9a441');
  for (let i = 0; i < 4; i++) bpx(g, bx - 7 + i, by + 21 + i, 14 - i * 2, 1, '#7d2a2a'); /* Spitze */
  [1, 3, 5, 3, 1].forEach((w, r) => bpx(g, bx - (w - 1) / 2, by + 7 + r, w, 1, '#d9a441')); /* Raute */
  /* zwei Wandfackeln unterhalb der Menüpunkte; ihr Schein flackert leicht versetzt */
  const ty = room ? free + 12 : Math.round(H * 0.6);
  [Math.round(W * 0.1), Math.round(W * 0.9)].forEach((x, i) => {
    const fl = 0.8 + 0.2 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.3 + i);
    bglow(g, x, ty - 3, Math.round(W * 0.42), fl);
    bpx(g, x - 1, ty, 3, 1, '#6b5a3a');
    bpx(g, x, ty + 1, 1, 6, '#4a3b28');
    bpx(g, x - 2, ty + 3, 5, 1, '#33302e'); /* Halter */
    bflame(g, x, ty, t, i);
  });
  /* dunkler Boden-Rand */
  const gr = g.createLinearGradient(0, H * 0.7, 0, H);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr;
  g.fillRect(0, Math.round(H * 0.7), W, H);
}
const HALL_EV = [
  {
    /* Fledermaus flattert quer durch den Saal */
    dur: 5,
    draw(g, W, H, p, s) {
      if (s.y == null) (s.y = H * (0.15 + brand() * 0.35)), (s.d = brand() < 0.5 ? 1 : -1);
      const x = s.d > 0 ? -6 + p * (W + 12) : W + 6 - p * (W + 12);
      bspr(g, BSPR.bat[Math.floor(p * 40) % 2], x, s.y + Math.sin(p * 18) * 4, BPAL);
    }
  },
  {
    /* Spinne lässt sich am Faden herab und klettert zurück */
    dur: 9,
    draw(g, W, H, p, s) {
      if (s.x == null) s.x = Math.round(W * (brand() < 0.5 ? 0.04 : 0.96));
      const len = Math.sin(Math.min(1, p) * Math.PI) * H * 0.22;
      bpx(g, s.x, 0, 1, len, '#3b3d48');
      bspr(g, BSPR.spider, s.x - 1, len, BPAL);
    }
  },
  {
    /* Maus huscht am Boden entlang */
    dur: 6,
    draw(g, W, H, p, s) {
      if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
      /* läuft, hält kurz inne, läuft weiter */
      const q = p < 0.45 ? p : p < 0.6 ? 0.45 : p - 0.15,
        x = s.d > 0 ? -6 + (q / 0.85) * (W + 12) : W + 6 - (q / 0.85) * (W + 12);
      bspr(g, BSPR.mouse[p > 0.45 && p < 0.6 ? 0 : Math.floor(p * 50) % 2], x, H - 4, BPAL, s.d < 0);
    }
  }
];

/* ---------- Ebene 3: Feuerschalen und Besuch auf dem Rahmen offener Fenster ---------- */
/* das gerade offene Fenster (Strategie, Ergebnis, Kartenwahl, Glückwunsch …) als Rechteck in Leinwand-Pixeln */
function fxBox(L) {
  const el = document.querySelector('.rep.on > *');
  if (!el) return null;
  const r = el.getBoundingClientRect(),
    k = L.pxNow || 3;
  return { l: r.left / k, r: r.right / k, t: r.top / k, b: r.bottom / k };
}
/* Standlinie für Feuer und Besuch: auf dem Rahmen, wenn darüber Platz ist; sonst (Fenster füllt den Bildschirm,
   auf dem Handy der Normalfall) auf der Oberkante der Titelleiste innerhalb des Rahmens */
const fxBase = b => (b.t >= 9 ? { y: b.t, out: true } : { y: b.t + 8, out: false });
function fxDraw(g, W, H, t, L) {
  const b = (L.box = fxBox(L));
  if (!b) return;
  const B = fxBase(b);
  [b.l + (B.out ? 7 : 5), b.r - (B.out ? 8 : 6)].forEach((x, i) => {
    x = Math.round(x);
    const y = Math.round(B.y);
    bglow(g, x, y - 4, B.out ? 16 : 10, 0.75 + 0.25 * Math.sin(t * 8 + i * 1.7));
    if (B.out) {
      bpx(g, x - 2, y - 2, 5, 2, '#3b3f4a'); /* Feuerschale */
      bpx(g, x - 1, y, 3, 1, '#2a2d36');
      bflame(g, x, y - 2, t, i);
    } else {
      bpx(g, x, y - 3, 1, 3, '#d8cfb8'); /* Kerze */
      bflame(g, x, y - 3, t, i);
    }
  });
}
const FX_EV = [
  {
    /* Rabe landet oben am Fenster, sieht sich um, fliegt weiter */
    dur: 9,
    ok: (W, H, L) => L.box && L.box.r - L.box.l > 60,
    draw(g, W, H, p, s, L) {
      const b = L.box;
      if (!b) return;
      if (s.x == null) (s.x = b.l + 20 + brand() * (b.r - b.l - 46)), (s.d = brand() < 0.5 ? 1 : -1);
      const y = fxBase(b).y - 6;
      if (p < 0.15) {
        const q = p / 0.15; /* Anflug von oben außen */
        bspr(g, BSPR.rav[Math.floor(p * 90) % 2], s.x - s.d * (1 - q) * 40, y - (1 - q) * (1 - q) * 26, BPAL);
      } else if (p < 0.82) bspr(g, BSPR.sit[Math.floor(p * 9) % 3 === 1 ? 1 : 0], s.x, y, BPAL, s.d < 0);
      else {
        const q = (p - 0.82) / 0.18;
        bspr(g, BSPR.rav[Math.floor(p * 90) % 2], s.x + s.d * q * 50, y - q * 30, BPAL);
      }
    }
  },
  {
    /* Maus läuft oben am Fenster entlang */
    dur: 5,
    ok: (W, H, L) => !!L.box,
    draw(g, W, H, p, s, L) {
      const b = L.box;
      if (!b) return;
      if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
      const a = b.l + 12,
        e = b.r - 18,
        x = s.d > 0 ? a + p * (e - a) : e - p * (e - a);
      bspr(g, BSPR.mouse[Math.floor(p * 40) % 2], x, fxBase(b).y - 3, BPAL, s.d < 0);
    }
  }
];

/* ---------- Einrichten: zwei feste Leinwände anlegen, Ebenen anmelden, Wächter ---------- */
function burgInit() {
  if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
  if (typeof document.getElementById !== 'function' || document.getElementById('burgBg')) return;
  if (typeof requestAnimationFrame !== 'function') return;
  BURG.calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  BURG.seed = (Date.now() % 2147483646) + 1;
  const mk = id => {
    const c = document.createElement('canvas');
    c.id = id;
    c.className = 'burgcv';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    return c;
  };
  const bg = mk('burgBg'),
    fx = mk('burgFx');
  if (!bg.getContext) return; /* Attrappe ohne Zeichenfläche (Tests) */
  document.body.classList.add('burg');
  const cls = n => document.body.classList.contains(n);
  burgLayer({
    cv: () => ((cls('menuOn') || cls('lobbyOn')) && !cls('startOn') ? bg : null),
    px: w => Math.max(3, Math.min(5, Math.round(w / 130))),
    /* im Feldzug der Ort des gespielten Volkes (inhalt/voelker/alle/42-kulissen.js), sonst der Burgsaal.
       Offener Einheitenbaum: immer der ruhige Saal aus Schiefer (Florens, 11.12.: „Der Hintergrund wenn man den
       Einheitenbaum öffnet ist eine Vergrößerung des Bildstreifens das passt nicht“) */
    draw: (g, W, H, t, L) =>
      (!burgBaumOffen() && typeof kulZeichne === 'function' && kulZeichne('saal', g, W, H, t)) || hallDraw(g, W, H, t, L),
    ev: HALL_EV
  });
  burgLayer({
    cv: () => {
      const on = !cls('startOn') && !cls('menuOn') && !!document.querySelector('.rep.on');
      fx.classList.toggle('on', on);
      return on ? fx : null;
    },
    px: 3,
    clear: true,
    draw: fxDraw,
    ev: FX_EV
  });
  /* Menüs und Fenster öffnen sich an vielen Stellen im Code – statt überall einen Aufruf einzubauen, schaut ein
     sparsamer Wächter zweimal je Sekunde nach, ob etwas zu sehen ist. Der Zeichen-Takt selbst läuft nur dann. */
  setInterval(burgKick, 500);
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  /* Schmuck darf das Spiel nie aufhalten: scheitert das Einrichten (Test-Attrappe, alter Browser), bleibt es eben still */
  const go = () => {
    try {
      burgInit();
    } catch (e) {
      /* ohne Burgleben weiter */
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
}
