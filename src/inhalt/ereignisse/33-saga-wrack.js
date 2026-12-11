/* Autobattler · Hauptstory „Das Gold von Wrack“ (Florens, 11.12.: 19:07 „es geht um den aufstieg eines chaosgottes
   (der kapitalimus), der mit seinen söhnen, neid, gier und egoismus (so heißen sie auch nicht) anhänger sucht. diese
   finden sich in kulten (firmen) zusammen, die alles unterwandern.“; 19:12 sein RPG-Setting „Wrack“
   (knowledge/wrack-setting.md); 19:17 Karte: „Glaube an das Geld nährt ihn“; 17:47 „die story passiert im
   hintergrund. wir sind nicht der protagonist, sondern ein am konflikt beteiligtes heer.“). Doc: claude/hauptstory.md
   Eine Sage (kern/regeln/33-saga.js) mit zehn Akten, ein Akt je Feldzug, je drei Kapitel (Runde 2, 3, 4 oder später).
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
/* ab: erstes Kapitel eines Akts; die nächsten folgen Runde für Runde (gap 1) – viele kurze Feldzüge (Rogue-like-Pacing) */
const WKQ = { lohnQ: 3, lohnQ5: 5, ab: 2, gap: 1 };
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
/* feindliche Generäle dürfen diese Namen nicht tragen (33-feldherren.js) */
if (typeof namenFest === 'function') namenFest(...Object.values(WKN));
const WKAKT = ['Die Stadt der Gilden', 'Die Nachbarn', 'Risse im Gold', 'Der Flüchtling aus dem Goldkreis', 'Die verbotene Geschichte', 'Die Söhne', 'Unterwanderung', 'Die Gegenreaktion', 'Die Belagerung', 'Die Flamme'];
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
/* zehn Akte (Florens, 19:51); Akt I stellt nur die Stadt vor (19:45). Kapitel: erstes Kapitel eines Akts beginnt den Abschnitt (Runde 2), die anderen ab Runde 3 und 4 */
const wkKap = (id, c) => ({ id, ...(c === 0 ? { neu: 1, ab: WKQ.ab } : { ab: WKQ.ab + c }) });
SAGA[WK] = {
  n: 'Das Gold von Wrack',
  haupt: 1,
  gap: WKQ.gap,
  kap: [
    ['wk01', 'wk02', 'wk03'],
    ['wk11', 'wk12', 'wk13'],
    ['wk21', 'wk22', 'wk23'],
    ['wk31', 'wk32', 'wk33'],
    ['wk41', 'wk42', 'wk43'],
    ['wk51', 'wk52', 'wk53'],
    ['wk61', 'wk62', 'wk63'],
    ['wk71', 'wk72', 'wk73'],
    ['wk81', 'wk82', 'wk83'],
    ['wk91', 'wk92', 'wk93']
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
/* Orte je Kapitel (Florens, 21:29: „Die Auswahl der Schlachtfelder muss zur Geschichte passen.“): Landschaften der
   Gegend und für die Entscheidung der Ort selbst. Wrack und sein Umland: Grünland und Blütenland; Korsval im Norden:
   Winterland; Splitterwald im Westen: Herbstland; Kaalth im Osten: Steppe. Kartenmerkmale: village, ruins, marks. */
const wkMk = (M, k) => !!(M.marks && M.marks.some(m => m[0] === k)),
  WKGEGEND = { wrack: ['', 'bluete'], korsval: ['winter'], splitter: ['herbst'], kaalth: ['steppe', ''] },
  WKORT = {
    wk01: { g: 'wrack' },
    wk02: { g: 'wrack' },
    wk03: { g: 'splitter', n: 'Die Karawane aus Azurell – im Splitterwald', ziel: M => /wald|hain|lichtung/i.test(M.n) },
    wk11: { g: 'korsval' },
    wk12: { g: 'splitter' },
    wk13: { g: 'kaalth', n: 'Die Grenzmühle', ziel: M => wkMk(M, 'muehle') },
    wk21: { g: 'wrack' },
    wk22: { g: 'wrack' },
    wk23: { g: 'wrack', n: 'Die Eintreiber – in Wracks Umland', ziel: M => !!M.village },
    wk31: { g: 'wrack' },
    wk32: { g: 'wrack' },
    wk33: { g: 'splitter', n: 'Die Häscher des Lichts', ziel: M => /wald|hain|lichtung/i.test(M.n) },
    wk41: { g: 'wrack' },
    wk42: { g: 'wrack' },
    wk43: { g: 'wrack', n: 'Die Kodexwache vor dem Archiv', ziel: M => wkMk(M, 'turm') },
    wk51: { g: 'wrack' },
    wk52: { g: 'wrack' },
    wk53: { g: 'wrack', n: 'Der Krieg der Häuser', ziel: M => wkMk(M, 'muehle') || wkMk(M, 'brunnen') },
    wk61: { g: 'wrack' },
    wk62: { g: 'wrack' },
    wk63: { g: 'wrack', n: 'Die Nacht der Fälligkeit', ziel: M => !!M.village },
    wk71: { g: 'wrack' },
    wk72: { g: 'wrack' },
    wk73: { g: 'wrack', n: 'Die Lichtgarde in der Unterstadt', ziel: M => !!M.village },
    wk81: { g: 'wrack' },
    wk82: { g: 'wrack' },
    wk83: { g: 'wrack', n: 'Die Mauern von Wrack', ziel: M => /mauer|feste|burg/i.test(M.n) },
    wk91: { g: 'wrack' },
    wk92: { g: 'wrack' },
    wk93: { g: 'wrack', n: 'Der Prismatische Turm', ziel: M => wkMk(M, 'turm') }
  };
SAGA[WK].ort = i => {
  const O = WKORT[SAGA[WK].kap[i].id];
  return O && { bio: WKGEGEND[O.g], ziel: O.ziel, n: O.n };
};
/* Entscheidungsschlacht oder Fernbleiben (letztes Kapitel jedes Akts) */
const wkSchlacht = (id, d) => ({
  n: 'In die Schlacht',
  d: () => (typeof d === 'function' ? d() : d),
  go: () => (sagaFinale(WK, WKFIN[id].sieg, WKFIN[id].niederlage), 'Die Banner werden entrollt.')
});
const wkFern = id => ({
  n: 'Fernbleiben',
  d: () => `Wrack entscheidet ohne euch${wkWaage() > 0 ? ' – im Moment wächst der Zweifel' : wkWaage() < 0 ? ' – im Moment hält der Glaube an das Gold' : ''}.`,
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
    sieg: () => (wkAdd('glaube', 1), wkF('muehle', 1), wkWeiter(`Die Grenzmühle gehört wieder Wrack. Die Ordinalisten zahlen: ${wkSold(2)}, dazu ${wkLohn()}. In Kaalth schreibt man euren Namen auf eine Liste.`)),
    niederlage: () => wkWeiter('Kaalth hält die Mühle. Die Kommune mahlt dort jetzt Korn für alle, die es brauchen – auch für Bauern aus Wrack.'),
    gut: () => wkWeiter('Ein anderes Heer hat die Mühle zurückgeholt. Die Ordinalisten haben sie gleich verpachtet.'),
    schlecht: () => wkWeiter('Kaalth hält die Mühle. Wrack schickt einen Protestbrief mit sieben Siegeln.')
  },
  wk03: {
    sieg: () => (wkAdd('glaube', 1), wkWeiter(`Die Karawane rollt durch Wracks Tor. Die Gilden zahlen pünktlich: ${wkSold(2)}, und dazu ${wkLohn()}. Das Gold glänzt wie kein anderes.`)),
    niederlage: () => wkWeiter('Die Karawane ist verloren. Die Ordinalisten schreiben den Schaden in ihre Bücher – unter eurem Namen.'),
    gut: () => (wkAdd('glaube', 1), wkWeiter('Ein anderes Heer hat die Karawane herausgeholt. Wrack feiert es mit Gold.')),
    schlecht: () => wkWeiter('Die Karawane ist im Splitterwald verschwunden. In Azurell steigen die Zinsen.')
  },
  wk23: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Eintreiber des ${WKN.kontorG} sind verjagt. In ihrer Kasse liegt Gold, das glänzt wie jedes Gold, und ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter(`Die Eintreiber nehmen die Abgabe. Die Bauern vor Wrack zahlen jetzt dem ${WKN.kontor}, nicht mehr den Ordinalisten.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Bauern haben die Eintreiber mit Mistgabeln verjagt. Seitdem flüstert man auf den Märkten, das Kontor sei nicht so mächtig, wie es tut.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter(`Die Bauern haben gezahlt. Das ${WKN.kontor} verleiht ihnen jetzt das Saatgut zurück – gegen Zins.`))
  },
  wk33: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Häscher des Lichts ziehen ohne Beute ab. ${wkF('caelis') ? 'Caelis Vorr bleibt bei euch.' : 'Die Verbannten im Splitterwald bleiben frei.'} In ihrem Gepäck: ${wkLohn()}.`)),
    niederlage: () => {
      const t = `Die Häscher nehmen mit, was sie suchten. ${wkF('caelis') ? 'Caelis Vorr wird in Ketten nach Wrack gebracht.' : 'Ein Dutzend Verbannte wird in Ketten nach Wrack gebracht.'}`;
      return (wkAdd('glaube', 1), wkF('caelis', 0), wkWeiter(t));
    },
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Häscher des Lichts haben sich im Splitterwald verlaufen. Man sagt, die Bäume hätten ihnen den Weg verstellt.')),
    schlecht: () => (wkAdd('glaube', 1), wkF('caelis', 0), wkWeiter('Die Häscher des Lichts haben jeden Verbannten gefunden, den sie suchten. Auch Caelis Vorr.'))
  },
  wk43: {
    sieg: () => (wkAdd('zweifel', 2), wkF('chronik', 1), wkWeiter(`Das Archiv der Chronisten steht. Velra Kalt lässt euch eine Abschrift: ein Stadtplan Wracks, älter als die Stadt. Dazu ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter('Die Kodexwache versiegelt das Archiv. Velra Kalt steht nicht mehr im Register – für Wrack gibt es sie nicht mehr.')),
    gut: () => (wkAdd('zweifel', 1), wkF('chronik', 1), wkWeiter('Die Chronisten haben ihre Bestände in einer Nacht über die halbe Stadt verteilt. Die Kodexwache fand leere Regale.')),
    schlecht: () => (wkAdd('glaube', 2), wkWeiter(`Das Archiv ist versiegelt. Die Ordinalisten haben den Schlüssel an das ${WKN.kontor} verpachtet.`))
  },
  wk53: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Das Heer des ${WKN.kontorG} ist geschlagen. Die beiden Häuser lecken ihre Wunden, und keines traut dem anderen. Aus der Beute: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter(`Das ${WKN.kontor} hat gesiegt und das ${WKN.waage} gleich aufgekauft. Aus zwei Kulten wird einer.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Der Krieg der Häuser hat beide ausbluten lassen. In Wrack lacht man über sie – leise.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Häuser haben sich geeinigt. Wer zahlt, bestimmen sie jetzt gemeinsam.'))
  },
  wk63: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Nacht der Fälligkeit ist überstanden. Die Söldner des ${WKN.waageG} ziehen ab, ihre Schuldbriefe bleiben im Schlamm. Bei ihnen: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Am Morgen fehlen drei Hauptleute. Man sieht sie später in Wrack, in den Farben des ${WKN.waageG}.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('In Wrack platzen die Schuldbriefe reihenweise. Azurell schickt Boten, die Fragen stellen, die niemand stellen sollte.')),
    schlecht: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Das ${WKN.waage} hat alle Schulden in Wrack aufgekauft. Auch die Gilden schulden jetzt.`))
  },
  wk73: {
    sieg: () => (wkAdd('zweifel', 2), wkWeiter(`Die Lichtgarde ist geschlagen. In der Unterstadt hängen am Morgen Zettel: „Gold ist nur Glaube.“ Bei den Gefallenen: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter('Die Lichtgarde zieht durch die Unterstadt. Wer zweifelt, zweifelt jetzt leise.')),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Unterstadt hat die Lichtgarde mit Barrikaden empfangen. Sie ist umgekehrt.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Lichtgarde hat die Unterstadt durchkämmt. Die Kodexlisten sind länger als je zuvor.'))
  },
  wk83: {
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
  wk93: {
    sieg: () => wkSchluss(true, true),
    niederlage: () => wkSchluss(false),
    gut: () => wkSchluss(false),
    schlecht: () => wkSchluss(false)
  }
};
/* Ausgang jedes Akts merken (r1 … r4: sieg/niederlage/gut/schlecht) – für den Rückblick zu Beginn des nächsten Akts */
Object.keys(WKFIN).forEach(id =>
  Object.keys(WKFIN[id]).forEach(k => {
    const f = WKFIN[id][k];
    WKFIN[id][k] = () => (wkF(`r${id[2]}`, k), f());
  })
);
/* Rückblick: Florens, 19:42: „reichen die events um die story zu verstehen? wrack als stadt ist dem spieler nicht
   bekannt“. Zwischen zwei Akten liegt ein ganzer Feldzug – jeder Akt beginnt mit einem kurzen „Was bisher geschah“. */
