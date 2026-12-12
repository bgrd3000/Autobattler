// KI-Aufklärer ins Vorfeld (32-ai-vorfeld.js); Aufstellungszone ohne Lagerlinie (41-board.js)
const vfClick = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const vfArmy = f => {
  const T = Object.keys(U).filter(t => U[t].fac === f && (U[t].tier || 1) === 1 && !U[t].rare && !U[t].king);
  const sc = T.filter(t => isScout(t)).slice(0, 2), ft = T.filter(t => !isScout(t) && U[t].cls === 'foot').slice(0, 3);
  return [{ uid: 9000, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: 1 }, ...[...sc, ...ft].map(t => mk(t, ''))];
};
let moved = 0, tot = 0, bad = 0, foot = 0;
for (const f of ['ba', 'de', 'zw', 'or', 'he']) {
  for (let i = 0; i < 6; i++) {
    newRun();
    setFac(f);
    S.map = mkMap(i);
    if (i % 3 === 2) S.map.v = (S.map.v & 3) | 4; // auch seitliche Karten
    const A = vfArmy(f);
    place(A, 1, S.map);
    A.forEach(u => { if (!isK(u)) u.pos = u.pos || { x: 0, y: 0 }; });
    formPos(A, 1, S.map, 'linie');
    const before = JSON.stringify(A.map(u => !isScout(u.t) && u.pos));
    aiVorfeld(A, 1, S.map);
    const look = () => {
      for (const u of A.filter(u => !isK(u))) {
        const y = GH - u.pos.y, F = uForm(u);
        if (isScout(u.t)) { tot++; if (y < ZY + F.d / 2 - 0.5) moved++; if (y < zoneY(u.t) + F.d / 2 - 0.01) bad++; }
      }
      A.forEach((a, i) => A.forEach((b, j) => { if (i < j && rectHit({ ...a.pos, ...uForm(a) }, { ...b.pos, ...uForm(b) }, 0)) bad++; }));
    };
    isLat(S.map) && !LATF.on ? withFrame(S.map, look) : look();
    if (JSON.stringify(A.map(u => !isScout(u.t) && u.pos)) !== before) foot++;
  }
}
/* geschärfte Völker haben weniger Aufklärer (10.12.) – mindestens 20 Stichproben */
chk(tot >= 20 && moved >= tot * 0.6, `KI-Aufklärer stehen im Vorfeld (${moved} von ${tot})`);
chk(!bad, 'nicht vor der Aufklärer-Linie, keine Überlappung (' + bad + ')');
chk(!foot, 'übrige Regimenter bleiben, wo sie stehen');
{
  newRun(); setFac('ba'); S.map = mkMap(1);
  const A = vfArmy('ba'); place(A, 1, S.map); formPos(A, 1, S.map, 'linie');
  const p0 = JSON.stringify(A.map(u => u.pos));
  AIVF.on = 0; aiVorfeld(A, 1, S.map); AIVF.on = 1;
  chk(JSON.stringify(A.map(u => u.pos)) === p0, 'Schalter AIVF.on = 0: unverändert');
}
// ganzer Feldzug-Schritt: aiBuild legt die Aufklärer der KI vor
{
  let n = 0, v = 0;
  /* so viele Feldzüge, bis genug Aufklärer aufgestellt sind (hängt sonst am Zufall der Steine) */
  for (let r = 0; r < 12 && (r < 4 || n < 6); r++) {
    vfClick('restart'); vfClick('fac', ['zw', 'ba', 'he', 'or'][r % 4]); vfClick('autoD');
    const ai = S.ai[r % S.ai.length], st = Object.keys(U).find(t => U[t].fac === ai.fac && (U[t].tier || 1) === 1 && isScout(t));
    S.round = 6;
    ai.units.unshift(mk(st, ''), mk(st, ''));
    aiBuild(ai, rEq(S.round));
    for (const u of ai.army.filter(u => !isK(u) && u.pos && isScout(u.t))) {
      n++;
      const f = () => { if (GH - u.pos.y < ZY + uForm(u).d / 2 - 0.5) v++; };
      isLat(S.map) && !LATF.on ? withFrame(S.map, f) : f();
    }
  }
  chk(n >= 4 && v >= n * 0.5, `aiBuild: Aufklärer der KI im Vorfeld (${v} von ${n})`);
}
// Aufstellungszone: keine Lagerlinie mehr, Aufklärer-Linie bleibt
{
  const src = boardRender.toString();
  chk(!/>Lager</.test(src) && />Kundschafter</.test(src) && />Aufstellung</.test(src), 'Zone: Beschriftung „Lager“ entfernt, „Aufstellung“ und „Aufklärer“ bleiben');
}
