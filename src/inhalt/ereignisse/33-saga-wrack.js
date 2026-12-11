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
   Winterland; Splitterwald im Westen: Herbstland; Kaalth im Osten: Steppe. schau = eigener Schauplatz der Entscheidung
   (inhalt/schauplaetze/schauplatz-wrack.js), ziel = Ersatz aus den gewöhnlichen Karten (village, ruins, marks). */
const wkMk = (M, k) => !!(M.marks && M.marks.some(m => m[0] === k)),
  WKGEGEND = { wrack: ['', 'bluete'], korsval: ['winter'], splitter: ['herbst'], kaalth: ['steppe', ''] },
  WKORT = {
    wk01: { g: 'wrack' },
    wk02: { g: 'wrack' },
    wk03: { g: 'splitter', schau: 'wrack-splitter', n: 'Die Karawane aus Azurell im Splitterwald', ziel: M => /wald|hain|lichtung/i.test(M.n) },
    wk11: { g: 'korsval' },
    wk12: { g: 'splitter' },
    wk13: { g: 'kaalth', schau: 'wrack-muehle', n: 'Die Grenzmühle', ziel: M => wkMk(M, 'muehle') },
    wk21: { g: 'wrack' },
    wk22: { g: 'wrack' },
    wk23: { g: 'wrack', n: 'Die Eintreiber in Wracks Umland', ziel: M => !!M.village },
    wk31: { g: 'wrack' },
    wk32: { g: 'wrack' },
    wk33: { g: 'splitter', schau: 'wrack-splitter', n: 'Die Häscher des Lichts', ziel: M => /wald|hain|lichtung/i.test(M.n) },
    wk41: { g: 'wrack' },
    wk42: { g: 'wrack' },
    wk43: { g: 'wrack', schau: 'wrack-turm', n: 'Die Kodexwache vor dem Archiv', ziel: M => wkMk(M, 'turm') },
    wk51: { g: 'wrack' },
    wk52: { g: 'wrack' },
    wk53: { g: 'wrack', schau: 'wrack-unterstadt', n: 'Der Krieg der Häuser', ziel: M => wkMk(M, 'muehle') || wkMk(M, 'brunnen') },
    wk61: { g: 'wrack' },
    wk62: { g: 'wrack' },
    wk63: { g: 'wrack', schau: 'wrack-tor', n: 'Die Nacht der Fälligkeit', ziel: M => !!M.village },
    wk71: { g: 'wrack' },
    wk72: { g: 'wrack' },
    wk73: { g: 'wrack', schau: 'wrack-unterstadt', n: 'Die Lichtgarde in der Unterstadt', ziel: M => !!M.village },
    wk81: { g: 'wrack' },
    wk82: { g: 'wrack' },
    wk83: { g: 'wrack', schau: 'wrack-mauern', n: 'Die Mauern von Wrack', ziel: M => /mauer|feste|burg/i.test(M.n) },
    wk91: { g: 'wrack' },
    wk92: { g: 'wrack' },
    wk93: { g: 'wrack', schau: 'wrack-turm', n: 'Der Prismatische Turm', ziel: M => wkMk(M, 'turm') }
  };
