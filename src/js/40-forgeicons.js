/* Autobattler · Dynamische Bilder für geschmiedete Gegenstände (Schmiede, 17-forge.js)
   Das Bild setzt sich aus der Kennung zusammen, nichts muss von Hand zugeordnet werden:
   1. Grundbild nach Form, stärkstem Stein und Güte des Werkstoffs (1–2 einfach, 3–4 besser, 5–6 prächtig) aus
      css/ui/forge.png (40-forgespr.js, Florens' Fundus, nach Farbe des Steins gewählt). Fehlt es, Ersatz aus
      css/ui/items.png (FGIC, Trank nach Art FGIP, Banner getönt).
   2. Steine als kleine Pixel-Edelsteine am unteren Rand (seltene mit Goldfassung), je Stein einer.
   3. Schein in der Farbe des stärksten Steins ab Gesamtgüte FGFX.glow, Funkelstern bei Artefakten.
   4. Rand in der Farbe der Seltenheit (wie alle Gegenstände).
   Neue Formen oder Steine: nur die Tabellen ergänzen. Fehlt ein Eintrag, gilt FGIC[form]._ (Grundbild der Form). */
const FGIC = {
  /* Waffe (Kristall) */
  k: { _: 37, f: 80, i: 135, r: 116, b: 61, d: 87, l: 78, z: 92, y: 114, x: 72, g: 117, t: 183, v: 100, c: 188, a: 172 },
  /* Rüstung (Stein) */
  t: { _: 104, f: 136, i: 134, r: 159, b: 69, d: 90, l: 137, z: 65, y: 122, x: 151, g: 185, t: 168, v: 98, c: 115, a: 169 },
  /* Banner (Silber): ein Grundbild, getönt */
  s: { _: 71 },
  /* Talisman (Arkan) */
  a: { _: 10, f: 176, i: 141, r: 108, b: 7, d: 47, l: 120, z: 60, y: 41, x: 77, g: 126, t: 57, v: 30, c: 74, a: 139 },
  /* Trank (Kräuter): nach Art, siehe FGIP */
  u: { _: 0 }
};
/* Trank nach Art (FORGE.potion), Kräuter auf Güte 6: großer Trank */
const FGIP = { heal: 150, haste: 54, rage: 128, ward: 121, fire: 27, big: 153 };
/* Funkelstern der Artefakte (eigene Kopie: RARESTAR aus 40-icons.js gibt es seit dem 6. Zusammenführen nicht mehr) */
const FGSTAR = '<path d="M33 0.6l1.7 4.3 4.3 1.7-4.3 1.7L33 12.6l-1.7-4.3-4.3-1.7 4.3-1.7z" fill="#ffe28a" stroke="#7a5a10" stroke-width=".7"/>';
const FGFX = { glow: 15, tint: { s: 1 } };

/* Ausschnitt aus dem Sammelbild an Stelle (x, y), Breite w */
function fgSprite(k, x, y, w, filt) {
  const sx = (k % ISPR.cols) * 32,
    sy = ((k / ISPR.cols) | 0) * 32;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w}" style="width:${w}px;height:${w}px;overflow:hidden" viewBox="${sx} ${sy} 32 32"><image href="css/ui/items.png" width="${ISPR.cols * 32}" height="${ISPR.rows * 32}" style="image-rendering:pixelated"${filt ? ` filter="url(#${filt})"` : ''}/></svg>`;
}
/* Tönung: Helligkeit des Bildes behalten, Farbe des Steins darüberlegen (gleiche Farbe → gleiche Kennung) */
function fgTint(c) {
  const id = 'fgt' + c.replace('#', '');
  return {
    id,
    def: `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feFlood flood-color="${c}"/><feBlend in2="SourceGraphic" mode="multiply" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`
  };
}
/* Pixel-Edelsteine am unteren Rand: 4 × 4, seltene mit Goldfassung */
function fgPips(els) {
  const n = els.length,
    x0 = 20 - (n * 6 - 2) / 2;
  return els
    .map(([e, q], i) => {
      const x = x0 + i * 6,
        rare = isRareEl(e),
        c = (EL[e] && EL[e].c) || '#ccc';
      return `<rect x="${x - 0.8}" y="31.2" width="5.6" height="5.6" fill="${rare ? '#f2c64c' : '#1e1a18'}"/><rect x="${x}" y="32" width="4" height="4" fill="${c}"/>${q >= 6 ? `<rect x="${x}" y="32" width="1.4" height="1.4" fill="#fff"/>` : ''}`;
    })
    .join('');
}
/* Grundbild der Form: stärkster Stein bzw. Trankart */
function fgBase(P, R) {
  const T = FGIC[P.w] || {};
  if (P.w === 'u') return P.wq >= 6 ? FGIP.big : FGIP[R.use && R.use.k] != null ? FGIP[R.use.k] : T._;
  const dom = R.fx.top && R.fx.top[0];
  return T[dom] != null ? T[dom] : T._;
}
/* Bild aus dem Fundus-Sammelbild (40-forgespr.js): [Feld, Spalten] oder null */
function fgFund(P, R) {
  const L = typeof FGSPR !== 'undefined' && FGSPR.m[P.w] && FGSPR.m[P.w][R.fx.top && R.fx.top[0]];
  return L && L.length ? L[Math.min(L.length - 1, Math.floor((Math.min(6, P.wq) - 1) / 2))] : null;
}
function fgFundImg(k, x, y, w) {
  const sx = (k % FGSPR.cols) * 32,
    sy = ((k / FGSPR.cols) | 0) * 32;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w}" style="width:${w}px;height:${w}px;overflow:hidden" viewBox="${sx} ${sy} 32 32"><image href="css/ui/forge.png" width="${FGSPR.cols * 32}" height="${FGSPR.rows * 32}" style="image-rendering:pixelated"/></svg>`;
}
/* Bild eines geschmiedeten Gegenstands; q = Güte für den Seltenheitsrand */
function forgeSVG(id, q) {
  const R = RELI[id],
    P = R && fgParse(id);
  if (!P || typeof ISPR === 'undefined') return relSym(R ? R.ic : 'LI', R ? R.c : '#ccc', q);
  const c = R.c || '#ccc',
    fk = fgFund(P, R),
    tint = fk == null && FGFX.tint[P.w] ? fgTint(c) : null,
    glow = R.fx.G >= FGFX.glow || R.fx.art;
  return `<svg viewBox="0 0 40 40" class="isp fgi">${tint ? `<defs>${tint.def}</defs>` : ''}<rect x="2" y="2" width="36" height="36" rx="6" fill="#1e1a18" stroke="${q ? rarOf(q).c : c}" stroke-width="${q ? 2.2 : 1.6}"/>${
    glow ? `<circle cx="20" cy="18" r="13" fill="${c}" opacity=".28"/>` : ''
  }${fk != null ? fgFundImg(fk, 5, 2, 30) : fgSprite(fgBase(P, R), 5, 2, 30, tint && tint.id)}${fgPips(P.els)}${R.fx.art ? '<g transform="translate(-1 1)">' + FGSTAR + '</g>' : ''}</svg>`;
}
