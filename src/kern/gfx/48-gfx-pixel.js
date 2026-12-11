/* Autobattler · Pixel-Sprites der Einheiten (Florens, 10.12.: „hochqualitative pixelart Sprites für die Einheiten“;
   Probe an den Hochelfen, claude/pixel-sprites.md).
   Statt die Figur von oben zu malen und zu drehen (48-gfx-figures.js), zeigt die Bühne für Völker mit Sprite-Atlas
   fertige Pixelbilder: schräg von oben (65°), 8 Blickrichtungen × 7 Bilder (0 Stehen · 1/2 Gehen · 3 Ausholen ·
   4 Schlagen · 5 Schießen · 6 Gefallen), je Seite eigene Farben. Erzeugt von tools/sprites/ (bau.py --atlas), die
   Lage jedes Bildes meldet <volk>-sprites.js über regPixelSprites an; die Bildseiten (css/ui-sprites/*.png) lädt
   das Spiel erst, wenn eine Einheit des Volkes auf der Bühne steht. Bis dahin (oder wenn das Laden scheitert) bleiben
   die gemalten Figuren.
   Genutzt von 48-gfx-units.js (pxFrames, pxRichtung, pxMass) und 48-gfx-anim.js (m.px: nicht drehen, nicht stauchen).
   Schalter in der Konsole: pixelToggle() (gemerkt im Browser). */
const PXS = { V: {}, tex: new Map(), laed: new Set(), fehl: new Set(), seit: {} };
PXS.on = (() => {
  try {
    return localStorage.getItem('pixelSprites') !== '0';
  } catch (e) {
    return true;
  }
})();

/* Anmeldung aus <volk>-sprites.js (ERZEUGT): Bildseiten und je Einheit Zelle und Lage der Bilder */
function regPixelSprites(volk, d) {
  PXS.V[volk] = d;
  for (const k in d.einheiten) d.einheiten[k].volk = volk;
}
/* Anmeldung der Helden-Figuren (ERZEUGT, held-<volk>-sprites.js; 48-gfx-held.js): eigene Gruppe je Volk, Schlüssel
   = Charakter (CHR). Getrennt von den Einheiten, weil Charakter- und Einheitenkürzel gleich sein können (eHR). */
function regPixelHelden(gruppe, d) {
  regPixelSprites(gruppe, d);
  d.held = true;
}
/* Eintrag einer Einheit; seltene Einheiten höherer Stufe (…_s2, …_s3) zeigen die Figur ihrer Grundform.
   held: Eintrag eines Charakters (Helden-Gruppen) statt einer Einheit */
const pxEintrag = (t, held) => {
  const g = held ? t : String(t).replace(/_s\d+$/, '');
  for (const v in PXS.V) {
    if (!PXS.V[v].held !== !held) continue;
    const E = PXS.V[v].einheiten;
    if (E[t] || E[g]) return E[t] || E[g];
  }
  return null;
};

/* Armeefarbe auf den Pixel-Figuren (Florens 10.12., Wahl „Ja, Stoff in Armeefarbe“): die vier Stofftöne des eigenen
   Heeres (tools/sprites/farben.py: rampe(SEITE[0].stoff)) werden beim Laden gegen eine Rampe aus der Armeefarbe
   (armF(0).fl, 40-armeefarbe.js) getauscht. Pergament = bisherige Farben, nichts zu tauschen. Der Gegner bleibt hell. */
