/* Autobattler · Kulissen je Volk (Florens, 10.12.: „die grafiken in den Menüs noch völkerspezifischer. hintergründe
   und figuren. orks in einer Burg, dunkelelfen in einer filigranen aber dunklen stadt. Hochelfen in einer hellen
   filigranen stadt voller licht. […] Moorvolk im Moor in hütten etc. zwerge in blockigen hallen aus stein mit hohen
   säulen, die bis weit in die ferne reichen. barbaren in Fellzelten etc.“)

   Bisher wechselten je Volk nur Farben, Figuren und Zelte – die Kulisse (Palisade, Quaderwand, Burgsaal) war für alle
   gleich. Hier bekommt jedes Volk seinen Ort, an vier Stellen:
     platz   Bildstreifen „Truppen“      – der Ort unter freiem Himmel (statt der Palisade)
     werk    Bildstreifen „Alchemie“     – die Wand der Werkstatt (statt der Quaderwand)
     lager   Bildstreifen „Armeelager“   – derselbe Ort bei Nacht, hinter Zelten und Feuer
     saal    Hintergrund der Menüs       – derselbe Ort groß, abgedunkelt, mit zwei Wachen des Volkes

   Neues Volk: regKulisse('xy', { platz(o), werk(o), ev: [...] }). Fehlt die Kulisse, zeichnen 42-tabscene.js,
   42-tabscene-volk.js und 47-burg.js wie bisher (Palisade, Quaderwand, Hügel, Burgsaal).
   Gezeichnet wird in Einheiten, nicht in Pixeln (o.P): im Streifen ist eine Einheit ein Pixel, im Saal mehrere –
   dieselbe Zeichnung trägt beide Größen. o.hh ist die Höhe der Kulisse über dem Boden (Streifen 28, Saal höher):
   alles Hohe (Türme, Säulen, Bäume) rechnet mit o.Y(h) = Bodenlinie minus h, gestreckt auf o.hh.
   Tiefe (Florens, 10.12.: „es braucht mehr detail. gerne richtige prallax sprites“): jeder Ort ist in Ebenen
   gezeichnet – Himmel (steht), Ferne, Mitte, Nähe. o.ebene(n) stellt die Ebene ein; je näher, desto weiter
   verschiebt sie sich gegen den Blick (Maus am PC, sonst ein langsames Wiegen: KULP). Dafür ist die Zeichenfläche
   links und rechts um o.R Einheiten breiter als das Bild. Ist das Bild hoch genug (o.hoch: PC-Streifen, Saal),
   kommen Kleinteile dazu: Wolken, Vogelschwärme, Sterne, Glühwürmchen, Banner (kulWolken, kulVoegel, kulSterne).
   Lädt nach 47-burg.js (bpx, bhash, bflame, bglow, BSPR) und 42-tabscene-volk.js (tsManFolk, tsFolk). */
const KULISSE = {};
function regKulisse(f, k) {
  KULISSE[f] = k;
}
/* Kulisse des gespielten Volkes; ohne Feldzug oder ohne Eintrag: keine (dann gilt die alte Zeichnung) */
function kulVolk() {
  return (typeof S !== 'undefined' && S && S.fac && KULISSE[S.fac]) || null;
}
/* Blick für die Tiefe: x = -1 (links) … 1 (rechts), läuft dem Ziel weich nach */
const KULP = { x: 0, ziel: 0, weit: [0, 2, 5, 9] }; /* weit: Verschiebung je Ebene in Einheiten bei vollem Ausschlag */
if (typeof window !== 'undefined' && window.addEventListener)
  window.addEventListener('mousemove', e => {
    if (typeof innerWidth === 'number' && innerWidth) KULP.ziel = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
  });
/* Zeichen-Rahmen: u = Pixel je Einheit, gy = Bodenlinie, hh = Höhe der Kulisse (beides in Einheiten),
   rand = Überstand links und rechts für die Tiefe (0 = flaches Bild ohne Ebenen) */
