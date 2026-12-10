/* Autobattler · Kulissen je Volk (Florens, 10.12.: „die grafiken in den Menüs noch völkerspezifischer. hintergründe
   und figuren. orks in einer Burg, dunkelelfen in einer filigranen aber dunklen stadt. Hochelfen in einer hellen
   filigranen stadt voller licht. […] Moorvolk im Moor in hütten etc. zwerge in blockigen hallen aus stein mit hohen
   säulen, die bis weit in die ferne reichen. barbaren in Fellzelten etc.“)

   Jedes Volk hat seinen Ort, an vier Stellen:
     platz   Bildstreifen „Truppen“      – der Ort unter freiem Himmel (statt der Palisade)
     werk    Bildstreifen „Alchemie“     – die Wand der Werkstatt (statt der Quaderwand)
     lager   Bildstreifen „Armeelager“   – derselbe Ort bei Nacht, hinter Zelten und Feuer
     saal    Hintergrund der Menüs       – derselbe Ort groß, abgedunkelt, mit zwei Wachen des Volkes
   Die Orte stehen je Volk in einer eigenen Datei: inhalt/voelker/<kürzel>/<kürzel>-kulisse.js.

   Neues Volk: regKulisse('xy', {
     plan(o)      Lage der Dinge einmal auswürfeln (Türme, Zelte …), Ergebnis kommt als L in jede Ebene
     himmel(o, L) Himmel, Sonne, Mond                    – steht still, gleitet leicht mit der Maus
     luft(o, L)   Wolken, Rauch, Vögel (bewegt)          – zwischen Himmel und Ferne
     ferne(o, L)  Berge, ferne Türme                     – steht still, gleitet leicht mit der Maus
     nah(o, L)    Mauern, Häuser, Bäume, Boden          – steht fest
     leben(o, L)  Feuer, Fahnen, Lichter, Wasser (bewegt) – steht fest
     werk: { plan, wand(o, L), leben(o, L) }             – Wand der Werkstatt
   }). Jede Ebene ist frei; fehlt die ganze Kulisse, zeichnen 42-tabscene.js, 42-tabscene-volk.js und 47-burg.js
   wie bisher (Palisade, Quaderwand, Hügel, Burgsaal).

   Tiefe (Florens, 10.12., Multiple-Choice: „Nur Himmel und Ferne gleiten leicht“ – „die parallax grafiken machen
   keinen sinn. die Mauer der stadt bewegt sich“): Bauten und alles Nahe stehen fest. Nur Himmel und Ferne gleiten
   ein wenig mit der Maus (KULP); ohne Maus (Handy) steht das Bild.
   Auflösung (Florens, 10.12.: „etwas detailreicher, etwas hochaufösender. trotzdem pixel grafik“): gezeichnet wird in
   Einheiten (o.P), eine Einheit ist u Pixel. Im hohen PC-Streifen ist u = 2 (Feinraster, 47-burg.js L.k): halbe
   Einheiten sind dann echte Pixel – Kanten, Fugen, Glanzlichter, Raster (o.d, o.raster, o.kante, o.quader).
   Am Handy ist u = 1 und die feinen Teile entfallen von selbst.
   Die stehenden Ebenen werden einmal in einen Puffer gemalt (KULC) und je Bild nur hineinkopiert; bewegt gemalt
   werden nur luft und leben.
   o.hh ist die Höhe der Kulisse über dem Boden: alles Hohe rechnet mit o.Y(h) = Bodenlinie minus h, gestreckt auf o.hh
   (gedacht für hh = 28). o.hoch: Bild hoch oder fein genug für Kleinteile (Wolken, Vögel, Sterne).
   Lädt nach 47-burg.js (bpx, bhash, bflame, bglow, BSPR) und 42-tabscene-volk.js (tsManFolk, tsFolk). */
