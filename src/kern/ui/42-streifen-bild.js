/* Autobattler · Midjourney-Bilder für die Bildstreifen und den Startbildschirm (Florens, 12.12.: „hochwertigere Grafiken
   überall wo es noch keine gibt. Die Bildstreifen etc.“; Karte: „Midjourney je Ort und Volk“; Doc claude/bilder-schrift.md).

   Liegt für das gespielte Volk und den Ort ein Bild vor (Liste STREIFEN_BILDER, erzeugt von tools/streifen/pixeln.py,
   Dateien css/ui-streifen/<volk>-<ort>.png), ersetzt es die gezeichnete Kulisse samt Möbeln: das Bild steht fest
   (kein Gleiten – Parallax gibt es nur bei gezeichnetem Himmel und Ferne), darüber läuft eine kleine lebendige Schicht
   (Figuren, Funken, Feuer, Wind in den Bäumen; SB_LEBEN, sbWindBilder). Fehlt das Bild oder ist es noch nicht geladen, zeichnet alles wie bisher.

   Orte: platz (Truppen), werk (Alchemie), magie, lager (Armeelager), markt (Draft); start (Startbildschirm, ohne Volk).
   Größe: ein Bildpunkt = ein Pixel der Leinwand (am PC zwei Bildschirmpunkte). Ist die Leinwand niedriger oder höher
   als das Bild, wird auf ihre Höhe gestreckt (Handy); in der Breite wiederholt es sich (Midjourney --tile: nahtlos).
   Neuer Ort: Eintrag in SB_ORT (Reiter → Ort) und SB_LEBEN. Figuren: <volk>-streifenfiguren.js (tools/sprites/streifen.py)
   laden nach diesem Modul. Lädt nach 47-burg.js (bpx, bglow, bflame, bhash). */

const SBLD = { img: {}, gezeichnet: false, wahl: 0 };
/* Reiter beim Rüsten → Ort */
const SB_ORT = { units: 'platz', ench: 'werk', magie: 'magie', gear: 'lager' };

/* Bild eines Schlüssels (z. B. 'zw-platz'); die Variante wird einmal je Feldzug gewählt und bleibt bis zum Ende
   (Florens, 12.12.: „einmal im Feldzug, dann fest bis zum Ende“), gespeichert in S.sbw, also auch nach „Feldzug
   fortsetzen“. Uhrzeit statt Math.random: der Zufall der Schlachten bleibt unberührt. Vor dem ersten Feldzug
   (Startbildschirm) gilt die Uhrzeit des Seitenaufrufs. */
hookOn('newRun', () => (S.sbw = (Date.now() % 9973) + 1));
function sbWahl() {
  if (typeof S !== 'undefined' && S && S.sbw) return S.sbw;
  if (!SBLD.wahl) SBLD.wahl = Date.now();
  return SBLD.wahl;
}
function sbBild(schluessel) {
  const V = typeof STREIFEN_BILDER !== 'undefined' && STREIFEN_BILDER[schluessel];
  if (!V || !V.length || typeof Image === 'undefined') return null;
  const [name, w, h, feuer, wind, sterne] = V[sbWahl() % V.length];
  let e = SBLD.img[name];
  if (!e) {
    e = SBLD.img[name] = { im: new Image(), w, h, feuer: feuer || [], sterne: sterne || [], wind: null, ok: false };
    e.im.onload = () => (e.ok = true);
    e.im.src = `css/ui-streifen/${name}.png`;
    if (wind) {
      /* Bäume allein (pixeln.py wind): daraus werden die Wind-Bilder (sbWindBilder); bis dahin stehen sie */
      const wi = new Image();
      wi.onload = () => (e.windIm = wi);
      wi.src = `css/ui-streifen/${name}-wind.png`;
    }
  }
  return e.ok ? e : null;
}

/* Bild über die ganze Leinwand: auf ihre Höhe gebracht, in der Breite wiederholt; g ohne Transform (Pixel) */
function sbMalen(g, e, Wp, Hp, decken, quelle) {
  const im = quelle || e.im;
  g.imageSmoothingEnabled = false;
  if (decken) {
    /* Startbildschirm: füllt die Fläche ganz aus, Mitte bleibt sichtbar */
    const s = Math.max(Wp / e.w, Hp / e.h),
      w = Math.ceil(e.w * s),
      h = Math.ceil(e.h * s);
    g.drawImage(im, Math.floor((Wp - w) / 2), Math.floor((Hp - h) / 2), w, h);
    return;
  }
  const s = Hp / e.h,
    w = Math.round(e.w * s);
  for (let x = 0; x < Wp; x += w) g.drawImage(im, x, 0, w, Hp);
}

