/* Autobattler · 20 neue besondere Orte – echte Entdeckungen (Florens, 2.12., 19:45–19:50: „Metagame: die besonderen
   Karten kommen zu oft, dafür könnte es dann noch mehr geben. Es sollen wirklich Entdeckungen sein.“ Entschieden: 8 %,
   20 neue Orte).
   - Ein Feld der Kartenwahl ist nur noch zu HEROQ.spec = 8 % besonders (vorher 35 %). Ereignisse können einen Ort in die
     nächste Kartenwahl holen (S.evRoute.site, 33-ev-wirkung.js).
   - 25 Orte in allen Landschaften. Jeder neue Ort ist einmalig je Feldzug: Wer ihn gewinnt (du oder ein KI-Heer), hat
     ihn – er taucht nicht wieder auf. Jeder hat eine eigene Karte (20-sites2.js), Stimmung (41-site-mood2.js), ein
     eigenes Bild in der Mitte und eine eigene Belohnung: ein Artefakt mit Fähigkeit, ein vergessenes Regiment, edle
     Steine, Teile der Schatzkarte oder gehärtete Ausrüstung.
   - Neuer Ort: Eintrag in SITE2 (n Name, w was der Sieger bekommt, ar Artefakt ODER win(who) eigene Belohnung,
     draw(g, X, Y, u, D) Bild in der Mitte), Karte in 20-sites2.js, Stimmung in 41-site-mood2.js. */

HEROQ.spec = 0.08;
const SITE2 = ortTeil('ort', true);
/* einfachste starke Einheit eines Volks: die wertvollste gewöhnliche (nicht selten, kein General) */
const site2Best = f =>
  Object.keys(U)
    .filter(t => U[t].fac === f && U[t].hp && !U[t].rare && !U[t].king && !U[t].cre && !U[t].free)
    .sort((a, b) => (U[b].val || 0) - (U[a].val || 0))[0] || '',
  unitIcon = t => (typeof tokSVG === 'function' ? `<span class="ti">${tokSVG(t, 0, 1)}</span>` : ''),
  roleName = t => (RL[roleKey(t)] ? RL[roleKey(t)].n : 'Regiment');

/* anmelden: Orte in HSITE (dort liest 33-heroes Name und Teaser), Artefakte wie die der ersten Orte */
for (const k in SITE2) {
  const T = SITE2[k];
  HSITE[k] = { n: T.n, w: T.w, ar: T.ar, s2: 1 };
  if (T.ar) {
    const [id, n, st, tr, ic, c, sl] = T.ar;
    RELI[id] = { n, ic, c, sl: sl || 'a', leg: 1, tr: tr || {}, d: '' };
    RS[id] = st;
  }
}
/* einmalig je Feldzug: gewonnene Orte (auch von KI-Heeren) kommen nicht wieder; die Artefakt-Orte prüft 33-heroes
   schon selbst (heroFound) */
{
  heroSpecKinds = huelle('heroSpecKinds', heroSpecKinds, function (weiter) {
    return weiter().filter(k => !(SITE2[k] && SITE2[k].win && heroFound().includes('site:' + k)));
  });
}
/* Belohnung: eigene (win) oder wie gehabt (Artefakt) */
{
  heroSiteWin = huelle('heroSiteWin', heroSiteWin, function (weiter, k, who) {
    const T = SITE2[k];
    if (!T || !T.win) return weiter(k, who);
    if (!heroFound().includes('site:' + k)) heroFound().push('site:' + k);
    const r = T.win(who);
    if (r && r.gen) return Object.assign(r, { src: 'site', site: k });
    /* KI-Heer gewonnen: nur die Meldung „hat den Fund gewonnen“; leer (nichts mehr zu holen): kurzes Fenster */
    return who === 'me' ? { gen: 1, src: 'site', site: k, kick: 'Ein leerer Ort', h: T.n, t3: 'Jemand war schneller.', note: 'Hier ist nichts mehr zu holen.' } : { src: 'site', site: k };
  });
}
/* Glückwunsch-Fenster für die eigenen Belohnungen */
{
  heroModal = huelle('heroModal', heroModal, function (weiter) {
    const N = S.heroNew;
    if (!N || !N.gen) return weiter();
    const it = (N.items || []).map(x => itemSVG(x)).join(''),
      ic = N.ic && N.ic.length < 3 ? `<span class="s2ic">${N.ic}</span>` : N.ic || '';
    return `<div class="smin rwin hwin"><div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ ${N.kick} ✦</p><h2>${N.h}</h2><div class="rtok">${ic}${it}</div><h3>${N.t3}</h3><p class="note">${N.note}</p><button class="btn pri rok" data-a="heroOk">Ins Lager!</button></div>`;
  });
}
/* Bild in der Mitte des Feldes */
const site2D = (g, u) => {
  const D = {
    sh: (x, y, rx, ry) => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath();
      g.ellipse(x + 0.6 * u, y + 0.7 * u, rx, ry, 0, 0, 7);
      g.fill();
    },
    ell: (x, y, rx, ry, r = 0) => (g.beginPath(), g.ellipse(x, y, rx, ry, r, 0, 7)),
    circ: (x, y, r) => (g.beginPath(), g.arc(x, y, r, 0, 7)),
    rect: (x, y, w, h) => (g.beginPath(), g.rect(x, y, w, h)),
    /* Punkte in Schritten relativ: [x, y] mit x, y als (X + dx) – P = Bildpunkte je Schritt */
    poly: (pts, P, X, Y) => {
      g.beginPath();
      pts.forEach(([x, y], i) => {
        const px = X + (x - X) * P,
          py = Y + (y - Y) * P;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      });
      g.closePath();
    },
    fill: (c, st, w) => {
      g.fillStyle = c;
      g.fill();
      if (st) {
        g.strokeStyle = st;
        g.lineWidth = (w || 0.3) * u;
        g.stroke();
      }
    }
  };
  return D;
};
{
  heroSiteThing = huelle('heroSiteThing', heroSiteThing, function (weiter, g, s, X, Y, u) {
    const T = SITE2[s.k];
    if (!T) return weiter(g, s, X, Y, u);
    g.save();
    try {
      T.draw(g, X, Y, u, site2D(g, u));
    } finally {
      g.restore();
    }
  });
}
/* Kartenwahl: Ereignis „ein besonderer Ort ist dabei“ (S.evRoute.site) erzwingt einen Ort; danach sind die Wünsche
   der Ereignisse für die Kartenwahl verbraucht */
{
  next = huelle('next', next, function (weiter) {
    const W = S && S.evRoute,
      q = HEROQ.spec;
    if (W && W.site) HEROQ.spec = 1;
    try {
      weiter();
    } finally {
      HEROQ.spec = q;
    }
    if (S && S.phase === 'route') S.evRoute = null;
  });
}
/* Orte auf gefrorenen Seen: dort ist immer Frost (die Mitte ist Eis und begehbar) */
const SITE2FROST = ['eisheer', 'eisthron'];
hookOn('round', () => {
  if (!S || S.mp || !S.map || !MAPS[S.map.i]) return;
  if (SITE2FROST.includes(MAPS[S.map.i].site) && S.wx !== 'frost') EW.wx.go('frost');
});
