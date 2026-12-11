/* Autobattler · Ereignis-Karten: was ihr im Draft genommen habt und was davon im Lager liegt (Florens, 11.12., 16:42).
   Doc: claude/ereignisse-schlacht.md. Auslöser ist X.pk (33-ev-schlachtbild.js): Picks des ganzen Feldzugs mit Runde
   und Güte – ein Hort, der nie verbaut wurde, ein Element-Stein, der seit Runden unberührt liegt, ein edler Fund im
   letzten Draft, dieselbe Sorte Runde für Runde, ein einseitiger oder ein bunter Draft, Elemente, die sich nicht vertragen.
   (Nicht hier: Alchemist, Notizbuch, Gerüchte – am 10.12. bewusst entfernt.)
   Aufbau einer Karte: siehe 33-events.js. */

const pkSt = (k, q = 1) => stName({ type: 'st', k, q }),
  /* Gegensätze unter den Element-Steinen */
  PKFEIND = [
    ['F', 'I'],
    ['B', 'R'],
    ['L', 'D']
  ],
  pkFeind = () => PKFEIND.find(([a, b]) => evStone(a).length && evStone(b).length) || null,
  /* den besten Stein einer Sorte abgeben (evPay nimmt den schlechtesten) */
  pkPayBest = k => {
    const L = evStone(k).sort((a, b) => stQ(b[0]) - stQ(a[0]));
    if (!L.length) return '';
    const n = stName(L[0][0]);
    S.stash.splice(L[0][1], 1);
    ewLog('lager', `− ${n}`);
    return n;
  };

