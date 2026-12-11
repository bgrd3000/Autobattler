/* Autobattler · Hauptstory „Der Gottkönig“ (Florens, 11.12., 17:43: „eine hauptstory, wobei es um einen freiheitskampf
   und rache geht“; Karte 17:46: C „Der Gottkönig“; 17:47: „die story passiert im hintergrund. wir sind nicht der
   protagonist, sondern ein am konflikt beteiligtes heer.“). Doc: claude/hauptstory.md
   Eine Sage (kern/regeln/33-saga.js) mit fünf Akten, ein Akt je Feldzug, je drei Kapitel (Runde 2, 4, 6 oder später).
   Die Welt: Azhur-Nem, der Ungestorbene, hat sich in Sarnoth zum Gott erhoben und zwingt die Völker unter sein Joch.
   Florens, 18:37: „die freiheitskämpferin heißt Urgunde“; „auf rache sinnt ihr geliebter. gegen sie! wegen seines
   zwillingbruders. sein vater: der gottkönig! sie hat ihn hintergangen“.
   18:39: „er heißt Fordoroch. er glaubt nur sie habe ihn hintergangen, aber sie liebt ihn wirklich. ihr stiefvater aber,
   hat das gerücht verbreitet.“
   Urgunde führt den Freiheitskampf. Ihr Geliebter Fordoroch, abtrünniger Sohn des Gottkönigs, kämpft an ihrer Seite –
   bis ihr Stiefvater Boltozar das Gerücht streut, Urgunde habe Fordorochs Zwillingsbruder Ungarak dem Gottkönig
   ausgeliefert (GKGERUECHT). In Wahrheit war es Boltozar. Fordoroch sinnt auf Rache an Urgunde, die ihn wirklich liebt.
   Das Heer kann die Wahrheit aufdecken (Merker wahrheit) und die beiden versöhnen (Ende frei + versoehnt).
   Namen in GKN. Dein Heer ist eines von vielen: es hilft, verkauft sich, bleibt fern – der Krieg geht auch ohne es weiter.
   Merker (sagaF('gott', …)): frei / joch = Waage des Krieges, urgunde / varek = Gunst der beiden, weg = 'frei' | 'rache'
   (wem das Heer am Ende folgt), dazu einzelne Taten (fluecht, verrat, pakt …).
   Entscheidungsschlacht: „In die Schlacht“ → Ausgang der Schlacht dieser Runde; „Fernbleiben“ → die Waage entscheidet.
   Endet ein Feldzug mitten im Akt, entscheidet ebenfalls die Waage (verpasst), und der nächste Feldzug erzählt den
   nächsten Akt. */

const GK = 'gott';
const GKQ = { lohnQ: 3, lohnQ5: 5 };
const GKAKT = ['Die Asche von Valdrun', 'Die Kettenbrecher', 'Der Preis der Rache', 'Der Marsch auf Sarnoth', 'Der Ungestorbene'];
EWK.welt = 'Der Krieg';
/* Namen (Florens: Urgunde, Fordoroch; Ungarak und Boltozar sind Platzhalter) */
const GKN = { frei: 'Urgunde', rache: 'Fordoroch', zwilling: 'Ungarak', stief: 'Boltozar', gott: 'Azhur-Nem' };
/* das Gerücht (was Fordoroch glaubt) und die Wahrheit (was das Heer aufdecken kann) */
const GKGERUECHT = {
  tat: `${GKN.frei} lieferte ${GKN.zwilling} heimlich dem Gottkönig aus – sein Leben gegen das der tausend Gebundenen in den Salzgruben`,
  kurz: `${GKN.frei} habe ${GKN.zwilling} verkauft`,
  wahr: `Nicht Urgunde hat ${GKN.zwilling} verkauft, sondern ihr Stiefvater ${GKN.stief}, ein Ältester der Kettenbrecher, im Sold des Bleichen Herolds. Er hat auch das Gerücht gestreut.`
};
const gkF = (f, v) => sagaF(GK, f, v),
  gkAdd = (f, d) => gkF(f, (gkF(f) || 0) + d),
  gkWaage = () => (gkF('frei') || 0) - (gkF('joch') || 0),
  gkFrei = (d = 1) => (gkAdd('frei', d), ewLog('welt', `Der Freiheitskampf gewinnt an Kraft (+${d})`)),
  gkJoch = (d = 1) => (gkAdd('joch', d), ewLog('welt', `Die Macht des Gottkönigs wächst (+${d})`)),
  gkGunst = (wer, d) => (gkAdd(wer, d), ewLog('welt', `${wer === 'urgunde' ? GKN.frei : GKN.rache} ${d > 0 ? 'vertraut euch' : 'misstraut euch'}`)),
  /* das Volk, das dem Gottkönig gerade dient: der Gegner dieser Runde, sonst ein fremdes */
  gkV = () => (S.opp && FAC[S.opp.fac] && S.opp.fac !== S.fac ? S.opp.fac : stFremde()[0]),
  gkLohn = (q = GKQ.lohnQ) => stRel(q),
  gkG = (a, d) => sagaG(GK, a, d),
  gkAkt = () => Math.floor(sagaM(GK).st / 3);
