/* Autobattler · Hintergrund der Startbildschirme: Burg auf dem Hügel in der Dämmerung, grob gepixelt.
   Ständig: Sterne funkeln, Wolken ziehen, Banner weht, Torfackeln flackern, Rauch steigt, Fenster gehen an und aus.
   Ab und zu (alle 10–20 s, Takt und Regeln in 47-burg.js): Raben ziehen vorbei, eine Wache geht die Mauer ab,
   ein Reiter mit Fackel kommt zum Tor, eine Sternschnuppe fällt.
   Selbst gezeichnet, keine Bilddateien. Die Burg steht tief im Bild, damit Titel und Menü frei bleiben. */
const SBG = { cv: null };
/* Maße der Szene für die aktuelle Leinwand: Horizont, Hügelkuppe, Burgmitte */
const sbgGeo = (W, H) => {
  /* hochkant steht die Burg mittig unter dem Menü, quer rückt sie nach rechts neben das Menü */
  const y0 = Math.round(H * 0.9),
    cx = Math.round(W * (W > H * 1.1 ? 0.82 : 0.5));
  return { y0, cx, yb: y0 - 14 };
};
const SBG_SKY = [
  [0, [12, 14, 28]],
  [0.45, [26, 28, 52]],
  [0.68, [52, 38, 62]],
  [0.82, [112, 62, 52]],
  [0.9, [168, 98, 58]]
];
function sbgSky(g, W, H) {
  /* Farbverlauf in Stufen (Pixel-Look): je 3 Zeilen eine Farbe */
  for (let y = 0; y < H; y += 3) {
    const f = y / H;
    let i = 0;
    while (i < SBG_SKY.length - 2 && f > SBG_SKY[i + 1][0]) i++;
    const a = SBG_SKY[i],
      b = SBG_SKY[i + 1],
      k = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0])));
    bpx(g, 0, y, W, 3, `rgb(${a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k)).join(',')})`);
  }
}
/* Bergkette: Höhe je Spalte aus festem Zufall, zwischen Stützpunkten geradlinig */
function sbgRidge(g, W, H, base, amp, seed, step, col) {
  g.fillStyle = col;
  for (let x = 0; x < W; x++) {
    const i = Math.floor(x / step),
      k = (x % step) / step,
      h = bhash(i, seed) * (1 - k) + bhash(i + 1, seed) * k;
    g.fillRect(x, Math.round(base - h * amp), 1, H);
  }
}
/* Mauerstück mit Zinnen; (x, y) oben links, Zinnen ragen 2 Pixel darüber hinaus */
function sbgWall(g, x, y, w, h, col) {
  bpx(g, x, y, w, h, col);
  for (let i = 0; i < w; i += 3) bpx(g, x + i, y - 2, 2, 2, col);
  bpx(g, x, y, 1, h, '#2a2636'); /* helle Kante links: Restlicht vom Horizont */
}
/* Fenster der Burg: [dx zur Burgmitte, dy über der Burgsohle] */
const SBG_WIN = [
  [-30, 14],
  [-30, 8],
  [-4, 24],
  [1, 18],
  [-4, 12],
  [1, 30],
  [29, 11],
  [-18, 5],
  [22, 5]
];
function sbgCastle(g, W, H, t, G) {
  const { cx, yb } = G,
    ST = '#17141f';
  /* Hügel mit flacher Kuppe */
  g.fillStyle = '#0f0d15';
  for (let x = 0; x < W; x++) {
    const d = Math.abs(x - cx),
      y = d < 40 ? yb : yb + Math.min(H, Math.pow((d - 40) / 9, 1.6));
    g.fillRect(x, Math.round(y), 1, H);
  }
  sbgWall(g, cx - 30, yb - 10, 60, 10, ST); /* Ringmauer */
  sbgWall(g, cx - 34, yb - 20, 8, 20, ST); /* linker Turm */
  sbgWall(g, cx + 26, yb - 17, 8, 17, ST); /* rechter Turm */
  sbgWall(g, cx - 8, yb - 30, 14, 30, ST); /* Bergfried */
  bpx(g, cx - 4, yb - 38, 6, 8, ST); /* Türmchen */
  for (let i = 0; i < 4; i++) bpx(g, cx - 5 + i, yb - 39 - i, 8 - i * 2, 1, '#241a26'); /* Dach */
  sbgWall(g, cx + 10, yb - 14, 11, 14, ST); /* Torhaus */
  bpx(g, cx + 13, yb - 6, 5, 6, '#060509'); /* Tor */
  bpx(g, cx + 14, yb - 7, 3, 1, '#060509');
  for (let i = 0; i < 3; i++) bpx(g, cx + 13 + i * 2, yb - 6, 1, 6, '#1d1a24'); /* Fallgitter */
  /* Fenster: jedes entscheidet alle paar Sekunden neu, ob Licht brennt (fester Zufall, kein Flimmern) */
  SBG_WIN.forEach(([dx, dy], i) => {
    const lit = bhash(i, Math.floor((t + i * 3.7) / 9)) > 0.42;
    bpx(g, cx + dx, yb - dy, 1, 2, lit ? '#ffcf70' : '#08070c');
  });
  /* Rauch aus dem Bergfried */
  for (let k = 0; k < 5; k++) {
    const a = (t * 0.22 + k / 5) % 1;
    g.globalAlpha = 0.3 * (1 - a);
    bpx(g, cx + 4 + Math.sin(a * 5 + k) * 2 + a * 5, yb - 33 - a * 18, 2, 2, '#8a8494');
  }
  g.globalAlpha = 1;
  /* Banner am Türmchen: Stange, Tuch weht in einer Welle */
  bpx(g, cx - 1, yb - 49, 1, 7, '#3b3340');
  for (let j = 0; j < 7; j++) {
    const o = Math.round(Math.sin(t * 5 - j * 0.9) * (j / 4));
    bpx(g, cx + j, yb - 49 + o, 1, 3, j % 3 === 1 ? sbgFlag()[1] : sbgFlag()[0]);
  }
  /* Torfackeln */
  [cx + 11, cx + 19].forEach((x, i) => {
    bglow(g, x, yb - 9, 12, 0.7 + 0.3 * Math.sin(t * 8 + i * 2));
    bflame(g, x, yb - 7, t, i);
  });
  /* Weg vom Tor nach vorn */
  g.fillStyle = '#1c1820';
  for (let y = yb; y < H; y++) g.fillRect(Math.round(sbgPathX(G, (y - yb) / Math.max(1, H - yb))), y, 2, 1);
}
/* Weg: x-Stelle für p = 0 (Tor) bis 1 (unterer Bildrand) */
const sbgPathX = (G, p) => G.cx + 15 + Math.sin(p * 3) * 6 + p * 14;
/* Farben des Banners: die des zuletzt gespielten Volkes aus dem gespeicherten Feldzug (TS_FOLK, 42-tabscene-volk.js),
   sonst Rot und Gold. Der Spielstand wird höchstens alle zwei Sekunden nachgesehen. */
