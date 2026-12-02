/* Autobattler · Bildstreifen je Volk und das Heerlager (Florens, 2.12.)
   Die Bildstreifen unter den Reitern (42-tabscene.js) passen sich dem gespielten Volk an:
     · Figuren: Hautfarbe, Gestalt (Zwerg klein mit Bart, Ork breit, Elf schlank, Baumwesen mit Geweih, Kröte gedrungen)
     · Farben: Banner, Kleidung, Helme, Holz, Schilde, Himmel – über eine Farbtafel je Volk (tsMap)
   Dazu die neue Szene für den Reiter „Armeelager“: ein Heerlager bei Nacht mit Zelten in der Bauweise des Volkes,
   Lagerfeuer, Wache und Banner (TABSC.gear wird hier ersetzt; die alte Rüstkammer bleibt als TABSC.gear0 erhalten).

   Neues Volk: einen Eintrag in TS_FOLK ergänzen – fehlt er, gilt TS_FOLK.ba.
     skin   Haut            fig    Gestalt: man | dwarf | orc | elf | tree | toad
     flag   [Tuch, Zeichen] cloth  [vier Kleiderfarben]      helm  Helmfarbe
     wood   [dunkel, hell]  sky    [oben … unten, 6 Töne]    tent  Zeltform: hide | pav | dark | hut | root | reed
     tc     [Zelt, Streifen/Dach, Eingang]                   extra Zusatzfarben (Bart, Geweih, Augen)
   Lädt nach 42-tabscene.js. Ohne dieses Modul zeichnet 42-tabscene.js wie bisher. */