/* Kapitel: Akt a (0–4), Kapitel c (0–2) */
const gkKap = (id, c) => ({ id, ...(c === 0 ? { neu: 1, ab: 2 } : { ab: 2 + 2 * c }) });
SAGA[GK] = {
  n: 'Der Gottkönig',
  haupt: 1,
  kap: [
    ['gk11', 'gk12', 'gk13'],
    ['gk21', 'gk22', 'gk23'],
    ['gk31', 'gk32', 'gk33'],
    ['gk41', 'gk42', 'gk43'],
    ['gk51', 'gk52', 'gk53']
  ].flatMap(A => A.map((id, c) => gkKap(id, c))),
  /* Feldzug endete vor der Entscheidung: die Waage entscheidet den Akt */
  verpasst: seg => {
    const F = GKFIN[SAGA[GK].kap[seg + 2].id],
      t = gkWaage() >= 0 ? F.gut() : F.schlecht();
    sagaWeiter(GK, seg + 3);
    return `Ohne euch: ${t}`;
  },
  fin: st => {
    const F = GKFIN[SAGA[GK].kap[st].id];
    return F ? { sieg: F.sieg, niederlage: F.niederlage } : null;
  }
};
/* Entscheidungsschlacht oder Fernbleiben (letztes Kapitel jedes Akts) */
const gkSchlacht = (id, d) => ({
  n: 'In die Schlacht',
  d: () => d,
  go: () => (sagaFinale(GK, GKFIN[id].sieg, GKFIN[id].niederlage), 'Die Banner werden entrollt.')
});
const gkFern = id => ({
  n: 'Fernbleiben',
  d: () => `Der Krieg entscheidet sich ohne euch – ${gkWaage() >= 0 ? 'im Moment liegt der Freiheitskampf vorn' : 'im Moment liegt der Gottkönig vorn'}.`,
  go: () => {
    const t = gkWaage() >= 0 ? GKFIN[id].gut() : GKFIN[id].schlecht();
    /* die Ausgänge rücken die Sage selbst weiter */
    sagaAbschnittFertig(GK);
    sagaLog(GK, t);
    return t;
  }
});
/* Ausgänge der Entscheidungen: sieg/niederlage (mit dem Heer), gut/schlecht (ohne das Heer, nach der Waage).
   Jede Funktion setzt die Merker, rückt die Sage weiter und gibt den Text zurück. */