function kulO(g, W, H, t, u, gy, hh, rand) {
  const R = rand || 0,
    blick = Math.max(-1, Math.min(1, KULP.x + 0.3 * Math.sin(t * 0.13))),
    o = {
      g,
      t,
      u,
      R,
      dx: 0,
      Wv: Math.ceil(W / u), /* sichtbare Breite */
      W: Math.ceil(W / u) + 2 * R, /* Zeichenbreite: die Schleifen der Orte laufen über den Überstand hinaus */
      H: Math.ceil(H / u),
      gy,
      hh,
      hoch: hh >= 40,
      /* Einheit x der Zeichnung → x im Bild (mit Ebene) */
      sx: x => x - R + o.dx,
      P: (x, y, w, h, c) => bpx(g, (x - R + o.dx) * u, y * u, w * u, h * u, c),
      /* Ebene: 0 Himmel/Boden (steht) · 1 Ferne · 2 Mitte · 3 Nähe */
      ebene: n => (o.dx = R ? Math.round(-blick * Math.min(R, KULP.weit[n] || 0)) : 0),
      /* Höhe h (gedacht für hh = 28) über dem Boden → y */
      Y: h => gy - Math.round((h * hh) / 28),
      a: v => (g.globalAlpha = v),
      /* Himmel: Farbbänder von oben bis zum Boden */
      sky: cols => {
        const n = cols.length,
          bh = Math.ceil(gy / n);
        for (let i = 0; i < n; i++) o.P(0, i * bh, o.W, bh + 1, cols[i]);
      },
      boden: (c, d) => {
        o.P(0, gy, o.W, o.H - gy, c);
        o.P(0, gy, o.W, 1, d);
      },
      flamme: (x, y, k) => bflame(g, Math.round(o.sx(x) * u), Math.round(y * u), t, k),
      schein: (x, y, r, a) => bglow(g, Math.round(o.sx(x) * u), Math.round(y * u), Math.round(r * u), a)
    };
  return o;
}
/* Kulisse zeichnen; true = gezeichnet (der Aufrufer lässt dann seine alte Kulisse weg) */
function kulZeichne(ort, g, W, H, t) {
  const K = kulVolk();
  if (!K) return false;
  KULP.x += (KULP.ziel - KULP.x) * 0.12;
  if (ort === 'werk') {
    if (!K.werk) return false;
    K.werk(kulO(g, W, H, t, 1, H - 4, H - 4));
    return true;
  }
  if (!K.platz) return false;
  if (ort === 'saal') {
    /* groß: Einheit so wählen, dass rund 64 Einheiten in die Breite passen (Handy 2, PC 4–6 Pixel) */
    const u = Math.max(1, Math.min(6, Math.round(W / 64))),
      UH = Math.ceil(H / u),
      gy = UH - Math.max(5, Math.round(UH * 0.08)),
      o = kulO(g, W, H, t, u, gy, Math.min(gy - 6, Math.max(34, Math.round(UH * 0.42))), 10);
    K.platz(o);
    o.ebene(0);
    kulWachen(o);
    /* abdunkeln, damit die Menüpunkte davor lesbar bleiben; unten dunkler */
    g.fillStyle = 'rgba(8,8,14,.5)';
    g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, H * 0.7, 0, H);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,.5)');
    g.fillStyle = gr;
    g.fillRect(0, Math.round(H * 0.7), W, H);
    return true;
  }
  const o = kulO(g, W, H, t, 1, H - 4, H - 4, 10);
  K.platz(o);
  if (ort === 'lager') {
    /* Nacht über demselben Ort */
    g.fillStyle = 'rgba(8,10,30,.62)';
    g.fillRect(0, 0, W, H);
  }
  return true;
}
/* Kleinigkeiten der Kulisse (Liste wie in 47-burg.js) – für den Saal */
function kulEv() {
  const K = kulVolk();
  return (K && K.ev) || null;
}
/* zwei Wachen des Volkes im Saal: stehen links und rechts, eine geht auf und ab */
function kulWachen(o) {
  if (typeof tsManFolk !== 'function' || typeof tsFolk !== 'function') return;
  const F = tsFolk(),
    px = (g, x, y, w, h, c) => o.P(x, y, w, h, c),
    speer = x => {
      o.P(x + 4, o.gy - 14, 1, 14, '#6b5433');
      o.P(x + 4, o.gy - 16, 1, 2, '#c9ccd6');
    },
    ph = (o.t * 0.1) % 2,
    lx = o.R + Math.round(o.Wv * 0.12),
    wx = o.R + Math.round(o.Wv * 0.62 + (ph < 1 ? ph : 2 - ph) * o.Wv * 0.2);
  tsManFolk(o.g, px, F, lx, o.gy, F.cloth[0], 0, F.helm);
  speer(lx);
  tsManFolk(o.g, px, F, wx, o.gy, F.cloth[1], Math.floor(o.t * 3) % 2, F.helm);
  speer(wx);
}
/* fester Zufall je Stelle (0..1) */
const kulH = (a, b) => bhash(a, b + 11);
/* ── Kleinteile für hohe Bilder (o.hoch) ── */
/* Wolken ziehen langsam (Ebene 1) */
function kulWolken(o, c, a) {
  if (!o.hoch) return;
  o.ebene(1);
  for (let k = 0; k < Math.max(3, Math.round(o.W / 90)); k++) {
    const x = ((k * 97 + o.t * (0.8 + k * 0.25)) % (o.W + 40)) - 20,
      y = 3 + ((k * 7) % Math.max(4, Math.round(o.gy * 0.3)));
    o.a(a);
    o.P(x, y, 14, 2, c);
    o.P(x + 3, y - 1, 7, 1, c);
    o.P(x + 5, y + 2, 10, 1, c);
  }
  o.a(1);
  o.ebene(0);
}
/* ein Schwarm zieht alle paar Sekunden durchs Bild, die Flügel schlagen (Ebene 2) */
function kulVoegel(o, c) {
  if (!o.hoch) return;
  const p = (o.t * 0.035) % 1;
  if (p > 0.6) return;
  o.ebene(2);
  for (let k = 0; k < 5; k++) {
    const x = (p / 0.6) * (o.W + 30) - 15 - k * 4,
      y = 5 + Math.round(o.gy * 0.12) + Math.abs(k - 2) * 2 + Math.round(Math.sin(o.t * 0.8 + k) * 1.5),
      f = Math.floor(o.t * 6 + k) % 2;
    o.P(x - 1, y - f, 1, 1, c);
    o.P(x, y, 1, 1, c);
    o.P(x + 1, y - f, 1, 1, c);
  }
  o.ebene(0);
}
/* funkelnde Punkte zwischen y0 und y1 (Anteil der Höhe bis zum Boden): Sterne oben, Glühwürmchen unten */
function kulSterne(o, c, y0, y1) {
  if (!o.hoch) return;
  for (let i = 0; i < Math.round(o.W / 7); i++) {
    const tw = Math.sin(o.t * (0.6 + kulH(i, 3) * 1.4) + i * 2.1);
    if (tw < -0.2) continue;
    o.a(0.35 + 0.65 * Math.max(0, tw));
    o.P(Math.round(kulH(i, 1) * o.W), Math.round(o.gy * (y0 + kulH(i, 2) * (y1 - y0))), 1, 1, c);
  }
  o.a(1);
}