const TS_FOLK = {
  ba: {
    fig: 'man',
    skin: '#d9a67a',
    flag: ['#9c2f2c', '#d9a441'],
    cloth: ['#7a2e2c', '#6b4a2a', '#35603a', '#5a4a3a'],
    helm: '#8a6a4a',
    wood: ['#3a2a1c', '#44311f'],
    sky: ['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44'],
    tent: 'hide',
    tc: ['#6b4a2a', '#8a6a3c', '#2a1a10']
  },
  de: {
    fig: 'elf',
    skin: '#cbb8d8',
    hair: '#e8e2f0',
    flag: ['#4a2a6a', '#c8ccd8'],
    cloth: ['#3a2450', '#2a2a44', '#4a2f5a', '#33304a'],
    helm: '#3a3a4e',
    wood: ['#1e1a2a', '#2a2438'],
    sky: ['#0e0c1c', '#161228', '#221a38', '#2e2046', '#3c2852', '#4a305a'],
    tent: 'dark',
    tc: ['#2a2040', '#6a4a9a', '#0e0a18']
  },
  zw: {
    fig: 'dwarf',
    skin: '#d9a67a',
    beard: '#c96f2a',
    flag: ['#2a4a7a', '#d9a441'],
    cloth: ['#2e4a7a', '#5a4a3a', '#6a5a2a', '#4a5a6a'],
    helm: '#a9aeb9',
    wood: ['#4a4a50', '#5a5a62'],
    sky: ['#161a24', '#1e2430', '#2a303c', '#3a3c46', '#4c4640', '#5e4e3a'],
    tent: 'hut',
    tc: ['#55565e', '#6b6c76', '#ffb347']
  },
  or: {
    fig: 'orc',
    skin: '#6f9a4a',
    flag: ['#7a1f1c', '#1a1614'],
    cloth: ['#5a2a22', '#3a3a3e', '#4a3a2a', '#55585e'],
    helm: '#6b6e78',
    wood: ['#33261a', '#3d2e1e'],
    sky: ['#1a1418', '#261a1c', '#382222', '#4c2a24', '#663424', '#804222'],
    tent: 'pav',
    tc: ['#7a1f1c', '#2a2a2e', '#140e0c']
  },
  he: {
    fig: 'elf',
    skin: '#ecd2b4',
    hair: '#f0d890',
    flag: ['#e8e8f0', '#2a5aa8'],
    cloth: ['#e0e0ea', '#2a5aa8', '#4a8a7a', '#b8c0d0'],
    helm: '#e0c060',
    wood: ['#6a6a78', '#80808e'],
    sky: ['#14203c', '#1c2c50', '#2a3c66', '#3e5078', '#5a6888', '#7c8494'],
    tent: 'pav',
    tc: ['#e8e8f0', '#2a5aa8', '#30384a']
  },
  gr: {
    fig: 'tree',
    skin: '#7a6a4c',
    horn: '#c8b890',
    flag: ['#3a4a2a', '#c8b890'],
    cloth: ['#4a5a30', '#5a4a30', '#3a4a2a', '#6a6a4a'],
    helm: '#5a4a30',
    wood: ['#2a2a1c', '#36341f'],
    sky: ['#0f1410', '#161e16', '#1e2a1c', '#2a3622', '#3a4226', '#4a4c2a'],
    tent: 'root',
    tc: ['#3a2e1e', '#4a3c26', '#9be08a']
  },
  mb: {
    fig: 'toad',
    skin: '#7fa05a',
    eye: '#ffe08a',
    flag: ['#4a5a2a', '#d8c84a'],
    cloth: ['#5a4a2a', '#3a4a3a', '#4a5a2a', '#6a5a3a'],
    helm: '#6a5a3a',
    wood: ['#2e2a1a', '#3a3420'],
    sky: ['#10161a', '#162024', '#1e2c2c', '#283a34', '#34463a', '#42503c'],
    tent: 'reed',
    tc: ['#8a7a3a', '#a89848', '#1a1a10']
  }
};
/* Grundfarben der Szenen in 42-tabscene.js, die je Volk getauscht werden */
const TS_BASE = {
  flag: ['#9c2f2c', '#d9a441'],
  cloth: ['#7a2e2c', '#2e4a7a', '#35603a', '#4a5a6a'],
  helm: '#8f949e',
  wood: ['#3a2a1c', '#44311f'],
  sky: ['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44']
};
/* Farbtafel eines Volkes: Grundfarbe → Volksfarbe (einmal je Volk gebaut) */
const TS_MAPS = {};
function tsMap(f) {
  if (TS_MAPS[f]) return TS_MAPS[f];
  const F = TS_FOLK[f] || TS_FOLK.ba,
    m = {};
  ['flag', 'cloth', 'wood', 'sky'].forEach(k => TS_BASE[k].forEach((c, i) => (m[c] = F[k][i] || c)));
  m[TS_BASE.helm] = F.helm;
  /* Schilde der Rüstkammer in den Farben des Volkes */
  m['#2a3f7d'] = F.flag[1];
  m['#6a5a2a'] = F.cloth[1];
  return (TS_MAPS[f] = m);
}
/* Figur in der Gestalt des Volkes; (x, y) = Fußpunkt links, c = Kleidung, f = Schritt 0/1, hat = Helm/Kapuze.
   px zeichnet schon mit der Farbtafel (tpx aus 42-tabscene.js). */
function tsManFolk(g, px, F, x, y, c, f, hat) {
  const dk = '#1a1614',
    legs = h => {
      px(g, x, y - h, 1, f ? h - 1 : h, dk);
      px(g, x + 2, y - h, 1, f ? h : h - 1, dk);
    };
  if (F.fig === 'dwarf') {
    /* klein und breit, Bart über der Brust */
    px(g, x, y - 7, 3, 2, F.skin);
    if (hat) px(g, x, y - 8, 3, 2, hat);
    px(g, x - 1, y - 5, 5, 3, c);
    px(g, x, y - 5, 3, 2, F.beard);
    legs(2);
  } else if (F.fig === 'orc') {
    /* breite Schultern, Hauer */
    px(g, x, y - 9, 3, 3, F.skin);
    if (hat) px(g, x, y - 10, 3, 2, hat);
    px(g, x - 1, y - 6, 5, 2, c);
    px(g, x, y - 4, 3, 2, c);
    px(g, x, y - 7, 1, 1, '#e8e2d0');
    px(g, x + 2, y - 7, 1, 1, '#e8e2d0');
    legs(2);
  } else if (F.fig === 'elf') {
    /* schlank und einen Kopf größer, langes Haar */
    px(g, x, y - 10, 3, 3, F.skin);
    px(g, x, y - 11, 3, 1, hat || F.hair);
    if (!hat) px(g, x - 1, y - 10, 1, 4, F.hair);
    else px(g, x + 1, y - 12, 1, 1, hat);
    px(g, x, y - 7, 3, 4, c);
    legs(3);
  } else if (F.fig === 'tree') {
    /* Rindenhaut, Geweih aus Ästen */
    px(g, x, y - 9, 3, 3, F.skin);
    px(g, x - 1, y - 11, 1, 2, F.horn);
    px(g, x + 3, y - 11, 1, 2, F.horn);
    px(g, x, y - 10, 1, 1, F.horn);
    px(g, x + 2, y - 10, 1, 1, F.horn);
    px(g, x, y - 6, 3, 4, c);
    legs(2);
  } else if (F.fig === 'toad') {
    /* gedrungen, breiter Kopf mit gelben Augen */
    px(g, x - 1, y - 7, 5, 3, F.skin);
    px(g, x - 1, y - 7, 1, 1, F.eye);
    px(g, x + 3, y - 7, 1, 1, F.eye);
    if (hat) px(g, x, y - 8, 3, 1, hat);
    px(g, x, y - 4, 3, 2, c);
    legs(2);
  } else {
    px(g, x, y - 9, 3, 3, F.skin);
    if (hat) px(g, x, y - 10, 3, 2, hat);
    px(g, x, y - 6, 3, 4, c);
    legs(2);
  }
}