const SBG_FLAG = { t: -9, c: ['#b23a34', '#d9a441'] };
function sbgFlag() {
  const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (now - SBG_FLAG.t > 2) {
    SBG_FLAG.t = now;
    let c = ['#b23a34', '#d9a441'];
    try {
      const d = typeof saveInfo === 'function' ? saveInfo() : null,
        F = d && typeof TS_FOLK !== 'undefined' ? TS_FOLK[d.S.fac] : null;
      if (F) c = F.flag;
    } catch (e) {}
    SBG_FLAG.c = c;
  }
  return SBG_FLAG.c;
}
function sbgDraw(g, W, H, t, L) {
  /* Midjourney-Bild „start“ (42-streifen-bild.js); die Kleinigkeiten (Wache auf der Mauer, Reiter am Tor …) gehören
     zur gezeichneten Burg und ruhen dann */
  const bild = typeof sbStart === 'function' && sbStart(g, W, H, t);
  if (L) {
    L.ev = bild ? [] : SBG_EV;
    if (bild) L.cur = null;
  }
  if (bild) return;
  const G = sbgGeo(W, H);
  sbgSky(g, W, H);
  /* Sterne: funkeln langsam, jeder in seinem Takt */
  for (let i = 0, n = Math.round((W * H) / 420); i < n; i++) {
    const a = 0.35 + 0.35 * Math.sin(t * (0.6 + bhash(i, 3) * 1.4) + i);
    g.globalAlpha = Math.max(0.1, a);
    bpx(g, bhash(i, 1) * W, bhash(i, 2) * H * 0.62, 1, 1, '#e8e2d0');
  }
  g.globalAlpha = 1;
  /* Mond */
  /* Mond rechts über der Burg – oben stünde er hinter dem Titel */
  const mx = Math.round(W * 0.86),
    my = Math.round(H * 0.6);
  bglow(g, mx, my, 16, 0.18);
  [3, 5, 7, 7, 7, 5, 3].forEach((w, r) => bpx(g, mx - (w - 1) / 2, my - 3 + r, w, 1, '#e9e4cf'));
  bpx(g, mx - 1, my - 1, 2, 1, '#cfc9b2');
  bpx(g, mx + 1, my + 1, 1, 1, '#cfc9b2');
  /* drei Wolkenbänke ziehen langsam */
  for (let i = 0; i < 3; i++) {
    const w = 22 + i * 8,
      x = ((t * (0.7 + i * 0.3) + bhash(i, 9) * (W + 60)) % (W + 60)) - 40,
      y = Math.round(H * (0.2 + i * 0.13));
    g.globalAlpha = 0.5;
    bpx(g, x + 4, y, w - 10, 1, '#2c2c4a');
    bpx(g, x, y + 1, w, 2, '#2c2c4a');
    bpx(g, x + 6, y + 3, w - 14, 1, '#2c2c4a');
    g.globalAlpha = 1;
  }
  sbgRidge(g, W, H, G.y0 - 6, H * 0.07, 11, 9, '#2a2236');
  sbgRidge(g, W, H, G.y0 + 1, H * 0.04, 23, 6, '#1b1724');
  sbgCastle(g, W, H, t, G);
}
/* dunkler Rand über allem (nach den Kleinigkeiten), damit Titel und Menü lesbar bleiben */
function sbgVignette(g, W, H) {
  const gr = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.8);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
