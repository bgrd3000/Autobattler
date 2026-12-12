/* Autobattler · Midjourney-Bilder für die Bildstreifen und den Startbildschirm (Florens, 12.12.: „hochwertigere Grafiken
   überall wo es noch keine gibt. Die Bildstreifen etc.“; Karte: „Midjourney je Ort und Volk“; Doc claude/bilder-schrift.md).

   Liegt für das gespielte Volk und den Ort ein Bild vor (Liste STREIFEN_BILDER, erzeugt von tools/streifen/pixeln.py,
   Dateien css/ui-streifen/<volk>-<ort>.png), ersetzt es die gezeichnete Kulisse samt Möbeln: das Bild steht fest
   (kein Gleiten – Parallax gibt es nur bei gezeichnetem Himmel und Ferne), darüber läuft eine kleine lebendige Schicht
   (Figuren, Funken, Feuer; SB_LEBEN). Fehlt das Bild oder ist es noch nicht geladen, zeichnet alles wie bisher.

   Orte: platz (Truppen), werk (Alchemie), magie, lager (Armeelager), markt (Draft); start (Startbildschirm, ohne Volk).
   Größe: ein Bildpunkt = ein Pixel der Leinwand (am PC zwei Bildschirmpunkte). Ist die Leinwand niedriger oder höher
   als das Bild, wird auf ihre Höhe gestreckt (Handy); in der Breite wiederholt es sich (Midjourney --tile: nahtlos).
   Neuer Ort: Eintrag in SB_ORT (Reiter → Ort) und SB_LEBEN. Lädt nach 42-tabscene-figuren.js (tsMan, tsFolk). */

const SBLD = { img: {}, gezeichnet: false, wahl: 0 };
/* Reiter beim Rüsten → Ort */
const SB_ORT = { units: 'platz', ench: 'werk', magie: 'magie', gear: 'lager' };

/* Bild eines Schlüssels (z. B. 'zw-platz'); Varianten wechseln je Seitenaufruf (Uhrzeit, nicht Math.random: der
   Zufall der Schlachten bleibt unberührt) */
function sbBild(schluessel) {
  const V = typeof STREIFEN_BILDER !== 'undefined' && STREIFEN_BILDER[schluessel];
  if (!V || !V.length || typeof Image === 'undefined') return null;
  if (!SBLD.wahl) SBLD.wahl = Date.now();
  const [name, w, h, feuer] = V[SBLD.wahl % V.length];
  let e = SBLD.img[name];
  if (!e) {
    e = SBLD.img[name] = { im: new Image(), w, h, feuer: feuer || [], ok: false };
    e.im.onload = () => (e.ok = true);
    e.im.src = `css/ui-streifen/${name}.png`;
  }
  return e.ok ? e : null;
}

