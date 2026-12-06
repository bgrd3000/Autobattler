/* Autobattler · Ereignis-Karten: allgemein (ohne Auslöser) und Verlauf des Feldzugs (Siege, Niederlagen, Serien).
   Aufbau einer Karte: siehe 33-events.js. */
Object.assign(EVT, {
  seuche: {
    n: 'Seuche im Lager',
    when: 'any',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `Fieber geht um. ${gross(evDer(E.u))} ${evV(E.u, 'liegt', 'liegen')} krank in den Zelten.`,
    o: [
      { n: 'Heilen', d: () => 'Gib 1 Kräuter ab.', ok: () => evStone('u').length > 0, go: () => (evPay('u'), 'Die Kräuter wirken, alle sind wieder auf den Beinen.') },
      { n: 'Abwarten', d: E => ewD.wnd([evU(E.u)], 40), go: E => (ew.wnd([evU(E.u)], 40), 'Das Fieber klingt ab, aber sie sind geschwächt.') }
    ]
  },
  deserteure: {
    n: 'Deserteure',
    when: 'loss',
    ok: X => X.regs.length > 3,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(a) - evVal(b))[0].uid),
    t: E => `Nach der Niederlage ${evV(E.u, 'murrt', 'murren')} ${evDer(E.u)}. Ohne Sold ${evV(E.u, 'zieht', 'ziehen')} ${evEs(E.u)} heim.`,
    o: [
      { n: 'Sold zahlen', d: () => 'Gib 1 Silber ab.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), 'Der Sold ist gezahlt, sie bleiben.') },
      {
        n: 'Ziehen lassen',
        d: () => 'Das Regiment verlässt das Heer (sein Charakter und seine Ausrüstung bleiben).',
        go: E => {
          const u = evU(E.u);
          if (!u) return '';
          if (u.ch) S.chr.push(u.ch);
          Object.values(u.eq || {}).forEach(e => e && e.r && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
          S.units = S.units.filter(x => x !== u);
          return `${gross(uFall(u.t, 'n', 1))} ${uPl(u.t) ? 'sind' : 'ist'} fort.`;
        }
      }
    ]
  },
  fest: {
    n: 'Siegesfest',
    when: 'win',
    t: () => 'Das Heer feiert den Sieg. Die Fässer sind fast leer.',
    o: [
      { n: 'Weiterfeiern', d: () => ewD.calm(evRegs(), 'Alle Regimenter'), go: () => (ew.calm(evRegs()), 'Mit hoch erhobenen Köpfen ziehen sie weiter.') },
      { n: 'Beute verteilen', d: () => 'Zwei zufällige Rohstoffe.', go: () => `Aus der Beute: ${evGain(2)}.` }
    ]
  },
  omen: {
    n: 'Ein Omen',
    when: 'any',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(b) - evVal(a))[0].uid),
    t: () => 'Ein Komet steht über dem Lager. Die Seherin deutet ihn.',
    o: [
      { n: 'Segen erbitten', d: E => ewD.big([evU(E.u)], 'atk', 3), go: E => (ew.big([evU(E.u)], 'atk', 3), 'Der Segen liegt auf ihnen.') },
      { n: 'Den Splitter suchen', d: () => 'Ein Element-Stein (Güte 2).', go: () => `Im Krater liegt ${evGain(1, evElK(), 2)}.` }
    ]
  },
  fluechtlinge: {
    n: 'Flüchtlinge',
    when: 'any',
    ok: () => !!evBasic(S.fac),
    t: () => 'Bauern aus einem verbrannten Dorf bitten um Schutz.',
    o: [
      { n: 'Aufnehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac))} kommt in die Reserve.`, go: () => `${evNeuSatz(evBasic(S.fac), 'steht')} jetzt in deiner Reserve.` },
      { n: 'Weiterschicken', d: () => 'Sie lassen dir zum Dank einen Rohstoff da.', go: () => `Zum Dank: ${evGain(1)}.` }
    ]
  },
  grab: {
    n: 'Ehrengrab',
    when: 'loss',
    t: () => 'Die Gefallenen liegen noch auf dem Feld.',
    o: [
      { n: 'Bestatten', d: () => `Ein alter Totengräber kennt die Gegend. ${ewD.route('site')}.`, go: () => (ew.route('site'), 'Die Toten sind geehrt. Der Totengräber zeigt euch einen vergessenen Ort.') },
      { n: 'Plündern', d: () => `Ein Gegenstand. Doch die Toten ruhen nicht: ${ewD.wx('nebel')}.`, ok: () => !!evRel(), go: () => (ew.wx('nebel'), `Gefunden: ${evGiveRel(evRel('', 2))}. Über dem Feld steigt kalter Nebel auf.`) }
    ]
  },
  bote: {
    n: 'Fremder Bote',
    when: 'any',
    ok: () => evFoe().length > 0,
    t: () => `Ein Bote des nächsten Gegners (${S.opp ? S.opp.n : 'Feind'}) fordert Tribut.`,
    o: [
      { n: 'Zahlen', d: () => `Gib 2 Rohstoffe ab. Der Gegner wird nachlässig: ${ewD.out(1)}.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.out(1), 'Der Tribut ist gezahlt. Der Gegner schickt einen Teil seines Heeres nach Hause.') },
      { n: 'Ablehnen', d: () => `Der Gegner kommt mit Wut – ${ewD.big(evFoe(), 'atk', 2, 'alle seine Regimenter')}.`, go: () => (ew.big(evFoe(), 'atk', 2), 'Der Bote reitet zornig davon.') }
    ]
  },
  duell: {
    n: 'Duell der Champions',
    when: 'any',
    ok: () => evFoe().length > 0 && S.units.some(u => u.ch && !CHR[u.ch.c].free),
    prep: E => (E.u = S.units.filter(u => u.ch && !CHR[u.ch.c].free).sort((a, b) => champOf(b.ch).atk - champOf(a.ch).atk)[0].uid),
    t: E => `Der Gegner fordert einen Zweikampf vor der Schlacht. ${evU(E.u) && evU(E.u).ch ? CHR[evU(E.u).ch.c].n : 'Dein Held'} könnte antreten.`,
    o: [
      {
        n: 'Antreten',
        d: () => `Sieg (je nach Stärke deines Helden): ${ewD.out(1)}. Niederlage: sein Regiment beginnt angeschlagen (−${EWQ.wnd} % LP).`,
        go: E => {
          const u = evU(E.u);
          if (!u || !u.ch) return '';
          if (pct(Math.max(0.25, Math.min(0.8, 0.35 + champOf(u.ch).atk * 0.03)))) return (ew.out(1), `${CHR[u.ch.c].n} siegt! Das Regiment des feindlichen Champions zieht beschämt ab.`);
          ew.wnd([u]);
          return `${CHR[u.ch.c].n} unterliegt.`;
        }
      },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Ihr lasst den Herold stehen.' }
    ]
  },
  haendler: {
    n: 'Wanderhändler',
    when: 'any',
    ok: X => X.rawN >= 2,
    prep: E => {
      const miss = RK.filter(k => !evStone(k).length);
      E.k = miss.length ? miss[rnd(miss.length)] : RK[rnd(RK.length)];
      E.r = evRel('', 2);
    },
    t: () => 'Ein Händler mit schwer beladenem Maultier kreuzt euren Weg.',
    o: [
      { n: 'Tauschen', d: E => `2 Rohstoffe (die häufigsten) gegen 1 ${RES[E.k].n} der Güte 2.`, ok: () => evRawN() >= 2, go: E => (evPayAny(2), `Getauscht: ${evGain(1, E.k, 2)}.`) },
      { n: 'Kaufen', d: E => (E.r ? `${RELI[E.r].n} für 3 Rohstoffe.` : 'Nichts mehr da.'), ok: E => !!E.r && evRawN() >= 3, go: E => (evPayAny(3), `Gekauft: ${evGiveRel(E.r)}. Anlegen im Reiter „Armeelager“.`) },
      { n: 'Weiterziehen', d: () => 'Nichts geschieht.', go: () => 'Der Händler zieht weiter.' }
    ]
  },
  schmied: {
    n: 'Wanderschmied',
    when: 'any',
    ok: () => !!evSmithT(),
    t: () => 'Ein Schmied bietet an, eine Klinge oder Rüstung nachzuschmieden.',
    o: [
      {
        n: 'Nachschmieden',
        d: () => (evSmithT() ? `${RELI[evSmithT().e.r].n} (${evSmithT().w}) wird um eine Güte besser. Kosten: 1 Eisen.` : ''),
        ok: () => !!evSmithT() && evStone('e').length > 0,
        go: () => {
          const T = evSmithT();
          evPay('e');
          T.e.q = (T.e.q || 2) + 1;
          return `${RELI[T.e.r].n} ist jetzt Güte ${T.e.q}.`;
        }
      },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Der Schmied zieht weiter.' }
    ]
  },
  gefangene: {
    n: 'Gefangene',
    when: 'win',
    ok: X => !!X.last.fac,
    prep: E => (E.f = S.evLast.fac),
    t: E => `Nach dem Sieg sitzen Gefangene aus dem Heer ${FAC[E.f] ? volkFall(E.f, 'g') : 'der Feinde'} im Lager.`,
    o: [
      { n: 'Freilassen', d: () => `Zum Dank zeigen sie euch Wege. ${ewD.route('four')}.`, go: () => (ew.route('four'), 'Die Gefangenen ziehen ab und verraten euch die Pfade des Landes.') },
      { n: 'Lösegeld', d: () => 'Zwei Rohstoffe.', go: () => `Lösegeld: ${evGain(2)}.` },
      { n: 'Anwerben', d: E => (evBasic(E.f) ? `Ein Regiment ${U[evBasic(E.f)].n} (fremdes Volk) läuft zu dir über.` : ''), ok: E => !!evBasic(E.f), go: E => `${evNeuSatz(evBasic(E.f), 'kämpft')} jetzt für dich (Reserve).` }
    ]
  },
  /* Verlauf */
  ruhm: {
    n: 'Euer Ruhm eilt voraus',
    when: 'win',
    need: X => X.streak >= 2,
    why: X => `${X.streak} Siege in Folge`,
    ok: () => evFoe().length > 0,
    t: () => 'In den Dörfern spricht man nur noch von eurem Heer. Auch der Feind hat es gehört.',
    o: [
      { n: 'Herold vorausschicken', d: () => `Der Feind zittert: ${ewD.out(1)}.`, go: () => (ew.out(1), 'Im feindlichen Lager laufen Männer davon.') },
      { n: 'Tribut fordern', d: () => '2 Rohstoffe der Güte 2.', go: () => `Die Dörfer zahlen: ${evGain(2, null, 2)}.` }
    ]
  },
  verzweiflung: {
    n: 'Verzweiflung',
    when: 'loss',
    need: X => X.streak <= -2,
    why: X => `${-X.streak} Niederlagen in Folge`,
    t: () => 'Die Männer sitzen schweigend am Feuer. Manche packen heimlich ihre Sachen.',
    o: [
      { n: 'Eine Rede halten', d: () => `Nur mit General: ${ewD.calm(evRegs(), 'alle Regimenter')}.`, ok: () => !!evCtx().gen, go: () => (ew.calm(evRegs()), 'Die Rede trifft ins Herz.') },
      { n: 'Doppelte Ration', d: () => `2 Rohstoffe: ${ewD.calm(ewTop(evRegs(), 3))}.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.calm(ewTop(evRegs(), 3)), 'Ein voller Bauch tröstet.') },
      { n: 'Schweigen', d: () => `Manche schleichen davon: ${ewD.wnd(ewLow(evRegs(), 2))}.`, go: () => (ew.wnd(ewLow(evRegs(), 2)), 'Die Stille bleibt. Am Morgen fehlen Männer.') }
    ]
  },
  rache: {
    n: 'Rache!',
    when: 'loss',
    need: X => !!X.last.fac,
    w: 2,
    why: X => `Niederlage ${FAC[X.last.fac] ? prVolk('gegen', X.last.fac) : 'gegen den Feind'}`,
    t: () => 'Die Gefallenen rufen nach Rache. Die Truppe schwört, beim nächsten Mal keinen Schritt zu weichen.',
    o: [
      { n: 'Schwur annehmen', d: () => 'Alle Regimenter +3 Angriff, aber −2 Rüstung in der nächsten Schlacht.', go: () => (ew.big(evRegs(), 'atk', 3), ew.big(evRegs(), 'arm', -2), 'Blind vor Wut stürmen sie los.') },
      { n: 'Besonnen bleiben', d: () => 'Nichts geschieht.', go: () => 'Kalter Kopf, warmes Herz.' }
    ]
  },
  knapp: {
    n: 'Knapper Sieg',
    when: 'win',
    need: X => evRegs().length <= 4,
    why: () => 'kleines Heer',
    t: () => 'Gewonnen – aber die Reihen sind dünn. Ein Veteran meldet sich bei dir.',
    o: [
      { n: 'Zum Ausbilder machen', d: () => ewD.big(evRegs(), 'ini', 3, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ini', 3), 'Er schleift die Neuen.') },
      { n: 'In den Stand heben', d: () => 'Ein Rohstoff der Güte 3 als Dank für seine Treue.', go: () => `Er bringt aus seinem Dorf ${evGain(1, null, 3)}.` }
    ]
  }
});