/* ══ Barbaren: Fellzelte vor verschneiten Bergen ══ */
regKulisse('ba', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44']);
    kulSterne(o, '#e8e2f0', 0, 0.3);
    kulWolken(o, '#4a4460', 0.55);
    kulVoegel(o, '#14101c');
    o.ebene(1);
    /* ferne Berge mit Schneekappen */
    for (let x = 0; x < W; x += 2) {
      const h = 13 + 6 * Math.sin(x * 0.09) + 4 * Math.sin(x * 0.23 + 1);
      P(x, Y(h), 2, gy - Y(h), '#3a3550');
      if (h > 15) P(x, Y(h), 2, 2, '#c9c4d6');
    }
    o.ebene(2);
    /* ferne Zelte, klein und dunkel */
    for (let x = 5; x < W; x += 11) for (let r = 0; r < 5; r++) P(x + 4 - r, gy - 9 + r, r * 2 + 1, 1, '#2e2630');
    o.ebene(3);
    /* große Fellzelte: Stangen kreuzen sich oben, Rauch steigt auf */
    for (let i = 0, x = 16; x < W + 10; i++, x += 34) {
      const w = 8,
        zh = gy - Y(15);
      for (let r = 0; r < zh; r++) {
        const hw = Math.max(1, Math.round(((zh - r) / zh) * w));
        P(x - hw, gy - 1 - r, hw * 2, 1, r % 4 === 1 ? '#8a6a44' : '#6b5238');
      }
      P(x - w, gy - 2, w * 2, 2, '#c9b28a'); /* Fellsaum */
      P(x - 3, Y(15) - 3, 1, 4, '#2a2018');
      P(x + 2, Y(15) - 3, 1, 4, '#2a2018');
      P(x - 2, gy - 7, 4, 7, '#1a1210');
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.35 + k / 3 + i * 0.2) % 1;
        o.a(0.45 * (1 - p));
        P(x + Math.sin(p * 5 + k) * 2, Y(15) - 3 - p * 9, 2, 2, '#9a94a0');
      }
      o.a(1);
      /* Schädelpfahl zwischen den Zelten */
      const tx = x + 17;
      P(tx, Y(13), 1, gy - Y(13), '#4a3520');
      P(tx - 1, Y(13) - 3, 3, 3, '#e8e2d0');
      P(tx - 1, Y(13) - 2, 1, 1, '#1a1210');
      P(tx + 1, Y(13) - 2, 1, 1, '#1a1210');
      P(tx - 2, Y(13) - 4, 1, 2, '#e8e2d0');
      P(tx + 2, Y(13) - 4, 1, 2, '#e8e2d0');
    }
    o.ebene(0);
    o.boden('#4a3b28', '#5c4a30');
    for (let x = 3; x < W; x += 7) if (kulH(x, 2) < 0.4) P(x, gy + 1, 3, 1, '#b9b4c6'); /* Schneereste */
  },
  werk(o) {
    const { P, W, H, gy } = o;
    /* im Fellzelt: Häute in Bahnen, Nähte, Stangen */
    P(0, 0, W, H, '#5a4430');
    for (let x = 0; x < W; x += 9) {
      P(x + 1, 0, 8, gy, kulH(x, 1) < 0.5 ? '#6b5238' : '#735a3e');
      for (let y = 2; y < gy; y += 3) P(x, y, 1, 1, '#c9b28a');
    }
    for (let x = 22; x < W; x += 44) P(x, 0, 2, gy, '#2a2018');
    o.boden('#3a2a1c', '#8a6a44');
    for (let x = 30; x < W; x += 37) P(x, gy, 12, 1, '#c9b28a'); /* Felle am Boden */
  }
});

/* ══ Dunkelelfen: filigrane, dunkle Stadt – Nadeltürme, schmale Brücken, kalte Lichter ══ */
regKulisse('de', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#07060f', '#0d0a1a', '#150f26', '#1f1433', '#2b1a40', '#3a2050']);
    kulSterne(o, '#d8cfe8', 0, 0.45);
    /* Sichelmond */
    P(9, 3, 4, 4, '#d8cfe8');
    P(10, 2, 4, 4, '#0d0a1a');
    kulVoegel(o, '#05040a'); /* Fledermäuse */
    o.ebene(1);
    /* ferne Nadeln */
    for (let x = 1; x < W; x += 5) {
      const h = 9 + kulH(x, 3) * 13;
      P(x, Y(h), 2, gy - Y(h), '#120e1e');
      P(x, Y(h) - 3, 1, 3, '#120e1e');
    }
    o.ebene(3);
    /* nahe Türme: schlank, mit Dornen, Fenster glimmen violett und türkis */
    const xs = [];
    for (let i = 0, x = 7; x < W + 6; i++, x += 17) {
      const h = 15 + kulH(i, 5) * 10,
        y0 = Y(h);
      xs.push([x, h]);
      P(x, y0, 5, gy - y0, '#1a1428');
      P(x, y0, 1, gy - y0, '#2c2244');
      P(x + 1, y0 - 3, 3, 3, '#1a1428');
      P(x + 2, y0 - 8, 1, 5, '#1a1428');
      for (let y = y0 + 3; y < gy - 3; y += 6) {
        P(x - 1, y, 1, 1, '#1a1428'); /* Dornen */
        P(x + 5, y + 2, 1, 1, '#1a1428');
      }
      for (let k = 0, y = y0 + 2; y < gy - 4; k++, y += 5) {
        o.a(0.55 + 0.45 * Math.sin(t * (0.7 + kulH(i, k) * 1.3) + i * 3 + k));
        P(x + 2, y, 1, 2, kulH(i, k + 9) < 0.5 ? '#c64bd8' : '#4bd8c6');
      }
      o.a(1);
    }
    /* Brücken von Turm zu Turm: eine dünne Linie mit Bogen, darunter hängt eine Laterne */
    for (let i = 0; i + 1 < xs.length; i++) {
      const [xa, ha] = xs[i],
        hb = xs[i + 1][1],
        by = Y(Math.min(ha, hb) * (0.45 + kulH(i, 8) * 0.3)),
        n = xs[i + 1][0] - xa - 5;
      for (let k = 0; k < n; k++) P(xa + 5 + k, by - Math.round(Math.sin((k / (n - 1)) * Math.PI) * 2), 1, 1, '#2c2244');
      const lx = xa + 5 + Math.round(n / 2);
      P(lx, by - 1, 1, 3, '#2c2244');
      o.a(0.7 + 0.3 * Math.sin(t * 2 + i));
      P(lx, by + 2, 1, 1, '#4bd8c6');
      o.a(1);
    }
    o.ebene(0);
    o.boden('#14101c', '#2c2244');
    for (let x = 1; x < W; x += 3) P(x, gy - 2, 1, 2, '#1a1428'); /* Geländer */
    P(0, gy - 3, W, 1, '#221a34');
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* glatte dunkle Wand mit Spitzbogen-Nischen, darin kaltes Licht */
    P(0, 0, W, H, '#120e1e');
    for (let x = 0; x < W; x += 12) P(x, 0, 1, gy, '#1a1428');
    for (let i = 0, x = 6; x < W; i++, x += 24) {
      P(x, 6, 5, gy - 10, '#0a0812');
      P(x + 1, 4, 3, 2, '#0a0812');
      P(x + 2, 2, 1, 2, '#0a0812');
      o.a(0.5 + 0.3 * Math.sin(t * 1.4 + i));
      P(x + 2, 8, 1, 4, i % 2 ? '#c64bd8' : '#4bd8c6');
      o.a(1);
    }
    P(0, 0, W, 1, '#2c2244');
    o.boden('#0d0a16', '#2c2244');
  }
});

