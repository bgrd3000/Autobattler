/* Autobattler · Lebende Welt – Reiche der Völker (Doc: claude/lebende-welt.md, Baustein 3).
   Jedes KI-Heer des Feldzugs bekommt ein Stammreich (eine der acht Landschaften der Weltkarte, nach Möglichkeit passend
   zum Volk, nie die Landschaft, in der du stehst) mit WELTQ.halt Halt. S.welt.reich[k] = { herr: Name | '', halt }.
   GEGNER NACH REICH (Florens, 3.12., Multiple-Choice): Ein Schlachtfeld im Reich eines Volkes heißt, du kämpfst gegen
   dieses Volk (foeFor aus 30-state.js); in freiem Land kommt das Heer nach dem alten Zeitplan.
   - Sieg dort: Halt −1; bei 0 fällt das Reich – seine Orte sind befreit (die Burg dankt), aus den Resten werden Renegaten.
   - Niederlage dort: Halt +1; mit vollem Halt greift der Herr auf ein Nachbarreich über (frei zuerst).
   - KI-Duelle: Verlierer −1 Halt (nie unter 1), Sieger +1; mit vollem Halt greift er manchmal über (WELTQ.duelX);
     ein Volk ohne Reich nimmt nach einem Sieg manchmal ein freies Reich (WELTQ.claim). */
const WVOLK = { ba: ['steppe', 'herbst'], de: ['asche', 'heide'], zw: ['winter', 'steppe'], or: ['wueste', 'asche'], he: ['bluete', ''], gr: ['herbst', 'bluete'], mb: ['heide', ''] };
const reichKeys = () => Object.keys(BIOM),
  weltHerr = k => (S.welt && S.welt.reich[k] ? weltAi(S.welt.reich[k].herr) : null),
  /* Reich eines Heeres (das mit dem meisten Halt) */
  reichVon = n => reichKeys()
    .filter(k => S.welt.reich[k] && S.welt.reich[k].herr === n)
    .sort((a, b) => S.welt.reich[b].halt - S.welt.reich[a].halt)[0],
  haltTxt = h => '●'.repeat(Math.max(0, h)) + '○'.repeat(Math.max(0, WELTQ.halt - h));
WELTH.init.push(W => {
  const mein = S.map ? bioOf(S.map.i) : null,
    frei = new Set(reichKeys().filter(k => k !== mein));
  reichKeys().forEach(k => (W.reich[k] = { herr: '', halt: 0 }));
  S.ai
    .slice()
    .sort(() => Math.random() - 0.5)
    .forEach(a => {
      const want = (WVOLK[a.fac] || []).filter(k => frei.has(k)),
        L = want.length ? want : [...frei];
      if (!L.length) return;
      const k = L[want.length ? 0 : rnd(L.length)];
      frei.delete(k);
      W.reich[k] = { herr: a.n, halt: WELTQ.halt };
    });
});
/* Reich fällt (ich = durch deinen Sieg): Orte befreit, die Burg dankt, Renegaten entstehen */
function reichFaellt(k, ich) {
  const W = S.welt,
    R = W.reich[k],
    alt = R.herr;
  W.reich[k] = { herr: '', halt: 0 };
  if (!ich) return;
  weltNews(`⚑ <b>${fzReich(k)} ist frei!</b> ${alt} ist vertrieben.`);
  fzOrte().forEach((o, i) => {
    if (o.k !== k) return;
    if (o.t === 'burg') {
      ortBefreien(i);
      if (typeof heerNeu === 'function') {
        const h = heerNeu('nr', i, true);
        if (h) weltNews(`⚔ Versprengte Krieger von ${alt} sammeln sich als Renegaten: ${h.n}.`);
      }
    } else W.ort[i] = { s: 'bef', r: S.round, dank: 1 };
  });
}
/* Herr von k greift auf ein Nachbarreich über: freies zuerst, sonst eines mit Halt 1 */
function reichGreift(k) {
  const W = S.welt,
    n = W.reich[k].herr,
    nb = (BIOM[k] || BIOM['']).nb.filter(x => W.reich[x] && W.reich[x].herr !== n),
    frei = nb.filter(x => !W.reich[x].herr),
    schwach = nb.filter(x => W.reich[x].herr && W.reich[x].halt <= 1),
    L = frei.length ? frei : schwach;
  if (!L.length) return '';
  const z = L[rnd(L.length)],
    alt = W.reich[z].herr;
  W.reich[z] = { herr: n, halt: 1 };
  weltNews(`⚑ ${n} greift auf ${fzReich(z)} über${alt ? ` und vertreibt ${alt}` : ''}.`);
  return z;
}
/* Gegner nach Reich */
{
  const ff0 = foeFor;
  foeFor = function (i, r) {
    const W = i != null && MAPS[i] ? weltGet() : null,
      A = W && weltHerr(bioOf(i));
    return A || ff0(i, r);
  };
}
hookOn('battle', r => {
  const W = weltGet();
  if (!W || !r || !S.opp || S.opp.neu || !S.map) return;
  const k = bioOf(S.map.i),
    R = W.reich[k];
  if (!R || !R.herr || R.herr !== S.opp.n) return;
  if (r.out === 'win') {
    R.halt--;
    if (R.halt <= 0) reichFaellt(k, true);
    else weltNews(`⚑ ${fzReich(k)}: ${R.herr} verliert Halt (${haltTxt(R.halt)}).`);
  } else if (R.halt < WELTQ.halt) {
    R.halt++;
    weltNews(`⚑ ${fzReich(k)}: ${R.herr} festigt seine Herrschaft (${haltTxt(R.halt)}).`);
  } else reichGreift(k);
});
hookOn('duel', (a, b, z) => {
  const W = weltGet();
  if (!W || !z) return;
  const sieg = z.out === 'win' ? a : b,
    nied = sieg === a ? b : a,
    Rn = reichVon(nied.n),
    Rs = reichVon(sieg.n);
  if (Rn && W.reich[Rn].halt > 1) W.reich[Rn].halt--;
  if (Rs) {
    if (W.reich[Rs].halt < WELTQ.halt) W.reich[Rs].halt++;
    else if (Math.random() < WELTQ.duelX) reichGreift(Rs);
  } else if (Math.random() < WELTQ.claim) {
    const mein = S.map ? bioOf(S.map.i) : null,
      L = reichKeys().filter(k => !W.reich[k].herr && k !== mein);
    if (L.length) {
      const k = L[rnd(L.length)];
      W.reich[k] = { herr: sieg.n, halt: 1 };
      weltNews(`⚑ ${sieg.n} kehrt zurück und nimmt ${fzReich(k)}.`);
    }
  }
});
/* Schild in der Kartenwahl: wessen Reich, wer ist dein Gegner */
ROUTETAGS.push(i => {
  const W = weltGet();
  if (!W || (S.rneu && S.rneu.i === i) || MAPS[i].site) return '';
  const k = bioOf(i),
    A = weltHerr(k);
  if (A) {
    const nx = foeFor(i, S.round + 1);
    return `<span class="hwelt" style="--wc:${weltCol(A.n)}">⚑ ${fzReich(k)} – Reich von <b>${A.n}</b> (${FAC[A.fac].n}), Halt ${haltTxt(W.reich[k].halt)}. ${nx === A ? 'Dein Gegner.' : `Sie lassen euch durchziehen – ihr trefft auf ${nx.n}.`}</span>`;
  }
  const nx = foeFor(i, S.round + 1);
  return `<span class="hwelt">⚑ ${fzReich(k)} – freies Land${nx ? `; ${nx.n} zieht hindurch` : ''}.</span>`;
});
