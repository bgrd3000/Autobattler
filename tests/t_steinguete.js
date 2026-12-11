/* Stufe 3: die Güte des Element-Steins hebt die Güte der neuen Einheit (S3G, 19-stufe3.js; Florens, 10.12.).
   Doc: claude/stein-guete-einheit.md */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  globalThis.clearTimeout = () => 0;
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  const D = q => ({ type: 'st', k: 'D', q });

  /* Regel */
  chk(s3Bonus(D(1)) === 1 && s3Bonus(D(2)) === 2 && s3Bonus(D(3)) === 3, 'Bonus = Steingüte: +1 / +2 / +3');
  chk(s3Bonus(true) === 0 && s3Bonus(null) === 0, 'ohne Stein kein Bonus');
  chk(s3Guete(4, D(3)) === 7 && s3Guete(9, D(2)) === 10 && s3Guete(0, D(1)) === 1, 'Güte + Bonus, höchstens 10');
  chk(volkNeedSt('gWJ', [D(1), { type: 'st', k: 'F', q: 3 }, D(3), D(2)]).q === 3, 'der beste passende Stein wird gewählt');
  chk(volkNeedSt('gKW', [D(3)]) === null, 'Stufe 2 braucht keinen Stein');

  /* Spieler: Kombinieren */
  cfgStore({ n: 2, nb: 4, facs: FK.slice(), seat: [], army: 'T' });
  newRun();
  click('fac', 'gr');
  autoDraft();
  S.phase = 'build';
  const paar = (qa, qb) => {
    S.units = S.units.filter(isK);
    const a = mk('gKW', '', qa),
      b = mk('gFJ', '', qb);
    a.s = b.s = 2; /* ★ aus Erfahrung (31-erfahrung.js) */
    S.units.push(a, b);
    return [a, b];
  };
  const line = () => buildOpts({}, armyPairs()).find(x => /Wilde Jäger/.test(x)) || '';
  let [a, b] = paar(0, 0);
  S.stash = [D(1), D(3)];
  chk(/Güte 3: \+3 ◆/.test(line()), 'Paar-Liste nennt den Bonus des besten Steins');
  click('pku', 'c' + a.uid + ',' + b.uid);
  const w = S.units.find(u => u.t === 'gWJ' || (U[u.t] && (U[u.t].src || []).includes('gWJ')));
  chk(w && w.q === 3, 'Stein Güte 3 → Einheit Güte 3 (Eltern Güte 0)');
  chk(S.stash.length === 1 && S.stash[0].q === 1, 'der Stein Güte 3 ist verbraucht, Güte 1 bleibt');
  chk(/gibt \+3 ◆/.test(S.msg) || /Seltene Einheit/.test(S.msg), 'Meldung nennt den Bonus');

  [a, b] = paar(5, 3);
  S.stash = [D(2)];
  click('pku', 'c' + a.uid + ',' + b.uid);
  chk(a.q === 7, 'höhere Güte der Eltern (5) + Stein Güte 2 (+2) = 7');

  [a, b] = paar(0, 1);
  S.stash = [D(1)];
  click('pku', 'c' + a.uid + ',' + b.uid);
  chk(a.q === 2 && /gibt \+1 ◆/.test(S.msg), 'Stein Güte 1: +1 (Eltern 0/1 → 2)');

  /* KI und Texte */
  chk(/s3Guete/.test(String(HUELLEN.aiBuild ? HUELLEN.aiBuild.kern : aiBuild)), 'KI: Güte des Steins zählt beim Kombinieren');
  { const h = rulesHTML(); chk(/Güte \(◆\) mehr/.test(h), 'Regeltext nennt die Regel'); }
}
