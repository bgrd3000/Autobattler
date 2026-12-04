/* Autobattler · Begegnungen mit den Gefährten (33-gefaehrten.js; Florens, 2.12., 22:26). Je Gefährte eine
   Ereignis-Karte, solange er noch nicht bei dir dient und kein feindliches Heer führt: Eine Wahl wirbt ihn als Helden
   an (mit Artefakt), die andere bringt eine Wirkung aus 33-ev-wirkung.js. Neue Begegnung = Eintrag in EVT mit
   ok: gefOk('<Held>') und gefJoin('<Held>') in der Wahl. */
const gefOk = c => !!HERO[c] && !heroFound().includes(c) && !heroLeads(c),
  gefN = c => HERO[c].n.split(' ')[0],
  /* der Gefährte schließt sich an: Held mit Artefakt, Glückwunsch-Fenster nach dem Ereignis */
  gefJoin = c => {
    const g = heroGrant(c, 'me');
    S.heroNew = { c, src: 'evt', rep: g ? g.rep : '' };
    ewLog('heer', `<b>${heroName(c)}</b> schließt sich an (Held, Artefakt „${HERO[c].art[1]}“)`);
    return `${gefN(c)} schließt sich euch an.`;
  },
  gefJoinD = c => `${heroName(c)} schließt sich als Held an – samt Artefakt „${HERO[c].art[1]}“.`;
