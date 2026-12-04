/* Autobattler · KI-Aufklärer ins Vorfeld (Florens, 4.12., 22:48: „Gibt es noch Aufklärer, die weiter vorne stehen
   können?“ – Multiple-Choice „KI nutzt Vorfeld“; claude/aufstellzone-vorfeld.md).
   Nach der Aufstellung der KI (32-ai.js, 33-neutral.js) rückt jeder Aufklärer (isScout, 13-tactics.js) so weit ins
   Vorfeld vor, wie Platz ist – höchstens bis zur Linie ZY − SCOUT_Y, wie beim Spieler. Steht er schon dort oder ist
   kein Platz, bleibt er stehen. Schalter AIVF.on = 0 → wie vorher. */
const AIVF = { on: 1, step: 1, dx: [0, -3, 3, -6, 6, -10, 10] };
function aiVorfeld(us, side, m) {
  if (!AIVF.on) return;
  if (isLat(m) && !LATF.on) return withFrame(m, () => aiVorfeld(us, side, m));
  const R = m ? baked(m) : null,
    Y = y => (side ? GH - y : y),
    rect = u => ({ x: u.pos.x, y: u.pos.y, ...uForm(u) });
  /* vorn zuerst: wer schon weit vorn steht, nimmt sich zuerst den Platz davor */
  const sc = us.filter(u => u.pos && !isK(u) && isScout(u.t)).sort((a, b) => Y(a.pos.y) - Y(b.pos.y));
  for (const u of sc) {
    const F = uForm(u),
      cls = U[u.t].cls,
      y0 = Y(u.pos.y),
      yTop = zoneY(u.t) + F.d / 2 + 0.3,
      others = us.filter(o => o !== u && o.pos).map(rect),
      ok = (x, y) =>
        x >= F.w / 2 &&
        x <= GW - F.w / 2 &&
        spotRect(R, cls, x, Y(y), F.w, F.d) &&
        !others.some(o => rectHit(o, { x, y: Y(y), w: F.w, d: F.d }, 0.6));
    let pos = null;
    for (let y = yTop; y < y0 - 0.5 && !pos; y += AIVF.step)
      for (const dx of AIVF.dx) {
        const x = u.pos.x + dx;
        if (ok(x, y)) {
          pos = { x, y };
          break;
        }
      }
    if (pos) u.pos = { x: +pos.x.toFixed(1), y: +Y(pos.y).toFixed(1) };
  }
}
