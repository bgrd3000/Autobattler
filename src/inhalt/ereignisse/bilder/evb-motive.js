/* Autobattler · Bausteine für die Ereignisbilder (kern/ui/42-ev-bild.js, Doc claude/story-bilder.md).
   Alles in Bildpunkten einer Leinwand von 200 × 90, Fußpunkt unten. Werkzeug aus 47-burg.js (bpx, bhash, bglow, bflame).
   evbP: Farbe des eigenen Heeres über die Farbtafel des Volkes (42-tabscene-volk.js, Schlüssel wie in den Bildstreifen:
   '#9c2f2c' Banner/Kleidung, '#d9a441' Gold, '#8a8e98' Helm …). Neue Bausteine hier, Szenen in evb-<sage>.js. */
const evbP = (g, x, y, w, h, c) => (typeof tpx === 'function' ? tpx : bpx)(g, x, y, w, h, c);
/* halb durchsichtig (Licht, Schleier, Strahlen) */
const evbA = (g, x, y, w, h, c, a) => {
  g.globalAlpha = Math.max(0, Math.min(1, a));
  bpx(g, x, y, w, h, c);
  g.globalAlpha = 1;
};
/* Himmel in Bändern; zwischen zwei Bändern eine Zeile Schachbrett (Pixel-Verlauf) */
function evbHimmel(g, W, H, F) {
  const n = F.length,
    b = Math.ceil(H / n);
  for (let i = 0; i < n; i++) {
    bpx(g, 0, i * b, W, b, F[i]);
    if (i + 1 < n) for (let x = (i % 2); x < W; x += 2) bpx(g, x, (i + 1) * b - 1, 1, 1, F[i + 1]);
  }
}
/* Sterne, einige funkeln; h = bis zu welcher Höhe */
function evbSterne(g, W, h, t, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = Math.floor(bhash(i, 7) * W),
      y = Math.floor(bhash(i, 11) * h),
      on = bhash(i, Math.floor(t * 1.5 + i)) > 0.15;
    if (on) bpx(g, x, y, 1, 1, bhash(i, 3) < 0.2 ? '#fff4c8' : '#b8c0dc');
  }
}
/* Prisma auf der Turmspitze: wechselt langsam durch die Farben des Lichts */
const EVB_PRISMA = ['#f0c860', '#ffe9a8', '#9fe0e8', '#c9a8f0', '#f0a0b8', '#ffd27a'];
function evbPrisma(g, x, y, t, k = 1) {
  const i = Math.floor(t * 1.2) % EVB_PRISMA.length,
    c = EVB_PRISMA[i],
    d = EVB_PRISMA[(i + 2) % EVB_PRISMA.length];
  bglow(g, x + 1, y + 3, 14 * k, 0.55 + 0.15 * Math.sin(t * 3));
  bpx(g, x + 1, y, 1, 1, '#fff8e0');
  bpx(g, x, y + 1, 3, 1, c);
  bpx(g, x - 1, y + 2, 5, 2, c);
  bpx(g, x + 2, y + 2, 2, 2, d);
  bpx(g, x, y + 4, 3, 1, d);
  bpx(g, x + 1, y + 5, 1, 1, c);
  bpx(g, x, y + 2, 1, 1, '#ffffff');
}
/* Wrack von fern: Säulenhallen, Fachwerk, Kuppeln, der Prismatische Turm (tx); unten bei base, Fenster flackern warm.
   c = Grundfarbe, l = Lichtkante */