/* ══ Zwerge: blockige Steinhalle, hohe Säulen in drei Tiefen bis weit in die Ferne ══ */
regKulisse('zw', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    P(0, 0, W, gy, '#101116');
    /* Glut am fernen Ende der Halle */
    o.schein(W / 2, Y(6), W * 0.3, 0.55 + 0.1 * Math.sin(t * 1.3));
    /* Boden steigt nach hinten an (Fluchtpunkt): drei Bänder */
    P(0, Y(8), W, gy - Y(8), '#17181e');
    P(0, Y(5), W, gy - Y(5), '#1d1f26');
    P(0, Y(2), W, gy - Y(2), '#24262e');
    /* Decke senkt sich nach hinten */
    P(0, 0, W, Y(21) < 2 ? 2 : Y(21), '#1a1b22');
    /* Säulen: hinten klein, dicht und dunkel – vorn breit, hell, mit Kapitell, Sockel und Runenband */
    [
      [8, 2, '#1c1d25', '#24262f', 8, 20],
      [15, 3, '#2a2c35', '#383b46', 5, 23],
      [27, 6, '#444752', '#5c606c', 0, 28]
    ].forEach(([sp, cw, c, hi, fuss, kopf], d) => {
      o.ebene(d + 1);
      for (let x = d === 2 ? 9 : d === 1 ? 4 : 1; x < W + cw; x += sp) {
        const y0 = Y(kopf),
          y1 = Y(fuss);
        P(x, y0, cw, y1 - y0, c);
        P(x, y0, 1, y1 - y0, hi);
        if (d) {
          P(x - 1, y0, cw + 2, d + 1, hi); /* Kapitell */
          P(x - 1, y1 - d - 1, cw + 2, d + 1, c); /* Sockel */
          P(x - 1, y1 - d - 1, cw + 2, 1, hi);
        }
        if (d === 2) {
          o.a(0.55 + 0.35 * Math.sin(t * 1.1 + x));
          for (let k = 1; k < cw; k += 2) P(x + k, Y(14), 1, 2, '#5fb4e8'); /* Runen */
          o.a(1);
          /* hohe Halle: an jeder vorderen Säule hängt ein Banner mit Rune */
          if (o.hoch) {
            P(x, Y(24), cw, 1, '#c9a24a');
            for (let j = 0; j < 8; j++) P(x + 1, Y(24) + 1 + j, cw - 2, 1, j === 3 || j === 4 ? '#c9a24a' : '#3a5f8a');
            P(x + 1, Y(24) + 9, 1, 1, '#3a5f8a');
            P(x + cw - 2, Y(24) + 9, 1, 1, '#3a5f8a');
          }
        }
      }
    });
    o.ebene(0);
    /* Deckenbalken vorn */
    P(0, 0, W, 2, '#30333c');
    P(0, 2, W, 1, '#444752');
    o.boden('#2e3038', '#444752');
    for (let x = 0; x < W; x += 8) P(x, gy + 1, 1, o.H - gy, '#24262e'); /* Bodenplatten */
    o.ebene(3);
    /* Feuerschalen zwischen den vorderen Säulen */
    for (let i = 0, x = 22; x < W; i++, x += 54) {
      o.schein(x + 1, gy - 5, 12, 0.6 + 0.2 * Math.sin(t * 8 + i));
      P(x - 1, gy - 3, 5, 1, '#5c606c');
      P(x, gy - 2, 3, 2, '#30333c');
      o.flamme(x + 1, gy - 3, i);
    }
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* große Quader, Wandpfeiler, ein Band aus Runen */
    P(0, 0, W, H, '#1a1b22');
    for (let r = 0; r * 8 < gy; r++) for (let k = -1; k * 16 < W; k++) P(k * 16 + (r % 2 ? 8 : 0) + 1, r * 8 + 1, 15, 7, kulH(r, k) < 0.5 ? '#24262e' : '#2a2c35');
    for (let x = 18; x < W; x += 36) {
      P(x, 0, 5, gy, '#383b46');
      P(x, 0, 1, gy, '#5c606c');
      P(x - 1, 0, 7, 2, '#444752');
      P(x - 1, gy - 2, 7, 2, '#444752');
    }
    o.a(0.5 + 0.3 * Math.sin(t * 1.2));
    for (let x = 2; x < W; x += 4) P(x, 4, kulH(x, 4) < 0.5 ? 2 : 1, 1, '#5fb4e8');
    o.a(1);
    o.boden('#24262e', '#444752');
  }
});

