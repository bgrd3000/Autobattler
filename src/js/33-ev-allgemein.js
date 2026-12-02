/* Autobattler · Ereignis-Karten: allgemein (ohne Auslöser) und Verlauf des Feldzugs (Siege, Niederlagen, Serien).
   Aufbau einer Karte: siehe 33-events.js. */
Object.assign(EVT, {
  seuche: {
    n: 'Seuche im Lager',
    when: 'any',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `Fieber geht um. Die ${evUN(E.u)} liegen krank in den Zelten.`,
    o: [
      { n: 'Heilen', d: () => 'Gib 1 Kräuter ab.', ok: () => evStone('u').length > 0, go: () => (evPay('u'), 'Die Kräuter wirken, alle sind wieder auf den Beinen.') },
      { n: 'Abwarten', d: () => 'Das Regiment kämpft in der nächsten Schlacht mit 20 % weniger LP.', go: E => (evAdd(evU(E.u), 'hpP', -20), `${evUN(E.u)}: −20 % LP in der nächsten Schlacht.`) }
    ]
  },
  deserteure: {
    n: 'Deserteure',
    when: 'loss',
    ok: X => X.regs.length > 3,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(a) - evVal(b))[0].uid),
    t: E => `Nach der Niederlage murren die ${evUN(E.u)}. Ohne Sold ziehen sie heim.`,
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
          return `Die ${U[u.t].n} sind fort.`;
        }
      }
    ]
  },
  fest: {
    n: 'Siegesfest',
    when: 'win',
    t: () => 'Das Heer feiert den Sieg. Die Fässer sind fast leer.',
    o: [
      { n: 'Weiterfeiern', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Mit hoch erhobenen Köpfen ziehen sie weiter: +1 Mut.') },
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
      { n: 'Segen erbitten', d: E => `${evUN(E.u)}: +1 Angriff in der nächsten Schlacht.`, go: E => (evAdd(evU(E.u), 'atk', 1), 'Der Segen liegt auf ihnen: +1 Angriff.') },
      { n: 'Den Splitter suchen', d: () => 'Ein Element-Stein (Güte 2).', go: () => `Im Krater liegt ${evGain(1, evElK(), 2)}.` }
    ]
  },
  fluechtlinge: {
    n: 'Flüchtlinge',
    when: 'any',
    ok: () => !!evBasic(S.fac),
    t: () => 'Bauern aus einem verbrannten Dorf bitten um Schutz.',
    o: [
      { n: 'Aufnehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac))} kommt in die Reserve.`, go: () => `${evNewU(evBasic(S.fac))} stehen jetzt in deiner Reserve.` },
      { n: 'Weiterschicken', d: () => 'Sie lassen dir zum Dank einen Rohstoff da.', go: () => `Zum Dank: ${evGain(1)}.` }
    ]
  },
  grab: {
    n: 'Ehrengrab',
    when: 'loss',
    t: () => 'Die Gefallenen liegen noch auf dem Feld.',
    o: [
      { n: 'Bestatten', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Die Toten sind geehrt: +1 Mut.') },
      { n: 'Plündern', d: () => 'Ein Gegenstand, aber alle Regimenter −1 Mut in der nächsten Schlacht.', ok: () => !!evRel(), go: () => (evAll(evRegs(), 'ld', -1), `Gefunden: ${evGiveRel(evRel())}. Die Truppe murrt: −1 Mut.`) }
    ]
  },
  bote: {
    n: 'Fremder Bote',
    when: 'any',
    ok: () => evFoe().length > 0,
    t: () => `Ein Bote des nächsten Gegners (${S.opp ? S.opp.n : 'Feind'}) fordert Tribut.`,
    o: [
      { n: 'Zahlen', d: () => 'Gib 2 Rohstoffe ab. Der Gegner wird nachlässig: −1 Mut für alle seine Regimenter.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), evAll(evFoe(), 'ld', -1), 'Der Tribut ist gezahlt. Der Gegner wird nachlässig: −1 Mut.') },
      { n: 'Ablehnen', d: () => 'Der Gegner kommt mit Wut: +1 Angriff für alle seine Regimenter.', go: () => (evAll(evFoe(), 'atk', 1), 'Der Bote reitet zornig davon. Der Gegner kommt mit Wut: +1 Angriff.') }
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
        d: () => 'Sieg (je nach Stärke deines Helden): Gegner −1 Mut. Niederlage: sein Regiment −15 % LP.',
        go: E => {
          const u = evU(E.u);
          if (!u || !u.ch) return '';
          if (pct(Math.max(0.25, Math.min(0.8, 0.35 + champOf(u.ch).atk * 0.03)))) return (evAll(evFoe(), 'ld', -1), `${CHR[u.ch.c].n} siegt! Der Gegner verliert den Mut: −1 Mut.`);
          evAdd(u, 'hpP', -15);
          return `${CHR[u.ch.c].n} unterliegt. Die ${U[u.t].n} kämpfen mit −15 % LP.`;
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
      E.r = evRel();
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
    t: E => `Nach dem Sieg sitzen Gefangene aus dem Heer der ${FAC[E.f] ? FAC[E.f].n : 'Feinde'} im Lager.`,
    o: [
      { n: 'Freilassen', d: () => 'Großmut stärkt die eigenen Reihen: alle +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Die Gefangenen ziehen ab. Deine Truppe ist stolz: +1 Mut.') },
      { n: 'Lösegeld', d: () => 'Zwei Rohstoffe.', go: () => `Lösegeld: ${evGain(2)}.` },
      { n: 'Anwerben', d: E => (evBasic(E.f) ? `Ein Regiment ${U[evBasic(E.f)].n} (fremdes Volk) läuft zu dir über.` : ''), ok: E => !!evBasic(E.f), go: E => `${evNewU(evBasic(E.f))} kämpfen jetzt für dich (Reserve).` }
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
      { n: 'Herold vorausschicken', d: () => 'Gegner −1 Mut in der nächsten Schlacht.', go: () => (evAll(evFoe(), 'ld', -1), 'Der Feind zittert: −1 Mut.') },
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
      { n: 'Eine Rede halten', d: () => 'Nur mit General: alle +2 Mut in der nächsten Schlacht.', ok: () => !!evCtx().gen, go: () => (evAll(evRegs(), 'ld', 2), 'Die Rede trifft ins Herz: +2 Mut.') },
      { n: 'Doppelte Ration', d: () => '2 Rohstoffe: alle +1 Mut.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), evAll(evRegs(), 'ld', 1), 'Ein voller Bauch tröstet: +1 Mut.') },
      { n: 'Schweigen', d: () => 'Alle −1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', -1), 'Die Stille bleibt: −1 Mut.') }
    ]
  },
  rache: {
    n: 'Rache!',
    when: 'loss',
    need: X => !!X.last.fac,
    w: 2,
    why: X => `Niederlage gegen ${FAC[X.last.fac] ? FAC[X.last.fac].n : 'den Feind'}`,
    t: () => 'Die Gefallenen rufen nach Rache. Die Truppe schwört, beim nächsten Mal keinen Schritt zu weichen.',
    o: [
      { n: 'Schwur annehmen', d: () => 'Alle Regimenter +1 Angriff, −1 Rüstung in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'atk', 1), evAll(evRegs(), 'arm', -1), 'Blind vor Wut: +1 Angriff, −1 Rüstung.') },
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
      { n: 'Zum Ausbilder machen', d: () => 'Alle Regimenter +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Er schleift die Neuen: +1 Initiative.') },
      { n: 'In den Stand heben', d: () => 'Ein Rohstoff der Güte 3 als Dank für seine Treue.', go: () => `Er bringt aus seinem Dorf ${evGain(1, null, 3)}.` }
    ]
  }
});