const KULISSE = {};
function regKulisse(f, k) {
  KULISSE[f] = k;
}
/* Kulisse des gespielten Volkes; ohne Feldzug oder ohne Eintrag: keine (dann gilt die alte Zeichnung) */
function kulVolk() {
  return (typeof S !== 'undefined' && S && S.fac && KULISSE[S.fac]) || null;
}
/* Blick: x = -1 (links) … 1 (rechts), folgt der Maus weich. weit: Verschiebung je Ebene in Einheiten bei vollem
   Ausschlag – der Himmel ist am weitesten weg und gleitet am meisten; nah und leben stehen (0). R: Überstand links
   und rechts, damit beim Gleiten kein Rand frei wird. */
const KULP = { x: 0, ziel: 0, weit: { himmel: 3, ferne: 1.5 }, R: 4 };
if (typeof window !== 'undefined' && window.addEventListener)
  window.addEventListener('mousemove', e => {
    if (typeof innerWidth === 'number' && innerWidth) KULP.ziel = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
  });
/* Zeichen-Rahmen. Wp, Hp = Bildgröße in Pixeln; u = Pixel je Einheit; gy = Bodenlinie, hh = Höhe der Kulisse (in
   Einheiten); R = Überstand; puffer = true: Zeichnung in einen Puffer, der den Überstand mit enthält */
function kulO(g, Wp, Hp, t, u, gy, hh, R, puffer) {
  const s = u >= 2 ? 0.5 : 1,
    o = {
      g,
      t,
      u,
      R,
      ox: puffer ? 0 : -R, /* Versatz der Zeichnung in Einheiten (Überstand und Gleiten) */
      Wv: Math.ceil(Wp / u), /* sichtbare Breite */
      W: Math.ceil(Wp / u) + 2 * R, /* Zeichenbreite: die Schleifen der Orte laufen über den Überstand */
      H: Math.ceil(Hp / u),
      gy,
      hh,
      fein: u >= 2,
      s, /* kleinster Schritt: halbe Einheit im Feinraster, sonst eine */
      hoch: u >= 2 || hh >= 40,
      L: null,
      /* Einheit x der Zeichnung → x im Bild */
      sx: x => x + o.ox,
      P: (x, y, w, h, c) => bpx(g, (x + o.ox) * u, y * u, w * u, h * u, c),
      /* feines Detail: nur im Feinraster (sonst würde es zu grob) */
      d: (x, y, w, h, c) => s < 1 && o.P(x, y, w, h, c),
      /* Ebene wählen: setzt das Gleiten; im Puffer gleitet erst das fertige Bild */
      ebene: n => (o.ox = puffer ? 0 : -R + kulGleit(n, s)),
      Y: h => gy - Math.round((h * hh) / 28),
      a: v => (g.globalAlpha = v),
      /* Schachbrett-Raster in kleinsten Schritten: weiche Übergänge ohne Mischfarben */
      raster: (x, y, w, h, c, ph) => {
        for (let j = 0, yy = y; yy < y + h; j++, yy += s)
          for (let i = (j + (ph || 0)) & 1, xx = x + i * s; xx < x + w; xx += 2 * s) o.P(xx, yy, s, s, c);
      },
      /* Lichtkante links/oben, Schattenkante rechts – je einen kleinsten Schritt breit */
      kante: (x, y, w, h, hell, dunkel) => {
        if (hell) o.P(x, y, s, h, hell);
        if (dunkel) o.P(x + w - s, y, s, h, dunkel);
      },
      /* Quadermauer: Fuge, zwei Steintöne, oben je Stein ein heller Rand (fein) – k = fester Zufall */
      quader: (x, y, w, h, bw, bh, fuge, a, b, licht, k) => {
        o.P(x, y, w, h, fuge);
        for (let r = 0; r * bh < h; r++)
          for (let c = -1; c * bw < w; c++) {
            const x0 = Math.max(x, x + c * bw + (r % 2 ? bw / 2 : 0)),
              x1 = Math.min(x + w, x + c * bw + (r % 2 ? bw / 2 : 0) + bw - s),
              y0 = y + r * bh,
              hh2 = Math.min(bh - s, y + h - y0);
            if (x1 <= x0 || hh2 <= 0) continue;
            o.P(x0, y0, x1 - x0, hh2, kulH(r + (k || 0), c + 40) < 0.5 ? a : b);
            if (licht) o.d(x0, y0, x1 - x0, s, licht);
          }
      },
      /* Himmel: Farbbänder von oben bis zum Boden, die Übergänge gerastert */
      sky: cols => {
        const n = cols.length,
          bh = Math.ceil(gy / n);
        for (let i = 0; i < n; i++) o.P(0, i * bh, o.W, bh + 1, cols[i]);
        for (let i = 1; i < n; i++) o.raster(0, i * bh - 2 * s, o.W, 2 * s, cols[i], i);
      },
      boden: (c, d) => {
        o.P(0, gy, o.W, o.H - gy, c);
        o.P(0, gy, o.W, s, d);
      },
      flamme: (x, y, k) => bflame(g, Math.round(o.sx(x) * u), Math.round(y * u), t, k),
      schein: (x, y, r, a) => bglow(g, Math.round(o.sx(x) * u), Math.round(y * u), Math.round(r * u), a)
    };
  return o;
}
/* Verschiebung einer Ebene in Einheiten (auf kleinste Schritte gerundet) */
const kulGleit = (n, s) => Math.round((-KULP.x * (KULP.weit[n] || 0)) / s) * s;

