/* Autobattler · Große Story-Ereignisse (Florens, 6.12., Ideenliste Prio 19: „Große Story-Ereignisse, die ab und zu
   einen Feldzug komplett verändern: Invasion, Verfolgung, Suche, großer Konflikt“). Doc: claude/story.md
   Entschieden: höchstens eine Geschichte je Feldzug, frühestens ab Schlacht STORYQ.ab.
   - Ab Runde STORYQ.ab beginnt mit Wahrscheinlichkeit STORYQ.p je Runde eine der vier Geschichten (STORY). Sie hat
     drei Kapitel; jedes kommt als Ereignis zu Beginn einer Runde (ersetzt die gewöhnliche Karte), das nächste Kapitel
     eine Runde später. Manche Wahl beendet die Geschichte früher.
   - Solange eine Geschichte läuft, wirkt sie in jeder Schlacht (STORY[k].fx, Kopfzeile am Regiment nicht nötig –
     der Rundentext nennt sie).
   - Das letzte Kapitel kann eine Entscheidungsschlacht sein (stFinale): Sieg in dieser Runde bringt den großen Lohn,
     eine Niederlage einen kleinen Trost. Die Chronik erzählt die Geschichte.
   Neue Geschichte: Eintrag in STORY (n, ok, start(d), fx, kap = drei Karten-Ids) und die Karten in EVT. */

const STORYQ = { ab: 6, p: 0.3, lohnQ: 4 };
const stD = () => (S.story && S.story.d) || {},
  stFN = f => (FAC[f] ? FAC[f].n : 'ein fremdes Volk'),
  /* Volk im Satz (volkFall/prVolk): stN „die Zwerge“, stGen „der Zwerge“, stPr('für', f), stV Verbform nach Zahl */
  STFREMD = { n: 'ein fremdes Volk', g: 'eines fremden Volkes', d: 'einem fremden Volk', a: 'ein fremdes Volk' },
  stN = f => (FAC[f] ? volkFall(f, 'n') : STFREMD.n),
  stGen = f => (FAC[f] ? volkFall(f, 'g') : STFREMD.g),
  stPr = (p, f, fall) => (FAC[f] ? prVolk(p, f, fall) : prForm(p, STFREMD[prFall(p, fall)])),
  stV = (f, ez, mz) => (FAC[f] && volkPl(f) ? mz : ez),
  /* fremde Völker im Feldzug (KI-Heere), sonst alle anderen */
  stFremde = () => {
    const F = [...new Set((S.ai || []).map(a => a.fac).filter(f => f && f !== S.fac && FAC[f]))];
    return F.length >= 2 ? F : FK.filter(f => f !== S.fac);
  },
  stAn = () => !!(S && S.story && !S.story.ende),
  /* nächstes Kapitel / Ende */
  stWeiter = () => {
    S.story.st++;
    S.story.r = S.round;
  },
  stEnde = t => {
    S.story.ende = 1;
    if (t && typeof chronAdd === 'function') chronAdd('evt', t);
  },
  stG = (a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, STORY[S.story.k].n) : ''),
  /* Entscheidungsschlacht in dieser Runde */
  stFinale = (lohn, trost) => {
    S.story.fin = S.round;
    S.story.st = STORY[S.story.k].kap.length;
    S.story.r = S.round;
    S.story.lohn = lohn;
    S.story.trost = trost;
  };