/* ══ Orks: grobe Burg – dicke Mauern, schiefe Zinnen, Türme mit Feuer und roten Bannern ══ */
regKulisse('or', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#1a1210', '#2a1a14', '#3d2218', '#55291a', '#6e3420', '#8a4426']);
    kulWolken(o, '#1a1210', 0.6); /* Rauch */
    kulVoegel(o, '#0e0a08');
    o.ebene(1);
    for (let x = 0; x < W; x += 3) P(x, Y(6 + 3 * Math.sin(x * 0.07)), 3, 10, '#2a1a14'); /* ferne Hügel */
    const stein = (x, y, w, h, k) => {
      P(x, y, w, h, '#2c2925');
      for (let r = 0; r * 3 < h; r++) for (let c = 0; c * 5 < w; c++) P(x + c * 5 + (r % 2 ? 2 : 0), y + r * 3, Math.min(4, w - c * 5), 2, kulH(r + k, c + k * 7) < 0.5 ? '#35312c' : '#3d3933');
    };
    o.ebene(2);
    /* Ringmauer mit schiefen Zinnen */
    const my = Y(13);
    stein(0, my, W, gy - my, 1);
    for (let x = 0; x < W; x += 3) if ((x / 3) % 2 === 0) P(x, my - 2 - (kulH(x, 6) < 0.3 ? 1 : 0), 2, 3, '#4a4640');
    for (let x = 6; x < W; x += 13) P(x, my + 3, 1, 3, '#14100c'); /* Schießscharten */
    o.ebene(3);
    /* Türme */
    for (let i = 0, x = 8; x < W + 6; i++, x += 38) {
      const ty = Y(19 + Math.round(kulH(i, 9) * 6)); /* ungleich hohe Türme */
      stein(x, ty, 13, gy - ty, i + 3);
      P(x - 1, ty + 2, 15, 2, '#3a2a1c'); /* hölzerner Wehrgang */
      for (let k = 0; k < 13; k += 4) P(x + k, ty - 2 - (kulH(i, k) < 0.4 ? 1 : 0), 3, 3, '#55504a');
      P(x + 12, ty - 7, 1, 6, '#2a2018'); /* Pfahl mit Schädel */
      P(x + 11, ty - 9, 3, 2, '#e8e2d0');
      /* Banner, hängt und schwingt */
      for (let j = 0; j < 9; j++) P(x + 4 + Math.round(Math.sin(t * 2 + j * 0.5 + i) * (j / 8)), ty + 5 + j, 5, 1, j === 3 || j === 4 ? '#1a1210' : '#9c2f2c');
      /* Feuer auf dem Turm */
      o.schein(x + 3, ty - 4, 10, 0.6 + 0.2 * Math.sin(t * 9 + i));
      o.flamme(x + 3, ty - 2, i);
      /* Tor zwischen den Türmen: Fallgitter und zwei Hauer */
      const gx = x + 21;
      if (gx + 9 < W + 9) {
        P(gx, gy - 10, 9, 10, '#14100c');
        P(gx + 1, gy - 12, 7, 2, '#14100c');
        for (let k = 1; k < 9; k += 2) P(gx + k, gy - 11, 1, 11, '#3a3632');
        P(gx - 1, gy - 12, 1, 4, '#e8e2d0');
        P(gx + 9, gy - 12, 1, 4, '#e8e2d0');
      }
    }
    o.ebene(0);
    o.boden('#3a2e22', '#4a3b28');
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* rohe Burgmauer aus ungleichen Blöcken, Ketten, ein rotes Banner */
    P(0, 0, W, H, '#2a2622');
    for (let r = 0; r * 6 < gy; r++) {
      let x = -(r % 2) * 4;
      for (let k = 0; x < W; k++) {
        const w = 7 + Math.floor(kulH(r, k) * 7);
        P(x + 1, r * 6 + 1, w - 1, 5, kulH(k, r) < 0.5 ? '#3e3a34' : '#4a4640');
        x += w;
      }
    }
    for (let x = 30; x < W; x += 50) for (let y = 0; y < 11; y += 2) P(x + (y % 4 ? 1 : 0), y, 1, 1, '#8f949e'); /* Kette */
    const bx = Math.round(W * 0.47);
    for (let j = 0; j < 12; j++) P(bx + Math.round(Math.sin(t * 1.5 + j * 0.4) * (j / 11)), 1 + j, 7, 1, j === 4 || j === 5 ? '#1a1210' : '#9c2f2c');
    o.boden('#2a2018', '#4a3b28');
  }
});

/* ══ Hochelfen: helle, filigrane Stadt voller Licht – weiße Türme, goldene und blaue Kuppeln, Bogengänge ══ */
regKulisse('he', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#6fa8dc', '#8fbfe6', '#b4d6ef', '#d6e8f4', '#f0f0e4', '#fbe9c0']);
    /* Lichtbahnen fallen schräg durch die Stadt */
    for (let i = 0; i * 26 < W + 40; i++) {
      o.a(0.1 + 0.05 * Math.sin(t * 0.6 + i * 2));
      for (let y = 0; y < gy; y++) P(i * 26 - 20 + y * 0.7, y, 7, 1, '#ffffff');
    }
    o.a(1);
    kulWolken(o, '#ffffff', 0.8);
    kulVoegel(o, '#ffffff');
    o.ebene(1);
    /* ferne Türme im Dunst */
    for (let x = 3; x < W; x += 7) {
      const h = 10 + kulH(x, 2) * 12;
      P(x, Y(h), 2, gy - Y(h), '#c9d9e8');
      P(x, Y(h) - 2, 1, 2, '#c9d9e8');
    }
    o.ebene(3);
    /* nahe Türme: schlank und weiß, Fenster blau, Kuppel und Nadel, oben funkelt ein Stern */
    const xs = [];
    for (let i = 0, x = 6; x < W + 6; i++, x += 21) {
      const w = i % 2 ? 7 : 5,
        h = 15 + kulH(i, 4) * 10,
        y0 = Y(h),
        kup = i % 2 ? '#3f6fb0' : '#d9a441';
      xs.push([x, w, h]);
      P(x, y0, w, gy - y0, '#f4f1e6');
      P(x + w - 1, y0, 1, gy - y0, '#d6d2c4');
      P(x - 1, y0 + 4, w + 2, 1, '#d9a441'); /* Balkonring */
      for (let y = y0 + 6; y < gy - 4; y += 6) for (let k = 1; k < w - 1; k += 2) P(x + k, y, 1, 3, '#6fa8dc');
      for (let r = 0; r < 3; r++) P(x + r, y0 - 1 - r, w - r * 2, 1, kup);
      P(x + (w >> 1), y0 - 8, 1, 5, '#d9a441');
      if (Math.sin(t * 2.2 + i * 1.9) > 0.3) {
        P(x + (w >> 1) - 1, y0 - 9, 3, 1, '#ffffff');
        P(x + (w >> 1), y0 - 10, 1, 3, '#ffffff');
      }
    }
    /* Bogengang von Turm zu Turm */
    const ay = Y(8);
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i][0] + xs[i][1],
        b = xs[i + 1][0];
      P(a, ay, b - a, 1, '#f4f1e6');
      P(a, ay + 1, b - a, 1, '#d6d2c4');
      for (let x = a + 2; x < b - 1; x += 4) {
        P(x, ay + 2, 1, gy - ay - 2, '#e8e4d6');
        P(x - 1, ay + 2, 3, 1, '#e8e4d6');
      }
    }
    /* Bäume im Hof */
    for (let x = 16; x < W; x += 21) {
      P(x, gy - 4, 1, 4, '#8a6a44');
      P(x - 2, gy - 8, 5, 4, '#6fae5a');
      P(x - 1, gy - 9, 3, 1, '#8fc878');
    }
    o.ebene(0);
    o.boden('#e8e2d0', '#ffffff');
    for (let x = 0; x < W; x += 6) P(x, gy + 1, 1, o.H - gy, '#d6d2c4');
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* weißer Marmor mit Goldleiste, Bogenfenster ins Licht */
    P(0, 0, W, H, '#e8e4d6');
    for (let x = 0; x < W; x += 14) P(x, 0, 1, gy, '#d6d2c4');
    P(0, 2, W, 1, '#d9a441');
    for (let i = 0, x = 8; x < W; i++, x += 28) {
      P(x, 8, 7, gy - 12, '#b4d6ef');
      P(x + 1, 6, 5, 2, '#b4d6ef');
      P(x + 2, 5, 3, 1, '#b4d6ef');
      P(x + 3, 6, 1, gy - 10, '#f4f1e6');
      o.a(0.25 + 0.1 * Math.sin(t * 0.8 + i));
      for (let y = 0; y < 10; y++) P(x + 7 + y * 0.6, gy - 10 + y, 4, 1, '#ffffff'); /* Licht fällt herein */
      o.a(1);
    }
    o.boden('#d6d2c4', '#ffffff');
  }
});

