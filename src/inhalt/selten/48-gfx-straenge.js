/* Autobattler · Figuren der Strang-Einheiten sichtbar steigern (Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ – Multiple-Choice „Stränge sichtbar steigern“; Doc claude/grafik-neu-12.md).
   Strang-Einheiten (19-rare-combo.js, RCV[t] = { r, s }) tragen die Figur ihrer seltenen Einheit (RFIG über gift). Damit
   Stufe 2 und 3 nicht wie Stufe 1 aussehen, legt diese Hülle um gfPaint (48-gfx-figures.js):
     Stufe 2 – Figur etwas größer, violetter Wimpel (Farbe der seltenen Einheiten) mit Goldspitze;
     Stufe 3 – noch größer, Standarte mit goldenem Stern und Saum.
   Gefallene (Bild 6) bekommen keinen Wimpel. Stellschrauben STRG. */
const STRG = {
  sc: { 2: 1.07, 3: 1.15 } /* Größe der Figur */,
  col: '#8a5ac8' /* Tuch: Violett wie der Rahmen seltener Einheiten */,
  trim: '#e8c04a',
  x: -0.95 /* Stange links hinter der Figur, in Halbmessern */,
  y: 0.55
};
const strStufe = t => (typeof RCV !== 'undefined' && RCV[t] && RCV[t].s) || 0;
/* Wimpel (Stufe 2) bzw. Standarte mit Stern (Stufe 3) */
function strZier(g, r, st) {
  const x = STRG.x * r,
    y = STRG.y * r,
    top = y - (st === 3 ? 2.25 : 1.85) * r;
  gfStick(g, x, y, x, top, r * 0.1, '#5a4028');
  gfEll(g, x, top, 0.1 * r, 0.1 * r, STRG.trim, 0, 1);
  if (st === 2) {
    gfPoly(g, [[x, top + 0.1 * r], [x - 0.95 * r, top + 0.32 * r], [x, top + 0.6 * r]], STRG.col, 1.2);
    gfStick(g, x, top + 0.12 * r, x - 0.8 * r, top + 0.33 * r, r * 0.05, STRG.trim);
    return;
  }
  const L = x - 1.0 * r,
    T = top + 0.12 * r,
    B = top + 1.05 * r;
  gfPoly(g, [[x, T], [L, T], [L, B], [L + 0.5 * r, B - 0.22 * r], [x, B]], STRG.col, 1.2);
  gfStick(g, x, T + 0.05 * r, L, T + 0.05 * r, r * 0.07, STRG.trim);
  /* Stern */
  const cx = L + 0.5 * r,
    cy = T + 0.42 * r,
    P = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = (i % 2 ? 0.12 : 0.28) * r;
    P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  gfPoly(g, P, STRG.trim, 0.8);
}
gfPaint = huelle('gfPaint', gfPaint, function (weiter, g, s, fr) {
  const st = strStufe(s && s.u);
  if (st < 2) return weiter(g, s, fr);
  const m = STRG.sc[st] || 1,
    c = GF_PX / 2,
    r = GF_PX / GF_SPAN / 2;
  g.save();
  g.translate(c, c);
  if (fr !== 6) strZier(g, r, st);
  g.scale(m, m);
  g.translate(-c, -c);
  const out = weiter(g, s, fr);
  g.restore();
  return out;
});
