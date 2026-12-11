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

/* ── gemeinsame Hintergründe der Wrack-Bilder ── */
/* Lager vor Wrack: Tag (Dämmerung) oder Nacht; Stadt am Horizont, Zelte des Heeres */
function wkbLager(g, W, H, t, nacht) {
  evbHimmel(g, W, 52, nacht ? ['#0e1020', '#141830', '#1c2140', '#262a4a'] : ['#2a3a5a', '#3a4e6e', '#5a6a80', '#8a8a8a', '#b09878']);
  if (nacht) evbSterne(g, W, 36, t, 28);
  evbHuegel(g, W, 50, nacht ? '#1a1c30' : '#4a5468', 2);
  evbWrack(g, 110, 196, 54, t, { c: nacht ? '#20203a' : '#4a4a62', l: nacht ? '#2c2c48' : '#62627a', tx: 160, top: 18, k: 0.7 });
  evbBoden(g, W, H, 58, nacht ? '#22261e' : '#4a4a30', nacht ? '#2c3226' : '#5a5a3a', nacht ? '#2a3424' : '#6a7040');
  evbZelt(g, 6, 62, 20, 13, '#9c2f2c', '#6e2420');
  evbZelt(g, 30, 60, 16, 11, '#9c2f2c', '#6e2420');
}
const WKB_FEIND = { rock: '#5a5e6a', schatten: '#3a3e48', saum: '#8a8e98' };
const WKB_FUELLE = { rock: '#3e6a3a', schatten: '#2a4a28', saum: '#d9a441' };
const WKB_WAAGE = { rock: '#7a2430', schatten: '#561a22', saum: '#d9a441' };
const WKB_LICHT = { rock: '#e8e0c8', schatten: '#b8ac90', saum: '#d9a441', hut: 'kapuze', kc: '#d8cfb4' };

/* wk02 – Die Prozession des Lichts: Säulenhallen, sechs verschleierte Hüterinnen tragen die Flamme, Gold fliegt hinein */
EVBILD.wk02 = {
  n: 'Die Prozession des Lichts',
  draw(g, W, H, t) {
    evbHimmel(g, W, 50, ['#4a5a8a', '#6a78a0', '#9a98b0', '#c8b498', '#e0c088']);
    evbWrack(g, 0, W, 40, t, { c: '#7a7690', l: '#9a96ae', tx: 100, top: 0 });
    evbHalle(g, 6, 50, 66, 30, {});
    evbHalle(g, 144, 50, 66, 30, {});
    bpx(g, 0, 66, W, H - 66, '#8a7a5a');
    for (let x = 0; x < W; x += 8) for (let y = 67; y < H; y += 4) bpx(g, x + ((y / 4) % 2) * 4, y, 7, 3, '#9a8a68');
    /* Prozession zieht nach rechts: Luminarchen vorn und hinten, in der Mitte die Trage mit der Flamme */
    const v = 0;
    for (let i = 0; i < 2; i++) evbFig(g, 40 + i * 8 + v, 78, { dir: 1, lang: 1, ...WKB_LICHT, arm: 'vor' });
    const tx = 64 + v;
    bpx(g, tx, 64, 40, 2, '#8a6238');
    for (let i = 0; i < 3; i++) {
      evbHueterin(g, tx + 2 + i * 13, 80, t, 1, { arm: 'hoch', flamme: false });
      evbHueterin(g, tx + 7 + i * 13, 83, t, 1, { arm: 'hoch', flamme: false });
    }
    evbBecken(g, tx + 20, 62, t, 1.1);
    for (let i = 0; i < 2; i++) evbFig(g, 112 + i * 8 + v, 78, { dir: 1, lang: 1, ...WKB_LICHT, arm: 'vor' });
    /* Gläserne notieren am Rand */
    evbFig(g, 8, 88, { dir: 1, lang: 1, rock: '#2f5e66', schatten: '#1f4048', saum: '#9fe0e8', arm: 'vor' });
    bpx(g, 14, 77, 3, 4, '#efe6d0');
    evbFig(g, 186, 88, { dir: -1, lang: 1, rock: '#2f5e66', schatten: '#1f4048', saum: '#9fe0e8', arm: 'vor' });
    bpx(g, 181, 77, 3, 4, '#efe6d0');
    /* die Menge wirft Gold */
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.7 + i * 0.27) % 1);
      evbWurf(g, 24 + i * 44, 86, tx + 18, 58, p);
    }
  }
};

