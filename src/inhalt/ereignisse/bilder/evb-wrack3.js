/* Autobattler · Bilder zur Hauptstory „Das Gold von Wrack“, Akt VII–X (Fortsetzung von evb-wrack.js; Hintergründe
   wkbLager und Farben WKB_* dort). Doc: claude/story-bilder.md */

/* Gasse der Unterstadt: Fachwerk links und rechts, Pflaster; nacht = dunkler */
function wkbGasse(g, W, H, t, nacht) {
  evbHimmel(g, W, 70, nacht ? ['#0e1020', '#161a2e', '#1e2238', '#262a40'] : ['#4a4a5a', '#6a6470', '#8a7a70', '#a08a70']);
  evbWrack(g, 30, 170, 52, t, { c: nacht ? '#1c1c32' : '#4a4658', l: nacht ? '#2a2a44' : '#5e5a6e', tx: 100, top: 2 });
  /* Häuser der Gasse in der Tiefe */
  for (let x = 40; x < 160; x += 12) {
    const h = 14 + Math.floor(bhash(x, 2) * 8);
    bpx(g, x, 70 - h, 11, h, nacht ? '#2a2430' : '#6a5a50');
    for (let r = 0; r < 5; r++) bpx(g, x + r, 70 - h - 5 + r, 11 - 2 * r, 1, nacht ? '#3a2228' : '#5a3a2a');
    if (bhash(x, Math.floor(t * 0.3)) > 0.35) bpx(g, x + 4, 70 - h + 4, 3, 3, '#e8b04a');
  }
  for (const [x0, dir] of [[0, 1], [W - 44, -1]]) {
    bpx(g, x0, 18, 44, 52, nacht ? '#3a2e28' : '#8a7050');
    for (let y = 22; y < 70; y += 12) bpx(g, x0, y, 44, 2, '#3a2614');
    for (let x = x0 + 4; x < x0 + 44; x += 10) bpx(g, x, 18, 2, 52, '#3a2614');
    for (let i = 0; i < 4; i++) {
      const wx = x0 + 6 + (i % 2) * 22,
        wy = 26 + Math.floor(i / 2) * 22;
      bpx(g, wx, wy, 6, 6, bhash(i + x0, Math.floor(t * 0.3)) > 0.3 ? '#e8b04a' : '#2a1e14');
    }
    for (let r = 0; r < 8; r++) bpx(g, x0 + (dir > 0 ? 0 : r), 10 + r, 44 - r, 1, '#4a2a22');
  }
  bpx(g, 0, 70, W, H - 70, nacht ? '#3a3640' : '#6a6070');
  for (let x = 0; x < W; x += 6) for (let y = 71; y < H; y += 3) bpx(g, x + ((y / 3) % 2) * 3, y, 5, 2, nacht ? '#423e48' : '#7a7080');
}

/* wk61 – Das Lächeln im Lager: ein Fremder zahlt euren Leuten Lohn, am Kragen ein Lächeln; Saria mit gefälschten Papieren */
EVBILD.wk61 = {
  n: 'Das Lächeln im Lager',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, false);
    /* Zahlmeister der Bruderschaft mit Beutel, Münzen wandern */
    evbFig(g, 92, 84, { dir: -1, lang: 1, rock: '#e8e0d8', schatten: '#b8b0a8', saum: '#c9a8f0', hut: 'kapuze', kc: '#c8c0b8', arm: 'vor' });
    EVB_ZEICHEN.laecheln(g, 91, 71);
    for (let i = 0; i < 2; i++) evbWurf(g, 84, 74, 70, 74, (t * 0.9 + i * 0.5) % 1);
    /* das Regiment mit neuen Klingen und Lächeln am Kragen */
    for (let i = 0; i < 4; i++) {
      const x = 30 + i * 11,
        y = 82 + (i % 2) * 4;
      evbKrieger(g, x, y, t, 1, i);
      bpx(g, x + 1, y - 13, 3, 1, '#e8e0d0');
      if (Math.floor(t * 3 + i) % 4 === 0) bpx(g, x + 5, y - 29, 1, 2, '#ffffff');
    }
    /* Saria Velm mit einem Stapel Papiere */
    evbFig(g, 140, 84, { dir: -1, lang: 1, rock: '#6a3a2a', schatten: '#4a2a1c', saum: '#c0443a', haar: '#c0602a', arm: 'vor' });
    for (let i = 0; i < 3; i++) bpx(g, 132 - i, 72 - i * 2, 6, 2, '#e8dcc0');
  }
};

