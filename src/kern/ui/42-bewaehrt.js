/* Autobattler · Erfahrung – Anzeige (Regel: kern/regeln/31-erfahrung.js; Florens, 10.12.: Sterne aus Erfahrung, ★ = bewährt).
   - bewMark(u): Sterne oder Erfahrung bis zum ersten Stern (Heerliste beim Aufstellen, Armeelager, Bau-Option)
   - xpZeile(u): Erfahrung in der Einheitenkarte
   - xpBalken(u): Balken mit Zahl „Erfahrung bis zum nächsten Stern“ – am unteren Rand des Aufstell-Chips
     (Florens, 10.12., 14:06: „erfahrung muss im aufstellungsbildschirm sichtbar sein.“)
   - bewOpt(p): gesperrte Kombination in der Bauliste → { cls, note }
   - bewPopup(): Erklär-Fenster
   42-panels.js, 42-deploy.js und 42-armeelager.js rufen sie nur auf. */
const bewSVG = () => '<svg class="bwi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l7-6 7 6M5 19l7-6 7 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  /* Abzeichen: Sterne, solange es welche hat; sonst „EP x/BEW.ab[2]“ bis zum ersten Stern */
  bewMark = u =>
    !u || isK(u)
      ? ''
      : (u.s || 1) >= 2
        ? `<i class="bwm xpst" title="${sternN(u.s)} Stern${sternN(u.s) > 1 ? 'e' : ''} aus Erfahrung (${u.xp || 0} EP)">${sternTxt(u.s)}</i>`
        : `<i class="bwm xpneu" title="Erfahrung ${u.xp || 0} – erster Stern: ${BEW.ab[2]} EP">EP ${u.xp || 0}/${BEW.ab[2]}</i>`,
  xpBalken = u => {
    if (!u || isK(u)) return '';
    const s = u.s || 1,
      nx = xpNext(u),
      von = BEW.ab[s] || 0,
      xp = u.xp || 0,
      p = nx == null ? 1 : Math.max(0, Math.min(1, (xp - von) / (nx - von)));
    return `<i class="xpb${nx == null ? ' voll' : ''}" title="Erfahrung ${xp}${nx != null ? ` – nächster Stern: ${nx} EP` : ' – höchste Stufe'}"><u style="width:${Math.round(p * 100)}%"></u><b>EP ${xp}${nx != null ? '/' + nx : ''}</b></i>`;
  },
  xpZeile = u => {
    if (!u || isK(u)) return '';
    const nx = xpNext(u);
    return `<p class="xpl"><b>Erfahrung ${u.xp || 0}</b>${sternN(u.s) ? ' · ' + sternTxt(u.s) : ' · noch ohne Stern'}${nx != null ? ` · nächster Stern: ${nx} EP` : ' · höchste Stufe'} <small>(je Schlacht +${BEW.teil}, wer sie übersteht +${BEW.ueber})</small></p>`;
  },
  /* Bau-Option „Kombinieren“: gesperrt, solange ein Regiment keinen Stern hat → { cls, note } */
  bewOpt = p => {
    if (!BEW.on || p.k !== 'c' || bewPair(p.a, p.c)) return { cls: '', note: '' };
    const neu = [p.a, p.c].filter(u => !bewOk(u)).map(u => U[u.t].n);
    return { cls: ' bwlock', note: `<em class="bwl">Erst mit Stern (★) – noch ohne: ${[...new Set(neu)].join(', ')}</em>` };
  };
/* Erklär-Fenster: einmal je Gerät von selbst, wenn zum ersten Mal eine gesperrte Kombination in der Bauliste steht
   (nicht im Tutorial), und jedes Mal, wenn der Spieler eine gesperrte Kombination antippt */
function bewPopup() {
  if (typeof document === 'undefined' || !document.body || document.getElementById('bewM')) return;
  const d = document.createElement('div');
  d.id = 'bewM';
  d.className = 'rep on';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', 'Erfahrung und Sterne');
  d.innerHTML = `<div class="smin bwin"><h2><span class="bwm big">★</span> Erfahrung</h2><p>Regimenter sammeln <b>Erfahrung</b>: je Schlacht, in der sie aufgestellt sind, +${BEW.teil}, und +${BEW.ueber}, wenn sie nicht aufgerieben werden.</p><p>Erfahrung bringt Sterne: <b>★ = ${BEW.ab[2]} EP</b> (etwa nach der 1. Schlacht), <b>★★ = ${BEW.ab[3]} EP</b> (4.), <b>★★★ = ${BEW.ab[4]} EP</b> (8.). Jeder Stern macht das Regiment stärker.</p><p>Zur nächsten Stufe <b>kombinieren</b> kannst du nur Regimenter mit Stern. Das neue Regiment beginnt wieder ohne Stern und ohne Erfahrung.</p><button class="btn pri rok" data-bw="ok">Verstanden</button></div>`;
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-bw]')) d.remove();
  });
  document.body.appendChild(d);
  try {
    localStorage.setItem(BEW.key, '1');
  } catch (e) {}
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined')
  hookOn('render', () => {
    if (!BEW.on || !S || S.phase !== 'build' || S.step !== 'build' || (typeof TUT !== 'undefined' && TUT.on)) return;
    let seen = true;
    try {
      seen = !!localStorage.getItem(BEW.key);
    } catch (e) {}
    if (seen) return;
    const us = S.units.filter(u => !isK(u));
    if (us.some((a, i) => us.slice(i + 1).some(b => comboOf(a, b) && !bewPair(a, b)))) bewPopup();
  });
