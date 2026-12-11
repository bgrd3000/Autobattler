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
  },
  fuelle(g, x, y) {
    bpx(g, x, y + 1, 2, 2, '#6a9a3a');
    bpx(g, x + 1, y + 3, 3, 2, '#d9a441');
    bpx(g, x + 3, y + 1, 2, 2, '#c0443a');
    bpx(g, x + 2, y + 5, 2, 1, '#d9a441');
  },
  laecheln(g, x, y) {
    bpx(g, x, y + 2, 1, 1, '#e8e0d0');
    bpx(g, x + 4, y + 2, 1, 1, '#e8e0d0');
    bpx(g, x + 1, y + 3, 3, 1, '#e8e0d0');
  },
  liste(g, x, y) {
    bpx(g, x, y, 5, 6, '#e8dcc0');
    for (let r = 1; r < 6; r += 2) bpx(g, x + 1, y + r, 3, 1, '#7a2430');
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
function evbKrieger(g, x, y, t, dir, k = 0, o = {}) {
  const P = o.rock ? bpx : evbP,
    rock = o.rock || '#9c2f2c',
    sch = o.schatten || '#6e2420',
    saum = o.saum || '#d9a441',
    f = o.geht ? Math.floor(t * 4 + k) % 2 : 0;
  evbFig(g, x, y, { p: P, dir, rock, schatten: sch, saum, hut: o.hut || 'helm', f, kc: o.kc });
  const sx = dir > 0 ? x + 5 : x - 2;
  if (o.waffe !== 'keine') {
    bpx(g, sx, y - 27, 1, 25, '#4a3a28');
    bpx(g, sx, y - 29, 1, 2, '#c8ccd4');
  }
  P(g, dir > 0 ? x - 3 : x + 4, y - 12, 3, 6, rock);
  P(g, dir > 0 ? x - 3 : x + 4, y - 10, 3, 1, saum);
}
/* Reihe von Kriegern (Heer): n Mann ab x, Abstand d, zwei Glieder versetzt */
function evbReihe(g, x, y, n, d, t, dir, o = {}) {
  for (let i = 0; i < n; i++) evbKrieger(g, x + i * d + (i % 2) * 2, y + (i % 2) * 5, t, dir, i, o);
}
/* Fahne an Stange; c Grund, z Zeichen (EVB_ZEICHEN), eigene = Farben des Volkes */
function evbFahne(g, x, y, h, t, c, eigene, z) {
  bpx(g, x, y, 1, h, '#2a2018');
  const P = eigene ? evbP : bpx;
  for (let j = 0; j < 10; j++) {
    const yy = y + 1 + Math.round(Math.sin(t * 4 - j * 0.7) * (j / 6));
    P(g, x + 1 + j, yy, 1, 7, j % 4 === 2 && eigene ? '#d9a441' : c);
  }
  if (z) z(g, x + 3, y + 1 + Math.round(Math.sin(t * 4 - 2) * 0.4));
}
/* Boden mit Grasbüscheln; y = Oberkante */
function evbBoden(g, W, H, y, c = '#3a3a2a', d = '#4a4a32', gras = '#55603a') {
  bpx(g, 0, y, W, H - y, c);
  for (let x = 0; x < W; x += 2) bpx(g, x, y + (x % 4 ? 0 : 1), 1, 1, d);
  for (let i = 0; i < 30; i++) bpx(g, Math.floor(bhash(i, 31) * W), y + 2 + Math.floor(bhash(i, 33) * (H - y - 3)), 1, 2, gras);
}
/* Hügelkette am Horizont */
function evbHuegel(g, W, y, c, a = 3, f = 0.05) {
  for (let x = 0; x < W; x++) bpx(g, x, y + Math.round(Math.sin(x * f + a) * a + Math.sin(x * f * 2.6) * 1.5), 1, 30, c);
}
/* Baum: Stamm, Krone aus Klecksen; kahl = Winter */
function evbBaum(g, x, base, h, t, o = {}) {
  bpx(g, x, base - h, 2, h, o.stamm || '#3a2a1c');
  if (o.kahl) {
    bpx(g, x - 3, base - h + 2, 3, 1, o.stamm || '#3a2a1c');
    bpx(g, x + 2, base - h + 4, 3, 1, o.stamm || '#3a2a1c');
    return;
  }
  const c = o.c || '#2e4a2a',
    l = o.l || '#3e5e34';
  for (let i = 0; i < 7; i++) {
    const dx = Math.round((bhash(x, i) - 0.5) * 10),
      dy = Math.round(bhash(i, x) * 8),
      w = Math.round(Math.sin(t * 1.3 + x + i) * 0.6);
    bpx(g, x - 3 + dx + w, base - h - 5 + dy, 7, 5, c);
    bpx(g, x - 2 + dx + w, base - h - 5 + dy, 4, 1, l);
  }
}
/* zerbrochene Säule (Ruinen im Splitterwald) */
function evbRuine(g, x, base, h, o = {}) {
  const c = o.c || '#6a6a78',
    d = o.d || '#4a4a58';
  bpx(g, x - 1, base - 2, 7, 2, d);
  bpx(g, x, base - h, 5, h - 2, c);
  bpx(g, x + 3, base - h, 2, h - 2, d);
  bpx(g, x, base - h - 1, 2, 1, c);
  bpx(g, x + 2, base - h + 1, 1, 2, d);
}
/* Säulenhalle von vorn: Giebel, Säulen, Stufen; x, Breite w, Fuß base, Höhe h */
function evbHalle(g, x, w, base, h, o = {}) {
  const c = o.c || '#8a8494',
    d = o.d || '#5e5a6a',
    l = o.l || '#b0a8b8';
  bpx(g, x, base - h, w, h, o.innen || '#2a2634');
  const n = Math.max(3, Math.floor(w / 9));
  for (let i = 0; i <= n; i++) {
    const sx = x + Math.round((i * (w - 4)) / n);
    bpx(g, sx, base - h + 4, 4, h - 6, c);
    bpx(g, sx + 3, base - h + 4, 1, h - 6, d);
    bpx(g, sx - 1, base - h + 4, 6, 1, l);
  }
  bpx(g, x - 2, base - h, w + 4, 4, c);
  bpx(g, x - 2, base - h + 3, w + 4, 1, d);
  const gh = Math.round(w / 6);
  for (let r = 0; r < gh; r++) bpx(g, x - 2 + Math.round((r * (w / 2 + 2)) / gh), base - h - gh + r, w + 4 - 2 * Math.round((r * (w / 2 + 2)) / gh), 1, r === gh - 1 ? d : c);
  bpx(g, x - 4, base - 2, w + 8, 2, d);
  bpx(g, x - 3, base - 3, w + 6, 1, c);
  if (o.zeichen) o.zeichen(g, x + Math.round(w / 2) - 2, base - h - gh + 1);
}
/* verschleierte Flammenhüterin (lang, weiß-gold, Schleier) */
function evbHueterin(g, x, y, t, dir = 1, o = {}) {
  evbFig(g, x, y, { dir, lang: 1, rock: o.rock || '#ece4d0', schatten: '#bfb294', saum: '#d9a441', hut: 'schleier', kc: o.kc || '#f4efe2', arm: o.arm || 'hoch', haut: '#d9b090' });
  if (o.flamme !== false) {
    const hx = dir > 0 ? x + 4 : x - 1;
    bglow(g, hx, y - 19, 8, 0.7);
    bflame(g, hx, y - 17, t, x);
  }
}
/* großes Feuerbecken mit heiliger Flamme */
function evbBecken(g, x, y, t, k = 1) {
  bglow(g, x, y - 8, 26 * k, 0.9);
  bpx(g, x - 6, y - 4, 13, 3, '#8a6238');
  bpx(g, x - 5, y - 1, 11, 1, '#5a3a22');
  bpx(g, x - 1, y, 3, 4, '#5a3a22');
  for (let i = -2; i <= 2; i++) bflame(g, x + i * 2, y - 4, t, i + 5);
  bflame(g, x, y - 7, t, 9);
  bpx(g, x, y - 10 - (Math.floor(t * 8) % 2), 1, 2, '#ffe08a');
}
/* Fernkampf-Hilfen: fliegende Münze im Bogen (p 0..1) */
function evbWurf(g, x0, y0, x1, y1, p, a = 1) {
  const x = x0 + (x1 - x0) * p,
    y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 14;
  evbMuenze(g, x, y, a);
}
/* Innenraum: Wand aus Quadern, Boden aus Dielen */
function evbRaum(g, W, H, boden, o = {}) {
  bpx(g, 0, 0, W, boden, o.wand || '#2a2a36');
  for (let r = 0; r * 6 < boden; r++)
    for (let k = -1; k * 12 < W; k++) bpx(g, k * 12 + (r % 2 ? 6 : 0) + 1, r * 6 + 1, 11, 5, bhash(r, k + 3) < 0.5 ? o.a || '#32323f' : o.b || '#2e2e3a');
  bpx(g, 0, boden, W, H - boden, o.boden || '#3a2a1c');
  for (let x = 0; x < W; x += 9) bpx(g, x, boden, 1, H - boden, '#2a1e14');
  bpx(g, 0, boden, W, 1, '#4a3622');
}
/* Bücherregal */
function evbRegal(g, x, y, w, h) {
  bpx(g, x, y, w, h, '#3a2614');
  for (let r = y + 2; r < y + h - 2; r += 7) {
    for (let bx = x + 2; bx < x + w - 2; bx += 2) {
      const c = ['#7a2430', '#2a4a5a', '#5a4a2a', '#3a5a3a', '#6a5a7a'][Math.floor(bhash(bx, r) * 5)];
      bpx(g, bx, r + Math.floor(bhash(r, bx) * 2), 2, 5 - Math.floor(bhash(r, bx) * 2), c);
    }
    bpx(g, x + 1, r + 5, w - 2, 1, '#5a3a20');
  }
}
/* Kerze mit Schein */
function evbKerze(g, x, y, t, k = 0) {
  bglow(g, x, y - 3, 10, 0.55);
  bpx(g, x - 1, y - 2, 2, 3, '#efe6d0');
  bflame(g, x, y - 2, t, k);
}
/* Schriftrolle/Liste, die bis zum Boden hängt */
function evbListe(g, x, y, len) {
  bpx(g, x, y, 6, len, '#e8dcc0');
  bpx(g, x + 5, y, 1, len, '#c0b090');
  for (let r = y + 2; r < y + len - 1; r += 2) bpx(g, x + 1, r, 2 + Math.floor(bhash(r, x) * 3), 1, '#5a5048');
  bpx(g, x - 1, y - 1, 8, 2, '#c0a070');
}
/* Wagen mit Plane und Ochse (Karawane); c = Farbe der Plane */
function evbWagen(g, x, base, t, c = '#c8b48a', dir = 1) {
  bpx(g, x, base - 8, 18, 4, '#5a3a22');
  for (let r = 0; r < 6; r++) bpx(g, x + 1 + (r < 2 ? 1 : 0), base - 14 + r, 16 - (r < 2 ? 2 : 0), 1, c);
  bpx(g, x + 2, base - 14, 1, 6, '#00000033');
  for (const wx of [x + 2, x + 13]) {
    bpx(g, wx, base - 5, 4, 4, '#3a2614');
    bpx(g, wx + 1, base - 4, 2, 2, '#6a4a2a');
  }
  /* Ochse */
  const ox = dir > 0 ? x + 20 : x - 12;
  bpx(g, ox, base - 8, 9, 5, '#6a4a32');
  bpx(g, ox + (dir > 0 ? 8 : -2), base - 9, 3, 4, '#5a3c28');
  bpx(g, ox + (dir > 0 ? 9 : -2), base - 10, 1, 1, '#d8d0c0');
  const f = Math.floor(t * 3) % 2;
  bpx(g, ox + 1, base - 3, 1, 3 - f, '#3a2818');
  bpx(g, ox + 7, base - 3, 1, 2 + f, '#3a2818');
  bpx(g, dir > 0 ? x + 18 : x - 3, base - 7, 3, 1, '#4a3a28');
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
