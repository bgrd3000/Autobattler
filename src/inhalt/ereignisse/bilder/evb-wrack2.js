/* Autobattler · Bilder zur Hauptstory „Das Gold von Wrack“, Akt IV–VI (Fortsetzung von evb-wrack.js; Hintergründe
   wkbLager und Farben WKB_* dort). Doc: claude/story-bilder.md */

/* wk31 – Der Flüchtling aus dem Goldkreis: Caelis Vorr in verbrannter Priesterrobe am Lagerfeuer, der Turm flackert */
EVBILD.wk31 = {
  n: 'Der Flüchtling aus dem Goldkreis',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, true);
    evbFeuer(g, 90, 80, t);
    /* Caelis: weiß-goldene Robe mit Brandflecken */
    evbFig(g, 104, 84, { dir: -1, lang: 1, rock: '#d8d0b8', schatten: '#a89c80', saum: '#8a6a3a', haar: '#5a4a3a', arm: 'vor' });
    for (let i = 0; i < 5; i++) bpx(g, 102 + Math.floor(bhash(i, 8) * 7), 72 + Math.floor(bhash(i, 9) * 11), 2, 1, '#2a2018');
    /* Wache und Hauptmann hören zu */
    evbFig(g, 70, 84, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
    evbKrieger(g, 58, 82, t, 1, 0);
    /* das Prisma auf dem fernen Turm setzt ab und zu aus */
    if (Math.floor(t * 5) % 7 === 0) evbA(g, 155, 14, 10, 12, '#141830', 0.85);
  }
};

/* wk32 – Das Kodexexil: ein Beamter liest eine Liste, die bis zum Boden hängt; gestrichene Namen */
EVBILD.wk32 = {
  n: 'Das Kodexexil',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, false);
    /* Lagerzaun */
    for (let x = 0; x < W; x += 5) bpx(g, x, 62, 2, 8, '#5a3a22');
    bpx(g, 0, 64, W, 1, '#6a4a2a');
    evbFig(g, 96, 84, { dir: -1, lang: 1, rock: '#33384e', schatten: '#232636', saum: '#d9a441', hut: 'hoch', arm: 'vor', haar: '#6a6a70' });
    evbListe(g, 86, 70, 18);
    /* Namen werden gestrichen: ein roter Strich wandert die Liste hinab */
    const z = Math.floor(t * 2) % 8;
    for (let i = 0; i <= z; i++) bpx(g, 86, 72 + i * 2, 5, 1, '#c0443a');
    /* Ausrufer mit Glocke */
    evbFig(g, 118, 84, { dir: -1, rock: '#5a5060', schatten: '#3a3440', arm: 'hoch', ah: Math.floor(t * 4) % 2 ? -1 : 0 });
    bpx(g, 121, 66, 3, 3, '#d9a441');
    /* eine Gläserne am Zaun, eure Leute */
    evbFig(g, 150, 80, { dir: -1, lang: 1, rock: '#2f5e66', schatten: '#1f4048', saum: '#9fe0e8', haar: '#3a2a1c' });
    evbReihe(g, 40, 82, 3, 12, t, 1, {});
  }
};

/* wk33 – Die Häscher des Lichts: Priester reiten mit Laternen vorneweg – ihr Licht wirft keinen Schatten */
EVBILD.wk33 = {
  n: 'Die Häscher des Lichts',
  draw(g, W, H, t) {
    evbHimmel(g, W, 54, ['#10121e', '#181c2c', '#22263a', '#2e3044']);
    evbSterne(g, W, 30, t, 16);
    for (let i = 0; i < 9; i++) evbBaum(g, 3 + i * 23, 58, 24 + (i % 3) * 3, t, { c: '#141e18', l: '#1c2a20' });
    evbBoden(g, W, H, 58, '#1e2218', '#262a1e', '#2a3422');
    /* Reiter mit Laternen: weißes Pferd, Priester */
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 40 + Math.round(Math.sin(t + i) * 1),
        y = 82 - (i % 2) * 4,
        f = Math.floor(t * 5 + i) % 2;
      bpx(g, x, y - 10, 16, 6, '#d8d4c8');
      bpx(g, x + 14, y - 14, 4, 6, '#d8d4c8');
      bpx(g, x + 16, y - 15, 3, 2, '#c8c4b8');
      bpx(g, x - 1, y - 9, 2, 4, '#b8b4a8');
      for (const [lx, ph] of [[x + 1, f], [x + 4, 1 - f], [x + 11, f], [x + 14, 1 - f]]) bpx(g, lx, y - 4, 1, 4 - ph, '#b8b4a8');
      evbFig(g, x + 5, y - 9, { dir: 1, lang: 1, ...WKB_LICHT, arm: 'vor' });
      bglow(g, x + 13, y - 22, 16, 0.85);
      bpx(g, x + 12, y - 23, 2, 3, '#fff4c8');
    }
    /* Fußvolk dahinter */
    evbReihe(g, 6, 72, 4, 9, t, 1, WKB_FEIND);
  }
};