/* ══ Welkender Hain: sterbender Wald – kahle Bäume, Wurzelhöhlen, Irrlichter, Nebel ══ */
regKulisse('gr', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#1a2018', '#222a1e', '#2e3424', '#3c3c28', '#4c4228', '#5e4a2a']);
    kulSterne(o, '#c8d4b0', 0, 0.3);
    kulVoegel(o, '#0c0e0a'); /* Krähen */
    o.ebene(1);
    for (let x = 2; x < W; x += 7) {
      const h = 14 + kulH(x, 1) * 12;
      P(x, Y(h), 1 + (kulH(x, 2) < 0.4 ? 1 : 0), gy - Y(h), '#161a12'); /* ferne Stämme */
    }
    o.ebene(2);
    /* Nebel zieht */
    o.a(0.22);
    for (let x = 0; x < W; x += 2) P(x, Y(8) + Math.round(Math.sin(x * 0.11 + t * 0.4) * 1.5), 2, 3, '#9aa48a');
    o.a(1);
    o.ebene(3);
    /* Ast: schräge Stufen nach links oder rechts oben */
    const ast = (x, y, d, n, c) => {
      for (let k = 0; k < n; k++) P(x + d * k, y - Math.round(k * 0.8), 1, 1, c);
    };
    for (let i = 0, x = 12; x < W + 8; i++, x += 29) {
      const h = 19 + kulH(i, 3) * 6,
        y0 = Y(h);
      P(x, y0, 4, gy - y0, '#2e2418');
      P(x, y0, 1, gy - y0, '#44341f');
      ast(x, y0 + 2, -1, 9, '#2e2418');
      ast(x + 3, y0 + 1, 1, 10, '#2e2418');
      ast(x - 4, y0 - 1, -1, 4, '#2e2418');
      ast(x + 3, Y(h * 0.6), 1, 7, '#2e2418');
      ast(x, Y(h * 0.5), -1, 6, '#2e2418');
      P(x + 1, y0 - 3, 1, 3, '#2e2418');
      /* letzte Blätter; eines fällt */
      P(x - 7, y0 - 3, 1, 1, '#c96f2a');
      P(x + 11, y0 - 5, 1, 1, '#d9a441');
      P(x + 8, Y(h * 0.6) - 5, 1, 1, '#c96f2a');
      const p = (t * 0.12 + i * 0.37) % 1;
      P(x + 9 + Math.sin(p * 9) * 3, y0 + p * (gy - y0), 1, 1, '#c96f2a');
      /* Wurzeln und Höhle, darin Glimmen */
      P(x - 4, gy - 2, 12, 2, '#2e2418');
      P(x - 6, gy - 1, 16, 1, '#2e2418');
      P(x, gy - 5, 4, 5, '#0e0c08');
      o.a(0.4 + 0.3 * Math.sin(t * 1.3 + i * 2));
      P(x + 1, gy - 3, 2, 2, '#8fe0a0');
      o.a(1);
      P(x + 9, gy - 2, 1, 2, '#d8cfb8'); /* Pilz */
      P(x + 8, gy - 3, 3, 1, '#8fe0a0');
    }
    o.ebene(2);
    /* Irrlichter treiben */
    for (let k = 0; k < Math.max(3, Math.round(W / 34)); k++) {
      const wx = ((k * 37 + 20 + Math.sin(t * 0.3 + k * 2) * 14 + W) % W) | 0,
        wy = Y(9 + 5 * Math.sin(t * 0.5 + k * 1.7));
      o.a(0.18 + 0.1 * Math.sin(t * 3 + k));
      P(wx - 1, wy - 1, 3, 3, '#aef0c8');
      o.a(0.7 + 0.3 * Math.sin(t * 3 + k));
      P(wx, wy, 1, 1, '#e8fff0');
      o.a(1);
    }
    o.ebene(0);
    o.boden('#2a2a1a', '#3a3a22');
    for (let x = 4; x < W; x += 9) if (kulH(x, 5) < 0.5) P(x, gy + 1, 1, 1, '#c96f2a');
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* im hohlen Stamm: Rinde in Fasern, Wurzeln, leuchtende Pilze */
    P(0, 0, W, H, '#221a10');
    for (let x = 0; x < W; x += 2) P(x, 0, 1, gy, kulH(x, 1) < 0.5 ? '#2e2418' : '#261e12');
    for (let x = 14; x < W; x += 31) {
      for (let k = 0; k < 9; k++) P(x + k, gy - 9 + k, 2, 9 - k, '#3a2c1a'); /* Wurzel */
      o.a(0.6 + 0.4 * Math.sin(t * 1.6 + x));
      P(x + 12, 9, 3, 1, '#8fe0a0');
      P(x + 13, 10, 1, 2, '#d8cfb8');
      P(x - 4, 16, 2, 1, '#8fe0a0');
      o.a(1);
    }
    o.boden('#1e180e', '#3a3a22');
  }
});