/* wk62 – Der Siegelring: ein Bote kniet mit einer Truhe Gold – sie gehört euch, wenn ihr verliert */
EVBILD.wk62 = {
  n: 'Der Siegelring',
  draw(g, W, H, t) {
    /* im Zelt: Stoffbahnen, Laterne */
    bpx(g, 0, 0, W, 70, '#4a3a2c');
    for (let x = 0; x < W; x += 16) bpx(g, x, 0, 3, 70, '#3a2c20');
    for (let r = 0; r < 12; r++) bpx(g, 0, r, W, 1, r % 3 ? '#3a2c20' : '#5a4636');
    evbP(g, 30, 14, 14, 22, '#9c2f2c');
    evbP(g, 30, 34, 14, 2, '#d9a441');
    bpx(g, 0, 70, W, H - 70, '#4a3a28');
    bglow(g, 100, 18, 40, 0.6);
    bpx(g, 98, 12, 5, 7, '#d9a441');
    bflame(g, 100, 18, t, 0);
    /* Kartentisch */
    bpx(g, 20, 62, 50, 4, '#6a4a2c');
    bpx(g, 24, 66, 3, 14, '#4a3420');
    bpx(g, 62, 66, 3, 14, '#4a3420');
    bpx(g, 26, 59, 30, 3, '#e8dcc0');
    /* Hauptmann, der Bote kniet mit der Truhe */
    evbFig(g, 84, 86, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
    evbFig(g, 124, 88, { dir: -1, rock: '#3e6a3a', schatten: '#2a4a28', saum: '#d9a441', hut: 'kapuze', kc: '#2a4a28', arm: 'vor' });
    bpx(g, 98, 76, 18, 10, '#5a3a20');
    bpx(g, 99, 72, 16, 4, '#d9a441');
    for (let i = 0; i < 3; i++) if (bhash(i, Math.floor(t * 4)) > 0.5) bpx(g, 101 + i * 5, 71, 1, 1, '#ffffff');
    /* der Siegelring groß im Bild: Zeichen der Fülle, glänzt */
    const rx = 160,
      ry = 28;
    bpx(g, rx - 8, ry - 8, 17, 17, '#d9a441');
    bpx(g, rx - 6, ry - 6, 13, 13, '#8a5a1c');
    bpx(g, rx - 4, ry - 4, 9, 9, '#3e6a3a');
    EVB_ZEICHEN.fuelle(g, rx - 2, ry - 3);
    if (Math.floor(t * 2) % 3 === 0) bglow(g, rx - 5, ry - 5, 10, 0.6);
  }
};

/* wk63 – Die Nacht der Fälligkeit: unter vollem Mond steht das Heer des Hauses der Waage vor eurem Lager */
EVBILD.wk63 = {
  n: 'Die Nacht der Fälligkeit',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, true);
    bglow(g, 60, 16, 26, 0.25);
    for (let r = 0; r < 12; r++) {
      const w = Math.round(2 * Math.sqrt(36 - (r - 5.5) ** 2));
      bpx(g, 60 - w / 2, 10 + r, w, 1, '#e8e4d0');
    }
    bpx(g, 57, 13, 3, 2, '#c8c4b0');
    bpx(g, 62, 17, 2, 2, '#c8c4b0');
    evbReihe(g, 100, 84, 7, 13, t, -1, WKB_WAAGE);
    evbFahne(g, 186, 46, 34, t, '#7a2430', false, EVB_ZEICHEN.waage);
    /* ein Schreiber hält das Schuldbuch hoch */
    evbFig(g, 84, 86, { dir: -1, lang: 1, rock: '#2a2a36', schatten: '#1a1a24', saum: '#d9a441', hut: 'hoch', arm: 'hoch' });
    bpx(g, 85, 64, 6, 6, '#e8dcc0');
    bpx(g, 85, 64, 6, 1, '#7a2430');
    evbReihe(g, 24, 84, 3, 12, t, 1, {});
  }
};