const wkZwV = k => ['sieg', 'gut'].includes(wkF(k));
const WKRUECK = {
  wk01: () => `Wrack ist die reichste Stadt weit und breit: eine Festung voller Säulenhallen und Fachwerkgassen, regiert nicht von einem König, sondern von Gilden. Ihr Gold gilt überall als das sicherste der Welt. In den Tavernen erzählt man ein Kindermärchen von einem Gott, der vom Gold lebt – ${WKN.gott}, der Satte.`,
  wk11: () =>
    `Was bisher geschah: Vor einem Jahr stand euer Heer zum ersten Mal vor Wrack, der Stadt der Gilden. Die Ordinalisten verwalten dort jede Abgabe, die Luminarchen hüten im Prismatischen Turm eine heilige Flamme, und die Gläsernen messen alles nach. ${{ sieg: 'Die Karawane aus Azurell kam mit eurer Hilfe sicher an.', gut: 'Die Karawane aus Azurell kam ohne euch sicher an.' }[wkF('r0')] || 'Die Karawane aus Azurell ging verloren, und Wrack hat es nicht vergessen.'}`,
  wk21: () =>
    `Was bisher geschah: Im letzten Jahr habt ihr Wracks Nachbarn kennengelernt: die Arkanisten von Korsval, die Verbannten im Splitterwald und die Kommune von Kaalth, Wracks alte Rivalin. ${wkZwV('r1') ? 'Die Grenzmühle gehört seitdem wieder Wrack.' : 'Kaalth hält seitdem die Grenzmühle.'}`,
  wk31: () =>
    `Was bisher geschah: Vor einem Jahr lagerte euer Heer wieder vor Wrack. ${wkF('yema') ? 'Yema Sol hat euch gezeigt, dass eine Wracker Münze einfach verschwinden kann.' : 'Eine Gelehrte behauptete, Wracks Münzen flackerten.'} ${wkZwV('r2') ? `Die Eintreiber des ${WKN.kontorG} wurden aus dem Umland vertrieben.` : `Das ${WKN.kontor}, ein mächtiges Handelshaus, treibt seitdem im Umland die Abgaben ein.`}`,
  wk41: () =>
    `Was bisher geschah: ${wkF('caelis') ? 'Caelis Vorr, ein verbannter Priester der Flamme, zieht mit eurem Tross. Er sagt, jede Wracker Münze sei ein Zauber.' : 'Ein verbannter Priester der Flamme behauptete, jede Wracker Münze sei ein Zauber.'} ${wkZwV('r3') ? 'Die Häscher des Lichts wurden zurückgeschlagen.' : 'Die Häscher des Lichts haben bekommen, was sie wollten.'}`,
  wk51: () =>
    `Was bisher geschah: Immer mehr Leute flüstern, Wracks Gold sei nur ein Zauber, gehalten von einer Flamme im Prismatischen Turm – und ein Gott namens ${WKN.gott} lebe vom Glauben daran. ${wkZwV('r4') ? 'Das Archiv der Chronisten mit Wracks verbotener Geschichte wurde gerettet.' : 'Das Archiv der Chronisten mit Wracks verbotener Geschichte ist versiegelt.'}`,
  wk61: () =>
    `Was bisher geschah: Hinter drei Handelshäusern stehen die drei Söhne von ${WKN.gott}. ${wkZwV('r5') ? 'Im Krieg der Häuser haben sich ihre Kulte gegenseitig geschwächt.' : 'Ihre Kulte sind aus dem Krieg der Häuser stärker hervorgegangen.'}`,
  wk71: () =>
    `Was bisher geschah: Die Kulte der Söhne haben Wracks Gilden unterwandert. ${wkZwV('r6') ? `Die Schuldbriefe des ${WKN.waageG} sind geplatzt, und in Wrack wächst der Zweifel am Gold.` : `Das ${WKN.waage} hält seitdem Wracks Schulden in der Hand.`}`,
  wk81: () =>
    `Was bisher geschah: Wrack hat sich gegen den Zweifel gewehrt. Die Flammenhüterinnen ließen Zweifler verhaften, und die Lichtgarde zog durch die Straßen. ${wkZwV('r7') ? 'Sie wurde aufgehalten.' : 'Sie hat die Unterstadt durchkämmt.'}`,
  wk91: () =>
    `Was bisher geschah: Die Kommune aus Kaalth hat Wrack belagert. ${wkF('bresche') ? 'Ihre Truppen halten die Unterstadt, und dort gilt kein Gold mehr.' : 'Wracks Mauern haben gehalten.'} ${wkWaage() >= 0 ? 'Der Zweifel am Gold ist größer als je zuvor.' : `${WKN.gott} ist satter als je zuvor.`}`
};
const wkVor = (id, t) => `<i>${WKRUECK[id]()}</i><br>${t}`;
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
  /* ══ Akt I · Die Stadt der Gilden (Florens, 19:45: „die geschichte muss langsamer erzählt werden … es reicht, wenn
     am anfang wrack als stadt eingeführt wird, mit ihren gilden etc.“) – noch kein Geheimnis, nur die Stadt ══ */
  wk01: wkK({
    n: 'Vor den Toren von Wrack',
    t: () =>
      wkVor('wk01', 'Euer Heer erreicht Wrack. Vor dem Tor steht kein Wächter, sondern ein Schreibpult. Ein Beamter der Ordinalisten – der Gilde, die in Wrack jede Abgabe, jede Genehmigung und jedes Siegel verwaltet – will euer Heer ins Register der Chronisten eintragen. „Wer nicht im Register steht“, sagt er freundlich, „hat in Wrack keine Rechte. Auch kein Recht auf Lohn.“'),
    o: [
      { n: 'Sich eintragen lassen', d: () => '1 Rohstoff Gebühr. Euer Heer steht im Register. Ordnung +1.', ok: () => evRawN() >= 1, go: () => (evPayAny(1), wkF('register', 1), wkG('or', 1), wkWeiter('Der Beamte schreibt euren Namen, eure Stärke und eure Farben auf. Dann stempelt er dreimal. Ihr seid jetzt jemand in Wrack.')) },
      { n: 'Einen Schreiber bestechen', d: () => '2 Rohstoffe. Ihr steht im Register – mit ein paar Regimentern mehr, als ihr habt. List +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('register', 1), wkG('eh', -1), wkWeiter('Der Schreiber zwinkert. Auf dem Papier seid ihr jetzt ein gewaltiges Heer.')) },
      { n: 'Draußen lagern', d: () => 'Kein Eintrag, keine Gebühr. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Ihr schlagt das Lager vor den Mauern auf. Für Wrack gibt es euch nicht – noch nicht.')) }
    ]
  }),
  wk02: wkK({
    n: 'Die Prozession des Lichts',
    t: () =>
      'Ein Festtag. Durch Wracks Säulenhallen zieht die Prozession der Luminarchen, der Priester des Lichts. In ihrer Mitte tragen sechs verschleierte Flammenhüterinnen eine Flamme aus dem Prismatischen Turm, dem höchsten Bau der Stadt. Die Straßen, durch die sie zieht, haben die Formarchen gebaut, Baumeister, die mit Maß und Proportion zaubern. Am Rand stehen die Gläsernen, Wracks Gelehrte und Glasmacher, und notieren alles. Die Menge wirft Gold in die Flamme. Es klirrt wie Glocken.',
    o: [
      { n: 'Gold in die Flamme werfen', d: () => `1 Rohstoff. ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Glaube +1.`, ok: () => evRawN() >= 1, go: () => (evPayAny(1), ew.big(evRegs(), 'ld', 2), wkG('gl', 1), wkWeiter('Eure Leute jubeln mit. Für einen Tag gehört ihr dazu.')) },
      { n: 'Die Formarchen anwerben', d: () => `2 Rohstoffe. ${ewD.terr('fort', 'me')} – sie bauen euch Schanzen in goldenem Schnitt.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.terr('fort', 'me'), wkF('formarchen', 1), wkWeiter('Zwei Baumeister messen euer Lager mit Zirkel und Schnur. Was sie bauen, steht schief – und hält.')) },
      { n: 'Den Gläsernen zuhören', d: () => `${ewD.big(wkFern3(), 'atk', 2, 'Deine Fernkämpfer')} – sie erklären euch Linsen und Visiere. Wissen +1.`, go: () => (ew.big(wkFern3(), 'atk', 2), wkG('gl', -1), wkWeiter('Eine junge Gläserne erklärt euren Schützen, wie man Entfernungen mit Glas misst. Über die Flamme sagt sie nur: „Licht ist Licht. Alles andere ist Glaube.“')) }
    ]
  }),
  wk03: wkK({
    n: 'Die Karawane aus Azurell',
    t: () =>
      `Wrack lebt vom Handel. Aus Azurell, der Bankenstadt im Süden, kommt jede Woche eine Karawane mit Wechselbriefen, Seide und Gewürzen. Diese Woche wird sie im Splitterwald überfallen – dort hausen Ruinen, Schattenmagier und Leute, die Wrack verlassen haben. Die Gilden suchen ein Heer, das sie herausholt. Ein Heer ${stGen(wkV())} hat den Wald schon besetzt. ${wkF('register') ? 'Ihr steht im Register, also fragt man zuerst euch.' : 'Man fragt euch zuletzt – ihr steht in keinem Register.'}`,
    o: [
      wkSchlacht('wk03', `Sieg in dieser Schlacht: Lohn der Gilden in Wracker Münzen und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: die Karawane ist verloren.`),
      wkFern('wk03')
    ]
  }),
  /* ══ Akt II · Die Nachbarn ══ */
  wk11: wkK({
    n: 'Gesandte aus Korsval',
    t: () =>
      wkVor('wk11', 'Korsval, die Stadt der Arkanisten im Norden, schickt eine Gesandtschaft nach Wrack. In Korsval lernt man Magie wie anderswo den Drill: Formeln, Gehorsam, kein Prunk. Die Magister mustern euer Heer, ohne eine Miene zu verziehen, und bieten an, eure Leute einen Winter lang zu schulen.'),
    o: [
      { n: 'Die Schulung annehmen', d: () => `2 Rohstoffe. ${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. Ordnung +1.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.big(evRegs(), 'ini', 2), wkG('or', 1), wkWeiter('Die Magister lassen eure Leute Formeln aufsagen, bis sie im Schlaf exerzieren.')) },
      { n: 'Nach Wracks Gold fragen', d: () => 'Die Magister wissen etwas. Wissen +1.', go: () => (wkF('korsval', 1), wkG('gl', -1), wkWeiter('„In Korsval zahlen wir mit Wracker Gold“, sagt ein Magister. „Aber wir prüfen es nie. Das hat der Rat verboten.“ Er sagt nicht, warum.')) },
      { n: 'Höflich ablehnen', d: () => 'Ihr bleibt, wie ihr seid. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Die Magister nicken, als hätten sie nichts anderes erwartet, und reisen weiter.')) }
    ]
  }),
  wk12: wkK({
    n: 'Im Splitterwald',
    t: () =>
      'Westlich von Wrack liegt der Splitterwald: Ruinen einer Stadt, die niemand mehr kennt, und Lichtungen voller Leute, die Wrack verlassen haben oder verlassen mussten. Hier wohnen Schattenmagier, Maler und Tänzer, deren Magie keiner Gilde gehorcht. Eine Gruppe Musikanten bittet um Schutz vor dem Winter.',
    o: [
      { n: 'Sie aufnehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Großzügigkeit +1.`, go: () => (wkF('splitter', 1), ew.calm(evRegs()), wkG('gi', 1), wkWeiter('Nachts spielen sie Lieder, in denen keine Zahl vorkommt. Eure Leute schlafen besser als seit Monaten.')) },
      { n: 'Sie den Ordinalisten melden', d: () => '2 Rohstoffe Kopfgeld. Ordnung +1.', go: () => (wkG('or', 1), wkWeiter(`Die Ordinalisten zahlen für jeden Namen: ${evGain(2)}. Die Musikanten sind am Morgen verschwunden – Splitterwälder spüren so etwas.`)) },
      { n: 'Ein Lied kaufen', d: () => `1 Rohstoff. ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}.`, ok: () => evRawN() >= 1, go: () => (evPayAny(1), ew.big(evRegs(), 'ld', 2), wkWeiter('Sie singen euch ein Marschlied, das ihr nie wieder vergesst.')) }
    ]
  }),
  wk13: wkK({
    n: 'Die Grenzmühle',
    t: () =>
      `Im Osten liegt Kaalth, Wracks alte Rivalin. Dort regieren keine Gilden, sondern die Kommune: Versammlungen, Listen, gemeinsame Speicher. Wrack hält das für Unordnung, Kaalth hält Wrack für einen Markt mit Mauern. An der Grenze streiten beide um eine Mühle. Die Ordinalisten wollen sie zurück und bieten euch einen Vertrag. Ein Heer ${stGen(wkV())} hält sie für Kaalth.`,
    o: [
      wkSchlacht('wk13', `Sieg in dieser Schlacht: Lohn der Ordinalisten in Wracker Münzen und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: Kaalth behält die Mühle.`),
      wkFern('wk13')
    ]
  }),
  /* ══ Akt III · Risse im Gold ══ */
  wk21: wkK({
    n: 'Ein Vertrag aus Wrack',
    t: () =>
      wkVor('wk21', 'Euer Heer lagert wieder vor Wrack. Ein Beamter der Ordinalisten bringt einen Vertrag: Schutz für das Umland, bezahlt in Wracker Münzen. Das Gold glänzt, es klingt, es riecht nach Gold.'),
    o: [
      { n: 'In Münzen bezahlen lassen', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1).`, go: () => (wkGl(1), wkWeiter(`Der Beamte zählt euch vor: ${wkSold(3)}. Er zählt zweimal und lächelt beide Male.`)) },
      { n: 'Nur in Waren bezahlen lassen', d: () => '2 Rohstoffe in Eisen, Korn und Salz. Der Zweifel wächst (+1). Wissen +1.', go: () => (wkZw(1), wkG('gl', -1), wkWeiter(`Der Beamte stutzt. Niemand will Waren statt Gold. Er liefert trotzdem: ${evGain(2)}.`)) },
      { n: 'Den Vertrag ablehnen', d: () => 'Ihr bleibt unabhängig. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Der Beamte notiert euren Namen. In Wrack wird alles notiert.')) }
    ]
  }),
  wk22: wkK({
    n: 'Yema Sol',
    t: () =>
      `Eine Gläserne – so heißen Wracks Gelehrte und Glasmacher – stolpert in euer Lager, ein gesprungenes Prisma im Auge. Yema Sol, Messkünstlerin. ${wkF('sold') ? 'Sie starrt auf eure Soldtruhe' : 'Sie starrt auf den Geldbeutel eines Händlers im Tross'} und flüstert: „Sie flackern. In meinem Prisma flackern die Münzen – wie eine Kerze, an die jemand nicht mehr glaubt. Entweder ist mein Auge kaputt – oder das Gold.“ Für alle anderen glänzt es wie immer. Zwei Luminarchen, Priester des Lichts, suchen sie bereits.`,
    o: [
      { n: 'Sie messen lassen', d: () => '1 Arkan (oder 2 Rohstoffe) für ihre Instrumente. Ein Weg zur Wahrheit: die Störung des Zaubers. Der Zweifel wächst (+1). Wissen +1.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), wkF('yema', 1), wkZw(1), wkG('gl', -1), wkWeiter('Yema richtet ihr Prisma auf eine Münze und dreht es um ein Haar. Die Münze ist fort. Kein Rauch, kein Klang. Fort.')) },
      { n: 'Sie den Luminarchen übergeben', d: () => `2 Rohstoffe Belohnung. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter(`Die Luminarchen danken höflich und zahlen: ${evGain(2)}. Yema sieht sich nicht um.`)) },
      { n: 'Sie laufen lassen', d: () => 'Nicht eure Sache.', go: () => wkWeiter('Sie verschwindet in der Menge. Am nächsten Tag hört ihr, dass man in Wrack einer Gläsernen die Lizenz entzogen hat – wegen Steuerschulden.') }
    ]
  }),
  wk23: wkK({
    n: 'Die Eintreiber',
    t: () => `Ein Heer ${stGen(wkV())} zieht durch Wracks Umland, im Sold des ${WKN.kontorG}. Es treibt Abgaben ein, die keine Gilde je beschlossen hat. Der Hauptmann trägt einen Ring mit einem Mund ohne Augen. ${wkF('sold') ? 'Euer Vertrag verpflichtet euch, das Umland zu schützen.' : 'Die Bauern bitten euch um Hilfe.'}`,
    o: [
      wkSchlacht('wk23', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`),
      wkFern('wk23')
    ]
  }),
  /* ══ Akt IV · Der Flüchtling aus dem Goldkreis ══ */
  wk31: wkK({
    n: 'Der Flüchtling aus dem Goldkreis',
    t: () =>
      wkVor('wk31', `Ein Mann in verbrannter Priesterrobe bittet um Schutz: Caelis Vorr, einst einer der Luminarchen, die die Flamme im Prismatischen Turm hüten. Man hat ihn ins Kodexexil gestoßen – er steht in keinem Register mehr, kein Wirt darf ihn bewirten. „Jede Wracker Münze ist ein Zauber, und die Flamme hält ihn“, sagt er. „Ich weiß, wie sie gebaut ist – und was in ihr wohnt. Eine der sechs Hüterinnen glaubt nicht mehr an das Gold. Ihr Teil der Flamme flackert.“${wkF('yema') ? ' Er erkennt Yema Sols Instrumente in eurem Tross und wird bleich.' : ''}`),
    o: [
      { n: 'Ihn aufnehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Ein Weg zur Wahrheit: die Flammenhüterinnen. Der Zweifel wächst (+1). Großzügigkeit +1.`, go: () => (wkF('caelis', 1), ew.calm(evRegs()), wkZw(1), wkG('gi', 1), wkWeiter(`Nachts erzählt er, leise: Der Glaube an das Gold nährt etwas. Es hat einen Namen – ${WKN.gott}. Und es hat Söhne.`)) },
      { n: 'Ihn ausliefern', d: () => `3 Rohstoffe Kopfgeld (Sold aus Wrack). ${WKN.gott} wird satter (+2). Gier +1.`, go: () => (wkGl(2), wkG('gi', -1), wkWeiter(`Die Luminarchen zahlen pünktlich: ${wkSold(3)}. Caelis sagt kein Wort, als man ihn abführt.`)) },
      { n: 'Ihn weiterschicken', d: () => 'Ein Pferd und Brot, mehr nicht.', go: () => wkWeiter('Er reitet Richtung Splitterwald. Wer nirgends steht, hat dort noch Platz.') }
    ]
  }),
  wk32: wkK({
    n: 'Das Kodexexil',
    t: () =>
      `Ein Beamter der Ordinalisten liest vor eurem Lager eine Liste vor: Namen, die aus allen Registern gestrichen werden. Wer gestrichen ist, darf nichts kaufen, nichts mieten, keinen Lohn bekommen. ${wkF('caelis') ? 'Der Beamte sieht Caelis Vorr in eurem Tross und streicht zur Probe auch euch. „Bis ihr ihn herausgebt.“' : 'Unter den Namen ist eine Gläserne, die zu laut gefragt hat. Sie steht am Lagerzaun.'}`,
    o: [
      { n: 'Für die Verbannten einstehen', d: () => `2 Rohstoffe für Brot und Decken. Der Zweifel wächst (+1). Ehre +1.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('register', 0), wkZw(1), wkG('eh', 1), wkWeiter('Ihr steht jetzt mit ihnen in keinem Register. Es fühlt sich leichter an, als ihr dachtet.')) },
      { n: 'Sich heraushalten', d: () => `${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter('Ihr schaut weg. Der Beamte nickt anerkennend und stempelt.')) },
      {
        n: 'Den Verbannten herausgeben',
        d: () => `${wkF('caelis') ? 'Caelis Vorr' : 'Die Gläserne'} geht an die Ordinalisten. 3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+2). Ehre −1.`,
        go: () => {
          const c = wkF('caelis');
          wkF('caelis', 0);
          wkGl(2);
          wkG('eh', -1);
          return wkWeiter(`Die Ordinalisten zahlen sofort: ${wkSold(3)}. ${c ? 'Caelis sagt zum Abschied nur: „Ihr wart wenigstens ehrlich.“' : 'Die Gläserne sieht sich nicht um.'}`);
        }
      }
    ]
  }),
  wk33: wkK({
    n: 'Die Häscher des Lichts',
    t: () =>
      `Die Luminarchen haben ein Heer ${stGen(wkV())} gekauft. ${wkF('caelis') ? 'Es soll Caelis Vorr zurückholen, tot oder lebendig.' : 'Es soll die Verbannten im Splitterwald einfangen.'} Vorneweg reiten Priester mit Laternen, deren Licht keinen Schatten wirft.`,
    o: [wkSchlacht('wk33', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`), wkFern('wk33')]
  }),
  /* ══ Akt V · Die verbotene Geschichte ══ */
  wk41: wkK({
    n: 'Die Chronistin',
    t: () =>
      wkVor('wk41', 'Velra Kalt sucht Söldner, die nicht lesen können. Sie ist Chronistin – die Chronisten führen Wracks Register und hüten seine Geschichte – und will die verbotenen Bestände aus dem Archiv schaffen, bevor die Ordinalisten sie versiegeln. Eine Seite fällt dabei zu Boden: ein Stadtplan, auf dem Wrack schon einmal stand – als Ruine. Daneben ein Satz in alter Schrift: „Als das Gold ging, ging die Stadt.“'),
    o: [
      { n: 'Die Bestände bewachen', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')} (Kisten als Deckung). Ein Weg zur Wahrheit: die Chronik. Der Zweifel wächst (+1). Ordnung +1.`, go: () => (wkF('velra', 1), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt knapp. „Nicht jeder, der die Wahrheit kennt, darf sie verbreiten“, sagt sie. „Auch ihr nicht.“')) },
      { n: 'Eine Abschrift an Grinhilda verkaufen', d: () => '3 Rohstoffe. Der Zweifel wächst (+1). List +1.', go: () => (wkF('grinhilda', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Die Informationshändlerin nimmt die Seite, ohne sie anzusehen, und zahlt in Waren: ${evGain(3)}. „Gold nehme ich nicht“, sagt sie. „Ihr wisst jetzt, warum.“`)) },
      { n: `Dem ${WKN.kontor} Bescheid geben`, d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Gier +1.`, go: () => (wkGl(1), wkG('gi', -1), wkWeiter(`Das Kontor zahlt großzügig: ${wkSold(4)}. Es zahlt immer großzügig.`)) }
    ]
  }),
  wk42: wkK({
    n: 'Der Name der Stadt',
    t: () =>
      'In der ältesten Chronik, die Velra Kalt gerettet hat, fehlt eine Seite – die erste. Auf der zweiten steht nur: „… und so nannten sie die Stadt nach dem, was von der alten übrig war.“ Wer die erste Seite herausgerissen hat, weiß niemand. Velra will es auch nicht wissen. „Manche Fragen“, sagt sie, „sind Waffen.“',
    o: [
      { n: 'Den Rest der Chronik lesen', d: () => 'Der Zweifel wächst (+1). Wissen +1.', go: () => (wkZw(1), wkG('gl', -1), wkWeiter('Ihr lest bis zum Morgen. Die Chronik spricht von einem Gold, das es einmal schon gab – und von einem Tag, an dem es fort war.')) },
      { n: 'Bei Grinhilda nach der Seite fragen', d: () => '2 Rohstoffe. List +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('grinhilda', 1), wkG('eh', -1), wkWeiter('Grinhilda lächelt. „Die Seite? Die gibt es. Aber nicht für Geld, und nicht jetzt.“')) },
      { n: 'Die Chronik versiegeln lassen', d: () => `${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter('Velra Kalt siegelt die Chronik selbst. Ihre Hände zittern nicht.')) }
    ]
  }),
  wk43: wkK({
    n: 'Die Kodexwache',
    t: () => `Das ${WKN.kontor} hat die Ordinalisten gekauft, und die Ordinalisten schicken die Kodexwache gegen das Archiv der Chronisten. Ein Heer ${stGen(wkV())} marschiert mit ihr, in neuen Röcken mit dem Zeichen der Fülle. ${wkF('velra') ? 'Velra Kalt steht hinter euren Reihen.' : 'Velra Kalt steht allein vor der Tür.'}`,
    o: [wkSchlacht('wk43', `Sieg in dieser Schlacht: der Zweifel wächst (+2) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`), wkFern('wk43')]
  }),
  /* ══ Akt VI · Die Söhne ══ */
  wk51: wkK({
    n: 'Die Illusionskammer',
    t: () =>
      wkVor('wk51', `Grinhilda, die in Wrack mit Geheimnissen handelt, empfängt euch in einem Raum, dessen Wände euer eigenes Lager zeigen, von oben, in Echtzeit. Sie weiß, wer in Wrack wem gehört: das ${WKN.waage} aus Azurell, das ${WKN.kontor}, die ${WKN.laecheln} unter den Gläsernen. „Drei Häuser, drei Brüder, ein Vater“, sagt sie. „Die Söhne von ${WKN.gott}. Was ich weiß, kostet kein Gold.“${wkF('grinhilda') ? ' Sie erinnert sich an euch.' : ''}`),
    o: [
      { n: 'Ein Geheimnis des Heeres verraten', d: () => 'Ihr erfahrt, wo die Kulte schon sitzen. Der Zweifel wächst (+1). List +1.', go: () => (wkF('kulte', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Ihr erzählt ihr, wovor eure Hauptleute nachts Angst haben. Sie erzählt euch, dass ${WKN.ich} in jedem Gildenrat einen Stuhl hat.`)) },
      { n: 'Mit einer Erinnerung bezahlen', d: () => `${ewD.big(evRegs(), 'ld', -2, 'Alle Regimenter')} – sie nimmt euch die Erinnerung an einen Sieg. Der Zweifel wächst (+1).`, go: () => (wkF('kulte', 1), ew.big(evRegs(), 'ld', -2), wkZw(1), wkWeiter('Ihr wisst danach nicht mehr, welchen Sieg ihr hergegeben habt. Nur, dass ihr etwas wisst, das ihr vorher nicht wusstet.')) },
      { n: 'Ihr Wracker Gold anbieten', d: () => 'Sie lacht euch aus.', go: () => (wkGl(1), wkWeiter('„Ihr glaubt noch dran“, sagt sie. „Wie niedlich.“ Die Wände zeigen wieder Steine.')) }
    ]
  }),
  wk52: wkK({
    n: 'Der Spiegelprinz',
    t: () =>
      `${WKN.ich}, der jüngste Sohn von ${WKN.gott}, besucht euch selbst, als Gesandter der ${WKN.laecheln}. Er sieht euch nicht an, nur sein Bild im polierten Schild eures Hauptmanns. „Ich kann euren Namen unsterblich machen“, sagt er. „In einem Spiegel. Für immer. Nur ihr, sonst niemand.“`,
    o: [
      { n: 'In den Spiegel sehen', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}. ${WKN.gott} wird satter (+2).`, go: () => (wkF('spiegel', 1), ew.big(evRegs(), 'hpP', 20), wkGl(2), wkWeiter('Ihr seht euch – größer, schöner, allein. Es fühlt sich gut an. Das ist das Schlimme.')) },
      { n: 'Den Spiegel zerschlagen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)} – die Splitter schneiden. Der Zweifel wächst (+1). Ehre +1.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', 1), wkWeiter('Der Prinz schreit, als hätte man ihm ins Gesicht geschlagen. In gewisser Weise hat man das.')) },
      { n: 'Ihn reden lassen', d: () => 'Eitle Söhne verraten ihre Brüder. 1 Arkan. Wissen +1.', go: () => (wkG('gl', -1), wkWeiter(`Er redet stundenlang über sich – und nebenbei darüber, dass ${WKN.neid} und ${WKN.gier} sich hassen: ${evGain(1, 'a')}.`)) }
    ]
  }),
  wk53: wkK({
    n: 'Der Krieg der Häuser',
    t: () =>
      `${WKN.neid} erträgt nicht, dass ${WKN.gier} mehr besitzt. Das ${WKN.waage} und das ${WKN.kontor} streiten um die Siegel der Ordinalisten – mit fremden Heeren und fremdem Blut. Das Kontor hat ein Heer ${stGen(wkV())} gekauft, das euer Lager räumen soll – es steht genau zwischen den Speichern der beiden Häuser.`,
    o: [wkSchlacht('wk53', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`), wkFern('wk53')]
  }),
  /* ══ Akt VII · Unterwanderung ══ */
  wk61: wkK({
    n: 'Das Lächeln im Lager',
    t: () =>
      wkVor('wk61', `Im eigenen Lager zahlt jemand Löhne – nicht ihr. Ein Regiment trägt neue Klingen und ein kleines Zeichen am Kragen: ein Lächeln. Die ${WKN.laecheln} sagt jedem Hauptmann dasselbe: „Ihr seid der Beste hier. Die anderen wissen es nur noch nicht.“ Saria Velm, eine Dissidentin aus Wrack, bietet an, den Kult in eurem Lager bloßzustellen – mit Beweisen, die sie selbst gefälscht hat.`),
    o: [
      { n: 'Saria lügen lassen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)} – es gibt ein Handgemenge. Der Zweifel wächst (+1). List +1.`, go: () => (wkF('saria', 1), ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', -1), wkWeiter('Ihre Beweise sind falsch, der Kult ist echt. Die Zeichen landen im Feuer. „Manchmal muss man lügen, damit die Wahrheit eine Chance hat“, sagt sie.')) },
      { n: 'Selbst mehr zahlen', d: () => '3 Rohstoffe. Das Regiment bleibt euch treu. Großzügigkeit +1.', ok: () => evRawN() >= 3, go: () => (evPayAny(3), wkG('gi', 1), wkWeiter('Das Regiment nimmt euer Geld und das des Kults. Fürs Erste kämpft es für euch.')) },
      { n: 'Den Kult gewähren lassen', d: () => `${ewD.big(ewTop(evRegs(), 2), 'atk', 2)} – sie halten sich für unbesiegbar. ${WKN.gott} wird satter (+1).`, go: () => (wkF('unterwandert', 1), ew.big(ewTop(evRegs(), 2), 'atk', 2), wkGl(1), wkWeiter('Eure besten Regimenter stehen gerader. Sie grüßen die anderen nicht mehr.')) }
    ]
  }),
  wk62: wkK({
    n: 'Der Siegelring',
    t: () => `Der General des nächsten Heeres ${stGen(wkV())} trägt einen Siegelring mit dem Zeichen der Fülle: ${WKN.gier} hat ihn gekauft. Ein Bote bringt euch ein Angebot – eine Truhe Wracker Gold, wenn ihr die Schlacht verliert.`,
    o: [
      { n: 'Die Schlacht verkaufen', d: () => `5 Rohstoffe (Sold aus Wrack). ${ewD.big(evRegs(), 'atk', -3, 'Alle Regimenter')}. ${WKN.gott} wird satter (+2). Gier +2.`, go: () => (ew.big(evRegs(), 'atk', -3), wkGl(2), wkG('gi', -2), wkWeiter(`Die Truhe ist schwer: ${wkSold(5)}. Eure Hauptleute schauen weg.`)) },
      { n: 'Seine Hauptleute bestechen', d: () => `3 Rohstoffe. ${ewD.out(2)}. List +1.`, ok: () => evRawN() >= 3 && evFoe().length > 2, go: () => (evPayAny(3), ew.out(2), wkG('eh', -1), wkWeiter('Wer Geld liebt, liebt auch euer Geld.')) },
      { n: 'Ihn vor seinen Truppen bloßstellen', d: () => `${ewD.out(1)} – seine Leute zweifeln. Der Zweifel wächst (+1). Ehre +1.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), wkZw(1), wkG('eh', 1), wkWeiter('Ihr schickt den Brief an seine Soldaten. Einige gehen nach Hause.')) },
      { n: 'Den Boten wegschicken', d: () => 'Kein Handel.', go: () => wkWeiter('Der Bote zuckt mit den Schultern. „Andere sind weniger stolz.“') }
    ]
  }),
  wk63: wkK({
    n: 'Die Nacht der Fälligkeit',
    t: () => `Das ${WKN.waage} aus Azurell ruft in einer Nacht alle Schulden Wracks zurück. Wer nicht zahlen kann, zahlt mit Dienst. Ein Heer ${stGen(wkV())} im Sold des Hauses steht vor eurem Lager und will ${wkF('sold') ? 'euren Sold mit Zinsen zurück' : 'auch von euch Dienst'}.${wkF('unterwandert') ? ' Ein paar eurer Hauptleute wissen schon, auf welcher Seite sie morgen stehen.' : ''}`,
    o: [wkSchlacht('wk63', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1), Hauptleute laufen über.`), wkFern('wk63')]
  }),
  /* ══ Akt VIII · Die Gegenreaktion ══ */
  wk71: wkK({
    n: 'Der Sturm auf die Kontore',
    t: () =>
      wkVor('wk71', `In Azurell, der Bankenstadt, die an Wracks Gold hängt, hat ein Bankier eine Münze in die Hand genommen, und sie war fort. Das Gerücht ist schneller als jedes Pferd. In Wrack stürmen die Leute die Kontore und wollen Brot statt Gold. ${WKN.neid} und ${WKN.gier} streiten öffentlich, wessen Kult die Schuld trägt. Die Flammenhüterinnen schicken Wachen auf die Straßen.`),
    o: [
      { n: 'Die Straßen beruhigen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (ew.calm(evRegs()), wkGl(1), wkG('or', 1), wkWeiter('Eure Leute verteilen Brot aus dem Tross. Die Menge beruhigt sich. Am nächsten Tag nimmt sie wieder Gold.')) },
      { n: 'Die Speicher plündern', d: () => '4 Rohstoffe. Der Zweifel wächst (+1). Gier +1.', go: () => (wkZw(1), wkG('gi', -1), wkWeiter(`Wer zuerst kommt, nimmt sich, was echt ist: ${evGain(4)}.`)) },
      { n: 'Die Söhne gegeneinander hetzen', d: () => `${ewD.big(wkFern3(), 'atk', 3, 'Deine Fernkämpfer')} – Waffen aus dem Kontor. Der Zweifel wächst (+1).`, go: () => (ew.big(wkFern3(), 'atk', 3), wkZw(1), wkWeiter(`Ein Brief hier, ein Gerücht dort. Das ${WKN.waage} und das ${WKN.kontor} gehen aufeinander los, und ihre Waffenkammern stehen offen.`)) }
    ]
  }),
  wk72: wkK({
    n: 'Die Hüterinnen greifen ein',
    t: () => {
      const W = [wkF('yema') && 'Yema Sol', wkF('velra') && 'Velra Kalt', wkF('saria') && 'Saria Velm'].filter(Boolean);
      return `Zum ersten Mal seit Menschengedenken verlassen die Flammenhüterinnen den Turm. Ihre Wachen holen die Zweifler aus den Häusern: Gläserne, Chronisten, Leute, die zu laut gefragt haben. ${W.length ? `Auf ihrer Liste stehen auch ${W.join(' und ')}.` : 'Auf ihrer Liste stehen Namen, die ihr nicht kennt.'} Nur eine der sechs Hüterinnen geht nicht mit. Sie schickt euch eine Warnung.`;
    },
    o: [
      { n: 'Die Gesuchten verstecken', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)} – die Wachen suchen auch bei euch. Der Zweifel wächst (+1). Ehre +1.`, go: () => (wkF('versteckt', 1), ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', 1), wkWeiter('Die Wachen durchsuchen euer Lager bis zum Morgen. Sie finden Fässer, Pferde und Flöhe.')) },
      { n: 'Den Wachen helfen', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+2). Ordnung +1.`, go: () => (wkGl(2), wkG('or', 1), wkWeiter(`Die Hüterinnen zahlen in frischem Gold: ${wkSold(3)}. Es ist noch warm.`)) },
      { n: 'Der sechsten Hüterin antworten', d: () => 'Ihr bietet ihr Schutz an, falls sie ihn braucht. Ehre +1.', go: () => (wkF('hueterin', 1), wkG('eh', 1), wkWeiter('Die Antwort kommt in der Nacht, ohne Absender: eine einzelne Münze, die in eurer Hand flackert – und dann fort ist.')) }
    ]
  }),
  wk73: wkK({
    n: 'Die Lichtgarde',
    t: () =>
      `Die Luminarchen stellen eine Lichtgarde auf, ein Heer ${stGen(wkV())} in weißen Mänteln. Sie soll die Unterstadt von Zweiflern säubern. Die Gilden verlangen, dass ihr mitmarschiert. Die Unterstadt baut Barrikaden.`,
    o: [
      wkSchlacht('wk73', `Ihr stellt euch der Lichtgarde in den Weg. Sieg in dieser Schlacht: der Zweifel wächst (+2) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`),
      wkFern('wk73'),
      { n: 'Mitmarschieren', d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+2).`, go: () => (wkGl(2), sagaAbschnittFertig(WK), wkF('r7', 'schlecht'), sagaWeiter(WK), sagaLog(WK, 'Das Heer marschierte mit der Lichtgarde.'), `Die Gilden zahlen gut: ${wkSold(4)}. Die Barrikaden halten nicht lange.`) }
    ]
  }),
  /* ══ Akt IX · Die Belagerung ══ */
  wk81: wkK({
    n: 'Gesandte aus Kaalth',
    t: () =>
      wkVor('wk81', `Die Kommune aus Kaalth, Wracks Nachbarstadt und alte Rivalin, zieht vor die Mauern. Ihre Gesandten tragen kein Gold, nur Listen. „Wir wissen, was die Münzen sind“, sagen sie. „Wenn die Mauer fällt, fällt die Lüge. Kämpft mit uns.“${wkF('muehle') ? ' Einer von ihnen erkennt euch: „Ihr habt uns die Mühle genommen. Egal. Jetzt geht es um mehr.“' : ''} Am selben Abend kommt ein Bote der Gilden: Wrack zahlt das Dreifache für jeden, der die Mauern hält.${wkF('caelis') ? ' Caelis Vorr warnt: „Wer das Gold zu schnell nimmt, nimmt den Leuten das Brot.“' : ''}`),
    o: [
      { n: 'Mit der Kommune ziehen', d: () => `${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Der Zweifel wächst (+2). Freiheit +1.`, go: () => (wkF('seite', 'kommune'), ew.big(evRegs(), 'ld', 2), wkZw(2), wkG('or', -1), wkWeiter('Die Kommune trägt euren Namen in ihre Listen ein. Ihr seid jetzt Genossen – ob ihr wollt oder nicht.')) },
      { n: 'Für Wrack die Mauern halten', d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkF('seite', 'wrack'), wkGl(1), wkG('or', 1), wkWeiter(`Die Gilden zahlen im Voraus: ${wkSold(4)}. So viel Gold, so schnell – als koste es sie nichts.`)) },
      { n: 'Beide hinhalten', d: () => `${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. Ihr bleibt bei Wrack, aber nur auf dem Papier. List +1.`, go: () => (wkF('seite', 'wrack'), ew.big(evRegs(), 'ini', 2), wkG('eh', -1), wkWeiter('Ihr unterschreibt bei den Gilden und schickt der Kommune Wein. Beide halten euch für Verbündete.')) }
    ]
  }),
  wk82: wkK({
    n: 'Hunger in der Unterstadt',
    t: () => `Die Belagerung dauert. In Wracks Speichern liegt Korn, aber es gehört den Gilden, und die Gilden verkaufen es nur gegen Gold. In der Unterstadt hungern die Leute mit vollen Geldbeuteln. Nachts schmuggelt die Kommune Brot über die Mauer – mit Zetteln darin: „Euer Gold ist nichts. Unser Brot ist echt.“`,
    o: [
      { n: 'Beim Schmuggel helfen', d: () => '2 Rohstoffe für Brot. Der Zweifel wächst (+1). Großzügigkeit +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkZw(1), wkG('gi', 1), wkWeiter('Eure Wagen fahren nachts ohne Laternen. Am Morgen lesen in der Unterstadt alle die Zettel.')) },
      { n: 'Die Schmuggler verraten', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter(`Die Gilden zahlen für jeden Wagen: ${wkSold(3)}.`)) },
      { n: 'Selbst Vorräte horten', d: () => '3 Rohstoffe. Gier +1.', go: () => (wkG('gi', -1), wkWeiter(`Wer Brot hat, hat Macht: ${evGain(3)}.`)) }
    ]
  }),
  wk83: wkK({
    n: 'Die Mauern von Wrack',
    t: () =>
      wkF('seite') === 'kommune'
        ? `Die Kommune stürmt. Auf der Mauer steht ein Heer ${stGen(wkV())} im Sold der Gilden, bezahlt mit Gold, das es nicht gibt.`
        : `Die Kommune stürmt. Vor der Mauer steht ein Heer ${stGen(wkV())}, das für Kaalth kämpft, und hinter euch zählen die Gilden eure Toten.`,
    o: [
      wkSchlacht('wk83', () => `Sieg in dieser Schlacht: ${wkF('seite') === 'kommune' ? 'die Mauer fällt, der Zweifel wächst (+2)' : 'die Mauer hält, dazu Sold aus Wrack'} und ein Gegenstand der Güte ${WKQ.lohnQ + 1}. Niederlage: ${wkF('seite') === 'kommune' ? 'die Mauer hält' : 'die Kommune bricht ein'}.`),
      wkFern('wk83')
    ]
  }),
  /* ══ Akt X · Die Flamme ══ */
  wk91: wkK({
    n: 'Die sechste Hüterin',
    t: () => {
      const n = wkWege();
      return wkVor('wk91', `Im Prismatischen Turm flackert die Flamme. Die sechste Flammenhüterin – eine der sechs Priesterinnen, deren Zauber Wracks Gold erschafft, und die, deren Zweifel die Münzen flackern ließ – schickt euch eine Botschaft: ${WKN.gott} ist so satt, dass er die Flamme selbst halten will. Danach braucht er die Hüterinnen nicht mehr. ${n ? `Ihr kennt ${['', 'einen Weg', 'zwei Wege', 'alle drei Wege'][n]} zur Wahrheit.` : 'Ihr kennt keinen Weg zur Wahrheit. Sie bittet euch trotzdem.'}`);
    },
    o: [
      { n: 'Was ihr wisst, zusammentragen', d: () => `${ewD.big(evRegs(), 'atk', wkWege() + 1, 'Alle Regimenter')} – je mehr Wege zur Wahrheit, desto mehr. Der Zweifel wächst (+1).`, go: () => (ew.big(evRegs(), 'atk', wkWege() + 1), wkZw(1), wkWeiter(['Yema misst', 'Velra liest', 'Caelis erinnert sich'].filter((_, i) => wkF(['yema', 'velra', 'caelis'][i])).join(', ') + (wkWege() ? '. Zum ersten Mal sieht jemand das ganze Bild.' : 'Ihr tappt im Dunkeln. Aber ihr tappt.'))) },
      { n: 'Der Hüterin Schutz schwören', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}. Ehre +1.`, go: () => (ew.big(evRegs(), 'hpP', 20), wkG('eh', 1), wkWeiter('Sie segnet eure Banner mit Licht aus dem Turm. Es ist das einzige Licht in Wrack, das nichts kostet.')) }
    ]
  }),
  wk92: wkK({
    n: 'Wer darf es wissen?',
    t: () =>
      `${WKN.gott} spricht zu euch, mit der Stimme jedes Händlers, den ihr je getroffen habt: „Lasst die Flamme brennen. Alle sind zufrieden. Was ist an der Wahrheit so viel wert?“ Saria Velm will es allen sagen, sofort, von den Dächern. Velra Kalt will es den Gilden sagen, langsam, mit Brot in den Händen. Und die Hüterin fragt nur: „Wer darf es wissen?“`,
    o: [
      { n: 'Allen, sofort', d: () => `${ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter')}. Die Flamme soll vor aller Augen erlöschen. Freiheit +1.`, go: () => (wkF('weg', 'alle'), ew.big(evRegs(), 'ld', 3), wkZw(1), wkG('or', -1), wkWeiter('Saria lacht zum ersten Mal ehrlich. „Dann zählen wir alle mit.“')) },
      { n: 'Den Gilden zuerst', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')}. Die Wahrheit soll langsam kommen. Ordnung +1.`, go: () => (wkF('weg', 'gilden'), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt. „Wenige entscheiden für viele. Das ist nicht gerecht. Aber es ist ein Anfang.“')) },
      { n: 'Niemandem: die Flamme schützen', d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}, 4 Rohstoffe (Sold aus Wrack). Der Gott herrscht, aber Wrack bleibt ruhig.`, go: () => (wkF('weg', 'flamme'), ew.big(evRegs(), 'atk', 3), wkGl(2), wkWeiter(`Die Gilden zahlen, schneller als je zuvor: ${wkSold(4)}. Ein Mund ohne Augen lächelt.`)) }
    ]
  }),
  wk93: wkK({
    n: 'Der Prismatische Turm',
    t: () =>
      wkF('weg') === 'flamme'
        ? `Saria Velm und ihre Leute wollen den Turm stürmen und die Flamme löschen. Vor euch: ein Heer ${stGen(wkV())}, das ihr folgt. Hinter euch brennt das Gold.`
        : `Die Kulte verteidigen den Prismatischen Turm mit allem, was sie haben. Vor euch: ein Heer ${stGen(wkV())} mit Augen, die nur noch Preise sehen. Dahinter atmet ${WKN.gott}.`,
    o: [wkSchlacht('wk93', `Sieg in dieser Schlacht: euer Weg entscheidet Wracks Ende, dazu ein Gegenstand der Güte ${WKQ.lohnQ5}. Niederlage: die Waage entscheidet.`), wkFern('wk93')]
  })
});
REAKX.push(
  () =>
    `<b>Hauptstory „Das Gold von Wrack“:</b> In zehn Akten, einer je Feldzug (Kapitel ab Schlacht 2, 3 und 4), erzählt die Welt von Wrack, der Stadt der Gilden, deren Gold ein Zauber ist – und von ${WKN.gott}, der aus dem Glauben an dieses Gold wächst, seinen Söhnen und ihren Kulten. Dein Heer ist ein Söldnerheer am Rand: Es nimmt Verträge an, schützt oder verrät Menschen, die die Wahrheit kennen, und wählt am Ende, wer sie erfahren darf. Die Waage aus Zweifel und Glaube entscheidet, was ohne euch geschieht. Endet ein Feldzug vor der Entscheidung, geht die Welt ohne euch weiter.`
);