/* ══ Moorbrut: Moor im Nebel – Schilfhütten auf Pfählen, Stege, Tümpel, Rattenlöcher im Schlamm ══ */
regKulisse('mb', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#0f1a1a', '#152424', '#1c2e2c', '#263a34', '#33463a', '#465240']);
    o.a(0.5);
    P(W - 18, 4, 5, 5, '#c8d4b8'); /* Mond im Dunst */
    o.a(1);
    kulWolken(o, '#0c1414', 0.6);
    o.ebene(1);
    /* tote Bäume fern */
    for (let x = 9; x < W; x += 23) {
      const h = 12 + kulH(x, 4) * 8;
      P(x, Y(h), 1, gy - Y(h), '#121a18');
      for (let k = 0; k < 5; k++) P(x + (kulH(x, 5) < 0.5 ? k : -k), Y(h * 0.7) - k, 1, 1, '#121a18');
    }
    o.ebene(2);
    /* Nebelbänke */
    for (let b = 0; b < 2; b++) {
      o.a(0.2);
      for (let x = 0; x < W; x += 2) P(x, Y(6 + b * 5) + Math.round(Math.sin(x * 0.09 + t * (0.3 + b * 0.2) + b * 3) * 1.5), 2, 2, '#a8b8a0');
    }
    o.a(1);
    o.ebene(3);
    /* Steg auf Pfosten verbindet die Hütten */
    P(0, gy - 4, W, 1, '#3a3420');
    for (let x = 3; x < W; x += 10) P(x, gy - 4, 1, 4, '#2e2a1a');
    /* Schilfhütten auf Pfählen, im Eingang warmes Licht */
    for (let i = 0, x = 18; x < W + 8; i++, x += 36) {
      const py = gy - 5,
        hh = gy - Y(9) - 2;
      P(x - 6, py, 1, 5, '#2e2a1a');
      P(x + 5, py, 1, 5, '#2e2a1a');
      P(x - 7, py - 1, 14, 1, '#3a3420');
      P(x - 6, py - 1 - hh, 12, hh, '#6b6234');
      for (let k = -5; k < 6; k += 2) P(x + k, py - 1 - hh, 1, hh, '#8a8044');
      for (let r = 0; r < 5; r++) P(x - 8 + r * 2, py - 2 - hh - r, 16 - r * 4, 1, r % 2 ? '#5a5228' : '#4a4424');
      P(x - 1, py - 6, 3, 5, '#14100c');
      o.a(0.6 + 0.3 * Math.sin(t * 5 + i));
      P(x, py - 4, 1, 2, '#e8a040');
      o.a(1);
      for (let k = 0; k < 5; k++) P(x + 7, py - 1 + k, 2, 1, k % 2 ? '#3a3420' : '#2e2a1a'); /* Leiter */
    }
    o.ebene(0);
    /* Schlamm, Tümpel mit Lichtreflexen */
    o.boden('#2a2a1c', '#3a3a26');
    for (let i = 0, x = 4; x < W; i++, x += 19) {
      P(x, gy + 1, 9, 2, '#1e3a3a');
      if (Math.sin(t * 1.5 + i * 2) > 0) P(x + 2 + (i % 3), gy + 1, 2, 1, '#4a7a70');
    }
    kulSterne(o, '#d8e060', 0.55, 0.95); /* Glühwürmchen */
    /* Rohrkolben wiegen sich */
    for (let x = 2; x < W; x += 5) {
      if (kulH(x, 7) > 0.3) continue;
      const s = Math.round(Math.sin(t * 1.2 + x) * 0.7),
        h = 5 + Math.floor(kulH(x, 8) * 4);
      P(x, gy - h + 2, 1, h, '#4a5a2a');
      P(x + s, gy - h, 1, 2, '#5a3a1e');
    }
    /* Schlammwall mit Rattenlöchern: Augen blinzeln, ab und zu huscht eine Ratte heraus */
    for (let i = 0, x = 34; x < W; i++, x += 72) {
      P(x - 1, gy - 2, 14, 2, '#3a3424');
      P(x + 1, gy - 4, 10, 2, '#3a3424');
      P(x + 3, gy - 5, 6, 1, '#463e2a');
      [2, 7].forEach((dx, k) => {
        P(x + dx, gy - 3, 3, 3, '#0a0806');
        if (Math.sin(t * 0.9 + i * 3 + k * 2) > 0.2 && Math.floor(t * 3 + k) % 9) {
          P(x + dx, gy - 2, 1, 1, '#e8d060');
          P(x + dx + 2, gy - 2, 1, 1, '#e8d060');
        }
      });
      const p = (t * 0.09 + i * 0.41) % 1;
      if (p < 0.25 && typeof bspr === 'function') {
        const q = p / 0.25,
          rx = x + 12 + (q < 0.5 ? q * 2 : 2 - q * 2) * 16;
        bspr(o.g, BSPR.mouse[Math.floor(t * 8) % 2], Math.round(o.sx(rx) * o.u), Math.round(gy * o.u) - 3, { x: '#4a4034', o: '#e8d060', l: '#2a241c', t: '#6a5a48' }, q >= 0.5);
      }
    }
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* Flechtwand aus Schilf, Lehmboden, unten ein Rattenloch */
    P(0, 0, W, H, '#4a4424');
    for (let y = 0; y < gy; y += 2) for (let x = (y % 4 ? 0 : 2) - 2; x < W; x += 4) P(x, y, 3, 1, kulH(x, y) < 0.5 ? '#6b6234' : '#8a8044');
    for (let x = 16; x < W; x += 32) P(x, 0, 2, gy, '#2e2a1a');
    o.boden('#2a2a1c', '#3a3a26');
    for (let i = 0, x = Math.round(W * 0.27); x < W; i++, x += Math.round(W * 0.31)) {
      P(x, gy - 4, 5, 4, '#0a0806');
      P(x + 1, gy - 5, 3, 1, '#0a0806');
      if (Math.sin(t * 0.8 + i * 2.5) > 0 && Math.floor(t * 3) % 8) {
        P(x + 1, gy - 3, 1, 1, '#e8d060');
        P(x + 3, gy - 3, 1, 1, '#e8d060');
      }
    }
  }
});

