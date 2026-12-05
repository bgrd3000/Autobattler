/* Autobattler · Die KI kontert deinen Stil (Florens, 2.12., 23:02 – Vorschlag 5). Doc: claude/reaktionen.md
   Ab Schlacht KONQ.from schauen die KI-Heere auf dein Heer: Ist eine Rollengruppe (33-ev-spiegel.js: Fußvolk,
   Fernkampf, Reiterei, Besonderes) mindestens KONQ.share deines Heeres, gilt sie als dein Stil (S.kon).
   1. Bauen: Alle KI-Heere verschieben ihre Mischung (AIMIX in 32-ai.js über roleNeed) zur Antwort (KONM):
      gegen Reiterei mehr Linie (Speere), gegen Fernkampf mehr Reiterei und Flieger, gegen Fußvolk mehr Fernkampf
      und Besonderes, gegen Ungeheuer und Magier mehr Fernkampf.
   2. Schlacht: Der nächste Gegner bereitet sich mit KONQ.p vor (KONP): Palisaden gegen Reiterei, Nebel gegen
      Schützen, ein Hügel gegen Fußvolk, Sumpf vor deiner Front gegen Ungeheuer. Die Rundenmeldung nennt es.
   3. Rede: Der General sagt, was er gehört hat (33-foe-echo.js liest S.kon).
   Abwechslung im eigenen Heer lohnt sich also. Abschalten: KONQ.on = 0 (Messungen). */

const KONQ = { on: 1, from: 4, share: 0.4, shift: 0.15, p: 0.5 };
/* Antwort der KI auf deinen Stil: Verschiebung der Mischung (Gruppen in 32-ai.js: linie, fern, reiter, spezial) */
const KONM = {
  reiter: { linie: 1, fern: 0, reiter: -0.5, spezial: -0.5 },
  fern: { reiter: 1, linie: -0.5, fern: -0.5, spezial: 0 },
  fuss: { fern: 0.7, spezial: 0.3, linie: -0.5, reiter: -0.5 },
  spezial: { fern: 0.7, linie: 0.3, reiter: -0.5, spezial: -0.5 }
};
/* Vorbereitung des nächsten Gegners auf dem Feld */
const KONP = {
  reiter: { d: 'Palisaden vor seiner Front – gegen deine Reiterei', go: () => EW.terr.go('fort', 'foe') },
  fern: { d: 'Nebel – gegen deine Schützen', go: () => EW.wx.go('nebel') },
  fuss: { d: 'ein Hügel vor seiner Front – gegen dein Fußvolk', go: () => EW.terr.go('hill', 'foe') },
  spezial: { d: 'Sumpf vor deiner Front – gegen deine Ungeheuer', go: () => EW.terr.go('swamp', 'me') }
};
/* Stil des Spielers: Gruppe mit dem größten Anteil, wenn ≥ KONQ.share */
function konStyle() {
  if (!KONQ.on || !S || S.mp || !S.fac || (S.round || 0) < KONQ.from) return '';
  const P = spProf(),
    g = ['reiter', 'fern', 'fuss', 'spezial'].sort((a, b) => P.share(b) - P.share(a))[0];
  return P.share(g) >= KONQ.share ? g : '';
}
/* 1. Bauen: roleNeed umhüllen – fehlt eine Gruppe, die deinen Stil kontert, ist der Bedarf größer */
{
  roleNeed = huelle('roleNeed', roleNeed, function (weiter, fac, us, c) {
    const need = weiter(fac, us, c),
      M = S && S.kon && KONM[S.kon];
    if (M) for (const g in M) if (g in need) need[g] += M[g] * KONQ.shift;
    return need;
  });
}
/* 2. Runde: Stil bestimmen; der nächste Gegner bereitet sich vor */
hookOn('round', () => {
  if (!S || S.mp || !S.fac) return;
  const k0 = S.kon;
  S.kon = konStyle();
  S.konP = '';
  if (!S.kon || !S.opp || !S.opp.fac || Math.random() >= KONQ.p) return;
  KONP[S.kon].go();
  S.konP = KONP[S.kon].d;
  S.msg = (S.msg || '') + ` <b>Der Feind hat von deinem Heer gehört:</b> ${S.konP}.`;
  if (S.kon !== k0 && typeof chronAdd === 'function') chronAdd('konter', `Die Feinde stellten sich auf ${SPGA[S.kon]} ein.`);
});
hookOn('newRun', () => {
  S.kon = '';
  S.konP = '';
});
const konRules = () =>
  `<b>Die Feinde lernen:</b> Ab Schlacht ${KONQ.from} achten die KI-Heere auf dein Heer. Besteht es zu ${Math.round(KONQ.share * 100)} % oder mehr aus einer Gruppe, bauen sie dagegen – gegen Reiterei mehr Speere und Linie, gegen Schützen mehr Reiter und Flieger, gegen Fußvolk mehr Fernkampf und Besonderes, gegen Ungeheuer mehr Schützen. Der nächste Gegner bereitet sich manchmal auch auf dem Feld vor (Palisaden gegen Reiterei, Nebel gegen Schützen, ein Hügel gegen Fußvolk, Sumpf gegen Ungeheuer) – die Rundenmeldung und seine Rede sagen es. Abwechslung im Heer lohnt sich.`;