const SBG_EV = [
  {
    /* ein paar Raben ziehen über den Himmel */
    dur: 11,
    draw(g, W, H, p, s) {
      if (!s.n) (s.n = 2 + Math.floor(brand() * 3)), (s.y = H * (0.12 + brand() * 0.3)), (s.d = brand() < 0.5 ? 1 : -1);
      for (let i = 0; i < s.n; i++) {
        const x = s.d > 0 ? -10 + p * (W + 40) - i * 9 : W + 10 - p * (W + 40) + i * 9,
          y = s.y + Math.sin(p * 9 + i) * 3 + (i % 2) * 5;
        bspr(g, BSPR.rav[Math.floor(p * 60 + i) % 2], x, y, BPAL);
      }
    }
  },
  {
    /* Sternschnuppe */
    dur: 1.3,
    draw(g, W, H, p, s) {
      if (s.x == null) (s.x = W * (0.15 + brand() * 0.5)), (s.y = H * (0.05 + brand() * 0.2));
      for (let i = 0; i < 6; i++) {
        g.globalAlpha = (1 - p) * (1 - i / 6);
        bpx(g, s.x + p * 34 - i * 2, s.y + p * 16 - i, 1, 1, '#fff6d8');
      }
      g.globalAlpha = 1;
    }
  },
  {
    /* Wache mit Laterne geht die Mauer ab und wieder zurück */
    dur: 18,
    draw(g, W, H, p) {
      const G = sbgGeo(W, H),
        q = p < 0.5 ? p * 2 : 2 - p * 2,
        x = Math.round(G.cx - 25 + q * 14),
        y = G.yb - 15;
      bpx(g, x, y, 2, 3, '#07060a'); /* Kopf und Leib ragen über die Zinnen */
      bpx(g, x + (p < 0.5 ? 2 : -1), y - 2, 1, 5, '#07060a'); /* Speer */
      bpx(g, x + (p < 0.5 ? -1 : 2), y + 1, 1, 1, '#ffcf70'); /* Laterne */
    }
  },
  {
    /* Reiter mit Fackel kommt den Weg herauf und verschwindet im Tor */
    dur: 13,
    draw(g, W, H, p) {
      const G = sbgGeo(W, H),
        q = 1 - p,
        x = Math.round(sbgPathX(G, q)),
        y = Math.round(G.yb + q * (H - G.yb)) - 4;
      if (p > 0.97) return;
      bglow(g, x + 2, y - 2, 7, 0.6);
      bspr(g, ['..x.f', '.xxx.', 'xxxx.', Math.floor(p * 40) % 2 ? 'x..x.' : '.xx..'], x - 2, y, { x: '#07060a', f: '#ffb347' });
    }
  }
];
if (typeof burgLayer === 'function')
  burgLayer({
    cv: () =>
      SBG.cv && SBG.cv.isConnected && document.body.classList.contains('startOn') ? SBG.cv : null,
    px: w => Math.max(3, Math.min(5, Math.round(w / 125))),
    draw: sbgDraw,
    ev: SBG_EV,
    after: sbgVignette
  });
/* in den Startbildschirm einhängen (nach jedem Neuzeichnen von #startP aufgerufen) */
function sbgStart(host) {
  /* Server und Tests laden die Module ohne Browser (Attrappe statt DOM) */
  if (!host || typeof document === 'undefined' || typeof host.querySelector !== 'function') return;
  let cv = host.querySelector('canvas.stbg');
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'stbg';
    host.prepend(cv);
  }
  SBG.cv = cv;
  if (typeof burgKick === 'function') burgKick();
}
function sbgStop() {
  SBG.cv = null;
}