/* wk03 – Die Karawane aus Azurell: Wagen im Splitterwald, aus den Ruinen lauert ein fremdes Heer */
EVBILD.wk03 = {
  n: 'Die Karawane aus Azurell',
  draw(g, W, H, t) {
    evbHimmel(g, W, 50, ['#3a4a5a', '#4a5a66', '#6a7070', '#8a8270']);
    for (let i = 0; i < 9; i++) evbBaum(g, 4 + i * 23, 56, 22 + (i % 3) * 5, t, { c: '#1e3020', l: '#2a4028' });
    evbRuine(g, 30, 60, 16);
    evbRuine(g, 150, 60, 22);
    evbRuine(g, 172, 60, 10);
    evbBoden(g, W, H, 58, '#2e3424', '#3a4230', '#4a5a34');
    bpx(g, 0, 70, W, 8, '#5a4a32');
    evbWagen(g, 40, 76, t, '#c8b48a', 1);
    evbWagen(g, 84, 76, t, '#7a4a8a', 1);
    bpx(g, 45, 64, 6, 2, '#2a4a5a');
    /* Händler duckt sich */
    evbFig(g, 74, 86, { dir: -1, rock: '#8a6a3a', schatten: '#6a4a2a', hut: 'kapuze', arm: 'hoch' });
    /* Feinde zwischen den Bäumen, Pfeile fliegen */
    evbReihe(g, 142, 68, 4, 12, t, -1, WKB_FEIND);
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.2 + i * 0.33) % 1,
        x = 140 - p * 60,
        y = 54 + i * 4 + p * 10;
      bpx(g, x, y, 4, 1, '#3a2a1c');
      bpx(g, x, y, 1, 1, '#c8ccd4');
    }
  }
};

/* wk11 – Gesandte aus Korsval: drei Magister in Grau mit Spitzhüten und Stäben mustern euer Heer */
EVBILD.wk11 = {
  n: 'Gesandte aus Korsval',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, false);
    evbReihe(g, 18, 80, 5, 11, t, 1, {});
    evbFahne(g, 12, 50, 30, t, '#9c2f2c', true);
    for (let i = 0; i < 3; i++) {
      const x = 120 + i * 18,
        y = 84 - (i % 2) * 3;
      evbFig(g, x, y, { dir: -1, lang: 1, rock: '#5a6478', schatten: '#3e4658', saum: '#8ab0e0', haar: '#8a8a90' });
      /* Spitzhut */
      for (let r = 0; r < 6; r++) bpx(g, x + Math.floor(r / 2) - 1 + (r > 3 ? 1 : 0), y - 23 + r, 6 - r, 1, '#3e4658');
      bpx(g, x - 2, y - 18, 8, 1, '#3e4658');
      /* Stab mit blauer Kugel */
      bpx(g, x - 3, y - 24, 1, 23, '#4a3a28');
      bglow(g, x - 3, y - 26, 6, 0.4);
      bpx(g, x - 4, y - 27, 3, 3, ['#8ab0e0', '#b8d8f8'][Math.floor(t * 3 + i) % 2]);
    }
  }
};

