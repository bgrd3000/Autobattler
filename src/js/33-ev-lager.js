/* Autobattler · Ereignis-Karten: das Lager – Rohstoffe und Steine im Inventar.
   Aufbau einer Karte: siehe 33-events.js. */
Object.assign(EVT, {
  tross: {
    n: 'Überladener Tross',
    when: 'any',
    need: X => X.rawN >= 12,
    why: X => `${X.rawN} Rohstoffe im Tross`,
    t: () => 'Die Wagen ächzen. Die Ochsen bleiben stehen.',
    o: [
      { n: 'Ballast abwerfen', d: () => '3 Rohstoffe (die häufigsten) gegen einen Element-Stein.', go: () => (evPayAny(3), `Erleichtert – und ein Händler gibt dafür ${evGain(1, evElK())}.`) },
      { n: 'Weiterschleppen', d: () => 'Alle Regimenter −1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', -1), 'Langsam und schwer: −1 Initiative.') }
    ]
  },
  leer: {
    n: 'Leere Vorratswagen',
    when: 'any',
    need: X => X.rawN <= 1 && X.regs.length > 0,
    why: () => 'Tross fast leer',
    t: () => 'Die Wagen sind leer. Der Quartiermeister sieht dich vorwurfsvoll an.',
    o: [
      { n: 'Fouragieren', d: () => '2 Rohstoffe, alle −1 Initiative (der Umweg kostet Zeit).', go: () => (evAll(evRegs(), 'ini', -1), `Zusammengesucht: ${evGain(2)}. −1 Initiative.`) },
      { n: 'Gürtel enger schnallen', d: () => 'Alle −5 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', -5), 'Hungrig in die Schlacht: −5 % LP.') }
    ]
  },
  funke: {
    n: 'Ein Funke springt',
    when: 'any',
    need: X => X.el('F') > 0,
    why: () => 'Feuer-Stein im Lager',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(b) - evVal(a))[0].uid),
    t: () => 'Der Feuer-Stein glüht in der Nacht auf. Funken springen auf die Zeltplanen.',
    o: [
      { n: 'Klingen härten', d: E => `Der Stein vergeht: ${evUN(E.u)} +1 Angriff in der nächsten Schlacht.`, go: E => (evPay('F'), evAdd(evU(E.u), 'atk', 1), 'Glühend gehärtet: +1 Angriff.') },
      { n: 'In Wasser legen', d: () => 'Nichts geschieht.', go: () => 'Zischend erlischt das Glühen.' }
    ]
  },
  quelle: {
    n: 'Die Quelle sprudelt',
    when: 'any',
    need: X => X.el('I') > 0,
    why: () => 'Wasser-Stein im Lager',
    t: () => 'Wo der Wasser-Stein liegt, sprudelt am Morgen eine klare Quelle.',
    o: [
      { n: 'Trinken', d: () => 'Alle Regimenter +10 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', 10), 'Klares Wasser: +10 % LP.') },
      { n: 'Den Stein nähren', d: () => 'Der Wasser-Stein wird um eine Güte besser.', go: () => `Gestärkt: ${evRaise('I')}.` }
    ]
  },
  wind: {
    n: 'Der Wind dreht',
    when: 'any',
    need: X => X.el('B') > 0,
    why: () => 'Luft-Stein im Lager',
    t: () => 'Der Luft-Stein zieht den Wind an. Er bläst jetzt in Richtung Feind.',
    o: [
      { n: 'Nutzen', d: () => 'Schützen und Geschütze +1 Angriff in der nächsten Schlacht.', go: () => (evAll([...evRole('schuetzen'), ...evRole('artillerie')], 'atk', 1), 'Rückenwind für die Pfeile: +1 Angriff.') },
      { n: 'Segel setzen', d: () => 'Alle +1 Initiative.', go: () => (evAll(evRegs(), 'ini', 1), 'Mit dem Wind im Rücken: +1 Initiative.') }
    ]
  },
  erdbeben: {
    n: 'Die Erde bebt',
    when: 'any',
    need: X => X.el('R') > 0,
    why: () => 'Erd-Stein im Lager',
    t: () => 'In der Nacht bebt die Erde unter dem Erd-Stein. Ein Spalt öffnet sich.',
    o: [
      { n: 'Hinabsteigen', d: () => '2 Stein und 1 Kristall.', go: () => `Aus der Tiefe: ${evGain(2, 't')} und ${evGain(1, 'k')}.` },
      { n: 'Schanzen graben', d: () => 'Alle +1 Rüstung in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'arm', 1), 'Hinter Erdwällen: +1 Rüstung.') }
    ]
  },
  schatten: {
    n: 'Lange Schatten',
    when: 'any',
    need: X => X.el('D') > 0,
    why: () => 'Dunkelheits-Stein im Lager',
    ok: () => evFoe().length > 0,
    t: () => 'Um den dunklen Stein wird es nie ganz hell. Die Wachen sehen Gestalten.',
    o: [
      { n: 'Schatten aussenden', d: () => 'Gegner −1 Mut in der nächsten Schlacht.', go: () => (evAll(evFoe(), 'ld', -1), 'Albträume im Feindlager: −1 Mut.') },
      { n: 'Fackeln entzünden', d: () => 'Gib 1 Holz ab: nichts geschieht.', ok: () => evStone('h').length > 0, go: () => (evPay('h'), 'Die Schatten weichen.') }
    ]
  },
  fluestern: {
    n: 'Der Stein flüstert',
    when: 'any',
    need: X => X.rareSt.length > 0,
    why: X => `${RES[X.rareSt[0]].n}-Stein im Lager`,
    prep: (E, X) => (E.k = X.rareSt[0]),
    t: E => `Der ${RES[E.k].n}-Stein flüstert in einer Sprache, die niemand kennt. Wer ihn trägt, träumt schlecht.`,
    o: [
      { n: 'Zuhören', d: E => `Der ${RES[E.k].n}-Stein wird um eine Güte besser; alle −1 Mut in der nächsten Schlacht.`, go: E => (evAll(evRegs(), 'ld', -1), `Der Stein erwacht: ${evRaise(E.k)}. −1 Mut.`) },
      { n: 'In Blei schlagen', d: () => 'Nichts geschieht.', go: () => 'Der Stein schweigt.' }
    ]
  },
  traenke: {
    n: 'Heiltränke',
    when: 'any',
    need: X => X.raw('u') >= 3,
    why: () => 'Kräuter im Lager',
    t: () => 'Der Feldscher könnte aus den Kräutern Tränke brauen.',
    o: [
      { n: 'Brauen', d: () => '2 Kräuter: alle Regimenter +15 % LP in der nächsten Schlacht.', go: () => (evPay('u', 2), evAll(evRegs(), 'hpP', 15), 'Bitter, aber wirksam: +15 % LP.') },
      { n: 'Aufheben', d: () => 'Nichts geschieht.', go: () => 'Die Kräuter bleiben im Beutel.' }
    ]
  },
  soeldner: {
    n: 'Söldner bieten Dienste an',
    when: 'any',
    need: X => X.raw('s') >= 2,
    why: () => 'Silber im Lager',
    prep: E => {
      const F = FK.filter(f => f !== S.fac);
      E.f = F[rnd(F.length)];
    },
    t: E => `Söldner aus dem Land der ${FAC[E.f].n} haben euer Silber klimpern hören.`,
    o: [
      { n: 'Anheuern', d: E => `2 Silber: ein Regiment ${evBasic(E.f) ? U[evBasic(E.f)].n : ''} kommt in die Reserve.`, ok: E => !!evBasic(E.f) && evStone('s').length >= 2, go: E => (evPay('s', 2), `${evNewU(evBasic(E.f))} stehen in deinem Sold.`) },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Sie ziehen weiter zum nächsten Heer.' }
    ]
  },
  resonanz: {
    n: 'Arkane Resonanz',
    when: 'any',
    need: X => X.raw('a') >= 2 && X.role('magier') > 0,
    why: () => 'Arkan im Lager, Magier im Heer',
    t: () => 'Die Arkan-Steine summen im Takt der Zaubersprüche.',
    o: [
      { n: 'Bündeln', d: () => '1 Arkan: Magier +1 Angriff und +10 % LP in der nächsten Schlacht.', go: () => (evPay('a'), evAll(evRole('magier'), 'atk', 1), evAll(evRole('magier'), 'hpP', 10), 'Gebündelte Kraft: +1 Angriff, +10 % LP.') },
      { n: 'Dämpfen', d: () => 'Nichts geschieht.', go: () => 'Das Summen verstummt.' }
    ]
  },
  schnitzer: {
    n: 'Knochenschnitzer',
    when: 'any',
    need: X => X.raw('c') >= 3,
    why: () => 'Knochen im Lager',
    t: () => 'Ein alter Schnitzer bietet an, aus Knochen etwas Nützliches zu machen.',
    o: [
      { n: 'Schnitzen lassen', d: () => '2 Knochen: ein Gegenstand.', ok: () => !!evRel(), go: () => (evPay('c', 2), `Geschnitzt: ${evGiveRel(evRel())}.`) },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Er schnitzt sich eine Pfeife und geht.' }
    ]
  },
  palisaden: {
    n: 'Palisaden',
    when: 'any',
    need: X => X.raw('h') >= 3,
    why: () => 'Holz im Lager',
    t: () => 'Genug Holz für einen Wall aus angespitzten Pfählen.',
    o: [
      { n: 'Bauen', d: () => '2 Holz: alle Regimenter +1 Rüstung in der nächsten Schlacht.', go: () => (evPay('h', 2), evAll(evRegs(), 'arm', 1), 'Hinter Pfählen: +1 Rüstung.') },
      { n: 'Lassen', d: () => 'Nichts geschieht.', go: () => 'Das Holz bleibt liegen.' }
    ]
  },
  wildpferde: {
    n: 'Wildpferde',
    when: 'any',
    need: X => X.raw('o') >= 2 && X.role('reiter') === 0,
    why: () => 'Pferde im Lager, keine Reiterei',
    ok: () => !!(evBasic(S.fac, 'reiter') || evBasic(S.fac, 'leicht')),
    t: () => 'Eine Herde Wildpferde grast am Waldrand. Mit Zaumzeug ließen sie sich einfangen.',
    o: [
      { n: 'Einreiten', d: () => `2 Pferde: ein Regiment ${evTN(evBasic(S.fac, 'reiter') || evBasic(S.fac, 'leicht'))} kommt in die Reserve.`, ok: () => !!(evBasic(S.fac, 'reiter') || evBasic(S.fac, 'leicht')), go: () => (evPay('o', 2), `${evNewU(evBasic(S.fac, 'reiter') || evBasic(S.fac, 'leicht'))} in der Reserve.`) },
      { n: 'Laufen lassen', d: () => 'Nichts geschieht.', go: () => 'Die Herde verschwindet im Staub.' }
    ]
  },
  pulverfass: {
    n: 'Das Pulverfass',
    when: 'any',
    need: X => X.raw('p') >= 2,
    why: () => 'Pulver im Lager',
    ok: () => evFoe().length > 0,
    t: () => 'Ein Sappeur schlägt vor, mit dem Pulver eine Mine unter dem Feindlager zu legen.',
    o: [
      { n: 'Mine legen', d: () => '2 Pulver: halb und halb Gegner −15 % LP – oder sie geht zu früh hoch (deine Regimenter −5 % LP).', go: () => (evPay('p', 2), pct(0.5) ? (evAll(evFoe(), 'hpP', -15), 'Ein Donnerschlag im Feindlager: −15 % LP.') : (evAll(evRegs(), 'hpP', -5), 'Zu früh gezündet: −5 % LP.')) },
      { n: 'Sicher lagern', d: () => 'Nichts geschieht.', go: () => 'Das Pulver bleibt trocken.' }
    ]
  },
  edel: {
    n: 'Ein Kenner',
    when: 'any',
    need: X => S.stash.some(s => s.type === 'st' && RES[s.k] && !RES[s.k].el && stQ(s) >= 4),
    why: () => 'Edler Rohstoff im Lager',
    t: () => 'Ein Edelsteinschleifer hat von deinem edlen Stein gehört und macht ein Angebot.',
    o: [
      { n: 'Verkaufen', d: () => 'Der edelste Rohstoff gegen zwei Element-Steine.', go: () => { const L = S.stash.filter(s => s.type === 'st' && RES[s.k] && !RES[s.k].el).sort((a, b) => stQ(b) - stQ(a)); S.stash.splice(S.stash.indexOf(L[0]), 1); return `Verkauft. Dafür: ${evGain(1, evElK())} und ${evGain(1, evElK())}.`; } },
      { n: 'Schleifen lassen', d: () => 'Gib 1 Rohstoff ab: der edelste wird noch besser (bis Güte 6).', ok: () => evRawN() >= 2, go: () => { const st = S.stash.filter(s => s.type === 'st' && RES[s.k] && !RES[s.k].el).sort((a, b) => stQ(b) - stQ(a))[0]; S.stash.splice(S.stash.indexOf(st), 1); evPayAny(1); S.stash.push(st); st.q = Math.min(6, stQ(st) + 1); return `Geschliffen: ${stName(st)}.`; } }
    ]
  }
});
