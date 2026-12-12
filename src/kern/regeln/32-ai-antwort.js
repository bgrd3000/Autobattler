/* Autobattler · KI antwortet auf eine Aufstellung, die sie gesehen hat (Florens, 12.12.: abwechselnde Aufstellung –
   wer zuerst aufstellt, dessen Aufstellung sieht der andere; claude/aufstell-reihe.md). Stellt der Spieler zuerst auf,
   stellt die KI nach „Schlacht“ um:
     Speere/Piken      gegenüber feindlicher Reiterei und Ungeheuern
     Reiterei/Tiere    an den Flügel, wo der Feind weich ist (keine Speere, wenig Fußvolk), lieber außen
     Schützen          gegenüber leicht gerüsteten Regimentern, weg von feindlicher Reiterei
     Linie/Ungeheuer   gegenüber der feindlichen Masse, Ungeheuer meiden Speere
   Verfahren: Ausgangspunkt ist die Schlachtreihe (formPos 'linie', 32-ai.js). Zwei Regimenter derselben Gruppe (vorn:
   Nahkampf; hinten: Fernkampf) tauschen ihre Plätze, wenn beide danach besser stehen und beide am neuen Platz passen
   (Gelände, Abstand). Kundschafter im Vorfeld und der General bleiben stehen. Kein DOM (läuft auch auf dem Server).
   Schalter AIANT.on = 0 → keine Antwort. Werte: rad = Umkreis, in dem feindliche Regimenter zählen. */
const AIANT = { on: 1, rad: 26, runden: 4, eps: 0.5, aussen: 6 };

/* Art eines Regiments für die Antwort */
const aiantArt = u => {
  const r = roleOf(u);
  return r === 'pike' ? 'speer' : r === 'cav' ? 'reiter' : r === 'mon' ? 'monster' : r === 'shoot' || r === 'siege' || r === 'skir' ? 'fern' : 'linie';
};
/* Gewicht eines Regiments (Stärke grob): Wert × Sterne */
const aiantG = u => (U[u.t].val || 1) * (u.s || 1);

/* ai: KI-Heer (Seite 1, oben), feind: Regimenter der anderen Seite mit pos (Seite 0, unten; absolute Lage), m: Karte,
   wx: Wetter (Nebel begrenzt die Sicht). Gezählt wird nur, wen die KI über Sichtlinien sieht.
   Gibt die Zahl der Tausche zurück und schreibt ai.antwort = [Text …] (für die Meldung). */
function aiAntwort(ai, feind, m, wx) {
  if (!AIANT.on || !ai || !ai.army) return 0;
  if (isLat(m) && !LATF.on) return withFrame(m, () => aiAntwort(ai, feind, m, wx));
  /* die KI antwortet nur auf das, was ihre aufgestellten Regimenter über Sichtlinien sehen (32-aufklaerung.js) */
  const sieht = aufkSicht(ai.army, feind, m, wx === undefined ? S.wx : wx, 1);
  const R = m ? baked(m) : null,
    F = (feind || []).filter(u => u && u.pos && U[u.t] && !isK(u) && sieht.has(u.uid)),
    A = ai.army.filter(u => u.pos && !isK(u));
  if (!F.length || A.length < 2) return 0;
  /* Feind nach Art, mit Lage und Gewicht */
  const fe = F.map(u => ({ x: u.pos.x, art: aiantArt(u), g: aiantG(u), arm: stats(u).arm }));
  const nah = (x, f) => fe.reduce((a, e) => a + (f(e) ? e.g * Math.max(0, 1 - Math.abs(e.x - x) / AIANT.rad) : 0), 0);
  const leicht = e => e.art !== 'fern' && e.arm <= 2;
  /* Güte eines Platzes x für Regiment u */
  const wert = (u, x) => {
    const a = aiantArt(u),
      aussen = Math.abs(x - GW / 2) / (GW / 2);
    if (a === 'speer') return 2 * nah(x, e => e.art === 'reiter' || e.art === 'monster') + 0.3 * nah(x, e => e.art === 'linie');
    if (a === 'reiter')
      return -2 * nah(x, e => e.art === 'speer') - 0.6 * nah(x, e => e.art === 'linie') + 0.8 * nah(x, e => e.art === 'fern') + AIANT.aussen * aussen;
    if (a === 'fern') return 1.2 * nah(x, leicht) + 0.5 * nah(x, e => e.art === 'linie') - 1.0 * nah(x, e => e.art === 'reiter');
    if (a === 'monster') return 0.8 * nah(x, e => e.art === 'linie' || e.art === 'fern') - 2 * nah(x, e => e.art === 'speer');
    return 0.6 * nah(x, e => e.art === 'linie' || e.art === 'monster') + 0.3 * nah(x, e => e.art === 'reiter');
  };
  const vorn = u => !isScout(u.t),
    gruppe = u => (isRanged(u.t) ? 'h' : 'v'),
    rect = (u, p) => ({ x: p.x, y: p.y, ...uForm(u) }),
    passt = (u, p, ohne) => {
      const f = uForm(u);
      return (
        p.x >= f.w / 2 &&
        p.x <= GW - f.w / 2 &&
        spotRect(R, U[u.t].cls, p.x, p.y, f.w, f.d) &&
        !ai.army.some(o => o !== u && !ohne.includes(o) && o.pos && rectHit(rect(o, o.pos), rect(u, p), 0.4))
      );
    };
  const L = A.filter(vorn);
  let n = 0;
  const log = [];
  for (let runde = 0; runde < AIANT.runden; runde++) {
    let neu = 0;
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i],
          b = L[j];
        if (gruppe(a) !== gruppe(b) || aiantArt(a) === aiantArt(b)) continue;
        const pa = a.pos,
          pb = b.pos,
          vor = wert(a, pa.x) + wert(b, pb.x),
          nach = wert(a, pb.x) + wert(b, pa.x);
        if (nach <= vor + AIANT.eps) continue;
        /* gleiche Tiefe der Reihe: y des Mittelpunkts mitnehmen, aber Vorderkante halten (Seite 1: Front = größeres y) */
        const qa = { x: pb.x, y: +(pb.y + (uForm(b).d - uForm(a).d) / 2).toFixed(1) },
          qb = { x: pa.x, y: +(pa.y + (uForm(a).d - uForm(b).d) / 2).toFixed(1) };
        if (!passt(a, qa, [b]) || !passt(b, qb, [a])) continue;
        const ra = rect(a, qa),
          rb = rect(b, qb);
        if (rectHit(ra, rb, 0.4)) continue;
        a.pos = qa;
        b.pos = qb;
        n++;
        neu++;
        log.push([a, b]);
      }
    if (!neu) break;
  }
  /* Meldung: nur die Arten, die gezielt umgestellt wurden */
  const arten = new Set(log.flat().map(aiantArt)),
    T = { speer: 'Speere gegen deine Reiter', reiter: 'Reiter an deine schwache Flanke', fern: 'Schützen gegen deine leicht Gerüsteten', monster: 'Ungeheuer weg von deinen Speeren', linie: 'Fußvolk gegen deine Mitte' };
  ai.antwort = n ? [...arten].map(k => T[k]).filter(Boolean) : [];
  return n;
}
