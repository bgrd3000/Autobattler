/* Autobattler · Lebende Welt, Paket D – Nebel und Kundschafter (Doc: claude/lebende-welt.md, Baustein 7; Florens, 3.12.,
   Multiple-Choice: „Mittel“). S.welt.seen[k] = 1 für jedes aufgedeckte Reich.
   - Aufgedeckt sind die Reiche, in denen das Heer gekämpft hat, und ihre Nachbarn (Kundschafter im Heer – leichte Reiterei
     oder Flieger – sehen einen Ring weiter); befreite Orte und Kundschafterberichte (Ereignis) decken weitere auf.
   - Im Nebel: das Kartenbild verhüllt (ziehender Nebel, keine Orte, keine Heere), Namen der Orte fehlen; ein Schlachtfeld im
     Nebel zeigt nur seine Landschaft – Gegner und Beute stehen als „?“. Ein Heer im Nebel heißt „unbekanntes Heer“. */
const NEBELQ = { scout: ['leicht', 'flieger'] };
const weltSicht = k => {
    const W = S && S.welt;
    return !W || !W.seen || !!W.seen[BIOM[k] ? k : ''];
  },
  heerSicht = h => weltSicht(fzOrte()[h.ort].k),
  /* Weltpunkt im Nebel? */
  nebelAt = (x, y) => !weltSicht(fzBio(x, y));
function nebelAuf(W) {
  W.seen = W.seen || {};
  const hier = [...new Set([...(S.fzk || []).map(w => bioOf(w.i)), S.map ? bioOf(S.map.i) : ''])],
    kund = S.units.some(u => U[u.t] && NEBELQ.scout.includes(ROLE[u.t])),
    ring = L => [...new Set(L.flatMap(k => [k, ...(BIOM[k] || BIOM['']).nb]))];
  let L = ring(hier);
  if (kund) L = ring(L);
  for (const i in W.ort) if (W.ort[i].s === 'bef') L.push(fzOrte()[i].k);
  L.forEach(k => (W.seen[k] = 1));
}
WELTH.init.push(W => nebelAuf(W));
WELTH.takt.push(W => nebelAuf(W));
/* Kartenwahl: Feld im Nebel – nur die Landschaft */
ROUTEOVR.push(i => {
  const W = S && S.welt,
    hNebel = W && S.rneu && S.rneu.i === i && S.rneu.h && W.heere.some(h => h.id === S.rneu.h && !heerSicht(h));
  if (!W || MAPS[i].site || (weltSicht(bioOf(i)) && !hNebel)) return null;
  return `<span class="sbio">${bioName(bioOf(i))}</span><span class="hwelt hnebel">🌫 ${hNebel ? 'Ein unbekanntes Heer hält dieses Feld' : 'Im Nebel'} – Gegner und Beute unbekannt.</span>`;
});
/* Kundschafterbericht: ein Reich mehr */
const nebelZu = () => (S && S.welt && S.welt.seen ? Object.keys(BIOM).filter(k => !S.welt.seen[k]) : []);
EVT.weltKundschaft = {
  n: 'Kundschafterbericht',
  when: 'any',
  w: 3,
  ok: () => !!weltGet() && nebelZu().length > 0,
  t: () => 'Ein Kundschafter kehrt halb erfroren zurück. Er hat weit hinter den Grenzen gelauscht – und will dafür bezahlt werden.',
  o: [
    {
      n: 'Bericht anhören',
      d: () => `Ein Reich im Nebel wird aufgedeckt (${typeof GOLDQ !== 'undefined' ? '10 Gold' : 'umsonst'}).`,
      ok: () => typeof gold !== 'function' || gold() >= 10,
      go: () => {
        const L = nebelZu();
        if (!L.length) return 'Er weiß nichts Neues.';
        const k = L[rnd(L.length)];
        S.welt.seen[k] = 1;
        S.welt.v++;
        if (typeof goldAdd === 'function') goldAdd(-10);
        const A = weltHerr(k),
          H = S.welt.heere.filter(h => fzOrte()[h.ort].k === k);
        return `Er erzählt von ${fzReich(k)}: ${A ? `Dort herrscht ${A.n} (${FAC[A.fac].n}).` : 'Kein Volk herrscht dort.'}${H.length ? ` Unterwegs: ${H.map(heerTxt).join(', ')}.` : ''}`;
      }
    },
    { n: 'Wegschicken', d: () => 'Nichts erfahren.', go: () => 'Der Kundschafter zieht murrend ab.' }
  ]
};
