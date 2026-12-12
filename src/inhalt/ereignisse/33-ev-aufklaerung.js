/* Autobattler · Ereignis-Karten: Aufklärung vor der Schlacht (Florens, 12.12.: wer zuerst aufstellt, hängt auch von
   Ereignissen vor der Schlacht ab; Regel: kern/regeln/32-aufklaerung.js, claude/aufstell-reihe.md).
   Neue Wirkung ew.aufk(n): Aufklärung in der nächsten Schlacht ±n (S.evAufk; nach der Schlacht wieder 0).
   Aufbau einer Karte: siehe 33-events.js. */
EW.aufk = {
  k: 'heer',
  t: n => `Aufklärung in der nächsten Schlacht <b>${n > 0 ? '+' : '−'}${Math.abs(n)}</b> (wer besser aufklärt, stellt nach dem Feind auf und sieht ihn)`,
  go: n => {
    S.evAufk = (S.evAufk || 0) + n;
  }
};
ewD.aufk = (...a) => EW.aufk.t(...a);
ew.aufk = (...a) => (EW.aufk.go(...a), ewLog('heer', EW.aufk.t(...a)));
/* gilt nur für die nächste Schlacht */
hookOn('battle', () => {
  if (S) S.evAufk = 0;
});
hookOn('newRun', () => {
  if (S) S.evAufk = 0;
});

const evKund = () => evRegs().filter(u => isScout(u.t));
/* „Augen am Himmel“ (33-ev-heer.js): Auskundschaften verrät jetzt auch die Aufstellung */
{
  const o = EVT.flieger && EVT.flieger.o.find(x => x.n === 'Auskundschaften');
  if (o) {
    const d0 = o.d,
      go0 = o.go;
    o.d = () => `${d0()}; ${ewD.aufk(3)}`;
    o.go = () => {
      const t = go0();
      ew.aufk(3);
      return t;
    };
  }
}
Object.assign(EVT, {
  spaeher: {
    n: 'Späher vor dem Lager',
    when: 'any',
    need: () => evKund().length > 0,
    why: () => 'Kundschafter im Heer',
    t: () => 'Die Kundschafter sind zurück, staubig und hungrig. Sie wollen noch einmal los, bevor der Feind seine Reihen ordnet.',
    o: [
      { n: 'Ausschwärmen', d: () => `${ewD.aufk(3)}; ${ewD.wnd(evKund(), 15)}.`, go: () => (ew.aufk(3), ew.wnd(evKund(), 15), 'Sie reiten in die Dämmerung. Nicht alle kommen heil zurück, aber alle haben etwas gesehen.') },
      { n: 'Ruhen lassen', d: () => 'Nichts geschieht.', go: () => 'Sie schlafen. Der Feind auch, hoffentlich.' }
    ]
  },
  fremdspaeher: {
    n: 'Fremde Späher',
    when: 'any',
    need: () => evRegs().length >= 3,
    why: () => 'Vor jeder Schlacht möglich',
    t: () => 'Die Wache hat Hufspuren hinter dem Lager gefunden. Jemand hat eure Zelte gezählt.',
    o: [
      { n: 'Lager verlegen', d: () => `${ewD.aufk(2)}; ${ewD.wnd(ewTop(evRegs(), 2), 15)}.`, go: () => (ew.aufk(2), ew.wnd(ewTop(evRegs(), 2), 15), 'Ihr brecht nachts auf. Am Morgen stehen die Zelte eine Meile weiter, die Männer sind müde.') },
      { n: 'Nicht beachten', d: () => ewD.aufk(-2) + '.', go: () => (ew.aufk(-2), 'Sollen sie zählen. Der Feind weiß jetzt, wo ihr steht.') }
    ]
  }
});