HSRC.evt = 'ist euch unterwegs begegnet und hat sich angeschlossen';
Object.assign(EVT, {
  gefMT: {
    n: 'Faustkampf am Dorfbrunnen',
    when: 'any',
    ok: () => gefOk('wMT'),
    why: () => 'Malte Eisenfaust',
    t: () => 'Ein breitschultriger Kerl hat schon drei deiner Leute in den Brunnen geworfen. „Malte“, sagt er und reibt sich die Fäuste. „Wer von euch traut sich?“',
    o: [
      { n: 'Gegen ihn antreten', d: () => `Halb und halb: ${gefJoinD('wMT')} – oder er schlägt deinen Besten: ${ewD.wnd(ewTop(evRegs(), 1), 40)}.`, go: () => (pct(0.5) ? gefJoin('wMT') : (ew.wnd(ewTop(evRegs(), 1), 40), 'Malte gewinnt, grinst und zieht weiter.')) },
      { n: 'Ihn für eine Schlacht anheuern', d: () => `1 Rohstoff: Malte führt eure Vorhut – ${ewD.big(ewTop(evRegs(), 1), 'atk', 4)}, und es verbreitet Furcht.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.big(ewTop(evRegs(), 1), 'atk', 4), ew.fear(ewTop(evRegs(), 1)), 'Malte stellt sich in die erste Reihe.') }
    ]
  },
  gefRE: {
    n: 'Tintenfinger am Wegrand',
    when: 'any',
    ok: () => gefOk('wRE'),
    why: () => 'René Weitblick',
    t: () => 'Am Wegrand sitzt ein Mann mit Tintenfingern über einer halbfertigen Karte. René heißt er, und er kennt Pfade, die auf keiner anderen Karte stehen.',
    o: [
      { n: 'Ihn mitnehmen', d: () => `2 Rohstoffe für seine Ausrüstung: ${gefJoinD('wRE')}`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), gefJoin('wRE')) },
      { n: 'Eine Karte kaufen', d: () => `1 Rohstoff: ${ewD.route('site')}.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.route('site'), 'René zeichnet euch einen Ort ein, den nur er kennt.') }
    ]
  },
  gefMH: {
    n: 'Feuerwerk in der Nacht',
    when: 'any',
    ok: () => gefOk('wMH'),
    why: () => 'Mathis Funkenschlag',
    t: () => 'Ein Knall, ein Lichtregen über dem Lager – und ein rußgeschwärzter Mann ohne Augenbrauen, der sich entschuldigt. „Mathis. Feuerwerker. Das war nur die Probe.“',
    o: [
      { n: 'Ihn anwerben', d: () => `1 Pulver (oder 2 Rohstoffe): ${gefJoinD('wMH')}`, ok: () => evStone('p').length > 0 || evRawN() >= 2, go: () => (evStone('p').length ? evPay('p') : evPayAny(2), gefJoin('wMH')) },
      { n: 'Das feindliche Lager anzünden lassen', d: () => `1 Rohstoff: alle Regimenter des Gegners beginnen angeschlagen (−20 % LP).`, ok: () => evRawN() > 0 && evFoe().length > 0, go: () => (evPayAny(1), ew.wnd(evFoe(), 20), 'Am Horizont brennt das feindliche Lager. Mathis winkt zum Abschied.') }
    ]
  },
  gefPH: {
    n: 'Der Mann auf der Brücke',
    when: 'any',
    ok: () => gefOk('wPH'),
    why: () => 'Philipp Hammerstein',
    t: () => 'Auf einer schmalen Brücke hält ein einzelner Schildträger eine Bande Plünderer auf. Er heißt Philipp, und er weicht keinen Schritt.',
    o: [
      { n: 'Ihm zu Hilfe eilen', d: () => `${gefJoinD('wPH')} Aber der Kampf kostet: ${ewD.wnd(ewLow(evRegs(), 2), 25)}.`, go: () => (ew.wnd(ewLow(evRegs(), 2), 25), gefJoin('wPH')) },
      { n: 'Von ihm lernen', d: () => `Philipp zeigt euch, wie man Stellungen baut: ${ewD.terr('fort', 'me')}.`, go: () => (ew.terr('fort', 'me'), 'Philipp nickt nur und wendet sich wieder den Plünderern zu.') }
    ]
  },
  gefKV: {
    n: 'Wolfsgeheul',
    when: 'any',
    need: X => X.bio === 'winter' || X.bio === 'heide' || X.has('forest') || /Wald|Hain|Forst/.test(X.n),
    ok: () => gefOk('wKV'),
    why: () => 'Kevin Wolfsblut',
    t: () => 'Nachts streicht etwas um das Lager. Am Morgen sitzt ein Mann im Wolfsfell am Feuer und isst eure Vorräte. „Kevin“, knurrt er. „Ihr habt gutes Fleisch.“',
    o: [
      { n: 'Ihm mehr anbieten', d: () => `1 Leder oder Knochen: ${gefJoinD('wKV')}`, ok: () => evStone('l').length + evStone('c').length > 0, go: () => (evPay(evStone('l').length ? 'l' : 'c'), gefJoin('wKV')) },
      { n: 'Ihn jagen lassen', d: () => `Er streift durch das feindliche Lager: ${ewD.out(1)}.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), 'Kevin verschwindet im Wald. Im feindlichen Lager heult es die ganze Nacht.') }
    ]
  },
  gefSI: {
    n: 'Die Heilerin der Straße',
    when: 'any',
    w: 2,
    ok: () => gefOk('wSI'),
    why: () => 'Silvia Lichtweberin',
    t: () => 'Zwischen euren Verwundeten kniet eine Frau, die niemand gerufen hat. Ihre Verbände leuchten schwach. „Silvia“, sagt sie, ohne aufzusehen. „Haltet ihn fest.“',
    o: [
      { n: 'Sie bitten zu bleiben', d: () => gefJoinD('wSI'), go: () => gefJoin('wSI') },
      { n: 'Sie arbeiten lassen', d: () => ewD.big(evRegs(), 'hpP', 25, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'hpP', 25), 'Am Morgen ist Silvia fort. Die Wunden sind verheilt.') }
    ]
  },
  gefMC: {
    n: 'Das Rabenbanner',
    when: 'win',
    ok: () => gefOk('wMC'),
    why: () => 'Marcus Rabenbanner',
    t: () => 'Nach eurem Sieg tritt ein Mann mit einem zerfetzten schwarzen Banner vor euch. Raben sitzen auf der Stange. „Marcus. Mein Heer ist tot. Ist eures es wert, dass ich ihm folge?“',
    o: [
      { n: 'Ihm Ehre erweisen', d: () => gefJoinD('wMC'), go: () => gefJoin('wMC') },
      { n: 'Das Banner borgen', d: () => `Für eine Schlacht weht das Rabenbanner über euch: ${ewD.calm(evRegs(), 'alle Regimenter')}.`, go: () => (ew.calm(evRegs()), 'Marcus leiht euch sein Banner – nur dieses eine Mal.') }
    ]
  },
  gefFR: {
    n: 'Sterne über dem Lager',
    when: 'any',
    ok: () => gefOk('wFR'),
    why: () => 'Frederick Sternenruf',
    t: () => 'Ein Mann mit Sternenstab misst den Nachthimmel über eurem Lager aus. „Frederick“, stellt er sich vor. „Eure Sterne stehen interessant. Sehr interessant.“',
    o: [
      { n: 'Ihn in den Rat holen', d: () => `1 Arkan (oder 2 Rohstoffe): ${gefJoinD('wFR')}`, ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), gefJoin('wFR')) },
      { n: 'Die Sterne befragen', d: () => `${ewD.route('four')}; und der Himmel bleibt klar: ${ewD.wx('klar')}.`, go: () => (ew.route('four'), ew.wx('klar'), 'Frederick zeigt euch den Weg – und verschwindet mit dem Morgengrauen.') }
    ]
  },
  /* Florens, 4.12., 22:23: Florens, Quarto, Berthold */
  gefFL: {
    n: 'Der Wall über Nacht',
    when: 'any',
    ok: () => gefOk('wFL'),
    why: () => 'Florens Steinsetzer',
    t: () => 'Am Morgen steht um euer Lager ein Wall, den gestern noch niemand gebaut hatte. Davor sitzt ein staubiger Mann mit Senkblei. „Florens. Euer Lager war schief.“',
    o: [
      { n: 'Ihn als Baumeister gewinnen', d: () => `2 Rohstoffe für Werkzeug: ${gefJoinD('wFL')}`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), gefJoin('wFL')) },
      { n: 'Schanzen bauen lassen', d: () => `Florens baut euch Stellungen: ${ewD.terr('fort', 'me')}.`, go: () => (ew.terr('fort', 'me'), 'Florens klopft den letzten Stein fest und wandert weiter.') }
    ]
  },
  gefQU: {
    n: 'Der Mann mit dem Bauchladen',
    when: 'any',
    ok: () => gefOk('wQU'),
    why: () => 'Quarto Allerlei',
    t: () => 'Ein Mann mit einem Bauchladen voller Krimskrams flickt einen Stiefel, rührt den Kessel um und erklärt nebenbei einem Schützen, wie man zielt. „Quarto. Ich kann alles – ein bisschen.“',
    o: [
      { n: 'Ihn mitnehmen', d: () => `1 Silber (oder 2 Rohstoffe): ${gefJoinD('wQU')}`, ok: () => evStone('s').length > 0 || evRawN() >= 2, go: () => (evStone('s').length ? evPay('s') : evPayAny(2), gefJoin('wQU')) },
      { n: 'Überall ein wenig helfen lassen', d: () => `1 Rohstoff: Quarto geht von Zelt zu Zelt – ${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.big(evRegs(), 'hpP', 20), 'Quarto hat geflickt, gekocht und getröstet – und ist am Morgen fort.') }
    ]
  },
  gefBE: {
    n: 'Das schwarze Buch',
    when: 'any',
    ok: () => gefOk('wBE'),
    why: () => 'Berthold Schwarzwort',
    t: () => 'Am Rand des Lagers brennt ein Feuer mit grünlicher Flamme. Ein hagerer Mann blättert in einem Buch, dessen Seiten flüstern. „Berthold“, sagt er lächelnd. „Ich kann euch helfen. Fragt nur nicht, wie.“',
    o: [
      { n: 'Den Pakt schließen', d: () => `1 Arkan (oder 2 Rohstoffe): ${gefJoinD('wBE')}`, ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), gefJoin('wBE')) },
      { n: 'Einen Fluch kaufen', d: () => `Der Gegner beginnt angeschlagen (−20 % LP) – doch eure Männer fürchten den Hexer: ${ewD.big(evRegs(), 'ld', -2, 'alle Regimenter')}.`, ok: () => evFoe().length > 0, go: () => (ew.wnd(evFoe(), 20), ew.big(evRegs(), 'ld', -2), 'Berthold flüstert drei Worte ins Feuer. Am Horizont schreit jemand.') }
    ]
  }
});
