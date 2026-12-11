/* Kampfbilder der Figuren (Florens, 11.12.: „Kampfanimationen sehe ich nicht“): Die Tätigkeit des Regiments (ac: Nahkampf m,
   Schießen s, Gehen w, Flucht f) muss aus den Schlachtbildern bis zu den Figuren kommen – guFrame (48-gfx-units.js)
   wählt danach Deckung/Ausholen/Schlag/Nachschwung bzw. Anlegen/Schuss/Nachladen. Bis 0.24.0 fehlte ac in der Liste
   für drawLayer (41-board.js): alle Figuren standen auf „h“ und zeigten nur Stehen und Gehen. */
{
  const chk = (c, m) => {
    if (!c) process.exitCode = 1;
    console.log((c ? 'ok ' : 'FAIL ') + m);
  };
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart');
  click('fac', 'or');
  click('autoD');
  click('go', 'deploy');
  click('autoP');
  click('fight');
  chk(S.phase === 'battle' && S.frames.length > 10, 'Schlacht gerechnet');
  const k = S.frames.findIndex(f => f.us.some(u => u.ac === 'm' && u.side === 0));
  chk(k > 0, 'in den Schlachtbildern kämpft ein eigenes Regiment im Nahkampf');
  const seen = [];
  const vor = swarmModels;
  swarmModels = (o, ...r) => (seen.push(o), vor(o, ...r));
  try {
    S.fi = k;
    render();
  } finally {
    swarmModels = vor;
  }
  const f = S.frames[k],
    m = f.us.filter(u => u.ac === 'm' && u.side === 0).map(u => 'b' + u.id);
  chk(seen.length > 0, 'Figuren der Regimenter gezeichnet');
  chk(m.every(id => seen.some(o => o.k === id && o.ac === 'm')), 'Figuren kennen den Nahkampf (ac = m)');
  chk(seen.every(o => o.ac !== undefined), 'jedes gezeichnete Regiment hat seine Tätigkeit');
}