const gkWeiter = t => (sagaWeiter(GK), t);
const GKFIN = {
  gk13: {
    sieg: () => (gkAdd('frei', 1), gkWeiter(`Die Aschenen Priester sind vertrieben, ihre Seelenkäfige zerschlagen. In ihrem Tross: ${gkLohn()}.`)),
    niederlage: () => (gkAdd('joch', 1), gkWeiter('Die Priester ziehen mit ihrem Tribut nach Sarnoth. Das Land schweigt.')),
    gut: () => (gkAdd('frei', 1), gkWeiter('Die Bauern von Valdrun haben die Priester mit Sensen verjagt.')),
    schlecht: () => (gkAdd('joch', 1), gkWeiter('Die Aschenen Priester nahmen ihren Tribut. Valdrun ist leer.'))
  },
  gk23: {
    sieg: () => (gkAdd('frei', 2), gkF('urgunde_lebt', 1), gkWeiter(`Die Salzmauer ist gefallen. Urgunde führt tausend Befreite aus den Gruben – und schickt euch ${gkLohn()}. Nur ${GKN.zwilling}, Vareks Zwillingsbruder, kehrt nicht zurück.`)),
    niederlage: () => (gkAdd('joch', 1), gkF('urgunde_lebt', 1), gkWeiter(`Die Salzmauer hält. Urgunde entkommt mit einer Handvoll Getreuer in die Berge. ${GKN.zwilling} bleibt verschollen.`)),
    gut: () => (gkAdd('frei', 1), gkF('urgunde_lebt', 1), gkWeiter(`Die Gruben sind frei – Urgunde hat es ohne fremde Heere geschafft. ${GKN.zwilling} gilt als vermisst.`)),
    schlecht: () => (gkAdd('joch', 2), gkF('urgunde_lebt', 1), gkWeiter(`Der Aufstand in den Salzgruben ist niedergeschlagen. Urgunde ist auf der Flucht, ${GKN.zwilling} verschollen.`))
  },
  gk33: {
    sieg: () => {
      gkAdd('frei', 1);
      const w = (gkF('fordoroch') || 0) > (gkF('urgunde') || 0) ? 'rache' : 'frei';
      gkF('weg', w);
      return gkWeiter(`Die Nacht der Feuer ist überstanden. ${w === 'rache' ? `Euer Heer folgt ${GKN.rache}. Er hat ein Heer um sich gesammelt und schwört, Urgunde zu finden – vor oder hinter den Mauern seines Vaters.` : 'Euer Heer bleibt bei Urgunde. Sie führt das Bündnis, gejagt vom Mann, den sie liebt.'} Als Dank: ${gkLohn()}.`);
    },
    niederlage: () => (gkAdd('joch', 1), gkF('weg', gkWaage() >= 0 ? 'frei' : 'rache'), gkWeiter('Die Feuer brennen bis zum Morgen. Das Bündnis zerbricht fast – am Ende führt, wer übrig ist.')),
    gut: () => (gkF('weg', (gkF('fordoroch') || 0) > (gkF('urgunde') || 0) ? 'rache' : 'frei'), gkWeiter('Die Nacht der Feuer ging vorbei. Das Bündnis hält, mit Mühe.')),
    schlecht: () => (gkAdd('joch', 1), gkF('weg', 'rache'), gkWeiter(`Der Herold hat das Bündnis gespalten. ${GKN.rache} jagt Urgunde, und das Bündnis jagt mit ihm.`))
  },
  gk43: {
    sieg: () => (gkAdd('frei', 2), gkF('herold_tot', 1), gkWeiter(`Der Bleiche Herold ist gefallen, die Tore Sarnoths stehen offen. Seine Klinge: ${gkLohn(GKQ.lohnQ + 1)}.`)),
    niederlage: () => (gkAdd('joch', 1), gkWeiter('Die Mauern Sarnoths halten. Das Bündnis gräbt sich vor den Toren ein.')),
    gut: () => (gkAdd('frei', 1), gkWeiter('Das Bündnis hat die Vorwerke Sarnoths gestürmt.')),
    schlecht: () => (gkAdd('joch', 2), gkWeiter('Der Sturm auf Sarnoth ist gescheitert. Die Toten des Bündnisses marschieren jetzt für den Gottkönig.'))
  },
  gk53: {
    sieg: () => gkSchluss(true, true),
    niederlage: () => gkSchluss(gkWaage() >= 3),
    gut: () => gkSchluss(true),
    schlecht: () => gkSchluss(false)
  }
};
/* Ende der Geschichte: frei (Ketten gebrochen), rache (Sarnoth brennt) oder nacht (der Gottkönig bleibt) */
const gkSchluss = (sieg, lohn) => {
  const e = !sieg ? 'nacht' : gkF('weg') === 'rache' ? 'rache' : 'frei';
  gkF('ende', e);
  sagaWeiter(GK);
  return `Ende der Geschichte: ${GKENDE[e]()}${lohn ? ` Aus dem Thronsaal: ${gkLohn(GKQ.lohnQ5)}.` : ''}`;
};
const GKENDE = {
  frei: () => `Azhur-Nem liegt in Ketten aus Licht unter seinem eigenen Thron. Urgunde zerbricht die Seelenkäfige von Sarnoth; im letzten findet sie ${GKN.zwilling}, lebend. ${gkF('versoehnt') ? `${GKN.rache} kniet neben ihr; ${GKN.stief} hängt am Tor von Sarnoth.` : `${GKN.rache} nimmt seinen Bruder und geht, ohne ein Wort – er glaubt ihr noch immer nicht.`} Die Völker sind frei – zum ersten Mal seit dreihundert Jahren.`,
  rache: () => `Auf der Treppe zum Thron stellt ${GKN.rache} Urgunde – und tötet sie. Dann wendet er sich seinem Vater zu. In den Trümmern findet er ${GKN.stief}s Briefe an den Herold – zu spät. Sarnoth brennt sieben Tage; als das Feuer erlischt, sitzt ${GKN.rache} auf einem Thron aus Asche. Die Völker sind frei. Noch.`,
  nacht: () => `Die Ewige Nacht senkt sich über Sarnoth. Azhur-Nem bleibt – geschwächt, aber ungestorben. In den Bergen sammelt Urgunde die Letzten; ${GKN.rache} ist nicht unter ihnen. Der Krieg wird weitergehen, ohne Ende in Sicht.`
};