/* wk71 – Der Sturm auf die Kontore: die Menge stürmt das Kontor, will Brot statt Gold; Münzen lösen sich auf */
EVBILD.wk71 = {
  n: 'Der Sturm auf die Kontore',
  draw(g, W, H, t) {
    evbHimmel(g, W, 50, ['#4a3a3a', '#6a4a40', '#8a5a40']);
    evbHalle(g, 50, 100, 68, 40, { zeichen: EVB_ZEICHEN.muenze, c: '#a09890', d: '#6a645e', l: '#c8c0b8' });
    bpx(g, 0, 68, W, H - 68, '#6a6070');
    for (let x = 0; x < W; x += 8) for (let y = 69; y < H; y += 4) bpx(g, x + ((y / 4) % 2) * 4, y, 7, 3, '#7a7080');
    /* Wachen auf den Stufen */
    evbReihe(g, 84, 74, 3, 14, t, 1, { rock: '#d8d0b8', schatten: '#a89c80', saum: '#d9a441' });
    /* die Menge: viele, wackeln, Fäuste und Brote hoch */
    for (let i = 0; i < 12; i++) {
      const x = 6 + i * 16 + (i % 2) * 4,
        y = 86 + (i % 3),
        hoch = Math.floor(t * 3 + i) % 2;
      evbFig(g, x, y, { dir: x < 100 ? 1 : -1, rock: ['#6a5a3a', '#5a4a5a', '#4a5a4a', '#7a4a3a'][i % 4], schatten: '#3a3028', arm: 'hoch', ah: hoch ? -1 : 0, haar: ['#3a2a1c', '#8a6a3a', '#2a2a2a'][i % 3] });
      if (i % 3 === 0) bpx(g, x + (x < 100 ? 4 : -1), y - 19 + (hoch ? -1 : 0), 3, 2, '#c89a5a');
    }
    /* Münzen, die sich in der Luft auflösen */
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.6 + i / 6) % 1;
      evbMuenze(g, 40 + i * 22, 60 - p * 30, 1 - p);
    }
  }
};

/* wk72 – Die Hüterinnen greifen ein: verschleierte Flammenhüterinnen treten mit Feuer in den Händen zwischen die Menge */
EVBILD.wk72 = {
  n: 'Die Hüterinnen greifen ein',
  draw(g, W, H, t) {
    wkbGasse(g, W, H, t, true);
    for (let i = 0; i < 3; i++) evbHueterin(g, 74 + i * 20, 84 - (i % 2) * 2, t, i < 1 ? -1 : 1, { arm: 'hoch' });
    /* die Menge weicht zurück */
    for (let i = 0; i < 4; i++) {
      evbFig(g, 8 + i * 12, 88 - (i % 2), { dir: 1, rock: ['#6a5a3a', '#5a4a5a', '#4a5a4a', '#7a4a3a'][i], arm: 'vor' });
      evbFig(g, 150 + i * 12, 88 - (i % 2), { dir: -1, rock: ['#4a5a4a', '#7a4a3a', '#6a5a3a', '#5a4a5a'][i], arm: 'vor' });
    }
    /* Funken über der Gasse */
    for (let i = 0; i < 8; i++) bpx(g, 70 + Math.floor(bhash(i, 1) * 60), Math.floor(60 - ((t * 12 + bhash(i, 2) * 40) % 40)), 1, 1, '#ffd27a');
  }
};

/* wk73 – Die Lichtgarde: ein Heer in weißen Mänteln marschiert auf die Barrikaden der Unterstadt */
EVBILD.wk73 = {
  n: 'Die Lichtgarde',
  draw(g, W, H, t) {
    wkbGasse(g, W, H, t, false);
    /* Barrikade aus Karren, Fässern, Brettern */
    bpx(g, 10, 70, 60, 12, '#4a3420');
    for (let i = 0; i < 6; i++) bpx(g, 12 + i * 10, 62 - (i % 2) * 4, 8, 10 + (i % 2) * 4, ['#6a4a2a', '#5a3a20', '#7a5a32'][i % 3]);
    bpx(g, 20, 56, 30, 2, '#6a4a2a');
    bpx(g, 48, 50, 2, 14, '#4a3420');
    evbFahne(g, 48, 40, 12, t, '#c0443a', false);
    for (let i = 0; i < 3; i++) evbFern(g, 20 + i * 14, 60, { rock: '#5a4a3a', dir: 1 });
    /* die Lichtgarde in Weiß */
    evbReihe(g, 104, 86, 7, 12, t, -1, { rock: '#ece8dc', schatten: '#bcb6a4', saum: '#d9a441', geht: 1 });
    evbFahne(g, 186, 40, 34, t, '#ece8dc', false, EVB_ZEICHEN.flamme);
  }
};

