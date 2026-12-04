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
    n: 'Würfel im Staub',
    when: 'any',
    ok: () => gefOk('wRE'),
    why: () => 'René Würfelglück',
    t: () => 'Am Lagerfeuer würfelt ein Mann gegen deine Wachen – und gewinnt jede Runde. „René“, sagt er und lässt die Würfel klappern. „Spielen wir um etwas Größeres?“',
    o: [
      { n: 'Um ihn würfeln', d: () => `2 Rohstoffe als Einsatz. Halb und halb: ${gefJoinD('wRE')} – oder er streicht den Einsatz ein.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), pct(0.5) ? gefJoin('wRE') : 'René grinst, steckt den Einsatz ein und zieht weiter.') },
      { n: 'Ihn für euch spielen lassen', d: () => `1 Rohstoff: René gewinnt beim Würfeln eine Karte – ${ewD.route('site')}.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.route('site'), 'René kommt mit einer Karte zurück, die nicht ihm gehörte.') }
    ]
  },
  gefMH: {
    n: 'Der Fehdehandschuh',
    when: 'any',
    ok: () => gefOk('wMH'),
    why: () => 'Mathis Fehdehandschuh',
    t: () => 'Ein eiserner Handschuh landet vor deinen Füßen. „Mathis“, ruft ein Mann mit gezogener Klinge. „Ich fordere euer bestes Regiment heraus. Jetzt.“',
    o: [
      { n: 'Die Herausforderung annehmen', d: () => `${gefJoinD('wMH')} Aber er kämpft hart: ${ewD.wnd(ewTop(evRegs(), 1), 25)}.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 25), gefJoin('wMH')) },
      { n: 'Ihn den Feind herausfordern lassen', d: () => `1 Rohstoff: alle Regimenter des Gegners beginnen angeschlagen (−20 % LP).`, ok: () => evRawN() > 0 && evFoe().length > 0, go: () => (evPayAny(1), ew.wnd(evFoe(), 20), 'Mathis reitet zum feindlichen Lager. Was er dort gefordert hat, hört man bis hierher.') }
    ]
  },
  gefPH: {
    n: 'Der Mann auf dem Stein',
    when: 'any',
    ok: () => gefOk('wPH'),
    why: () => 'Philipp Grübelstein',
    t: () => 'Seit Stunden sitzt ein Mann reglos auf einem Stein am Weg. Als ihr vorbeizieht, sagt er: „Philipp. Ich habe über eure nächste Schlacht nachgedacht. Ihr verliert sie – es sei denn …“',
    o: [
      { n: 'Ihn mitnehmen', d: () => `1 Arkan (oder 2 Rohstoffe) für Papier und Tinte: ${gefJoinD('wPH')}`, ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), gefJoin('wPH')) },
      { n: 'Seinen Plan übernehmen', d: () => `${ewD.route('four')}.`, go: () => (ew.route('four'), 'Philipp nickt, als hätte er es gewusst, und versinkt wieder in Gedanken.') }
    ]
  },
  gefKV: {
    n: 'Einspruch!',
    when: 'any',
    ok: () => gefOk('wKV'),
    why: () => 'Kevin Paragraf',
    t: () => 'Ein Mann mit einem zerlesenen Regelbuch hält eure Marschkolonne an. „Kevin. Seite 47, Absatz 3: So dürft ihr nicht aufstellen. Aber ich hätte da eine Lücke …“',
    o: [
      { n: 'Ihn als Berater anstellen', d: () => `1 Silber (oder 2 Rohstoffe): ${gefJoinD('wKV')}`, ok: () => evStone('s').length > 0 || evRawN() >= 2, go: () => (evStone('s').length ? evPay('s') : evPayAny(2), gefJoin('wKV')) },
      { n: 'Eine Lücke in den Regeln suchen lassen', d: () => `Kevin findet eine: ${ewD.out(1)}.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), 'Kevin klappt das Buch zu. „Steht so drin. Seite 112.“') }
    ]
  },
  gefSI: {
    n: 'Die Malerin der Schatten',
    when: 'any',
    w: 2,
    ok: () => gefOk('wSI'),
    why: () => 'Silvia Nachtpinsel',
    t: () => 'Zwischen den Zelten steht eine Dunkelelfe vor einer Leinwand und malt eure Truppen – düsterer und prächtiger, als sie sind. „Silvia“, sagt sie, ohne aufzusehen. „Haltet still.“',
    o: [
      { n: 'Sie bitten zu bleiben', d: () => gefJoinD('wSI'), go: () => gefJoin('wSI') },
      { n: 'Ein Schlachtenbild malen lassen', d: () => `Die Männer sehen sich als Helden: ${ewD.calm(evRegs(), 'alle Regimenter')}.`, go: () => (ew.calm(evRegs()), 'Am Morgen ist Silvia fort. Das Bild hängt im Feldherrenzelt.') }
    ]
  },
  gefMC: {
    n: 'Das Gutachten',
    when: 'any',
    ok: () => gefOk('wMC'),
    why: () => 'Marcus Kennerblick',
    t: () => 'Ein Mann geht eure Reihen ab, prüft Klingen, zählt Pfeile und schüttelt den Kopf. „Marcus. Ich bin Experte. Darf ich etwas anmerken? Eigentlich: alles.“',
    o: [
      { n: 'Ihn einstellen', d: () => gefJoinD('wMC'), go: () => gefJoin('wMC') },
      { n: 'Ein Gutachten erstellen lassen', d: () => `1 Rohstoff: er richtet die Waffen – ${ewD.big(ewTop(evRegs(), 2), 'atk', 3)}.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.big(ewTop(evRegs(), 2), 'atk', 3), 'Marcus reicht ein Gutachten von vierzig Seiten ein und geht.') }
    ]
  },
  gefFR: {
    n: 'Der Läufer in der Nacht',
    when: 'any',
    ok: () => gefOk('wFR'),
    why: () => 'Frederick Ohnerast',
    t: () => 'Mitten in der Nacht läuft ein Mann zum dritten Mal um euer Lager, einen Verwundeten auf dem Rücken. „Frederick. Ich werde nicht müde. Nie.“',
    o: [
      { n: 'Ihn mitnehmen', d: () => `1 Leder (oder 2 Rohstoffe) für neue Stiefel: ${gefJoinD('wFR')}`, ok: () => evStone('l').length > 0 || evRawN() >= 2, go: () => (evStone('l').length ? evPay('l') : evPayAny(2), gefJoin('wFR')) },
      { n: 'Mit ihm marschieren', d: () => ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ini', 2), 'Frederick treibt euch durch die Nacht. Am Morgen seid ihr vor dem Feind da.') }
    ]
  },
  gefFL: {
    n: 'Der Weltenbauer',
    when: 'any',
    ok: () => gefOk('wFL'),
    why: () => 'Florens Weltenbauer',
    t: () => 'Für einen Augenblick steht die Welt still. Ein Mann mit Feder und Pergament tritt aus dem Nichts, streicht einen Fluss durch und zeichnet einen Hügel hinein. „Florens. Ich habe diese Welt gebaut – und ich arbeite noch daran.“',
    o: [
      { n: 'Ihn bitten mitzukommen', d: () => `1 Arkan (oder 2 Rohstoffe): ${gefJoinD('wFL')}`, ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), gefJoin('wFL')) },
      { n: 'Die Welt umschreiben lassen', d: () => `${ewD.route('four')}; und der Himmel bleibt klar: ${ewD.wx('klar')}.`, go: () => (ew.route('four'), ew.wx('klar'), 'Florens setzt einen Punkt hinter den Satz – und ist verschwunden.') }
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
  },
  gefGE: {
    n: 'Der Chronist',
    when: 'any',
    ok: () => gefOk('wGE'),
    why: () => 'Georg Tintenfass',
    t: () => 'Ein Mann mit Tintenfass am Gürtel schreibt jedes Wort mit, das im Lager fällt. „Georg. Ich schreibe die Chronik dieses Feldzugs. Gebt mir einen Grund, euch gut aussehen zu lassen.“',
    o: [
      { n: 'Ihn in den Tross aufnehmen', d: () => gefJoinD('wGE'), go: () => gefJoin('wGE') },
      { n: 'Eure Taten vorlesen lassen', d: () => `Die Männer hören von ihren Siegen: ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}.`, go: () => (ew.big(evRegs(), 'ld', 2), 'Georg klappt die Chronik zu. „Das nächste Kapitel schreibt ihr.“') }
    ]
  },
  gefNI: {
    n: 'Keine Zeit!',
    when: 'any',
    ok: () => gefOk('wNI'),
    why: () => 'Nils Eilig',
    t: () => 'Ein Mann hastet durch das Lager, drei Briefe in der Hand, einen zwischen den Zähnen. „Nils. Keine Zeit. Wirklich keine Zeit. Was braucht ihr?“',
    o: [
      { n: 'Ihn trotzdem gewinnen', d: () => `1 Silber (oder 2 Rohstoffe) – er hat ja keine Zeit: ${gefJoinD('wNI')}`, ok: () => evStone('s').length > 0 || evRawN() >= 2, go: () => (evStone('s').length ? evPay('s') : evPayAny(2), gefJoin('wNI')) },
      { n: 'Ihm einen Auftrag mitgeben', d: () => `Nils erledigt es nebenbei: ${ewD.big(ewTop(evRegs(), 2), 'ini', 3)}.`, go: () => (ew.big(ewTop(evRegs(), 2), 'ini', 3), 'Nils ist schon wieder weg, bevor ihr Danke sagen könnt.') }
    ]
  }
});