/* wk41 – Die Chronistin: Velra Kalt schleppt Bücher aus dem Archiv, eine Seite mit dem Plan der Ruinenstadt fällt */
EVBILD.wk41 = {
  n: 'Die Chronistin',
  draw(g, W, H, t) {
    evbRaum(g, W, H, 70);
    evbRegal(g, 8, 14, 40, 56);
    evbRegal(g, 152, 14, 40, 56);
    evbRegal(g, 56, 30, 24, 40);
    /* hohes Fenster mit Mondlicht */
    bpx(g, 100, 10, 16, 34, '#1a2040');
    bpx(g, 107, 10, 2, 34, '#2a2a36');
    bpx(g, 100, 26, 16, 1, '#2a2a36');
    for (let y = 44; y < 70; y++) evbA(g, 100 - (y - 44) * 0.4, y, 16 + (y - 44) * 0.8, 1, '#8aa0d0', 0.1);
    evbKerze(g, 140, 68, t, 1);
    /* Velra mit Bücherstapel */
    evbFig(g, 120, 86, { dir: -1, lang: 1, rock: '#4a3a5a', schatten: '#2e2440', saum: '#c8b48a', haar: '#d8d0c0', arm: 'vor' });
    for (let i = 0; i < 4; i++) bpx(g, 112 - (i % 2), 70 - i * 2, 7, 2, ['#7a2430', '#2a4a5a', '#5a4a2a', '#3a5a3a'][i]);
    /* fallende Seite mit dem Plan einer Ruine */
    const p = (t * 0.4) % 1,
      sx = 108 - p * 30 + Math.sin(p * 12) * 3,
      sy = 66 + p * 18;
    bpx(g, sx, sy, 8, 6, '#e8dcc0');
    bpx(g, sx + 1, sy + 1, 6, 1, '#7a6a50');
    bpx(g, sx + 2, sy + 2, 1, 3, '#7a6a50');
    bpx(g, sx + 5, sy + 3, 1, 2, '#7a6a50');
  }
};

/* wk42 – Der Name der Stadt: die älteste Chronik, die erste Seite herausgerissen, Kerze daneben */
EVBILD.wk42 = {
  n: 'Der Name der Stadt',
  draw(g, W, H, t) {
    bpx(g, 0, 0, W, H, '#1a1410');
    bpx(g, 0, 56, W, H - 56, '#3a2614');
    for (let x = 0; x < W; x += 13) bpx(g, x, 56, 1, H - 56, '#2a1c10');
    bglow(g, 150, 40, 60, 0.6);
    /* aufgeschlagenes Buch */
    const bx = 50,
      by = 44;
    bpx(g, bx - 2, by + 2, 104, 30, '#5a2a20');
    bpx(g, bx, by, 48, 30, '#e8dcc0');
    bpx(g, bx + 52, by, 48, 30, '#e8dcc0');
    bpx(g, bx + 48, by, 4, 30, '#b8a888');
    /* linke Seite: nur Reste einer herausgerissenen Seite am Falz */
    for (let y = by; y < by + 30; y += 2) bpx(g, bx + 44 + Math.floor(bhash(y, 3) * 3), y, 4, 2, '#d8ccb0');
    bpx(g, bx, by, 44, 30, '#3a2a1c');
    /* rechte Seite: Schrift, oben eine Zeile in Rot */
    bpx(g, bx + 56, by + 3, 30, 2, '#7a2430');
    for (let y = by + 8; y < by + 28; y += 3) bpx(g, bx + 56, y, 20 + Math.floor(bhash(y, 1) * 18), 1, '#5a5048');
    evbKerze(g, 162, 44, t, 0);
    bpx(g, 158, 44, 9, 2, '#8a6238');
    /* Feder und Staub im Licht */
    bpx(g, 30, 60, 10, 1, '#e8e0d0');
    for (let i = 0; i < 6; i++) evbA(g, Math.floor((bhash(i, 4) * 120 + t * 2) % 200), Math.floor(bhash(i, 6) * 50), 1, 1, '#ffe9a8', 0.5);
  }
};

