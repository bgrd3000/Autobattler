/* Autobattler · Gegner scheiden aus, Endschlacht (Florens, 9.12.: „Ende der Kampagne, Gegner rausschmeißen" –
   Multiple-Choice: „KI-Heere haben auch Leben" und „Letztes Heer = Endkampf", dazu: „aber KI verliert nur Leben
   gegen den Spieler").
   · Jedes KI-Heer hat so viele Leben wie du (lives(), 30-state.js). Es verliert eines nur, wenn es gegen DICH
     verliert – Schlachten der KI-Heere untereinander kosten nichts.
   · Bei 0 Leben scheidet es aus (ai.aus = Runde): kein Gegner mehr, keine Schlachten untereinander (aiFor, duelPairs).
   · Bleibt nur ein Heer übrig, ist jede Schlacht gegen es die Endschlacht: Sieg = Feldzug gewonnen (egal wie viele
     Leben es noch hat), Niederlage kostet dich wie immer ein Leben.
   · Mehrspieler: unverändert (S.mp). */

const AUSQ = { on: 1 };
const aiLeben = a => (a.lp == null ? lives() : a.lp);
const endSchlacht = () => !!(AUSQ.on && S && !S.mp && S.ai && S.ai.length > 1 && aiAktiv().length === 1 && S.opp === aiAktiv()[0]);

hookOn('battle', r => {
  if (!AUSQ.on || !S || S.mp || !r || !S.opp || !S.ai.includes(S.opp) || S.opp.aus) return;
  if (r.out !== 'win') return;
  const a = S.opp;
  if (endSchlacht()) a.lp = 0;
  else a.lp = aiLeben(a) - 1;
  if (a.lp <= 0) {
    a.lp = 0;
    a.aus = S.round;
    S.ausNeu = a.n;
  }
});
/* nach „Weiter": ausgeschiedenes Heer melden; ist keins mehr übrig, ist der Feldzug gewonnen */
next = huelle('next', next, function (weiter, ...x) {
  const r = weiter(...x);
  if (!AUSQ.on || !S || S.mp) return r;
  const aus = S.ausNeu;
  S.ausNeu = null;
  if (S.phase !== 'over' && S.ai.length > 1 && !aiAktiv().length) {
    S.phase = 'over';
    S.won = true;
    S.ausSieg = S.round;
    S.msg = `<b>Feldzug gewonnen!</b> ${esc(aus || 'Das letzte Heer')} ist in der Endschlacht gefallen – kein Heer steht dir mehr entgegen. ${S.round} Schlachten.`;
    LB.sent = false;
    LB.list = null;
    lbLoad();
    return r;
  }
  if (aus && S.phase === 'route') {
    const rest = aiAktiv();
    S.msg =
      `<b>${esc(aus)} ist aus dem Feldzug ausgeschieden.</b> ` +
      (rest.length === 1 ? `Nur noch ${esc(rest[0].n)} steht dir entgegen – die nächste Schlacht ist die Endschlacht. ` : `Noch ${rest.length} Heere im Feldzug. `) +
      S.msg;
  } else if (S.phase === 'route' && aiAktiv().length === 1 && S.ai.length > 1)
    S.msg = `Endschlacht ${esc(prName('gegen', aiAktiv()[0].n))}: Ein Sieg entscheidet den Feldzug. ` + S.msg;
  return r;
});
/* Rangliste: Leben der KI-Heere, ausgeschiedene markiert */
rankHTML = huelle('rankHTML', rankHTML, function (weiter, ...x) {
  const h = weiter(...x);
  if (!AUSQ.on || !S || S.mp || !S.ai || S.ai.length < 2) return h;
  const z = S.ai
    .map(a => (a.aus ? `<s>${esc(a.n)}</s> <small>ausgeschieden (Schlacht ${a.aus})</small>` : `${esc(a.n)} <small>${'♥'.repeat(Math.max(0, aiLeben(a)))}</small>`))
    .join(' · ');
  return h + `<p class="note">Feindliche Heere – Leben verlieren sie nur gegen dich: ${z}</p>`;
});
/* Kopfzeile: Endschlacht ankündigen */
hookOn('render', () => {
  if (!endSchlacht() || S.phase !== 'build' || typeof document === 'undefined' || !$('status')) return;
  if (!/Endschlacht/.test($('status').innerHTML))
    $('status').innerHTML = `<p class="note"><b>Endschlacht</b> ${esc(prName('gegen', S.opp.n))} – ein Sieg gewinnt den Feldzug.</p>` + $('status').innerHTML;
});
