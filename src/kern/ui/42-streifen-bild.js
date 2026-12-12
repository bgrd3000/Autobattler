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
  const [name, w, h] = V[SBLD.wahl % V.length];
  let e = SBLD.img[name];
  if (!e) {
    e = SBLD.img[name] = { im: new Image(), w, h, ok: false };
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
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  sbMalen(g, e, W * k, H * k);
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