function evbWrack(g, x0, x1, base, t, o = {}) {
  const c = o.c || '#262640',
    l = o.l || '#3a3a5a',
    win = o.win || '#e8b04a',
    tx = o.tx == null ? Math.round((x0 + x1) * 0.62) : o.tx;
  /* Häuserreihe: abwechselnd Halle mit Giebel und Säulen, Fachwerkhaus mit Spitzdach, Kuppel */
  let x = x0,
    i = 0;
  while (x < x1) {
    const art = Math.floor(bhash(i, 21) * 3),
      w = art === 0 ? 14 : art === 1 ? 8 : 10,
      h = art === 0 ? 12 : art === 1 ? 14 + Math.floor(bhash(i, 4) * 6) : 10;
    if (art === 0) {
      /* Säulenhalle */
      bpx(g, x, base - h, w, h, c);
      for (let r = 0; r < 4; r++) bpx(g, x + r, base - h - 4 + r, w - 2 * r, 1, c);
      bpx(g, x + 4, base - h - 3, w - 8, 1, l);
      for (let s = x + 1; s < x + w - 1; s += 3) bpx(g, s, base - h + 2, 1, h - 2, l);
    } else if (art === 1) {
      /* Fachwerkhaus mit Spitzdach */
      bpx(g, x, base - h, w, h, c);
      for (let r = 0; r < w / 2; r++) bpx(g, x + r, base - h - w / 2 + r, w - 2 * r, 1, c);
      bpx(g, x, base - h + 3, w, 1, l);
      bpx(g, x + 3, base - h, 1, h, l);
      for (let k = 0; k < 2; k++) {
        const on = bhash(i * 3 + k, Math.floor(t * 0.4 + k)) > 0.25;
        if (on) bpx(g, x + 1 + k * 4, base - h + 5, 2, 2, win);
      }
    } else {
      /* Kuppelbau */
      bpx(g, x, base - h, w, h, c);
      for (let r = 0; r < 4; r++) bpx(g, x + 1 + r, base - h - 4 + r, w - 2 - 2 * r, 1, c);
      bpx(g, x + w / 2 - 1, base - h - 6, 1, 2, l);
      if (bhash(i, Math.floor(t * 0.5)) > 0.3) bpx(g, x + 3, base - h + 4, 1, 2, win);
    }
    x += w + 1;
    i++;
  }
  /* Prismatischer Turm: schlank, nach oben schmaler, mit Lichtfugen */
  const top = o.top == null ? 6 : o.top;
  for (let y = top + 6; y < base; y++) {
    const w = y < top + 20 ? 3 : y < top + 34 ? 5 : 7;
    bpx(g, tx - Math.floor(w / 2), y, w, 1, c);
  }
  bpx(g, tx, top + 8, 1, base - top - 8, l);
  for (let y = top + 12; y < base - 4; y += 8) bpx(g, tx - 1, y, 3, 1, win);
  evbPrisma(g, tx - 1, top, t, o.k || 1);
}
/* Mauer mit Zinnen von x0 bis x1, Krone bei top, Fuß bei base; Steine mit festem Zufall */
function evbMauer(g, x0, x1, top, base, o = {}) {
  const a = o.a || '#4a4a5c',
    b = o.b || '#55566a',
    d = o.d || '#383848';
  bpx(g, x0, top, x1 - x0, base - top, a);
  for (let r = 0; top + 2 + r * 4 < base; r++)
    for (let k = -1; x0 + k * 7 < x1; k++) {
      const x = x0 + k * 7 + (r % 2 ? 3 : 0);
      bpx(g, x, top + 2 + r * 4, 6, 3, bhash(r, k + 9) < 0.5 ? b : a);
      bpx(g, x, top + 5 + r * 4, 6, 1, d);
    }
  for (let x = x0; x < x1; x += 6) bpx(g, x, top - 3, 4, 3, b);
  bpx(g, x0, top, x1 - x0, 1, '#6a6b80');
}
/* offenes Tor in der Mauer: Bogen mit warmem Licht dahinter, hochgezogenes Fallgitter */
function evbTor(g, x, w, top, base, t) {
  const h = base - top;
  bpx(g, x - 2, top - 2, w + 4, h + 2, '#2e2e3c');
  for (let y = top; y < base; y++) {
    const r = y - top,
      ein = r < w / 2 ? Math.round(w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (w / 2 - r) ** 2))) : 0;
    bpx(g, x + ein, y, w - 2 * ein, 1, y < top + h * 0.5 ? '#c98a3a' : '#e8b04a');
  }
  bglow(g, x + w / 2, base - 4, w * 0.9, 0.7 + 0.1 * Math.sin(t * 2));
  for (let s = x + 2; s < x + w - 1; s += 3) bpx(g, s, top + 1, 1, 4, '#2a2a30');
  bpx(g, x + 1, top + 4, w - 2, 1, '#2a2a30');
  /* Torbogen-Steine */
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (k / 6);
    bpx(g, Math.round(x + w / 2 - 1 - Math.cos(a) * (w / 2 + 1)), Math.round(top + w / 2 - 1 - Math.sin(a) * (w / 2 + 1)), 2, 2, '#6a6b80');
  }
}
/* hängendes Banner an der Mauer: Grund c, Zeichen z (Funktion g, x, y), schwingt leicht */
function evbBanner(g, x, y, t, c, z, k = 0) {
  bpx(g, x - 1, y, 9, 1, '#2a2018');
  for (let r = 0; r < 14; r++) {
    const dx = Math.round(Math.sin(t * 1.6 + k + r * 0.3) * (r / 14));
    bpx(g, x + dx, y + 1 + r, 7, 1, c);
  }
  const dx = Math.round(Math.sin(t * 1.6 + k + 4) * 0.8);
  bpx(g, x + dx, y + 15, 3, 1, c);
  bpx(g, x + 4 + dx, y + 15, 3, 1, c);
  bpx(g, x + dx, y + 1, 1, 14, '#00000033');
  if (z) z(g, x + 1, y + 4);
}
/* Zeichen der Gilden für Banner (5 × 6) */
const EVB_ZEICHEN = {
  waage(g, x, y) {
    bpx(g, x + 2, y, 1, 6, '#d9a441');
    bpx(g, x, y + 1, 5, 1, '#d9a441');
    bpx(g, x, y + 2, 1, 2, '#f0c860');
    bpx(g, x + 4, y + 2, 1, 2, '#f0c860');
    bpx(g, x + 1, y + 5, 3, 1, '#d9a441');
  },
  muenze(g, x, y) {
    bpx(g, x + 1, y, 3, 1, '#d9a441');
    bpx(g, x, y + 1, 5, 3, '#d9a441');
    bpx(g, x + 1, y + 4, 3, 1, '#d9a441');
    bpx(g, x + 2, y + 1, 1, 3, '#8a5a1c');
    bpx(g, x + 1, y + 1, 1, 1, '#ffe9a8');
  },
  flamme(g, x, y) {
    bpx(g, x + 2, y, 1, 1, '#ffe08a');
    bpx(g, x + 1, y + 1, 3, 3, '#f08a2c');
    bpx(g, x + 2, y + 2, 1, 2, '#ffe08a');
    bpx(g, x, y + 4, 5, 2, '#d9a441');
  }
};
/* Figur, etwa 18 hoch: (x, y) = links am Kopf, Fußpunkt; o = { haut, haar, rock, schatten, saum, hut, dir, lang, beine,
   arm: 'vor' | 'hoch' | null, ah: Armhöhe-Versatz, f: Schritt 0/1, p: Farbfunktion (evbP für das eigene Heer) } */
