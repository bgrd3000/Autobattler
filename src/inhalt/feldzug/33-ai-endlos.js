/* Autobattler · KI im Endlos-Feldzug (Florens, 2.12.: „Das Spiel wird irgendwann gegen die KI zu einfach“).
   Zwei Hebel, beide hier gebündelt; 32-ai.js ruft sie nur auf:
   1. Klüger bauen (aiSmart): Die KI verschmilzt und kombiniert planvoll statt per Zufallschance und
      wirft keine Regimenter mehr weg, die über Feld + 3 hinausgehen (sie bleiben in der Reserve).
   2. Druck (aiPress): Ab Schlacht AIX.from wächst ein sichtbarer Bonus auf LP, Angriff und Mut aller KI-Heere.
   Lädt nach 33-events.js (EVB). Messung und Abstimmung: tools/endlos.js, Doc claude/ki-endlos.md. */
const AIX = {
  smart: 1 /* 0 = altes Verhalten (für die Messung) */,
  keep: 6 /* klüger: Reserve bis Feld + keep */,
  /* Rogue-like-Kurve (11.12.: ab 3, +8 % LP, +1 Angriff alle 3, +1 Mut ab der 4.) mit der Kompanie zurückgenommen
     (Florens, 11.12., 23:49: „Ich möchte die roguelike teile rausnehmen“; Kompanie unter "hold" in module.json) */
  from: 8 /* Druck ab dieser Schlacht */,
  hp: 4 /* % LP je Schlacht ab „from“ */,
  atk: 1 /* so viel Angriff mehr … */,
  atkEvery: 4 /* … alle so viele Schlachten ab „from“ (0 = aus) */,
  ldAb: 5 /* +1 Mut ab der so vielten Druck-Schlacht */,
  cap: 400 /* höchstens so viel % LP */
};
/* baut diese KI klüger? (ai.smart überschreibt die Vorgabe, z. B. in der Messung) */
const aiSmart = ai => (ai && ai.smart !== undefined ? !!ai.smart : !!AIX.smart);
/* Chance, ein passendes Paar zu kombinieren: klug immer, sonst wie bisher nach Runde */
const aiComboP = (ai, base) => (aiSmart(ai) ? 1 : base);
/* wie viele Regimenter die KI behält (Feld c plus Reserve) */
const aiKeep = (ai, c) => c + (aiSmart(ai) ? AIX.keep : 3);
/* Druck in Schlacht r: { hpP, atk, ld } – 0 vor Schlacht AIX.from */
function aiPress(r) {
  const k = Math.max(0, (r | 0) - AIX.from + 1);
  if (!k) return null;
  return {
    k,
    hpP: Math.min(AIX.cap, AIX.hp * k),
    atk: AIX.atkEvery ? Math.floor(k / AIX.atkEvery) * AIX.atk : 0,
    ld: k >= AIX.ldAb ? 1 : 0
  };
}
/* Stufe des Drucks für die Anzeige (z. B. „Die Feinde werden stärker: +24 % LP“) */
/* kurz für die Kopfzeile: „ · Feinde +24 %“ */
const pressTag = () => {
  const P = aiPressNow();
  return P && P.hpP ? ` · Feinde +${P.hpP} %` : '';
};
const pressTxt = P => (P ? `+${P.hpP} % LP${P.atk ? `, +${P.atk} Angriff` : ''}${P.ld ? ', +1 Mut' : ''}` : '');
/* aiBuild markiert das aufgestellte Heer (aiBuild läuft nur nach einem Draft, bekommt r = rEq(Runde));
   der Bonus richtet sich in der Schlacht nach der aktuellen Schlacht S.round und wirkt über EVB (33-events.js) */
function aiPressMark(ai) {
  for (const u of ai.army || []) if (!isK(u)) u.kip = 1;
}
const aiPressNow = () => (endless() ? aiPress(S.round) : null);
EVB.push((u, b) => {
  if (!u.kip) return;
  const P = aiPressNow();
  if (P && (P.hpP || P.atk || P.ld)) evBuf(b, { hpP: P.hpP, atk: P.atk, ld: P.ld });
});
