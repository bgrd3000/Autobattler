/* Autobattler · Schlachtfeld in hoher Auflösung (Florens, 4.12.: „Die Einheiten sind jetzt hochauflösend, die
   Schlachtfelder nicht.“)
   Bisher wurde das Gelände mit 4 Bildpunkten je Schritt gemalt (480 × 600) und auf dem Handy rund zweifach vergrößert –
   weich und verwaschen. Jetzt in zwei Stufen:
     1. Grundfarben Bildpunkt für Bildpunkt wie bisher mit 4 je Schritt (die teure Rechnung bleibt gleich groß),
        dann weich auf TERRHD.s-fache Größe gezogen.
     2. Alles Gezeichnete (Bäume, Büsche, Gras, Steine, Wege, Lager, Wahrzeichen) direkt in der großen Auflösung,
        dazu eine feine Körnung über dem Boden (Erde, Halme), damit die Fläche nicht glatt wirkt.
   Grafik „Flüssig“ (47-grafik.js) malt wie früher einfach (s = 1).
   Werte ändern: TERRHD. */
const TERRHD = {
  base: 4 /* Bildpunkte je Schritt für die Grundfarben */,
  s: 2 /* Vergrößerung bei „Scharf“ */,
  max: 2048 /* längste Seite des Bildes in Bildpunkten (große Karten, Grafikspeicher) */,
  grain: { n: 384, a: 0.55, op: 'overlay' } /* Körnung: Kachelgröße, Stärke, Mischart */
};
/* Vergrößerung für das nächste Malen */
function terrScale() {
  if (typeof grafNow === 'function' && grafNow() === 'fluessig') return 1;
  const s = TERRHD.s,
    m = Math.max(GW, GH) * TERRHD.base;
  return Math.max(1, Math.min(s, Math.floor(TERRHD.max / m)));
}
/* Kachel der Körnung (einmal erzeugt): neutrales Grau mit feinem Rauschen, kleinen Erdkrumen und kurzen Halmen.
   Wird mit „overlay“ gemischt – Grau 128 ändert nichts, heller/dunkler hebt und senkt die Grundfarbe. */
function terrGrain() {
  if (TERRHD.cv !== undefined) return TERRHD.cv;
  TERRHD.cv = null;
  try {
    const n = TERRHD.grain.n,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    if (!g || !g.createImageData) return null;
    const im = g.createImageData(n, n),
      D = im.data;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        /* zwei Stufen Rauschen: einzelne Bildpunkte und kleine Flecken (2 × 2), nahtlos über die Kachelkante */
        const v = 128 + (hsh(x * 3 + 1, y * 5 + 7) - 0.5) * 34 + (hsh(((x >> 1) % (n >> 1)) + 91, ((y >> 1) % (n >> 1)) + 13) - 0.5) * 26,
          o = (y * n + x) * 4;
        D[o] = D[o + 1] = D[o + 2] = Math.max(0, Math.min(255, v));
        D[o + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    /* Halme und Krumen: kurze dunkle Striche mit hellem Gegenstück (Licht von oben links) */
    for (let k = 0; k < n * 1.4; k++) {
      const x = hsh(k, 3) * n,
        y = hsh(k, 11) * n,
        a = -1.9 + (hsh(k, 17) - 0.5) * 1.2,
        l = 2 + hsh(k, 23) * 4;
      for (const [dx, dy] of [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]]) {
        if (x + dx < -8 || x + dx > n + 8 || y + dy < -8 || y + dy > n + 8) continue;
        g.strokeStyle = 'rgba(40,40,40,.5)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
        g.stroke();
        g.strokeStyle = 'rgba(220,220,220,.35)';
        g.beginPath();
        g.moveTo(x + dx - 0.8, y + dy - 0.6);
        g.lineTo(x + dx - 0.8 + Math.cos(a) * l * 0.7, y + dy - 0.6 + Math.sin(a) * l * 0.7);
        g.stroke();
      }
    }
    TERRHD.cv = c;
  } catch (e) {
    TERRHD.cv = null;
  }
  return TERRHD.cv;
}
/* Grundbild (Bildpunkte, base je Schritt) auf die große Fläche ziehen und körnen. M: Stärke der Körnung je Bildpunkt
   des Grundbilds (0–255; Wasser schwach, Land voll). box: Ausschnitt [x, y, b, h] in Bildpunkten des großen Bildes
   (Teil-Neuzeichnen) oder null für alles. */
const terrCv = (k, W, H) => {
  let c = TERRHD[k];
  if (!c || c.width !== W || c.height !== H) {
    c = TERRHD[k] = document.createElement('canvas');
    c.width = W;
    c.height = H;
  }
  return c;
};
function terrUp(g, im, M, s, box) {
  const W = im.width,
    H = im.height,
    src = terrCv('src', W, H),
    sg = src.getContext('2d'),
    /* Ausschnitt im Grundbild, einen Bildpunkt größer (weiches Vergrößern greift über den Rand) */
    bb = box && [Math.max(0, Math.floor(box[0] / s) - 1), Math.max(0, Math.floor(box[1] / s) - 1)];
  if (bb) {
    bb.push(Math.min(W, Math.ceil((box[0] + box[2]) / s) + 1) - bb[0], Math.min(H, Math.ceil((box[1] + box[3]) / s) + 1) - bb[1]);
    sg.putImageData(im, 0, 0, bb[0], bb[1], bb[2], bb[3]);
  } else sg.putImageData(im, 0, 0);
  const [X, Y, BW, BH] = box || [0, 0, W * s, H * s];
  g.save();
  g.beginPath();
  g.rect(X, Y, BW, BH);
  g.clip();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, W * s, H * s);
  const gr = s > 1 && M && terrGrain();
  if (gr) {
    /* Maske der Körnung im Grundbild, weich vergrößert; Körnung nur dort, wo die Maske deckt */
    const mk = terrCv('mk', W, H),
      mg = mk.getContext('2d'),
      mi = mg.createImageData(W, H),
      D = mi.data;
    for (let i = 0; i < M.length; i++) D[i * 4 + 3] = M[i];
    mg.putImageData(mi, 0, 0);
    const T = terrCv('gt', W * s, H * s),
      tg = T.getContext('2d');
    tg.globalCompositeOperation = 'source-over';
    tg.clearRect(X, Y, BW, BH);
    tg.fillStyle = tg.createPattern(gr, 'repeat');
    tg.fillRect(X, Y, BW, BH);
    tg.globalCompositeOperation = 'destination-in';
    tg.imageSmoothingEnabled = true;
    tg.drawImage(mk, 0, 0, W * s, H * s);
    tg.globalCompositeOperation = 'source-over';
    g.globalAlpha = TERRHD.grain.a;
    g.globalCompositeOperation = TERRHD.grain.op;
    g.drawImage(T, X, Y, BW, BH, X, Y, BW, BH);
  }
  g.restore();
}