function evbFig(g, x, y, o = {}) {
  const P = o.p || bpx,
    dir = o.dir || 1,
    R = (dx, dy, w, h, c) => P(g, x + (dir > 0 ? dx : 3 - dx - w), y + dy, w, h, c),
    rock = o.rock || '#5a4a3a',
    sch = o.schatten || '#3e3428',
    haut = o.haut || '#d9a67a';
  /* Beine oder langes Gewand */
  if (o.lang) {
    R(-1, -7, 6, 6, rock);
    R(-2, -3, 8, 2, rock);
    R(-2, -7, 1, 6, sch);
    if (o.saum) R(-2, -2, 8, 1, o.saum);
    R(-1, -1, 2, 1, '#1a1614');
    R(3, -1, 2, 1, '#1a1614');
  } else {
    const b = o.beine || '#3a3230';
    R(-0, -6, 2, o.f ? 5 : 6, b);
    R(2, -6, 2, o.f ? 6 : 5, b);
    R(-1, o.f ? -2 : -1, 2, 1, '#1a1614');
    R(2, o.f ? -1 : -2, 3, 1, '#1a1614');
  }
  /* Rumpf */
  R(-1, -13, 6, 6, rock);
  R(-1, -13, 1, 6, sch);
  R(-1, -8, 6, 1, o.saum || sch);
  /* hinterer Arm */
  R(-2, -12, 1, 4, sch);
  /* Kopf */
  R(0, -17, 4, 4, haut);
  R(3, -16, 1, 1, '#1a1614');
  R(0, -17, 4, 1, o.haar || '#3a2a1c');
  R(0, -16, 1, 2, o.haar || '#3a2a1c');
  R(1, -13, 3, 1, haut);
  /* Kopfbedeckung */
  const hut = o.hut;
  if (hut === 'hoch') {
    R(-1, -18, 6, 1, '#1e1c24');
    R(0, -22, 4, 4, '#1e1c24');
    R(0, -19, 4, 1, '#d9a441');
  } else if (hut === 'kapuze') {
    R(-1, -18, 5, 2, o.kc || sch);
    R(-1, -16, 1, 3, o.kc || sch);
    R(0, -18, 4, 1, o.kc || rock);
  } else if (hut === 'helm') {
    R(-1, -18, 6, 2, '#8a8e98');
    R(0, -19, 4, 1, '#b0b4be');
    R(4, -16, 1, 1, '#8a8e98');
  } else if (hut === 'schleier') {
    R(-1, -18, 6, 6, o.kc || '#e8e0d0');
    R(3, -16, 1, 1, '#1a1614');
  }
  /* vorderer Arm */
  const ah = o.ah || 0;
  if (o.arm === 'vor') {
    R(4, -12, 1, 2, rock);
    R(4, -11 + ah, 3, 1, rock);
    R(7, -11 + ah, 1, 1, haut);
  } else if (o.arm === 'hoch') {
    R(4, -14, 1, 3, rock);
    R(4, -16 + ah, 1, 2, haut);
  } else {
    R(4, -12, 1, 4, rock);
    R(4, -8, 1, 1, haut);
  }
}
/* Figur in der Ferne, etwa 9 hoch: Kapuze/Kopf, Gewand; (x, y) = links, Fußpunkt */
function evbFern(g, x, y, o = {}) {
  const P = o.p || bpx,
    rock = o.rock || '#5a4a3a';
  P(g, x, y - 6, 3, 5, rock);
  P(g, x - 1, y - 2, 5, 2, rock);
  P(g, x, y - 6, 1, 6, o.schatten || '#3e3428');
  bpx(g, x, y - 8, 3, 2, o.kc || o.haut || '#d9a67a');
  bpx(g, x + (o.dir < 0 ? 0 : 2), y - 7, 1, 1, o.haut || '#d9a67a');
}
/* Krieger des eigenen Heeres: Helm, Speer, Schild in den Farben des Volkes */
function evbKrieger(g, x, y, t, dir, k = 0) {
  const f = Math.floor(t * 4 + k) % 2;
  evbFig(g, x, y, { p: evbP, dir, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm', f: 0 });
  const sx = dir > 0 ? x + 5 : x - 2;
  bpx(g, sx, y - 27 + f * 0, 1, 25, '#4a3a28');
  bpx(g, sx, y - 29, 1, 2, '#c8ccd4');
  evbP(g, dir > 0 ? x - 3 : x + 4, y - 12, 3, 6, '#9c2f2c');
  evbP(g, dir > 0 ? x - 3 : x + 4, y - 10, 3, 1, '#d9a441');
}
/* Münze 3 × 3; a = Deckkraft (flackernde Münzen) */
function evbMuenze(g, x, y, a = 1) {
  evbA(g, x, y, 3, 3, '#d9a441', a);
  evbA(g, x, y, 1, 1, '#ffe9a8', a);
  evbA(g, x + 2, y + 2, 1, 1, '#8a5a1c', a);
}
/* Zelt, Fuß bei base, Spitze h darüber; Farbe über das Volk */
function evbZelt(g, x, base, w, h, c, s) {
  for (let r = 0; r < h; r++) {
    const ww = Math.max(1, Math.round((w * (r + 1)) / h)),
      xx = x + Math.round((w - ww) / 2);
    evbP(g, xx, base - h + r, ww, 1, c);
    evbP(g, xx, base - h + r, Math.ceil(ww / 3), 1, s);
  }
  bpx(g, x + Math.floor(w / 2) - 1, base - Math.round(h * 0.45), 3, Math.round(h * 0.45), '#1a1410');
  bpx(g, x + Math.floor(w / 2), base - h - 3, 1, 3, '#4a3a28');
}
/* Lagerfeuer mit Schein */
function evbFeuer(g, x, y, t) {
  bglow(g, x, y - 3, 22, 0.8 + 0.15 * Math.sin(t * 7));
  bpx(g, x - 3, y, 7, 1, '#3a2a1c');
  bpx(g, x - 2, y - 1, 5, 1, '#5a3a22');
  bflame(g, x, y - 1, t, 0);
  bflame(g, x - 2, y, t, 1);
  bflame(g, x + 2, y, t, 2);
}