/* wk43 – Die Kodexwache: vor dem Archiv steht Velra Kalt, die Kodexwache marschiert mit dem Zeichen der Fülle */
EVBILD.wk43 = {
  n: 'Die Kodexwache',
  draw(g, W, H, t) {
    evbHimmel(g, W, 54, ['#2a3048', '#3a4058', '#5a5a6a', '#7a6e6a']);
    evbHalle(g, 14, 56, 70, 34, { zeichen: EVB_ZEICHEN.liste });
    bpx(g, 36, 50, 12, 20, '#2a1e14');
    bpx(g, 0, 70, W, H - 70, '#6a6070');
    for (let x = 0; x < W; x += 8) for (let y = 71; y < H; y += 4) bpx(g, x + ((y / 4) % 2) * 4, y, 7, 3, '#7a7080');
    /* Velra vor der Tür */
    evbFig(g, 40, 84, { dir: 1, lang: 1, rock: '#4a3a5a', schatten: '#2e2440', saum: '#c8b48a', haar: '#d8d0c0', arm: 'vor' });
    /* Kodexwache in Grau, dahinter das Heer im Grün der Fülle */
    evbReihe(g, 96, 82, 3, 12, t, -1, { rock: '#4a4a58', schatten: '#2e2e3a', saum: '#d9a441', hut: 'hoch', geht: 1 });
    evbReihe(g, 136, 78, 5, 11, t, -1, { ...WKB_FUELLE, geht: 1 });
    evbFahne(g, 186, 40, 36, t, '#3e6a3a', false, EVB_ZEICHEN.fuelle);
  }
};

