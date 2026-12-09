/* Autobattler · Ereignis-Karten: Gerüchte über Artefakt-Rezepte der Schmiede (17-secret.js, Rezeptbuch 49-secret-book.js).
   Ein Gerücht verrät Form, Zahl der Steine und einen Stein; es steht danach im Rezeptbuch. Aufbau einer Karte: 33-events.js. */
const evSecOpen = () => typeof secBook === 'function' && secBook().some(o => !o.found && !o.known && !o.heard);
const evSecTell = () => {
  const s = secretHear();
  return s ? `Gerücht: ${secretRumor(s)}. Es steht jetzt im Rezeptbuch.` : 'Er weiß nichts, was du nicht schon wüsstest.';
};
Object.assign(EVT, {
  alchimist: {
    n: 'Ein wandernder Alchemist',
    when: 'any',
    need: X => X.rawN >= 2 && evSecOpen(),
    why: () => 'Artefakt-Rezepte noch unbekannt',
    t: () => 'Ein Alter mit versengtem Bart setzt sich ans Feuer. „Ich kenne Mischungen, von denen eure Schmiede nur träumen …“',
    o: [
      { n: 'Bezahlen', d: () => '2 Rohstoffe (die häufigsten) für ein Gerücht über ein Artefakt-Rezept.', go: () => (evPayAny(2), evSecTell()) },
      { n: 'Fortschicken', d: () => 'Nichts geschieht.', go: () => 'Er zuckt die Schultern und verschwindet im Nebel.' }
    ]
  },
  notizbuch: {
    n: 'Verkohltes Notizbuch',
    when: 'win',
    need: () => evSecOpen(),
    why: () => 'Sieg, Artefakt-Rezepte noch unbekannt',
    t: () => 'Im Gepäck eines gefallenen Feindes liegt ein halb verbranntes Büchlein voller Zeichnungen von Steinen.',
    o: [
      { n: 'Entziffern', d: () => 'Ein Gerücht über ein Artefakt-Rezept.', go: () => evSecTell() },
      /* Wirkung aus 33-ev-wirkung.js (Metagame: keine ±1-Wirkungen mehr) */
      { n: 'Ins Feuer werfen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')} – keine fremden Zauber im Lager.`, go: () => (ew.calm(evRegs()), 'Die Flammen schlagen grün auf. Niemand weicht.') }
    ]
  }
});
