/* Autobattler · Helme je Volk für die Charakterbilder (Florens, 10.12.: „portraits … mit mehr helm optionen“).
   Eigene Zeichnungen in Warhammer-Anmutung: hohe Elfenhelme mit Kamm und Schwingen, Zwergenhelme mit Hörnern, Runen und
   Goldmaske, Orkhelme mit Hauern und Keilerfell, Barbaren-Maskenhelm, Federhut-Helm der Menschen, Federkrone der Echsen,
   Rostkappe der Rattenbrut. Gleiches Format wie 40-chrpix-art.js (sym: linke Hälfte, rechte gespiegelt; Farbrollen dort).
     sh: 1   wirft Schatten auf die Augen (offene Helme mit Krempe)
     kap: 1  verdeckt die Ohren (Fellhauben)
     fein    Feinteile im 64er-Raster [x, y, Zeichen] (40-chrpix-fein.js): Nieten, Grate, Runen
   Welche Helme ein Volk trägt: CPX_VIEL.hat (40-chrpix-vielfalt.js) und CPX_HELME unten (Baukasten). */
Object.assign(CPX_ART, {
  /* ── Hochelfen ── */
  /* hoher Spitzhelm mit Federkamm, Goldband, lange Wangenklappen */
  helmHeKamm: { sym: 1, sh: 1, y: 0, L: [
    '..............oC',
    '.............oCC',
    '.............oCc',
    '.............oCC',
    '............oMoC',
    '...........oMMMo',
    '..........oMMMMM',
    '.........oMMMMMM',
    '........oMMMMMMM',
    '.......oMMMMMMMM',
    '.......oAAAAAAAA',
    '......oMMo......',
    '......oMMo......',
    '......oMMMo.....',
    '.......oMMo.....',
    '.......oMMo.....',
    '........oMo.....',
    '.........o......'
  ], fein: [[30, 2, 'c'], [30, 6, 'c'], [28, 12, 'w'], [24, 16, 'w'], [20, 20, 'w'], [18, 21, 'Y'], [24, 21, 'Y'], [30, 21, 'Y']] },
  /* Schwanenhelm: weiße Schwingen an den Seiten, spitzer Scheitel, goldener Nasenschutz */
  helmHeSchwan: { sym: 1, sh: 1, y: 0, L: [
    '..o...........oo',
    '.owo.........oMM',
    '.owwo.......oMMM',
    '..owwo.....oMMMM',
    '..owBwo...oMMMMM',
    '...owBwo.oMMMMMM',
    '....owBwoMMMMMMM',
    '.....owBoMMMMMMM',
    '......ooMMMMMMMM',
    '......oMMAAAAAAA',
    '......oMMo....oA',
    '......oMMo....oA',
    '.......oMo.....o',
    '.......oMo......',
    '........o.......'
  ], fein: [[4, 4, 'b'], [6, 7, 'b'], [8, 10, 'b'], [28, 4, 'w'], [24, 10, 'w']] },
  /* Löwenfell (Weiße Löwen): Löwenkopf auf dem Scheitel, Mähne fällt über die Schultern */
  helmHeLoewe: { sym: 1, sh: 1, kap: 1, y: 1, L: [
    '.......oo.......',
    '......obBo.ooooo',
    '......oBBooBBBBB',
    '.......oBBBBBBBB',
    '.......oBBBBoYBB',
    '......obBBBBBBBB',
    '......oBBBBBBBbb',
    '.....obBBBBBBbbo',
    '.....oBbBbbbbbbb',
    '.....oBBbowowowo',
    '....obBBo.......',
    '....oBbBo.......',
    '....obBBo.......',
    '....oBbBBo......',
    '....obBbBo......',
    '....oBBbBBo.....',
    '....obBbBbBo....',
    '.....oooooo.....'
  ], fein: [[12, 22, 'b'], [10, 26, 'b'], [12, 30, 'b'], [14, 34, 'b'], [18, 6, 'b'], [22, 8, 'b']] },

  /* ── Dunkelelfen ── */
  /* Henkerhelm: hoher Spitzhelm, ganze Gesichtsmaske, Augenschlitz mit kaltem Glimmen */
  helmDeMaske: { sym: 1, y: 0, L: [
    '...............o',
    '..............oM',
    '.............oMM',
    '............oMMM',
    '...........oMMMM',
    '..........oMMMMM',
    '.........oMMMMMM',
    '...o....oMMMMMMM',
    '...oMo.oMMMMMMMM',
    '....oMoMMMMMMMMM',
    '.....oMMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMoooGGoM',
    '......oMMMMMMMMn',
    '......oMMMnMMMMn',
    '.......oMMMnMMno',
    '........onnnnnno',
    '.........ooooooo'
  ], fein: [[29, 4, 'w'], [25, 12, 'w'], [21, 20, 'w'], [30, 30, 'n'], [30, 32, 'n']] },
  /* Drachenhelm: zurückgeschwungene Hörner, Grat mit Zacken, Juwel auf der Stirn, gezackte Wangen */
  helmDeDrache: { sym: 1, sh: 1, y: 0, L: [
    '..o.............',
    '..oMo...........',
    '...oMo.......o.o',
    '...oMMo.....oMoM',
    '....oMMo..ooMMMM',
    '.....oMMooMMMMMM',
    '......oMMMMMMMMM',
    '.......oMMMMMMMM',
    '.......oMMnMMMMX',
    '.......oMMMnnnnn',
    '......oMMMo.....',
    '.....oMMMo......',
    '......oMMo......',
    '.....oMMo.......',
    '......oMo.......',
    '.......o........'
  ], fein: [[6, 4, 'w'], [9, 8, 'w'], [26, 14, 'w']] },

  /* ── Zwerge ── */
  /* Hörnerhelm: große, nach vorn gebogene Hörner, Goldband mit Nieten, Nasenschutz */
  helmZwHorn: { sym: 1, sh: 1, y: 1, L: [
    '.o..............',
    'oBo.............',
    'oBo.............',
    'obBo.......ooooo',
    '.obBo....ooMMMMM',
    '..obBooooMMMMMMM',
    '...oobBoMMMMMMMM',
    '.....ooMMMMMMMMM',
    '......oAAYAAAYAA',
    '......onnnnnnnoA',
    '......oMMo....oA',
    '......oMMo....oA',
    '......oMMo.....o',
    '.......oo.......'
  ], fein: [[2, 4, 'b'], [4, 10, 'b'], [26, 10, 'w'], [22, 14, 'w']] },
  /* Eisenmaske (Eisenbrecher): geschlossenes Gesicht, Goldbraue und Goldbart auf dem Visier, der echte Bart quillt darunter hervor */
  helmZwEisen: { sym: 1, y: 3, L: [
    '...........ooooo',
    '.........ooMMMMM',
    '........oMMMMMMM',
    '.......oMMMMMMMM',
    '.......oMMMMMMMM',
    '......oAAYAAAAYA',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMAAAAA',
    '......oMMMMMMMMM',
    '......oMMMooooMM',
    '......oMMMMMMMAM',
    '......oMMMAAAAAA',
    '......oMMAAMMMMM',
    '.......oMMMMMMMM',
    '........oooooooo'
  ], fein: [[26, 8, 'w'], [22, 12, 'w'], [16, 30, 'n'], [16, 34, 'n']] },
  /* Runenhelm: hoher runder Helm mit Goldgrat, leuchtende Rune über den Augen, breite Wangenplatten */
  helmZwRune: { sym: 1, sh: 1, y: 1, L: [
    '.............ooo',
    '...........ooAAA',
    '.........ooMMoAA',
    '........oMMMMoAA',
    '.......oMMMMMoAA',
    '.......oMMMMMMoA',
    '......oMMMMMMMMM',
    '......oMMMMMMMMG',
    '......oMMMMMMMGG',
    '......oAAAAAAAAA',
    '.....oMMMnnnnnnn',
    '.....oMMMo......',
    '.....oMMMo......',
    '.....oMMMo......',
    '......oMMo......',
    '.......oo.......'
  ], fein: [[22, 8, 'w'], [18, 12, 'w'], [29, 15, 'G'], [28, 17, 'G']] },
  /* Königshelm: Helm mit Zackenkrone und goldenen Schwingen */
  helmZwKrone: { sym: 1, sh: 1, y: 0, L: [
    '..o.......o..o.o',
    '.oYo.....oYooYoY',
    '.oYo.....oYYYYYY',
    '.oYYo...oYyXyYyY',
    '..oYYo.oyyyyyyyy',
    '...oYYoMMMMMMMMM',
    '....ooMMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oAAAAAAAAA',
    '......onnnnnnnoA',
    '......oMMo....oA',
    '......oMMo.....o',
    '.......oo.......'
  ], fein: [[4, 4, 'w'], [6, 8, 'w']] },

  /* ── Orks ── */
  /* Hauerhelm: Eisenkappe mit Zacken und Nieten, Hauer wachsen aus den Wangenplatten */
  helmOrHauer: { sym: 1, sh: 1, y: 1, L: [
    '..........o....o',
    '.........oMo..oM',
    '.........oMMooMM',
    '........oMMMMMMM',
    '.......oMMMnMMMM',
    '......oMMMMMMMMM',
    '......oMMnMMMMnM',
    '......oMMMMMMMMM',
    '......onnnnnnnnn',
    '...o..oMMo......',
    '..oBo.oMMo......',
    '..oBBooMMo......',
    '...oBBoMMo......',
    '....obBMMo......',
    '.....ooMMo......',
    '.......oo.......'
  ], fein: [[20, 12, 'w'], [4, 22, 'w'], [6, 26, 'w']] },
  /* Keilerhaube: Fell eines Keilers über dem Kopf, Rüssel auf der Stirn, Hauer an den Seiten */
  helmOrKeiler: { sym: 1, sh: 1, kap: 1, y: 0, L: [
    '........oo......',
    '.......oLLo.....',
    '.......oLLLooooo',
    '........oLLLLLLL',
    '.......oLLLLLLLL',
    '.......oLLoYLLLL',
    '......oLLLLLLLLL',
    '......oLLLLLLlll',
    '...o..oLLLLlLLoL',
    '..oBo.oLLLLllllL',
    '..oBBoolLLLkkkkk',
    '...oBBoLLo......',
    '....ooLLLo......',
    '......oLLo......',
    '......oLLo......',
    '......okLLo.....',
    '.......oooo.....'
  ], fein: [[18, 8, 'k'], [22, 10, 'k'], [16, 12, 'k'], [20, 26, 'k']] },

  /* ── Barbaren ── */
  /* Maskenhelm: vier Hörner, geschlossene Maske mit Augenhöhlen und Atemschlitzen */
  helmBaMaske: { sym: 1, y: 1, L: [
    '...o.........o..',
    '...oBo......oBo.',
    '....obBo..obBo..',
    '.....obBooBbooo.',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMnMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMMMMMMMM',
    '......oMMooooMMM',
    '......oMMMMMMMoM',
    '......oMMMMMMMoM',
    '......onMMMMMMMM',
    '.......onnnnnnnn',
    '........oooooooo'
  ], fein: [[8, 4, 'b'], [26, 6, 'b'], [24, 14, 'w'], [20, 22, 'w']] },
  /* Stierhelm: weit ausladende Hörner, Fellrand, Nasenschutz */
  helmBaStier: { sym: 1, sh: 1, y: 0, L: [
    'o...............',
    'oBo.............',
    'obBo............',
    '.obBo......ooooo',
    '.obBBo...ooMMMMM',
    '..obBBoooMMMMMMM',
    '...oobBBoMMMMMMM',
    '.....oooMMMMMMMM',
    '......oMMMMMMMMM',
    '......oLLLLLLLLL',
    '......olllllllnM',
    '......oMMo....oM',
    '......oMMo....oM',
    '.......oo.....oM',
    '...............o'
  ], fein: [[2, 4, 'w'], [6, 10, 'w'], [24, 12, 'w']] },

  /* ── Menschen ── */
  /* Federhelm (Burgonet): Helmbusch aus Federn, Schirm vorn, Wangenriemen */
  helmFeder: { sym: 1, sh: 1, y: 0, L: [
    '..........oo.ooo',
    '.........owwowww',
    '........owCwwCww',
    '........oCwCCwCC',
    '.........oCCCCCC',
    '.........ooMMMMM',
    '........oMMMMMMM',
    '.......oMMMMMMMM',
    '.......oMMMMMMMM',
    '...oooonnnnnnnnn',
    '..oMMMMMMMMMMMMM',
    '...oMMoooooooooo',
    '.....oMo........',
    '.....oMo........',
    '......oMo.......',
    '.......o........'
  ], fein: [[24, 14, 'w'], [20, 18, 'w'], [8, 20, 'w']] },

  /* ── Sonnenreich (Echsen) ── */
  /* Federkrone: Goldreif mit Juwel, Federn in Stoff- und Zierfarbe */
  helmSrFeder: { sym: 1, y: 0, L: [
    '.....o....o....o',
    '....oCo..oAo..oC',
    '....oCCo.oAo.oCC',
    '.....oCCooAooCCC',
    '......oYYYYYYYYY',
    '......oYyXyYyYyy',
    '.......ooooooooo'
  ], fein: [[10, 4, 'c'], [12, 6, 'c'], [30, 4, 'c']] },

  /* ── Moorbrut (Ratten) ── */
  /* Rostkappe: verbeulter Topfhelm mit Rostflecken, die Ohren schauen seitlich heraus */
  helmMbRost: { sym: 1, sh: 1, y: 4, L: [
    '...........ooooo',
    '..........oMMWMM',
    '.........oMWMMMM',
    '........oMMMMMWM',
    '........oMMMMMMM',
    '........onnnWnnn',
    '.........ooooooo'
  ] },
  /* Hochelfen-Krieger nach Florens' Vorlage (10.12., 22:32, Seegarde): hoher Silberkegel, goldener Gesichtsschutz mit
     Stirnjuwel, Nasenschiene und Wangenplatten */
  helmHeSee: { sym: 1, sh: 1, y: 0, L: [
    '..............oM',
    '..............oM',
    '.............oMM',
    '.............oMM',
    '............oMMM',
    '...........oMMMM',
    '..........oMMMMM',
    '.........oMMMMMM',
    '........oYYYYYYY',
    '.......oYYYYYYYX',
    '.......oYYYyo.oY',
    '.......oYYYo..oY',
    '.......oYYYo..oY',
    '.......oYYo....o',
    '.......oYYo.....',
    '.......oYYYo....',
    '.......oYYYo....',
    '........oYYo....',
    '.........oo.....'
  ], fein: [[29, 3, 'w'], [27, 8, 'w'], [24, 12, 'w'], [20, 18, 'w']] },
  /* Hochelfen: weißes Gewand über Schuppen, goldene Schulterplatten, blaue Mittelbahn und Schärpe (Rumpf) */
  bodySee: { sym: 1, y: 19, L: [
    '............ozzz',
    '..........oooMMM',
    '....ooooooMmMmMM',
    '..ooYYYYoMmMmMmM',
    '.oYYYYYYoMmMmMmM',
    'oYYyyyyyowwwwwCC',
    'owwwwwwwwwwwwwCC',
    'owwwwwwwwwwwwwCC',
    'owwwwwwwwwwwwwCC',
    'owwwwwwwwwwwwwCC',
    'oCCCCCCCCCCCCCCC',
    'owwwwwwwwwwwwwCC',
    'owwwwwwwwwwwwwCC'
  ] },
  /* ── nach Florens' Vorlagen (10.12., 22:30: Erzmagier der Hochelfen, Hexer der Dunkelelfen) ── */
  /* Hochelfen: goldener Magierhelm mit hohem Dorn, Juwel auf der Stirn, lange Wangenschienen */
  helmHeArkan: { sym: 1, sh: 1, y: 0, L: [
    '..............oY',
    '..............oY',
    '..............oY',
    '.............oYY',
    '.............oYY',
    '...........ooYYY',
    '.........ooYYYYY',
    '........oYYYYYYY',
    '.......oYYYYYYoX',
    '.......oYyyyyyoX',
    '......oYYo......',
    '......oYYo......',
    '......oYYo......',
    '......oYYYo.....',
    '.......oYYo.....',
    '.......oYYo.....',
    '........oYo.....',
    '.........o......'
  ], fein: [[29, 2, 'w'], [28, 8, 'w'], [22, 14, 'w'], [14, 22, 'w']] },
  /* Hochelfen: hohes Diadem mit Mittelspitze und Seitenzacken */
  helmHeDiadem: { leicht: 1, sym: 1, y: 2, L: [
    '..............oY',
    '..........o...oY',
    '.........oYo.oYY',
    '.........oYYoYYY',
    '........oYYYYYYX',
    '........oyyyyyyy',
    '.........ooooooo'
  ] },
  /* Dunkelelfen: Hexerhelm, schwarz (feste Farben Q/q) mit Goldkante, hoher Mitteldorn, weit ausschwingende Klingen, gezackte Wangen */
  helmDeHexer: { sym: 1, sh: 1, y: 0, L: [
    '..o...........oY',
    '..oQo.........oY',
    '...oQo.......oQY',
    '...oQQo......oQQ',
    '....oQQo....oQQQ',
    '.....oQYo..oQQQQ',
    '......oQYooQQQQQ',
    '.......oQQQQQQQQ',
    '.......oYYYYYYYX',
    '......oQQQqqqqqq',
    '.....oQQQo......',
    '....oQQQo.......',
    '.....oQQo.......',
    '....oQQo........',
    '.....oQo........',
    '......o.........'
  ], feiq: [[6, 4, 'Y'], [9, 8, 'Y'], [29, 2, 'Y']] }
});
/* Schulterstücke nach denselben Vorlagen (Platz x) */
Object.assign(CPX_ART, {
  /* Hochelfen: geschwungene goldene Schulterplatten mit Juwel */
  schulterGold: { sym: 1, y: 19, L: [
    '..oooo..........',
    '.oYYYYoo........',
    'oYYyYYYYo.......',
    'oYXYYyYYo.......',
    '.oyyyyyo........',
    '..ooooo.........'
  ] },
  /* Dunkelelfen: hoch aufragende, gezackte Schulterdornen mit Goldkante */
  kragenDe: { sym: 1, y: 13, L: [
    '.o..............',
    '.oQo............',
    '..oQo...........',
    '..oQQo..........',
    '...oQYo.........',
    '...oQQYo........',
    '..oQQQQYo.......',
    '.oQQqQQQYo......',
    'oQQQQQQQQo......',
    '.oYYYYYYo.......',
    '..oooooo........'
  ] },
  /* ── nach Florens' Vorlage (10.12., 22:34: Magierrobe) ── */
  /* offene Robe aus schwarzem Samt (V/v) mit Goldsaum, Untergewand in Volksfarbe, Ledergürtel mit Schnalle */
  bodyMagier: { sym: 1, y: 19, L: [
    '.........ooVYozz',
    '.......ooVVvYCCC',
    '.....ooVVVvYCCcC',
    '...ooVVVVvYCCCcC',
    '..oVVVVVvvYCCCcC',
    '.oVVVVVVvvYCCCCc',
    'oVVVVVVVvvYCCCCc',
    'oyYYYYvVvvYCCCCc',
    'oVvVvVVVVvYCCCCc',
    'oVVVvVVVVvYWWWWW',
    'oVVVvVVVVvYWWWYy',
    'oVVVvVVVVvYCCCCc',
    'oVVVvVVVVvYCCcCc'
  ] },
  /* passende Samtkapuze mit Goldpaspel am Gesichtsrand */
  hoodSamt: { sym: 1, kap: 1, y: 3, L: [
    '...........ooooo',
    '.........ooVVVVV',
    '........oVVVVVVV',
    '.......oVVVVVVVv',
    '.......oVVVvYYYY',
    '......oVVvYo....',
    '......oVVvY.....',
    '.....oVVVvY.....',
    '.....oVVvY......',
    '.....oVVvY......',
    '.....oVVvY......',
    '.....oVVvY......',
    '.....oVVvY......',
    '.....oVVVvY.....',
    '.....oVVVvY.....',
    '.....oVVVvY.....',
    '....oVVVVvY.....',
    '....oVVVVVv.....',
    '....oVVVVVV.....',
    '....oVVVVV......',
    '....oVVV........',
    '....oV..........'
  ] }
});
/* Helme je Volk (für den Baukasten und die Prüfung) */
const CPX_HELME = {
  he: ['helmHeSee', 'helmHeKamm', 'helmHeSchwan', 'helmHeLoewe', 'helmHeArkan', 'helmHeDiadem'],
  de: ['helmDeMaske', 'helmDeDrache', 'helmDeHexer'],
  zw: ['helmZwHorn', 'helmZwEisen', 'helmZwRune', 'helmZwKrone'],
  or: ['helmOrHauer', 'helmOrKeiler'],
  ba: ['helmBaMaske', 'helmBaStier'],
  '*': ['helmFeder'],
  sr: ['helmSrFeder'],
  mb: ['helmMbRost']
};
