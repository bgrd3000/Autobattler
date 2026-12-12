/* Autobattler · Neutrale Heere im Bild (Florens, 3.12.2026, 19:05: „grafiken für die neutralen“).
   · Anführer: jedes neutrale Heer hat einen Anführer (Name aus nem, 19-neutral.js) mit Pixel-Porträt; er führt das
     stärkste Regiment (u.lead – auf dem Feld als Anführerfigur, 48-gfx-neutral.js).
   · Wappen je Heer (Plakettenform, Farben und Zeichen aus 19-neutral-bild.js).
   · Wappen und Porträt im Schild der Kartenwahl, in den Begegnungs-Ereignissen und in der Meldung zur Runde.
   Muss nach 33-neutral.js und 40-chrpix.js laden. */

/* neue Bausteine der Porträts (40-chrpix-art.js): Topfhelm, Moosschopf der Trolle, Knüppel */
Object.assign(CPX_ART, {
  helmGreat: { sym: 1, y: 3, L: [
    '.......ooooooooo',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '.....oMMMMMMMMMA',
    '.....oMMMMMMMMMA',
    '.....oMMMMMMMMMA',
    '.....oMooooooooo',
    '.....oMMMMMMMMMA',
    '.....oMMMMMMMoMA',
    '.....oMMMMMMMMMA',
    '.....omMMMMMoMMA',
    '.....ommMMMMMMMA',
    '.....onmmmmmmmmm',
    '......oooooooooo'
  ] },
  trollHair: { sym: 1, y: 2, L: [
    '.............ooo',
    '...........ooHHH',
    '..........oHHhHH',
    '..........ohHHhH',
    '...........ohoho'
  ] },
  club: { x: 21, y: 4, L: ['.oooo..', 'oWWWWo.', 'oWWMWWo', 'oWWWWWo', 'oMWWWMo', '.oWWWo.', '..oWWo.', ...Array(20).fill('..oWo..')] }
});

/* Anführer: Schlüssel 'nl:<Heer>:<Nummer>' → Name; Porträt über cpxPaint wie bei Charakteren */
const NLEAD = {};
for (const f in NEUF) (VOLK[f].nem || []).forEach((n, i) => (NLEAD[`nl:${f}:${i}`] = { f, n }));
for (const k in NLEAD) if (NBILD.own[NLEAD[k].n]) CPX_OWN[k] = NBILD.own[NLEAD[k].n];
{
  /* cpxPaint liest CHR[c]: für Anführer kurz einen Eintrag anlegen (Feldherr des Heeres) */
  cpxPaint = huelle('cpxPaint', cpxPaint, function (weiter, c, id) {
    const L = NLEAD[c];
    if (!L || CHR[c]) return weiter(c, id);
    CHR[c] = { n: L.n, fac: L.f, gen: 1, ic: 'ic-GE' };
    try {
      return weiter(c, id);
    } finally {
      delete CHR[c];
    }
  });
}
/* Anführer des Heeres f in dieser Runde: fest je Runde, damit Ereignis und Schlacht denselben zeigen */
const neuLeadK = f => {
  const n = (VOLK[f].nem || []).length || 1;
  return `nl:${f}:${(typeof S !== 'undefined' && S ? S.round || 0 : 0) % n}`;
};
const neuLeadN = k => (NLEAD[k] ? NLEAD[k].n : '');
/* Feld im Porträt-Sammelbild (40-portraet.js): 'nl:nb:0' → Bild midjourney/bilder/nb0.png */
const neuBildK = k => k.slice(3).replace(':', '');
/* Porträt: fertiges Bild aus dem Sammelbild, sonst Generator als <img> (ohne DOM leer) */
const neuPor = (k, cls = 'neupor') => {
  const b = typeof porPic === 'function' ? porPic(neuBildK(k), 0, 0, 40) : '';
  if (b) return b.replace('<svg ', `<svg class="${cls}" `);
  const u = typeof cpxURL === 'function' ? cpxURL(k) : null;
  return u ? `<img class="${cls}" src="${u}" alt="">` : '';
};
/* Wappen des Heeres f als SVG (Plakettenform, Feld, Zeichen) */
function neuWap(f, px = 40) {
  const W = NBILD.wap[f] || { f: '#333', s: '#ddd', r: '#888' },
    shp = FSH[f] || 'M24 3L44 24 24 45 4 24Z';
  return (
    `<svg class="neuwap" viewBox="0 0 48 48" width="${px}" height="${px}"><path d="${shp}" fill="${W.f}" stroke="${W.r}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<g transform="translate(12 12)" style="color:${W.s}">${NBILD.campSym[f] || ''}</g></svg>`
  );
}
/* Bild-Kopf einer Begegnung: Wappen, Porträt, Name des Anführers */
const neuHead = (f, k, txt) =>
  `<span class="neuhead">${neuWap(f, 34)}${neuPor(k)}<span class="neutx"><b>${neuLeadN(k)}</b>${txt ? ` · ${txt}` : ''}</span></span>`;

/* Anführer beim Aufstellen eines neutralen Heeres festlegen: führt das stärkste Regiment */
{
  neuArmy = huelle('neuArmy', neuArmy, function (weiter, f, ref) {
    const A = weiter(f, ref),
      best = A.units.slice().sort((a, b) => b.s - a.s || (U[b.t].val || 0) - (U[a.t].val || 0))[0];
    if (best) best.lead = 1;
    A.lk = neuLeadK(f);
    A.lead = neuLeadN(A.lk);
    return A;
  });
}
/* Meldung zur Runde mit Anführer (33-neutral.js schreibt sie im Haken 'round'; danach ergänzen) */
hookOn('round', () => {
  if (!S || !S.opp || !S.opp.neu || !S.opp.lead || S.neuLeadR === S.round) return;
  S.neuLeadR = S.round;
  const t = ` Angeführt <b>${prName('von', S.opp.lead)}</b>.`;
  if ((S.msg || '').includes(S.opp.n)) S.msg += t;
});
/* Kartenwahl: Wappen und Porträt vor dem Schild des neutralen Feldes */
{
  const i0 = ROUTETAGS.findIndex(fn => /halten dieses Feld/.test(String(fn)));
  if (i0 >= 0) {
    const tag0 = ROUTETAGS[i0];
    ROUTETAGS[i0] = i => {
      const h = tag0(i);
      if (!h || !S.rneu) return h;
      const f = S.rneu.f,
        k = `nl:${f}:${((S.round || 0) + 1) % ((VOLK[f].nem || []).length || 1)}`;
      return `<span class="neurt">${neuHead(f, k, NEUF[f].n)}${h}</span>`;
    };
  }
}
/* Begegnungen: Kopf mit Wappen und Porträt über dem Ereignistext */
for (const [e, f] of [['neuUeberfall', 'nb'], ['neuZoll', 'nk'], ['neuBestie', 'nm'], ['neuRenegat', 'nr']]) {
  const T = EVT[e];
  if (!T) continue;
  const t0 = T.t;
  T.t = E => neuHead(f, neuLeadK(f), NEUF[f].n) + t0(E);
}
