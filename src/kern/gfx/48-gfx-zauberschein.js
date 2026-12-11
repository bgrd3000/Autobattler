/* Autobattler · Zauberschein der Pixel-Figuren (Florens, 11.12.: „Zauberwaffen und rüstungen einbauen“;
   Doc claude/zauberschein-pixel.md). Verzauberte Waffen und Rüstungen sind an den Pixel-Figuren (48-gfx-pixel.js) zu
   sehen – wie 48-gfx-glow.js es für die gemalten Figuren tut, aber pixelgenau statt weichgezeichnet:
   1. Waffe (m.ewc): die Klinge leuchtet in der Farbe des Gegenstands (Schaft und Griff nur schwach), dazu zwei Pixel
      Schein um die Klinge;
      vordere Glieder heller, sanftes Pulsieren.
   2. Verzauberung (m.mg, Element) oder verzauberte Rüstung (m.re: Element des stärksten Steins eines geschmiedeten
      Harnischs, 17-gear.js eqEl): die Metallteile (Rüstung, Helm, Beschläge) schimmern in der Farbe des Elements –
      mit der Bewegung des Elements (Feuer flackert, Wasser wogt durchs Regiment, Luft weht, Erde steht) – und ein
      Saum von zwei Pixeln umgibt die Figur. Bei Dunkelheit ist der Saum ein dunkler Hof, das Metall schimmert violett.
   3. Helden (48-gfx-held.js): trägt der Held einen Gegenstand mit Element (m.mg), leuchten Saum, Rüstung und Waffe.
   Welche Pixel Waffe und Metall sind, sagen die Maskenseiten des Atlas (tools/sprites/atlas.py, <volk>-m<n>.png: rot
   Waffe, grün Metall, blau übriger Körper; gleiche Lage wie die Bildseiten). Sie werden erst geladen, wenn ein
   verzaubertes Regiment des Volkes auf der Bühne steht. Fehlen sie (z. B. im Ein-Datei-Test-Build), bleibt der Schein
   aus. Die Schein-Bilder liegen als eigene Sprites in GFX.L.models, knapp vor (Waffe, Rüstung) bzw. hinter (Saum)
   ihrer Figur in der Tiefenordnung – so überdecken vordere Männer den Schein der hinteren richtig.
   Einstellungen in ZS_K. Fehler schalten nur den Schein ab. */
const ZS = { maske: {}, bild: new Map(), S: new Map(), n: 0 };
/* Rand um jedes Bild (Pixel) für den Saum; Deckkraft je Ring (1 = an der Kontur, 2 = außen) */
const ZS_RAND = 3;
const ZS_K = {
  /* kern: Klinge (Metall der Waffe), schaft: übrige Waffe (Holz, Leder – Florens' Vorgabe „realistisch“: der
     Hellebardenschaft soll nicht wie ein Leuchtstab glühen) */
  waffe: { kern: 1, schaft: 0.28, ring: [0.5, 0.16], vorn: 1, hinten: 0.65, puls: 0.3 },
  metall: { a: 0.5, dunkel: 0.65 },
  saum: { ring: [0.7, 0.28], a: 0.85, dunkel: 0.6 },
  dunkel: 0x1a0e24
};
/* Bewegung je Element wie beim gemalten Schein (GLW_K, 48-gfx-glow.js): v Stärke */
const ZS_BEW = { f: 0.45, i: 0.4, b: 0.3, r: 0, d: 0.25, x: 0.5 };

/* ---------- Masken ---------- */
/* Maskenseiten eines Volkes als Werte je Pixel (0 leer, 1 Körper, 2 Metall, 3 Waffe); null solange sie laden,
   false wenn es keine gibt */
function zsMaske(volk) {
  const d = PXS.V[volk];
  if (!d || !d.masken || !d.masken.length || typeof Image === 'undefined') return false;
  const M = ZS.maske[volk];
  if (M) return M.fehl ? false : M.ok ? M.seiten : null;
  const N = (ZS.maske[volk] = { seiten: [], ok: false });
  let offen = d.masken.length;
  d.masken.forEach((url, i) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        const q = g.getImageData(0, 0, c.width, c.height).data,
          a = new Uint8Array(c.width * c.height);
        for (let j = 0, k = 0; j < a.length; j++, k += 4)
          a[j] = q[k + 3] < 128 ? 0 : q[k] > 127 ? 3 : q[k + 1] > 127 ? 2 : 1;
        N.seiten[i] = { b: c.width, a };
      } catch (e) {
        console.warn('Zauberschein: Maske nicht lesbar', url, e);
        N.fehl = true;
      }
      if (!--offen) N.ok = true;
    };
    img.onerror = () => {
      console.warn('Zauberschein: Maske fehlt', url);
      N.fehl = true;
    };
    img.src = url;
  });
  return null;
}

