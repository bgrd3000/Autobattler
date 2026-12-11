/* Autobattler · Auftakt vor der Schlacht: die Generäle sprechen (Florens, 10.12., 16:36: „Wäre es sinnvoll einen extra
   Schritt dazwischen zu schalten? Z.B. Die generäle die etwas sagen. Danach geht es richtig los.“; Multiple-Choice
   „Generäle sprechen“). Zugleich Leistung (Runde 3, claude/leistung.md): Beim Klick auf „Kampf starten“ wird die ganze
   Schlacht vorausberechnet – am Handy 0,3–0,9 s Standbild. Jetzt erscheint sofort der Auftakt über dem Feld, gerechnet
   wird im Bild danach, während man liest; die Sprechblasen laufen als CSS-Animation auch während der Rechnung weiter.
     1. Der feindliche General spottet (Stimme seines Volkes, FOEV in 33-foe-rede.js), 2. dein General antwortet (AUFV).
     3. Nach AUFQ.ms (oder Tippen, sobald die Schlacht steht) beginnt die Wiedergabe.
   Der Zufall wird hier nicht benutzt (Satz nach Runde und Karte): Schlachten mit fester Saat bleiben gleich.
   Der Spott als Blase in der laufenden Schlacht (33-foe-rede.js) entfällt dafür. Nur Einzelspiel. */
const AUFQ = { ms: 2400 };
/* Antworten deines Generals; neue Zeile = neuer Eintrag */
const AUFV = [
  'Große Worte. Mal sehen, wer am Abend noch steht.',
  'Wir sind nicht zum Reden gekommen.',
  'Haltet die Linie – und dann vorwärts!',
  'Eure Krähen bleiben heute hungrig.',
  'Formiert euch! Heute schreiben wir Geschichte.',
  'Zu viele Worte für einen, der gleich läuft.'
];
const AUF = { an: false, bereit: false, weg: false, zeit: false, t0: 0, T: null, el: null };
const aufWahl = (L, k) => L[Math.abs(k) % L.length];
/* Wer spricht: Name und Bild beider Generäle, ohne zu würfeln */
function aufTexte() {
  const o = S.opp,
    k = (S.round || 0) * 7 + ((S.map && S.map.i) || 0),
    fc = typeof foeGenCh === 'function' ? foeGenCh(o) : null,
    eig = S.units.find(u => u.ch && CHR[u.ch.c] && CHR[u.ch.c].gen),
    ec = eig ? eig.ch.c : ((S.chr || []).find(ch => CHR[ch.c] && CHR[ch.c].gen) || {}).c || '';
  return {
    fg: o.gn || o.n,
    ft: aufWahl(foeVoice(o.fac).taunt || FOEV._.taunt, k),
    fc: fc && CHR[fc.c] ? fc.c : '',
    eg: ec && CHR[ec] ? CHR[ec].n : genName(S.fac),
    et: aufWahl(AUFV, k + 3),
    ec
  };
}
const aufNoetig = () =>
  !S.mp && S.phase === 'build' && S.opp && S.opp.fac && typeof requestAnimationFrame === 'function' && !document.hidden && onboard().length > 0;
/* Wiedergabe starten, sobald die Schlacht steht und die Zeit um ist (oder getippt wurde).
   „Zeit um“ meldet der Zeitgeber selbst (AUF.zeit) statt performance.now() nachzurechnen: setTimeout rundet die
   Wartezeit ab und kam darum oft knapp 1 ms vor AUFQ.ms – dann startete die Schlacht nie, bis man „Schneller“ oder
   aufs Feld tippte (Florens, 11.12.: „Heere stehen am Anfang teilweise länger still … Wenn ich auf schneller tippe,
   geht es plötzlich los“; im Browser gemessen: 80 von 300 Zeitgebern zu früh) */
function aufEnde() {
  if (!AUF.an || !AUF.bereit || !(AUF.weg || AUF.zeit)) return;
  AUF.an = false;
  AUF.T = null;
  if (S.phase === 'battle' && !S.fi) play();
  render();
}
fight = huelle('fight', fight, function (weiter) {
  if (AUF.an) return; /* zweiter Klick während des Auftakts */
  if (!aufNoetig()) return weiter();
  AUF.an = true;
  AUF.bereit = AUF.weg = AUF.zeit = false;
  AUF.t0 = performance.now();
  AUF.T = aufTexte();
  render();
  /* erst zeichnen lassen (zwei Bilder), dann rechnen */
  requestAnimationFrame(() =>
    setTimeout(() => {
      try {
        weiter();
      } finally {
        clearInterval(timer); /* Wiedergabe wartet auf das Ende des Auftakts */
        S.foeTaunt = null; /* der Spott ist schon gesagt */
        AUF.bereit = true;
        /* Zeitgeber vor dem Zeichnen stellen: scheitert render(), startet die Schlacht trotzdem */
        const rest = AUFQ.ms - (performance.now() - AUF.t0);
        setTimeout(() => {
          AUF.zeit = true;
          aufEnde();
        }, Math.max(0, Math.ceil(rest)));
        render();
      }
    }, 0)
  );
});
regAct({
  aufWeg: () => {
    AUF.weg = true;
    aufEnde();
  }
});
/* über dem Feld, wie die Sprechblase in 33-foe-rede.js */
hookOn('render', () => {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  /* eigenes Element merken statt suchen (ohne Auftakt fasst der Haken die Seite nicht an) */
  let Q = AUF.el;
  /* die Schlacht ist schon vorbei (übersprungen, Kartenwahl): der Auftakt endet, sonst liegt er über den Knöpfen
     der nächsten Seite und fängt die Klicks ab (Tutorial-Prüfung, 10.12.) */
  if (AUF.an && S.phase !== 'build' && S.phase !== 'battle') (AUF.an = false), (AUF.T = null);
  if (!AUF.an || !AUF.T) {
    if (Q) Q.remove();
    AUF.el = null;
    return;
  }
  if (Q) return void Q.classList.toggle('bereit', AUF.bereit);
  const B = document.getElementById('board');
  if (!B || !B.parentNode) return;
  const T = AUF.T,
    bild = c => (c && CHR[c] ? `<span class="aufp">${chSVG(c)}</span>` : '');
  Q = AUF.el = document.createElement('div');
  Q.id = 'aufT';
  Q.dataset.a = 'aufWeg';
  B.parentNode.insertBefore(Q, B);
  const r = B.getBoundingClientRect ? B.getBoundingClientRect() : null;
  if (r && r.height) Object.assign(Q.style, { top: `${Math.round(r.top + r.height * 0.22)}px` });
  Q.innerHTML =
    `<div class="aufz feind">${bild(T.fc)}<span><b>${T.fg}:</b> „${T.ft}“</span></div>` +
    `<div class="aufz eigen">${bild(T.ec)}<span><b>${T.eg}:</b> „${T.et}“</span></div>`;
});
