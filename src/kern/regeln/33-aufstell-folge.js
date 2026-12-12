/* Autobattler · Abwechselnde Aufstellung im Ablauf (Regel 32-aufklaerung.js, KI-Antwort 32-ai-antwort.js,
   Doc claude/aufstell-reihe.md). Lädt nach 33-campaign.js.
   Einzelspiel: Stellt der Spieler zuerst auf, antwortet die KI bei „Schlacht“ auf seine Aufstellung, bevor gerechnet
   wird (einmal je Runde). Stand die KI zuerst, bleibt ihre Aufstellung, wie der Spieler sie gesehen hat.
   Mehrspieler: gegen KI-Heere antwortet der Server (35-mp-aufstellung.js), Mensch gegen Mensch 46-mp-aufstellung.js. */
{
  fight = huelle('fight', fight, function (weiter, ...a) {
    S.arAnt = null;
    if (AUFK.on && !S.mp && S.phase === 'build' && S.opp && S.opp.army && onboard().length && S.arAntR !== S.round) {
      const L = aufkLage();
      if (L && L.ichZuerst) {
        S.arAntR = S.round;
        aiAntwort(S.opp, onboard(), S.map);
        S.arAnt = S.opp.antwort || [];
      }
    }
    return weiter(...a);
  });
}
/* Zeile im Ergebnis: was die KI umgestellt hat */
function arErgebnis() {
  if (!S.arAnt || S.arAntR !== S.round) return '';
  return S.arAnt.length
    ? ` Der Feind hatte deine Aufstellung gesehen: ${S.arAnt.join(', ')}.`
    : ' Der Feind hatte deine Aufstellung gesehen, blieb aber stehen.';
}