/* ---------- Schein-Bilder ---------- */
/* Klinge oder Schaft? Metall ist in der Pixelgrafik grau oder sehr hell (Gold), Holz und Leder satt und dunkel */
const zsKlinge = (r, g, b) => {
  const mx = Math.max(r, g, b);
  return mx > 175 || (mx > 70 && mx - Math.min(r, g, b) < 45);
};
/* Farben eines Bildes aus der Bildseite (Uint8ClampedArray w×h×4) oder null */
function zsFarben(F, [p, x, y, w, h]) {
  const d = PXS.V[F.volk],
    src = d && d.src && d.src[p] && d.src[p].resource;
  if (!src) return null;
  const c = ZS.farbCv || (ZS.farbCv = document.createElement('canvas'));
  if (c.width < w || c.height < h) {
    c.width = Math.max(c.width, w);
    c.height = Math.max(c.height, h);
  }
  const g = c.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, w, h);
  g.drawImage(src, x, y, w, h, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
}
/* Werte einer Art je Pixel eines Bildes (mit Rand): 'w' Waffe, 'r' Metall, 'h' Saum. Liefert Deckkraft 0…1 je Pixel
   oder null, wenn das Bild nichts davon hat. farbe (nur Waffe): Pixel des Bildes – dann leuchtet die Klinge voll,
   Schaft und Griff nur schwach, und der Schein geht von der Klinge aus. */
function zsWerte(S, [p, x, y, w, h], art, farbe) {
  const R = ZS_RAND,
    B = w + 2 * R,
    H = h + 2 * R,
    sei = S[p],
    v = new Float32Array(B * H),
    kern = new Uint8Array(B * H);
  let hat = false;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const m = sei.a[(y + j) * sei.b + x + i],
        ja = art === 'w' ? m === 3 : art === 'r' ? m === 2 : m > 0;
      if (ja) {
        const q = (j * w + i) * 4;
        kern[(j + R) * B + i + R] = farbe && !zsKlinge(farbe[q], farbe[q + 1], farbe[q + 2]) ? 2 : 1;
        hat = true;
      }
    }
  if (!hat) return null;
  /* ein Pixel wachsen lassen (8 Nachbarn) */
  const wachse = K => {
    const o = new Uint8Array(B * H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < B; i++) {
        if (K[j * B + i]) {
          o[j * B + i] = 1;
          continue;
        }
        for (let dy = -1; dy <= 1 && !o[j * B + i]; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const yy = j + dy,
              xx = i + dx;
            if (yy >= 0 && yy < H && xx >= 0 && xx < B && K[yy * B + xx]) {
              o[j * B + i] = 1;
              break;
            }
          }
      }
    return o;
  };
  if (art === 'r') {
    for (let k = 0; k < v.length; k++) v[k] = kern[k];
    return v;
  }
  if (art === 'w') {
    /* Klinge (1) voll, Schaft (2) schwach; Ringe um die Klinge – hat die Waffe keine (Keule, Bogen), um die ganze Waffe */
    const W = ZS_K.waffe,
      kl = kern.map(q => (q === 1 ? 1 : 0)),
      quelle = kl.some(Boolean) ? kl : kern,
      r1 = wachse(quelle),
      r2 = wachse(r1);
    for (let k = 0; k < v.length; k++) {
      const ring = r1[k] && !quelle[k] ? W.ring[0] : r2[k] && !r1[k] ? W.ring[1] : 0;
      v[k] = quelle[k] ? W.kern : Math.max(kern[k] ? W.schaft : 0, ring);
    }
    return v;
  }
  /* Saum: die dunkle Kontur (1. Ring) bleibt frei, dann zwei Ringe */
  const W = ZS_K.saum,
    innen = wachse(kern),
    r1 = wachse(innen),
    r2 = wachse(r1);
  for (let k = 0; k < v.length; k++) v[k] = innen[k] ? 0 : r1[k] ? W.ring[0] : r2[k] ? W.ring[1] : 0;
  return v;
}
/* Schein-Bilder einer Pixel-Figur: G[Richtung][Bild] (PIXI.Texture, gleicher Fußpunkt wie die Figur über G.anc);
   null solange die Maske lädt, false wenn die Figur nichts davon hat oder es keine Maske gibt */
