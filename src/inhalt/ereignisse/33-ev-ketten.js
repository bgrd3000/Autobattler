/* Autobattler · Ereignis-Ketten (Florens, 2.12.): Eine Wahl setzt einen Merker (S.evF), eine spätere Karte greift ihn
   auf. Folgekarten kommen frühestens eine Runde später (evAfter) und werden stark bevorzugt (w), damit die Geschichte
   weitergeht. Ketten: Der verwundete Bote, Die Karte im Stiefel (Teile der Schatzkarte, 33-treasure.js), Die fremde
   Krankheit, Der Wanderprediger, Die Hexe im Wald. Aufbau einer Karte: siehe 33-events.js. */
/* Gewicht der Folgekarten: seit „Das Spiel reagiert“ (Lager spiegelt den Draft, Ruf) haben andere Karten mehr Gewicht,
   20 reichte nicht mehr für „stark bevorzugt“ (gemessen 17 % statt 31–41 %) */
const EVKW = 40;
const evF = k => (S.evF || {})[k],
  evSetF = (k, v) => ((S.evF = S.evF || {})[k] = { v, r: S.round }),
  evDelF = k => S.evF && delete S.evF[k],
  /* Merker k mit Wert v gesetzt und seitdem mindestens n Runden vergangen */
  evAfter = (k, v, n = 1) => !!evF(k) && (v == null || evF(k).v === v) && S.round - evF(k).r >= n;
hookOn('newRun', () => (S.evF = {}));