/* ── Puffer der stehenden Ebenen ── */
const KULC = { m: new Map() };
/* Eintrag je Volk, Ort und Größe: Plan und gemalte Ebenen; höchstens acht Größen merken */
function kulPuffer(f, ort, o) {
  const key = [f, ort, o.Wv, o.H, o.u, o.gy, o.hh].join('|');
  let e = KULC.m.get(key);
  if (!e) {
    if (KULC.m.size >= 8) KULC.m.delete(KULC.m.keys().next().value);
    e = { key, L: null, c: {} };
    KULC.m.set(key, e);
  }
  return e;
}
/* eine stehende Ebene: einmal in den Puffer malen, dann nur hineinkopieren (mit dem Gleiten der Ebene) */
function kulStehend(e, fn, name, eb, o, Wp, Hp, nacht) {
  if (!fn) return;
  o.ebene(eb);
  const mk = typeof document !== 'undefined' && document.createElement;
  if (!mk || !o.g.drawImage) return fn(o, o.L); /* ohne Puffer: direkt */
  let c = e.c[name];
  if (!c) {
    c = e.c[name] = document.createElement('canvas');
    c.width = (o.Wv + 2 * o.R) * o.u;
    c.height = Hp;
    const pg = c.getContext && c.getContext('2d');
    if (!pg) return fn(o, o.L);
    pg.imageSmoothingEnabled = false;
    const po = kulO(pg, Wp, Hp, o.t, o.u, o.gy, o.hh, o.R, true);
    po.L = o.L;
    fn(po, o.L);
    pg.globalAlpha = 1;
    if (nacht) {
      /* nur über dem Gezeichneten abdunkeln (Nacht im Armeelager) */
      pg.globalCompositeOperation = 'source-atop';
      pg.fillStyle = nacht;
      pg.fillRect(0, 0, c.width, c.height);
      pg.globalCompositeOperation = 'source-over';
    }
  }
  o.g.drawImage(c, Math.round(o.ox * o.u), 0);
}
/* ein Ort in seinen Ebenen; f = Volk, Sz = Szene (K.platz oder K.werk), ort = Name für den Puffer */
function kulBuehne(f, Sz, ort, o, Wp, Hp) {
  const e = kulPuffer(f, ort, o);
  if (!e.L) e.L = (Sz.plan && Sz.plan(o)) || {};
  o.L = e.L;
  if (Sz.wand) {
    kulStehend(e, Sz.wand, 'wand', 'nah', o, Wp, Hp);
  } else {
    kulStehend(e, Sz.himmel, 'himmel', 'himmel', o, Wp, Hp);
    if (Sz.luft) {
      o.ebene('himmel');
      Sz.luft(o, o.L);
    }
    kulStehend(e, Sz.ferne, 'ferne', 'ferne', o, Wp, Hp);
    kulStehend(e, Sz.nah, 'nah', 'nah', o, Wp, Hp);
  }
  o.ebene('nah');
  if (Sz.leben) Sz.leben(o, o.L);
  o.g.globalAlpha = 1;
}
/* Kulisse zeichnen; true = gezeichnet (der Aufrufer lässt dann seine alte Kulisse weg).
   W, H kommen in Einheiten der Ebene; im Feinraster (Transform k > 1) zeichnet die Kulisse selbst in Pixeln. */