function zsBilder(F, art) {
  const key = F.key + '|' + art;
  if (ZS.bild.has(key)) return ZS.bild.get(key);
  const S = zsMaske(F.volk);
  if (S === null) return null;
  if (!S || !F.roh) {
    ZS.bild.set(key, false);
    return false;
  }
  const R = ZS_RAND,
    teile = [];
  let breit = 0,
    hoch = 0,
    hat = false;
  /* je Richtung eine Reihe */
  for (const reihe of F.roh) {
    let x = 0,
      rh = 0;
    for (const f of reihe) {
      const w = f[3] + 2 * R,
        h = f[4] + 2 * R,
        v = zsWerte(S, f, art, art === 'w' ? zsFarben(F, f) : null);
      if (v) hat = true;
      teile.push({ f, v, x, y: hoch, w, h });
      x += w + 1;
      rh = Math.max(rh, h);
    }
    breit = Math.max(breit, x);
    hoch += rh + 1;
  }
  if (!hat) {
    ZS.bild.set(key, false);
    return false;
  }
  const c = document.createElement('canvas');
  c.width = breit;
  c.height = hoch;
  const g = c.getContext('2d'),
    D = g.createImageData(breit, hoch),
    d = D.data;
  for (const t of teile)
    if (t.v)
      for (let j = 0; j < t.h; j++)
        for (let i = 0; i < t.w; i++) {
          const a = t.v[j * t.w + i];
          if (!a) continue;
          const k = ((t.y + j) * breit + t.x + i) * 4;
          d[k] = d[k + 1] = d[k + 2] = 255;
          d[k + 3] = Math.round(a * 255);
        }
  g.putImageData(D, 0, 0);
  const src = new PIXI.ImageSource({ resource: c, scaleMode: 'nearest' }),
    [B, H, fx, fy] = F.zelle,
    orig = new PIXI.Rectangle(0, 0, B + 2 * R, H + 2 * R),
    G = [];
  let i = 0;
  for (const reihe of F.roh) {
    const Z = [];
    for (const f of reihe) {
      const t = teile[i++];
      Z.push(
        t.v
          ? new PIXI.Texture({ source: src, frame: new PIXI.Rectangle(t.x, t.y, t.w, t.h), orig, trim: new PIXI.Rectangle(f[5], f[6], t.w, t.h) })
          : PIXI.Texture.EMPTY
      );
    }
    G.push(Z);
  }
  G.anc = [(fx + R) / (B + 2 * R), (fy + R) / (H + 2 * R)];
  ZS.bild.set(key, G);
  return G;
}