/* wk51 – Die Illusionskammer: Grinhilda in einem Raum, dessen Wände euer Lager von oben zeigen */
EVBILD.wk51 = {
  n: 'Die Illusionskammer',
  draw(g, W, H, t) {
    evbRaum(g, W, H, 68, { wand: '#1e1a2a', a: '#24203a', b: '#201c30', boden: '#2a1e2a' });
    /* drei Wandbilder: Lager von oben, leicht schimmernd */
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 62,
        y = 10;
      bpx(g, x - 2, y - 2, 48, 38, '#6a4a9a');
      bpx(g, x, y, 44, 34, '#3a4a2a');
      for (let i = 0; i < 6; i++) evbP(g, x + 4 + (i % 3) * 13, y + 5 + Math.floor(i / 3) * 14, 6, 6, '#9c2f2c');
      for (let i = 0; i < 8; i++) bpx(g, x + Math.floor(bhash(i, k) * 40 + t * 3 * (i % 2 ? 1 : -1) + 44) % 44, y + Math.floor(bhash(k, i) * 32), 1, 1, '#d8c8a8');
      bpx(g, x + 20, y + 15, 3, 3, '#f08a2c');
      evbA(g, x, y + Math.floor(t * 10 + k * 7) % 34, 44, 1, '#c9a8f0', 0.35);
    }
    /* Grinhilda auf einem Stuhl, Schleier, Kerzen */
    bpx(g, 92, 68, 16, 4, '#5a2a4a');
    bpx(g, 92, 56, 3, 16, '#5a2a4a');
    evbFig(g, 98, 84, { dir: -1, lang: 1, rock: '#6a2a6a', schatten: '#4a1a4a', saum: '#d9a441', hut: 'schleier', kc: '#9a6aa8', arm: 'vor' });
    evbKerze(g, 70, 84, t, 1);
    evbKerze(g, 130, 84, t, 2);
    evbFig(g, 150, 86, { p: evbP, dir: -1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
  }
};

/* wk52 – Der Spiegelprinz: Solipsar betrachtet nur sein Bild im polierten Schild eures Hauptmanns */
EVBILD.wk52 = {
  n: 'Der Spiegelprinz',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, false);
    /* euer Hauptmann hält den Schild hoch */
    evbFig(g, 70, 86, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm', arm: 'vor' });
    bpx(g, 78, 62, 12, 16, '#b0b4be');
    bpx(g, 79, 63, 10, 14, '#d8dce4');
    /* im Schild: das Gesicht des Prinzen, schimmert */
    bpx(g, 82, 66, 4, 4, '#e8d0b8');
    bpx(g, 82, 65, 4, 1, '#f0f0f8');
    evbA(g, 79, 63 + (Math.floor(t * 6) % 14), 10, 1, '#ffffff', 0.6);
    /* Solipsar: silberweiß, Krone, ein Hand-Spiegel, Gefolge mit Lächeln-Zeichen */
    evbFig(g, 98, 86, { dir: -1, lang: 1, rock: '#d8dce8', schatten: '#a8acc0', saum: '#c9a8f0', haar: '#f0f0f8', arm: 'vor' });
    bpx(g, 98, 68, 4, 1, '#d9a441');
    bpx(g, 98, 67, 1, 1, '#f0c860');
    bpx(g, 101, 67, 1, 1, '#f0c860');
    for (let i = 0; i < 3; i++) {
      const x = 120 + i * 12;
      evbFig(g, x, 84, { dir: -1, lang: 1, rock: '#e8e0d8', schatten: '#b8b0a8', saum: '#c9a8f0', hut: 'kapuze', kc: '#c8c0b8' });
      EVB_ZEICHEN.laecheln(g, x - 1, 70);
    }
    if (Math.floor(t * 2) % 4 === 0) bglow(g, 84, 70, 10, 0.4);
  }
};

/* wk53 – Der Krieg der Häuser: euer Lager zwischen den Speichern der Waage und der Fülle, ein fremdes Heer rückt an */
EVBILD.wk53 = {
  n: 'Der Krieg der Häuser',
  draw(g, W, H, t) {
    evbHimmel(g, W, 50, ['#3a2a3a', '#5a3a40', '#7a4a40', '#9a5a3a']);
    evbWrack(g, 40, 160, 46, t, { c: '#3a2a38', l: '#4a3a48', tx: 100, top: 6 });
    evbBoden(g, W, H, 50, '#4a4030', '#5a5038', '#5a6034');
    /* zwei Speicher */
    for (const [x, z, c] of [[4, EVB_ZEICHEN.waage, '#7a2430'], [150, EVB_ZEICHEN.fuelle, '#3e6a3a']]) {
      bpx(g, x, 36, 46, 30, '#6a5040');
      for (let r = 0; r < 10; r++) bpx(g, x - 2 + r, 26 + r, 50 - 2 * r, 1, '#4a3020');
      for (let k = 0; k < 4; k++) bpx(g, x + 4 + k * 11, 44, 6, 8, '#2a1e14');
      evbBanner(g, x + 19, 32, t, c, z, x);
    }
    evbZelt(g, 78, 72, 18, 12, '#9c2f2c', '#6e2420');
    evbZelt(g, 98, 74, 18, 12, '#9c2f2c', '#6e2420');
    evbReihe(g, 64, 88, 4, 12, t, 1, {});
    /* das gekaufte Heer drängt von rechts */
    evbReihe(g, 150, 86, 4, 11, t, -1, { ...WKB_FUELLE, geht: 1 });
    /* Funken / Feuerpfeile über den Speichern */
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.8 + i * 0.33) % 1;
      bflame(g, 150 - p * 100, 30 + Math.sin(p * Math.PI) * -12 + 14, t, i);
    }
  }
};
