/* Autobattler · Hauptstory „Das Gold von Wrack“ (Florens, 11.12.: 19:07 „es geht um den aufstieg eines chaosgottes
   (der kapitalimus), der mit seinen söhnen, neid, gier und egoismus (so heißen sie auch nicht) anhänger sucht. diese
   finden sich in kulten (firmen) zusammen, die alles unterwandern.“; 19:12 sein RPG-Setting „Wrack“
   (knowledge/wrack-setting.md); 19:17 Karte: „Glaube an das Geld nährt ihn“; 17:47 „die story passiert im
   hintergrund. wir sind nicht der protagonist, sondern ein am konflikt beteiligtes heer.“). Doc: claude/hauptstory.md
   Eine Sage (kern/regeln/33-saga.js) mit fünf Akten, ein Akt je Feldzug, je drei Kapitel (Runde 2, 4, 6 oder später).
   Die Welt: Wracks Münzen sind ein Zauber der sechs Flammenhüterinnen. Aus dem Glauben an dieses Geld wächst ein Gott,
   Aurum-Khar; seine Söhne (Neid, Gier, Eigensucht – nie so genannt) sammeln Anhänger in Kulten, die als Handelshäuser
   die Gilden unterwandern. Die Kommune aus Kaalth rüstet zur Belagerung. Euer Heer ist ein Söldnerheer am Rand.
   Waage: Zweifel (die Wahrheit sickert durch, der Gott hungert) gegen Glaube (das Gold hält, der Gott frisst).
   Die Wahrheit ist nicht automatisch gut: wer sie wie und wann erfährt, entscheidet das Ende (Florens' Kernfrage).
   Merker (sagaF('wrack', …)): zweifel / glaube = Waage; sold = Sold in Wracker Münzen; Wege zur Wahrheit yema
   (Störung des Zaubers), velra (Chronik), caelis (Flammenhüterinnen); seite = 'wrack' | 'kommune'; bresche (die
   Mauer fiel); weg = 'alle' | 'gilden' | 'flamme' (Akt V); ende. Namen in WKN.
   Entscheidungsschlacht: „In die Schlacht“ → Ausgang der Schlacht dieser Runde; „Fernbleiben“ → die Waage entscheidet.
   Endet ein Feldzug mitten im Akt, entscheidet ebenfalls die Waage (verpasst), der nächste Feldzug erzählt weiter. */

const WK = 'wrack';
const WKQ = { lohnQ: 3, lohnQ5: 5 };
const WKN = {
  gott: 'Aurum-Khar',
  neid: 'Vharel der Schielende',
  gier: 'Gorvoth der Bodenlose',
  ich: 'Solipsar der Spiegelprinz',
  waage: 'Haus der Waage',
  kontor: 'Kontor der Fülle',
  laecheln: 'Bruderschaft des Lächelns',
  /* Genitiv: „des Kontors der Fülle“, „des Hauses der Waage“ */
  kontorG: 'Kontors der Fülle',
  waageG: 'Hauses der Waage'
};
const WKAKT = ['Risse im Gold', 'Die verbotene Geschichte', 'Die Kulte', 'Die Belagerung', 'Die Flamme'];
EWK.welt = 'Die Welt';
const wkF = (f, v) => sagaF(WK, f, v),
  wkAdd = (f, d) => wkF(f, (wkF(f) || 0) + d),
  wkWaage = () => (wkF('zweifel') || 0) - (wkF('glaube') || 0),
  wkZw = (d = 1) => (wkAdd('zweifel', d), ewLog('welt', `Der Zweifel am Gold wächst (+${d})`)),
  wkGl = (d = 1) => (wkAdd('glaube', d), ewLog('welt', `${WKN.gott} wird satter (+${d})`)),
  /* Sold in Wracker Münzen: Rohstoffe jetzt, gezählt für das Ende */
  wkSold = n => (wkAdd('sold', n), evGain(n)),
  /* Volk eines Heeres im Sold der Kulte: der Gegner dieser Runde, sonst ein fremdes */
  wkV = () => (S.opp && FAC[S.opp.fac] && S.opp.fac !== S.fac ? S.opp.fac : stFremde()[0]),
  wkLohn = (q = WKQ.lohnQ) => stRel(q),
  wkG = (a, d) => sagaG(WK, a, d),
  wkAkt = () => Math.floor(sagaM(WK).st / 3),
  wkWege = () => ['yema', 'velra', 'caelis'].filter(k => wkF(k)).length,
  wkWeiter = t => (sagaWeiter(WK), t);