/* ── Heerlager ── */
/* ein Zelt in der Bauweise des Volkes; (x, gy) = Mitte am Boden, s = Größe 0/1, t = Zeit */
function tsTent(g, F, x, gy, s, t) {
  const [a, b, d] = F.tc,
    w = s ? 8 : 6;
  switch (F.tent) {
    case 'pav': /* Ritterzelt: gestreifte Wand, spitzes Dach, Wimpel */
      bpx(g, x - w, gy - 6, w * 2, 6, a);
      for (let i = -w + 1; i < w; i += 3) bpx(g, x + i, gy - 6, 1, 6, b);
      for (let r = 0; r < w; r++) bpx(g, x - w + r, gy - 7 - r, (w - r) * 2, 1, r % 3 === 2 ? b : a);
      bpx(g, x - 1, gy - 4, 2, 4, d);
      bpx(g, x, gy - 10 - w, 1, 3, '#2a2018');
      bpx(g, x + 1, gy - 10 - w + Math.round(Math.sin(t * 5 + x) * 0.6), 3, 2, b);
      break;
    case 'dark': /* schlankes, hohes Spitzzelt mit heller Spitze */
      for (let r = 0; r < w + 6; r++) {
        const hw = Math.max(1, Math.round(((w + 6 - r) / (w + 6)) * w));
        bpx(g, x - hw, gy - 1 - r, hw * 2, 1, r % 4 === 3 ? b : a);
      }
      bpx(g, x, gy - w - 8, 1, 2, '#c8ccd8');
      bpx(g, x - 1, gy - 5, 2, 5, d);
      bpx(g, x, gy - 4, 1, 1, '#b07cff');
      break;
    case 'hut': /* Zwerge: niedriges Steinhaus mit Schornstein und Glut im Fenster */
      bpx(g, x - w, gy - 6, w * 2, 6, a);
      for (let i = 0; i < w * 2; i += 3) bpx(g, x - w + i, gy - 6 + (i % 2 ? 2 : 4), 2, 1, b);
      bpx(g, x - w - 1, gy - 8, w * 2 + 2, 2, b);
      bpx(g, x + w - 3, gy - 12, 2, 4, a);
      bpx(g, x - 2, gy - 4, 2, 4, '#1a1614');
      bpx(g, x + 2, gy - 4, 2, 2, Math.sin(t * 6 + x) > 0 ? d : '#e8742c');
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.5 + i / 3) % 1;
        g.globalAlpha = 0.5 * (1 - p);
        bpx(g, x + w - 3 + Math.sin(p * 5 + i) * 2, gy - 13 - p * 9, 2, 2, '#8a8a90');
      }
      g.globalAlpha = 1;
      break;
    case 'root': /* Hain: hohler Baumstumpf, Pilze leuchten */
      bpx(g, x - w + 1, gy - 9, w * 2 - 2, 9, a);
      bpx(g, x - w, gy - 3, w * 2, 3, a);
      bpx(g, x - w + 2, gy - 11, 2, 2, b);
      bpx(g, x + w - 5, gy - 12, 2, 3, b);
      bpx(g, x - 1, gy - 10, 3, 1, b);
      for (let i = -w + 2; i < w - 1; i += 3) bpx(g, x + i, gy - 8, 1, 6, b);
      bpx(g, x - 2, gy - 5, 3, 5, '#0e0c08');
      g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + x);
      bpx(g, x + w - 2, gy - 2, 2, 1, d);
      bpx(g, x - w - 1, gy - 1, 1, 1, d);
      bpx(g, x - 1, gy - 3, 1, 1, d);
      g.globalAlpha = 1;
      break;
    case 'reed': /* Moorbrut: Schilfhütte auf Pfählen */
      bpx(g, x - w + 1, gy - 3, 1, 3, '#2e2a1a');
      bpx(g, x + w - 2, gy - 3, 1, 3, '#2e2a1a');
      bpx(g, x - w, gy - 4, w * 2, 1, '#3a3420');
      bpx(g, x - w + 1, gy - 9, w * 2 - 2, 5, a);
      for (let i = -w + 2; i < w - 1; i += 2) bpx(g, x + i, gy - 9, 1, 5, b);
      for (let r = 0; r < 4; r++) bpx(g, x - w - 1 + r * 2, gy - 10 - r, (w + 1 - r * 2) * 2, 1, r % 2 ? a : b);
      bpx(g, x - 1, gy - 8, 2, 4, d);
      break;
    default: /* Barbaren: Fellzelt, Stangen kreuzen sich oben */
      for (let r = 0; r < w + 2; r++) {
        const hw = Math.max(1, Math.round(((w + 2 - r) / (w + 2)) * w));
        bpx(g, x - hw, gy - 1 - r, hw * 2, 1, r % 3 === 1 ? b : a);
      }
      bpx(g, x - 2, gy - w - 4, 1, 3, '#2a2018');
      bpx(g, x + 1, gy - w - 4, 1, 3, '#2a2018');
      bpx(g, x - 1, gy - 5, 2, 5, d);
  }
}
const TS_CAMP = {
  n: 'Heerlager',
  draw(g, W, H, t) {
    const F = tsFolk(),
      gy = H - 4,
      px = typeof tpx === 'function' ? tpx : bpx;
    /* Nachthimmel in den Farben des Volkes, Sterne funkeln, Mond */
    for (let y = 0; y < gy; y += 3) bpx(g, 0, y, W, 3, F.sky[Math.min(5, Math.floor(y / 4))]);
    for (let i = 0; i < 16; i++) {
      const sx = Math.floor(bhash(i, 3) * W),
        sy = Math.floor(bhash(i, 7) * 9);
      if (Math.sin(t * (1 + bhash(i, 1) * 2) + i) > -0.5) bpx(g, sx, sy, 1, 1, '#e8e2d0');
    }
    bpx(g, W - 16, 2, 4, 4, '#e8e2d0');
    bpx(g, W - 15, 2, 3, 3, F.sky[0]);
    /* ferne Hügel, Boden */
    for (let x = 0; x < W; x += 2) bpx(g, x, gy - 3 - Math.round(2 + 2 * Math.sin(x * 0.07) + 1.5 * Math.sin(x * 0.19)), 2, 8, F.wood[0]);
    bpx(g, 0, gy, W, 4, F.wood[0]);
    bpx(g, 0, gy, W, 1, F.wood[1]);
    /* Zelte: links zwei, rechts eins; das große ist das Zelt des Feldherrn */
    tsTent(g, F, Math.round(W * 0.1), gy, 0, t);
    tsTent(g, F, Math.round(W * 0.26), gy, 1, t);
    tsTent(g, F, Math.round(W * 0.9), gy, 0, t);
    /* Banner neben dem großen Zelt, weht */
    const bx = Math.round(W * 0.36);
    bpx(g, bx, gy - 16, 1, 16, '#2a2018');
    for (let j = 0; j < 9; j++) bpx(g, bx + 1 + j, gy - 15 + Math.round(Math.sin(t * 4 - j * 0.7) * (j / 5)), 1, 5, j % 4 === 2 ? F.flag[1] : F.flag[0]);
    /* Lagerfeuer in der Mitte, Kessel am Dreibein, Funken */
    const fx = Math.round(W * 0.55);
    bglow(g, fx, gy - 3, 22, 0.7 + 0.2 * Math.sin(t * 9));
    bpx(g, fx - 3, gy - 1, 7, 1, '#2a2018');
    bflame(g, fx, gy - 1, t, 1);
    bflame(g, fx - 2, gy - 1, t, 2);
    bpx(g, fx - 4, gy - 10, 1, 10, '#2a2018');
    bpx(g, fx + 4, gy - 10, 1, 10, '#2a2018');
    bpx(g, fx - 4, gy - 10, 9, 1, '#2a2018');
    bpx(g, fx - 1, gy - 8, 3, 2, '#3b3f4a');
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.6 + i / 3) % 1;
      bpx(g, fx + Math.sin(p * 9 + i * 2) * 3, gy - 8 - p * 14, 1, 1, p < 0.6 ? '#ffb347' : '#b8431c');
    }
    /* zwei am Feuer: einer rührt im Kessel, einer wärmt sich */
    tsManFolk(g, px, F, fx - 9, gy, F.cloth[0], 0, null);
    bpx(g, fx - 6, gy - 6 - (Math.floor(t * 2) % 2), 3, 1, '#6b5433');
    tsManFolk(g, px, F, fx + 8, gy, F.cloth[1], 0, F.helm);
    /* Waffenständer */
    const rx = Math.round(W * 0.7);
    bpx(g, rx, gy - 5, 10, 1, '#2a2018');
    for (let i = 0; i < 3; i++) {
      bpx(g, rx + 1 + i * 3, gy - 13, 1, 13, '#6b5433');
      bpx(g, rx + 1 + i * 3, gy - 15, 1, 2, '#c9ccd6');
    }
    bpx(g, rx + 3, gy - 4, 4, 4, F.flag[0]);
    bpx(g, rx + 4, gy - 3, 2, 2, F.flag[1]);
    /* Wache mit Speer geht am rechten Rand auf und ab */
    const span = W * 0.1,
      ph = (t * 0.12) % 2,
      wx = Math.round(W * 0.78 + (ph < 1 ? ph : 2 - ph) * span);
    tsManFolk(g, px, F, wx, gy, F.cloth[3], Math.floor(t * 3) % 2, F.helm);
    bpx(g, wx + 3, gy - 13, 1, 12, '#6b5433');
    bpx(g, wx + 3, gy - 14, 1, 2, '#c9ccd6');
  },
  ev: [
    {
      /* Sternschnuppe */
      dur: 1.6,
      draw(g, W, H, p, s) {
        if (s.x == null) s.x = W * (0.3 + brand() * 0.5);
        g.globalAlpha = 1 - p;
        for (let i = 0; i < 5; i++) bpx(g, s.x - p * 30 + i * 2, 1 + p * 12 - i, 1, 1, '#ffffff');
        g.globalAlpha = 1;
      }
    },
    {
      /* ein Bote läuft mit einer Fackel durchs Lager */
      dur: 6,
      draw(g, W, H, p, s) {
        if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
        const F = tsFolk(),
          x = Math.round(s.d > 0 ? -6 + p * (W + 12) : W + 6 - p * (W + 12));
        tsManFolk(g, typeof tpx === 'function' ? tpx : bpx, F, x, H - 4, F.cloth[2], Math.floor(p * 40) % 2, null);
        bpx(g, x + (s.d > 0 ? 3 : -1), H - 12, 1, 4, '#6b5433');
        bflame(g, x + (s.d > 0 ? 3 : -1), H - 12, p * 20, 3);
      }
    },
    {
      /* ein Rabe zieht über das Lager */
      dur: 5,
      draw(g, W, H, p, s) {
        if (s.y == null) s.y = 3 + brand() * 6;
        bspr(g, BSPR.rav[Math.floor(p * 30) % 2], -8 + p * (W + 16), s.y + Math.sin(p * 12) * 2, BPAL);
      }
    }
  ]
};
/* das gespielte Volk (ohne Feldzug: Barbaren) */
function tsFolk() {
  return TS_FOLK[typeof S !== 'undefined' && S && S.fac] || TS_FOLK.ba;
}
if (typeof TABSC !== 'undefined') {
  TABSC.gear0 = TABSC.gear; /* die alte Rüstkammer bleibt abrufbar */
  TABSC.gear = TS_CAMP;
}