const STORY = {
  inv: {
    n: 'Der Einfall',
    start: d => {
      const F = stFremde();
      d.f = F[rnd(F.length)];
    },
    /* die Eindringlinge sind hart, das eigene Heer verteidigt seine Heimat */
    fx: (u, b, side) => (side === 1 ? S.opp && S.opp.fac === stD().f && evBuf(b, { atk: 1 }) : evBuf(b, { ld: 1 })),
    lage: () => `Der Einfall: die Heere ${stGen(stD().f)} überrennen das Land – sie kämpfen mit +1 Angriff, deine Regimenter verteidigen (+1 Mut).`,
    kap: ['stInv1', 'stInv2', 'stInv3']
  },
  jagd: {
    n: 'Die Verfolgung',
    start: d => {
      const F = stFremde();
      d.f = F[rnd(F.length)];
    },
    /* gejagt: dein Heer ist gehetzt */
    fx: (u, b, side) => side === 0 && evBuf(b, { ini: 1, ld: -1 }),
    lage: () => `Die Verfolgung: ein Heer ${stGen(stD().f)} ist euch auf den Fersen – deine Regimenter gehetzt (+1 Initiative, −1 Mut).`,
    kap: ['stJagd1', 'stJagd2', 'stJagd3']
  },
  suche: {
    n: 'Die Suche',
    start: () => {},
    fx: null,
    lage: () => 'Die Suche: ihr folgt der Spur eines verschollenen Heiligtums.',
    kap: ['stSuche1', 'stSuche2', 'stSuche3']
  },
  krieg: {
    n: 'Der große Konflikt',
    ok: () => stFremde().length >= 2,
    start: d => {
      const F = stFremde().slice().sort(() => Math.random() - 0.5);
      [d.a, d.b] = F;
    },
    /* gegen die Feinde deiner Seite kämpft dein Heer entschlossener */
    fx: (u, b, side) => side === 0 && stD().x && S.opp && S.opp.fac === stD().y && evBuf(b, { atk: 1 }),
    lage: () =>
      stD().x
        ? `Der große Konflikt: ihr kämpft ${stPr('für', stD().x)} – ${stPr('gegen', stD().y)} +1 Angriff.`
        : `Der große Konflikt: ${stN(stD().a)} und ${stN(stD().b)} führen Krieg.`,
    kap: ['stKrieg1', 'stKrieg2', 'stKrieg3']
  }
};
/* Runde: Geschichte beginnen oder das nächste Kapitel zeigen (ersetzt die gewöhnliche Karte) */
hookOn('round', () => {
  if (!S || S.mp || mpOff('events') || !S.fac) return;
  /* eine fällige Folge (33-folgen.js) geht vor – Geschichte und Kapitel warten eine Runde */
  if (S.evt && /^fol_/.test(S.evt.id)) return;
  if (!S.story) {
    if (S.round < STORYQ.ab || Math.random() >= STORYQ.p) return;
    const K = Object.keys(STORY).filter(k => !STORY[k].ok || STORY[k].ok());
    if (!K.length) return;
    const k = K[rnd(K.length)],
      d = {};
    STORY[k].start(d);
    S.story = { k, st: 0, r: S.round - 1, d };
    if (typeof chronAdd === 'function') chronAdd('evt', `Eine große Geschichte beginnt: ${STORY[k].n}.`);
  }
  const G = S.story;
  if (G.ende) return;
  if (G.r < S.round && G.st < STORY[G.k].kap.length) {
    S.evt = { id: STORY[G.k].kap[G.st], why: `Große Geschichte · ${STORY[G.k].n} · Kapitel ${G.st + 1}/3` };
  }
  const m = STORY[G.k].lage();
  if (m) S.msg0 = `${S.msg0 || ''} <b>${m}</b>`;
});
/* in der Schlacht: Wirkung der laufenden Geschichte (nur eigenes Heer und der Gegner dieser Runde) */
EVB.push((u, b, side) => {
  if (!stAn() || S.mp || !STORY[S.story.k].fx || !u) return;
  if (side === 0 && !(S.units || []).includes(u)) return;
  if (side === 1 && !(S.opp && ((S.opp.units || []).includes(u) || (S.opp.army || []).includes(u)))) return;
  STORY[S.story.k].fx(u, b, side);
});
/* Entscheidungsschlacht: Lohn oder Trost */
hookOn('battle', r => {
  if (!stAn() || !r || S.story.fin !== S.round) return;
  const G = S.story,
    win = r.out === 'win',
    t = win ? G.lohn() : G.trost();
  S.story.fin = 0;
  stEnde(`${STORY[G.k].n}: ${win ? 'Die Entscheidungsschlacht ist gewonnen' : 'Die Entscheidungsschlacht ist verloren'}. ${t}`);
  S.msg = `${S.msg || ''} <b>${STORY[G.k].n}:</b> ${t}`;
});
hookOn('newRun', () => {
  S.story = null;
});
/* Lohn: Gegenstand hoher Güte ins Lager */
const stRel = (q = STORYQ.lohnQ, sl = '') => {
  const r = evRel(sl, q);
  return r ? evGiveRel(r, q) : evGain(3);
};
/* Kapitel: nur als Zwangskarte (need: nie über die gewöhnliche Ziehung) */
const stKarte = K => Object.assign({ when: 'any', need: () => false }, K);
Object.assign(EVT, {
  /* ── Der Einfall ── */
  stInv1: stKarte({
    n: 'Kunde vom Einfall',
    t: () => `Rauch am Horizont, Flüchtlinge auf allen Wegen: Die Heere ${stGen(stD().f)} sind ins Land eingefallen. Wer sich ihnen nicht stellt, wird überrannt.`,
    o: [
      { n: 'Sich ihnen entgegenstellen', d: () => 'Die Geschichte geht weiter. Solange sie dauert: Eindringlinge +1 Angriff, deine Regimenter +1 Mut. Ehre +1.', go: () => (stWeiter(), stG('eh', 1), 'Ihr wendet euch dem Rauch zu.') },
      { n: 'Das Land räumen', d: () => `${ewD.route('bio', ewNb()[0])}; 2 Rohstoffe bleiben zurück. Die Geschichte endet.`, go: () => (ew.route('bio', ewNb()[0]), evPayAny(Math.min(2, evRawN())), stEnde('Das Heer wich dem Einfall aus.'), 'Ihr zieht ab, bevor die Eindringlinge kommen.') }
    ]
  }),
  stInv2: stKarte({
    n: 'Das Land steht auf',
    t: () => `Die Dörfer bitten um Schutz ${stPr('vor', stD().f, 'd')}. Manche Bauern wollen kämpfen, andere wollen verhandeln.`,
    o: [
      { n: 'Die Bauern bewaffnen', d: () => `${ewD.merc(evBasic(S.fac))}. Ordnung +1.`, ok: () => !!evBasic(S.fac), go: () => (ew.merc(evBasic(S.fac)), stWeiter(), stG('or', 1), 'Mistgabeln und Sensen – aber sie stehen.') },
      { n: 'Mit den Eindringlingen verhandeln', d: () => `2 Rohstoffe: ${ewD.out(1)}. List +1.`, ok: () => evRawN() >= 2 && evFoe().length > 1, go: () => (evPayAny(2), ew.out(1), stWeiter(), stG('eh', -1), 'Ein Hauptmann der Eindringlinge nimmt das Gold – und bleibt der Schlacht fern.') }
    ]
  }),
  stInv3: stKarte({
    n: 'Die Entscheidungsschlacht',
    t: () => `Das Hauptheer ${stGen(stD().f)} steht vor euch. Siegt ihr heute, ist der Einfall gebrochen.`,
    o: [
      {
        n: 'Zur Schlacht!',
        d: () => `Sieg in dieser Schlacht: ein Gegenstand der Güte ${STORYQ.lohnQ} und Ruf bei den Völkern. Niederlage: das Land ist verloren.`,
        go: () => (
          stFinale(
            () => `Der Einfall ist gebrochen! Das Land dankt es euch: ${stRel()}.${typeof rufAdd === 'function' ? ' ' + rufAdd(2, 'Befreier') : ''}`,
            () => `Das Land fällt ${stPr('an', stD().f, 'a')}. Ein paar Getreue bringen euch ${evGain(1)}.`
          ),
          'Die Banner werden entrollt.'
        )
      }
    ]
  }),
  /* ── Die Verfolgung ── */
  stJagd1: stKarte({
    n: 'Spuren eines Riesenheeres',
    t: () => `Eure Späher kommen bleich zurück: Ein Heer ${stGen(stD().f)}, dreimal so groß wie eures, folgt euren Spuren.`,
    o: [
      { n: 'Fliehen', d: () => `${ewD.route('four')}; alle Regimenter beginnen erschöpft (−10 % LP). Die Jagd geht weiter.`, go: () => (ew.route('four'), ew.wnd(evRegs(), 10), stWeiter(), 'Ihr marschiert die Nacht durch.') },
      { n: 'Sie stellen', d: () => 'Die Entscheidungsschlacht kommt sofort (nächstes Kapitel überspringen). Ehre +2.', go: () => ((S.story.st = 2), (S.story.r = S.round), stG('eh', 2), 'Ihr dreht um. Der Jäger wird zum Gejagten – oder ihr fallt.') }
    ]
  }),
  stJagd2: stKarte({
    n: 'Der Jäger holt auf',
    t: () => `Die Vorhut ${stGen(stD().f)} ist nur noch einen Tagesmarsch entfernt.`,
    o: [
      { n: 'Brücken abbrechen', d: () => `${ewD.terr('swamp', 'foe')}; 1 Rohstoff. List +1.`, go: () => (ew.terr('swamp', 'foe'), evGain(1), stWeiter(), stG('eh', -1), 'Hinter euch brennen die Brücken.') },
      { n: 'Eine Nachhut zurücklassen', d: () => `${ewD.wnd(ewLow(evRegs(), 1), 50)}; dafür ${ewD.out(1)}. Ehre +1.`, ok: () => evRegs().length > 1 && evFoe().length > 1, go: () => (ew.wnd(ewLow(evRegs(), 1), 50), ew.out(1), stWeiter(), stG('eh', 1), 'Die Nachhut hält die Brücke. Lange.') }
    ]
  }),
  stJagd3: stKarte({
    n: 'Gestellt',
    t: () => `Es gibt keinen Weg mehr. Das Heer ${stGen(stD().f)} steht vor euch.`,
    o: [
      {
        n: 'Kämpfen bis zuletzt',
        d: () => `Sieg in dieser Schlacht: die Jagd ist vorbei, ein Gegenstand der Güte ${STORYQ.lohnQ + 1}. Niederlage: ihr entkommt mit knapper Not.`,
        go: () => (
          stFinale(
            () => `Der Jäger ist geschlagen! In seinem Lager findet ihr ${stRel(STORYQ.lohnQ + 1)}.`,
            () => 'Ihr entkommt in der Nacht. Die Jagd ist vorbei – aber ihr habt sie nicht gewonnen.'
          ),
          'Rücken an Rücken.'
        )
      }
    ]
  }),
  /* ── Die Suche ── */
  stSuche1: stKarte({
    n: 'Ein Fragment',
    t: () => 'Zwischen den Gefallenen liegt eine Tafel aus fremdem Stein. Sie zeigt den Weg zu einem verschollenen Heiligtum.',
    o: [
      { n: 'Der Spur folgen', d: () => `${ewD.route('site')}. Die Suche beginnt.`, go: () => (ew.route('site'), stWeiter(), 'Ihr folgt der Tafel.') },
      { n: 'Die Tafel verkaufen', d: () => '2 Rohstoffe. Die Geschichte endet. Gier +1.', go: () => (stEnde('Das Heer verkaufte die Tafel zum Heiligtum.'), stG('gi', -1), `Ein Händler zahlt: ${evGain(2)}.`) }
    ]
  }),
  stSuche2: stKarte({
    n: 'Der Hüter',
    t: () => 'Am Weg zum Heiligtum steht ein Hüter aus Stein. Er fragt nach einem Rätsel – oder nach dem Schwert.',
    o: [
      { n: 'Das Rätsel lösen', d: () => '1 Arkan (oder 2 Rohstoffe). Wissen +2.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), stWeiter(), stG('gl', -2), 'Der Hüter tritt zur Seite.') },
      { n: 'Ihn bezwingen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)}. Ehre +1.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 30), stWeiter(), stG('eh', 1), 'Der Hüter zerfällt – und hat sich gewehrt.') }
    ]
  }),
  stSuche3: stKarte({
    n: 'Das Heiligtum',
    t: () => 'Am Ende des Weges: ein Tempel, halb im Fels. Auf dem Altar liegt, was ihr gesucht habt.',
    o: [
      { n: 'Es weihen', d: () => `Ein Gegenstand der Güte ${STORYQ.lohnQ + 1}. Glaube +2.`, go: () => (stEnde('Das Heer fand das Heiligtum und weihte seinen Schatz.'), stG('gl', 2), `Ihr nehmt ${stRel(STORYQ.lohnQ + 1)}.`) },
      { n: 'Es studieren', d: () => `Ein Gegenstand der Güte ${STORYQ.lohnQ} und 2 Arkan. Wissen +2.`, go: () => (stEnde('Das Heer fand das Heiligtum und studierte seinen Schatz.'), stG('gl', -2), `Ihr nehmt ${stRel()} und ${evGain(2, 'a')}.`) }
    ]
  }),
  /* ── Der große Konflikt ── */
  stKrieg1: stKarte({
    n: 'Krieg im Land',
    t: () => `${gross(stN(stD().a))} und ${stN(stD().b)} führen Krieg. Beide schicken Gesandte – und erwarten, dass ihr euch entscheidet.`,
    o: [
      { n: 'Für die erste Seite', d: () => `Ihr kämpft ${stPr('für', stD().a)}: Ruf dort +2, ${stPr('bei', stD().b)} −2.`, go: () => (Object.assign(stD(), { x: stD().a, y: stD().b }), typeof vrAdd === 'function' && (vrAdd(stD().x, 2, 'Waffenbrüder'), vrAdd(stD().y, -2, 'Feinde')), stWeiter(), `Ihr zieht ${stPr('für', stD().x)} in den Krieg.`) },
      { n: 'Für die zweite Seite', d: () => `Ihr kämpft ${stPr('für', stD().b)}: Ruf dort +2, ${stPr('bei', stD().a)} −2.`, go: () => (Object.assign(stD(), { x: stD().b, y: stD().a }), typeof vrAdd === 'function' && (vrAdd(stD().x, 2, 'Waffenbrüder'), vrAdd(stD().y, -2, 'Feinde')), stWeiter(), `Ihr zieht ${stPr('für', stD().x)} in den Krieg.`) },
      { n: 'Neutral bleiben', d: () => '1 Rohstoff von jeder Seite. Die Geschichte endet. List +1.', go: () => (stEnde('Das Heer blieb im großen Konflikt neutral.'), stG('eh', -1), `Beide Seiten zahlen für eure Ruhe: ${evGain(2)}.`) }
    ]
  }),
  stKrieg2: stKarte({
    n: 'Waffenbrüder',
    t: () => `${gross(stN(stD().x))} ${stV(stD().x, 'schickt', 'schicken')} Truppen zu euch. Die Hauptleute wollen wissen, wie ihr Krieg führt.`,
    o: [
      { n: 'Seite an Seite', d: () => `${ewD.merc(evBasic(stD().x) || evBasic(S.fac))}. Ordnung +1.`, go: () => (ew.merc(evBasic(stD().x) || evBasic(S.fac)), stWeiter(), stG('or', 1), 'Fremde Banner neben euren.') },
      { n: 'Ihre Vorräte teilen', d: () => '3 Rohstoffe. Gier +1.', go: () => (stWeiter(), stG('gi', -1), `Die Verbündeten teilen: ${evGain(3)}.`) }
    ]
  }),
  stKrieg3: stKarte({
    n: 'Die Wende des Krieges',
    t: () => `Die Heere ${stGen(stD().y)} sammeln sich zur letzten Schlacht. Ihr steht in der ersten Reihe.`,
    o: [
      {
        n: 'Die Schlacht schlagen',
        d: () => `Sieg in dieser Schlacht: ${stN(stD().x)} ${stV(stD().x, 'schließt', 'schließen')} ein Bündnis mit euch und ${stV(stD().x, 'schenkt', 'schenken')} euch ein Regiment. Niederlage: der Krieg zieht ohne euch weiter.`,
        go: () => (
          stFinale(
            () => {
              const x = stD().x;
              if (typeof vrAdd === 'function') vrAdd(x, 3, 'Sieg im Krieg');
              if (typeof VRQ !== 'undefined' && typeof vrV === 'function' && vrV(x) >= VRQ.bund) S.vrBund = x;
              const t = evBasic(x);
              return `${gross(stN(x))} ${stV(x, 'feiert', 'feiern')} euch.${t ? ` ${evNeuSatz(t, 'bleibt')} für immer bei euch.` : ''}${S.vrBund === x ? ` Ihr seid nun ${stPr('mit', x)} verbündet.` : ''}`;
            },
            () => `Der Krieg geht weiter – ohne euch. ${gross(stN(stD().x))} ${stV(stD().x, 'vergisst', 'vergessen')} euch nicht: ${evGain(1)}.`
          ),
          'Die Hörner rufen.'
        )
      }
    ]
  })
});
REAKX.push(
  () =>
    `<b>Große Geschichten:</b> Höchstens einmal je Feldzug, frühestens ab Schlacht ${STORYQ.ab}, erfasst eine große Geschichte dein Heer – ein Einfall, eine Verfolgung, eine Suche oder ein Krieg zweier Völker. Sie hat drei Kapitel, wirkt in jeder Schlacht, solange sie dauert, und endet oft in einer Entscheidungsschlacht mit großem Lohn.`
);