/* wk12 – Im Splitterwald: Ruinen im Winterwald, Musikanten und eine Tänzerin am Feuer, ein Schattenmagier */
EVBILD.wk12 = {
  n: 'Im Splitterwald',
  draw(g, W, H, t) {
    evbHimmel(g, W, 50, ['#1a1e30', '#262a40', '#3a3a50', '#4e4a5a']);
    for (let i = 0; i < 10; i++) evbBaum(g, 2 + i * 21, 58, 24 + (i % 3) * 4, t, { kahl: 1, stamm: '#2a2430' });
    evbRuine(g, 20, 62, 20);
    evbRuine(g, 64, 60, 12);
    evbRuine(g, 170, 62, 18);
    evbBoden(g, W, H, 58, '#c8ccd8', '#dde0ea', '#a8acb8');
    evbFeuer(g, 100, 80, t);
    /* Lautenspieler, Trommler, Tänzerin */
    evbFig(g, 78, 84, { dir: 1, rock: '#8a3a5a', schatten: '#5a2a3a', hut: 'kapuze', kc: '#6a2a4a', arm: 'vor' });
    bpx(g, 82, 73, 5, 3, '#a87a3a');
    bpx(g, 86, 72, 4, 1, '#5a3a22');
    evbFig(g, 120, 84, { dir: -1, rock: '#3a6a5a', schatten: '#2a4a40', arm: 'vor', ah: Math.floor(t * 6) % 2 ? -1 : 0 });
    bpx(g, 113, 76, 5, 5, '#8a5a32');
    bpx(g, 113, 76, 5, 1, '#e8dcc0');
    const d = Math.floor(t * 4) % 2;
    evbFig(g, 98 + (d ? 1 : -1), 72, { dir: d ? 1 : -1, lang: 1, rock: '#c0443a', schatten: '#8a2a2a', saum: '#f0c860', arm: 'hoch', haar: '#2a1a14' });
    /* Schattenmagier: dunkle Gestalt, um ihn kriechen Schatten */
    evbFig(g, 150, 82, { dir: -1, lang: 1, rock: '#2a2238', schatten: '#1a1424', saum: '#6a4a9a', hut: 'kapuze', kc: '#1a1424', arm: 'vor' });
    for (let i = 0; i < 5; i++) evbA(g, 138 + i * 4 + Math.round(Math.sin(t * 2 + i) * 2), 82 - Math.floor(bhash(i, 5) * 14), 3, 2, '#3a2a5a', 0.5);
    /* Schnee */
    for (let i = 0; i < 30; i++) bpx(g, Math.floor((bhash(i, 1) * W + t * 3) % W), Math.floor((bhash(i, 2) * H + t * (6 + (i % 3) * 2)) % H), 1, 1, '#e8ecf4');
  }
};

