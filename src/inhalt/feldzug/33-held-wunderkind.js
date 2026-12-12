/* Autobattler · Octave, das Wunderkind (Florens 12.12., 12:41: „ein neuer Wanderer, Octave, das Wunderkind“).
   Daten (HELDW.wOT, Artefakt, Porträt-Züge, fester Name) stehen in 33-helden-wanderer.js, die Klasse in
   33-klassen-helden.js. Hier seine zwei Eigenheiten:
   1. Abschauen (Fähigkeit tr.mimic, wirkt über UB): Wirkt in der Schlacht jemand einen Zauber (Ereignis „zaub“, gleich
      welche Seite), merkt sich das Wunderkind ihn. In seinem nächsten Zug (alle 2 s, turnFx) wirkt es denselben Zauber
      auf den nächsten Feind in Reichweite OCT.r – Schaden OCT.f des Vorbilds, mindestens OCT.min; Flächenzauber treffen
      im Umkreis OCT.fl. Danach Pause OCT.cd s. Gesehen wird nur, was höchstens OCT.alt s her ist. Heil-, Eil- und
      Ruf-Zauber (ohne Schaden) schaut es nicht ab.
   2. Lernt schnell: Erfahrung zählt für Octave WUNDER[c]-fach (Hülle um mkGain, 33-merkmale.js) – er steigt doppelt
      so schnell im Rang auf.
   Laden: nach 33-merkmale.js (mkGain) und nach den Schlacht-Modulen (turnFx, act). */

const OCT = { r: 30, cd: 6, f: 0.8, min: 4, fl: 5, alt: 8 },
  /* Zauber ohne Schaden – nicht abschauen */
  OCT_NIE = ['mgRuf', 'mgHeil', 'mgEile', 'mgBlut'],
  /* Erfahrung je Held: Faktor */
  WUNDER = { wOT: 2 };

TRC.mimic = () => 'Wunderkind: wirkt jeden Zauber nach, den er in der Schlacht sieht';

/* Zauber dieses Bildes merken (CTX.octZ = letzter gesehener Zauber mit Schaden). Nur, wenn ein Wunderkind mitkämpft. */
const octMerk = (ev, ab) => {
  for (let i = ab; i < ev.length; i++) {
    const e = ev[i];
    if (e.k === 'zaub' && !e.octave && e.v > 0 && !OCT_NIE.includes(e.z)) CTX.octZ = { z: e.z, nm: e.nm, v: e.v, fl: (e.area || []).length > 1, t: CTX.t };
  }
};
const octDa = us => {
  if (CTX.octDa === undefined) CTX.octDa = us.some(o => o.hp > 0 && UB(o).mimic);
  return CTX.octDa;
};
/* Hülle für turnFx und act: Zauber, die dabei entstehen, merken */
const octSieht = function (weiter, u, us, ev) {
  if (!CTX || !octDa(us)) return weiter(u, us, ev);
  const n = ev.length,
    r = weiter(u, us, ev);
  if (ev.length > n) octMerk(ev, n);
  return r;
};
{
  turnFx = huelle('turnFx', turnFx, octSieht);
  act = huelle('act', act, octSieht);
  turnFx = huelle('turnFx', turnFx, function (weiter, u, us, ev) {
    weiter(u, us, ev);
    if (u.hp <= 0 || !CTX || !UB(u).mimic || (u.octT || 0) > CTX.t) return;
    const Z = CTX.octZ;
    if (!Z || CTX.t - Z.t > OCT.alt || Z.t <= (u.octS || -1)) return;
    const tg = us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, u) <= OCT.r).sort((a, b) => dist(a, u) - dist(b, u))[0];
    if (!tg) return;
    const v = Math.max(OCT.min, Math.round(Z.v * OCT.f)),
      hl = Z.fl ? us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, tg) <= OCT.fl) : [tg];
    u.octT = CTX.t + OCT.cd;
    u.octS = Z.t;
    hl.forEach(o => hurt(o, v, us, u));
    ev.push({ k: 'zaub', octave: 1, a: [tg.x, tg.y], b: [tg.x, tg.y], id: u.id, tid: tg.id, side: u.side, n: u.t, nm: `${Z.nm} (abgeschaut)`, z: Z.z, v, area: hl.map(o => [o.x, o.y, v]) });
  });
  /* schnelles Lernen: mehr Erfahrung für das Wunderkind */
  mkGain = huelle('mkGain', mkGain, function (weiter, ch, n, ai) {
    return weiter(ch, n * (ch && WUNDER[ch.c] ? WUNDER[ch.c] : 1), ai);
  });
}
