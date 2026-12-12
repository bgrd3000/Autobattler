/* Autobattler · Abwechselnde Aufstellung im Mehrspieler: Teil, den der Server mit derselben Engine rechnet (kein DOM).
   Regel kern/regeln/32-aufklaerung.js, Doc claude/aufstell-reihe.md. Lädt nach 35-mpcore.js.
   - Gegen ein KI-Heer: der Browser schickt seinen Aufklärungswert mit dem Heer (side.aufk, 46-mp-aufstellung.js).
     Stellt der Mensch zuerst auf, antwortet das KI-Heer vor der Rechnung auf seine Aufstellung (aiAntwort).
   - Mensch gegen Mensch: mp.js fragt aufkOn/aufkErster0, wer zuerst bereit melden darf. */
MPX.aufkOn = () => !!AUFK.on;
MPX.aufkErster0 = (a, b, r, mi) => aufkErster0(a, b, r, mi);
{
  const vs0 = MPX.vsAI;
  MPX.vsAI = function (A, ai, map, wx, fev) {
    if (AUFK.on && A && ai && ai.army) {
      const a = Math.max(0, Math.min(AUFK.max, Math.round(+A.aufk || 0))),
        b = aufkKI(ai, wx).v;
      if (aufkErster0(a, b, S.round, map ? map.i : 0)) aiAntwort(ai, (A.us || []).filter(u => u && u.pos), map, wx);
    }
    return vs0.call(this, A, ai, map, wx, fev);
  };
}