const PX_STOFF0 = [
  [55, 16, 31],
  [80, 25, 41],
  [108, 34, 48],
  [171, 60, 76]
];
/* farben.rampe() nachgebaut: 4 Stufen, Schatten ins Blau, Licht ins Warme (colorsys-HLS wie in Python) */
function pxRampe(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255),
    mx = Math.max(...c),
    mn = Math.min(...c),
    l = (mx + mn) / 2;
  let h = 0,
    s = 0;
  if (mx !== mn) {
    s = l <= 0.5 ? (mx - mn) / (mx + mn) : (mx - mn) / (2 - mx - mn);
    const [rc, gc, bc] = c.map(v => (mx - v) / (mx - mn));
    h = (((c[0] === mx ? bc - gc : c[1] === mx ? 2 + rc - bc : 4 + gc - rc) / 6) % 1 + 1) % 1;
  }
  const schieb = (hue, ziel, f) => (hue + ((((ziel - hue + 0.5) % 1) + 1) % 1 - 0.5) * f + 1) % 1,
    v = (m1, m2, x) => ((x = ((x % 1) + 1) % 1), x < 1 / 6 ? m1 + (m2 - m1) * x * 6 : x < 0.5 ? m2 : x < 2 / 3 ? m1 + (m2 - m1) * (2 / 3 - x) * 6 : m1),
    rgb = (hh, ll, ss) => {
      if (!ss) return [ll, ll, ll];
      const m2 = ll <= 0.5 ? ll * (1 + ss) : ll + ss - ll * ss,
        m1 = 2 * ll - m2;
      return [v(m1, m2, hh + 1 / 3), v(m1, m2, hh), v(m1, m2, hh - 1 / 3)];
    };
  return [
    [0.5, 0.1, 1.05],
    [0.74, 0.05, 1.0],
    [1.0, 0.0, 1.0],
    [1.22, -0.05, 0.92]
  ].map(([lf, hs, sf]) => {
    const hh = hs > 0 ? schieb(h, 0.66, hs) : schieb(h, 0.12, -hs),
      ll = lf <= 1 ? Math.min(0.95, l * lf) : Math.min(0.95, l + (1 - l) * (lf - 1) * 1.1);
    return rgb(hh, ll, Math.min(1, s * sf)).map(x => Math.max(0, Math.min(255, Math.round(x * 255))));
  });
}
/* gewählte Armeefarbe als Schlüssel ('' = Pergament: nichts tauschen) */
const pxFarbe = () => (typeof armK === 'function' && armK() !== 'perg' && typeof armF === 'function' ? armF(0).fl : '');
/* Bildseite mit getauschten Stofftönen als Canvas; ohne Tausch oder wenn es scheitert das Bild selbst */
function pxUmfaerben(img, fl) {
  if (!fl || typeof document === 'undefined') return img;
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const D = g.getImageData(0, 0, c.width, c.height),
      d = D.data,
      Z = pxRampe(fl),
      key = q => (q[0] << 16) | (q[1] << 8) | q[2],
      M = new Map(PX_STOFF0.map((q, i) => [key(q), Z[i]]));
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] !== 255) continue;
      const z = M.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
      if (z) {
        d[i] = z[0];
        d[i + 1] = z[1];
        d[i + 2] = z[2];
      }
    }
    g.putImageData(D, 0, 0);
    return c;
  } catch (e) {
    console.warn('Pixel-Sprites: Armeefarbe nicht anwendbar', e);
    return img;
  }
}
/* Armeefarbe geändert: geladene Bildseiten verwerfen, beim nächsten Zeichnen neu laden */
function pxFarbePruefen() {
  const f = pxFarbe();
  if (PXS.farbe === undefined) PXS.farbe = f;
  if (PXS.farbe === f) return;
  PXS.farbe = f;
  PXS.tex.clear();
  PXS.laed.clear();
  for (const v in PXS.V) delete PXS.V[v].src;
}

/* Bildseiten eines Volkes laden: scharfe Pixel beim Vergrößern, weich (Mipmaps) beim Verkleinern */
function pxLaden(volk) {
  if (PXS.laed.has(volk) || typeof PIXI === 'undefined' || typeof Image === 'undefined') return;
  PXS.laed.add(volk);
  PXS.seit[volk] = performance.now();
  const d = PXS.V[volk];
  d.src = [];
  let offen = d.seiten.length;
  d.seiten.forEach((url, i) => {
    const img = new Image();
    img.onload = () => {
      try {
        d.src[i] = new PIXI.ImageSource({ resource: pxUmfaerben(img, PXS.farbe), autoGenerateMipmaps: true, scaleMode: 'nearest' });
        d.src[i].style.minFilter = 'linear';
        d.src[i].style.mipmapFilter = 'linear';
      } catch (e) {
        console.warn('Pixel-Sprites: Bildseite nicht nutzbar', url, e);
        PXS.fehl.add(volk);
      }
      if (!--offen && typeof render === 'function') render();
    };
    img.onerror = () => {
      console.warn('Pixel-Sprites: Bildseite fehlt', url);
      PXS.fehl.add(volk);
      /* wer auf die Seite gewartet hat (pxWartet), zeigt jetzt die gemalte Figur */
      if (typeof render === 'function') render();
    };
    img.src = url;
  });
}

