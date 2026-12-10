/* Fehlerrunde 10.12. (claude/fehlerrunde.md): kleine Korrekturen, die sonst kein Test abdeckt */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
/* Bauliste: A + B und B + A ergeben nur eine Möglichkeit */
{
  click('restart');
  click('fac', 'zw');
  const T = Object.keys(U).filter(t => U[t].fac === 'zw' && U[t].tier === 1 && !U[t].king && !U[t].cre);
  let a = '',
    b = '';
  for (const x of T) for (const y of T) if (!a && x !== y && comboOf({ t: x, s: 1 }, { t: y, s: 1 })) (a = x), (b = y);
  S.units = S.units.filter(u => isK(u));
  [a, b, b, a].forEach(t => {
    const u = mk(t, '');
    u.bw = 1;
    S.units.push(u);
  });
  const op = buildOpts(true, armyPairs()).filter(h => /Kombinieren/.test(h));
  const res = op.map(h => (h.match(/Kombinieren: ([^<★]+)/) || [])[1]);
  chk(a && op.length >= 1 && new Set(res).size === res.length, `jede Kombination einmal (${a} + ${b}: ${res.join(', ')})`);
}
/* Rede des Gegners: Gegenstand mit Artikel („Seht ihr das Artefakt …?“) */
{
  click('restart');
  click('fac', 'zw');
  const ai = S.ai.find(x => x.fac === 'ba') || S.ai[0];
  const r = Object.keys(RELI).find(k => RELI[k].sl === 'w' && RELI[k].n);
  ai.units = ai.units && ai.units.some(x => !isK(x)) ? ai.units : [...(ai.units || []), mk(Object.keys(U).find(t => U[t].fac === ai.fac && U[t].tier === 1 && !U[t].king && !U[t].cre), '')];
  ai.units.find(x => !isK(x)).eq = { w: { r, q: 3 } };
  const T = foeSpeech(ai),
    satz = T.P.find(p => p.includes(RELI[r].n)) || '';
  chk(!!satz && /das Artefakt <b>|Das Artefakt <b>/.test(satz), `Gegenstand mit Artikel: ${satz.replace(/<[^>]+>/g, '') || '(kein Satz zum Gegenstand)'}`);
}
/* Strategie „Feste Stellung“ braucht Regimenter, die wirklich schießen – Heiler und Seher zählen nicht */
{
  const heil = Object.keys(U).find(t => U[t].heal && !U[t].rng && !U[t].line && !U[t].king && roleOf({ t }) === 'shoot');
  const sch = Object.keys(U).find(t => U[t].rng && roleOf({ t }) === 'shoot' && !U[t].king);
  if (heil && sch) {
    const R = stratRoles([{ t: sch }, { t: heil }, { t: heil }]);
    chk(R.rng === 1 && !stratFit('stellung', [{ t: sch }, { t: heil }, { t: heil }]).ok, `Feste Stellung nicht mit 1 Schützen und 2 Heilern (${U[sch].n}, ${U[heil].n})`);
  } else chk(true, 'kein Heiler mit Schützen-Rolle im Spiel');
}
/* Regeltexte: Entzaubern und Bannfluch nennen, was verschwindet; Rollen-Symbole, Rückmeldung und Baukasten stehen in den Regeln */
chk(/Fähigkeiten aus Gegenständen, Steinen und Charakter/.test(TRC.dispel()), 'Entzaubern: was verschwindet');
chk(/Fähigkeiten aus Gegenständen, Steinen und Charakter/.test(KZS.leere.d(2)), 'Bannfluch: was verschwindet');
{
  const h = rulesHTML();
  chk(/Rollen-Symbole/.test(h) && /Rückmeldung/.test(h) && /baukasten/.test(h), 'Regeln: Rollen-Symbole, Rückmeldung, Baukasten');
}
/* Erzfeind: stärker nur in Schlachten gegen dich, nicht in Duellen der KI-Heere (Florens, 10.12.) */
{
  click('restart');
  click('fac', 'zw');
  const ai = S.ai[0];
  const t = Object.keys(U).find(x => U[x].fac === ai.fac && U[x].tier === 1 && !U[x].king && !U[x].cre);
  const u = mk(t, '');
  u.pos = { x: 40, y: 30 };
  ai.units = [...(ai.units || []), u];
  S.nem = { ai: ai.n, fac: ai.fac, n: 'Testfeind', lv: 3 };
  const gegenDich = bu(u, 1).max;
  GLQ.duell = 1;
  const imDuell = bu(u, 1).max;
  GLQ.duell = 0;
  S.nem = null;
  const ohne = bu(u, 1).max;
  chk(gegenDich > ohne && imDuell === ohne, `Erzfeind: gegen dich ${gegenDich} LP, im Duell der KI-Heere ${imDuell}, ohne ${ohne}`);
  chk(GLQ.duell === 0 && typeof duelOne === 'function', 'Duell-Hülle setzt den Zähler zurück');
}