/* Das Bild lebt (Florens, 12.12.: „Wird es auch animiert?“): an den Feuerstellen, die tools/streifen/pixeln.py im Bild
   findet, flackern Schein und Flammenspitze, über manchen steigt Rauch; dazu Wetter je Volk (SB_WETTER).
   Alles in Pixeln der Leinwand (ohne Transform); s = Leinwand-Pixel je Bildpunkt, w = Breite einer Kachel. */
function sbFeuer(g, e, t, s, w, Wp) {
  e.feuer.forEach(([fx, fy], i) => {
    const flack = 0.55 + 0.25 * Math.sin(t * (7 + (i % 5)) + i * 1.7) + 0.2 * Math.sin(t * 13 + i);
    for (let x0 = 0; x0 < Wp; x0 += w) {
      const x = x0 + fx * s,
        y = fy * s;
      bglow(g, x, y + s, Math.max(4, Math.round(7 * s)), flack * 0.8);
      /* Flammenspitze springt: ein heller Bildpunkt darüber, mal links, mal rechts */
      const k = Math.floor(t * 8 + i * 3) % 3;
      if (k < 2) bpx(g, Math.round(x + (k - 0.5) * s), Math.round(y - s), Math.ceil(s), Math.ceil(s), k ? '#ffe08a' : '#ffb347');
      /* Rauch über jeder dritten Stelle */
      if (i % 3 === 0)
        for (let r = 0; r < 3; r++) {
          const p = (t * 0.25 + r / 3 + i * 0.13) % 1;
          g.globalAlpha = 0.35 * (1 - p);
          bpx(g, Math.round(x + Math.sin(p * 5 + i) * 2 * s), Math.round(y - s * (2 + p * 14)), Math.ceil(s), Math.ceil(s), '#8a8e98');
        }
      g.globalAlpha = 1;
    }
  });
}
/* Wetter je Volk über dem ganzen Bild */
const SB_WETTER = {
  /* Schneeflocken fallen schräg */
  schnee(g, Wp, Hp, t, s) {
    for (let i = 0, n = Math.round(Wp / (6 * s)); i < n; i++) {
      const v = 0.4 + bhash(i, 7) * 0.6,
        y = ((t * 9 * v + bhash(i, 8) * Hp) % Hp) | 0,
        x = ((bhash(i, 9) * Wp + y * 0.4 + Math.sin(t + i) * 2 * s) % Wp) | 0;
      g.globalAlpha = 0.5 + 0.4 * v;
      bpx(g, x, y, Math.ceil(s * (v > 0.8 ? 1 : 0.5)) || 1, Math.ceil(s * (v > 0.8 ? 1 : 0.5)) || 1, '#e8e4f0');
    }
    g.globalAlpha = 1;
  },
  /* Nebelbänke ziehen langsam unten durchs Bild */
  nebel(g, Wp, Hp, t, s) {
    for (let k = 0; k < 4; k++) {
      const w = Wp * 0.45,
        x = ((t * (3 + k) * s + k * Wp * 0.3) % (Wp + w)) - w,
        y = Hp * (0.55 + k * 0.1);
      g.globalAlpha = 0.12;
      g.fillStyle = '#c8d0d8';
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(3 * s));
      g.fillRect(Math.round(x + w * 0.15), Math.round(y - 2 * s), Math.round(w * 0.6), Math.round(2 * s));
    }
    g.globalAlpha = 1;
  },
  /* Lichtfunken schweben */
  funkeln(g, Wp, Hp, t, s) {
    for (let i = 0, n = Math.round(Wp / (25 * s)); i < n; i++) {
      const a = Math.sin(t * (0.8 + bhash(i, 4)) + i * 2);
      if (a < 0.3) continue;
      g.globalAlpha = a * 0.8;
      bpx(g, Math.round(bhash(i, 5) * Wp), Math.round(bhash(i, 6) * Hp * 0.8 + Math.sin(t * 0.5 + i) * 3 * s), Math.ceil(s), Math.ceil(s), '#fff2b0');
    }
    g.globalAlpha = 1;
  }
};
/* welches Wetter wo: Volk → Ort → Wetter ('*' = alle Orte); ohne Eintrag keins. Innen (werk, magie) meist keins. */
const SB_WETTER_VON = {
  ba: { platz: 'schnee', lager: 'schnee', markt: 'schnee' },
  gr: { platz: 'nebel', lager: 'nebel', markt: 'nebel', magie: 'funkeln' },
  mb: { platz: 'nebel', lager: 'nebel', markt: 'nebel' },
  he: { platz: 'funkeln', magie: 'funkeln' },
  de: { magie: 'funkeln' },
  zw: { magie: 'funkeln' },
  or: {},
  sr: { magie: 'funkeln' }
};

