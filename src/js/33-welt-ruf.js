/* Autobattler · Lebende Welt, Paket B – Ruf öffnet Länder (Doc: claude/lebende-welt.md, Baustein 4).
   Der Ruf bei den Völkern (33-voelker-ruf.js, vrLv) gilt jetzt auch für ihre Reiche:
   - befreundet oder verbündet: ihr Land ist offen – kein Kampf gegen den Herrn, ihr zieht durch und trefft auf ein anderes
     Heer (foeFor); in ihrem Land gibt es Märkte (33-welt-gold.js).
   - Blutfeind oder Todfeind: Feindesland – zu Beginn jeder Runde in ihrem Reich ein Hinterhalt (zwei Regimenter mit
     RUFQ_W.ini Initiative), Wegzoll doppelt. */
const RUFQ_W = { ini: -2, n: 2 };
const wRufLv = A => (A && typeof vrLv === 'function' ? vrLv(A.fac) : 0),
  /* das Reich, in dem das Heer gerade steht, gehört einem Feind */
  wRufFeind = () => {
    const A = S && S.welt && S.map ? weltHerr(bioOf(S.map.i)) : null;
    return !!A && wRufLv(A) < 0;
  };
/* befreundetes Land: Durchmarsch statt Kampf gegen den Herrn */
{
  const ff1 = foeFor;
  foeFor = function (i, r) {
    const A = ff1(i, r),
      W = i != null && MAPS[i] ? weltGet() : null,
      H = W ? weltHerr(bioOf(i)) : null;
    if (!H || A !== H || wRufLv(H) < 1) return A;
    const L = S.ai.filter(a => a !== H && wRufLv(a) < 1);
    return L.length ? L[(r - 1) % L.length] : A;
  };
}
/* Feindesland: Hinterhalt zu Beginn der Runde */
hookOn('round', () => {
  if (!weltGet() || !wRufFeind() || typeof ew === 'undefined') return;
  const A = weltHerr(bioOf(S.map.i)),
    L = evRegs()
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, RUFQ_W.n);
  if (!L.length) return;
  const t = ew.big(L, 'ini', RUFQ_W.ini),
    m = ` <b>☠ Feindesland (${A.n}):</b> Hinterhalt auf dem Marsch – ${t}.`;
  S.msg0 = (S.msg0 || '') + m;
  S.msg = (S.msg || '') + m;
});
/* Schild in der Kartenwahl */
ROUTETAGS.push(i => {
  const W = S.welt;
  if (!W || (S.rneu && S.rneu.i === i) || MAPS[i].site || (typeof weltSicht === 'function' && !weltSicht(bioOf(i)))) return '';
  const A = weltHerr(bioOf(i)),
    lv = wRufLv(A);
  if (!A || !lv) return '';
  return lv > 0
    ? `<span class="hwelt hfreund">🤝 ${FAC[A.fac].n} sind euch ${lv > 1 ? 'verbündet' : 'wohlgesinnt'}: offenes Land, Händler.</span>`
    : `<span class="hwelt hfeind">☠ Feindesland: Hinterhalt auf dem Marsch, Wegzoll doppelt.</span>`;
});