/* wk81 – Gesandte aus Kaalth: die Kommune vor den Mauern, ihre Gesandten tragen Listen; ein Gildenbote bietet Gold */
EVBILD.wk81 = {
  n: 'Gesandte aus Kaalth',
  draw(g, W, H, t) {
    evbHimmel(g, W, 60, ['#3a3a50', '#5a5060', '#8a6a60', '#b08060']);
    evbWrack(g, 0, W, 44, t, { tx: 40, top: 4, c: '#3a3650', l: '#4e4a66' });
    evbMauer(g, 0, 90, 40, 60);
    evbBoden(g, W, H, 60, '#4a4430', '#5a5438', '#5a6034');
    /* Lager der Kommune rechts, rote Zelte, Fahne mit Liste */
    evbZelt(g, 120, 66, 18, 12, '#8a2a2a', '#5a1a1a');
    evbZelt(g, 146, 64, 18, 12, '#8a2a2a', '#5a1a1a');
    evbZelt(g, 172, 66, 20, 13, '#8a2a2a', '#5a1a1a');
    evbFahne(g, 140, 38, 30, t, '#8a2a2a', false, EVB_ZEICHEN.liste);
    /* Gesandte der Kommune mit Listen, euer Hauptmann in der Mitte, Bote der Gilden mit Gold */
    for (let i = 0; i < 2; i++) {
      evbFig(g, 120 + i * 12, 88, { dir: -1, rock: '#8a2a2a', schatten: '#5a1a1a', saum: '#e8dcc0', hut: 'kapuze', kc: '#5a1a1a', arm: 'vor' });
      evbListe(g, 112 + i * 12, 76, 8);
    }
    evbFig(g, 96, 88, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
    evbFig(g, 72, 88, { dir: 1, lang: 1, rock: '#33384e', schatten: '#232636', saum: '#d9a441', hut: 'hoch', arm: 'vor' });
    bpx(g, 79, 75, 5, 4, '#d9a441');
    if (Math.floor(t * 3) % 2) bpx(g, 80, 74, 1, 1, '#ffffff');
  }
};

/* wk82 – Hunger in der Unterstadt: nachts fliegen Brote mit Zetteln über die Mauer zu Leuten mit vollen Geldbeuteln */
EVBILD.wk82 = {
  n: 'Hunger in der Unterstadt',
  draw(g, W, H, t) {
    evbHimmel(g, W, 40, ['#0e1020', '#161a2e', '#1e2238']);
    evbSterne(g, W, 24, t, 20);
    evbMauer(g, 0, W, 30, 70, { a: '#34343f', b: '#3c3c4a', d: '#28282f' });
    bpx(g, 0, 70, W, H - 70, '#2e2a30');
    /* Brote im Bogen über die Mauer, mit weißem Zettel */
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.5 + i / 3) % 1,
        x = 40 + i * 50 + p * 20,
        y = 24 + p * 60 - Math.sin(p * Math.PI) * 20;
      bpx(g, x, y, 5, 3, '#c89a5a');
      bpx(g, x + 1, y, 3, 1, '#e0b878');
      bpx(g, x + 2, y + 1, 2, 1, '#f0ece0');
    }
    /* Hungernde mit Geldbeuteln, ein Kind */
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 36,
        y = 88;
      evbFig(g, x, y, { dir: i % 2 ? -1 : 1, rock: ['#5a4a3a', '#4a4a5a', '#5a4a4a'][i % 3], schatten: '#2a2428', arm: 'hoch', haar: '#3a2a1c' });
      bpx(g, x + (i % 2 ? 4 : -2), y - 8, 3, 3, '#a8803a');
      bpx(g, x + (i % 2 ? 4 : -2), y - 9, 3, 1, '#d9a441');
    }
    bpx(g, 104, 82, 3, 6, '#5a4a3a');
    bpx(g, 104, 79, 3, 3, '#d9a67a');
    /* Wache mit Fackel oben auf der Mauer */
    evbFig(g, 150, 30, { dir: 1, rock: '#4a4a58', schatten: '#2e2e3a', hut: 'helm' });
    bglow(g, 156, 12, 12, 0.6);
    bflame(g, 156, 14, t, 2);
  }
};