/* Wind in den Bäumen (Florens, 12.12.: „Wind durch die Bäume wehen lassen“; „sieht noch nicht smooth aus“): einmal
   SB_WIND.n fertige Bilder rechnen (Bild + Bäume, jeder Baum-Bildpunkt einzeln versetzt), dann je Takt nur eines
   zeigen. Versatz dx(x, y) = gerundete Welle, die schräg durch die Kronen läuft: die Grenze zwischen 0 und ±1 wandert
   Bildpunkt für Bildpunkt weiter – das Laub wogt, statt in Blöcken zu springen. Oben schwingt es mehr als unten. */
const SB_WIND = { n: 32, dauer: 4, welle: 0.05 };
function sbWindBilder(e) {
  if (e.frames || !e.windIm || !e.ok || typeof document === 'undefined' || !document.createElement) return;
  const w = e.w,
    h = e.h,
    mk = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    },
    c0 = mk(),
    g0 = c0.getContext && c0.getContext('2d');
  if (!g0 || !g0.getImageData) return (e.frames = []);
  let basis, baum;
  try {
    g0.drawImage(e.im, 0, 0);
    basis = g0.getImageData(0, 0, w, h);
    g0.clearRect(0, 0, w, h);
    g0.drawImage(e.windIm, 0, 0);
    baum = g0.getImageData(0, 0, w, h).data;
  } catch (err) {
    /* Bild aus fremder Quelle (z. B. file://): Pixel nicht lesbar – dann ohne Wind */
    return (e.frames = []);
  }
  const yMax = h * 0.8;
  e.frames = [];
  for (let f = 0; f < SB_WIND.n; f++) {
    const c = mk(),
      g = c.getContext('2d'),
      out = new ImageData(new Uint8ClampedArray(basis.data), w, h),
      o = out.data,
      ph = (f / SB_WIND.n) * Math.PI * 2;
    for (let y = 0; y < yMax; y++) {
      const amp = 1.25 * Math.pow(1 - y / yMax, 0.6);
      for (let x = 0; x < w; x++) {
        const q = (y * w + x) * 4;
        if (!baum[q + 3]) continue;
        /* Welle läuft nach rechts; zweite, langsamere Welle macht Böen. Ganze Kachel: Phase passt an den Rändern */
        const dx = Math.round(amp * (0.75 * Math.sin(ph - ((x * Math.PI * 2) / w) * Math.round(w * SB_WIND.welle / 6)) + 0.35 * Math.sin(ph * 2 + y * 0.3)));
        const xn = x + dx;
        if (!dx || xn < 0 || xn >= w) continue;
        const z = (y * w + xn) * 4;
        o[z] = baum[q];
        o[z + 1] = baum[q + 1];
        o[z + 2] = baum[q + 2];
      }
    }
    g.putImageData(out, 0, 0);
    e.frames.push(c);
  }
}
/* aktuelles Bild des Streifens: mit Wind das passende vorgerechnete, sonst das Bild selbst */
function sbBildJetzt(e, t) {
  sbWindBilder(e);
  return e.frames && e.frames.length ? e.frames[Math.floor((t / SB_WIND.dauer) * SB_WIND.n) % SB_WIND.n] : e.im;
}

/* ── Figuren: Pixel-Sprites der Einheiten in Seitenansicht (tools/sprites/streifen.py, <volk>-streifenfiguren.js;
   Florens, 12.12.: „Die Figuren wirken jetzt sehr albern. Ich brauche dann hochwertigere, oder besser animierte“) ──
   Rollen: nah (übt den Kampf), fern (schießt), geher. Bilder: 0 Stehen · 1/2 Gehen · 3 Ausholen · 4 Schlagen · 5 Schießen. */