/* ---------- Bühne ---------- */
function zsSprite(k, art, G, blend, n) {
  const key = k + '|' + art;
  let s = ZS.S.get(key);
  if (!s) {
    s = new PIXI.Sprite(PIXI.Texture.EMPTY);
    s.ph = zufallBild() * 6.3;
    GFX.L.models.addChild(s);
    ZS.S.set(key, s);
  }
  if (s.G !== G) {
    s.G = G;
    s.dir = s.fi = -1;
    s.anchor.set(...G.anc);
  }
  if (s.blendMode !== blend) s.blendMode = blend;
  s.n = n;
  return s;
}
/* Schein-Sprite an die Figur legen: gleiches Bild, Ort, Maßstab; dz = Tiefe vor (+) oder hinter (−) der Figur */
function zsLege(s, m, dz) {
  const sp = m.sp,
    dir = m.dir >= 0 ? m.dir : 0,
    fi = m.fi >= 0 ? m.fi : 0;
  if (s.dir !== dir || s.fi !== fi) {
    s.dir = dir;
    s.fi = fi;
    s.texture = s.G[dir][fi];
  }
  s.x = sp.x;
  s.y = sp.y;
  s.scale.set(sp.scale.x, sp.scale.y);
  s.zIndex = sp.zIndex + dz;
}
/* Bewegung des Elements (wie 48-gfx-glow.js): Faktor auf die Deckkraft */
function zsBewegung(me, m, s, t) {
  const v = ZS_BEW[me] || 0;
  if (GFX.calm || !v) return 1;
  switch (me) {
    case 'f':
      return 1 - v * (0.5 + 0.5 * Math.sin(t * 11 + s.ph) * Math.sin(t * 7.3 + s.ph * 2));
    case 'i':
      return 1 - v * (0.5 + 0.5 * Math.sin(t * 2 - (m.x + m.y) * 0.35));
    case 'b':
      return 1 - v * (0.5 + 0.5 * Math.sin(t * 2.8 + s.ph * 0.3));
    default:
      return 1 - v * (0.5 + 0.5 * Math.sin(t * 4.4 + s.ph * 0.2));
  }
}
/* Schein einer Figur (Regiment oder Held) */
function zsFigur(k, m, n, t, pw) {
  if (!m.px || !m.F || !m.sp || m.sp.destroyed || m.fall || !m.sp.visible) return;
  const al = m.sp.alpha;
  if (!(al > 0)) return;
  /* Waffe: Farbe des Gegenstands; Held mit Element: Farbe des Elements */
  const wc = m.ewc || (m.held && m.mg ? m.gc : 0);
  if (wc) {
    const G = zsBilder(m.F, 'w');
    if (G) {
      const s = zsSprite(k, 'w', G, 'add', n);
      s.tint = wc;
      zsLege(s, m, 0.4);
      s.alpha = (m.front ? ZS_K.waffe.vorn : ZS_K.waffe.hinten) * pw * al;
    }
  }
  /* Verzauberung (Artefakt mit Element, Charakter) vor verzauberter Rüstung (geschmiedet: Element des stärksten Steins) */
  const me = m.mg ? m.me : m.re,
    mc = m.mg ? m.gc : m.rc;
  if (me) {
    const dk = me === 'd',
      G = zsBilder(m.F, 'h');
    let f = 1;
    if (G) {
      const s = zsSprite(k, 'h', G, dk ? 'normal' : 'add', n);
      f = zsBewegung(me, m, s, t);
      s.tint = dk ? ZS_K.dunkel : mc;
      zsLege(s, m, -0.3);
      s.alpha = (dk ? ZS_K.saum.dunkel : ZS_K.saum.a * f) * al;
    }
    /* Metall leuchtet auch bei Dunkelheit in ihrer Farbe (violett) – ein dunkler Hof allein ging auf dem Feld unter */
    const M = zsBilder(m.F, 'r');
    if (M) {
      const s = zsSprite(k, 'r', M, 'add', n);
      s.tint = mc;
      zsLege(s, m, 0.2);
      s.alpha = (dk ? ZS_K.metall.dunkel : ZS_K.metall.a) * f * al;
    }
  }
}
function zsTick() {
  const n = ++ZS.n;
  if (GFX.L && GFX.L.models && typeof gfxUnitsOn === 'function' && gfxUnitsOn()) {
    const t = performance.now() / 1000,
      pw = GFX.calm ? 1 : 1 - ZS_K.waffe.puls * (0.5 + 0.5 * Math.sin(t * 3.2));
    for (const [k, m] of GU.M) if (m.mg || m.ewc || m.re) zsFigur(k, m, n, t, pw);
    if (typeof HELD !== 'undefined') for (const [k, m] of HELD.M) if (m.mg) zsFigur(k, m, n, t, pw);
  }
  /* Schein von Figuren, die es nicht mehr gibt oder die ihn verloren haben */
  for (const [k, s] of ZS.S)
    if (s.n !== n) {
      s.destroy();
      ZS.S.delete(k);
    }
}
function zsClear() {
  for (const s of ZS.S.values()) s.destroy();
  ZS.S.clear();
}
/* Armeefarbe geändert (pxFarbePruefen leert PXS.tex): neue Figuren-Bilder haben neue Schlüssel, die alten Schein-Bilder
   bleiben gültig (Masken hängen nicht an der Farbe) */
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    if (ZS.fail) return;
    try {
      zsTick();
    } catch (e) {
      /* Schein ist Zierde: bei Fehler aus */
      ZS.fail = true;
      zsClear();
      console.warn('Zauberschein aus', e);
    }
  })
);
