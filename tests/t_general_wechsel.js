Object.assign(HEROQ, HEROQ0);
/* Ein neuer General löst den bisherigen ab (31-actions.js genAbloesen, genVorher; claude/general-wechsel.md) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const gens = () => allCh().filter(ch => CHR[ch.c].gen);
const zwGen = Object.keys(CHR).find(c => CHR[c].fac === 'zw' && CHR[c].gen && !CHR[c].free);
const steine = () => {
  S.stash.push(...CHR[zwGen].need.map(k => ({ type: 'st', k, q: 1 })));
};
HEROQ.rec = HEROQ.recMax = 0; /* hier soll sich kein Held statt des Angeworbenen melden */
newRun();
setFac('zw');
S.units.push(mk('zHB', ''));
{
  /* Ausgangslage: der freie General des Volkes führt ein Regiment */
  const frei = gens()[0],
    reg = S.units.find(u => U[u.t] && !U[u.t].king && !u.ch);
  chk(gens().length === 1 && CHR[frei.c].free && reg, 'Start: ein freier General, ein Regiment ohne Charakter');
  const h0 = chHost(frei);
  if (h0) h0.ch = null;
  S.chr = S.chr.filter(x => x !== frei);
  reg.ch = frei;
  chk(/löst .+ als General ab/.test(genVorher()), 'Vorschau nennt die Ablösung: ' + genVorher());
  /* Bauliste sagt es vorher */
  steine();
  chk(bpChars().some(h => h.includes('genw') && h.includes(genVorher())), 'Bauliste: Hinweis am General zum Anwerben');
  /* freier General: ohne Rückfrage; der neue führt das Regiment weiter */
  recruit(zwGen + '|auto');
  chk(gens().length === 1 && gens()[0].c === zwGen && reg.ch === gens()[0] && !S.chr.includes(gens()[0]), 'angeworbener General steht auf dem Regiment des alten');
  chk(/tritt als General ab/.test(S.msg) && S.msg.includes(uname(reg.t)) && !/Zuweisen im Reiter/.test(S.msg), 'Meldung nennt Abtritt und Regiment: ' + S.msg);
}
{
  /* angeworbener General mit Ausrüstung: erst Rückfrage, dann Ablösung; die Ausrüstung liegt danach im Lager */
  const alt = gens()[0],
    art = Object.keys(RELI)[0];
  alt.eq = { a: { r: art, q: 2 } };
  steine();
  const n0 = S.stash.length;
  recruit(zwGen + '|auto');
  chk(gens()[0] === alt && S.stash.length === n0 && /Noch einmal tippen/.test(S.msg), 'erstes Tippen fragt nur: ' + S.msg);
  recruit(zwGen + '|auto');
  chk(gens().length === 1 && gens()[0] !== alt && S.stash.some(x => x.type === 'rel' && x.r === art), 'zweites Tippen löst ab, Ausrüstung im Lager');
  chk(/Ausrüstung des alten Generals liegt im Lager/.test(S.msg), 'Meldung nennt die Ausrüstung');
}
{
  /* Held-General: derselbe Weg; ohne Regiment kommt der neue zu den freien Charakteren */
  const alt = gens()[0],
    h = chHost(alt);
  if (h) h.ch = null;
  S.chr.push(alt);
  const r = heroGrant('hZW3', 'me');
  chk(gens().length === 1 && gens()[0].c === 'hZW3' && S.chr.includes(r.ch) && /tritt als General ab/.test(r.rep), 'Held-General löst ab: ' + r.rep);
  /* im Pack steht der Hinweis auf der Karte */
  chk(typeof heroShort !== 'function' || !HERO.hZW3.gen || heroShort({ h: 'hZW3' }).includes('genw'), 'Held im Pack: Hinweis auf der Karte');
}
{
  /* ohne General: nichts abzulösen */
  S.chr = S.chr.filter(ch => !CHR[ch.c].gen);
  S.units.forEach(u => u.ch && CHR[u.ch.c].gen && (u.ch = null));
  chk(genVorher() === '' && gens().length === 0, 'ohne General keine Vorschau');
  steine();
  recruit(zwGen + '|auto');
  chk(gens().length === 1 && S.chr.includes(gens()[0]) && /Zuweisen im Reiter/.test(S.msg), 'erster General kommt ins Lager der Charaktere');
}
