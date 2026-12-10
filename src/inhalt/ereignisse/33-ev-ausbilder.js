/* Autobattler · Ereignis-Karten: Ausbilder (Florens, 10.12.: Erfahrung statt Verschmelzen – Erfahrung auch aus
   „Ereignis-Karten“; Regel: kern/regeln/31-erfahrung.js, claude/erfahrung.md).
   Neue Wirkung ew.xp(Regimenter, n): Erfahrung gutschreiben – wirkt sofort und bleibt (anders als die übrigen
   Wirkungen, die nur für die nächste Schlacht gelten). Aufbau einer Karte: siehe 33-events.js. */
EW.xp = {
  k: 'heer',
  t: (L, n, who) => `${who || ewNames(L)}: <b>+${n} Erfahrung</b>`,
  go: (L, n) => {
    L = [...new Set(L)].filter(Boolean);
    const neu = L.filter(u => xpAdd(u, n) > 0);
    return `${ewNames(L)}: <b>+${n} Erfahrung</b>${neu.length ? ` – neuer Stern: ${neu.map(u => `${U[u.t].n} ${sternTxt(u.s)}`).join(', ')}` : ''}`;
  }
};
ewD.xp = (...a) => EW.xp.t(...a);
ew.xp = (...a) => ewLog('heer', EW.xp.go(...a));
/* Regimenter, die noch Erfahrung brauchen (ohne höchste Stufe) */
const ausbNeu = () => evRegs().filter(u => xpNext(u) != null),
  ausbJung = n => ausbNeu().sort((a, b) => (a.xp || 0) - (b.xp || 0) || evVal(b) - evVal(a)).slice(0, n);
Object.assign(EVT, {
  drillmeister: {
    n: 'Ein Drillmeister',
    when: 'any',
    need: () => ausbNeu().length >= 2,
    why: () => 'Junge Regimenter im Heer',
    t: () => 'Ein alter Feldwebel steht am Lagerfeuer. Für ein paar Münzen schleift er eure Neulinge, bis sie im Gleichschritt fluchen.',
    o: [
      { n: 'Anheuern', d: () => `Gib 1 Silber ab: ${ewD.xp(ausbJung(3), 2)}.`, ok: () => evStone('s').length > 0, go: () => (evPay('s'), ew.xp(ausbJung(3), 2), 'Drei Tage Drill. Keiner kann mehr gehen, alle können marschieren.') },
      { n: 'Fortschicken', d: () => 'Nichts geschieht.', go: () => 'Er zieht weiter, schimpfend.' }
    ]
  },
  manoever: {
    n: 'Manöver im Morgengrauen',
    when: 'win',
    need: () => ausbNeu().length >= 3,
    why: () => 'Nach dem Sieg',
    t: () => 'Der Sieg macht übermütig. Die Hauptleute wollen die Gunst der Stunde nutzen und üben den Angriff auf die nächste Höhe.',
    o: [
      { n: 'Üben lassen', d: () => `${ewD.xp(ausbNeu(), 1, 'Alle Regimenter ohne höchste Stufe')}; ${ewD.wnd(ewTop(ausbNeu(), 1), 20)}.`, go: () => (ew.xp(ausbNeu(), 1), ew.wnd(ewTop(ausbNeu(), 1), 20), 'Schweiß, Staub, ein verstauchter Knöchel – und Übung.') },
      { n: 'Ruhen lassen', d: () => 'Nichts geschieht.', go: () => 'Die Männer schlafen den Sieg aus.' }
    ]
  },
  haudegen: {
    n: 'Ein alter Haudegen',
    when: 'any',
    need: () => evRegs().some(u => sternN(u.s) >= 2) && ausbNeu().some(u => !sternN(u.s)),
    why: () => 'Erfahrene und junge Regimenter',
    t: () => 'Ein Veteran mit drei Narben erzählt den Neuen, wie man eine Linie hält. Sie hängen an seinen Lippen.',
    o: [
      { n: 'Zuhören lassen', d: () => ewD.xp(ausbJung(1), 3), go: () => (ew.xp(ausbJung(1), 3), 'Die Geschichten wirken.') },
      { n: 'Ins Bett schicken', d: () => `${ewD.calm(ausbJung(1))}.`, go: () => (ew.calm(ausbJung(1)), 'Ausgeschlafen und ruhig.') }
    ]
  }
});