/* Bild über die ganze Leinwand: auf ihre Höhe gebracht, in der Breite wiederholt; g ohne Transform (Pixel) */
function sbMalen(g, e, Wp, Hp, decken) {
  g.imageSmoothingEnabled = false;
  if (decken) {
    /* Startbildschirm: füllt die Fläche ganz aus, Mitte bleibt sichtbar */
    const s = Math.max(Wp / e.w, Hp / e.h),
      w = Math.ceil(e.w * s),
      h = Math.ceil(e.h * s);
    g.drawImage(e.im, Math.floor((Wp - w) / 2), Math.floor((Hp - h) / 2), w, h);
    return;
  }
  const s = Hp / e.h,
    w = Math.round(e.w * s);
  for (let x = 0; x < Wp; x += w) g.drawImage(e.im, x, 0, w, Hp);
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

/* lebendige Schicht je Ort; W, H, gy in Einheiten der Ebene (Transform wie in den Szenen, 42-tabscene.js) */
const SB_LEBEN = {
  platz(g, W, H, t, gy) {
    const F = tsFolk();
    /* zwei üben den Schwertkampf in der Mitte, ein Dritter geht über den Platz */
    const m = Math.round(W * 0.5),
      hieb = Math.sin(t * 4) > 0.6;
    tsMan(g, m - 4, gy, F.cloth[0], 0, F.helm);
    tsMan(g, m + 2, gy, F.cloth[1], 1, F.helm);
    if (hieb) tpx(g, m, gy - 9, 1, 1, '#ffe08a');
    sbGeher(g, W, gy, t, 0.11, F.cloth[2], F.helm, 0);
  },
  werk(g, W, H, t, gy) {
    const F = tsFolk();
    sbGeher(g, W, gy, t, 0.07, F.cloth[3], null, 0.3);
    sbFunken(g, Math.round(W * 0.18), gy - 6, t);
  },
  magie(g, W, H, t, gy) {
    const F = tsFolk();
    sbGeher(g, W, gy, t, 0.05, F.cloth[1], null, 0.6);
    /* Lichtfunken steigen auf */
    for (let i = 0; i < 10; i++) {
      const p = (t * 0.15 + i / 10) % 1;
      g.globalAlpha = Math.sin(p * Math.PI) * 0.8;
      tpx(g, Math.round((i * 37 + Math.sin(t + i) * 3) % W), Math.round(gy - 4 - p * (gy - 6)), 1, 1, ['#b07cff', '#5fb8ff', '#ffe08a'][i % 3]);
    }
    g.globalAlpha = 1;
  },
  lager(g, W, H, t, gy) {
    const F = tsFolk(),
      fx = Math.round(W * 0.55);
    bglow(g, fx, gy - 3, 22, 0.7 + 0.2 * Math.sin(t * 3));
    tsFeuerFein(g, fx, gy, t);
    bflame(g, fx, gy - 1, t, 1);
    tsMan(g, fx - 9, gy, F.cloth[0], 0, F.helm);
    tsMan(g, fx + 6, gy, F.cloth[1], 0, null);
    sbGeher(g, W, gy, t, 0.05, F.cloth[2], F.helm, 0.5); /* Wache */
  },
  markt(g, W, H, t, gy) {
    const F = tsFolk();
    sbGeher(g, W, gy, t, 0.06, F.cloth[0], null, 0);
    sbGeher(g, W, gy, t, -0.045, F.cloth[1], F.helm, 0.4);
    sbGeher(g, W, gy, t, 0.035, F.cloth[3], null, 0.75);
  }
};
/* Figur geht über die ganze Breite und kommt am anderen Rand wieder; v = Anteil der Breite je Sekunde (negativ: nach links) */
function sbGeher(g, W, gy, t, v, c, hat, ph) {
  const span = W + 12,
    p = (((t * v + ph) % 1) + 1) % 1;
  tsMan(g, Math.round(p * span) - 6, gy, c, Math.floor(t * 4) % 2, hat);
}
/* Funken an der Esse */
function sbFunken(g, x, y, t) {
  for (let i = 0; i < 5; i++) {
    const p = (t * 1.3 + i / 5) % 1;
    g.globalAlpha = 1 - p;
    tpx(g, x + Math.round(Math.sin(i * 2.3 + t) * 3), Math.round(y - p * 8), 1, 1, p < 0.4 ? '#ffe08a' : '#ff9a3c');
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
  sbMalen(g, e, Wp, Hp);
  sbFeuer(g, e, t, sk, w, Wp);
  if (wetter) wetter(g, Wp, Hp, t, sk);
  g.restore();
  const L = SB_LEBEN[ort];
  if (L) L(g, W, H, t, H - 4);
  return true;
}
/* Startbildschirm: Bild deckt die Fläche; true = gezeichnet */
function sbStart(g, W, H) {
  const e = sbBild('start');
  if (!e || !g.drawImage) return false;
  const k = (g.getTransform && g.getTransform().a) || 1;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  sbMalen(g, e, W * k, H * k, true);
  g.restore();
  return true;
}