Object.assign(EVT, {
  pkHort: {
    n: 'Der Hort',
    when: 'any',
    need: X => !!X.pk.hoard,
    ok: X => !!X.pk.hoard,
    why: X => `${X.pk.n(X.pk.hoard)} ${RES[X.pk.hoard].n} genommen, nichts verbaut`,
    prep: (E, X) => ((E.k = X.pk.hoard), (E.n = X.pk.n(E.k))),
    t: E => `${E.n}-mal habt ihr im Draft ${RES[E.k].n} gegriffen – verbaut ist davon nichts. Der Quartiermeister fragt, wozu ihr das alles schleppt.`,
    o: [
      { n: 'Eintauschen', d: E => `Gib 3 ${RES[E.k].n} ab: ein Element-Stein (Güte 2).`, ok: E => evStone(E.k).length >= 3, go: E => (evPay(E.k, 3), `Getauscht gegen ${evGain(1, evElK(), 2)}.`) },
      { n: 'Das Beste veredeln', d: E => `Gib 1 ${RES[E.k].n} ab: der beste Stein wird um eine Güte besser.`, ok: E => evStone(E.k).length >= 2, go: E => (evPay(E.k), `Veredelt: ${evRaise(E.k)}.`) },
      { n: 'Weiter sammeln', d: () => 'Nichts geschieht.', go: () => 'Wer weiß, wofür es noch gut ist.' }
    ]
  },
  pkVergessen: {
    n: 'Der vergessene Stein',
    when: 'any',
    need: X => !!X.pk.oldEl,
    ok: X => !!X.pk.oldEl,
    why: X => `${RES[X.pk.oldEl].n} seit Runde ${X.pk.firstR(X.pk.oldEl)} im Lager`,
    prep: (E, X) => ((E.k = X.pk.oldEl), (E.r = X.pk.firstR(E.k))),
    t: E => `Seit Runde ${E.r} liegt ein Stein des Elements ${RES[E.k].n} unberührt in der Truhe. Nachts glimmt er, als wolle er gebraucht werden.`,
    o: [
      { n: 'Ihn wecken', d: () => 'Er wird um eine Güte besser.', go: E => `Er leuchtet auf: ${evRaise(E.k)}.` },
      { n: 'Seine Kraft entfesseln', d: () => `Gib ihn ab: ${ewD.fear(ewTop(evRegs(), 2))}.`, go: E => (pkPayBest(E.k), ew.fear(ewTop(evRegs(), 2)), 'Ein greller Schlag – und die Kraft des Elements fährt in die Fahnen.') },
      { n: 'Zudecken', d: () => 'Nichts geschieht.', go: () => 'Ein Tuch darüber, und Ruhe ist.' }
    ]
  },
  pkEdel: {
    n: 'Ein edler Fund',
    when: 'any',
    need: X => !!X.pk.lastBest && X.pk.lastBest.q >= 3 && evStone(X.pk.lastBest.k).length > 0,
    ok: X => !!X.pk.lastBest && evStone(X.pk.lastBest.k).length > 0,
    why: X => `${pkSt(X.pk.lastBest.k, X.pk.lastBest.q)} im letzten Draft`,
    prep: (E, X) => ((E.k = X.pk.lastBest.k), (E.q = X.pk.lastBest.q)),
    t: E => `Im letzten Draft habt ihr ${pkSt(E.k, E.q)} gezogen. Ein Händler hat es gesehen und folgt dem Heer seit zwei Tagen.`,
    o: [
      { n: 'Verkaufen', d: E => `Gib das beste Stück (${RES[E.k].n}) ab: 3 Rohstoffe der Güte 2.`, go: E => (pkPayBest(E.k), `Der Händler zahlt mit ${evGain(3, null, 2)}.`) },
      { n: 'Schleifen lassen', d: () => 'Er wird um eine Güte besser.', go: E => `Geschliffen: ${evRaise(E.k)}.` },
      { n: 'Den Händler fortjagen', d: () => 'Nichts geschieht.', go: () => 'Der Händler zieht beleidigt ab.' }
    ]
  },
  pkLieferant: {
    n: 'Ein treuer Lieferant',
    when: 'any',
    need: X => !!X.pk.every(3),
    ok: X => !!X.pk.every(3),
    why: X => `drei Runden in Folge ${RES[X.pk.every(3)].n}`,
    prep: (E, X) => (E.k = X.pk.every(3)),
    t: E => `Drei Runden in Folge habt ihr ${RES[E.k].n} genommen. Die Lieferanten kennen euer Heer inzwischen beim Namen.`,
    o: [
      { n: 'Vertrag schließen', d: E => `2 ${RES[E.k].n} der Güte 2.`, go: E => `Geliefert: ${evGain(2, E.k, 2)}.` },
      { n: 'Nur das Beste', d: E => `1 ${RES[E.k].n} der Güte 3.`, go: E => `Geliefert: ${evGain(1, E.k, 3)}.` }
    ]
  },
  pkEinseitig: {
    n: 'Ein einseitiger Tross',
    when: 'any',
    need: X => X.pk.total >= 6 && X.pk.topShare >= 0.5,
    ok: X => !!X.pk.top && evStone(X.pk.top).length >= 2,
    why: X => `${Math.round(X.pk.topShare * 100)} % aller Picks ${RES[X.pk.top].n}`,
    prep: (E, X) => (E.k = X.pk.top),
    t: E => `Fast alles, was ihr im Draft genommen habt, war ${RES[E.k].n}. Die Handwerker im Tross beschweren sich, dass ihnen alles andere fehlt.`,
    o: [
      { n: 'Auf dem Markt tauschen', d: E => `Gib 2 ${RES[E.k].n} ab: 3 andere Rohstoffe.`, go: E => (evPay(E.k, 2), `Getauscht: ${evGain(3)}.`) },
      { n: 'Meister anwerben', d: E => `Gib 1 ${RES[E.k].n} ab: zweimal veredelt.`, go: E => (evPay(E.k), evRaise(E.k), `Die Meister kennen sich aus: ${evRaise(E.k)}.`) },
      { n: 'Dabei bleiben', d: () => 'Nichts geschieht.', go: () => 'Wer sich festlegt, wird Meister.' }
    ]
  },
  pkBunt: {
    n: 'Die bunte Truhe',
    when: 'any',
    /* der Auto-Draft nimmt schnell 9–11 Sorten – erst ab 12 ist es wirklich bunt; halbes Gewicht */
    need: X => X.pk.kinds >= 12,
    w: 4,
    why: X => `${X.pk.kinds} verschiedene Steine im Draft`,
    t: () => 'Von fast allem habt ihr etwas genommen. Die Truhe ist ein Durcheinander, aber für jeden ist etwas dabei.',
    o: [
      { n: 'Einen Kartographen bezahlen', d: () => `Gib 2 Rohstoffe ab: ${ewD.route('four')}.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.route('four'), 'Er zeichnet euch die Wege ein.') },
      { n: 'Einen Schmied bezahlen', d: () => (evSmithT() ? `Gib 2 Rohstoffe ab: ${RELI[evSmithT().e.r].n} wird um eine Güte besser.` : 'Keine Waffe oder Rüstung angelegt.'), ok: () => evRawN() >= 2 && !!evSmithT(), go: () => {
          evPayAny(2);
          const T = evSmithT();
          T.e.q = (T.e.q || 2) + 1;
          ewLog('lager', `${RELI[T.e.r].n}: Güte ${T.e.q}`);
          return `Frisch gehärtet: ${RELI[T.e.r].n}.`;
        } },
      { n: 'Ordnung schaffen', d: () => 'Nichts geschieht.', go: () => 'Ein Nachmittag Sortieren.' }
    ]
  },
  pkUnruhe: {
    n: 'Unruhige Steine',
    when: 'any',
    /* Element-Steine liegen oft gemischt im Lager – halbes Gewicht, damit die Karte nicht ständig kommt */
    need: () => !!pkFeind(),
    w: 4,
    ok: () => !!pkFeind(),
    why: () => `${RES[pkFeind()[0]].n} und ${RES[pkFeind()[1]].n} in einer Truhe`,
    prep: E => ([E.a, E.b] = pkFeind()),
    t: E => `${RES[E.a].n} und ${RES[E.b].n} liegen in derselben Truhe. Nachts knistert es, der Deckel springt auf.`,
    o: [
      { n: 'Gegeneinander reiben', d: E => `Gib je einen ${RES[E.a].n}- und ${RES[E.b].n}-Stein ab: 1 Arkan der Güte 3.`, go: E => (pkPayBest(E.a), pkPayBest(E.b), `Aus dem Funkenregen: ${evGain(1, 'a', 3)}.`) },
      { n: 'Getrennt verpacken', d: () => 'Gib 1 Leder ab – Ruhe in der Truhe.', ok: () => evStone('l').length > 0, go: () => (evPay('l'), 'In Leder gewickelt, schweigen sie.') },
      { n: 'Abwarten', d: E => `Halb und halb: nichts – oder ein ${RES[E.a].n}-Stein zerspringt.`, go: E => (pct(0.5) ? 'Es knistert nur.' : (pkPayBest(E.a), 'Ein Knall, und Splitter fliegen durchs Zelt.')) }
    ]
  }
});