/* Bilder einer Einheit für eine Seite: F[Richtung][Bild] (PIXI.Texture), F.px, F.anc (Fußpunkt), F.bez; sonst null */
function pxFrames(t, side, held) {
  if (!PXS.on) return null;
  const E = pxEintrag(t, held);
  if (!E || PXS.fehl.has(E.volk)) return null;
  pxFarbePruefen();
  const key = (held ? 'held:' : '') + t + '|' + side;
  let F = PXS.tex.get(key);
  if (F) return F;
  const d = PXS.V[E.volk];
  pxLaden(E.volk);
  if (!d.src || d.src.length < d.seiten.length || d.src.some(s => !s)) return null;
  const [B, H, fx, fy, bez, px] = E.zelle,
    orig = new PIXI.Rectangle(0, 0, B, H);
  F = E.f[side].map(R =>
    R.map(
      ([p, x, y, w, h, ox, oy]) =>
        new PIXI.Texture({ source: d.src[p], frame: new PIXI.Rectangle(x, y, w, h), orig, trim: new PIXI.Rectangle(ox, oy, w, h) })
    )
  );
  F.px = true;
  F.anc = [fx / B, fy / H];
  F.bez = bez;
  F.mass = 1 / (bez * (px || d.px)); /* Modellgröße sz → Maßstab je Bildpunkt (Geschütze feiner gezeichnet) */
  F.key = 'px|' + key;
  F.held = !!held;
  F.fk = !!E.fk; /* Held mit Fernwaffe oder Zauberstab: Schussbilder (48-gfx-held.js) */
  /* Lage im Atlas für den Zauberschein (48-gfx-zauberschein.js: Maskenseiten in gleicher Lage) */
  F.volk = E.volk;
  F.roh = E.f[side];
  F.zelle = E.zelle;
  PXS.tex.set(key, F);
  return F;
}
/* Bildseite noch unterwegs? Dann zeichnet die Bühne die Figur kurz gar nicht statt erst die gemalte und dann die
   Pixel-Figur darüber (Florens 11.12.: „beim aufstellen erscheint kurz die alte einheitengrafik, bevor die neue darüber
   gelegt wird. nur bei der ersten einheit“). Höchstens PX_WARTE ms, dann doch die gemalte Figur (langsames Netz). */
const PX_WARTE = 2500;
function pxWartet(t, held) {
  if (!PXS.on) return false;
  const E = pxEintrag(t, held);
  if (!E || PXS.fehl.has(E.volk)) return false;
  const d = PXS.V[E.volk];
  if (d.src && d.src.length === d.seiten.length && d.src.every(Boolean)) return false;
  return !PXS.laed.has(E.volk) || performance.now() - PXS.seit[E.volk] < PX_WARTE;
}
/* Bildseiten früh laden: alle Völker und Helden des eigenen Heeres (auch der Reserve) und des Gegners, sobald die
   Bühne steht – nicht erst, wenn das erste Regiment aufs Feld gestellt wird */
function pxVorladen() {
  if (!PXS.on || typeof PIXI === 'undefined' || typeof S === 'undefined' || !S || !S.units) return;
  const L = [...S.units, ...((S.opp && S.opp.army) || [])];
  for (const u of L) {
    if (!u || !U[u.t]) continue;
    const E = pxEintrag(u.t);
    if (E && !PXS.laed.has(E.volk)) pxLaden(E.volk);
    const c = u.ch && u.ch.c,
      H = c && pxEintrag(c, true);
    if (H && !PXS.laed.has(H.volk)) pxLaden(H.volk);
  }
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') {
  hookOn('gfxReady', pxVorladen);
  hookOn('render', pxVorladen);
}
/* Einzelmodelle (48-gfx-solo.js): ihre Modellgröße sz folgt der Marke und ist 4–6-mal so groß wie beim Fußvolk;
   mit dem Bezug ihrer Klasse wurde Der Uralte damit fast zweieinhalbmal zu groß. Pixel-Figuren bekommen darum dort den
   Maßstab des Fußvolks (sz ≈ 0,89 bei Bezug 6,5): ihre Größe kommt allein aus der Zeichnung (Riese ≈ 3 Mann hoch). */
const PX_WELT = 0.89 / 6.5;
const pxSoloSz = F => (F && F.px ? PX_WELT * F.bez : 0);
/* Blickrichtung (Drehung im Spiel: 0 = nach oben, im Uhrzeigersinn) → Zeile 0…7 des Blatts */
const pxRichtung = rot => ((Math.round(rot / (Math.PI / 4)) % 8) + 8) % 8;

/* Schalter (Konsole): Pixel-Sprites ⇄ gemalte Figuren */
function pixelToggle() {
  PXS.on = !PXS.on;
  try {
    localStorage.setItem('pixelSprites', PXS.on ? '1' : '0');
  } catch (e) {
    /* ohne Speicher gilt der Schalter nur bis zum Neuladen */
  }
  if (typeof render === 'function') render();
  return PXS.on;
}
