/* Autobattler · Lebende Welt – Kern (Florens, 3.12.2026, 12:24: „Es gibt jetzt die Karte. Es gibt neutrale Truppen. Ich
   möchte beides + die Events + die anderen Völker zu einem dynamischen Erlebnis verbinden.“ Doc: claude/lebende-welt.md)
   Die Welt der Feldzugskarte (42-weltkarte.js) bekommt einen Zustand S.welt und nach jeder Schlacht einen TAKT:
   Heere ziehen, Orte werden geplündert oder befreit, Reiche gewinnen oder verlieren Halt.
   Die Teile hängen sich über WELTH ein:
   - 33-welt-orte.js   Orte mit Zustand (geplündert, befreit), Dank befreiter Orte
   - 33-welt-reiche.js Reiche der KI-Völker, Halt und Grenzen, Gegner nach Reich
   - 33-welt-heere.js  wandernde neutrale Heere, Hilferuf
   - 33-welt-wahl.js   Kartenwahl aus der Welt (Takt, Felder mit Heeren, Weltgeschehen)
   - 42-welt-bild.js   Zeichnen im Kartenbild und auf der Karte
   Eingeschaltet über den Schalter „Lebende Welt“ im Startmenü (S.cfg.welt, Florens, 3.12., 17:04); nur Einzelspiel.
   WELTQ.off schaltet alles ab (Tests ohne Welt). */
const WELTQ = {
  off: 0,
  reach: 20 /* so weit (Weltmaß) sieht und erreicht das Heer Orte und Heere */,
  maxH: 3 /* höchstens so viele wandernde Heere */,
  from: 2 /* ab Schlacht: erste Heere */,
  grow: 2 /* alle n Takte ohne Kampf: Stufe +1 */,
  maxSt: 4,
  stX: 0.08 /* Stufe: +8 % Wert je Stufe über 1 */,
  rast: 2 /* Takte, die ein Heer nach dem Plündern lagert */,
  plSpawn: 2 /* Takte nach dem Plündern: dort sammeln sich Banditen */,
  plHeal: 8 /* Takte: geplünderter Ort ist wieder aufgebaut */,
  dank: { dorf: 1, burg: 2 } /* Rohstoffe als Dank befreiter Orte */,
  halt: 3 /* Halt eines Stammreichs */,
  duelX: 0.25 /* Sieg im KI-Duell bei vollem Halt: so oft greift das Volk ins Nachbarreich */,
  claim: 0.35 /* Volk ohne Reich gewinnt ein Duell: so oft nimmt es ein freies Reich */,
  news: 5 /* Zeilen Weltgeschehen in der Kartenwahl */
};
const WELTH = { init: [], takt: [], wahl: [] };
/* weitere Angaben in der Kopfzeile (42-panels.js), z. B. Gold */
const HEADX = [];
const weltOn = () => !WELTQ.off && typeof S !== 'undefined' && !!S && !S.mp && !!S.cfg && !!S.cfg.welt && !!S.fac && !!S.ai && S.ai.length > 0 && S.ai.every(a => a.fac);
/* Zustand holen (beim ersten Mal anlegen); null ohne Welt */
function weltGet() {
  if (!weltOn()) return null;
  if (!S.welt) {
    S.welt = { v: 0, t: 0, reich: {}, ort: {}, heere: [], news: [], hid: 0, fight: null };
    WELTH.init.forEach(f => f(S.welt));
  }
  return S.welt;
}
const weltNews = t => S.welt && S.welt.news.push(t),
  weltPos = () => (S.map ? fzPos(S.map.i) : [35, 50]),
  weltAi = n => (n ? S.ai.find(a => a.n === n) : null) || null,
  weltDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  /* Farbe je KI-Heer (Banner, Schleier der Reiche); dein Heer gold */
  WCOL = ['#b8323a', '#3a64b8', '#7a3aa0', '#2f8a5a', '#c8742a', '#4a8a9a', '#8a8a3a'],
  WCOL_ICH = '#e0b040',
  weltCol = n => {
    const i = S.ai.findIndex(a => a.n === n);
    return i < 0 ? '#888' : WCOL[i % WCOL.length];
  };
/* Takt: einmal je Schlacht, vor der Kartenwahl */
function weltTakt() {
  const W = weltGet();
  if (!W || W.t === S.round) return;
  W.t = S.round;
  WELTH.takt.forEach(f => f(W));
  W.v++;
}
hookOn('newRun', () => {
  S.welt = null;
});
function weltRules(ul) {
  return ul([
    `<b>Lebende Welt</b> (Schalter in den Spieloptionen)<b>:</b> Nach jeder Schlacht macht die Welt einen Schritt. Neutrale Heere ziehen über die Straßen von Ort zu Ort, plündern Dörfer und werden stärker, je länger man sie ziehen lässt. Aus geplünderten Dörfern werden Banditen.`,
    `Jedes KI-Volk herrscht über ein Reich der Karte. Ein Schlachtfeld in seinem Reich heißt: du kämpfst gegen dieses Volk. Jeder Sieg dort kostet es Halt; ist der Halt aufgebraucht, fällt das Reich, seine Orte sind befreit. Niederlagen stärken den Herrn – mit vollem Halt greift er auf das Nachbarreich über. Auch die Kämpfe der KI-Heere untereinander verschieben die Grenzen.`,
    `Befreite Orte danken mit Rohstoffen. Boten bitten um Hilfe, wenn ein Heer auf ihr Dorf zuzieht.`
  ]);
}