/* wk83 – Die Mauern von Wrack: Sturm mit Leitern, Feuer auf der Mauer */
EVBILD.wk83 = {
  n: 'Die Mauern von Wrack',
  draw(g, W, H, t) {
    evbHimmel(g, W, 40, ['#2a1a1a', '#4a2a20', '#7a3a24', '#a05028']);
    evbWrack(g, 0, W, 34, t, { tx: 120, top: 0, c: '#2a1e22', l: '#3a2a2e' });
    evbMauer(g, 0, W, 30, 66);
    evbTor(g, 150, 18, 44, 66, t);
    evbBoden(g, W, H, 66, '#3a3020', '#4a3a26', '#4a4a2a');
    /* Leitern */
    for (const lx of [30, 80, 112]) {
      for (let y = 28; y < 70; y++) {
        bpx(g, lx + Math.floor((70 - y) / 6), y, 1, 1, '#5a3a20');
        bpx(g, lx + 5 + Math.floor((70 - y) / 6), y, 1, 1, '#5a3a20');
        if (y % 4 === 0) bpx(g, lx + Math.floor((70 - y) / 6), y, 6, 1, '#5a3a20');
      }
    }
    /* Kletterer und Verteidiger */
    evbFig(g, 34, 56 - (Math.floor(t * 2) % 2) * 2, { dir: 1, rock: '#8a2a2a', schatten: '#5a1a1a', hut: 'kapuze', kc: '#5a1a1a', arm: 'hoch' });
    evbFig(g, 30, 28, { dir: -1, rock: '#5a5e6a', schatten: '#3a3e48', hut: 'helm', arm: 'vor' });
    evbFig(g, 116, 28, { dir: -1, rock: '#5a5e6a', schatten: '#3a3e48', hut: 'helm', arm: 'hoch' });
    /* Sturmreihe der Kommune und euer Heer */
    evbReihe(g, 10, 86, 5, 12, t, 1, { rock: '#8a2a2a', schatten: '#5a1a1a', saum: '#e8dcc0', hut: 'kapuze', kc: '#5a1a1a', geht: 1 });
    evbReihe(g, 90, 88, 5, 12, t, 1, { geht: 1 });
    /* Feuer auf der Mauer, Pfeile */
    for (const [fx, k] of [[60, 0], [100, 1], [170, 2]]) {
      bglow(g, fx, 26, 14, 0.7);
      bflame(g, fx, 28, t, k);
      bflame(g, fx + 3, 28, t, k + 3);
    }
    for (let i = 0; i < 4; i++) {
      const p = (t * 1.5 + i / 4) % 1;
      bpx(g, 40 + i * 40 + p * 10, 20 + p * 50, 1, 3, '#3a2a1c');
    }
  }
};

/* wk91 – Die sechste Hüterin: sechs Hüterinnen um die Flamme im Turm; der Teil der sechsten flackert */
EVBILD.wk91 = {
  n: 'Die sechste Hüterin',
  draw(g, W, H, t) {
    bpx(g, 0, 0, W, H, '#14121e');
    /* Prismenfenster, bunte Lichtflecken */
    for (let k = 0; k < 5; k++) {
      const x = 14 + k * 40;
      bpx(g, x, 6, 12, 26, '#1e1c2c');
      for (let r = 0; r < 4; r++) bpx(g, x + 2, 8 + r * 6, 8, 5, EVB_PRISMA[(k + r + Math.floor(t)) % EVB_PRISMA.length]);
    }
    bpx(g, 0, 70, W, H - 70, '#2a2636');
    for (let x = 0; x < W; x += 10) bpx(g, x, 70, 1, H - 70, '#201c2c');
    evbBecken(g, 100, 70, t, 1.5);
    /* sechs Teile der Flamme: der sechste (rechts) flackert und setzt aus */
    const aus = Math.floor(t * 6) % 5 === 0;
    if (!aus) {
      bflame(g, 108, 60, t, 7);
      evbA(g, 106, 52, 5, 8, '#c9a8f0', 0.4);
    } else bpx(g, 108, 58, 1, 1, '#6a5a7a');
    /* sechs Hüterinnen im Halbkreis; die sechste mit gesenktem Arm, abgewandt */
    const P = [[40, 88], [58, 84], [76, 80], [124, 80], [142, 84]];
    P.forEach(([x, y], i) => evbHueterin(g, x, y, t, x < 100 ? 1 : -1, { arm: 'vor', flamme: false }));
    evbHueterin(g, 162, 88, t, 1, { arm: null, flamme: false, kc: '#c8bce0' });
  }
};