const SB_FIG = {};
function regStreifenFiguren(volk, d) {
  SB_FIG[volk] = d;
}
function sbFigBild(d) {
  if (!d.img) {
    d.img = new Image();
    d.img.src = d.src;
  }
  return d.img.complete && d.img.naturalWidth ? d.img : null;
}
/* Figur zeichnen: (x, y) = Fußpunkt in Pixeln der Leinwand, s = Maßstab (Bildhöhe zu Leinwand), links = gespiegelt */
function sbFigur(g, rolle, bild, x, y, s, links) {
  const D = SB_FIG[typeof S !== 'undefined' && S && S.fac],
    d = D && D[rolle],
    im = d && sbFigBild(d);
  if (!im) return false;
  const b = Math.round(d.b * s),
    h = Math.round(d.h * s);
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (links) g.scale(-1, 1);
  g.drawImage(im, bild * d.b, 0, d.b, d.h, -Math.round(d.fx * s), -Math.round(d.fy * s), b, h);
  g.restore();
  return true;
}
/* Gehen über die ganze Breite: Bild 1/2 im Wechsel, dazwischen 0; v = Anteil der Breite je Sekunde (negativ: links) */
function sbGeht(g, rolle, Wp, y, t, v, ph, s) {
  const span = Wp + 60 * s,
    p = (((t * v + ph) % 1) + 1) % 1,
    x = v > 0 ? p * span - 30 * s : Wp + 30 * s - p * span,
    sch = Math.floor(t * 5 + ph * 7) % 4;
  sbFigur(g, rolle, sch === 1 ? 1 : sch === 3 ? 2 : 0, x, y, s, v < 0);
}
/* Kampfübung: zwei stehen sich gegenüber, holen abwechselnd aus und schlagen */
function sbUeben(g, x, y, t, s) {
  const takt = (t * 1.6) % 2,
    a = takt < 0.5 ? 3 : takt < 0.8 ? 4 : 0,
    b = takt >= 1 && takt < 1.5 ? 3 : takt >= 1.5 && takt < 1.8 ? 4 : 0;
  sbFigur(g, 'nah', a, x - 9 * s, y, s, false);
  sbFigur(g, 'nah', b, x + 9 * s, y, s, true);
  if (a === 4 || b === 4) {
    /* Funke, wo die Klingen sich treffen */
    bpx(g, Math.round(x), Math.round(y - 20 * s), Math.ceil(s), Math.ceil(s), '#fff2b0');
    bpx(g, Math.round(x + s), Math.round(y - 21 * s), Math.ceil(s), Math.ceil(s), '#ffe08a');
  }
}
/* lebendige Schicht je Ort, in Pixeln der Leinwand: Wp, Hp, y = Boden (Fußlinie), s = Maßstab */
const SB_LEBEN = {
  platz(g, Wp, Hp, t, y, s) {
    sbUeben(g, Wp * 0.42, y, t, s);
    /* Schütze rechts: zielt, schießt alle vier Sekunden */
    const z = (t % 4) / 4;
    sbFigur(g, 'fern', z > 0.7 && z < 0.85 ? 5 : 0, Wp * 0.78, y, s, false);
    /* der Pfeil fliegt nach rechts aus dem Bild */
    if (z > 0.75) bpx(g, Wp * 0.78 + (10 + ((z - 0.75) / 0.25) * 160) * s, y - 17 * s, 5 * s, Math.max(1, Math.round(s * 0.5)), '#d8d0b8');
    sbGeht(g, 'geher', Wp, y, t, 0.035, 0, s);
  },
  werk(g, Wp, Hp, t, y, s) {
    /* einer schlägt am Amboss, Funken fliegen */
    const takt = (t * 1.5) % 1;
    sbFigur(g, 'nah', takt < 0.5 ? 3 : 4, Wp * 0.2, y, s, false);
    if (takt >= 0.5 && takt < 0.75) sbFunken(g, Wp * 0.2 + 14 * s, y - 12 * s, t, s);
    sbGeht(g, 'geher', Wp, y, t, 0.025, 0.3, s);
  },
  magie(g, Wp, Hp, t, y, s) {
    sbGeht(g, 'geher', Wp, y, t, 0.02, 0.6, s);
    for (let i = 0; i < 10; i++) {
      const p = (t * 0.15 + i / 10) % 1;
      g.globalAlpha = Math.sin(p * Math.PI) * 0.8;
      bpx(g, Math.round((i * 137 + Math.sin(t + i) * 6) % Wp), Math.round(y - 8 * s - p * (Hp * 0.7)), Math.ceil(s), Math.ceil(s), ['#b07cff', '#5fb8ff', '#ffe08a'][i % 3]);
    }
    g.globalAlpha = 1;
  },
  lager(g, Wp, Hp, t, y, s) {
    /* zwei stehen am Feuer, eine Wache geht langsam */
    const fx = Wp * 0.55;
    bglow(g, Math.round(fx), Math.round(y - 4 * s), Math.round(30 * s), 0.7 + 0.2 * Math.sin(t * 3));
    for (let i = 0; i < 3; i++) bflame(g, Math.round(fx - 2 * s + i * 2 * s), Math.round(y - s), t, i);
    sbFigur(g, 'geher', 0, fx - 14 * s, y, s, false);
    sbFigur(g, 'nah', 0, fx + 14 * s, y, s, true);
    sbGeht(g, 'fern', Wp, y, t, 0.015, 0.5, s);
  },
  markt(g, Wp, Hp, t, y, s) {
    sbGeht(g, 'geher', Wp, y, t, 0.03, 0, s);
    sbGeht(g, 'nah', Wp, y, t, -0.022, 0.4, s);
    sbGeht(g, 'fern', Wp, y, t, 0.018, 0.75, s);
  }
};
/* Funken an der Esse (Pixel der Leinwand) */
function sbFunken(g, x, y, t, s) {
  for (let i = 0; i < 5; i++) {
    const p = (t * 2.3 + i / 5) % 1;
    g.globalAlpha = 1 - p;
    bpx(g, Math.round(x + Math.sin(i * 2.3 + t) * 4 * s), Math.round(y - p * 10 * s), Math.ceil(s), Math.ceil(s), p < 0.4 ? '#ffe08a' : '#ff9a3c');
  }
  g.globalAlpha = 1;
}