/* Kapitel: erstes Kapitel eines Akts beginnt den Abschnitt (Runde 2), die anderen ab Runde 4 und 6 */
const wkKap = (id, c) => ({ id, ...(c === 0 ? { neu: 1, ab: 2 } : { ab: 2 + 2 * c }) });
SAGA[WK] = {
  n: 'Das Gold von Wrack',
  haupt: 1,
  kap: [
    ['wk11', 'wk12', 'wk13'],
    ['wk21', 'wk22', 'wk23'],
    ['wk31', 'wk32', 'wk33'],
    ['wk41', 'wk42', 'wk43'],
    ['wk51', 'wk52', 'wk53']
  ].flatMap(A => A.map((id, c) => wkKap(id, c))),
  /* Feldzug endete vor der Entscheidung: die Waage entscheidet den Akt */
  verpasst: seg => {
    const F = WKFIN[SAGA[WK].kap[seg + 2].id],
      t = wkWaage() >= 0 ? F.gut() : F.schlecht();
    sagaWeiter(WK, seg + 3);
    return `Ohne euch: ${t}`;
  },
  fin: st => {
    const F = WKFIN[SAGA[WK].kap[st].id];
    return F ? { sieg: F.sieg, niederlage: F.niederlage } : null;
  }
};
/* Entscheidungsschlacht oder Fernbleiben (letztes Kapitel jedes Akts) */
const wkSchlacht = (id, d) => ({
  n: 'In die Schlacht',
  d: () => (typeof d === 'function' ? d() : d),
  go: () => (sagaFinale(WK, WKFIN[id].sieg, WKFIN[id].niederlage), 'Die Banner werden entrollt.')
});
const wkFern = id => ({
  n: 'Fernbleiben',
  d: () => `Wrack entscheidet ohne euch – ${wkWaage() >= 0 ? 'im Moment wächst der Zweifel' : 'im Moment hält der Glaube an das Gold'}.`,
  go: () => {
    const t = wkWaage() >= 0 ? WKFIN[id].gut() : WKFIN[id].schlecht();
    sagaAbschnittFertig(WK);
    sagaLog(WK, t);
    return t;
  }
});
/* Ausgänge der Entscheidungen: sieg/niederlage (mit dem Heer), gut/schlecht (ohne das Heer, nach der Waage).
   „gut“ heißt hier nur: der Zweifel gewinnt – ob das gut ist, entscheidet erst das Ende. */
