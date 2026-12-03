/* Autobattler · Lebende Welt – Kartenwahl aus der Welt (Doc: claude/lebende-welt.md, „Kartenwahl neu“).
   Nach jeder Schlacht: Takt der Welt (33-welt.js), dann die Kartenwahl. Die drei Felder kommen wie bisher nach
   Landschaft (mapRoute) – wessen Reich ein Feld ist, bestimmt den Gegner (33-welt-reiche.js). Steht ein wanderndes Heer
   in Reichweite, hält es das Feld, das ihm am nächsten liegt (statt des Zufalls aus 33-neutral.js); bedrohte Dörfer
   gehen vor. Über den Feldern steht das Weltgeschehen seit der letzten Schlacht. */
{
  const nr0 = neuRand;
  neuRand = () => !weltGet() && nr0();
  const next0 = next;
  next = function () {
    next0();
    const W = weltGet();
    if (!W || S.phase !== 'route' || !S.ropts) return;
    weltTakt();
    WELTH.wahl.forEach(f => f(W));
    const N = W.news.slice(-WELTQ.news);
    W.news = [];
    const Fr = (W.front || []).length && typeof frontTxt === 'function' ? `<span class="wfrontz">Fronten: ${W.front.map(frontTxt).join(' · ')}</span>` : '';
    S.msg = `Schlacht ${S.round} geschlagen. Wähle das nächste Schlachtfeld – wer über das Land herrscht, ist dein Gegner.${typeof gold === 'function' ? ` Gold: <b>${gold()}</b>.` : ''}${N.length || Fr ? `<span class="wnews">${N.map(t => `<span>${t}</span>`).join('')}${Fr}</span>` : ''}`;
  };
  const route0 = route;
  route = function (i) {
    const W = weltGet();
    if (W) W.fight = S.rneu && S.rneu.i === i && S.rneu.h ? { h: S.rneu.h, r: S.round + 1, z: S.rneu.z } : null;
    return route0(i);
  };
}
/* ein Heer in Reichweite hält ein Feld */
WELTH.wahl.push(W => {
  const P = weltPos(),
    L = W.heere
      .filter(heerReich)
      .sort((a, b) => (heerDroht(b) >= 0) - (heerDroht(a) >= 0) || weltDist(P, ortPos(a.ort)) - weltDist(P, ortPos(b.ort)));
  if (!L.length) return;
  const h = L[0],
    hp = ortPos(h.ort),
    near = i => weltDist(fzPos(i), hp),
    pool = mapPool(S.round + 1, mapNb()).filter(i => !MAPS[i].site && i !== S.map.i),
    best = pool.sort((a, b) => near(a) - near(b))[0];
  if (best == null) return;
  if (!S.ropts.includes(best)) {
    /* ersetzt das freie Feld, das am weitesten vom Heer liegt */
    const frei = S.ropts.filter(neuFree).sort((a, b) => near(b) - near(a));
    if (!frei.length) return;
    S.ropts[S.ropts.indexOf(frei[0])] = best;
  } else if (!neuFree(best)) return;
  neuHold(best, h.art, { h: h.id, hn: h.n, z: heerDroht(h) });
});
/* Schild: wo das Heer steht und was es bedroht */
ROUTETAGS.push(i => {
  const W = S.welt;
  if (!W || !S.rneu || S.rneu.i !== i || !S.rneu.h) return '';
  const h = W.heere.find(x => x.id === S.rneu.h);
  if (!h) return '';
  const z = heerDroht(h);
  return `<span class="hwelt">📍 bei ${ortN(h.ort)}${h.st > 1 ? ` · Stufe ${h.st} (stärker)` : ''}${z >= 0 ? ` · bedroht <b>${ortN(z)}</b> – Sieg rettet das Dorf` : ''}</span>`;
});