/* ══ Sonnenreich: Stufentempel aus Sandstein im grellen Mittagslicht ══ */
regKulisse('sr', {
  platz(o) {
    const { P, W, gy, t, Y } = o;
    o.sky(['#58b0e4', '#7cc4ec', '#a8d8f0', '#d4e8e4', '#f4ecc0', '#fbe08a']);
    /* Sonne mit pulsierendem Strahlenkranz */
    const sx = Math.round(W * 0.5),
      sr = 4,
      sy = Math.max(sr + 3, Y(24));
    o.a(0.25 + 0.1 * Math.sin(t * 1.5));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t * 0.1;
      for (let d = sr + 2; d < sr + 7; d++) P(sx + Math.cos(a) * d, sy + Math.sin(a) * d, 1, 1, '#fff6c0');
    }
    o.a(1);
    for (let r = -sr; r <= sr; r++) {
      const hw = Math.round(Math.sqrt(sr * sr - r * r));
      P(sx - hw, sy + r, hw * 2 + 1, 1, '#fffbe0');
    }
    kulWolken(o, '#ffffff', 0.5);
    kulVoegel(o, '#5a3a1e'); /* Geier */
    o.ebene(1);
    for (let x = 0; x < W; x += 2) P(x, Y(4 + 2 * Math.sin(x * 0.05) + Math.sin(x * 0.13)), 2, 8, '#e8cc8c'); /* Dünen */
    o.ebene(3);
    /* Stufentempel: fünf Stufen, Treppe in der Mitte, Schrein mit Golddach */
    for (let i = 0, x = 26; x < W + 24; i++, x += 54) {
      const n = 5,
        sh = Math.max(2, Math.round((gy - Y(17)) / n));
      for (let s = 0; s < n; s++) {
        const hw = 21 - s * 4,
          y = gy - (s + 1) * sh;
        P(x - hw, y, hw * 2, sh, '#d8b46a');
        P(x - hw, y, hw * 2, 1, '#f0d890');
        P(x + hw - 2, y + 1, 2, sh - 1, '#b08a48');
        for (let k = -hw + 2; k < hw - 3; k += 4) if (Math.abs(k) > 2) P(x + k, y + 1 + (sh > 2 ? 1 : 0), 1, 1, '#b08a48');
      }
      const ty = gy - n * sh;
      P(x - 1, ty, 3, gy - ty, '#f0d890');
      for (let y = ty + 1; y < gy; y += 2) P(x - 1, y, 3, 1, '#c9a25a');
      P(x - 3, ty - 4, 7, 4, '#d8b46a');
      P(x - 1, ty - 3, 3, 3, '#3a2a14');
      P(x - 4, ty - 5, 9, 1, '#e8b030');
      P(x - 2, ty - 6, 5, 1, '#e8b030');
      /* Obelisk mit Goldspitze und Palme daneben */
      const ox = x + 27;
      P(ox, Y(13), 2, gy - Y(13), '#d8b46a');
      P(ox + 1, Y(13), 1, gy - Y(13), '#b08a48');
      P(ox, Y(13) - 2, 2, 2, '#e8b030');
      const px = ox - 7,
        ph = gy - Y(9),
        sw = Math.round(Math.sin(t * 0.9 + i) * 0.6);
      for (let k = 0; k < ph; k++) P(px + (k > ph / 2 ? 1 : 0), gy - 1 - k, 1, 1, '#8a6a3a');
      [-3, -2, 2, 3].forEach(d => P(px + 1 + d + sw, gy - ph - (Math.abs(d) === 3 ? 0 : 1), 1, 1, '#4a8a3a'));
      P(px + sw, gy - ph - 2, 3, 1, '#5aa04a');
      P(px - 3 + sw, gy - ph + 1, 1, 1, '#4a8a3a');
      P(px + 5 + sw, gy - ph + 1, 1, 1, '#4a8a3a');
    }
    o.ebene(0);
    o.boden('#e0c080', '#f0d890');
    for (let x = 5; x < W; x += 11) P(x, gy + 1 + (x % 2), 3, 1, '#c9a25a');
  },
  werk(o) {
    const { P, W, H, gy, t } = o;
    /* Sandsteinquader, ein Band aus Zeichen, Sonnenscheibe als Relief */
    P(0, 0, W, H, '#c9a25a');
    for (let r = 0; r * 7 < gy; r++) for (let k = -1; k * 13 < W; k++) P(k * 13 + (r % 2 ? 6 : 0) + 1, r * 7 + 1, 12, 6, kulH(r, k) < 0.5 ? '#d8b46a' : '#e0be78');
    P(0, 3, W, 5, '#b08a48');
    for (let x = 2; x < W; x += 4) P(x, 4 + Math.floor(kulH(x, 3) * 2), 1 + Math.floor(kulH(x, 6) * 2), 2, '#3a2a14');
    for (let x = Math.round(W * 0.48); x < W; x += W) {
      o.a(0.7 + 0.3 * Math.sin(t * 1.2));
      for (let r = -3; r <= 3; r++) {
        const hw = Math.round(Math.sqrt(9 - r * r));
        P(x - hw, 14 + r, hw * 2 + 1, 1, '#e8b030');
      }
      o.a(1);
    }
    o.boden('#b08a48', '#f0d890');
  }
});
