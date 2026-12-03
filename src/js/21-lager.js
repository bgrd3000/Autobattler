/* ── Fall des Lagers (Florens, 2.12.2026, 23:33: „Wenn das Lager vernichtet wird, gibt es nur noch einen Moral-Malus.
   Die Schlacht endet nicht sofort.“) ──────────────────────────────────────────────────────────────────────────
   Fällt ein Lager, verliert seine Armee einmalig LAGERFALL.mor Punkte Moral (Wahl: −30). Die Schlacht läuft weiter;
   sie endet wie sonst, wenn eine Armee gebrochen (Moral 0) oder vernichtet ist oder die Zeit abläuft.
   Im Ergebnis zählt der Fall weiter als „Lager gefallen“ (res.kd, Score). Aufruf aus hurt() in 21-combat.js. */
const LAGERFALL = { mor: 30 };
function campFall(t, src) {
  if (t.kdU || !CTX) return;
  t.kdU = 1;
  CTX.mor[t.side] = Math.max(0, CTX.mor[t.side] - LAGERFALL.mor);
  if (CTX.ev) CTX.ev.push({ k: 'campfall', a: [t.x, t.y], b: [t.x, t.y], id: t.id, tid: t.id, side: t.side, n: t.t, v: LAGERFALL.mor });
}
/* Text für Schlachtbericht und Statuszeile (über das Register der Ereignistexte aus 19-volk.js) */
if (typeof VTXT !== 'undefined')
  VTXT.campfall = e => (e.side === 0 ? 'Dein Lager ist gefallen' : 'Das feindliche Lager ist gefallen') + ` – Moral −${e.v}`;