/* Streifen mit Bild zeichnen; true = gezeichnet (dann lässt der Aufrufer seine Zeichnung weg).
   W, H in Einheiten der Ebene (Transform k aus burgLayer); ort wie oben. */
function sbZeichne(ort, g, W, H, t) {
  const f = typeof S !== 'undefined' && S && S.fac,
    e = ort && f && sbBild(`${f}-${ort}`);
  SBLD.gezeichnet = !!e;
  if (!e || !g.drawImage) return false;
  const k = (g.getTransform && g.getTransform().a) || 1;
  const Wp = W * k,
    Hp = H * k,
    sk = Hp / e.h,
    w = Math.round(e.w * sk),
    wetter = SB_WETTER[(SB_WETTER_VON[f] || {})[ort]];
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  sbMalen(g, e, Wp, Hp, false, sbBildJetzt(e, t));
  sbFeuer(g, e, t, sk, w, Wp);
  /* Figuren auf dem Boden: drei Bildpunkte über dem unteren Rand */
  const L = SB_LEBEN[ort];
  if (L) L(g, Wp, Hp, t, Hp - Math.round(3 * sk), sk);
  /* Kleinigkeiten (42-streifen-kleinigkeiten.js) */
  if (typeof sbKleinigkeiten === 'function') sbKleinigkeiten(g, ort, e, Wp, Hp, t, Hp - Math.round(3 * sk), sk, w);
  if (wetter) wetter(g, Wp, Hp, t, sk);
  g.restore();
  return true;
}
/* Startbildschirm: Bild deckt die Fläche; true = gezeichnet */
/* Startbildschirm (Florens, 12.12.: „Ja“ zu belebtem Startbild): Bild deckend, darüber Sterne funkeln, Fackeln und
   Fenster flackern (Orte aus pixeln.py), dünne Wolkenbänder ziehen, ab und zu Sternschnuppe und Vogelzug.
   Maßstab: s Bildschirmpunkte je Bildpunkt, (ox, oy) linke obere Ecke des Bildes */