SAGA[WK].ort = i => {
  const O = WKORT[SAGA[WK].kap[i].id];
  return O && { bio: WKGEGEND[O.g], schau: O.schau, ziel: O.ziel, n: O.n };
};
/* Entscheidungsschlacht oder Fernbleiben (letztes Kapitel jedes Akts) */
const wkSchlacht = (id, d) => ({
  n: 'In die Schlacht',
  d: () => (typeof d === 'function' ? d() : d),
  go: () => (sagaFinale(WK, WKFIN[id].sieg, WKFIN[id].niederlage), 'Die Banner werden entrollt.')
});
const wkFern = id => ({
  n: 'Fernbleiben',
  d: () => `Wrack entscheidet ohne euch.${wkWaage() > 0 ? ' Im Moment wächst der Zweifel.' : wkWaage() < 0 ? ' Im Moment hält der Glaube an das Gold.' : ''}`,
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
    niederlage: () => wkWeiter('Kaalth hält die Mühle. Die Kommune mahlt dort jetzt Korn für jeden, der welches braucht, auch für Bauern aus Wrack.'),
    gut: () => wkWeiter('Ein anderes Heer hat die Mühle zurückgeholt. Die Ordinalisten haben sie gleich verpachtet.'),
    schlecht: () => wkWeiter('Kaalth hält die Mühle. Wrack schickt einen Protestbrief mit sieben Siegeln.')
  },
  wk03: {
    sieg: () => (wkAdd('glaube', 1), wkWeiter(`Die Karawane erreicht Wracks Tor. Die Gilden zahlen pünktlich: ${wkSold(2)}, dazu ${wkLohn()}.`)),
    niederlage: () => wkWeiter('Die Karawane ist verloren. Die Ordinalisten tragen den Schaden in ihre Bücher ein, unter eurem Namen.'),
    gut: () => (wkAdd('glaube', 1), wkWeiter('Ein anderes Heer hat die Karawane herausgeholt und wird in Wrack dafür gefeiert.')),
    schlecht: () => wkWeiter('Die Karawane ist im Splitterwald verschwunden. In Azurell steigen die Zinsen.')
  },
  wk23: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Eintreiber des ${WKN.kontorG} sind verjagt. In ihrer Kasse findet ihr ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter(`Die Eintreiber nehmen die Abgabe. Die Bauern vor Wrack zahlen jetzt dem ${WKN.kontor}, nicht mehr den Ordinalisten.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Bauern haben die Eintreiber mit Mistgabeln vom Hof gejagt. Auf den Märkten erzählt man sich die Geschichte gern weiter.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter(`Die Bauern haben gezahlt. Jetzt leiht ihnen das ${WKN.kontor} das Saatgut, gegen Zins.`))
  },
  wk33: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Häscher des Lichts ziehen ohne Beute ab. ${wkF('caelis') ? 'Caelis Vorr bleibt bei euch.' : 'Die Verbannten im Splitterwald bleiben frei.'} In ihrem Gepäck: ${wkLohn()}.`)),
    niederlage: () => {
      const t = `Die Häscher nehmen mit, was sie suchten. ${wkF('caelis') ? 'Caelis Vorr wird in Ketten nach Wrack gebracht.' : 'Ein Dutzend Verbannte wird in Ketten nach Wrack gebracht.'}`;
      return (wkAdd('glaube', 1), wkF('caelis', 0), wkWeiter(t));
    },
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Häscher des Lichts haben sich im Splitterwald verlaufen und sind nach drei Tagen hungrig umgekehrt.')),
    schlecht: () => (wkAdd('glaube', 1), wkF('caelis', 0), wkWeiter('Die Häscher des Lichts haben alle gefunden, die sie suchten, auch Caelis Vorr.'))
  },
  wk43: {
    sieg: () => (wkAdd('zweifel', 2), wkF('chronik', 1), wkWeiter(`Das Archiv der Chronisten bleibt offen. Velra Kalt gibt euch zum Dank eine Abschrift, einen Stadtplan von Wrack, der älter ist als die Stadt. Dazu ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter('Die Kodexwache versiegelt das Archiv. Velra Kalt wird aus dem Register gestrichen.')),
    gut: () => (wkAdd('zweifel', 1), wkF('chronik', 1), wkWeiter('Die Chronisten haben ihre Bestände in einer Nacht über die halbe Stadt verteilt. Die Kodexwache fand leere Regale.')),
    schlecht: () => (wkAdd('glaube', 2), wkWeiter(`Das Archiv ist versiegelt. Die Ordinalisten haben den Schlüssel an das ${WKN.kontor} verpachtet.`))
  },
  wk53: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Das Heer des ${WKN.kontorG} ist geschlagen. Die beiden Häuser trauen einander seitdem noch weniger. Aus der Beute: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter(`Das ${WKN.kontor} hat gesiegt und das ${WKN.waage} gleich mit aufgekauft.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Der Krieg der Häuser hat beide viel Geld und viele Söldner gekostet. In Wrack macht man Witze darüber.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Häuser haben sich geeinigt und teilen die Siegel der Ordinalisten unter sich auf.'))
  },
  wk63: {
    sieg: () => (wkAdd('zweifel', 1), wkWeiter(`Die Nacht der Fälligkeit ist vorbei. Die Söldner des ${WKN.waageG} ziehen ab und lassen ihre Schuldbriefe im Schlamm liegen. Bei ihnen: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Am Morgen fehlen drei Hauptleute. Man sieht sie später in Wrack, in den Farben des ${WKN.waageG}.`)),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('In Wrack platzen die Schuldbriefe reihenweise. Aus Azurell kommen Boten und stellen unangenehme Fragen.')),
    schlecht: () => (wkAdd('glaube', 1), wkF('unterwandert', 1), wkWeiter(`Das ${WKN.waage} hat alle Schulden in Wrack aufgekauft, auch die der Gilden.`))
  },
  wk73: {
    sieg: () => (wkAdd('zweifel', 2), wkWeiter(`Die Lichtgarde ist geschlagen. Am nächsten Morgen kleben in der Unterstadt Zettel an den Türen: „Gold ist nur Glaube.“ Bei den Gefallenen: ${wkLohn()}.`)),
    niederlage: () => (wkAdd('glaube', 1), wkWeiter('Die Lichtgarde zieht durch die Unterstadt. Wer Zweifel hat, behält sie jetzt für sich.')),
    gut: () => (wkAdd('zweifel', 1), wkWeiter('Die Unterstadt hat Barrikaden gebaut, und die Lichtgarde ist umgekehrt.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Lichtgarde hat die Unterstadt durchkämmt. Die Kodexlisten sind länger als je zuvor.'))
  },
  wk83: {
    sieg: () => {
      if (wkF('seite') === 'kommune') {
        wkAdd('zweifel', 2);
        wkF('bresche', 1);
        return wkWeiter(`Die Mauer von Wrack hat eine Bresche. Die Kommune besetzt die Unterstadt, und die Kontore bleiben geschlossen. Aus der Beute: ${wkLohn(WKQ.lohnQ + 1)}.`);
      }
      wkAdd('glaube', 1);
      return wkWeiter(`Die Kommune zieht sich von den Mauern zurück. Wrack zahlt euch in Münzen: ${wkSold(3)}. Dazu ${wkLohn(WKQ.lohnQ + 1)}.`);
    },
    niederlage: () => {
      if (wkF('seite') === 'kommune') return (wkAdd('glaube', 1), wkWeiter('Der Sturm scheitert an den Mauern. Die Gilden zahlen ihren Verteidigern frisches Gold, und in der Stadt glaubt man fester daran als vorher.'));
      wkF('bresche', 1);
      return (wkAdd('zweifel', 1), wkWeiter('Die Kommune steht in der Unterstadt. Dort sind die Märkte leer und die Münzen verschwunden.'));
    },
    gut: () => (wkAdd('zweifel', 1), wkF('bresche', 1), wkWeiter('Die Kommune hat eine Bresche geschlagen. In der Unterstadt wird jetzt getauscht und nach Listen verteilt.')),
    schlecht: () => (wkAdd('glaube', 1), wkWeiter('Die Mauern haben gehalten. Bezahlt haben die Verteidigung die Kulte, und Wrack schuldet ihnen das Geld.'))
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
  wk01: () => `Wrack ist die reichste Stadt weit und breit. Hinter den Mauern stehen Säulenhallen neben Fachwerkgassen. Einen König gibt es nicht, die Stadt wird von Gilden regiert. Ihr Gold gilt überall als das sicherste. In den Tavernen erzählt man Kindern von ${WKN.gott}, einem Gott, der von Gold lebt.`,
  wk11: () =>
    `Was bisher geschah: Vor einem Jahr stand euer Heer zum ersten Mal vor Wrack, der Stadt der Gilden. Ihr habt die Ordinalisten kennengelernt, die alle Abgaben verwalten, und die Luminarchen mit ihrer heiligen Flamme. ${{ sieg: 'Die Karawane aus Azurell kam mit eurer Hilfe sicher an.', gut: 'Die Karawane aus Azurell kam ohne euch sicher an.' }[wkF('r0')] || 'Die Karawane aus Azurell ging verloren, und Wrack hat es nicht vergessen.'}`,
  wk21: () =>
    `Was bisher geschah: Im letzten Jahr habt ihr Wracks Nachbarn kennengelernt: die Arkanisten von Korsval, die Verbannten im Splitterwald und die Kommune von Kaalth, Wracks alte Rivalin. ${wkZwV('r1') ? 'Die Grenzmühle gehört seitdem wieder Wrack.' : 'Kaalth hält seitdem die Grenzmühle.'}`,
  wk31: () =>
    `Was bisher geschah: Vor einem Jahr lagerte euer Heer wieder vor Wrack. ${wkF('yema') ? 'Yema Sol hat euch gezeigt, dass eine Wracker Münze einfach verschwinden kann.' : 'Eine Gelehrte behauptete, Wracks Münzen flackerten.'} ${wkZwV('r2') ? `Die Eintreiber des ${WKN.kontorG} wurden aus dem Umland vertrieben.` : `Das ${WKN.kontor}, ein mächtiges Handelshaus, treibt seitdem im Umland die Abgaben ein.`}`,
  wk41: () =>
    `Was bisher geschah: ${wkF('caelis') ? 'Caelis Vorr, ein verbannter Priester der Flamme, zieht mit eurem Tross. Er sagt, jede Wracker Münze sei ein Zauber.' : 'Ein verbannter Priester der Flamme behauptete, jede Wracker Münze sei ein Zauber.'} ${wkZwV('r3') ? 'Die Häscher des Lichts wurden zurückgeschlagen.' : 'Die Häscher des Lichts haben bekommen, was sie wollten.'}`,
  wk51: () =>
    `Was bisher geschah: In Wrack wird geflüstert, das Gold sei nur ein Zauber, den eine Flamme im Prismatischen Turm aufrechterhält. Manche sagen auch, ein Gott namens ${WKN.gott} lebe vom Glauben daran. ${wkZwV('r4') ? 'Das Archiv der Chronisten mit Wracks verbotener Geschichte wurde gerettet.' : 'Das Archiv der Chronisten mit Wracks verbotener Geschichte ist versiegelt.'}`,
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
    if (n) (evPayAny(n), (weg = ` Der Sold aus Wrack ist aus euren Truhen verschwunden (${n} Rohstoffe).`));
  }
  return `Ende der Geschichte: ${WKENDE[e]()}${weg}${lohn ? ` Aus dem Prismatischen Turm: ${wkLohn(WKQ.lohnQ5)}.` : ''}`;
};
const WKENDE = {
  wandel: () =>
    `Die Gilden erfahren die Wahrheit zuerst. Die Stadt erfährt sie erst, als es genug Brot und neue Münzen aus Silber gibt. Velra Kalt trägt die verbotene Geschichte ins Register ein. ${WKN.gott} wird Jahr für Jahr schwächer, und den Kulten seiner Söhne laufen die Mitglieder weg. Wrack ist ärmer als früher. Ob es richtig war, dass so wenige so lange entschieden haben, darüber wird in Wrack bis heute gestritten.`,
  sturz: () =>
    `Die Flamme erlischt vor aller Augen. In einer Nacht verschwinden alle Wracker Münzen, auch die in Azurell und in den anderen Städten. ${WKN.gott} verhungert. Am Morgen weiß niemand, wem das Korn in den Speichern gehört. Die Gilden kämpfen um die Speicher und die Kulte um die Gilden. Wrack ist frei, aber in der Stadt brennt es an vielen Stellen.`,
  kommune: () =>
    `Als die Münzen verschwinden, steht die Kommune schon in der Stadt. Kaalth verteilt Brot nach Listen und Arbeit nach Plänen. ${WKN.gott} verhungert, und die Kulte zerfallen. Wrack gehört jetzt zu Kaalth. Ob es den Leuten damit besser geht, sagen sie nur, wenn keiner zuhört.`,
  herrscht: () =>
    `Die Flamme brennt weiter, und Wrack glaubt weiter an sein Gold. Die Märkte sind voll, und die Gilden halten zusammen. ${WKN.gott} wird immer stärker. Seine Söhne sitzen in allen Gildenräten, und keiner fragt mehr, woher das Gold kommt.`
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
      wkVor('wk01', 'Euer Heer erreicht Wrack. Am Tor sitzt ein Beamter der Ordinalisten hinter einem Schreibpult. Diese Gilde verwaltet in Wrack alle Abgaben, Genehmigungen und Siegel. Er will euer Heer ins Register der Chronisten eintragen. „Wer nicht im Register steht, hat in Wrack keine Rechte“, sagt er. „Auch keinen Anspruch auf Lohn.“'),
    o: [
      { n: 'Sich eintragen lassen', d: () => '1 Rohstoff Gebühr. Euer Heer steht im Register. Ordnung +1.', ok: () => evRawN() >= 1, go: () => (evPayAny(1), wkF('register', 1), wkG('or', 1), wkWeiter('Der Beamte schreibt euren Namen, eure Stärke und eure Farben auf und stempelt dreimal.')) },
      { n: 'Einen Schreiber bestechen', d: () => '2 Rohstoffe. Ihr steht im Register, mit ein paar Regimentern mehr, als ihr habt. List +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('register', 1), wkG('eh', -1), wkWeiter('Der Schreiber zwinkert. Auf dem Papier ist euer Heer jetzt doppelt so groß.')) },
      { n: 'Draußen lagern', d: () => 'Kein Eintrag, keine Gebühr. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Ihr schlagt das Lager vor den Mauern auf. In Wrack weiß niemand, wer ihr seid.')) }
    ]
  }),
  wk02: wkK({
    n: 'Die Prozession des Lichts',
    t: () =>
      'Heute ist Festtag. Die Luminarchen, Wracks Priester des Lichts, ziehen in einer Prozession durch die Säulenhallen. Sechs verschleierte Flammenhüterinnen tragen eine Flamme aus dem Prismatischen Turm, dem höchsten Gebäude der Stadt. Die Straßen haben die Formarchen gebaut, Baumeister, deren Magie auf Maß und Proportion beruht. Am Straßenrand stehen die Gläsernen, die Gelehrten und Glasmacher der Stadt, und schreiben mit. Die Leute werfen Münzen in die Flamme.',
    o: [
      { n: 'Gold in die Flamme werfen', d: () => `1 Rohstoff. ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Glaube +1.`, ok: () => evRawN() >= 1, go: () => (evPayAny(1), ew.big(evRegs(), 'ld', 2), wkG('gl', 1), wkWeiter('Eure Leute feiern mit.')) },
      { n: 'Die Formarchen anwerben', d: () => `2 Rohstoffe. ${ewD.terr('fort', 'me')}. Die Formarchen bauen euch Schanzen.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.terr('fort', 'me'), wkF('formarchen', 1), wkWeiter('Zwei Baumeister vermessen euer Lager mit Zirkel und Schnur. Die Schanzen sehen schief aus, halten aber.')) },
      { n: 'Den Gläsernen zuhören', d: () => `${ewD.big(wkFern3(), 'atk', 2, 'Deine Fernkämpfer')}. Sie erklären euren Schützen Linsen und Visiere. Wissen +1.`, go: () => (ew.big(wkFern3(), 'atk', 2), wkG('gl', -1), wkWeiter('Eine junge Gläserne zeigt euren Schützen, wie man mit Glas Entfernungen misst. Als jemand nach der Flamme fragt, zuckt sie mit den Schultern: „Licht ist Licht.“')) }
    ]
  }),
  wk03: wkK({
    n: 'Die Karawane aus Azurell',
    t: () =>
      `Wrack lebt vom Handel. Jede Woche kommt aus Azurell, der Bankenstadt im Süden, eine Karawane mit Wechselbriefen, Seide und Gewürzen. Diesmal ist sie im Splitterwald überfallen worden. In diesem Wald leben zwischen alten Ruinen Schattenmagier und Leute, die Wrack verlassen haben. Ein Heer ${stGen(wkV())} hat ihn besetzt, und die Gilden suchen jemanden, der die Karawane herausholt. ${wkF('register') ? 'Weil ihr im Register steht, fragt man euch zuerst.' : 'Euch fragt man zuletzt, ihr steht in keinem Register.'}`,
    o: [
      wkSchlacht('wk03', `Sieg in dieser Schlacht: Lohn der Gilden in Wracker Münzen und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: die Karawane ist verloren.`),
      wkFern('wk03')
    ]
  }),
  /* ══ Akt II · Die Nachbarn ══ */
  wk11: wkK({
    n: 'Gesandte aus Korsval',
    t: () =>
      wkVor('wk11', 'Aus Korsval, der Stadt der Arkanisten im Norden, kommt eine Gesandtschaft nach Wrack. In Korsval wird Magie gelernt wie anderswo das Exerzieren, nach Formeln und mit strengem Gehorsam. Die Magister sehen sich euer Heer genau an und bieten an, eure Leute einen Winter lang zu schulen.'),
    o: [
      { n: 'Die Schulung annehmen', d: () => `2 Rohstoffe. ${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. Ordnung +1.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.big(evRegs(), 'ini', 2), wkG('or', 1), wkWeiter('Die Magister lassen eure Leute Formeln aufsagen, bis sie die Manöver im Schlaf können.')) },
      { n: 'Nach Wracks Gold fragen', d: () => 'Die Magister wissen etwas. Wissen +1.', go: () => (wkF('korsval', 1), wkG('gl', -1), wkWeiter('„In Korsval zahlen wir mit Wracker Gold“, sagt ein Magister. „Aber wir prüfen es nie. Das hat der Rat verboten.“ Warum, sagt er nicht.')) },
      { n: 'Höflich ablehnen', d: () => 'Ihr bleibt, wie ihr seid. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Die Magister nicken, als hätten sie nichts anderes erwartet, und reisen weiter.')) }
    ]
  }),
  wk12: wkK({
    n: 'Im Splitterwald',
    t: () =>
      'Westlich von Wrack liegt der Splitterwald. Zwischen den Ruinen einer vergessenen Stadt leben dort Leute, die Wrack verlassen haben oder verlassen mussten, darunter Schattenmagier, Maler und Tänzer. Ihre Magie gehört keiner Gilde. Eine Gruppe Musikanten fragt, ob sie mit eurem Tross überwintern darf.',
    o: [
      { n: 'Sie aufnehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Großzügigkeit +1.`, go: () => (wkF('splitter', 1), ew.calm(evRegs()), wkG('gi', 1), wkWeiter('Abends spielen sie für eure Leute. Die Stimmung im Lager ist so gut wie lange nicht.')) },
      { n: 'Sie den Ordinalisten melden', d: () => '2 Rohstoffe Kopfgeld. Ordnung +1.', go: () => (wkG('or', 1), wkWeiter(`Die Ordinalisten zahlen für jeden Namen: ${evGain(2)}. Am Morgen sind die Musikanten trotzdem verschwunden.`)) },
      { n: 'Ein Lied kaufen', d: () => `1 Rohstoff. ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}.`, ok: () => evRawN() >= 1, go: () => (evPayAny(1), ew.big(evRegs(), 'ld', 2), wkWeiter('Sie bringen euch ein Marschlied bei, das bald das ganze Heer singt.')) }
    ]
  }),
  wk13: wkK({
    n: 'Die Grenzmühle',
    t: () =>
      `Östlich von Wrack liegt Kaalth, Wracks alte Rivalin. In Kaalth gibt es keine Gilden. Dort regiert die Kommune mit Versammlungen, Listen und gemeinsamen Speichern. In Wrack hält man das für Unordnung, in Kaalth hält man Wrack für einen Markt mit Mauern drumherum. An der Grenze streiten sich die beiden Städte um eine Mühle. Die Ordinalisten wollen sie zurückhaben und bieten euch einen Vertrag an. Ein Heer ${stGen(wkV())} hält die Mühle für Kaalth.`,
    o: [
      wkSchlacht('wk13', `Sieg in dieser Schlacht: Lohn der Ordinalisten in Wracker Münzen und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: Kaalth behält die Mühle.`),
      wkFern('wk13')
    ]
  }),
  /* ══ Akt III · Risse im Gold ══ */
  wk21: wkK({
    n: 'Ein Vertrag aus Wrack',
    t: () =>
      wkVor('wk21', 'Euer Heer lagert wieder vor Wrack. Ein Beamter der Ordinalisten bietet einen Vertrag an: Ihr schützt das Umland und werdet in Wracker Münzen bezahlt.'),
    o: [
      { n: 'In Münzen bezahlen lassen', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1).`, go: () => (wkGl(1), wkWeiter(`Der Beamte zählt euch das Geld vor: ${wkSold(3)}. Er zählt zweimal nach.`)) },
      { n: 'Nur in Waren bezahlen lassen', d: () => '2 Rohstoffe in Eisen, Korn und Salz. Der Zweifel wächst (+1). Wissen +1.', go: () => (wkZw(1), wkG('gl', -1), wkWeiter(`Der Beamte wundert sich, Waren statt Gold will sonst niemand. Er liefert trotzdem: ${evGain(2)}.`)) },
      { n: 'Den Vertrag ablehnen', d: () => 'Ihr bleibt unabhängig. Freiheit +1.', go: () => (wkG('or', -1), wkWeiter('Der Beamte notiert euren Namen.')) }
    ]
  }),
  wk22: wkK({
    n: 'Yema Sol',
    t: () =>
      `Eine Gläserne stolpert in euer Lager. Sie heißt Yema Sol und trägt ein gesprungenes Prisma im Auge. ${wkF('sold') ? 'Sie starrt auf eure Soldtruhe' : 'Sie starrt auf den Geldbeutel eines Händlers aus eurem Tross'} und flüstert: „Die Münzen flackern. In meinem Prisma flackern sie wie eine Kerze im Luftzug. Entweder ist mein Auge kaputt oder das Gold.“ Alle anderen sehen nur glänzendes Gold. Zwei Luminarchen suchen schon nach ihr.`,
    o: [
      { n: 'Sie messen lassen', d: () => '1 Arkan (oder 2 Rohstoffe) für ihre Instrumente. Ein Weg zur Wahrheit: die Störung des Zaubers. Der Zweifel wächst (+1). Wissen +1.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), wkF('yema', 1), wkZw(1), wkG('gl', -1), wkWeiter('Yema richtet ihr Prisma auf eine Münze und dreht es ein winziges Stück. Die Münze ist weg, ohne Rauch und ohne Geräusch.')) },
      { n: 'Sie den Luminarchen übergeben', d: () => `2 Rohstoffe Belohnung. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter(`Die Luminarchen danken höflich und zahlen: ${evGain(2)}. Yema sieht sich nicht um.`)) },
      { n: 'Sie laufen lassen', d: () => 'Nicht eure Sache.', go: () => wkWeiter('Sie verschwindet in der Menge. Am nächsten Tag hört ihr, dass einer Gläsernen die Lizenz entzogen wurde, angeblich wegen Steuerschulden.') }
    ]
  }),
  wk23: wkK({
    n: 'Die Eintreiber',
    t: () => `Ein Heer ${stGen(wkV())} zieht im Sold des ${WKN.kontorG} durch Wracks Umland und treibt Abgaben ein, die keine Gilde beschlossen hat. Ihr Hauptmann trägt einen Ring, in den ein Mund ohne Augen eingraviert ist. ${wkF('sold') ? 'Euer Vertrag verpflichtet euch, das Umland zu schützen.' : 'Die Bauern bitten euch um Hilfe.'}`,
    o: [
      wkSchlacht('wk23', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`),
      wkFern('wk23')
    ]
  }),
  /* ══ Akt IV · Der Flüchtling aus dem Goldkreis ══ */
  wk31: wkK({
    n: 'Der Flüchtling aus dem Goldkreis',
    t: () =>
      wkVor('wk31', `Ein Mann in einer verbrannten Priesterrobe bittet um Schutz. Er heißt Caelis Vorr und war einer der Luminarchen, die die Flamme im Prismatischen Turm hüten. Jetzt ist er im Kodexexil: Er steht in keinem Register mehr, und kein Wirt darf ihm etwas verkaufen. „Jede Wracker Münze ist ein Zauber, und die Flamme hält ihn aufrecht“, sagt er. „Ich weiß, wie das funktioniert. Eine der sechs Hüterinnen glaubt nicht mehr an das Gold, darum flackert ihr Teil der Flamme.“${wkF('yema') ? ' Als er Yema Sols Instrumente in eurem Tross sieht, wird er blass.' : ''}`),
    o: [
      { n: 'Ihn aufnehmen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. Ein Weg zur Wahrheit: die Flammenhüterinnen. Der Zweifel wächst (+1). Großzügigkeit +1.`, go: () => (wkF('caelis', 1), ew.calm(evRegs()), wkZw(1), wkG('gi', 1), wkWeiter(`In der Nacht erzählt er mehr. Der Glaube an das Gold nährt einen Gott namens ${WKN.gott}, und der hat Söhne.`)) },
      { n: 'Ihn ausliefern', d: () => `3 Rohstoffe Kopfgeld (Sold aus Wrack). ${WKN.gott} wird satter (+2). Gier +1.`, go: () => (wkGl(2), wkG('gi', -1), wkWeiter(`Die Luminarchen zahlen pünktlich: ${wkSold(3)}. Caelis sagt kein Wort, als man ihn abführt.`)) },
      { n: 'Ihn weiterschicken', d: () => 'Ein Pferd und Brot, mehr nicht.', go: () => wkWeiter('Er reitet in Richtung Splitterwald. Dort fragt niemand nach dem Register.') }
    ]
  }),
  wk32: wkK({
    n: 'Das Kodexexil',
    t: () =>
      `Ein Beamter der Ordinalisten liest vor eurem Lager eine Liste vor: Namen, die aus allen Registern gestrichen werden. Wer gestrichen ist, darf nichts kaufen, nichts mieten, keinen Lohn bekommen. ${wkF('caelis') ? 'Der Beamte sieht Caelis Vorr in eurem Tross und streicht zur Probe auch euch. „Bis ihr ihn herausgebt.“' : 'Unter den Namen ist eine Gläserne, die zu laut gefragt hat. Sie steht am Lagerzaun.'}`,
    o: [
      { n: 'Für die Verbannten einstehen', d: () => `2 Rohstoffe für Brot und Decken. Der Zweifel wächst (+1). Ehre +1.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('register', 0), wkZw(1), wkG('eh', 1), wkWeiter('Damit steht ihr jetzt auch in keinem Register mehr.')) },
      { n: 'Sich heraushalten', d: () => `${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter('Ihr schaut weg. Der Beamte nickt und stempelt.')) },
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
      wkVor('wk41', 'Velra Kalt sucht Söldner, die nicht lesen können. Sie ist Chronistin. Die Chronisten führen Wracks Register und bewahren die Geschichte der Stadt. Sie will die verbotenen Bestände aus dem Archiv holen, bevor die Ordinalisten es versiegeln. Dabei fällt eine Seite zu Boden. Darauf ist ein Stadtplan, der Wrack als Ruine zeigt, und daneben steht in alter Schrift: „Als das Gold ging, ging die Stadt.“'),
    o: [
      { n: 'Die Bestände bewachen', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')} (Kisten als Deckung). Ein Weg zur Wahrheit: die Chronik. Der Zweifel wächst (+1). Ordnung +1.`, go: () => (wkF('velra', 1), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt nur. „Wer die Wahrheit kennt, darf sie deshalb noch lange nicht herumerzählen“, sagt sie. „Ihr auch nicht.“')) },
      { n: 'Eine Abschrift an Grinhilda verkaufen', d: () => '3 Rohstoffe. Der Zweifel wächst (+1). List +1.', go: () => (wkF('grinhilda', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Die Informationshändlerin nimmt die Seite und zahlt in Waren: ${evGain(3)}. Gold nimmt sie nicht an.`)) },
      { n: `Dem ${WKN.kontor} Bescheid geben`, d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Gier +1.`, go: () => (wkGl(1), wkG('gi', -1), wkWeiter(`Das Kontor zahlt großzügig: ${wkSold(4)}.`)) }
    ]
  }),
  wk42: wkK({
    n: 'Der Name der Stadt',
    t: () =>
      'In der ältesten Chronik, die Velra Kalt gerettet hat, fehlt die erste Seite. Auf der zweiten steht: „… und so nannten sie die Stadt nach dem, was von der alten übrig war.“ Wer die erste Seite herausgerissen hat, weiß niemand, und Velra will es auch nicht herausfinden.',
    o: [
      { n: 'Den Rest der Chronik lesen', d: () => 'Der Zweifel wächst (+1). Wissen +1.', go: () => (wkZw(1), wkG('gl', -1), wkWeiter('Ihr lest bis zum Morgen. In der Chronik ist von einem Gold die Rede, das schon einmal verschwunden ist.')) },
      { n: 'Bei Grinhilda nach der Seite fragen', d: () => '2 Rohstoffe. List +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkF('grinhilda', 1), wkG('eh', -1), wkWeiter('Grinhilda sagt, die Seite gebe es noch. Verkaufen will sie sie nicht, jedenfalls nicht jetzt.')) },
      { n: 'Die Chronik versiegeln lassen', d: () => `${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter('Velra Kalt versiegelt die Chronik selbst.')) }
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
      wkVor('wk51', `Grinhilda handelt in Wrack mit Geheimnissen. Sie empfängt euch in einem Raum, dessen Wände euer eigenes Lager von oben zeigen. Sie weiß, wer in Wrack wem gehört. Drei Handelshäuser haben die Gilden unterwandert: das ${WKN.waage} aus Azurell, das ${WKN.kontor} und die ${WKN.laecheln} unter den Gläsernen. „Hinter jedem Haus steht ein Sohn von ${WKN.gott}“, sagt sie. „Und mit Gold bezahlt man bei mir nicht.“${wkF('grinhilda') ? ' Sie kennt euch schon.' : ''}`),
    o: [
      { n: 'Ein Geheimnis des Heeres verraten', d: () => 'Ihr erfahrt, wo die Kulte schon sitzen. Der Zweifel wächst (+1). List +1.', go: () => (wkF('kulte', 1), wkZw(1), wkG('eh', -1), wkWeiter(`Ihr erzählt ihr, wovor eure Hauptleute Angst haben. Dafür erfahrt ihr, dass ${WKN.ich} in jedem Gildenrat einen Vertrauten sitzen hat.`)) },
      { n: 'Mit einer Erinnerung bezahlen', d: () => `${ewD.big(evRegs(), 'ld', -2, 'Alle Regimenter')}. Sie nimmt euch die Erinnerung an einen Sieg. Der Zweifel wächst (+1).`, go: () => (wkF('kulte', 1), ew.big(evRegs(), 'ld', -2), wkZw(1), wkWeiter('Danach weiß niemand mehr, welcher Sieg es war. Dafür wisst ihr jetzt, wo die Kulte sitzen.')) },
      { n: 'Ihr Wracker Gold anbieten', d: () => 'Sie wird es nicht nehmen.', go: () => (wkGl(1), wkWeiter('Grinhilda lacht euch aus. Die Wände zeigen wieder nur Stein.')) }
    ]
  }),
  wk52: wkK({
    n: 'Der Spiegelprinz',
    t: () =>
      `${WKN.ich}, der jüngste Sohn von ${WKN.gott}, kommt selbst in euer Lager. Er spricht für die ${WKN.laecheln}. Beim Reden betrachtet er sich die ganze Zeit im polierten Schild eures Hauptmanns. „Ich kann euren Namen unsterblich machen“, sagt er. „In einem Spiegel, für immer.“`,
    o: [
      { n: 'In den Spiegel sehen', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}. ${WKN.gott} wird satter (+2).`, go: () => (wkF('spiegel', 1), ew.big(evRegs(), 'hpP', 20), wkGl(2), wkWeiter('Ihr seht euch selbst, größer und prächtiger als in Wirklichkeit. Eure Leute laufen danach mit stolzer Brust herum.')) },
      { n: 'Den Spiegel zerschlagen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)}. Die Splitter schneiden. Der Zweifel wächst (+1). Ehre +1.`, go: () => (ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', 1), wkWeiter('Der Prinz schreit auf und verlässt das Lager.')) },
      { n: 'Ihn reden lassen', d: () => 'Er redet gern, auch über seine Brüder. 1 Arkan. Wissen +1.', go: () => (wkG('gl', -1), wkWeiter(`Er redet stundenlang über sich selbst und nebenbei darüber, dass ${WKN.neid} und ${WKN.gier} sich hassen. Beim Gehen lässt er etwas liegen: ${evGain(1, 'a')}.`)) }
    ]
  }),
  wk53: wkK({
    n: 'Der Krieg der Häuser',
    t: () =>
      `${WKN.neid} kann nicht ertragen, dass ${WKN.gier} mehr besitzt. Das ${WKN.waage} und das ${WKN.kontor} streiten um die Siegel der Ordinalisten und lassen dafür fremde Heere kämpfen. Euer Lager steht genau zwischen den Speichern der beiden Häuser. Das Kontor hat ein Heer ${stGen(wkV())} angeworben, das euch vertreiben soll.`,
    o: [wkSchlacht('wk53', `Sieg in dieser Schlacht: der Zweifel wächst (+1) und ein Gegenstand der Güte ${WKQ.lohnQ}. Niederlage: ${WKN.gott} wird satter (+1).`), wkFern('wk53')]
  }),
  /* ══ Akt VII · Unterwanderung ══ */
  wk61: wkK({
    n: 'Das Lächeln im Lager',
    t: () =>
      wkVor('wk61', `In eurem Lager zahlt jemand anderes Löhne. Ein Regiment hat neue Klingen und trägt ein kleines Lächeln als Abzeichen am Kragen. Die ${WKN.laecheln} sagt jedem Hauptmann dasselbe: „Ihr seid der Beste hier, die anderen haben es nur noch nicht gemerkt.“ Saria Velm, eine Dissidentin aus Wrack, will den Kult in eurem Lager auffliegen lassen. Ihre Beweise hat sie allerdings selbst gefälscht.`),
    o: [
      { n: 'Saria lügen lassen', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)}. Es gibt eine Schlägerei. Der Zweifel wächst (+1). List +1.`, go: () => (wkF('saria', 1), ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', -1), wkWeiter('Die Beweise sind gefälscht, aber den Kult gibt es wirklich. Die Abzeichen landen im Feuer. „Manchmal muss man lügen, damit einem jemand zuhört“, sagt Saria.')) },
      { n: 'Selbst mehr zahlen', d: () => '3 Rohstoffe. Das Regiment bleibt euch treu. Großzügigkeit +1.', ok: () => evRawN() >= 3, go: () => (evPayAny(3), wkG('gi', 1), wkWeiter('Das Regiment nimmt euer Geld und das des Kults. Vorerst kämpft es für euch.')) },
      { n: 'Den Kult gewähren lassen', d: () => `${ewD.big(ewTop(evRegs(), 2), 'atk', 2)}. Sie halten sich für unbesiegbar. ${WKN.gott} wird satter (+1).`, go: () => (wkF('unterwandert', 1), ew.big(ewTop(evRegs(), 2), 'atk', 2), wkGl(1), wkWeiter('Eure besten Regimenter stehen stolz da und grüßen die anderen nicht mehr.')) }
    ]
  }),
  wk62: wkK({
    n: 'Der Siegelring',
    t: () => `Der General des nächsten Heeres ${stGen(wkV())} trägt einen Siegelring mit dem Zeichen der Fülle. ${WKN.gier} hat ihn gekauft. Ein Bote bietet euch eine Truhe Wracker Gold an, wenn ihr die Schlacht verliert.`,
    o: [
      { n: 'Die Schlacht verkaufen', d: () => `5 Rohstoffe (Sold aus Wrack). ${ewD.big(evRegs(), 'atk', -3, 'Alle Regimenter')}. ${WKN.gott} wird satter (+2). Gier +2.`, go: () => (ew.big(evRegs(), 'atk', -3), wkGl(2), wkG('gi', -2), wkWeiter(`Die Truhe ist schwer: ${wkSold(5)}. Eure Hauptleute sehen weg.`)) },
      { n: 'Seine Hauptleute bestechen', d: () => `3 Rohstoffe. ${ewD.out(2)}. List +1.`, ok: () => evRawN() >= 3 && evFoe().length > 2, go: () => (evPayAny(3), ew.out(2), wkG('eh', -1), wkWeiter('Seine Hauptleute nehmen euer Geld genauso gern.')) },
      { n: 'Ihn vor seinen Truppen bloßstellen', d: () => `${ewD.out(1)}. Seine Leute zweifeln an ihm. Der Zweifel wächst (+1). Ehre +1.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), wkZw(1), wkG('eh', 1), wkWeiter('Ihr schickt den Brief an seine Soldaten. Einige gehen nach Hause.')) },
      { n: 'Den Boten wegschicken', d: () => 'Kein Handel.', go: () => wkWeiter('Der Bote zuckt mit den Schultern und geht.') }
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
      wkVor('wk71', `In Azurell, der Bankenstadt, die eng mit Wrack handelt, hat ein Bankier eine Münze in die Hand genommen, und sie war weg. Das Gerücht verbreitet sich schnell. In Wrack stürmen die Leute die Kontore und verlangen Brot statt Gold. ${WKN.neid} und ${WKN.gier} geben sich öffentlich gegenseitig die Schuld. Die Flammenhüterinnen schicken Wachen auf die Straßen.`),
    o: [
      { n: 'Die Straßen beruhigen', d: () => `${ewD.calm(evRegs(), 'Alle Regimenter')}. ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (ew.calm(evRegs()), wkGl(1), wkG('or', 1), wkWeiter('Eure Leute verteilen Brot aus dem Tross, und die Menge beruhigt sich. Am nächsten Tag wird wieder mit Gold bezahlt.')) },
      { n: 'Die Speicher plündern', d: () => '4 Rohstoffe. Der Zweifel wächst (+1). Gier +1.', go: () => (wkZw(1), wkG('gi', -1), wkWeiter(`Ihr nehmt, was in den Speichern liegt: ${evGain(4)}.`)) },
      { n: 'Die Söhne gegeneinander hetzen', d: () => `${ewD.big(wkFern3(), 'atk', 3, 'Deine Fernkämpfer')}. Waffen aus dem Kontor. Der Zweifel wächst (+1).`, go: () => (ew.big(wkFern3(), 'atk', 3), wkZw(1), wkWeiter(`Ein paar Briefe und Gerüchte genügen. Das ${WKN.waage} und das ${WKN.kontor} gehen aufeinander los, und ihre Waffenkammern stehen unbewacht.`)) }
    ]
  }),
  wk72: wkK({
    n: 'Die Hüterinnen greifen ein',
    t: () => {
      const W = [wkF('yema') && 'Yema Sol', wkF('velra') && 'Velra Kalt', wkF('saria') && 'Saria Velm'].filter(Boolean);
      return `Zum ersten Mal seit Menschengedenken verlassen die Flammenhüterinnen den Turm. Ihre Wachen holen Zweifler aus den Häusern, vor allem Gläserne und Chronisten. ${W.length ? `Auf ihrer Liste stehen auch ${W.join(' und ')}.` : 'Auf ihrer Liste stehen Namen, die ihr nicht kennt.'} Eine der sechs Hüterinnen ist nicht dabei. Sie lässt euch eine Warnung zukommen.`;
    },
    o: [
      { n: 'Die Gesuchten verstecken', d: () => `${ewD.wnd(ewTop(evRegs(), 1), 30)}. Die Wachen suchen auch bei euch. Der Zweifel wächst (+1). Ehre +1.`, go: () => (wkF('versteckt', 1), ew.wnd(ewTop(evRegs(), 1), 30), wkZw(1), wkG('eh', 1), wkWeiter('Die Wachen durchsuchen euer Lager bis zum Morgen und finden niemanden.')) },
      { n: 'Den Wachen helfen', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+2). Ordnung +1.`, go: () => (wkGl(2), wkG('or', 1), wkWeiter(`Die Hüterinnen zahlen mit frisch geprägtem Gold: ${wkSold(3)}.`)) },
      { n: 'Der sechsten Hüterin antworten', d: () => 'Ihr bietet ihr Schutz an, falls sie ihn braucht. Ehre +1.', go: () => (wkF('hueterin', 1), wkG('eh', 1), wkWeiter('In der Nacht kommt eine Antwort ohne Absender, eine einzelne Münze. Sie flackert in eurer Hand und ist dann verschwunden.')) }
    ]
  }),
  wk73: wkK({
    n: 'Die Lichtgarde',
    t: () =>
      `Die Luminarchen stellen eine Lichtgarde auf, ein Heer ${stGen(wkV())} in weißen Mänteln, das die Unterstadt von Zweiflern säubern soll. Die Gilden verlangen, dass ihr mitmarschiert. In der Unterstadt werden Barrikaden gebaut.`,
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
      wkVor('wk81', `Die Kommune aus Kaalth zieht vor Wracks Mauern. Ihre Gesandten bringen kein Gold mit, nur Listen. „Wir wissen, was mit den Münzen los ist“, sagen sie. „Wenn die Mauer fällt, kommt die Wahrheit heraus. Kämpft mit uns.“${wkF('muehle') ? ' Einer von ihnen erkennt euch von der Grenzmühle wieder, sagt aber nichts dazu.' : ''} Am selben Abend kommt ein Bote der Gilden. Wrack zahlt jedem das Dreifache, der die Mauern verteidigt.${wkF('caelis') ? ' Caelis Vorr warnt euch: „Wenn das Gold zu schnell verschwindet, haben die Leute kein Brot mehr.“' : ''}`),
    o: [
      { n: 'Mit der Kommune ziehen', d: () => `${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Der Zweifel wächst (+2). Freiheit +1.`, go: () => (wkF('seite', 'kommune'), ew.big(evRegs(), 'ld', 2), wkZw(2), wkG('or', -1), wkWeiter('Die Kommune trägt euren Namen in ihre Listen ein.')) },
      { n: 'Für Wrack die Mauern halten', d: () => `4 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkF('seite', 'wrack'), wkGl(1), wkG('or', 1), wkWeiter(`Die Gilden zahlen im Voraus: ${wkSold(4)}. Es ist erstaunlich viel Gold.`)) },
      { n: 'Beide hinhalten', d: () => `${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. Ihr bleibt bei Wrack, aber nur auf dem Papier. List +1.`, go: () => (wkF('seite', 'wrack'), ew.big(evRegs(), 'ini', 2), wkG('eh', -1), wkWeiter('Ihr unterschreibt bei den Gilden und schickt der Kommune Wein. Beide halten euch für ihre Verbündeten.')) }
    ]
  }),
  wk82: wkK({
    n: 'Hunger in der Unterstadt',
    t: () => `Die Belagerung zieht sich hin. In Wracks Speichern liegt Korn, aber es gehört den Gilden, und die verkaufen es nur gegen Gold. In der Unterstadt hungern Leute, die volle Geldbeutel haben. Nachts schmuggelt die Kommune Brot über die Mauer. In jedem Laib steckt ein Zettel: „Euer Gold ist nichts wert. Unser Brot kann man essen.“`,
    o: [
      { n: 'Beim Schmuggel helfen', d: () => '2 Rohstoffe für Brot. Der Zweifel wächst (+1). Großzügigkeit +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), wkZw(1), wkG('gi', 1), wkWeiter('Eure Wagen fahren nachts ohne Laternen. Am Morgen werden in der Unterstadt die Zettel herumgereicht.')) },
      { n: 'Die Schmuggler verraten', d: () => `3 Rohstoffe (Sold aus Wrack). ${WKN.gott} wird satter (+1). Ordnung +1.`, go: () => (wkGl(1), wkG('or', 1), wkWeiter(`Die Gilden zahlen für jeden Wagen: ${wkSold(3)}.`)) },
      { n: 'Selbst Vorräte horten', d: () => '3 Rohstoffe. Gier +1.', go: () => (wkG('gi', -1), wkWeiter(`Ihr legt Vorräte für euer eigenes Heer an: ${evGain(3)}.`)) }
    ]
  }),
  wk83: wkK({
    n: 'Die Mauern von Wrack',
    t: () =>
      wkF('seite') === 'kommune'
        ? `Die Kommune greift an. Auf der Mauer steht ein Heer ${stGen(wkV())} im Sold der Gilden.`
        : `Die Kommune greift an. Vor der Mauer steht ein Heer ${stGen(wkV())}, das für Kaalth kämpft.`,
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
      return wkVor('wk91', `Im Prismatischen Turm flackert die Flamme. Die sechste Flammenhüterin, deren Zweifel die Münzen flackern ließ, schickt euch eine Nachricht. ${WKN.gott} ist inzwischen so stark, dass er die Flamme selbst halten will. Dann bräuchte er die Hüterinnen nicht mehr. ${n ? `Ihr kennt ${['', 'einen Weg', 'zwei Wege', 'alle drei Wege'][n]} zur Wahrheit.` : 'Ihr kennt keinen Weg zur Wahrheit. Sie bittet euch trotzdem um Hilfe.'}`);
    },
    o: [
      { n: 'Was ihr wisst, zusammentragen', d: () => `${ewD.big(evRegs(), 'atk', wkWege() + 1, 'Alle Regimenter')}. Je mehr Wege ihr kennt, desto mehr. Der Zweifel wächst (+1).`, go: () => (ew.big(evRegs(), 'atk', wkWege() + 1), wkZw(1), wkWeiter(['Yema misst', 'Velra liest', 'Caelis erinnert sich'].filter((_, i) => wkF(['yema', 'velra', 'caelis'][i])).join(', ') + (wkWege() ? '. Zusammen ergibt es zum ersten Mal ein vollständiges Bild.' : 'Viel wisst ihr nicht, aber ihr versucht es.'))) },
      { n: 'Der Hüterin Schutz schwören', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}. Ehre +1.`, go: () => (ew.big(evRegs(), 'hpP', 20), wkG('eh', 1), wkWeiter('Sie segnet eure Banner mit dem Licht aus dem Turm.')) }
    ]
  }),
  wk92: wkK({
    n: 'Wer darf es wissen?',
    t: () =>
      `${WKN.gott} spricht zu euch. Seine Stimme klingt wie die eines Händlers. „Lasst die Flamme brennen. Alle sind zufrieden. Was habt ihr von der Wahrheit?“ Saria Velm will sie sofort allen sagen. Velra Kalt will sie zuerst den Gilden sagen und langsam vorgehen, damit niemand hungern muss. Die Hüterin fragt euch, wer es erfahren soll.`,
    o: [
      { n: 'Allen, sofort', d: () => `${ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter')}. Die Flamme soll vor aller Augen erlöschen. Freiheit +1.`, go: () => (wkF('weg', 'alle'), ew.big(evRegs(), 'ld', 3), wkZw(1), wkG('or', -1), wkWeiter('Saria ist zufrieden. „Dann erfahren es alle“, sagt sie.')) },
      { n: 'Den Gilden zuerst', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')}. Die Wahrheit soll langsam kommen. Ordnung +1.`, go: () => (wkF('weg', 'gilden'), ew.big(evRegs(), 'arm', 2), wkZw(1), wkG('or', 1), wkWeiter('Velra Kalt nickt. „Gerecht ist das nicht, aber so muss niemand hungern“, sagt sie.')) },
      { n: 'Niemandem: die Flamme schützen', d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}, 4 Rohstoffe (Sold aus Wrack). Der Gott herrscht, aber Wrack bleibt ruhig.`, go: () => (wkF('weg', 'flamme'), ew.big(evRegs(), 'atk', 3), wkGl(2), wkWeiter(`Die Gilden zahlen sofort: ${wkSold(4)}.`)) }
    ]
  }),
  wk93: wkK({
    n: 'Der Prismatische Turm',
    t: () =>
      wkF('weg') === 'flamme'
        ? `Saria Velm und ihre Leute wollen den Turm stürmen und die Flamme löschen. Vor euch steht ein Heer ${stGen(wkV())}, das ihr folgt.`
        : `Die Kulte verteidigen den Prismatischen Turm. Vor euch steht ein Heer ${stGen(wkV())} in ihrem Sold, und im Turm wartet ${WKN.gott}.`,
    o: [wkSchlacht('wk93', `Sieg in dieser Schlacht: euer Weg entscheidet Wracks Ende, dazu ein Gegenstand der Güte ${WKQ.lohnQ5}. Niederlage: die Waage entscheidet.`), wkFern('wk93')]
  })
});
REAKX.push(
  () =>
    `<b>Hauptstory „Das Gold von Wrack“:</b> In zehn Akten, einer je Feldzug (Kapitel ab Schlacht 2, 3 und 4), erzählt die Welt von Wrack, der Stadt der Gilden, deren Gold ein Zauber ist, und von ${WKN.gott}, der aus dem Glauben an dieses Gold wächst, seinen Söhnen und ihren Kulten. Dein Heer ist ein Söldnerheer am Rand: Es nimmt Verträge an, schützt oder verrät Menschen, die die Wahrheit kennen, und wählt am Ende, wer sie erfahren darf. Die Waage aus Zweifel und Glaube entscheidet, was ohne euch geschieht. Endet ein Feldzug vor der Entscheidung, geht die Welt ohne euch weiter.`
);