function kulZeichne(ort, g, W, H, t) {
  const K = kulVolk();
  if (!K) return false;
  const Sz = ort === 'werk' ? K.werk : K.platz;
  if (!Sz) return false;
  KULP.x += (KULP.ziel - KULP.x) * 0.12;
  const k = (g.getTransform && g.getTransform().a) || 1;
  if (k > 1) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const Wp = W * k,
    Hp = H * k;
  try {
    if (ort === 'saal') {
      /* groß: Einheit so wählen, dass rund 64 Einheiten in die Breite passen (Handy 2, PC 4–6 Pixel) */
      const u = Math.max(1, Math.min(6, Math.round(Wp / 64))),
        UH = Math.ceil(Hp / u),
        gy = UH - Math.max(5, Math.round(UH * 0.08)),
        o = kulO(g, Wp, Hp, t, u, gy, Math.min(gy - 6, Math.max(34, Math.round(UH * 0.42))), KULP.R);
      kulBuehne(S.fac, Sz, ort, o, Wp, Hp);
      kulWachen(o);
      /* abdunkeln, damit die Menüpunkte davor lesbar bleiben; unten dunkler */
      g.fillStyle = 'rgba(8,8,14,.5)';
      g.fillRect(0, 0, Wp, Hp);
      const gr = g.createLinearGradient(0, Hp * 0.7, 0, Hp);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(1, 'rgba(0,0,0,.5)');
      g.fillStyle = gr;
      g.fillRect(0, Math.round(Hp * 0.7), Wp, Hp);
      return true;
    }
    /* Streifen: u = Feinraster der Ebene, Boden 4 Einheiten hoch */
    const UH = Math.ceil(Hp / k),
      o = kulO(g, Wp, Hp, t, k, UH - 4, UH - 4, KULP.R);
    kulBuehne(S.fac, Sz, ort === 'werk' ? 'werk' : 'platz', o, Wp, Hp);
    if (ort === 'lager') {
      /* Nacht über demselben Ort */
      g.fillStyle = 'rgba(8,10,30,.62)';
      g.fillRect(0, 0, Wp, Hp);
    }
    return true;
  } finally {
    if (k > 1) g.restore();
  }
}
/* Kleinigkeiten der Kulisse (Liste wie in 47-burg.js) – für den Saal */
function kulEv() {
  const K = kulVolk();
  return (K && K.ev) || null;
}
/* zwei Wachen des Volkes im Saal: stehen links und rechts, eine geht auf und ab */
function kulWachen(o) {
  if (typeof tsManFolk !== 'function' || typeof tsFolk !== 'function') return;
  o.ebene('nah');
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
/* Stellen über die ganze Breite verteilen, ohne dass sich das Bild sichtbar wiederholt: ab x0 je Abstand ab … ab+streu,
   jede Stelle mit eigenem Zufall r (0..1) und laufender Nummer i */
function kulReihe(o, x0, ab, streu, k) {
  const r = [];
  for (let i = 0, x = x0; x < o.W + 10; i++) {
    r.push({ x: Math.round(x), i, r: kulH(i, k), q: kulH(i + 50, k) });
    x += ab + kulH(i, k + 1) * streu;
  }
  return r;
}

/* ── Kleinteile für hohe Bilder (o.hoch) – in luft oder leben ── */
/* Wolken ziehen langsam; im Feinraster mit hellem Rand oben und Raster unten */
function kulWolken(o, c, a, hell) {
  if (!o.hoch) return;
  for (let k = 0; k < Math.max(3, Math.round(o.W / 90)); k++) {
    const x = ((k * 97 + o.t * (0.8 + k * 0.25)) % (o.W + 40)) - 20,
      y = 3 + ((k * 7) % Math.max(4, Math.round(o.gy * 0.3))),
      w = 12 + (k % 3) * 4;
    o.a(a);
    o.P(x, y, w, 2, c);
    o.P(x + 3, y - 1, w * 0.5, 1, c);
    o.P(x + 5, y + 2, w - 4, 1, c);
    if (hell) {
      o.d(x + 3, y - 1, w * 0.5, 0.5, hell);
      o.d(x + 1, y, 2, 0.5, hell);
    }
    o.raster(x + 6, y + 3, w - 8, 0.5, c);
  }
  o.a(1);
}
/* ein Schwarm zieht alle paar Sekunden durchs Bild, die Flügel schlagen */
function kulVoegel(o, c) {
  if (!o.hoch) return;
  const p = (o.t * 0.035) % 1;
  if (p > 0.6) return;
  for (let k = 0; k < 5; k++) {
    const x = (p / 0.6) * (o.W + 30) - 15 - k * 4,
      y = 5 + Math.round(o.gy * 0.12) + Math.abs(k - 2) * 2 + Math.round(Math.sin(o.t * 0.8 + k) * 1.5),
      f = Math.floor(o.t * 6 + k) % 2;
    if (o.fein) {
      /* feiner Vogel: Körper ein Pixel, Flügel zwei schräge Pixel je Seite */
      o.P(x, y, 0.5, 0.5, c);
      o.P(x - 0.5, y - (f ? 0.5 : 0), 0.5, 0.5, c);
      o.P(x + 0.5, y - (f ? 0.5 : 0), 0.5, 0.5, c);
      o.P(x - 1, y - (f ? 1 : 0), 0.5, 0.5, c);
      o.P(x + 1, y - (f ? 1 : 0), 0.5, 0.5, c);
    } else {
      o.P(x - 1, y - f, 1, 1, c);
      o.P(x, y, 1, 1, c);
      o.P(x + 1, y - f, 1, 1, c);
    }
  }
}
/* funkelnde Punkte zwischen y0 und y1 (Anteil der Höhe bis zum Boden): Sterne oben, Glühwürmchen unten */
function kulSterne(o, c, y0, y1) {
  if (!o.hoch) return;
  for (let i = 0; i < Math.round(o.W / 7); i++) {
    const tw = Math.sin(o.t * (0.6 + kulH(i, 3) * 1.4) + i * 2.1);
    if (tw < -0.2) continue;
    o.a(0.35 + 0.65 * Math.max(0, tw));
    o.P(Math.round(kulH(i, 1) * o.W), Math.round(o.gy * (y0 + kulH(i, 2) * (y1 - y0))), o.s, o.s, c);
    if (o.fein && tw > 0.85) {
      /* heller Stern: kleines Kreuz */
      const x = Math.round(kulH(i, 1) * o.W),
        y = Math.round(o.gy * (y0 + kulH(i, 2) * (y1 - y0)));
      o.P(x - 0.5, y, 0.5, 0.5, c);
      o.P(x + 0.5, y, 0.5, 0.5, c);
      o.P(x, y - 0.5, 0.5, 0.5, c);
      o.P(x, y + 0.5, 0.5, 0.5, c);
    }
  }
  o.a(1);
}
/* Fahne an einer Stange (leben): x, y = Stangenspitze, n = Länge, c = [Tuch, Zeichen] */
function kulFahne(o, x, y, n, h, c, ph) {
  o.P(x, y, o.s, h + 6, '#2a2018');
  for (let j = 0; j < n; j++) {
    const yy = y + 0.5 + Math.round(Math.sin(o.t * 3 + (ph || 0) - j * 0.6) * (j / n) * 2) / 2;
    o.P(x + o.s + j * o.s * 2, yy, o.s * 2, h, j % 5 === 2 && c[1] ? c[1] : c[0]);
    o.d(x + 0.5 + j, yy + h - 0.5, 1, 0.5, '#00000040');
  }
}
/* hängendes Banner (leben): x, y = Mitte der Querstange, w × h, c = [Tuch, Zeichen, Saum]; unten Schwalbenschwanz,
   das Tuch schwingt unten mehr als oben */
function kulBanner(o, x, y, w, h, c, ph) {
  const { P, d, s, t } = o,
    x0 = x - w / 2;
  P(x0 - 1, y, w + 2, s, '#2a2018');
  for (let yy = 0; yy < h; yy += s) {
    const sw = Math.round(Math.sin(t * 1.6 + (ph || 0) - yy * 0.25) * (yy / h) * 1.2 / s) * s,
      cut = yy > h - 2 ? Math.min(w / 2, (yy - (h - 2)) * 1.5) : 0;
    P(x0 + sw, y + s + yy, w / 2 - cut, s, c[0]);
    P(x0 + sw + w / 2 + cut, y + s + yy, w / 2 - cut, s, c[0]);
    d(x0 + sw + w - s, y + s + yy, s, s, '#00000030');
    if (c[2]) d(x0 + sw, y + s + yy, s, s, c[2]);
  }
  /* Zeichen: Raute in der Mitte */
  if (c[1]) {
    const sw = Math.round(Math.sin(t * 1.6 + (ph || 0) - h * 0.1) * 0.5 / s) * s,
      cy = y + s + Math.round(h * 0.4);
    P(x - 0.5 + sw, cy - 1, 1, 2, c[1]);
    P(x - 1 + sw, cy - 0.5, 2, 1, c[1]);
  }
}

/* ══ Vordere Schicht (Florens, 10.12.: „Gerne auch in zwei oder drei Schichten“) ══
   Vor Figuren und Requisiten steht eine dunkle Schicht am unteren Rand – Gras, Steine, Schilf, Gerümpel –, die Füße
   und Sockel teilweise verdeckt und dem Bild Tiefe gibt. Eine Kulisse liefert dafür vorn(o, L) (steht fest, im
   Puffer) und auf Wunsch vornLeben(o, L) (bewegt, z. B. wiegendes Gras), in platz und werk. Fehlt vorn in werk,
   gilt KUL_WERK_VORN (Säcke, Fässer, Kohle). Bei Nacht (Armeelager) wird die Schicht mit abgedunkelt.
   Nur im Feinraster (PC); am Handy ist der Streifen zu flach dafür.
   Aufruf: kulVorn(ort, …) nach den Figuren (42-tabscene.js, Ebene after). */
function kulVorn(ort, g, W, H, t) {
  const K = kulVolk();
  if (!K) return false;
  const Sz = ort === 'werk' ? K.werk : K.platz,
    vorn = (Sz && Sz.vorn) || (ort === 'werk' && KUL_WERK_VORN);
  if (!vorn) return false;
  const k = (g.getTransform && g.getTransform().a) || 1;
  if (k < 2) return false; /* nur im Feinraster: im flachen Handy-Streifen würde sie die Figuren verdecken */
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  try {
    const Wp = W * k,
      Hp = H * k,
      UH = Math.ceil(Hp / k),
      o = kulO(g, Wp, Hp, t, k, UH - 4, UH - 4, KULP.R),
      e = kulPuffer(S.fac, 'vorn-' + ort, o);
    if (!e.L) e.L = (Sz && Sz.plan && Sz.plan(o)) || {};
    o.L = e.L;
    kulStehend(e, vorn, 'vorn', 'nah', o, Wp, Hp, ort === 'lager' ? 'rgba(8,10,30,.62)' : null);
    o.ebene('nah');
    if (Sz && Sz.vornLeben) {
      Sz.vornLeben(o, o.L);
      if (ort === 'lager') g.globalAlpha = 1;
    }
    g.globalAlpha = 1;
    return true;
  } finally {
    g.restore();
  }
}
/* Grasbüschel: n Halme bis Höhe h, Fuß am unteren Bildrand (o.H); c = [dunkel, hell] */
function kulGras(o, x, h, c, n) {
  const { P, s, H } = o;
  n = n || 5;
  for (let i = 0; i < n; i++) {
    const hh = h * (0.5 + kulH(x * 7 + i, 3) * 0.5),
      dx = (i - n / 2) * s * 1.5,
      lean = (kulH(i, x) - 0.5) * 2;
    for (let y = 0; y < hh; y += s) P(x + dx + Math.round((lean * y * y) / hh / 2 / s) * s, H - s - y, s, s, y > hh * 0.6 && c[1] ? c[1] : c[0]);
  }
}
/* Stein am unteren Rand: w × h, mit heller Kante oben links */
function kulStein(o, x, w, h, c, hell) {
  const { P, d, H } = o;
  for (let y = 0; y < h; y += o.s) {
    const hw = w * Math.sqrt(1 - Math.pow(y / h, 2)) * 0.5;
    P(x - hw, H - o.s - y, hw * 2, o.s, c);
  }
  if (hell) {
    d(x - w * 0.3, H - h + 0.5, w * 0.35, 0.5, hell);
    d(x - w * 0.4, H - h * 0.7, 0.5, 1, hell);
  }
}
/* Busch: runde Ballen mit Blättern, oben heller; bl = Blütenfarbe oder null */
function kulBusch(o, x, w, h, c, hell, bl) {
  const { P, d, H } = o;
  for (let y = 0; y < h; y += o.s) {
    const hw = (w / 2) * Math.sqrt(1 - Math.pow(y / h, 2)) * (0.85 + 0.15 * Math.sin(y * 3 + x));
    P(x - hw, H - o.s - y, hw * 2, o.s, c);
    if (y > h * 0.55 && kulH(Math.floor(x + y * 4), 5) < 0.5) d(x - hw + 0.5, H - o.s - y, Math.max(0.5, hw * 0.6), 0.5, hell);
  }
  if (bl) for (let i = 0; i < 4; i++) d(x - w * 0.35 + kulH(i, x) * w * 0.7, H - h * (0.35 + kulH(x, i) * 0.55), 0.5, 0.5, bl);
}
/* Werkstatt ohne eigene vordere Schicht: Säcke, Fässer, ein Kohlehaufen, Werkzeug am Boden */
function KUL_WERK_VORN(o) {
  const { P, d, W, H } = o;
  for (let x = 6; x < W; x += 40 + kulH(x, 1) * 50) {
    const v = kulH(x, 2);
    if (v < 0.35) {
      /* Sack */
      P(x, H - 5, 5, 5, '#2a2218');
      P(x + 1, H - 6, 3, 1, '#2a2218');
      d(x + 0.5, H - 5, 2, 0.5, '#4a3a28');
      d(x + 2, H - 6.5, 1, 0.5, '#1a140e');
    } else if (v < 0.65) {
      /* Fass mit Reifen */
      P(x, H - 7, 6, 7, '#2a1c12');
      P(x - 0.5, H - 5, 7, 3, '#2a1c12');
      d(x, H - 6, 6, 0.5, '#4a4640');
      d(x - 0.5, H - 2, 7, 0.5, '#4a4640');
      d(x + 1, H - 7, 0.5, 7, '#3a2a1c');
    } else {
      /* Kohlehaufen mit Glanz */
      for (let y = 0; y < 3; y += o.s) P(x - 4 + y, H - o.s - y, 8 - y * 2, o.s, '#121214');
      d(x - 1, H - 2.5, 0.5, 0.5, '#4a4a50');
      d(x + 1, H - 1.5, 0.5, 0.5, '#4a4a50');
    }
  }
}