/* ── Rundenzeile: wo der Krieg steht ── */
hookOn('round', () => {
  if (!sagaOn() || sagaZu(GK) || (S.round || 0) < 2) return;
  const M = sagaM(GK);
  if (!M.st && !(S.sagaL && GK in S.sagaL)) return;
  S.msg0 = `${S.msg0 || ''} <b>Der Gottkönig · Akt ${gkAkt() + 1}: ${GKAKT[gkAkt()]}</b> (Freiheit ${gkF('frei') || 0} : ${gkF('joch') || 0} Joch)`;
});

const gkK = sagaKarte;
Object.assign(EVT, {
  /* ══ Akt I · Die Asche von Valdrun ══ */
  gk11: gkK({
    n: 'Rauch über Valdrun',
    t: () =>
      'Seit Tagen ziehen Flüchtlinge an eurem Lager vorbei. Valdrun, die Stadt der hundert Brücken, ist verbrannt – auf Befehl von Azhur-Nem, dem Ungestorbenen, der sich in Sarnoth zum Gott erhoben hat. Wer nicht kniet, brennt. Die Flüchtlinge erzählen von einem Grafen, der den Brand überlebt hat und Rache schwört.',
    o: [
      { n: 'Die Flüchtlinge aufnehmen', d: () => '1 Rohstoff für Brot. Freiheitskampf +1. Großzügigkeit +1.', ok: () => evRawN() >= 1, go: () => (evPayAny(1), gkF('fluecht', 1), gkFrei(1), gkG('gi', 1), sagaWeiter(GK), 'Sie teilen euer Feuer – und erzählen allen, wer ihnen half.') },
      { n: 'Ihr Gepäck durchsuchen', d: () => '2 Rohstoffe. Der Gottkönig hört davon gern (+1). Gier +1.', go: () => (gkF('pluender', 1), gkJoch(1), gkG('gi', -1), sagaWeiter(GK), `Was die Flüchtlinge retten konnten, gehört jetzt euch: ${evGain(2)}.`) },
      { n: 'Weiterziehen', d: () => 'Nicht euer Krieg. Noch nicht.', go: () => (sagaWeiter(GK), 'Ihr seht nicht zurück. Aber der Rauch folgt euch.') }
    ]
  }),
  gk12: gkK({
    n: 'Der Sohn des Gottkönigs',
    t: () =>
      `Zwei Reiter in schwarzem Stahl halten vor eurem Lager, so gleich, dass die Wachen sich die Augen reiben: ${GKN.rache} und ${GKN.zwilling}, die Zwillingssöhne von Azhur-Nem. Sie haben ihrem Vater abgeschworen und sammeln Heere gegen ihn. ${GKN.rache} verlangt einen Schwur. ${gkF('fluecht') ? 'Er weiß, dass ihr die Flüchtlinge aus Valdrun aufgenommen habt.' : gkF('pluender') ? 'Er weiß auch, wer die Flüchtlinge aus Valdrun ausgeraubt hat.' : ''}`,
    o: [
      { n: 'Den Schwur leisten', d: () => `${ewD.big(ewTop(evRegs(), 2), 'atk', 3)}. ${GKN.rache} vertraut euch. Ehre +1.`, go: () => (ew.big(ewTop(evRegs(), 2), 'atk', 3), gkGunst('fordoroch', 1), gkG('eh', 1), sagaWeiter(GK), 'Ihr schwört bei der Asche von Valdrun. Die Brüder schwören mit.') },
      { n: 'Sie an den Herold verraten', d: () => '3 Rohstoffe vom Bleichen Herold, der Stimme des Gottkönigs. Der Gottkönig +2. List +1.', go: () => (gkF('verrat', 1), gkJoch(2), gkG('eh', -1), sagaWeiter(GK), `Der Herold zahlt in kaltem Silber: ${evGain(3)}. „Der Vater vergibt seinen Söhnen nicht“, sagt er.`) },
      { n: 'Höflich ablehnen', d: () => 'Kein Schwur, kein Verrat.', go: () => (sagaWeiter(GK), 'Die Brüder reiten weiter, zum nächsten Heer.') }
    ]
  }),
  gk13: gkK({
    n: 'Die Aschenen Priester',
    t: () =>
      `Ein Heer ${stGen(gkV())} zieht im Dienst des Gottkönigs durchs Land, begleitet von den Aschenen Priestern. Sie sammeln Tribut: Korn, Eisen – und Seelen in Käfigen aus Knochen. Die Dörfer warten, wer ihnen beisteht.`,
    o: [
      gkSchlacht('gk13', `Sieg in dieser Schlacht: Freiheitskampf +1 und ein Gegenstand der Güte ${GKQ.lohnQ}. Niederlage: der Gottkönig +1.`),
      gkFern('gk13'),
      { n: 'Den Tribut zahlen', d: () => '2 Rohstoffe. Das Heer bleibt unbehelligt. Der Gottkönig +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), gkJoch(1), sagaAbschnittFertig(GK), sagaWeiter(GK), sagaLog(GK, 'Das Heer zahlte den Aschenen Priestern Tribut.'), 'Die Priester nicken. Einer zählt eure Regimenter – für später.') }
    ]
  }),
  /* ══ Akt II · Die Kettenbrecher ══ */
  gk21: gkK({
    n: 'Aufstand in den Salzgruben',
    t: () =>
      `Ein Jahr ist vergangen. In den Salzgruben vor Sarnoth haben die Gebundenen ihre Ketten zerschlagen. Ihre Anführerin heißt Urgunde – man nennt sie Kettenbrecherin. Ihr Stiefvater ${GKN.stief}, ein Ältester der Gruben, weicht ihr nicht von der Seite. An ihrer Seite kämpfen die Söhne des Gottkönigs, und jeder im Lager weiß, dass ${GKN.rache} sie liebt. ${gkF('fluecht') ? 'Unter ihren Leuten sind Flüchtlinge aus Valdrun, die euch wiedererkennen.' : 'Sie braucht Waffen, und sie braucht sie jetzt.'}`,
    o: [
      { n: 'Waffen schicken', d: () => '2 Rohstoffe. Freiheitskampf +1, Urgunde vertraut euch. Freiheit +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), gkFrei(1), gkGunst('urgunde', 1), gkG('or', -1), sagaWeiter(GK), 'Eure Wagen rollen nachts zu den Gruben.') },
      { n: 'Dem Herold helfen', d: () => `Der Bleiche Herold zahlt in Kriegern: ${ewD.merc(ewMercT('linie'))}. Der Gottkönig +2.`, go: () => (gkF('herold', 1), gkJoch(2), gkGunst('urgunde', -1), ew.merc(ewMercT('linie')), sagaWeiter(GK), 'Gebundene Krieger mit leeren Augen reihen sich bei euch ein.') },
      { n: 'Abwarten', d: () => 'Ihr beobachtet, wer gewinnt.', go: () => (sagaWeiter(GK), 'Ihr schickt Späher, keine Waffen.') }
    ]
  }),
  gk22: gkK({
    n: 'Die Gebundenen',
    t: () =>
      `Das nächste Heer ${stGen(gkV())} treibt Gebundene vor sich her – Gefangene mit Seelenketten, die kämpfen müssen, bis sie fallen. Urgundes Leute haben euch einen Schlüssel aus Grubensalz geschickt.`,
    o: [
      { n: 'Die Ketten sprengen', d: () => `${ewD.out(1)}; die Befreiten laufen über. Freiheitskampf +1.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), gkFrei(1), gkGunst('urgunde', 1), sagaWeiter(GK), 'Mitten im Aufmarsch fallen die Ketten. Die Gebundenen drehen sich um.') },
      { n: 'Sie als Träger nehmen', d: () => '2 Rohstoffe. Die Ketten bleiben dran. Gier +1.', go: () => (gkJoch(1), gkG('gi', -1), sagaWeiter(GK), `Sie tragen, was ihr erbeutet: ${evGain(2)}.`) },
      { n: 'Die Priester zuerst treffen', d: () => `${ewD.big(evRegs().filter(u => ['schuetzen', 'plaenkler', 'artillerie'].includes(roleKey(u.t))), 'atk', 3, 'Deine Schützen')}. ${GKN.rache} vertraut euch.`, go: () => (ew.big(evRegs().filter(u => ['schuetzen', 'plaenkler', 'artillerie'].includes(roleKey(u.t))), 'atk', 3), gkGunst('fordoroch', 1), sagaWeiter(GK), 'Wer die Ketten hält, fällt zuerst.') }
    ]
  }),
  gk23: gkK({
    n: 'Die Schlacht an der Salzmauer',
    t: () => `Der Bleiche Herold hat ein Heer ${stGen(gkV())} gegen die Gruben geschickt. Urgunde hält die Salzmauer mit Spitzhacken und Wut. Ohne Hilfe hält sie nicht lange.`,
    o: [gkSchlacht('gk23', `Sieg in dieser Schlacht: Freiheitskampf +2 und ein Gegenstand der Güte ${GKQ.lohnQ}. Niederlage: der Gottkönig +1, Urgunde flieht.`), gkFern('gk23')]
  }),
  /* ══ Akt III · Der Preis der Rache ══ */
  gk31: gkK({
    n: 'Der verschwundene Bruder',
    t: () =>
      `Seit der Schlacht an der Salzmauer sucht ${GKN.rache} seinen Zwillingsbruder ${GKN.zwilling}. Er lässt Gefangene ${stGen(gkV())} verhören, Tag und Nacht. Urgunde bittet ihn aufzuhören; sie hat Ungarak geliebt wie einen Bruder. ${GKN.rache} bittet euch um Hilfe bei der Suche.`,
    o: [
      { n: `${GKN.rache} bei der Suche helfen`, d: () => `${ewD.route('four')}. ${GKN.rache} vertraut euch. Ehre +1.`, go: () => (ew.route('four'), gkGunst('fordoroch', 2), gkG('eh', 1), sagaWeiter(GK), 'Eure Späher reiten in alle Richtungen.') },
      { n: 'Urgunde beistehen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Freiheitskampf +1, Urgunde vertraut euch.`, go: () => (ew.calm(evRegs()), gkGunst('urgunde', 2), gkFrei(1), sagaWeiter(GK), 'Urgunde dankt euch. Später, als sie glaubt, dass niemand hinsieht, weint sie.') },
      { n: 'Dem Herold verkaufen, was ihr hört', d: () => '3 Rohstoffe. Der Gottkönig +1.', go: () => (gkJoch(1), sagaWeiter(GK), `Der Herold zahlt: ${evGain(3)}. Er lächelt, als wüsste er mehr.`) }
    ]
  }),
  gk32: gkK({
    n: 'Der Bleiche Herold',
    t: () =>
      `Ein Mann ohne Schatten steht in eurem Lager. Die Wachen haben ihn nicht kommen sehen. „Ihr sucht ${GKN.zwilling}?“, sagt der Bleiche Herold${gkF('verrat') || gkF('herold') ? ' und lächelt, als kenne er euch schon' : ''}. „Er lebt – in einem Seelenkäfig meines Herrn. Fragt euch, wer ihn verkauft hat. Man sagt: ${GKGERUECHT.tat}.“ Dann bietet er euch einen Pakt an: „Kniet – und eure Toten stehen wieder auf.“`,
    o: [
      { n: 'Den Pakt annehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}, ${ewD.big(evRegs(), 'hpP', 20, 'alle Regimenter')}. Der Gottkönig +2.`, go: () => (gkF('pakt', 1), ew.calm(evRegs()), ew.big(evRegs(), 'hpP', 20), gkJoch(2), gkGunst('urgunde', -2), sagaWeiter(GK), 'Eure Verwundeten schließen die Augen – und öffnen sie wieder. Kalt.') },
      { n: `Es ${GKN.rache} sagen`, d: () => `${GKN.rache} hört es von euch. ${GKN.rache} vertraut euch, Urgunde nicht mehr.`, go: () => (gkF('gesagt', 1), gkGunst('fordoroch', 2), gkGunst('urgunde', -2), sagaWeiter(GK), `${GKN.rache} hört zu, ohne ein Wort. Dann zerbricht er sein Schwert.`) },
      { n: 'Den Gesandten erschlagen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)} – er wehrt sich. Freiheitskampf +1. Was er sagte, behaltet ihr für euch.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 30), gkFrei(1), gkGunst('urgunde', 1), gkF('herold_hass', 1), sagaWeiter(GK), 'Er fällt. Er steht wieder auf. Er geht. Aber er blutet.') }
    ]
  }),
  gk33: gkK({
    n: 'Die Nacht der Feuer',
    t: () =>
      `${gkF('gesagt') ? `${GKN.rache} hat es von euch gehört` : `Im Lager flüstert man es überall`}: ${GKGERUECHT.kurz}. ${GKN.rache} glaubt es. In derselben Nacht, in der er Urgunde mit gezogenem Schwert sucht, greifen die Vasallen des Gottkönigs alle Lager des Bündnisses an – auch eures. Ein Heer ${stGen(gkV())} steht vor euren Feuern. Wem ihr nach dieser Nacht folgt, entscheidet, wem ihr bisher beigestanden habt.`,
    o: [gkSchlacht('gk33', `Sieg in dieser Schlacht: Freiheitskampf +1, ein Gegenstand der Güte ${GKQ.lohnQ}. Wem ihr mehr beigestanden habt – Urgunde oder ${GKN.rache} –, dem folgt euer Heer. Niederlage: der Gottkönig +1.`), gkFern('gk33')]
  }),
  /* ══ Akt IV · Der Marsch auf Sarnoth ══ */
  gk41: gkK({
    n: 'Das Heerlager der Völker',
    t: () =>
      `Vor Sarnoth lagern zwei Heere, die einander mehr hassen als den Gottkönig: Urgundes Kettenbrecher und ${GKN.rache}s Rächer. ${gkF('weg') === 'rache' ? `Ihr reitet mit ${GKN.rache}. Er sagt, er werde Urgunde töten und danach seinen Vater.` : `Ihr steht bei Urgunde. Nachts sieht man sie auf der Mauer stehen und nach ${GKN.rache}s Feuern schauen.`} ${gkWaage() >= 2 ? 'Gemeinsam wären sie stark genug.' : gkWaage() < 0 ? 'Getrennt sind sie zu wenige.' : ''}`,
    o: [
      { n: 'Das Banner einreihen', d: () => `${ewD.merc(ewMercT('linie'))} – Waffenbrüder aus eurem Lager. Freiheitskampf +1.`, go: () => (ew.merc(ewMercT('linie')), gkFrei(1), sagaWeiter(GK), 'Euer Banner weht zwischen hundert anderen.') },
      { n: 'Zwischen den Lagern vermitteln', d: () => `1 Rohstoff als Geschenk an jedes Lager. Urgunde und ${GKN.rache} vertrauen euch beide ein wenig.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), gkGunst('urgunde', 1), gkGunst('fordoroch', 1), sagaWeiter(GK), 'Sie reden nicht miteinander. Aber sie reden mit euch.') },
      { n: 'Dem Gerücht nachgehen', d: () => '1 Arkan (oder 2 Rohstoffe) für Spitzel und Bestechung. Ihr erfahrt, wer das Gerücht gestreut hat.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), gkF('wahrheit', 1), ewLog('welt', 'Ihr kennt die Wahrheit über Ungarak'), sagaWeiter(GK), GKGERUECHT.wahr) },
      /* nur, wer sich schon mit dem Herold eingelassen hat */
      { n: 'Dem Herold Bericht erstatten', d: () => '3 Rohstoffe. Der Gottkönig +2. Ihr seid nicht der Einzige im Lager, der das tut.', ok: () => !!(gkF('pakt') || gkF('verrat') || gkF('herold')), go: () => (gkJoch(2), sagaWeiter(GK), `Der Herold zahlt: ${evGain(3)}.`) }
    ]
  }),
  gk42: gkK({
    n: 'Der Meuchler',
    t: () =>
      gkF('weg') === 'rache'
        ? `${GKN.rache} schickt einen Meuchler zu Urgunde. Er bittet euch, ihm den Weg durch die Wachen freizuhalten.`
        : `Ein Meuchler aus ${GKN.rache}s Lager ist bis vor Urgundes Zelt gekommen. Eure Wachen haben ihn gefasst.`,
    o: [
      { n: 'Wache halten', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Urgunde vertraut euch. Ordnung +1.`, go: () => (ew.calm(evRegs()), gkGunst('urgunde', 1), gkG('or', 1), sagaWeiter(GK), 'Der Meuchler kommt nicht durch. Urgunde lebt.') },
      { n: `${GKN.rache} gewähren lassen`, d: () => `${ewD.out(1)} – ${GKN.rache} zahlt mit Kriegern seines Vaters, die zu ihm übergelaufen sind. ${GKN.rache} vertraut euch.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), gkGunst('fordoroch', 2), gkGunst('urgunde', -1), sagaWeiter(GK), 'Am Morgen ist Urgunde verwundet, aber am Leben. Sie weiß, wer die Wachen abzog.') },
      { n: 'Den Meuchler zurückschicken', d: () => `Mit einer Botschaft: „Sprecht miteinander.“ ${ewD.wnd(ewTop(evRegs(), 1), 20)} – nicht alle sind einverstanden.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 20), gkF('botschaft', 1), gkFrei(1), sagaWeiter(GK), 'Der Meuchler geht. Ob die Botschaft ankommt, weiß niemand.') }
    ]
  }),
  gk43: gkK({
    n: 'Vor den Toren Sarnoths',
    t: () => `Der Bleiche Herold selbst führt das Heer ${stGen(gkV())} vor die Tore. ${gkF('herold_hass') ? 'Er erkennt euer Banner – er hat euch nicht vergessen.' : 'Hinter ihm singen die Mauern von Sarnoth.'}`,
    o: [gkSchlacht('gk43', `Sieg in dieser Schlacht: Freiheitskampf +2, die Klinge des Herolds (Güte ${GKQ.lohnQ + 1}). Niederlage: der Gottkönig +1.`), gkFern('gk43')]
  }),
  /* ══ Akt V · Der Ungestorbene ══ */
  gk51: gkK({
    n: 'Die Ewige Nacht',
    t: () =>
      `${gkF('herold_tot') ? 'Seit der Herold gefallen ist, ' : 'Seit Monaten '}geht über Sarnoth die Sonne nicht mehr auf. Azhur-Nem bereitet sein letztes Ritual: Er will alle Seelen der Gebundenen auf einmal verschlingen. Die Luft schmeckt nach Asche.`,
    o: [
      { n: 'Fackeln und Feuer', d: () => `${ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter')}. Freiheitskampf +1.`, go: () => (ew.big(evRegs(), 'ld', 3), gkFrei(1), sagaWeiter(GK), 'Tausend Feuer gegen die Nacht.') },
      { n: 'Im Dunkel angreifen', d: () => `${ewD.wx('nebel')}; ${ewD.big(evRegs(), 'ini', 3, 'alle Regimenter')}. List +1.`, go: () => (ew.wx('nebel'), ew.big(evRegs(), 'ini', 3), gkG('eh', -1), sagaWeiter(GK), 'Ihr kommt, wie die Nacht kommt.') }
    ]
  }),
  gk52: gkK({
    n: `Urgunde und ${GKN.rache}`,
    t: () =>
      `In der letzten Nacht vor dem Sturm stehen sie sich vor allen Heeren gegenüber. ${GKN.rache} will Urgundes Kopf – für ${GKN.zwilling}, für jede Lüge. Urgunde sagt nur: „Er lebt. Er ist dort drin, bei deinem Vater. Hilf mir, die Käfige zu öffnen.“ ${gkF('botschaft') ? 'Eure Botschaft hat beide erreicht. Sie hören auf euch.' : 'Euer Wort hat Gewicht.'}`,
    o: [
      { n: 'Mit Urgunde: die Ketten brechen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Das Ende wird ein freies. Ehre +1.`, go: () => (gkF('weg', 'frei'), ew.calm(evRegs()), gkG('eh', 1), sagaWeiter(GK), `Urgunde nickt euch zu. ${GKN.rache} wendet sich ab – aber er bleibt.`) },
      {
        n: 'Die Wahrheit enthüllen',
        d: () => `Ihr legt ${GKN.stief}s Briefe vor beide Heere. ${ewD.calm(evRegs(), 'Alle Regimenter')}, ${ewD.big(evRegs(), 'atk', 3, 'alle Regimenter')}. Das Ende wird ein freies – und ein gemeinsames.`,
        ok: () => !!gkF('wahrheit'),
        go: () => (gkF('weg', 'frei'), gkF('versoehnt', 1), ew.calm(evRegs()), ew.big(evRegs(), 'atk', 3), gkFrei(2), sagaWeiter(GK), `${GKN.rache} liest. Lange. Dann lässt er sein Schwert fallen und geht zu Urgunde. ${GKN.stief} versucht zu fliehen; er kommt nicht weit.`)
      },
      { n: `Mit ${GKN.rache}: Rache`, d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}. Das Ende wird ein blutiges.`, go: () => (gkF('weg', 'rache'), ew.big(evRegs(), 'atk', 3), gkG('eh', -1), sagaWeiter(GK), `${GKN.rache} umarmt euch. Seine Hände sind kalt wie die seines Vaters.`) }
    ]
  }),
  gk53: gkK({
    n: 'Der Fall des Gottkönigs',
    t: () => `Die Tore von Sarnoth brechen. Auf der Treppe zum Thron stehen die letzten Getreuen des Ungestorbenen – ein Heer ${stGen(gkV())} mit Augen ohne Licht. Dahinter wartet Azhur-Nem.`,
    o: [gkSchlacht('gk53', `Sieg in dieser Schlacht: der Krieg ist entschieden, ein Gegenstand der Güte ${GKQ.lohnQ5}. Niederlage: ob der Gottkönig fällt, hängt am Freiheitskampf.`), gkFern('gk53')]
  })
});
REAKX.push(
  () =>
    `<b>Hauptstory „Der Gottkönig“:</b> In fünf Akten, einer je Feldzug (Kapitel ab Schlacht 2, 4 und 6), erzählt die Welt vom Krieg der Völker gegen Azhur-Nem, den Ungestorbenen. Dein Heer ist eines von vielen: Es kann den Freiheitskampf stützen, dem Gottkönig dienen oder fernbleiben – die Waage aus Freiheit und Joch entscheidet, was ohne euch geschieht. Endet ein Feldzug vor der Entscheidung, geht der Krieg ohne euch weiter.`
);