const WKFIN = {
  wk13: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Eintreiber des ${WKN.kontorG} sind verjagt. In ihrer Kasse liegt Gold, das glänzt wie jedes Gold, und ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter(`Die Eintreiber nehmen die Abgabe. Die Bauern vor Wrack zahlen jetzt dem ${WKN.kontor}, nicht mehr den Ordinalisten.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Bauern haben die Eintreiber mit Mistgabeln verjagt. Seitdem flüstert man auf den Märkten, das Kontor sei nicht so mächtig, wie es tut.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter(`Die Bauern haben gezahlt. Das ${WKN.kontor} verleiht ihnen jetzt das Saatgut zurück – gegen Zins.`))
  },
  wk23: {
    sieg: () => (wkAdd('zweifel', 2), wkF('chronik', 1), wkWeiter(`Das Archiv der Chronisten steht. Velra Kalt lässt euch eine Abschrift: ein Stadtplan Wracks, älter als die Stadt. Dazu ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter('Die Kodexwache versiegelt das Archiv. Velra Kalt steht nicht mehr im Register – für Wrack gibt es sie nicht mehr.')),
    gut: () => (wkAdd('zweifel', 1), wkF('chronik', 1), wkWeiter('Die Chronisten haben ihre Bestände in einer Nacht über die halbe Stadt verteilt. Die Kodexwache fand leere Regale.')),
    schlecht: () => (wkAdd('glaube', 2), wkWeiter(`Das Archiv ist versiegelt. Die Ordinalisten haben den Schlüssel an das ${WKN.kontor} verpachtet.`))
  },
  wk33: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Nacht der Fälligkeit ist überstanden. Die Söldner des ${WKN.waageG} ziehen ab, ihre Schuldbriefe bleiben im Schlamm. Bei ihnen: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Am Morgen fehlen drei Hauptleute. Man sieht sie später in Wrack, in den Farben des ${WKN.waageG}.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('In Wrack platzen die Schuldbriefe reihenweise. Azurell schickt Boten, die Fragen stellen, die niemand stellen sollte.')),
    schlecht: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Das ${WKN.waage} hat alle Schulden in Wrack aufgekauft. Auch die Gilden schulden jetzt.`))
  },
  wk43: {
    sieg: () => {
      if (wkF('seite') === 'kommune') {
        wkAdd('zweifel', 2);
        wkF('bresche', 1);
        return wkWeiter(`Die Mauer von Wrack hat eine Bresche. Die Kommune zieht in die Unterstadt, und in den Kontoren zählt niemand mehr. Aus der Beute: ${wkLohn(WKQ.lohnQ + 1)}.`);
      }
      wkAdd('glaube', 1);
      return wkWeiter(`Die Kommune weicht von den Mauern. Wrack feiert euch und zahlt in Münzen: ${wkSold(3)}. Dazu ${wkLohn(WKQ.lohnQ + 1)}.`);
    },
    niederlage: () => {
      if (wkF('seite') === 'kommune') return (wkAdd('glaube', 1), wkWeiter('Der Sturm scheitert an den Mauern. Die Gilden bezahlen ihre Verteidiger mit frischem Gold, und Wrack glaubt fester daran als je zuvor.'));
      wkF('bresche', 1);
      return (wkAdd('zweifel', 1), wkWeiter('Die Kommune steht in der Unterstadt. Wo sie war, sind die Märkte leer und die Münzen verschwunden.'));
    },
    gut: () => (wkAdd('zweifel', 1), wkF('bresche', 1), wkWeiter('Die Kommune hat eine Bresche geschlagen. In der Unterstadt gelten keine Münzen mehr, nur noch Tausch und Listen.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Mauern hielten. Die Kulte haben die Verteidigung bezahlt, und Wrack schuldet ihnen jetzt dafür.'))
  },
  wk53: {
    sieg: () => wkSchluss(true, true),
    niederlage: () => wkSchluss(false),
    gut: () => wkSchluss(false),
    schlecht: () => wkSchluss(false)
  }
};
/* Ende der Geschichte.
   Mit dem Heer gesiegt: weg entscheidet (flamme → herrscht; alle → sturz oder kommune; gilden → wandel).
   Sonst die Waage: Glaube vorn → herrscht; Zweifel vorn → kommune (Bresche) oder sturz. */
const wkEnde = sieg => {
  const w = wkF('weg');
  if (sieg) return w === 'flamme' ? 'herrscht' : w === 'gilden' ? 'wandel' : wkF('bresche') ? 'kommune' : 'sturz';
  return wkWaage() < 0 ? 'herrscht' : wkF('bresche') ? 'kommune' : 'sturz';
};
const wkSchluss = (sieg, lohn) => {
  const e = wkEnde(sieg);
  wkF('ende', e);
  sagaWeiter(WK);
  /* wer in Wracker Münzen bezahlt wurde, verliert sie, sobald die Wahrheit heraus ist */
  let weg = '';
  const sold = wkF('sold') || 0;
  if (e !== 'herrscht' && sold) {
    const n = Math.min(sold, evRawN());
    if (n) (evPayAny(n), (weg = ` Euer Sold aus Wrack zerfällt in euren Truhen zu nichts (${n} Rohstoffe).`));
  }
  return `Ende der Geschichte: ${WKENDE[e]()}${weg}${lohn ? ` Aus dem Prismatischen Turm: ${wkLohn(WKQ.lohnQ5)}.` : ''}`;
};
const WKENDE = {
  wandel: () =>
    `Die Gilden erfahren die Wahrheit zuerst, und die Stadt erst, als es Brot und neue Münzen aus Silber gibt. Velra Kalt schreibt die verbotene Geschichte ins Register. ${WKN.gott} hungert langsam, Jahr um Jahr, und seine Söhne verlieren ihre Kulte an die Langeweile. Wrack ist ärmer und ehrlicher. Ob es gerecht war, dass so wenige so lange entscheiden durften, fragt man sich noch heute.`,
  sturz: () =>
    `Die Flamme erlischt vor aller Augen. In einer einzigen Nacht verschwindet jede Münze Wracks, in Azurell und weit darüber hinaus. ${WKN.gott} schreit und verhungert. Doch am Morgen weiß niemand, wem das Brot gehört. Die Gilden kämpfen um die Speicher, die Kulte um die Gilden. Wrack ist frei – und brennt.`,
  kommune: () =>
    `Als die Münzen verschwinden, steht die Kommune schon in der Stadt. Kaalth verteilt Brot nach Listen und Arbeit nach Plänen. ${WKN.gott} verhungert ohne Opfer, die Kulte zerfallen. Wrack ist jetzt ein Teil von Kaalth. Ob das besser ist, darüber streiten die Leute leise.`,
  herrscht: () =>
    `Die Flamme brennt weiter, und Wrack glaubt weiter an sein Gold. Die Märkte sind voll, die Gilden einig, die Ordnung hält. ${WKN.gott} ist satt und wächst. Seine Söhne sitzen in allen Gildenräten, und niemand fragt mehr, woher das Gold kommt. Es funktioniert ja.`
};

/* ── Rundenzeile: wo Wrack steht ── */
hookOn('round', () => {
  if (!sagaOn() || sagaZu(WK) || (S.round || 0) < 2) return;
  const M = sagaM(WK);
  if (!M.st && !(S.sagaL && WK in S.sagaL)) return;
  S.msg0 = `${S.msg0 || ''} <b>Das Gold von Wrack · Akt ${wkAkt() + 1}: ${WKAKT[wkAkt()]}</b> (Zweifel ${wkF('zweifel') || 0} : ${wkF('glaube') || 0} Glaube)`;
});

const wkK = sagaKarte;
const wkFern3 = () => evRegs().filter(u => ['schuetzen', 'plaenkler', 'artillerie'].includes(roleKey(u.t)));
Object.assign(EVT, {
  /* ══ Akt I · Risse im Gold ══ */
  wk11: wkK({
    n: 'Ein Vertrag aus Wrack',
    t: () =>
      'Euer Heer lagert vor Wrack, der Stadt der Gilden. Ein Beamter der Ordinalisten bringt einen Vertrag mit sieben Siegeln: Schutz für das Umland, bezahlt in Wracker Münzen. Das Gold glänzt, es klingt, es riecht nach Gold. Man sagt, keine Münze der Welt sei so sicher wie diese.',
    o: [
      { n: 'In Münzen bezahlen lassen', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1).`, go: () => (wkGl(1), wkWeiter(`Der Beamte zählt euch vor: ${wkSold(3)}. Er zählt zweimal und lächelt beide Male.`)) },
      { n: 'Nur in Waren bezahlen lassen', d: () => '2 Rohstoffe in Eisen, Korn und Salz. Der Zweifel wächst (+1). Wissen +1.', go: () => (wkZw(1), wkG('gl', -1), wkWeiter(`Der Beamte stutzt. Niemand will Waren statt Gold. Er liefert trotzdem: ${evGain(2)}.`)) },
      { n: 'Den Vertrag ablehnen', d: () => 'Ihr bleibt unabhängig. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Der Beamte notiert euren Namen. In Wrack wird alles notiert.')) }
    ]
  }),
  wk12: wkK({
    n: 'Yema Sol',
    t: () =>
      `Eine Gläserne mit einem gesprungenen Prisma im Auge stolpert in euer Lager. Yema Sol, Messkünstlerin. ${wkF('sold') ? 'Sie starrt auf eure Soldtruhe' : 'Sie starrt auf den Geldbeutel eines Händlers im Tross'} und flüstert: „Sie flackern. In meinem Prisma flackern die Münzen – wie eine Kerze, an die jemand nicht mehr glaubt. Entweder ist mein Auge kaputt – oder das Gold.“ Für alle anderen glänzt es wie immer. Zwei Luminarchen suchen sie bereits.`,
    o: [
      { n: 'Sie messen lassen', d: () => '1 Arkan (oder 2 Rohstoffe) für ihre Instrumente. Ein Weg zur Wahrheit: die Störung des Zaubers. Der Zweifel wächst (+1). Wissen +1.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), wkF('yema', 1), wkZw(1), wkG('gl', -1), wkWeiter('Yema richtet ihr Prisma auf eine Münze und dreht es um ein Haar. Die Münze ist fort. Kein Rauch, kein Klang. Fort.')) },
      { n: 'Sie den Luminarchen übergeben', d: () => `2 Rohstoffe Belohnung. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter(`Die Luminarchen danken höflich und zahlen: ${evGain(2)}. Yema sieht sich nicht um.`)) },
      { n: 'Sie laufen lassen', d: () => 'Nicht eure Sache.', go: () => wkWeiter('Sie verschwindet in der Menge. Am nächsten Tag hört ihr, dass man in Wrack einer Gläsernen die Lizenz entzogen hat – wegen Steuerschulden.') }
    ]
  }),
  wk13: wkK({
    n: 'Die Eintreiber',
    t: () => `Ein Heer ${stGen(wkV())} zieht durch Wracks Umland, im Sold des ${WKN.kontorG}. Es treibt Abgaben ein, die keine Gilde je beschlossen hat. Der Hauptmann trägt einen Ring mit einem Mund ohne Augen. ${wkF('sold') ? 'Euer Vertrag verpflichtet euch, das Umland zu schützen.' : 'Die Bauern bitten euch um Hilfe.'}`,
    o: [
      wkSchlacht('wk13', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`),
      wkFern('wk13')
    ]
  }),
  /* ══ Akt II · Die verbotene Geschichte ══ */
  wk21: wkK({
    n: 'Der Flüchtling aus dem Goldkreis',
    t: () =>
      `Ein Jahr später. Ein Mann in verbrannter Priesterrobe bittet um Schutz: Caelis Vorr, einst Luminarch im inneren Goldkreis. Er wurde ins Kodexexil gestoßen – er steht in keinem Register mehr, kein Wirt darf ihn bewirten. „Ich weiß, wie die Flamme gebaut ist“, sagt er. „Und ich weiß, was in ihr wohnt. Eine der sechs Hüterinnen glaubt nicht mehr an das Gold. Ihr Teil der Flamme flackert.“${wkF('yema') ? ' Er erkennt Yema Sols Instrumente in eurem Tross und wird bleich.' : ''}`,
    o: [
      { n: 'Ihn aufnehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Ein Weg zur Wahrheit: die Flammenhüterinnen. Der Zweifel wächst (+1). Großzügigkeit +1.`, go: () => (wkF('caelis', 1), ew.calm(evRegs()), wkZw(1), wkG('gi', 1), wkWeiter(`Nachts erzählt er, leise: Der Glaube an das Gold nährt etwas. Es hat einen Namen – ${WKN.gott}. Und es hat Söhne.`)) },
      { n: 'Ihn ausliefern', d: () => `3 Rohstoffe Kopfgeld (Sold aus Wrack). ${WKN.gott} wird satter (+2). Gier +1.`, go: () => (wkGl(2), wkG('gi', -1), wkWeiter(`Die Luminarchen zahlen pünktlich: ${wkSold(3)}. Caelis sagt kein Wort, als man ihn abführt.`)) },
      { n: 'Ihn weiterschicken', d: () => 'Ein Pferd und Brot, mehr nicht.', go: () => wkWeiter('Er reitet Richtung Splitterwald. Wer nirgends steht, hat dort noch Platz.') }
    ]
  }),
  wk22: wkK({
    n: 'Die Chronistin',
    t: () =>
      'Velra Kalt, Chronistin, sucht Söldner, die nicht lesen können. Sie will die verbotenen Bestände aus dem Archiv schaffen, bevor die Ordinalisten sie versiegeln. Eine Seite fällt dabei zu Boden: ein Stadtplan, auf dem Wrack schon einmal stand – als Ruine. Daneben ein Satz in alter Schrift: „Als das Gold ging, ging die Stadt.“',
    o: [
      { n: 'Die Bestände bewachen', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')} (Kisten als Deckung). Ein Weg zur Wahrheit: die Chronik. Der Zweifel wächst (+1). Ordnung +1.`, go: () => (wkF('velra', 1), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt knapp. „Nicht jeder, der die Wahrheit kennt, darf sie verbreiten“, sagt sie. „Auch ihr nicht.“')) },
      { n: 'Eine Abschrift an Grinhilda verkaufen', d: () => '3 Rohstoffe. Der Zweifel wächst (+1). List +1.', go: () => (wkF('grinhilda', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Die Informationshändlerin nimmt die Seite, ohne sie anzusehen, und zahlt in Waren: ${evGain(3)}. „Gold nehme ich nicht“, sagt sie. „Ihr wisst jetzt, warum.“`)) },
      { n: `Dem ${WKN.kontor} Bescheid geben`, d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Gier +1.`, go: () => (wkGl(1), wkG('gi', -1), wkWeiter(`Das Kontor zahlt großzügig: ${wkSold(4)}. Es zahlt immer großzügig.`)) }
    ]
  }),
  wk23: wkK({
    n: 'Die Kodexwache',
    t: () => `Das ${WKN.kontor} hat die Ordinalisten gekauft, und die Ordinalisten schicken die Kodexwache gegen das Archiv der Chronisten. Ein Heer ${stGen(wkV())} marschiert mit ihr, in neuen Röcken mit dem Zeichen der Fülle. ${wkF('velra') ? 'Velra Kalt steht hinter euren Reihen.' : 'Velra Kalt steht allein vor der Tür.'}`,
    o: [wkSchlacht('wk23', `Sieg in dieser Schlacht: der Zweifel wächst (+2) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`), wkFern('wk23')]
  }),
  /* ══ Akt III · Die Kulte ══ */
  wk31: wkK({
    n: 'Die Illusionskammer',
    t: () =>
      `Grinhilda empfängt euch in einem Raum, dessen Wände euer eigenes Lager zeigen, von oben, in Echtzeit. Sie weiß, wer in Wrack wem gehört: das ${WKN.waage} aus Azurell, das ${WKN.kontor}, die ${WKN.laecheln} unter den Gläsernen. „Drei Häuser, drei Brüder, ein Vater“, sagt sie. „Der Preis ist kein Gold.“${wkF('grinhilda') ? ' Sie erinnert sich an euch und eure Abschrift.' : ''}`,
    o: [
      { n: 'Ein Geheimnis des Heeres verraten', d: () => 'Ihr erfahrt, wo die Kulte schon sitzen. Der Zweifel wächst (+1). List +1.', go: () => (wkF('kulte', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Ihr erzählt ihr, wovor eure Hauptleute nachts Angst haben. Sie erzählt euch, dass ${WKN.ich} in jedem Gildenrat einen Stuhl hat.`)) },
      { n: 'Mit einer Erinnerung bezahlen', d: () => `${ewD.big(evRegs(), 'ld', -2, 'Alle Regimenter')} – sie nimmt euch die Erinnerung an einen Sieg. Der Zweifel wächst (+1).`, go: () => (wkF('kulte', 1), ew.big(evRegs(), 'ld', -2), wkZw(1), wkWeiter('Ihr wisst danach nicht mehr, welchen Sieg ihr hergegeben habt. Nur, dass ihr etwas wisst, das ihr vorher nicht wusstet.')) },
      { n: 'Ihr Wracker Gold anbieten', d: () => 'Sie lacht euch aus.', go: () => (wkGl(1), wkWeiter('„Ihr glaubt noch dran“, sagt sie. „Wie niedlich.“ Die Wände zeigen wieder Steine.')) }
    ]
  }),
  wk32: wkK({
    n: 'Das Lächeln im Lager',
    t: () =>
      `Im eigenen Lager zahlt jemand Löhne – nicht ihr. Ein Regiment trägt neue Klingen und ein kleines Zeichen am Kragen: ein Lächeln. Die ${WKN.laecheln} sagt jedem Hauptmann dasselbe: „Ihr seid der Beste hier. Die anderen wissen es nur noch nicht.“ Saria Velm, eine Dissidentin aus Wrack, bietet an, den Kult in eurem Lager bloßzustellen – mit Beweisen, die sie selbst gefälscht hat.`,
    o: [
      { n: 'Saria lügen lassen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)} – es gibt ein Handgemenge. Der Zweifel wächst (+1). List +1.`, go: () => (wkF('saria', 1), ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', -1), wkWeiter('Ihre Beweise sind falsch, der Kult ist echt. Die Zeichen landen im Feuer. „Manchmal muss man lügen, damit die Wahrheit eine Chance hat“, sagt sie.')) },
      { n: 'Selbst mehr zahlen', d: () => '3 Rohstoffe. Das Regiment bleibt euch treu. Großzügigkeit +1.', ok: () => evRawN() >= 3, go: () => (evPayAny(3), wkG('gi', 1), wkWeiter('Das Regiment nimmt euer Geld und das des Kults. Fürs Erste kämpft es für euch.')) },
      { n: 'Den Kult gewähren lassen', d: () => `${ewD.big(ewTop(evRegs(), 2), 'atk', 2)} – sie halten sich für unbesiegbar. ${WKN.gott} wird satter (+1).`, go: () => (wkF('unterwandert', 1), ew.big(ewTop(evRegs(), 2), 'atk', 2), wkGl(1), wkWeiter('Eure besten Regimenter stehen gerader. Sie grüßen die anderen nicht mehr.')) }
    ]
  }),
  wk33: wkK({
    n: 'Die Nacht der Fälligkeit',
    t: () => `Das ${WKN.waage} aus Azurell ruft in einer Nacht alle Schulden Wracks zurück. Wer nicht zahlen kann, zahlt mit Dienst. Ein Heer ${stGen(wkV())} im Sold des Hauses steht vor eurem Lager und will ${wkF('sold') ? 'euren Sold mit Zinsen zurück' : 'auch von euch Dienst'}.${wkF('unterwandert') ? ' Ein paar eurer Hauptleute wissen schon, auf welcher Seite sie morgen stehen.' : ''}`,
    o: [wkSchlacht('wk33', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1), Hauptleute laufen über.`), wkFern('wk33')]
  }),
  /* ══ Akt IV · Die Belagerung ══ */
  wk41: wkK({
    n: 'Gesandte aus Kaalth',
    t: () =>
      `Die Kommune aus Kaalth zieht vor Wrack. Ihre Gesandten tragen kein Gold, nur Listen. „Wir wissen, was die Münzen sind“, sagen sie. „Wenn die Mauer fällt, fällt die Lüge. Kämpft mit uns.“ Am selben Abend kommt ein Bote der Gilden: Wrack zahlt das Dreifache für jeden, der die Mauern hält.${wkF('caelis') ? ' Caelis Vorr warnt: „Wer das Gold zu schnell nimmt, nimmt den Leuten das Brot.“' : ''}`,
    o: [
      { n: 'Mit der Kommune ziehen', d: () => `${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Der Zweifel wächst (+2). Freiheit +1.`, go: () => (wkF('seite', 'kommune'), ew.big(evRegs(), 'ld', 2), wkZw(2), wkG('or', -1), wkWeiter('Die Kommune trägt euren Namen in ihre Listen ein. Ihr seid jetzt Genossen – ob ihr wollt oder nicht.')) },
      { n: 'Für Wrack die Mauern halten', d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkF('seite', 'wrack'), wkGl(1), wkG('or', 1), wkWeiter(`Die Gilden zahlen im Voraus: ${wkSold(4)}. So viel Gold, so schnell – als koste es sie nichts.`)) },
      { n: 'Beide hinhalten', d: () => `${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. Ihr bleibt bei Wrack, aber nur auf dem Papier. List +1.`, go: () => (wkF('seite', 'wrack'), ew.big(evRegs(), 'ini', 2), wkG('eh', -1), wkWeiter('Ihr unterschreibt bei den Gilden und schickt der Kommune Wein. Beide halten euch für Verbündete.')) }
    ]
  }),
  wk42: wkK({
    n: 'Der Sturm auf die Kontore',
    t: () => `In Azurell hat ein Bankier eine Münze in die Hand genommen, und sie war fort. Das Gerücht ist schneller als jedes Pferd. In Wrack stürmen die Leute die Kontore und wollen Brot statt Gold. ${WKN.neid} und ${WKN.gier} streiten öffentlich, wessen Kult die Schuld trägt. Die Flammenhüterinnen schicken Wachen auf die Straßen.`,
    o: [
      { n: 'Die Straßen beruhigen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (ew.calm(evRegs()), wkGl(1), wkG('or', 1), wkWeiter('Eure Leute verteilen Brot aus dem Tross. Die Menge beruhigt sich. Am nächsten Tag nimmt sie wieder Gold.')) },
      { n: 'Die Speicher plündern', d: () => '4 Rohstoffe. Der Zweifel wächst (+1). Gier +1.', go: () => (wkZw(1), wkG('gi', -1), wkWeiter(`Wer zuerst kommt, nimmt sich, was echt ist: ${evGain(4)}.`)) },
      { n: 'Die Söhne gegeneinander hetzen', d: () => `${ewD.big(wkFern3(), 'atk', 3, 'Deine Fernkämpfer')} – Waffen aus dem Kontor. Der Zweifel wächst (+1).`, go: () => (ew.big(wkFern3(), 'atk', 3), wkZw(1), wkWeiter(`Ein Brief hier, ein Gerücht dort. Das ${WKN.waage} und das ${WKN.kontor} gehen aufeinander los, und ihre Waffenkammern stehen offen.`)) }
    ]
  }),
  wk43: wkK({
    n: 'Die Mauern von Wrack',
    t: () =>
      wkF('seite') === 'kommune'
        ? `Die Kommune stürmt. Auf der Mauer steht ein Heer ${stGen(wkV())} im Sold der Gilden, bezahlt mit Gold, das es nicht gibt.`
        : `Die Kommune stürmt. Vor der Mauer steht ein Heer ${stGen(wkV())}, das für Kaalth kämpft, und hinter euch zählen die Gilden eure Toten.`,
    o: [
      wkSchlacht('wk43', () => `Sieg in dieser Schlacht: ${wkF('seite') === 'kommune' ? 'die Mauer fällt, der Zweifel wächst (+2)' : 'die Mauer hält, dazu Sold aus Wrack'} und ein Gegenstand der Güte ${WKQ.lohnQ + 1}. Niederlage: ${wkF('seite') === 'kommune' ? 'die Mauer hält' : 'die Kommune bricht ein'}.`),
      wkFern('wk43')
    ]
  }),
  /* ══ Akt V · Die Flamme ══ */
  wk51: wkK({
    n: 'Die sechste Hüterin',
    t: () => {
      const n = wkWege();
      return `${wkF('bresche') ? 'Die Unterstadt gehört der Kommune. ' : ''}Im Prismatischen Turm flackert die Flamme. Die sechste Hüterin – die, deren Zweifel die Münzen flackern ließ – schickt euch eine Botschaft: ${WKN.gott} ist so satt, dass er die Flamme selbst halten will. Danach braucht er die Hüterinnen nicht mehr. ${n ? `Ihr kennt ${['', 'einen Weg', 'zwei Wege', 'alle drei Wege'][n]} zur Wahrheit.` : 'Ihr kennt keinen Weg zur Wahrheit. Sie bittet euch trotzdem.'}`;
    },
    o: [
      { n: 'Was ihr wisst, zusammentragen', d: () => `${ewD.big(evRegs(), 'atk', wkWege() + 1, 'Alle Regimenter')} – je mehr Wege zur Wahrheit, desto mehr. Der Zweifel wächst (+1).`, go: () => (ew.big(evRegs(), 'atk', wkWege() + 1), wkZw(1), wkWeiter(['Yema misst', 'Velra liest', 'Caelis erinnert sich'].filter((_, i) => wkF(['yema', 'velra', 'caelis'][i])).join(', ') + (wkWege() ? '. Zum ersten Mal sieht jemand das ganze Bild.' : 'Ihr tappt im Dunkeln. Aber ihr tappt.'))) },
      { n: 'Der Hüterin Schutz schwören', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}. Ehre +1.`, go: () => (ew.big(evRegs(), 'hpP', 20), wkG('eh', 1), wkWeiter('Sie segnet eure Banner mit Licht aus dem Turm. Es ist das einzige Licht in Wrack, das nichts kostet.')) }
    ]
  }),
  wk52: wkK({
    n: 'Wer darf es wissen?',
    t: () =>
      `${WKN.gott} spricht zu euch, mit der Stimme jedes Händlers, den ihr je getroffen habt: „Lasst die Flamme brennen. Alle sind zufrieden. Was ist an der Wahrheit so viel wert?“ Saria Velm will es allen sagen, sofort, von den Dächern. Velra Kalt will es den Gilden sagen, langsam, mit Brot in den Händen. Und die Hüterin fragt nur: „Wer darf es wissen?“`,
    o: [
      { n: 'Allen, sofort', d: () => `${ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter')}. Die Flamme soll vor aller Augen erlöschen. Freiheit +1.`, go: () => (wkF('weg', 'alle'), ew.big(evRegs(), 'ld', 3), wkZw(1), wkG('or', -1), wkWeiter('Saria lacht zum ersten Mal ehrlich. „Dann zählen wir alle mit.“')) },
      { n: 'Den Gilden zuerst', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')}. Die Wahrheit soll langsam kommen. Ordnung +1.`, go: () => (wkF('weg', 'gilden'), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt. „Wenige entscheiden für viele. Das ist nicht gerecht. Aber es ist ein Anfang.“')) },
      { n: 'Niemandem: die Flamme schützen', d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}, 4 Rohstoffe (Sold aus Wrack). Der Gott herrscht, aber Wrack bleibt ruhig.`, go: () => (wkF('weg', 'flamme'), ew.big(evRegs(), 'atk', 3), wkGl(2), wkWeiter(`Die Gilden zahlen, schneller als je zuvor: ${wkSold(4)}. Ein Mund ohne Augen lächelt.`)) }
    ]
  }),
  wk53: wkK({
    n: 'Der Prismatische Turm',
    t: () =>
      wkF('weg') === 'flamme'
        ? `Saria Velm und ihre Leute wollen den Turm stürmen und die Flamme löschen. Vor euch: ein Heer ${stGen(wkV())}, das ihr folgt. Hinter euch brennt das Gold.`
        : `Die Kulte verteidigen den Prismatischen Turm mit allem, was sie haben. Vor euch: ein Heer ${stGen(wkV())} mit Augen, die nur noch Preise sehen. Dahinter atmet ${WKN.gott}.`,
    o: [wkSchlacht('wk53', `Sieg in dieser Schlacht: euer Weg entscheidet Wracks Ende, dazu ein Gegenstand der Güte ${WKQ.lohnQ5}. Niederlage: die Waage entscheidet.`), wkFern('wk53')]
  })
});
REAKX.push(
  () =>
    `<b>Hauptstory „Das Gold von Wrack“:</b> In fünf Akten, einer je Feldzug (Kapitel ab Schlacht 2, 4 und 6), erzählt die Welt von Wrack, der Stadt der Gilden, deren Gold ein Zauber ist – und von ${WKN.gott}, der aus dem Glauben an dieses Gold wächst, seinen Söhnen und ihren Kulten. Dein Heer ist ein Söldnerheer am Rand: Es nimmt Verträge an, schützt oder verrät Menschen, die die Wahrheit kennen, und wählt am Ende, wer sie erfahren darf. Die Waage aus Zweifel und Glaube entscheidet, was ohne euch geschieht. Endet ein Feldzug vor der Entscheidung, geht die Welt ohne euch weiter.`
);