/* wk92 – Wer darf es wissen?: Aurum-Khars Gesicht aus Münzen am Himmel; Saria, Velra und die Hüterin darunter */
EVBILD.wk92 = {
  n: 'Wer darf es wissen?',
  draw(g, W, H, t) {
    evbHimmel(g, W, H, ['#0c0a14', '#14101c', '#1e1620', '#2a1c20']);
    /* Gesicht aus Münzen: Umriss, zwei Augen, Mund */
    const cx = 100,
      cy = 32,
      puls = 0.55 + 0.3 * Math.sin(t * 1.5);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      evbMuenze(g, cx + Math.cos(a) * 34 - 1, cy + Math.sin(a) * 24 - 1, puls * (0.6 + 0.4 * bhash(i, Math.floor(t * 4))));
    }
    for (const ex of [-12, 10]) {
      bglow(g, cx + ex, cy - 6, 10, 0.5 * puls);
      bpx(g, cx + ex - 3, cy - 7, 7, 3, '#f0c860');
      bpx(g, cx + ex, cy - 7, 1, 3, '#1a1010');
    }
    for (let i = 0; i < 9; i++) evbMuenze(g, cx - 16 + i * 4, cy + 10 + Math.round(Math.sin(i / 2.6) * 2), puls);
    /* Dächer der Stadt */
    evbWrack(g, 0, W, 72, t, { tx: 186, top: 40, c: '#1a141c', l: '#261c26' });
    bpx(g, 0, 72, W, H - 72, '#1a141c');
    /* drei Frauen auf dem Dach: Saria (rot), Velra (violett), die Hüterin */
    evbFig(g, 60, 88, { dir: 1, lang: 1, rock: '#6a3a2a', schatten: '#4a2a1c', saum: '#c0443a', haar: '#c0602a', arm: 'hoch' });
    evbFig(g, 98, 88, { dir: 1, lang: 1, rock: '#4a3a5a', schatten: '#2e2440', saum: '#c8b48a', haar: '#d8d0c0', arm: 'vor' });
    bpx(g, 104, 77, 3, 2, '#c89a5a');
    evbHueterin(g, 136, 88, t, -1, { arm: 'vor', kc: '#c8bce0' });
  }
};

/* wk93 – Der Prismatische Turm: Schlacht am Fuß des Turms, das Prisma lodert, dahinter atmet der Gott */
EVBILD.wk93 = {
  n: 'Der Prismatische Turm',
  draw(g, W, H, t) {
    evbHimmel(g, W, H, ['#1a0e14', '#2a141a', '#3e1c1c', '#5a2a1c']);
    /* Schatten des Gottes atmet hinter dem Turm */
    const a = 0.18 + 0.1 * Math.sin(t * 1.2);
    for (let r = 0; r < 30; r++) evbA(g, 100 - (40 - r), 6 + r, (40 - r) * 2, 1, '#d9a441', a * (r / 30));
    evbA(g, 86, 18, 6, 3, '#f0c860', a * 3);
    evbA(g, 108, 18, 6, 3, '#f0c860', a * 3);
    /* der Turm, groß */
    for (let y = 14; y < 70; y++) {
      const w = y < 30 ? 7 : y < 50 ? 11 : 15;
      bpx(g, 100 - Math.floor(w / 2), y, w, 1, '#3a3450');
    }
    bpx(g, 100, 16, 1, 54, '#5a5276');
    for (let y = 22; y < 66; y += 8) bpx(g, 97, y, 7, 1, '#e8b04a');
    evbPrisma(g, 99, 4, t, 1.6);
    for (let i = 0; i < 6; i++) bflame(g, 94 + i * 2, 70 - ((i * 7) % 9), t, i);
    evbBoden(g, W, H, 68, '#3a2a22', '#4a3428', '#4a3a26');
    /* zwei Heere prallen aufeinander */
    evbReihe(g, 10, 86, 6, 12, t, 1, { geht: 1 });
    evbReihe(g, 112, 86, 6, 13, t, -1, { rock: '#8a7a3a', schatten: '#5a4a24', saum: '#f0c860', geht: 1 });
    /* Gold regnet, flackert */
    for (let i = 0; i < 10; i++) evbMuenze(g, Math.floor(bhash(i, 3) * W), Math.floor((bhash(i, 4) * 60 + t * 10) % 70), bhash(i, Math.floor(t * 6)) > 0.3 ? 1 : 0.2);
  }
};
