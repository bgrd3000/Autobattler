/* Autobattler · Bilder zur Hauptstory „Das Gold von Wrack“ (inhalt/ereignisse/33-saga-wrack.js). Doc: claude/story-bilder.md
   Je Kapitel-Karte ein Eintrag in EVBILD; Bausteine aus evb-motive.js. Leinwand 200 × 90. */

/* wk01 – Vor den Toren von Wrack: Schreibpult der Ordinalisten vor dem offenen Tor, euer Heer kommt von rechts */
EVBILD.wk01 = {
  n: 'Vor den Toren von Wrack',
  draw(g, W, H, t) {
    evbHimmel(g, W, 46, ['#191b30', '#232643', '#34304f', '#503c55', '#7a5150', '#a86c48']);
    evbSterne(g, W, 22, t, 18);
    evbWrack(g, 0, W, 46, t, { tx: 132, top: 4, c: '#2e2c48', l: '#4a4668' });
    evbMauer(g, 0, W, 44, 68);
    evbTor(g, 88, 22, 48, 68, t);
    evbBanner(g, 58, 44, t, '#7a2430', EVB_ZEICHEN.waage, 0);
    evbBanner(g, 136, 44, t, '#2a4a5a', EVB_ZEICHEN.muenze, 2);
    /* Boden und Straße zum Tor */
    bpx(g, 0, 68, W, H - 68, '#3a3a2a');
    for (let x = 0; x < W; x += 2) bpx(g, x, 68 + (x % 4 ? 0 : 1), 1, 1, '#4a4a32');
    for (let y = 68; y < H; y++) {
      const w = 22 + (y - 68) * 2.6,
        x = 99 - w / 2;
      bpx(g, x, y, w, 1, '#6a5a40');
      if (y % 3 === 0) bpx(g, x + ((y * 7) % Math.max(1, Math.floor(w))), y, 2, 1, '#7a6a4c');
    }
    /* Grasbüschel */
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(bhash(i, 31) * W),
        y = 70 + Math.floor(bhash(i, 33) * 18);
      if (Math.abs(x - 99) > 12 + (y - 68) * 1.4) bpx(g, x, y, 1, 2, '#55603a');
    }
    /* Schreibpult: schräges Pult, aufgeschlagenes Register, Tintenfass, Kerze */
    const px = 70,
      py = 80;
    bpx(g, px + 2, py - 10, 2, 10, '#4a3420');
    bpx(g, px + 10, py - 10, 2, 10, '#4a3420');
    bpx(g, px, py - 12, 14, 2, '#6a4a2c');
    bpx(g, px, py - 13, 14, 1, '#8a6238');
    bpx(g, px + 1, py - 15, 6, 2, '#efe6d0');
    bpx(g, px + 7, py - 15, 6, 2, '#e2d8c0');
    bpx(g, px + 7, py - 15, 1, 2, '#9a8e78');
    for (let i = 0; i < 4; i++) bpx(g, px + 2 + (i % 2) * 6, py - 15 + (i > 1 ? 1 : 0), 3, 1, '#5a5048');
    bpx(g, px + 12, py - 16, 2, 2, '#1a1a2a');
    bpx(g, px + 13, py - 19, 1, 3, '#e8e0d0');
    bglow(g, px - 1, py - 18, 12, 0.6);
    bpx(g, px - 2, py - 16, 2, 3, '#efe6d0');
    bflame(g, px - 1, py - 16, t, 3);
    /* Beamter der Ordinalisten: dunkles Gewand, Goldsaum, hoher Hut; stempelt alle paar Sekunden */
    const st = t % 3.2,
      ah = st > 2.6 && st < 2.9 ? -3 : st >= 2.9 ? 0 : -1;
    evbFig(g, px - 6, py, { dir: 1, lang: 1, rock: '#33384e', schatten: '#232636', saum: '#d9a441', hut: 'hoch', haar: '#6a6a70', arm: 'vor', ah });
    bpx(g, px + 1, py - 13 + ah, 2, 2, '#9c2f2c');
    if (st >= 2.9 && st < 3.1) bpx(g, px + 1, py - 14, 3, 1, '#c0443a');
    /* euer Heer von rechts: Hauptmann am Pult, dahinter die Rotte mit Fahne */
    evbFig(g, px + 22, py, { p: evbP, dir: -1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm', arm: 'vor' });
    for (let i = 0; i < 6; i++) {
      const x = 126 + i * 11 + (i % 2) * 3,
        y = 76 + (i % 2) * 6;
      evbKrieger(g, x, y, t, -1, i);
    }
    /* Fahne des Heeres */
    const fx = 150,
      fy = 50;
    bpx(g, fx, fy, 1, 32, '#2a2018');
    for (let j = 0; j < 10; j++) {
      const yy = fy + 1 + Math.round(Math.sin(t * 4 - j * 0.7) * (j / 6));
      evbP(g, fx - 1 - j, yy, 1, 6, j % 4 === 2 ? '#d9a441' : '#9c2f2c');
    }
  }
};

/* wk22 – Yema Sol: Nacht im Lager, die Gläserne richtet ihr Prisma auf die Soldtruhe – im Strahl flackern die Münzen */
EVBILD.wk22 = {
  n: 'Yema Sol',
  draw(g, W, H, t) {
    evbHimmel(g, W, H, ['#0e1020', '#141830', '#1c2140', '#262a4a', '#2e2e4e']);
    evbSterne(g, W, 40, t, 34);
    /* Wrack in der Ferne links, der Turm glimmt */
    for (let x = 0; x < W; x++) bpx(g, x, 54 + Math.round(Math.sin(x * 0.05) * 2 + Math.sin(x * 0.13) * 1), 1, 10, '#1a1c30');
    evbWrack(g, 4, 62, 54, t, { c: '#20203a', l: '#2c2c48', tx: 30, top: 24, k: 0.6 });
    /* Boden */
    bpx(g, 0, 62, W, H - 62, '#22261e');
    for (let i = 0; i < 40; i++) bpx(g, Math.floor(bhash(i, 41) * W), 63 + Math.floor(bhash(i, 43) * 26), 2, 1, '#2c3226');
    /* Zelte und Feuer */
    evbZelt(g, 66, 66, 22, 14, '#9c2f2c', '#6e2420');
    evbZelt(g, 150, 64, 18, 12, '#9c2f2c', '#6e2420');
    evbZelt(g, 176, 66, 22, 15, '#9c2f2c', '#6e2420');
    evbFeuer(g, 50, 74, t);
    /* zwei Luminarchen kommen mit Laternen von hinten rechts */
    const lx = 186 - ((t * 1.5) % 30);
    for (let i = 0; i < 2; i++) {
      const x = Math.round(lx + i * 6),
        y = 65 + i;
      evbFern(g, x, y, { dir: -1, rock: '#e8e0c8', schatten: '#b8ac90', kc: '#d8cfb4', haut: '#c8966a' });
      bglow(g, x - 2, y - 6, 8, 0.6 + 0.1 * Math.sin(t * 6 + i));
      bpx(g, x - 2, y - 6, 1, 2, '#ffe08a');
    }
    /* Soldtruhe, offen, voller Münzen */
    const cx = 124,
      cy = 84;
    bpx(g, cx, cy - 8, 22, 8, '#5a3a20');
    bpx(g, cx, cy - 8, 22, 1, '#8a6238');
    bpx(g, cx, cy - 5, 22, 1, '#3a2614');
    bpx(g, cx + 10, cy - 6, 2, 3, '#d9a441');
    bpx(g, cx, cy - 16, 22, 6, '#4a2e18');
    bpx(g, cx, cy - 16, 22, 1, '#7a5230');
    bpx(g, cx + 1, cy - 10, 20, 2, '#c8902c');
    /* Strahl aus dem Prisma: ein Fächer in den Farben des Lichts */
    const ox = 104,
      oy = 66,
      puls = 0.22 + 0.08 * Math.sin(t * 5);
    for (let s = 0; s < 5; s++)
      for (let k = 0; k <= 22; k++) {
        const x = ox + k,
          y = oy + Math.round((k * (2 + s * 1.6)) / 10) - 1;
        evbA(g, x, y, 1, 1, EVB_PRISMA[s], puls + 0.1 * (k / 22));
      }
    /* Münzen: außerhalb des Strahls ruhig, im Strahl flackern sie und sind manchmal fort */
    for (let i = 0; i < 9; i++) {
      const mx = cx + 1 + (i % 5) * 4 + (i > 4 ? 2 : 0),
        my = cy - 12 - (i > 4 ? 2 : 0),
        imStrahl = mx < cx + 14,
        a = imStrahl ? (bhash(i, Math.floor(t * 8)) < 0.3 ? 0 : 0.35 + 0.65 * bhash(i + 5, Math.floor(t * 10))) : 1;
      evbMuenze(g, mx, my, a);
    }
    /* Yema Sol: Gläserne mit gesprungenem Prisma vor dem Auge, das Prisma in der erhobenen Hand */
    const yx = 90,
      yy = 84;
    evbFig(g, yx, yy, { dir: 1, lang: 1, rock: '#2f5e66', schatten: '#1f4048', saum: '#9fe0e8', haar: '#c8b08a', arm: 'vor', ah: -2 });
    bpx(g, yx + 3, yy - 16, 2, 2, '#9fe0e8');
    bpx(g, yx + 4, yy - 16, 1, 1, '#ffffff');
    bpx(g, yx + 3, yy - 17, 1, 1, '#2a4a50');
    for (let i = 0; i < 3; i++) bpx(g, yx + (i * 2) - 1, yy - 10 + i * 2, 1, 1, '#9fe0e8');
    /* Prisma in der Hand */
    const pz = Math.floor(t * 3) % 2;
    bpx(g, ox - 2, oy - 2, 3, 3, '#c8f0f4');
    bpx(g, ox - 1, oy - 3, 1, 1, '#ffffff');
    bpx(g, ox, oy - 1 + pz, 1, 1, EVB_PRISMA[2 + pz]);
    bglow(g, ox, oy - 1, 6, 0.35);
  }
};