const SB_START = { wolken: 3, schnuppe: 14, voegel: 19 };
function sbStart(g, W, H, t) {
  const e = sbBild('start');
  if (!e || !g.drawImage) return false;
  const k = (g.getTransform && g.getTransform().a) || 1,
    Wp = W * k,
    Hp = H * k;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  sbMalen(g, e, Wp, Hp, true);
  if (t !== undefined) {
    const s = Math.max(Wp / e.w, Hp / e.h),
      ox = Math.floor((Wp - Math.ceil(e.w * s)) / 2),
      oy = Math.floor((Hp - Math.ceil(e.h * s)) / 2);
    sbStartSterne(g, e, t, s, ox, oy);
    if (!(typeof BURG !== 'undefined' && BURG.calm)) sbStartHimmel(g, e, t, s, ox, oy);
    g.translate(ox, oy);
    sbFeuer(g, e, t, s, Wp + 1, Wp);
  }
  g.restore();
  return true;
}
function sbStartSterne(g, e, t, s, ox, oy) {
  const p = Math.max(1, Math.round(s * 0.5));
  e.sterne.forEach(([x, y], i) => {
    const a = 0.5 + 0.5 * Math.sin(t * (0.5 + bhash(i, 11) * 1.5) + i * 2.3);
    if (a < 0.15) return;
    const cx = ox + (x + 0.5) * s,
      cy = oy + (y + 0.5) * s;
    g.globalAlpha = a * (0.45 + bhash(i, 12) * 0.5);
    bpx(g, Math.round(cx - p / 2), Math.round(cy - p / 2), p, p, '#eae4d2');
    /* die hellsten blitzen kurz als Kreuz auf */
    if (bhash(i, 13) > 0.8 && a > 0.92) {
      g.globalAlpha = (a - 0.92) * 8;
      bpx(g, Math.round(cx - p * 1.5), Math.round(cy - p / 2), p * 3, p, '#fff6dc');
      bpx(g, Math.round(cx - p / 2), Math.round(cy - p * 1.5), p, p * 3, '#fff6dc');
    }
  });
  g.globalAlpha = 1;
}
function sbStartHimmel(g, e, t, s, ox, oy) {
  const W = e.w * s,
    q = Math.max(1, Math.round(s));
  /* Wolkenbänder: wandern langsam nach rechts; Umriss aus Bildpunkt-Säulen, in der Mitte dicker, oben heller Saum */
  for (let i = 0; i < SB_START.wolken; i++) {
    const nc = Math.round(e.w * (0.12 + bhash(i, 21) * 0.1)),
      bw = nc * q,
      x = ox + (((t * (1.2 + i * 0.5) * s + bhash(i, 22) * W) % (W + bw)) - bw),
      y = oy + Math.round(e.h * (0.36 + i * 0.07)) * s;
    for (let c = 0; c < nc; c++) {
      const u = c / nc,
        hh = Math.round(Math.sin(Math.PI * u) * (2 + bhash(i, 23) * 2) + Math.sin(u * 17 + i) * 0.8);
      if (hh < 1) continue;
      const cx = Math.round(x + c * q);
      g.globalAlpha = 0.5;
      bpx(g, cx, Math.round(y - hh * q), q, hh * q + q, '#262d40');
      g.globalAlpha = 0.35;
      bpx(g, cx, Math.round(y - hh * q), q, q, '#6a6e86');
    }
  }
  /* Sternschnuppe: alle SB_START.schnuppe Sekunden eine, knapp eine Sekunde lang */
  const n = Math.floor(t / SB_START.schnuppe),
    f = t / SB_START.schnuppe - n;
  if (f < 0.07) {
    const p = f / 0.07,
      x0 = ox + (0.15 + bhash(n, 31) * 0.6) * W,
      y0 = oy + (0.05 + bhash(n, 32) * 0.2) * e.h * s,
      L = 40 * s;
    for (let j = 0; j < 8; j++) {
      g.globalAlpha = (1 - j / 8) * (1 - p) * 0.9;
      bpx(g, Math.round(x0 + (p * L) - j * q * 1.5), Math.round(y0 + (p * L) * 0.35 - j * q * 0.5), q, q, '#fff2c8');
    }
  }
  /* Vogelzug: ein kleiner Schwarm quert den Abendhimmel */
  const m = Math.floor(t / SB_START.voegel),
    v = (t - m * SB_START.voegel) / 9;
  if (v < 1) {
    const y0 = oy + e.h * (0.42 + bhash(m, 41) * 0.12) * s,
      x0 = ox - 20 * s + v * (W + 40 * s);
    g.globalAlpha = 0.85;
    for (let j = 0; j < 5; j++) {
      const bx = Math.round(x0 - j * 5 * q - (j % 2) * 2 * q),
        by = Math.round(y0 + (j % 2 ? 3 : -j) * q),
        auf = Math.floor(t * 6 + j) % 2;
      bpx(g, bx, by, q, q, '#141820');
      bpx(g, bx - q, by - auf * q, q, q, '#141820');
      bpx(g, bx + q, by - auf * q, q, q, '#141820');
    }
    g.globalAlpha = 1;
  }
  g.globalAlpha = 1;
}
