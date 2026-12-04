/* Lager (Florens, 4.12.): feste 20 LP ohne Zuwachs je Runde, nicht heilbar, keine Lager-Ausbauten mehr */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  globalThis.clearTimeout = () => 0;
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  const K = kr => Object.assign(mk('KNG'), { kr });
  chk(stats(K(1)).hp === 20 && stats(K(5)).hp === 20 && stats(K(12)).hp === 20, 'Lager hat in jeder Runde 20 LP');
  chk(stats(K(1)).atk === 2 && stats(K(4)).atk === 2 && stats(K(12)).atk === 2, 'Angriff bleibt 2');
  chk(typeof INSI === 'undefined', 'Lager-Ausbauten (INSI) sind entfernt');
  chk(!/Ausbauten/.test(U.KNG.d) && /nicht geheilt/.test(U.KNG.d), 'Beschreibung des Lagers ohne Ausbauten');
  /* Schlachten aller Völker: kein Heil-Ereignis trifft ein Lager, die Lager-LP steigen nie */
  let heals = 0,
    ups = 0,
    n = 0;
  for (const fac of FK) {
    cfgStore({ n: 2, nb: 4, facs: FK.slice(), seat: [], army: 'T' });
    newRun();
    click('fac', fac);
    autoDraft();
    autoPlace();
    const r = battle(mySide(), aiSide(S.ai[S.ai.length - 1]), S.map, 'klar'),
      prev = {};
    n++;
    for (const f of r.frames) {
      const L = f.us || f.u || [];
      for (const u of L)
        if (U[u.t] && U[u.t].king) {
          if (prev[u.id] != null && u.hp > prev[u.id] + 1e-6) ups++;
          prev[u.id] = u.hp;
        }
      for (const e of f.ev || [])
        if (e.k === 'heal') {
          const t = L.find(o => o.id === e.tid);
          if (t && U[t.t] && U[t.t].king) heals++;
        }
    }
  }
  chk(n === FK.length && !heals && !ups, `${n} Schlachten: Lager nie geheilt (Heilungen ${heals}, LP-Anstiege ${ups})`);
}