/* wk13 – Die Grenzmühle: Windmühle auf dem Hügel, Kaalth hält sie, ein Ordinalist bringt euch den Vertrag */
EVBILD.wk13 = {
  n: 'Die Grenzmühle',
  draw(g, W, H, t) {
    evbHimmel(g, W, 54, ['#3a5070', '#5a7090', '#8a98a8', '#b8b0a0']);
    evbHuegel(g, W, 56, '#4a6040', 3, 0.03);
    for (let y = 40; y < 62; y++) bpx(g, 110 - (y - 40) * 2, y, 40 + (y - 40) * 4, 1, '#5a7048');
    /* Mühle */
    const mx = 130,
      my = 40;
    bpx(g, mx - 6, my - 4, 12, 22, '#b8a888');
    bpx(g, mx + 3, my - 4, 3, 22, '#8a7a60');
    for (let r = 0; r < 6; r++) bpx(g, mx - 6 + r, my - 10 + r, 12 - 2 * r, 1, '#6a3a2a');
    bpx(g, mx - 1, my + 10, 3, 8, '#3a2614');
    const a = t * 1.2;
    for (let k = 0; k < 4; k++) {
      const w = a + (k * Math.PI) / 2;
      for (let s = 2; s < 18; s++) bpx(g, mx + Math.round(Math.cos(w) * s), my - 2 + Math.round(Math.sin(w) * s), 2, 2, s > 6 ? '#e8dcc0' : '#4a3a28');
    }
    bpx(g, mx - 1, my - 3, 2, 2, '#3a2614');
    /* Kaalths Wache an der Mühle: rot mit Liste */
    evbReihe(g, 150, 66, 4, 10, t, -1, { rock: '#8a2a2a', schatten: '#5a1a1a', saum: '#e8dcc0', hut: 'kapuze', kc: '#5a1a1a' });
    evbFahne(g, 186, 40, 30, t, '#8a2a2a', false, EVB_ZEICHEN.liste);
    evbBoden(g, W, H, 66, '#4a5a34', '#5a6a3c', '#6a7a44');
    /* euer Hauptmann, ein Ordinalist reicht den Vertrag */
    evbFig(g, 40, 84, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
    evbFig(g, 56, 84, { dir: -1, lang: 1, rock: '#33384e', schatten: '#232636', saum: '#d9a441', hut: 'hoch', arm: 'vor' });
    bpx(g, 50, 72, 4, 5, '#efe6d0');
    bpx(g, 51, 76, 2, 2, '#9c2f2c');
    evbReihe(g, 6, 80, 3, 10, t, 1, {});
  }
};

/* wk21 – Ein Vertrag aus Wrack: Beamter mit Vertrag und Siegel, eine Kiste glänzender Münzen */
EVBILD.wk21 = {
  n: 'Ein Vertrag aus Wrack',
  draw(g, W, H, t) {
    wkbLager(g, W, H, t, false);
    evbFig(g, 100, 84, { dir: -1, lang: 1, rock: '#33384e', schatten: '#232636', saum: '#d9a441', hut: 'hoch', arm: 'vor', haar: '#6a6a70' });
    /* Vertrag mit Siegeln, hängt herab */
    evbListe(g, 92, 72, 12);
    bpx(g, 94, 80, 2, 2, '#9c2f2c');
    bpx(g, 94, 83, 2, 2, '#9c2f2c');
    /* Kiste mit Gold, funkelt */
    bpx(g, 112, 78, 20, 8, '#5a3a20');
    bpx(g, 112, 78, 20, 1, '#8a6238');
    bpx(g, 113, 75, 18, 3, '#d9a441');
    for (let i = 0; i < 4; i++) if (bhash(i, Math.floor(t * 4)) > 0.5) bpx(g, 114 + i * 5, 74, 1, 1, '#ffffff');
    bglow(g, 122, 76, 12, 0.3);
    /* zwei Träger der Gilde */
    evbFig(g, 140, 84, { dir: -1, rock: '#5a5060', schatten: '#3a3440' });
    evbFig(g, 150, 85, { dir: -1, rock: '#5a5060', schatten: '#3a3440' });
    evbFig(g, 74, 84, { p: evbP, dir: 1, rock: '#9c2f2c', schatten: '#6e2420', saum: '#d9a441', hut: 'helm' });
    evbReihe(g, 46, 80, 2, 11, t, 1, {});
  }
};

/* wk23 – Die Eintreiber: ein fremdes Heer nimmt den Bauern das Korn, der Hauptmann trägt den Ring mit dem Mund ohne Augen */
EVBILD.wk23 = {
  n: 'Die Eintreiber',
  draw(g, W, H, t) {
    evbHimmel(g, W, 54, ['#5a4a3a', '#7a5a40', '#9a7048', '#c08a50']);
    evbHuegel(g, W, 52, '#5a5030', 2, 0.04);
    /* Bauernhof */
    bpx(g, 20, 44, 30, 18, '#8a7050');
    for (let r = 0; r < 10; r++) bpx(g, 18 + r, 34 + r, 34 - 2 * r, 1, '#a08a50');
    bpx(g, 30, 52, 6, 10, '#3a2614');
    bpx(g, 22, 48, 4, 4, '#e8b04a');
    evbBoden(g, W, H, 62, '#6a5a34', '#7a6a3c', '#8a7a44');
    /* Kornsäcke werden fortgetragen */
    for (let i = 0; i < 4; i++) {
      bpx(g, 58 + i * 8, 76, 6, 6, '#c8b080');
      bpx(g, 60 + i * 8, 75, 2, 1, '#8a7050');
    }
    evbFig(g, 70, 74, { dir: 1, rock: '#6a5a3a', schatten: '#4a3a28', hut: 'kapuze', arm: 'hoch' });
    evbFig(g, 50, 86, { dir: 1, rock: '#6a5a3a', schatten: '#4a3a28', arm: 'vor' });
    /* Eintreiber im Grün der Fülle; Hauptmann mit funkelndem Ring */
    evbReihe(g, 120, 80, 5, 13, t, -1, WKB_FUELLE);
    evbFig(g, 104, 84, { dir: -1, rock: '#2e4a2a', schatten: '#1e3a1c', saum: '#d9a441', hut: 'helm', arm: 'vor' });
    const fu = Math.floor(t * 2) % 3 === 0;
    bpx(g, 96, 73, 2, 2, fu ? '#ffffff' : '#d9a441');
    if (fu) bglow(g, 97, 74, 6, 0.5);
    evbFahne(g, 180, 40, 34, t, '#3e6a3a', false, EVB_ZEICHEN.fuelle);
  }
};