Object.assign(EVT, {
  /* ── Der verwundete Bote ── */
  bote1: {
    n: 'Der verwundete Bote',
    when: 'any',
    ok: () => !evF('bote'),
    t: () => 'Am Wegrand liegt ein Bote in fremden Farben, einen Pfeil in der Schulter. Er umklammert eine versiegelte Tasche.',
    o: [
      { n: 'Pflegen', d: () => 'Gib 1 Kräuter ab. Wer weiß, wem er dient …', ok: () => evStone('u').length > 0, go: () => (evPay('u'), evSetF('bote', 'hilf'), 'Der Bote kommt durch und reitet davon. Er hat sich eure Farben gemerkt.') },
      { n: 'Ausrauben', d: () => '2 Rohstoffe aus seiner Tasche.', go: () => (evSetF('bote', 'raub'), `In der Tasche: ${evGain(2)}.`) },
      { n: 'Liegen lassen', d: () => 'Nichts geschieht.', go: () => (evSetF('bote', 'weg'), 'Ihr zieht weiter.') }
    ]
  },
  bote2: {
    n: 'Der Dank des Fürsten',
    when: 'any',
    w: EVKW,
    need: () => evAfter('bote', 'hilf'),
    why: () => 'Der verwundete Bote',
    t: () => 'Ein Reiter bringt Grüße: Der Bote, den ihr gerettet habt, diente einem Fürsten. Der zeigt sich dankbar.',
    o: [
      { n: 'Ein Geschenk', d: () => 'Ein Gegenstand der Güte 3.', go: () => (evSetF('bote', 'fertig'), `Geschenkt: ${evGiveRel(evRel('', 3), 3)}.`) },
      { n: 'Truppen', d: () => `Ein Regiment ${evTN(evBasic(S.fac))} in die Reserve.`, ok: () => !!evBasic(S.fac), go: () => (evSetF('bote', 'fertig'), `${evNeuSatz(evBasic(S.fac), 'stößt')} zu euch.`) }
    ]
  },
  bote3: {
    n: 'Die Rache des Fürsten',
    when: 'any',
    w: EVKW,
    need: () => evAfter('bote', 'raub'),
    why: () => 'Der verwundete Bote',
    t: () => 'Der Fürst hat erfahren, wer seinen Boten ausgeraubt hat. Er schickt Söldner hinter euch her.',
    o: [
      { n: 'Wiedergutmachung', d: () => 'Gib 3 Rohstoffe ab.', ok: () => evRawN() >= 3, go: () => (evPayAny(3), evSetF('bote', 'fertig'), 'Der Fürst nimmt das Geld und lässt euch ziehen.') },
      { n: 'Stellen', d: () => ewD.wnd(evRegs(), 20, 'Alle Regimenter') + ' (Scharmützel in der Nacht).', go: () => (ew.wnd(evRegs(), 20), evSetF('bote', 'fertig'), 'Die Söldner sind vertrieben – nicht ohne Wunden.') }
    ]
  },
  /* ── Die Karte im Stiefel (Schatzkarte) ── */
  karte1: {
    n: 'Die Karte im Stiefel',
    when: 'win',
    ok: () => !evF('karte') && (S.tmap || 0) < TMQ.need,
    t: () => 'Im Stiefel eines gefallenen Feindes steckt ein Stück Pergament: eine halbe Karte mit einem Drachen am Rand.',
    o: [
      { n: 'Behalten', d: () => 'Ein Teil der Schatzkarte.', go: () => (evSetF('karte', 'ja'), tmapGain(1)) },
      { n: 'Verbrennen', d: () => `Die Truppe glaubt nicht an Drachen – ihr bleibt auf festem Grund: ${ewD.route('stay')}.`, go: () => (ew.route('stay'), 'Das Pergament brennt.') }
    ]
  },
  karte2: {
    n: 'Der Kartograf',
    when: 'any',
    w: EVKW,
    need: () => evAfter('karte', 'ja') && (S.tmap || 0) < TMQ.need,
    why: () => 'Die Karte im Stiefel',
    t: () => 'Ein alter Kartograf erkennt das Pergament. Er weiß, wo das nächste Stück liegt – gegen Bezahlung.',
    o: [
      { n: 'Bezahlen', d: () => '3 Rohstoffe: ein Teil der Schatzkarte.', ok: () => evRawN() >= 3, go: () => (evPayAny(3), evSetF('karte', 'fertig'), tmapGain(1)) },
      { n: 'Selbst entschlüsseln', d: () => `Ein Teil der Schatzkarte, aber die Nacht über gerätselt: ${ewD.big(evRegs(), 'ini', -3, 'alle Regimenter')}.`, go: () => (ew.big(evRegs(), 'ini', -3), evSetF('karte', 'fertig'), tmapGain(1)) }
    ]
  },
  /* ── Die fremde Krankheit ── */
  krank1: {
    n: 'Die fremde Krankheit',
    when: 'any',
    ok: X => !evF('krank') && X.regs.length > 1,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `${gross(evDer(E.u))} ${evV(E.u, 'hat', 'haben')} Flecken auf der Haut. Niemand kennt diese Krankheit.`,
    o: [
      { n: 'Absondern', d: E => `${gross(evDer(E.u))} ${evV(E.u, 'beginnt', 'beginnen')} angeschlagen (−40 % LP) – aber die Krankheit bleibt bei ${evEs(E.u, 'd')}.`, go: E => (ew.wnd([evU(E.u)], 40), evSetF('krank', 'fertig'), 'Das Regiment lagert abseits. Die Flecken verblassen.') },
      { n: 'Nichts tun', d: () => 'Vielleicht geht es von allein vorbei …', go: () => (evSetF('krank', 'offen'), 'Ihr hofft das Beste.') }
    ]
  },
  krank2: {
    n: 'Die Seuche breitet sich aus',
    when: 'any',
    w: EVKW,
    need: () => evAfter('krank', 'offen'),
    why: () => 'Die fremde Krankheit',
    t: () => 'Die Flecken sind überall. Das ganze Lager hustet.',
    o: [
      { n: 'Heilkräuter verteilen', d: () => 'Gib 2 Kräuter ab.', ok: () => evStone('u').length >= 2, go: () => (evPay('u', 2), evSetF('krank', 'fertig'), 'Die Seuche ist gebrochen.') },
      { n: 'Durchstehen', d: () => ewD.wnd(evRegs(), 25, 'Alle Regimenter'), go: () => (ew.wnd(evRegs(), 25), evSetF('krank', 'fertig'), 'Geschwächt, aber am Leben.') }
    ]
  },
  /* ── Der Wanderprediger ── */
  pred1: {
    n: 'Der Wanderprediger',
    when: 'any',
    ok: () => !evF('pred'),
    t: () => 'Ein Prediger in Lumpen spricht am Feuer von einem heiligen Krieg. Die Männer hören gebannt zu.',
    o: [
      { n: 'Zuhören lassen', d: () => ewD.calm(evRegs(), 'Alle Regimenter'), go: () => (ew.calm(evRegs()), evSetF('pred', 'ja'), 'Seine Worte entflammen die Herzen.') },
      { n: 'Fortjagen', d: () => 'Nichts geschieht.', go: () => (evSetF('pred', 'nein'), 'Der Prediger zieht fluchend weiter.') }
    ]
  },
  pred2: {
    n: 'Ein Kreuzzug',
    when: 'any',
    w: EVKW,
    need: () => evAfter('pred', 'ja'),
    why: () => 'Der Wanderprediger',
    t: () => 'Der Prediger ist zurück – mit hundert Pilgern. Sie wollen mit euch in die Schlacht ziehen.',
    o: [
      { n: 'Mitnehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac))} in die Reserve; alle Regimenter +3 Angriff, beginnen aber angeschlagen (−15 % LP, Eiferer).`, ok: () => !!evBasic(S.fac), go: () => (evNewU(evBasic(S.fac)), ew.big(evRegs(), 'atk', 3), ew.wnd(evRegs(), 15), evSetF('pred', 'kreuz'), 'Die Eiferer schließen sich an.') },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => (evSetF('pred', 'fertig'), 'Die Pilger ziehen allein weiter.') }
    ]
  },
  pred3: {
    n: 'Der Märtyrer',
    when: 'any',
    w: EVKW,
    need: () => evAfter('pred', 'kreuz'),
    why: () => 'Der Wanderprediger',
    t: () => 'Der Prediger ist in der Schlacht gefallen. Wo er lag, wächst ein leuchtender Stein aus der Erde.',
    o: [
      { n: 'Den Stein nehmen', d: () => 'Ein Licht-Stein der Güte 2.', go: () => (evSetF('pred', 'fertig'), `Geborgen: ${evGain(1, 'L', 2)}.`) },
      { n: 'Ein Grabmal errichten', d: () => `Sein Grab ist ein Ort des Mutes: ${ewD.calm(evRegs(), 'alle Regimenter')}; ${ewD.fear(ewTop(evRegs(), 1))}.`, go: () => (ew.calm(evRegs()), ew.fear(ewTop(evRegs(), 1)), evSetF('pred', 'fertig'), 'Am Grab schwören sie, nicht zu weichen.') }
    ]
  },
  /* ── Die Hexe im Wald ── */
  hexe1: {
    n: 'Die Hexe im Wald',
    when: 'any',
    need: X => X.has('forest'),
    why: () => 'Wald',
    ok: () => !evF('hexe'),
    t: () => 'In einer Hütte aus Wurzeln wohnt eine alte Frau. Sie bietet einen Handel an: „Was du willst, jetzt. Bezahlen später.“',
    o: [
      { n: 'Handeln', d: () => 'Ein Element-Stein der Güte 3 – jetzt.', go: () => (evSetF('hexe', 'schuld'), `Sie gibt euch ${evGain(1, evElK(), 3)}. „Ich komme wieder.“`) },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => (evSetF('hexe', 'fertig'), 'Die Hütte ist am Morgen verschwunden.') }
    ]
  },
  hexe2: {
    n: 'Der Preis der Hexe',
    when: 'any',
    w: EVKW,
    need: () => evAfter('hexe', 'schuld', 2),
    why: () => 'Die Hexe im Wald',
    t: () => 'Die Hexe steht im Lager. „Zeit zu bezahlen.“',
    o: [
      { n: 'Bezahlen', d: () => 'Der edelste Rohstoff im Lager.', ok: () => evRawN() > 0, go: () => { const st = S.stash.filter(s => s.type === 'st' && !RES[s.k].el).sort((a, b) => stQ(b) - stQ(a))[0]; S.stash.splice(S.stash.indexOf(st), 1); evSetF('hexe', 'fertig'); return `Sie nimmt ${stName(st)} und verschwindet.`; } },
      { n: 'Verweigern', d: () => `Ein Fluch: ${ewD.wx('nebel')}; alle Regimenter −3 Initiative.`, go: () => (ew.wx('nebel'), ew.big(evRegs(), 'ini', -3), evSetF('hexe', 'fertig'), 'Ihr Fluch liegt auf dem Heer.') }
    ]
  }
});
