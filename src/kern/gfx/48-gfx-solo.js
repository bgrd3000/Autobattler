/* Autobattler · Einzelmodelle ohne Beschwörung als gemalte Figur (Florens, 4.12., 21:07: „Es fehlen Grafiken für
   Riesen etc“ – neutrale Monster, seltene und geheime Abarten, in der Schlacht).
   Regimenter mit höchstens 2 Mann (isSingle: Hügelriese, Moorhydra, Der Uralte, Wandelnde Eiche, Hainhüter und ihre
   Abarten) zählen als Einzelmodell (o.sg). drawLayer (41-board.js) gab sie nur an gmonModel – das malt aber nur
   Beschwörungen (U[t].cre). Alle anderen blieben die DOM-Marke ohne Figur.
   gsoloModel(o, ms, seen) stellt solche Einzelmodelle wie ein Regiment mit einem Mann auf die Bühne (gfxModels aus
   48-gfx-units.js, Figur aus 48-gfx-figures/-rare/-neutral/-volk-neu): gleiches Gleiten, Schritt- und Kampfbilder,
   Gefallene am Boden. Die Marke wird zum Abzeichen (Klasse gmon). Größe: Körper ≈ GSOLO.k × Halbmesser der Marke. */
/* gross: Beschwörungen (Elementarwesen) als Pixel-Figur größer – ihr Atlas (we) ist im Maßstab des Fußvolks gezeichnet,
   auf dem Feld waren sie kaum zu sehen (Florens, 12.12.: „Wesen ohne Modell“). Große Gestalten (Bezug ≥ 17: Golems,
   Riesen, Drachen) etwas weniger. Wirkt nur auf das Bild, nicht auf die Regeln. */
const GSOLO = { k: 0.8, gross: bez => (bez >= 17 ? 1.3 : 1.8) };
function gsoloModel(o, ms, seen) {
  /* Beschwörungen (U[t].cre) nur, wenn ihre Pixel-Figur geladen ist – sonst malt sie gmonModel (48-gfx-monsters.js) */
  if (!gfxUnitsOn() || !U[o.t] || U[o.t].king || !o.r || (U[o.t].cre && !gsoloPixel(o))) return false;
  try {
    /* Figurgröße sz = Zellbreite × 0,8 (große Klassen, gfxModels); der Körper misst sz/2 im Halbmesser */
    const s = (o.r * GSOLO.k * 2) / 0.8,
      deg = ((o.fa ?? (o.side ? Math.PI / 2 : -Math.PI / 2)) * 180) / Math.PI + 90;
    const F = U[o.t].cre && gsoloPixel(o) ? pxFrames(o.t, o.side === 1 ? 1 : 0) : null;
    gfxModels({ ...o, w: s, d: s, f: 1, rk: 1, n: 1, fm: 'line', solo: 1, gross: F ? GSOLO.gross(F.bez) : 1 }, deg, ms, seen);
    return true;
  } catch (e) {
    console.warn('Einzelfigur fehlgeschlagen', o.t, e);
    return false;
  }
}
/* Pixel-Figur eines Einzelmodells bereit? (Bildseite geladen; pxFrames stößt das Laden an) */
const gsoloPixel = o => typeof pxFrames === 'function' && !!pxFrames(o.t, o.side === 1 ? 1 : 0);
