/* Autobattler · Einheiten: Völker, Grundtypen, Kombinationen, Wesen, Armeelager, Bewegungsklassen, Truppenstärke */
const FAC = {
  ba: {
    n: 'Barbaren',
    d: 'Raubzüge, Bestien und Raserei. Wenig Rüstung, viel Wucht.',
    el: 'Element-Steine werden in der Alchemie kombiniert – bei allen Völkern gleich. Heraus kommen Elementarwesen, Charaktere oder Gegenstände; was genau, zeigt erst der Versuch.'
  },
  de: {
    n: 'Dunkelelfen',
    d: 'Speerwälle, Streitwagen und Magie. Schnell, präzise, zerbrechlich.',
    el: 'Element-Steine werden in der Alchemie kombiniert – bei allen Völkern gleich. Heraus kommen Elementarwesen, Charaktere oder Gegenstände; was genau, zeigt erst der Versuch.'
  },
  zw: {
    n: 'Zwerge',
    d: 'Pulver, Armbrust und Maschinen. Langsam, zäh, mit großer Reichweite.',
    el: 'Element-Steine werden in der Alchemie kombiniert – bei allen Völkern gleich. Heraus kommen Elementarwesen, Charaktere oder Gegenstände; was genau, zeigt erst der Versuch.'
  },
  or: {
    n: 'Orks',
    d: 'Ritterheer: schwere Reiterei, Burgknechte und Belagerungsgerät. Stark im Sturmangriff, schwerfällig im Manöver.',
    el: 'Element-Steine werden in der Alchemie kombiniert – bei allen Völkern gleich. Heraus kommen Elementarwesen, Charaktere oder Gegenstände; was genau, zeigt erst der Versuch.'
  },
  he: {
    n: 'Hochelfen',
    d: 'Pike und Pulver: dichte Pikenblöcke, Büchsenschützen und schnelle Reiter. Diszipliniert, stark auf Distanz.',
    el: 'Element-Steine werden in der Alchemie kombiniert – bei allen Völkern gleich. Heraus kommen Elementarwesen, Charaktere oder Gegenstände; was genau, zeigt erst der Versuch.'
  }
};
/* Volksstein (bis 0.12): Einheiten aus diesem Rohstoff bekamen einen Zuschlag. Seit 0.13 steckt er fest in ihren Werten
   (siehe Ende der Datei); der Rohstoff selbst gibt keinen Bonus mehr. FST bleibt nur für die KI-Vorlieben im Draft. */
const FST = { ba: 'c', de: 'a', zw: 'e', or: 'o', he: 'p' },
  FSTB = { hp: 0.1, atk: 1 };
const FK = Object.keys(FAC);
const U = {};
/* Grundeinheiten: [Volk, Kürzel, Name, Rezept, LP, Angriff, Rüstung, Initiative, Wert, Tempo, Klasse, Truppen, Glieder, Symbol, Tross-Vorteil, Fähigkeiten] */
const UBASE = [
  ['ba', 'bPL', 'Plünderer', 'el', 21, 2, 0, 5, 2, 5.5, 'foot', 60, 5, 'ic-LI', 'loot', { swarm: 1 }],
  ['ba', 'bAX', 'Axtkrieger', 'ee', 24, 4, 1, 4, 3, 4.5, 'foot', 45, 5, 'u-axe', 'drill', { br: 1 }],
  ['ba', 'bSH', 'Schildträger', 'eh', 34, 2, 2, 2, 3, 3.5, 'heavy', 48, 5, 'ic-SI', 'camp', { rhalf: 1 }],
  [
    'ba',
    'bSW',
    'Speerwerfer',
    'hn',
    9,
    2,
    0,
    5,
    2,
    4.5,
    'foot',
    45,
    4,
    'ic-BS',
    'hunt',
    { rng: 1.8, volley: 1 }
  ],
  ['ba', 'bRE', 'Steppenreiter', 'lo', 12, 3, 0, 6, 2, 9, 'cav', 30, 2, 'ic-LK', 'recon', { charge: 1 }],
  ['ba', 'bHU', 'Kriegshunde', 'cl', 17, 4, 0, 7, 3, 9, 'beast', 27, 3, 'ic-HU', 'scent', { hunt: 2 }],
  ['ba', 'bBA', 'Höhlenbären', 'cc', 32, 5, 1, 4, 4, 6.5, 'beast', 9, 2, 'u-bear', 'morale', { splash: 1 }],
  ['ba', 'bSC', 'Knochenschamane', 'cu', 10, 1, 0, 3, 3, 4, 'foot', 18, 3, 'ic-KL', 'morale', { heal: 4 }],
  [
    'ba',
    'bSS',
    'Onager',
    'nt',
    7,
    2,
    0,
    1,
    3,
    2.5,
    'siege',
    4,
    1,
    'u-sling',
    'siege',
    { line: 4, thru: 1 }
  ],
  [
    'ba',
    'bFT',
    'Brandstifter',
    'hp',
    10,
    2,
    0,
    3,
    3,
    4,
    'foot',
    18,
    3,
    'ic-f',
    'burn',
    { rng: 2, splash: 1, burnF: 1 }
  ],
  [
    'ba',
    'bGR',
    'Geisterrufer',
    'ac',
    18,
    1,
    0,
    3,
    4,
    4,
    'foot',
    8,
    2,
    'ic-MA',
    'weather',
    { rng: 3, stun: 1 }
  ],
  ['ba', 'bHG', 'Häuptlingsgarde', 'es', 24, 4, 3, 3, 4, 4.5, 'heavy', 12, 2, 'ic-PA', 'morale', { ward: 1 }],
  ['ba', 'bRB', 'Reiterbogner', 'no', 15, 2, 0, 6, 3, 9, 'cav', 21, 2, 'u-shoe', 'recon', { rng: 2 }],
  ['ba', 'bHR', 'Häuptlingsreiter', 'os', 33, 6, 2, 4, 4, 7, 'cav', 12, 2, 'ic-SK', 'morale', { charge: 1 }],
  [
    'ba',
    'bMW',
    'Menhirwächter',
    'kt',
    60,
    2,
    3,
    1,
    3,
    3,
    'heavy',
    30,
    4,
    'ic-cgolem',
    'camp',
    { rhalf: 1, th: 1 }
  ],
  [
    'ba',
    'bPB',
    'Pulverbrecher',
    'pt',
    21,
    5,
    0,
    3,
    3,
    4,
    'foot',
    18,
    3,
    'u-cannon',
    'siege',
    { splash: 1, crush: 1 }
  ],
  [
    'ba',
    'bFW',
    'Funkenwerfer',
    'kp',
    12,
    2,
    0,
    3,
    3,
    4,
    'foot',
    15,
    3,
    'ic-f',
    'burn',
    { rng: 2.5, splash: 1, burnF: 1 }
  ],
  [
    'ba',
    'bST',
    'Sturmrufer',
    'ak',
    24,
    1,
    0,
    3,
    4,
    4,
    'foot',
    6,
    2,
    'u-star',
    'weather',
    { rng: 3, splash: 1 }
  ],
  ['ba', 'bKX', 'Kräuterhexe', 'au', 14, 1, 0, 3, 3, 4, 'foot', 9, 3, 'ic-KL', 'grove', { heal: 3 }],
  [
    'ba',
    'bAP',
    'Ahnenpriester',
    'su',
    21,
    2,
    1,
    3,
    4,
    4,
    'foot',
    9,
    2,
    'u-mitre',
    'morale',
    { heal: 3, ward: 1 }
  ],
  [
    'de',
    'ePE',
    'Dornwerfer',
    'hl',
    14,
    2,
    0,
    6,
    2,
    5.5,
    'foot',
    45,
    4,
    'ic-BS',
    'hunt',
    { rng: 1.8, hunt: 1 }
  ],
  ['de', 'eMY', 'Klingenschar', 'el', 24, 3, 1, 5, 2, 5, 'foot', 54, 5, 'ic-LI', 'loot', { br: 1 }],
  [
    'de',
    'eHO',
    'Schildspeere',
    'eh',
    32,
    2,
    2,
    3,
    3,
    4,
    'heavy',
    48,
    5,
    'ic-SI',
    'drill',
    { rhalf: 1, pike: 2 }
  ],
  ['de', 'eSK', 'Schattenklingen', 'cl', 14, 4, 0, 7, 3, 6.5, 'foot', 18, 2, 'u-hood', 'scent', { hunt: 2 }],
  [
    'de',
    'eTO',
    'Nachtbogner',
    'hn',
    6,
    1,
    0,
    4,
    2,
    4,
    'foot',
    45,
    4,
    'ic-BS',
    'hunt',
    { rng: 2.5, volley: 1 }
  ],
  ['de', 'eHI', 'Schattenreiter', 'lo', 12, 3, 0, 6, 2, 9, 'cav', 30, 2, 'ic-LK', 'recon', { charge: 1 }],
  ['de', 'eHT', 'Fürstenreiter', 'eo', 19, 5, 2, 3, 4, 7, 'cav', 15, 2, 'ic-SK', 'morale', { push: 1 }],
  [
    'de',
    'eSW',
    'Streitwagen',
    'ho',
    20,
    4,
    1,
    5,
    4,
    8,
    'cav',
    9,
    1,
    'u-wheel',
    'morale',
    { charge: 1, splash: 1 }
  ],
  ['de', 'eOR', 'Schicksalsweberin', 'su', 10, 1, 0, 3, 3, 4, 'foot', 18, 3, 'ic-KL', 'weather', { heal: 4 }],
  ['de', 'eAK', 'Arkanisten', 'ak', 20, 1, 0, 3, 4, 4, 'foot', 8, 2, 'ic-MA', 'camp', { rng: 3, splash: 1 }],
  [
    'de',
    'eSP',
    'Skorpion',
    'ht',
    7,
    2,
    0,
    1,
    3,
    2.5,
    'siege',
    4,
    1,
    'u-crossbow',
    'siege',
    { line: 4, thru: 1 }
  ],
  [
    'de',
    'eSI',
    'Sirenen',
    'an',
    10,
    1,
    0,
    4,
    3,
    4.5,
    'foot',
    15,
    3,
    'u-star',
    'grove',
    { rng: 2.5, stun: 1 }
  ],
  [
    'de',
    'eFS',
    'Feuersiphon',
    'np',
    12,
    4,
    0,
    3,
    3,
    4,
    'foot',
    9,
    2,
    'ic-f',
    'burn',
    { rng: 1.5, splash: 1, burnF: 1 }
  ],
  [
    'de',
    'eON',
    'Schleuderturm',
    'pt',
    12,
    4,
    0,
    1,
    4,
    2,
    'siege',
    4,
    1,
    'u-tower',
    'siege',
    { rng: 5, splash: 1 }
  ],
  ['de', 'eSF', 'Sklavenschar', 'kp', 24, 2, 0, 3, 4, 4, 'foot', 6, 2, 'u-star', 'camp', { rng: 3, pierce: 1 }],
  [
    'de',
    'eTW',
    'Tempelwächter',
    'tu',
    54,
    2,
    3,
    2,
    3,
    3.5,
    'heavy',
    30,
    4,
    'ic-SI',
    'drill',
    { rhalf: 1, th: 1 }
  ],
  [
    'de',
    'eKN',
    'Knochenseher',
    'ck',
    18,
    1,
    0,
    4,
    3,
    4,
    'foot',
    9,
    3,
    'u-hood',
    'scent',
    { rng: 2.5, hunt: 2 }
  ],
  [
    'de',
    'eSN',
    'Schattenpriesterin',
    'cs',
    21,
    4,
    1,
    5,
    4,
    5,
    'foot',
    9,
    2,
    'u-hood',
    'morale',
    { ls: 1, heal: 2 }
  ],
  [
    'de',
    'eGM',
    'Giftmischerin',
    'au',
    14,
    2,
    0,
    4,
    3,
    4.5,
    'foot',
    12,
    3,
    'ic-KL',
    'grove',
    { rng: 2, hunt: 2 }
  ],
  ['de', 'eAG', 'Thronwache', 'es', 36, 5, 3, 4, 4, 4.5, 'heavy', 12, 2, 'ic-PA', 'camp', { shield: 1 }],
  ['zw', 'zDA', 'Axtbrüder', 'el', 22, 3, 0, 4, 2, 4.5, 'foot', 54, 5, 'ic-LI', 'drill', { swarm: 1 }],
  ['zw', 'zHB', 'Hellebardiere', 'eh', 28, 3, 1, 3, 3, 3.5, 'heavy', 45, 5, 'u-lance', 'camp', { pike: 3 }],
  [
    'zw',
    'zRA',
    'Repetierarmbrust',
    'hn',
    6,
    1,
    0,
    4,
    2,
    4,
    'foot',
    45,
    4,
    'u-crossbow',
    'hunt',
    { rng: 2.2, volley: 1 }
  ],
  [
    'zw',
    'zFL',
    'Sprengmeister',
    'hp',
    12,
    4,
    0,
    3,
    3,
    4,
    'foot',
    24,
    3,
    'u-cannon',
    'burn',
    { rng: 1.2, pierce: 1 }
  ],
  [
    'zw',
    'zRW',
    'Raketenwerfer',
    'np',
    6,
    2,
    0,
    2,
    3,
    3,
    'siege',
    6,
    1,
    'u-star',
    'siege',
    { rng: 4, splash: 1 }
  ],
  [
    'zw',
    'zKA',
    'Bronzekanone',
    'ep',
    7,
    3,
    0,
    1,
    4,
    2.5,
    'siege',
    4,
    1,
    'u-cannon',
    'siege',
    { line: 5, thru: 1, crush: 1 }
  ],
  [
    'zw',
    'zTB',
    'Trebuchet',
    'ht',
    8,
    3,
    0,
    1,
    3,
    2,
    'siege',
    4,
    1,
    'u-tower',
    'fort1',
    { rng: 5, splash: 1 }
  ],
  ['zw', 'zPR', 'Panzerreiter', 'eo', 19, 5, 2, 3, 4, 6.5, 'cav', 15, 2, 'ic-SK', 'morale', { push: 1 }],
  ['zw', 'zLR', 'Leichte Reiter', 'lo', 12, 3, 0, 6, 2, 9, 'cav', 30, 2, 'ic-LK', 'recon', { charge: 1 }],
  ['zw', 'zMO', 'Runenpriester', 'tu', 14, 2, 1, 4, 3, 4.5, 'foot', 18, 3, 'u-fist', 'morale', { heal: 3 }],
  ['zw', 'zTK', 'Steinkrieger', 'tt', 40, 2, 3, 1, 3, 3, 'heavy', 36, 4, 'ic-cgolem', 'drill', { rhalf: 1 }],
  ['zw', 'zGD', 'Bergkönigsgarde', 'es', 24, 4, 3, 3, 4, 4, 'heavy', 12, 2, 'ic-PA', 'camp', { shield: 1 }],
  ['zw', 'zGM', 'Geomant', 'ak', 24, 1, 0, 3, 4, 4, 'foot', 6, 2, 'u-world', 'grove', { rng: 3, splash: 1 }],
  [
    'zw',
    'zJS',
    'Jadeschützen',
    'ks',
    9,
    2,
    0,
    4,
    3,
    4,
    'foot',
    21,
    3,
    'u-crossbow',
    'hunt',
    { rng: 2.5, pierce: 1 }
  ],
  [
    'zw',
    'zKB',
    'Knochenballiste',
    'ck',
    12,
    4,
    0,
    1,
    4,
    2.5,
    'siege',
    4,
    1,
    'u-crossbow',
    'siege',
    { line: 5, thru: 1 }
  ],
  ['zw', 'zAL', 'Alchemisten', 'au', 15, 1, 0, 3, 3, 4, 'foot', 9, 3, 'ic-KL', 'morale', { heal: 3 }],
  [
    'zw',
    'zGB',
    'Geisterbeschwörer',
    'ac',
    24,
    2,
    0,
    3,
    4,
    4,
    'foot',
    6,
    2,
    'u-hood',
    'weather',
    { rng: 3, stun: 1 }
  ],
  [
    'zw',
    'zTI',
    'Tigerbändiger',
    'cl',
    36,
    6,
    1,
    5,
    4,
    7,
    'beast',
    9,
    2,
    'u-bear',
    'scent',
    { hunt: 2, charge: 1 }
  ],
  ['zw', 'zSN', 'Sanitätsreiter', 'ou', 21, 2, 1, 5, 3, 8, 'cav', 12, 2, 'ic-LK', 'morale', { heal: 2 }],
  [
    'zw',
    'zKR',
    'Königsarmbrust',
    'ns',
    12,
    2,
    1,
    4,
    3,
    4,
    'foot',
    21,
    3,
    'u-crossbow',
    'hunt',
    { rng: 2.5, volley: 1, pierce: 1 }
  ]
];
UBASE.push(
  ['or', 'oHA', 'Hauer', 'el', 30, 4, 0, 4, 2, 4.5, 'foot', 54, 5, 'ic-LI', 'drill', { br: 1 }],
  ['or', 'oPK', 'Panzerknechte', 'eh', 42, 3, 2, 2, 3, 3.5, 'heavy', 45, 5, 'ic-SI', 'camp', { rhalf: 1 }],
  [
    'or',
    'oBW',
    'Bolzenwerfer',
    'hn',
    13,
    1,
    1,
    4,
    2,
    4,
    'foot',
    45,
    4,
    'u-crossbow',
    'hunt',
    { rng: 2.2, volley: 1 }
  ],
  ['or', 'oKR', 'Keilerreiter', 'lo', 21, 5, 0, 6, 2, 8.5, 'cav', 30, 2, 'ic-LK', 'recon', { charge: 1 }],
  [
    'or',
    'oHR',
    'Hauerritter',
    'eo',
    34,
    6,
    3,
    3,
    4,
    6.5,
    'cav',
    15,
    2,
    'ic-SK',
    'morale',
    { charge: 1, push: 1 }
  ],
  [
    'or',
    'oOR',
    'Ordensritter',
    'os',
    32,
    5,
    3,
    4,
    4,
    6.5,
    'cav',
    12,
    2,
    'u-banner2',
    'morale',
    { charge: 1, aura: 1 }
  ],
  ['or', 'oBG', 'Burggarde', 'es', 32, 5, 3, 3, 4, 4, 'heavy', 12, 2, 'ic-PA', 'camp', { shield: 1 }],
  [
    'or',
    'oDB',
    'Donnerbüchse',
    'ep',
    9,
    3,
    0,
    1,
    4,
    2.5,
    'siege',
    4,
    1,
    'u-cannon',
    'siege',
    { line: 5, thru: 1, crush: 1 }
  ],
  [
    'or',
    'oWB',
    'Wurfbock',
    'ht',
    13,
    3,
    0,
    1,
    3,
    2,
    'siege',
    4,
    1,
    'u-tower',
    'fort1',
    { rng: 5, splash: 1 }
  ],
  [
    'or',
    'oSB',
    'Spießbauern',
    'hl',
    32,
    2,
    0,
    3,
    2,
    4,
    'foot',
    60,
    5,
    'u-lance',
    'drill',
    { pike: 2, swarm: 1 }
  ],
  ['or', 'oKN', 'Knappen', 'no', 20, 2, 0, 6, 3, 9, 'cav', 21, 2, 'u-shoe', 'recon', { rng: 1.8 }],
  ['or', 'oKP', 'Feldkaplan', 'su', 18, 1, 1, 3, 3, 4, 'foot', 18, 3, 'u-mitre', 'morale', { heal: 4 }],
  ['or', 'oGE', 'Geißler', 'cu', 28, 4, 0, 5, 3, 5, 'foot', 27, 3, 'u-fist', 'scent', { hunt: 1 }],
  [
    'or',
    'oLB',
    'Langbogner',
    'hh',
    12,
    2,
    0,
    4,
    3,
    4,
    'foot',
    36,
    4,
    'ic-BS',
    'hunt',
    { rng: 2.8, volley: 1 }
  ],
  [
    'or',
    'oFT',
    'Feuertopfwerfer',
    'pt',
    18,
    2,
    0,
    3,
    3,
    4,
    'foot',
    18,
    3,
    'ic-f',
    'burn',
    { rng: 2, splash: 1, burnF: 1 }
  ],
  ['or', 'oHX', 'Hexer', 'ak', 40, 1, 0, 3, 4, 4, 'foot', 6, 2, 'u-star', 'weather', { rng: 3, splash: 1 }],
  [
    'or',
    'oTB',
    'Totenbeschwörer',
    'ac',
    22,
    2,
    0,
    3,
    4,
    4,
    'foot',
    6,
    2,
    'u-hood',
    'weather',
    { rng: 3, stun: 1 }
  ],
  [
    'or',
    'oGA',
    'Torwächter',
    'kt',
    42,
    2,
    3,
    1,
    3,
    3,
    'heavy',
    30,
    4,
    'ic-cgolem',
    'camp',
    { rhalf: 1, th: 1 }
  ],
  ['or', 'oBH', 'Bluthunde', 'cl', 27, 5, 0, 7, 3, 9, 'beast', 27, 3, 'ic-HU', 'scent', { hunt: 2 }],
  ['or', 'oTK', 'Turnierritter', 'oo', 40, 8, 3, 4, 4, 7, 'cav', 10, 2, 'ic-HE', 'morale', { charge: 1 }],
  ['he', 'hRO', 'Schildfechter', 'el', 26, 4, 1, 6, 2, 5, 'foot', 45, 4, 'ic-LI', 'loot', { br: 1 }],
  [
    'he',
    'hPI',
    'Langpikeniere',
    'eh',
    38,
    2,
    2,
    3,
    3,
    3.5,
    'heavy',
    54,
    6,
    'u-lance',
    'drill',
    { pike: 3, rhalf: 1 }
  ],
  [
    'he',
    'hBG',
    'Silberbogner',
    'hn',
    11,
    1,
    0,
    5,
    2,
    4.5,
    'foot',
    45,
    4,
    'ic-BS',
    'hunt',
    { rng: 2.6, volley: 1 }
  ],
  [
    'he',
    'hAK',
    'Hakenbüchsen',
    'hp',
    14,
    3,
    0,
    3,
    3,
    4,
    'foot',
    36,
    4,
    'u-cannon',
    'burn',
    { rng: 2, pierce: 1 }
  ],
  [
    'he',
    'hMU',
    'Donnermusketen',
    'ep',
    14,
    4,
    0,
    2,
    3,
    3.5,
    'foot',
    24,
    3,
    'u-cannon',
    'hunt',
    { rng: 2.4, pierce: 1 }
  ],
  ['he', 'hJI', 'Windreiter', 'lo', 19, 4, 0, 7, 2, 9.5, 'cav', 30, 2, 'ic-LK', 'recon', { rng: 1.6 }],
  ['he', 'hLA', 'Lanzenreiter', 'eo', 30, 7, 2, 4, 4, 7, 'cav', 15, 2, 'ic-SK', 'morale', { charge: 1 }],
  [
    'he',
    'hPR',
    'Pistolenreiter',
    'op',
    20,
    3,
    1,
    6,
    3,
    8.5,
    'cav',
    21,
    2,
    'u-shoe',
    'recon',
    { rng: 1.2, pierce: 1 }
  ],
  ['he', 'hKG', 'Königsgarde', 'es', 32, 5, 3, 4, 4, 4.5, 'heavy', 12, 2, 'ic-PA', 'camp', { shield: 1 }],
  [
    'he',
    'hFA',
    'Falkonett',
    'pt',
    9,
    3,
    0,
    1,
    4,
    2.5,
    'siege',
    4,
    1,
    'u-cannon',
    'siege',
    { line: 5, thru: 1, crush: 1 }
  ],
  [
    'he',
    'hGR',
    'Grenadiere',
    'np',
    16,
    3,
    0,
    3,
    3,
    4,
    'foot',
    18,
    3,
    'ic-f',
    'burn',
    { rng: 1.8, splash: 1, burnF: 1 }
  ],
  ['he', 'hIN', 'Lichtpriester', 'su', 17, 1, 0, 3, 3, 4, 'foot', 18, 3, 'u-mitre', 'morale', { heal: 4 }],
  [
    'he',
    'hMA',
    'Sternmagier',
    'ak',
    42,
    1,
    0,
    3,
    4,
    4,
    'foot',
    6,
    2,
    'u-star',
    'weather',
    { rng: 3, splash: 1 }
  ],
  [
    'he',
    'hKS',
    'Kristallschützen',
    'kp',
    12,
    2,
    0,
    4,
    3,
    4,
    'foot',
    15,
    3,
    'u-crossbow',
    'hunt',
    { rng: 3, pierce: 1 }
  ],
  [
    'he',
    'hMB',
    'Mauerbrecher',
    'ht',
    13,
    3,
    0,
    1,
    3,
    2,
    'siege',
    4,
    1,
    'u-tower',
    'fort1',
    { rng: 5, splash: 1 }
  ],
  ['he', 'hSG', 'Schanzgräber', 'tt', 38, 2, 2, 2, 3, 3, 'heavy', 36, 4, 'ic-SI', 'drill', { rhalf: 1 }],
  [
    'he',
    'hPL',
    'Elfenplänkler',
    'hl',
    13,
    2,
    0,
    6,
    2,
    5.5,
    'foot',
    36,
    3,
    'ic-BS',
    'hunt',
    { rng: 2, hunt: 1 }
  ],
  ['he', 'hJA', 'Falkner', 'cl', 16, 4, 0, 8, 3, 10, 'beast', 18, 3, 'ic-HU', 'scent', { hunt: 2 }],
  ['he', 'hSI', 'Silberklingen', 'ks', 26, 6, 1, 8, 4, 5.5, 'foot', 12, 2, 'u-hood', 'scent', { hunt: 2 }],
  ['he', 'hFK', 'Fahnenkompanie', 'ns', 22, 2, 1, 3, 3, 4, 'foot', 18, 3, 'u-banner2', 'morale', { aura: 1 }]
);
const RECF = Object.fromEntries(FK.map(f => [f, {}]));
for (const [f, c, n, r, hp, atk, arm, ini, val, spd, cls, tr, rk, sym, meta, x] of UBASE) {
  U[c] = {
    n,
    fac: f,
    tier: 1,
    hp,
    atk,
    arm,
    ini,
    val,
    spd,
    cls,
    tr,
    rk,
    sym,
    meta: meta ? [meta] : [],
    ...x
  };
  if (r) RECF[f][rkey(r[0], r[1])] = c;
  U[c].fs = !!r && r.includes(FST[f]);
  if (/^ic-(LK|HU|GE|HE)$/.test(sym) || (x.rng && !x.splash)) U[c].vis = /LK/.test(sym) ? 4 : 3;
}
U.bGR.vis = U.eAK.vis = U.zRW.vis = U.zTB.vis = 3;
/* Kombinationen: [Eltern A, Eltern B, Kürzel, Name, eigene Fähigkeit, Symbol] */
const HYB = [
  ['bPL', 'bAX', 'bWU', 'Wüteriche', { ls: 1 }, 'axe'],
  ['bSH', 'bAX', 'bSM', 'Schildmauer', { ward: 1 }, 'wall'],
  ['bPL', 'bSW', 'bPH', 'Plänklerhorde', {}, 'sling'],
  ['bRE', 'bHU', 'bHZ', 'Hetzreiter', { br: 1 }, 'wolf'],
  ['bRE', 'bBA', 'bBE', 'Bärenreiter', { splash: 1 }, 'bear'],
  ['bRE', 'bFT', 'bFR', 'Feuerreiter', { burnF: 1 }, 'lance'],
  ['bSC', 'bGR', 'bAR', 'Ahnenrufer', { rg: 2 }, 'leafstaff'],
  ['bHG', 'bSH', 'bKH', 'Eidgeschworene', { aura: 1, ward: 1 }, 'laurel'],

  ['eHO', 'ePE', 'ePH', 'Schattenschar', { ward: 1 }, 'wall'],
  ['eSW', 'eHT', 'eSC', 'Sichelwagen', { th: 1 }, 'wheel'],
  ['eHI', 'eTO', 'eKS', 'Kentaurenschützen', {}, 'shoe'],
  ['eSK', 'eMY', 'eKT', 'Klingentänzer', { br: 1 }, 'fist'],
  ['eHI', 'eAK', 'ePG', 'Pegasusreiter', { fly: 1 }, 'griffin'],
  ['eOR', 'eAK', 'eHK', 'Mondpriesterin', { rg: 2 }, 'star'],
  ['eSP', 'eAK', 'eSS', 'Sturmskorpion', { splash: 1 }, 'crossbow'],
  ['eHT', 'eHO', 'eAR', 'Nachtjägerinnen', { ward: 1, br: 1 }, 'laurel'],

  ['zHB', 'zRA', 'zPS', 'Pavesenschützen', { ward: 1 }, 'crossbow'],
  ['zKA', 'zFL', 'zDW', 'Dampfwagen', { burnF: 1 }, 'cannon'],
  ['zRW', 'zKA', 'zFB', 'Orgelgeschütz', { splash: 1 }, 'cannon'],
  ['zLR', 'zFL', 'zDR', 'Donnerreiter', { charge: 1 }, 'lance'],
  ['zMO', 'zDA', 'zTM', 'Hammermönche', { br: 1 }, 'fist'],
  ['zTK', 'zHB', 'zES', 'Eisenschildwall', { ward: 1 }, 'wall'],
  ['zPR', 'zLR', 'zER', 'Eisenreiter', { br: 1 }, 'lance'],
  ['zGD', 'zTK', 'zDG', 'Königliche Leibwache', { aura: 1, ward: 1 }, 'laurel'],

  ['oHA', 'oPK', 'oWK', 'Waffenknechte', { ward: 1 }, 'wall'],
  ['oKR', 'oHR', 'oLS', 'Lanzenschar', { charge: 1 }, 'lance'],
  ['oHR', 'oOR', 'oPA', 'Paladine', { aura: 1 }, 'laurel'],
  ['oSB', 'oBW', 'oHH', 'Heerhaufen', { ward: 1 }, 'crossbow'],
  ['oKP', 'oGE', 'oPZ', 'Pilgerzug', { ls: 1 }, 'fist'],
  ['oWB', 'oDB', 'oBP', 'Belagerungspark', { splash: 1 }, 'cannon'],
  ['oBG', 'oPK', 'oEW', 'Eisenwall', { ward: 1 }, 'wall'],
  ['oBH', 'oKR', 'oHJ', 'Hetzjagd', { br: 1, hunt: 2 }, 'wolf'],
  ['hPI', 'hAK', 'hKA', 'Stachelkarree', { ward: 1 }, 'wall'],
  ['hRO', 'hPI', 'hKH', 'Büchsenmeister', { br: 1 }, 'lance'],
  ['hAK', 'hMU', 'hFR', 'Feuerreihe', { volley: 1 }, 'cannon'],
  ['hLA', 'hPR', 'hKU', 'Kürassiere', { charge: 1 }, 'lance'],
  ['hJI', 'hPL', 'hSF', 'Streifschar', {}, 'shoe'],
  ['hFA', 'hGR', 'hFB', 'Arkebusiere', { splash: 1 }, 'cannon'],
  ['hIN', 'hMA', 'hHM', 'Hochmagier', { rg: 2 }, 'star'],
  ['hKG', 'hSI', 'hLF', 'Leibfechter', { aura: 1, ward: 1 }, 'laurel']
];
const HYB3 = [
  ['bWU', 'bPH', 'bGH', 'Große Horde', { aura: 1 }, 'axe'],
  ['bHZ', 'bBE', 'bBK', 'Bestienkönig', { spawn: 'bHU' }, 'bear'],
  ['bAR', 'bWU', 'bAG', 'Ahnengeist', { ls: 1, rng: 4 }, 'star'],
  ['bFR', 'bHZ', 'bBS', 'Brandschatzer', { splash: 1 }, 'lance'],
  ['bSM', 'bKH', 'bKW', 'Klanwall', { ward: 3 }, 'wall'],

  ['ePH', 'eAR', 'eUP', 'Mondreiterinnen', { ward: 2 }, 'wall'],
  ['ePH', 'eHK', 'eGG', 'Gorgonengarde', { stun: 1 }, 'hood'],
  ['eHK', 'eSS', 'eTR', 'Schattenrufer', { rng: 5 }, 'world'],
  ['eKT', 'eHK', 'eSV', 'Schattenkonvent', { ls: 1 }, 'hood'],
  ['eSC', 'eKS', 'eSG', 'Sturmwagen', { br: 1 }, 'wheel'],
  ['ePG', 'eKT', 'eHA', 'Harpyienschwarm', { hunt: 2 }, 'griffin'],

  ['zES', 'zDG', 'zJG', 'Granitgarde', { ward: 2 }, 'tower'],
  ['zFB', 'zDW', 'zHD', 'Bergdonner', { line: 6 }, 'cannon'],
  ['zPS', 'zDW', 'zKK', 'Königliche Kanonade', { rng: 4 }, 'cannon'],
  ['zES', 'zTM', 'zWF', 'Wandelnde Festung', { fortB: 1, th: 2 }, 'gear'],
  ['zDR', 'zER', 'zSR', 'Sturmreiter', { br: 1 }, 'lance'],

  ['oLS', 'oPA', 'oRO', 'Großer Ritterorden', { charge: 1, aura: 1 }, 'laurel'],
  ['oWK', 'oEW', 'oFW', 'Festungswall', { ward: 3 }, 'wall'],
  ['oHH', 'oWK', 'oHB', 'Großer Heerbann', { aura: 1 }, 'axe'],
  ['oPZ', 'oPA', 'oGS', 'Glaubenssturm', { ls: 1 }, 'fist'],
  ['oBP', 'oHH', 'oFZ', 'Feuerwalze', { rng: 4 }, 'cannon'],
  ['hKA', 'hFR', 'hGK', 'Großes Karree', { ward: 2 }, 'wall'],
  ['hKU', 'hSF', 'hSS', 'Sturmschwadron', { br: 1 }, 'lance'],
  ['hFB', 'hFR', 'hKD', 'Königsdonner', { rng: 4 }, 'cannon'],
  ['hHM', 'hLF', 'hSW', 'Silberwacht', { stun: 1 }, 'star'],
  ['hKA', 'hLF', 'hKR', 'Kronregiment', { ward: 2, aura: 1 }, 'laurel']
];
const COMBO = {},
  ckey = (a, b) => [a, b].sort().join('+');
function derive(list, tier) {
  for (const [a, b, c, n, x, ic] of list) {
    const A = U[a],
      B = U[b],
      u = {
        n,
        fac: A.fac,
        tier,
        par: [a, b],
        icon: ic,
        hp: Math.round((A.hp + B.hp) * 0.9),
        atk: Math.max(A.atk, B.atk) + 1,
        arm: Math.max(A.arm, B.arm),
        ini: Math.max(A.ini, B.ini),
        val: A.val + B.val,
        fs: !!(A.fs || B.fs)
      };
    u.meta = [...new Set([...(A.meta || []), ...(B.meta || [])])];
    for (const k of ['vis', 'rng', 'line', 'thru', 'heal', 'hr', 'fly', 'pike'])
      if (A[k] || B[k]) u[k] = Math.max(A[k] || 0, B[k] || 0);
    for (const k in x) u[k] = typeof x[k] === 'number' ? Math.max(u[k] || 0, x[k]) : x[k];
    U[c] = u;
    COMBO[ckey(a, b)] = c;
  }
}
const tune = () => {
  for (const k in HPT) if (U[k]) U[k].hp = HPT[k];
  for (const k in ATT) if (U[k]) U[k].atk = ATT[k];
  /* Handabstimmung je Einheit nach Balance-Messung (keine pauschalen Volks-Faktoren) */
  const ADJ = {
    oTK: { atk: 7 } /* Turnierritter: jetzt ein Regiment (10 Reiter) statt eines Einzelkämpfers; schwere Lanzen */,
    eSW: { atk: 6 } /* Streitwagen: Dunkelelfen-Reiterei war schwach */,
    eHT: { atk: 8 } /* Fürstenreiter */,
    zTI: { hunt: 1 } /* Tigerbändiger: stärkste Jäger, meistgenutzte Zwergen-Einheit */,
    /* große Wesen der Dunkelelfen: pro Wert schwächer als Regimenter anderer Völker */
    WYR: { atk: 9 },
    MGE: { atk: 5 } /* Moorgeist: meistgenutztes Wesen, schwach */,
    DVO: { atk: 8 },
    BGI: { atk: 8 },
    SDR: { atk: 7 },
    PHX: { atk: 8 },
    bSH: { arm: (U.bSH ? U.bSH.arm : 0) + 1 } /* Schildträger: Schilde schützen */,
    /* Stärken der Völker: Barbaren = Wucht und Bestien */
    bBA: { atk: 6 } /* Höhlenbären */,
    bAX: { atk: 7 } /* Axtkrieger (Formationen 0.11: Barbaren fielen auf 47 %) */,
    /* Messung Nov 2026 (420 Feldzüge je Volk): Barbaren 45 %, Dunkelelfen 48 %, Hochelfen 54 % */
    bHR: { atk: 7 } /* Häuptlingsreiter: meistgenutzte Barbaren-Reiterei, richtete wenig an */,
    bPL: { arm: 1 } /* Plünderer: zerfielen am schnellsten (höchster erlittener Schaden je Wert) */,
    bMW: { arm: 4 } /* Menhirwächter: Halter, der zu schnell fiel */,
    eMY: { atk: 5 } /* Klingenschar: meistgenutzte Dunkelelfen-Einheit, schwacher Schaden */,
    eTW: { atk: 3 } /* Tempelwächter: Halter mit kaum Schaden */,
    hFA: { atk: 2 } /* Falkonett: Artillerie, die kaum Schaden nimmt und viel anrichtet */
  };
  for (const k in ADJ) if (U[k]) Object.assign(U[k], ADJ[k]);
  for (const k in HLT) if (U[k]) U[k].heal = HLT[k];
};
tune();
derive(HYB, 2);
tune();
derive(HYB3, 3);
tune();
['bPH', 'eKS', 'zPS'].forEach(t => (U[t].vis = Math.max(U[t].vis || 0, 3)));
['zWF'].forEach(t => (U[t].meta = [...new Set([...U[t].meta, 'fort1'])]));
['zDW', 'zHD'].forEach(t => (U[t].crush = 1));
/* Waffen der Einzelmodelle (nur Darstellung): Grundeinheiten fest, Kombinationen erben vom passenden Elternteil.
   Arten: sword axe hammer spear sspear pike lance jav bow xbow gun sling staff torch banner shield; '' = keine (Tiere, Gerät, Wesen) */
const WPN = {
  bPL: 'axe',
  bAX: 'axe',
  bSH: 'shield',
  bSW: 'jav',
  bRE: 'spear',
  bSC: 'staff',
  bFT: 'torch',
  bGR: 'staff',
  bHG: 'axe',
  bRB: 'bow',
  bHR: 'axe',
  bMW: 'hammer',
  bPB: 'gun',
  bFW: 'torch',
  bST: 'staff',
  bKX: 'staff',
  bAP: 'staff',
  ePE: 'jav',
  eMY: 'sword',
  eHO: 'sspear',
  eSK: 'sword',
  eTO: 'bow',
  eHI: 'spear',
  eHT: 'lance',
  eSW: 'spear',
  eOR: 'staff',
  eAK: 'staff',
  eFS: 'gun',
  eSF: 'staff',
  eTW: 'sspear',
  eKN: 'staff',
  eSN: 'staff',
  eGM: 'torch',
  eAG: 'spear',
  zDA: 'sword',
  zHB: 'pike',
  zRA: 'xbow',
  zFL: 'gun',
  zPR: 'lance',
  zLR: 'spear',
  zMO: 'staff',
  zTK: 'spear',
  zGD: 'pike',
  zGM: 'staff',
  zJS: 'xbow',
  zAL: 'torch',
  zGB: 'staff',
  zSN: 'staff',
  zKR: 'xbow',
  oHA: 'sword',
  oPK: 'shield',
  oBW: 'xbow',
  oKR: 'spear',
  oHR: 'lance',
  oOR: 'lance',
  oBG: 'pike',
  oSB: 'pike',
  oKN: 'jav',
  oKP: 'staff',
  oGE: 'hammer',
  oLB: 'bow',
  oFT: 'torch',
  oHX: 'staff',
  oTB: 'staff',
  oTK: 'lance',
  hRO: 'shield',
  hPI: 'pike',
  hBG: 'bow',
  hAK: 'gun',
  hMU: 'gun',
  hJI: 'bow',
  hLA: 'lance',
  hPR: 'gun',
  hKG: 'sword',
  hGR: 'torch',
  hIN: 'staff',
  hMA: 'staff',
  hKS: 'xbow',
  hSG: 'hammer',
  hPL: 'bow',
  hSI: 'sword',
  hFK: 'banner',
  /* Kombinationen, bei denen das Erbe nicht passt */
  bSM: 'shield',
  bKW: 'shield',
  bKH: 'axe',
  eKT: 'sword',
  ePH: 'sspear',
  eUP: 'sspear',
  zES: 'sspear',
  zJG: 'sspear',
  oWK: 'shield',
  oEW: 'shield',
  oFW: 'shield',
  hKH: 'pike',
  zTM: 'staff',
  oPZ: 'hammer',
  oGS: 'hammer',
  zWF: '',
  oLS: 'lance',
  oRO: 'lance',
  eAR: 'sspear',
  ePG: 'jav',
  eHA: '',
  bGH: 'axe'
};
const WRNG = { bow: 1, xbow: 1, gun: 1, jav: 1, sling: 1, staff: 1, torch: 1 };
function wpnOf(t) {
  const u = U[t];
  if (!u) return '';
  if (u.wp !== undefined) return u.wp;
  let w = '';
  if (t in WPN) w = WPN[t];
  else if (u.par && !u.cre) {
    const ws = u.par.map(wpnOf).filter(Boolean);
    w = (u.rng ? ws.find(x => WRNG[x]) : ws.find(x => !WRNG[x])) || ws[0] || '';
  }
  return (u.wp = w);
}
/* Körperform der Einzelmodelle (nur Darstellung): aus Klasse und Symbol, Tiere mit Waffe sind beritten */
function bodyOf(t) {
  const u = U[t];
  if (!u) return 'inf';
  if (u.bd) return u.bd;
  const c = String(u.cls || 'foot').replace(/W$/, ''),
    s = String(u.sym || u.icon || '');
  let b = 'inf';
  if (c === 'siege') b = /cannon/.test(s) ? 'cannon' : /crossbow/.test(s) ? 'balli' : 'cata';
  else if (c === 'cav') b = 'cav';
  else if (c === 'beast') b = wpnOf(t) ? 'cav' : 'beast';
  else if (c === 'giant') b = 'giant';
  else if (c === 'fly') b = 'fly';
  else if (c === 'heavy') b = 'hvy';
  return (u.bd = b);
}
const CRE = {
  SAL: {
    n: 'Salamander',
    el: 'f',
    cls: 1,
    ic: 'beast',
    hp: 9,
    atk: 3,
    arm: 0,
    ini: 7,
    d: 'Glutbiss: Das Ziel brennt 4 Sekunden (alle 2 s 1 + Rang Schaden).'
  },
  FEL: {
    n: 'Feuerelementar',
    el: 'f',
    cls: 2,
    ic: 'orb',
    hp: 16,
    atk: 3,
    arm: 0,
    ini: 4,
    blaze: 1,
    d: 'Lodern: Alle 2 Sekunden nehmen Gegner in Berührung 1 + Rang Schaden.'
  },
  PHX: {
    n: 'Phönix',
    el: 'f',
    cls: 3,
    ic: 'wing',
    hp: 20,
    atk: 5,
    arm: 0,
    ini: 6,
    rebirth: 1,
    d: 'Wiedergeburt: Beim ersten Tod steht er mit einem Drittel seiner LP wieder auf.'
  },
  KOB: {
    n: 'Nix',
    el: 'i',
    cls: 1,
    ic: 'wisp',
    hp: 9,
    atk: 2,
    arm: 1,
    ini: 5,
    d: 'Sog: Zieht das Ziel unter Wasser, es steht 1,6 Sekunden still (höchstens jeden 2. Treffer).'
  },
  EGO: {
    n: 'Flutgolem',
    el: 'i',
    cls: 2,
    ic: 'golem',
    hp: 22,
    atk: 3,
    arm: 2,
    ini: 2,
    dcap: 4,
    d: 'Wasserleib: Nimmt pro Treffer höchstens 4 Schaden.'
  },
  WYR: {
    n: 'Seeschlange',
    el: 'i',
    cls: 3,
    ic: 'serpent',
    hp: 24,
    atk: 4,
    arm: 1,
    ini: 4,
    d: 'Flutwelle: Trifft alle Gegner in einem Kegel von 14 Schritt vor sich zugleich.'
  },
  IRL: {
    n: 'Windgeist',
    el: 'b',
    cls: 1,
    ic: 'wisp',
    hp: 7,
    atk: 3,
    arm: 0,
    ini: 8,
    blink: 1,
    d: 'Attentäter: Teleportiert sich alle 7 Sekunden neben das feindliche Lager (sonst neben den schwächsten sichtbaren Gegner) und schlägt sofort zu.'
  },
  SGE: {
    n: 'Sturmgeist',
    el: 'b',
    cls: 2,
    ic: 'orb',
    hp: 12,
    atk: 3,
    arm: 0,
    ini: 6,
    rng: 3,
    chain: 1,
    d: 'Wirbelböe: Jeder Treffer springt auf bis zu 2 weitere Gegner im Umkreis von 15 (je 60 %).'
  },
  DVO: {
    n: 'Sturmvogel',
    el: 'b',
    cls: 3,
    ic: 'wing',
    hp: 18,
    atk: 5,
    arm: 0,
    ini: 7,
    thunder: 1,
    d: 'Sturzflug: Fliegt er über Gegner hinweg, nehmen alle in Berührung 1 + Rang Schaden (alle 2 s).'
  },
  FLS: {
    n: 'Felsling',
    el: 'r',
    cls: 1,
    ic: 'golem',
    hp: 14,
    atk: 2,
    arm: 2,
    ini: 3,
    dig: 1,
    d: 'Verschanzen: +2 Rüstung, sobald er 1 Sekunde stillsteht.'
  },
  WHU: {
    n: 'Waldhüter',
    el: 'r',
    cls: 2,
    ic: 'tree',
    hp: 20,
    atk: 3,
    arm: 1,
    ini: 2,
    root: 1,
    rg: 2,
    d: 'Wurzeln: Getroffene Gegner können 2 Sekunden nicht laufen. Regeneriert 2 je Rang alle 2 s.'
  },
  BGI: {
    n: 'Berggigant',
    el: 'r',
    cls: 3,
    ic: 'golem',
    hp: 34,
    atk: 6,
    arm: 3,
    ini: 1,
    push: 2,
    quake: 1,
    imm: 1,
    d: 'Erdstoß: Schleudert das Ziel 12 Schritt zurück, Beben trifft alle Gegner in Berührung. Immun gegen Betäuben, Erstarren, Wurzeln, Brand und Wucht.'
  },
  NGE: {
    n: 'Nebelgeist',
    el: 'fi',
    ic: 'wisp',
    hp: 14,
    atk: 4,
    arm: 0,
    ini: 6,
    mist: 1,
    pierceM: 1,
    d: 'Nebelleib: Fernkampf kann ihm nichts anhaben. Verbrühen: Seine Angriffe ignorieren Rüstung.'
  },
  KUG: {
    n: 'Feuerwirbel',
    el: 'fb',
    ic: 'orb',
    hp: 12,
    atk: 3,
    arm: 0,
    ini: 8,
    d: 'Glutwirbel: Erreicht er einen Gegner, explodiert er und trifft alle Gegner im Umkreis von 7 mit 9 + 3 × Rang Schaden (ignoriert Rüstung).'
  },
  LGO: {
    n: 'Lavagolem',
    el: 'fr',
    ic: 'golem',
    hp: 26,
    atk: 4,
    arm: 2,
    ini: 2,
    th: 2,
    melt: 1,
    d: 'Glutpanzer: Nahkämpfer, die ihn treffen, nehmen 2 Schaden. Schmelzen: Seine Treffer senken die Rüstung dauerhaft um 1.'
  },
  HWO: {
    n: 'Sturmwolke',
    el: 'ib',
    ic: 'cloud',
    hp: 14,
    atk: 1,
    arm: 0,
    ini: 5,
    hail: 1,
    nomelee: 1,
    d: 'Hagelschauer: Greift nie direkt an, trifft aber regelmäßig einen zufälligen Gegner im Umkreis von 40 (2 + Rang Schaden, ignoriert Rüstung).'
  },
  MAM: {
    n: 'Schlammkoloss',
    el: 'ir',
    ic: 'beast',
    hp: 30,
    atk: 5,
    arm: 2,
    ini: 3,
    d: 'Trampeln: Halber Schaden an Gegnern dicht beim Ziel. Morast: Gegner in Berührung können nicht laufen.'
  },
  MGO: {
    n: 'Windhose',
    el: 'br',
    ic: 'golem',
    hp: 26,
    atk: 3,
    arm: 3,
    ini: 2,
    d: 'Sog: Zieht alle 2 Sekunden den nächsten Gegner im Umkreis von 30 bis zu 6 Schritt heran. Spott: Gegner in seiner Nähe müssen ihn angreifen.'
  },
  SCH: {
    n: 'Schatten',
    el: 'd',
    cls: 1,
    ic: 'wisp',
    hp: 10,
    atk: 3,
    arm: 0,
    ini: 7,
    hunt: 2,
    shade: 1,
    d: 'Schattenleib: Gegner sehen ihn erst auf 15 Schritt.'
  },
  NMA: {
    n: 'Nachtmahr',
    el: 'd',
    cls: 2,
    ic: 'beast',
    hp: 18,
    atk: 4,
    arm: 0,
    ini: 6,
    fear: 1,
    shade: 1,
    d: 'Albtraum: Gegner sehen ihn erst auf 15 Schritt und müssen im Nahkampf Mutproben bestehen.'
  },
  SDR: {
    n: 'Schattendrache',
    el: 'd',
    cls: 3,
    ic: 'wing',
    hp: 26,
    atk: 6,
    arm: 1,
    ini: 5,
    fear: 1,
    shade: 1,
    ls: 1,
    d: 'Nachtschwinge: Gegner sehen ihn erst auf 15 Schritt. Furcht und Lebensraub.'
  },
  HHU: {
    n: 'Höllenhund',
    el: 'fd',
    ic: 'beast',
    hp: 18,
    atk: 4,
    arm: 0,
    ini: 7,
    fear: 1,
    d: 'Glutbiss: Ziele brennen. Furcht: Gegner im Nahkampf müssen Mutproben bestehen.'
  },
  MGE: {
    n: 'Moorgeist',
    el: 'id',
    ic: 'wisp',
    hp: 16,
    atk: 3,
    arm: 0,
    ini: 5,
    shade: 1,
    d: 'Sumpfgriff: Treffer lassen das Ziel stillstehen. Gegner sehen ihn erst auf 15 Schritt.'
  },
  BSH: {
    n: 'Klagegeist',
    el: 'bd',
    ic: 'cloud',
    hp: 12,
    atk: 2,
    arm: 0,
    ini: 6,
    rng: 3,
    stun: 1,
    fear: 1,
    d: 'Klageschrei: Schießt 30 weit und betäubt das Ziel. Furcht im Nahkampf.'
  },
  GRU: {
    n: 'Gruftkoloss',
    el: 'rd',
    ic: 'golem',
    hp: 30,
    atk: 4,
    arm: 3,
    ini: 1,
    th: 1,
    fear: 1,
    d: 'Grabsteinleib: Dornen 1 und Furcht.'
  }
};
const CREC = {};
for (const k in CRE) {
  const c = CRE[k],
    mx = c.el.length > 1;
  U[k] = { ...c, fac: 'de', tier: mx ? 2 : c.cls, cre: 1, val: mx ? 5 : [0, 2.5, 4, 6.5][c.cls] };
  CREC[c.el + (mx ? '' : c.cls)] = k;
}
['SAL', 'PHX', 'DVO', 'HWO', 'IRL'].forEach(t => (U[t].vis = 4));
['SGE', 'NGE'].forEach(t => (U[t].vis = 3));
['PHX', 'DVO', 'HWO', 'NGE', 'SDR', 'BSH'].forEach(t => (U[t].fly = 1));
['SAL', 'FEL', 'PHX', 'HHU'].forEach(t => (U[t].burnF = 1));
Object.entries({
  SAL: 'burn',
  FEL: 'burn',
  PHX: 'morale',
  KOB: 'scent',
  EGO: 'drill',
  WYR: 'siege',
  IRL: 'recon',
  SGE: 'weather',
  DVO: 'recon',
  FLS: 'fort1',
  WHU: 'grove',
  BGI: 'siege',
  NGE: 'scent',
  KUG: 'siege',
  LGO: 'camp',
  HWO: 'weather',
  MAM: 'morale',
  MGO: 'drill',
  SCH: 'recon',
  NMA: 'scent',
  SDR: 'morale',
  HHU: 'scent',
  MGE: 'grove',
  BSH: 'weather',
  GRU: 'fort1'
}).forEach(([t, m]) => (U[t].meta = [m]));
['KOB', 'WYR', 'MAM', 'MGE'].forEach(t => (U[t].freezeR = 1));
/* Treffer-Wirkungen der Wesen (Glutbiss, Sog, Sumpfgriff) */
['SAL', 'HHU'].forEach(t => (U[t].burn = 1));
['KOB', 'MGE'].forEach(t => (U[t].freeze = 1));
U.WHU.growF = 1;
U.BGI.hillR = 1;
U.BGI.crush = 1;
U.MAM.crush = 1;
U.FLS.fortB = 1;
U.LGO.lavaT = 1;
tune();
/* Wesen der Dunkelelfen kosten einen dritten Stein (siehe sumExtra) – dafür mehr Wucht: +25 % LP, +25 % Angriff */
for (const k in U)
  if (U[k].cre) {
    U[k].hp = Math.round(U[k].hp * 1.25);
    U[k].atk = Math.max(U[k].atk + 1, Math.round(U[k].atk * 1.25));
  }
U.KNG = {
  n: 'Armeelager',
  hp: 20,
  atk: 2,
  arm: 2,
  ini: 1,
  king: 1,
  nomelee: 1,
  tier: 3,
  val: 0,
  vis: 2,
  d: 'Fällt das Lager, ist die Schlacht verloren. Unbeweglich, versorgt Verbündete im Umkreis von 20 Schritt (heilt alle 2 Sekunden). Wird jede Runde stärker; Ausbauten kommen aus dem Draft.'
};
const comboOf = (a, b) => {
  const A = U[a.t],
    B = U[b.t];
  if (A.king || B.king) return null;
  if (A.cre || B.cre)
    return A.cre && B.cre && a.el.length === 1 && b.el.length === 1 && a.el !== b.el
      ? CREC[mix(a.el, b.el)]
      : null;
  return COMBO[ckey(a.t, b.t)] || null;
};
/* Symbol einer Einheit: eigenes Wappenbild (ux-…, siehe Einheiten-Icons); Kombi-Wappen mit zwei Bildern gibt es nicht mehr */
const baseOf = t =>
    typeof UICO !== 'undefined' && UICO[t]
      ? (uIconsInit(), 'ux-' + t)
      : U[t].par
        ? baseOf(U[t].par[0])
        : U[t].ic
          ? 'ic-c' + U[t].ic
          : U[t].sym || 'ic-' + t,
  badgeOf = () => null;
const uname = t => U[t].n;
const CL = {
  foot: { n: 'Fußvolk', wd: 0.8, fo: 0.7, sw: 0.6, r: 2.6 },
  heavy: { n: 'Schweres Fußvolk', wd: 0.6, fo: 0.6, sw: 0.45, r: 2.9 },
  cav: { n: 'Reiterei', wd: 1.1, fo: 0.45, sw: 0.4, r: 3 },
  siege: { n: 'Kriegsgerät', wd: 0.4, fo: 0.4, sw: 0.3, r: 3 },
  beast: { n: 'Tier', wd: 0.9, fo: 0.85, sw: 0.7, r: 2.6 },
  giant: { n: 'Koloss', wd: 1.6, fo: 0.7, sw: 0.6, r: 3.5 },
  fly: { n: 'Flieger', wd: 99, fo: 1, sw: 1, r: 2.6 },
  camp: { n: 'Lager', wd: 0, fo: 0, sw: 0, r: 5 }
};
const SPD = {
  SAL: [7, 'beast'],
  FEL: [4, 'beast'],
  PHX: [7, 'fly'],
  KOB: [6, 'foot'],
  EGO: [3, 'giant'],
  WYR: [5, 'beast'],
  IRL: [6, 'foot'],
  SGE: [5, 'fly'],
  DVO: [8, 'fly'],
  FLS: [3.5, 'heavy'],
  WHU: [3, 'giant'],
  BGI: [2.5, 'giant'],
  NGE: [6, 'fly'],
  KUG: [8, 'fly'],
  LGO: [3, 'giant'],
  HWO: [4, 'fly'],
  MAM: [4.5, 'giant'],
  MGO: [3, 'giant'],
  SCH: [7, 'foot'],
  NMA: [7, 'beast'],
  SDR: [6, 'fly'],
  HHU: [8, 'beast'],
  MGE: [4, 'foot'],
  BSH: [5, 'fly'],
  GRU: [2.5, 'giant'],
  KNG: [0, 'camp']
};
const CLP = ['cav', 'beast', 'heavy', 'foot', 'siege'];
function setProps() {
  for (const t in SPD) {
    U[t].spd = SPD[t][0];
    U[t].cls = SPD[t][1];
  }
  for (const [a, b, c] of [...HYB, ...HYB3]) {
    const A = U[a],
      B = U[b],
      u = U[c];
    u.spd = Math.round(Math.max(A.spd, B.spd) * 9.5) / 10;
    u.cls = u.fly ? 'fly' : CLP.find(k => A.cls === k || B.cls === k) || 'foot';
  }
  for (const t in U) if (U[t].fly) U[t].cls = 'fly';
}
/* Munition je Schlacht: Geschütze 8, Büchsen/Kanonen (Schuss) 10, Plänkler 10, Bogen/Armbrust 15 */
const ammoB = B =>
    !B || B.king || !(B.rng || B.line) ? 0 : B.cls === 'siege' ? 18 : B.line ? 20 : B.skir ? 20 : 28,
  /* wer nur im Anmarsch feuert (Rolle, 18-roles.js), hat wenige Schüsse; Flieger behalten ihre volle Munition */
  ammoOf = t => (fireMode(t) === 'approach' && ROLE[t] !== 'flieger' ? Math.min(APF.am, ammoB(U[t])) : ammoB(U[t]));
/* Fernkämpfer (bleibt hinten, weicht dem Nahkampf aus)? Mit Rolle (18-roles.js) entscheidet die Rolle,
   sonst die Eigenschaften: Reichweite, Schuss, Heilung, Hagel */
const isRanged = t => {
  const B = U[t];
  if (!B) return false;
  if (B.king) return true;
  if (ROLE[t]) return rangedByRole(t, B);
  return !!(B.rng || B.line || B.heal || B.hail);
};
setProps();
const TR = {
    KNG: [1, 1]
  },
  SPC = {
    foot: [1.4, 1.2],
    heavy: [1.45, 1.3],
    cav: [1.9, 3.4] /* tief genug für Pferde in echter Länge */,
    siege: [3.6, 3.6],
    beast: [1.6, 1.5],
    giant: [3, 3],
    fly: [1.9, 1.9],
    camp: [1, 1]
  },
  /* Abstand je Einheit, wo die Klasse nicht passt: Pegasi sind so groß wie Pferde und haben dazu Schwingen */
  SPU = {
    ePG: [3.6, 3.6],
    zKC: [3.6, 3.6] /* Greifenreiter: so groß wie Pegasi */
  };
(function () {
  for (const t in TR) {
    U[t].tr = TR[t][0];
    U[t].rk = TR[t][1];
  }
  for (const [a, b, c] of [...HYB, ...HYB3]) {
    const A = U[a],
      B = U[b],
      u = U[c];
    u.tr = Math.max(1, Math.round(((A.tr + B.tr) / 2) * 0.9));
    u.rk =
      u.tr <= 2
        ? 1
        : u.cls === 'siege'
          ? 1
          : u.cls === 'cav' || u.cls === 'fly'
            ? 2
            : u.rng || u.line
              ? 3
              : u.tr >= 20
                ? 4
                : u.tr >= 8
                  ? 3
                  : 2;
  }
  for (const k in CRE) {
    U[k].tr = 1;
    U[k].rk = 1;
  }
  U.KNG.tr = 1;
  U.KNG.rk = 1;
})();
/* Lebenspunkte je Modell: LP = Mann × LP je Mann (lpm). Wer stärker werden soll, bekommt mehr Mann (TRX),
   nicht einfach mehr LP. Einzelkämpfer, Wesen und Lager behalten ihre LP. */
const TRX = {
  /* Balance 0.12 (präzise Einheiten, 160 Feldzüge je Volk: Dunkelelfen 59 %, Orks 55 %, Barbaren 43 %, Hochelfen 45 %) */
  eSW: 7,
  zTI: 11,
  zPR: 17,
  eSF: 4,
  eAK: 7,
  eOR: 12,
  oHA: 48,
  oHR: 12,
  bPB: 26,
  bFT: 26,
  bSS: 6,
  bHG: 17,
  bBA: 11,
  hRO: 52,
  hSI: 15,
  hMA: 7,
  /* Kerntruppen, die zu schnell zerfielen: mehr Mann */
  eMY: 50,
  eHO: 56,
  bPL: 90,
  hFA: 3 /* Falkonett: meistgenutzte Artillerie der Hochelfen */,
  hBG: 32 /* Silberbogner: stärkste Schützen (Schaden je Wert 17 gegen sonst ~12) */,
  bSH: 56,
  zGD: 11 /* Bergkönigsgarde: zäheste Linie, meistgenutzt (Zwerge lagen bei 54 %) */,
  ePH: 62,
  oPA: 15,
  oHH: 57,
  oEW: 29,
  hKA: 45,
  hKU: 18,
  bGH: 51,
  bBK: 22,
  bAG: 46,
  bBS: 38,
  eUP: 47,
  eGG: 42,
  eTR: 10,
  eSG: 22,
  oRO: 18,
  oHB: 50,
  hGK: 38,
  zSR: 21,
  bSW: 52 /* Speerwerfer: als Plänkler im Nahkampf verwundbarer (0.11) */
};
/* Horden: Mannstärke bei gleichbleibenden LP (Bauernhaufen, Plünderer, Säbelbrüder) */
const HORDE = { oSB: 100, bPL: 110, zDA: 80 };
(function () {
  for (const t in U) {
    const T = U[t];
    if (T.king || !T.tr || T.tr <= 2) continue;
    T.lpm = Math.max(0.05, Math.round((T.hp / T.tr) * 100) / 100);
    if (TRX[t]) {
      T.tr = TRX[t];
      T.rk =
        T.cls === 'siege'
          ? 1
          : T.cls === 'cav' || T.cls === 'fly'
            ? 2
            : T.rng || T.line
              ? 3
              : T.tr >= 20
                ? 4
                : T.tr >= 8
                  ? 3
                  : 2;
    }
    T.hp = Math.max(1, Math.round(T.tr * T.lpm));
    /* Horden: viele schwache Kämpfer – mehr Mann bei gleichen LP (die LP je Mann sinken) */
    if (HORDE[t]) {
      T.tr = HORDE[t];
      T.lpm = Math.max(0.05, Math.round((T.hp / T.tr) * 100) / 100);
    }
  }
})();
/* Sonderfähigkeiten (keine reinen Wertboni) */
const SPF = {
  skir: ['bSW', 'bRB', 'bPH', 'ePE', 'eKS', 'oKN', 'hJI', 'hPL', 'hPR', 'hSF'],
  fear: [
    'bBA',
    'bBE',
    'bBK',
    'bAG',
    'eGG',
    'eTR',
    'eSV',
    'zTI',
    'zDW',
    'zFB',
    'zHD',
    'zWF',
    'oGS',
    'oFZ',
    'hKD'
  ],
  unbr: ['bKH', 'bKW', 'eUP', 'zTM', 'zDG', 'zJG', 'zWF', 'oFW', 'hGK'],
  banner: ['bAR', 'bKH', 'eHK', 'eAR', 'zDG', 'oOR', 'oPA', 'oRO', 'hFK', 'hLF', 'hKR'],
  warcry: ['bWU', 'bHZ', 'bGH', 'eSG', 'eHA', 'zDR', 'zSR', 'oLS', 'oRO', 'hSS'],
  berserk: ['bWU', 'bGH', 'oGE', 'oPZ', 'oGS'],
  dig: ['bSM', 'bKW', 'ePH', 'eUP', 'zPS', 'zES', 'zJG', 'oEW', 'oFW', 'hSG', 'hKA', 'hGK'],
  impact: [
    'bBE',
    'bFR',
    'bBK',
    'bBS',
    'eSC',
    'eSG',
    'zDR',
    'zER',
    'zSR',
    'oHR',
    'oTK',
    'oLS',
    'oRO',
    'hKU',
    'hSS'
  ],
  stealth: ['eSK', 'eKT', 'eSV'],
  snipe: ['eKS', 'ePG', 'eSS', 'eHA', 'zKK', 'hKS', 'hFR']
};
for (const k in SPF) SPF[k].forEach(t => U[t] && (U[t][k] = 1));
/* Kurzbeschreibung: was die Einheit ist (eigene Namen ohne Bezug zur echten Welt) */
const UDX = {
  eMY: 'Kernkrieger mit Kurzschwert und Rundschild',
  ePE: 'leichte Speerwerfer mit Weidenschild, plänkeln vor der Linie',
  eHO: 'schwere Speerträger mit großem Rundschild, kämpfen in dichter Reihe',
  eTO: 'Bogenschützen mit Hornbögen',
  eHI: 'leichte, wendige Elfenreiter',
  eHT: 'adelige Reiterei, Gefolge des Fürsten',
  eAG: 'Leibgarde der Fürstin in schwarzem Erz',
  eON: 'Wurfmaschine für schwere Steine',
  ePH: 'Kernkrieger der Schatten mit Speer und Wurfdornen',
  eAR: 'leichte Reiterinnen, die bei Nacht jagen',
  eUP: 'Reiterinnen der Mondnacht mit Lanze und Wurfspeer',
  eHK: 'Hohepriesterin der Dunkelmondin',
  zDA: 'Fußkämpfer mit breitem Krummsäbel',
  zTK: 'belebte Krieger aus gemeißeltem Stein, unermüdlich',
  zGD: 'Leibwache des Bergkönigs in Plattenpanzer',
  zKR: 'schwere Armbrüste der königlichen Werkstätten',
  zDG: 'Bergkönigsgarde und Steinkrieger vereint',
  zKK: 'Pavesenschützen und Dampfwagen in einer Feuerlinie',
  oHA: 'Ork-Fußknechte mit Beil und Rundschild',
  oPK: 'schwer gepanzerte Fußkämpfer mit Langschild',
  oBW: 'Armbrustschützen hinter Setzschilden',
  oKR: 'leichte Reiter auf Kampfkeilern',
  oHR: 'Ritter in Vollplatte auf gepanzerten Ebern',
  oOR: 'Ritter eines Kriegsordens mit Ordensbanner',
  oBG: 'Leibwache der Burg mit Zweihandaxt',
  oDB: 'grobe Kanone auf einem Karren',
  oWB: 'große Wurfmaschine mit Gegengewicht',
  oSB: 'Bauernaufgebot mit Langspießen',
  oKN: 'junge Reiter mit Wurfspeeren, Diener der Ritter',
  oKP: 'Kriegspriester, segnet Wunden',
  oGE: 'Fanatiker mit Geißeln, kennen keinen Schmerz',
  oLB: 'Schützen mit mannshohen Bögen',
  oFT: 'werfen Tontöpfe mit Brandöl',
  oHX: 'Ork-Zauberer mit Sternenfeuer',
  oTB: 'ruft die Geister gefallener Ritter',
  oGA: 'lebende Steinfiguren vom Burgtor',
  oBH: 'Jagdmeute der Burg',
  oTK: 'einzelner Ritter mit schwerer Turnierlanze',
  oWK: 'erfahrene Fußkämpfer in geschlossener Reihe',
  oLS: 'Keil aus Rittern und Keilerreitern',
  oPA: 'geweihte Ritter, Vorbild für alle',
  oHH: 'Spieße und Armbrüste gemischt',
  oPZ: 'Geißler mit ihrem Priester',
  oBP: 'Wurfbock und Büchse gemeinsam',
  oEW: 'eine Wand aus Platte und Schild',
  oHJ: 'Reiter mit Hundemeute',
  oRO: 'der vereinte Ritterorden',
  oFW: 'unüberwindliche Fußkämpfer',
  oHB: 'das ganze Aufgebot der Burg',
  oGS: 'Fanatiker hinter Paladinen',
  oFZ: 'alle Geschütze in einer Linie',
  hRO: 'Fechter mit Rundschild und Degen, unterlaufen Pikenreihen',
  hPI: 'Pikenblock, das Herz des Heeres',
  hBG: 'Bogenschützen mit Silberholzbögen',
  hAK: 'Büchsenschützen mit Gabelstütze',
  hMU: 'schwere Musketen, durchschlagen Rüstung',
  hJI: 'leichte Reiter mit Wurfspeeren',
  hLA: 'gepanzerte Reiter mit Lanze',
  hPR: 'Reiter mit Pistolen, feuern und schwenken ab',
  hKG: 'Garde der Königin in Silberharnisch',
  hFA: 'leichte Feldkanone',
  hGR: 'werfen Pulverkugeln mit Lunte',
  hIN: 'Priester des Lichtordens, heilen',
  hMA: 'Gelehrte, die Sternenfeuer rufen',
  hKS: 'Gewehre mit Kristalllauf, sehr weit',
  hMB: 'schwere Belagerungsgeschütze',
  hSG: 'bauen Feldwerke und halten sie',
  hPL: 'Schützen in loser Ordnung',
  hJA: 'lassen Jagdfalken steigen',
  hSI: 'Meisterfechter mit Silberdegen',
  hFK: 'Fähnrich und Trommler, halten die Reihen',
  hKA: 'Pikenblock mit Schützen an den Ecken',
  hKH: 'Meisterschützen mit schweren Musketen',
  hFR: 'Schützen im Wechsel, feuern in Wellen',
  hKU: 'gepanzerte Pistolenreiter',
  hSF: 'leichte Reiter und Plänkler',
  hFB: 'Arkebusenschützen in dichten Reihen',
  hHM: 'Meister des Lichtordens',
  hLF: 'Garde der Meisterklingen',
  hGK: 'unbezwingbarer Block aus Pike und Pulver',
  hSS: 'die schwere Reiterei der Königin',
  hKD: 'Elite-Musketiere der Krone',
  hSW: 'Magier und Garde',
  hKR: 'Garde-Karree der Königin'
};
for (const t in UDX) if (U[t]) U[t].dx = UDX[t];
/* Dichte: wie fest ein Regiment steht (Verteidigung) bzw. wie viel Wucht es hat (Angriff);
   Disziplin: wie geübt es manövriert. Auch für später ergänzte Einheiten (18-roles.js). */
function setDens(T) {
  let d = { foot: 2, heavy: 4, cav: 3, beast: 3, giant: 5, siege: 1, fly: 2 }[T.cls] || 2;
  if (T.rhalf || T.pike || T.ward || T.dig) d++;
  if (T.arm >= 3) d++;
  if (T.cls === 'cav' && T.arm >= 2) d += 2;
  if (T.skir || T.swarm) d--;
  T.den = Math.max(1, Math.min(6, d));
  /* Disziplin: wie geübt ein Regiment manövriert (Schwenken, Umformen) */
  let ds = { foot: 4, heavy: 6, cav: 5, beast: 2, giant: 3, siege: 3, fly: 6 }[T.cls] || 4;
  if (T.cls === 'cav' && T.arm >= 2) ds++;
  if (T.skir) ds += 2;
  if (T.swarm) ds--;
  if (T.meta && T.meta.includes('drill')) ds++;
  ds += (T.tier || 1) - 1 + ({ ba: -1, de: 1, zw: 1, or: 0, he: 1 }[T.fac] || 0);
  T.dis = T.cre ? 8 : Math.max(1, Math.min(10, ds));
}
for (const t in U) if (!U[t].king) setDens(U[t]);
const isSingle = t => U[t].tr <= 2 && !U[t].king,
  troopsOf = u => (U[u.t].king || isSingle(u.t) ? 1 : Math.max(1, Math.round(U[u.t].tr * MULT[u.s])));
/* fmax = höchstens so viele Mann nebeneinander (Marschkolonne: 4) */
/* Feste Formation aus dem Profil: FMX legt sie ausdrücklich fest, sonst folgt sie aus den Fähigkeiten */
const FMX = {
  oPA: 'wedge' /* Paladine */,
  eHT: 'wedge' /* Fürstenreiter */,
  hSS: 'wedge' /* Sturmschwadron */,
  zER: 'wedge' /* Eisenreiter */,
  oGS: 'line' /* Glaubenssturm: Pilgerreiter, keine Ordnung */
};
const WAGON = ['eSW', 'eSC', 'eSG'];
function fmOf(t) {
  const T = U[t];
  if (!T || T.king || T.cre || isSingle(t)) return '';
  if (FMX[t]) return FMX[t];
  if (HORDE[t] || T.swarm) return 'horde';
  if (T.skir) return 'skirm';
  if (T.cls === 'cav' && !WAGON.includes(t) && !T.pike && (T.arm || 0) >= 2 && T.charge) return 'wedge';
  if (T.pike && T.ward && T.cls !== 'cav') return 'square';
  if (T.ward && T.cls === 'heavy') return 'tight';
  return 'line';
}
/* Reihen eines Keils: 1, 2, 3 … Mann, das letzte Glied füllt auf */
function wedgeRows(n) {
  const rows = [];
  let left = n,
    r = 1;
  while (left > 0) {
    const k = Math.min(r, left);
    rows.push(k);
    left -= k;
    r++;
  }
  return rows;
}
/* Karree: Seitenlänge, bei der zwei Ringe (bzw. einer bei kleinen Haufen) alle Mann fassen */
const sqSide = n => (n < 12 ? Math.max(2, Math.ceil((n + 4) / 4)) : Math.max(4, Math.ceil((n + 16) / 8)));
/* Plätze der Ringe eines Karrees, außen zuerst, vorn beginnend (Zellkoordinaten 0…k-1) */
function sqSlots(k) {
  const out = [];
  for (let ring = 0; ring * 2 < k; ring++) {
    const a = ring,
      b = k - 1 - ring;
    if (a === b) {
      out.push([a, a]);
      break;
    }
    for (let c = a; c <= b; c++) out.push([c, a]);
    for (let r = a + 1; r <= b; r++) out.push([b, r]);
    for (let c = b - 1; c >= a; c--) out.push([c, b]);
    for (let r = b - 1; r > a; r--) out.push([a, r]);
  }
  return out;
}
const SKSP = 1.5; /* Abstand der Plänkler */
/* Abstandsfaktor einer Formation: Plänkler locker, Reiter-Plänkler nur wenig (sonst nehmen sie zu viel Raum ein) */
const skSp = (t, fm) => (fm === 'skirm' ? (U[t].cls === 'cav' || U[t].cls === 'beast' ? 1.2 : SKSP) : 1);
const WDSP = 0.6; /* Keil: Reiter versetzt, dicht hintereinander */
function formOf(t, n, fmax) {
  const T = U[t];
  if (T.king) return { w: 12, d: 8, f: 1, rk: 1, fm: '' };
  if (isSingle(t)) {
    const r = CL[T.cls].r;
    return { w: 2 * r, d: 2 * r, f: 1, rk: 1, fm: '' };
  }
  const [sx, sy] = SPU[t] || SPC[T.cls],
    col = fmax && fmax < 16,
    fm = col ? 'line' : fmOf(t);
  if (fm === 'wedge') {
    const rows = wedgeRows(n),
      f = Math.max(...rows);
    return { w: Math.max(sx * f, 2.4), d: Math.max(sy * WDSP * rows.length, 2), f, rk: rows.length, fm };
  }
  if (fm === 'square' && n >= 6) {
    const k = sqSide(n);
    return { w: sx * k, d: sy * k, f: k, rk: k, fm };
  }
  const sp = skSp(t, fm);
  let rk = Math.min(T.rk + (fm === 'skirm' ? 1 : 0), n),
    f = Math.ceil(n / rk);
  const fx = fmax || 16;
  while (f > fx) {
    rk++;
    f = Math.ceil(n / rk);
  }
  return { w: Math.max(sx * sp * f, 2.4), d: Math.max(sy * sp * rk, 2), f, rk, fm: fm === 'square' ? 'line' : fm };
}
/* Platz des i-ten Mannes in Zellen (Mitte der Zelle; x 0…f, y 0…rk, vorn ist y = 0) */
/* j-ter Platz von len in gestreuter, aber fester Reihenfolge (Schrittweite teilerfremd zu len) */
function spread(j, len) {
  if (len < 3) return j % len;
  let st = Math.max(1, Math.round(len * 0.382));
  const gcd = (x, y) => (y ? gcd(y, x % y) : x);
  while (gcd(st, len) !== 1) st++;
  return (j * st) % len;
}
/* Raster eines Regiments für n Figuren: Front f, Glieder rk, Zelle cw × chh (Keil und Karree mit fester Form) */
function fmGrid(o, n) {
  const sh = o.fm === 'wedge' || o.fm === 'square',
    f = sh ? Math.max(1, o.f) : Math.max(1, Math.min(o.f, n)),
    rk = sh ? Math.max(1, o.rk) : Math.max(1, Math.ceil(n / f));
  return { f, rk, cw: o.w / f, chh: o.d / Math.max(rk, 1) };
}
/* große Figuren: Reiter, Tiere, Geschütze, Riesen */
const bigCls = cls => cls === 'cav' || cls === 'beast' || cls === 'siege' || cls === 'giant';
function fmSlot(fm, i, n, f, rk) {
  if (fm === 'wedge') {
    const rows = wedgeRows(n);
    let r = 0,
      s0 = 0;
    while (r < rows.length - 1 && i >= s0 + rows[r]) s0 += rows[r++];
    const c = i - s0;
    return [c + 0.5 + (f - rows[r]) / 2, r + 0.5];
  }
  if (fm === 'square') {
    /* außen zuerst; innerhalb eines Rings in fester, gestreuter Reihenfolge – fällt ein Mann, bleiben die
       anderen stehen, und ein unvollständiger Ring hat keine offene Seite */
    const S = sqSlots(f),
      o = Math.max(1, 4 * f - 4),
      ring = i < o ? 0 : 1,
      a = ring ? o : 0,
      len = ring ? Math.max(1, S.length - o) : o,
      p = S[a + spread(i - a, len)] || [f / 2, f / 2];
    return [p[0] + 0.5, p[1] + 0.5];
  }
  const rkN = Math.max(1, Math.ceil(n / f)),
    r = Math.floor(i / f),
    inRow = r === rkN - 1 ? n - r * f : f,
    c = i % f;
  return [c + 0.5 + (f - inRow) / 2, r + 0.5];
}
const curTroops = u => troopsOf(u),
  uForm = u => formOf(u.t, curTroops(u));

/* ── Präzise Einheiten (Vorschlag „Einheiten präziser“, Nov 2026) ─────────────────────────────────
   Stufe 1 und 2: genau eine Fähigkeit, Stufe 3: höchstens zwei. UDROP nimmt die übrigen weg.
   UCUT streicht Stufe-1-Einheiten, die eine andere desselben Volkes doppeln; ihre Steinpaare bauen dann nichts.
   Die Formation wird vorher festgehalten, damit das Wegnehmen (z. B. Schutzaura) sie nicht ändert. */
const UDROP = {
  bBA: ["splash"],
  eHO: ["rhalf"],
  eSK: ["stealth"],
  eSW: ["charge"],
  zTI: ["charge", "hunt"],
  oHR: ["charge", "push"],
  oOR: ["aura", "charge"],
  oSB: ["swarm"],
  oGE: ["hunt"],
  hPI: ["rhalf"],
  hFK: ["aura"],
  bWU: ["ls", "warcry"],
  bSM: ["dig"],
  bHZ: ["warcry"],
  bBE: ["splash", "fear"],
  bAR: ["rg", "banner"],
  bKH: ["aura", "ward", "unbr"],
  ePH: ["ward", "dig"],
  eSC: ["th"],
  eKT: ["stealth"],
  eHK: ["rg", "banner"],
  eSS: ["splash", "thru"],
  eAR: ["ward", "br", "banner"],
  zPS: ["ward", "dig"],
  zDW: ["thru"],
  zFB: ["splash", "thru"],
  zDR: ["charge", "warcry"],
  zTM: ["br", "unbr"],
  zES: ["ward", "dig"],
  zER: ["br"],
  zDG: ["aura", "ward", "unbr"],
  oLS: ["charge", "warcry"],
  oPA: ["aura"],
  oHH: ["ward"],
  oPZ: ["ls", "berserk"],
  oBP: ["splash"],
  oEW: ["dig"],
  oHJ: ["hunt"],
  hKA: ["ward", "dig"],
  hKH: ["br"],
  hFR: ["volley"],
  hKU: ["charge"],
  hFB: ["splash"],
  hHM: ["rg"],
  hLF: ["aura", "ward"],
  bGH: ["warcry"],
  bBK: ["fear"],
  bAG: ["fear"],
  bKW: ["dig"],
  eUP: ["unbr", "dig"],
  eGG: ["stun", "fear"],
  eTR: ["thru"],
  eSV: ["fear", "stealth"],
  eSG: ["warcry"],
  eHA: ["warcry"],
  zJG: ["unbr", "dig"],
  zKK: ["thru"],
  zWF: ["th", "fear", "unbr"],
  zSR: ["warcry"],
  oRO: ["aura", "charge", "warcry"],
  oFW: ["dig"],
  oGS: ["ls", "fear"],
  oFZ: ["thru"],
  hGK: ["unbr", "dig"],
  hSS: ["warcry"],
  hKR: ["aura", "ward"]
};
const UCUT = ["bHR", "bMW", "bFW", "bST", "bKX", "bAP", "eFS", "eON", "eTW", "eKN", "eSN", "eGM", "zTB", "zGM", "zJS", "zKB", "zAL", "zSN", "zKR", "oLB", "oFT", "oHX", "oGA", "oTK", "hKS", "hMB", "hSG"];
(function () {
  for (const t in U) if (!U[t].king && !U[t].cre && !FMX[t]) FMX[t] = fmOf(t);
  for (const t in UDROP) if (U[t]) UDROP[t].forEach(k => delete U[t][k]);
  for (const t of UCUT) {
    const f = U[t] && U[t].fac;
    if (f && RECF[f]) for (const k of Object.keys(RECF[f])) if (RECF[f][k] === t) delete RECF[f][k];
    delete U[t];
    delete FMX[t];
  }
  /* früheren Volksstein-Zuschlag fest einbauen (+10 % LP, +1 Angriff) – erst hier, damit Kombinationen ihn wie bisher einmal bekommen */
  for (const t in U)
    if (U[t].fs) {
      if (U[t].lpm) {
        /* LP = Mann × LP je Mann bleibt erhalten */
        U[t].lpm = U[t].lpm * (1 + FSTB.hp);
        U[t].hp = Math.max(1, Math.round(U[t].tr * U[t].lpm));
      } else U[t].hp = U[t].hp * (1 + FSTB.hp);
      /* fester Angriffszuschlag, wächst nicht mit den Sternen (wie bisher) */
      U[t].atkB = FSTB.atk;
      delete U[t].fs;
    }
})();
/* Feinabstimmung nach Messung (Nov 2026, KI gegen KI über 100 Feldzüge: Orks 45 %, gepaarter Vergleich +5 Punkte).
   Steht ganz am Ende, damit die Werte so gelten, wie sie gemessen wurden (nach Mannstärke und Volksstein-Zuschlag);
   LP je Mann wird mitgezogen. Betrifft nur die genannten Einheiten, nicht ihre Kombinationen. */
const BALFIX = {
  oBH: { hp: 32, atk: 6 } /* Bluthunde: meistgebaute Ork-Einheit, halb so viel Schaden je Wert wie üblich */,
  oGE: { hp: 32, atk: 5, arm: 1 } /* Geißler: fielen, bevor sie zuschlugen */,
  oOR: { atk: 7 } /* Ordensritter */,
  oKR: { hp: 26, atk: 6 } /* Keilerreiter */,
  oSB: { hp: 36, atk: 3 } /* Spießbauern */,
  oHA: { atk: 5 } /* Hauer: Kern der Ork-Linie, schwächer als die Linien der anderen Völker */,
  /* Jäger und Geschütze (gepaarte Messung, je 1000 Schlachten): Schaden je Wert vorher → nachher */
  hJA: { hp: 28, atk: 5 } /* Falkner: 16 LP bei Wert 3, ein Drittel blieb ohne jeden Schaden; 6,7 → 9,9 */,
  zRW: { atk: 3 } /* Raketenwerfer: rund 2 Schaden je Schuss, die guten Geschütze 3–4; 12,2 → 15,0 */
};
for (const t in BALFIX)
  if (U[t]) {
    Object.assign(U[t], BALFIX[t]);
    if (U[t].lpm && BALFIX[t].hp) U[t].lpm = Math.round((U[t].hp / U[t].tr) * 100) / 100;
  }
/* Kritische Treffer (0.18): diese Einheiten tauschen ihre Fähigkeit (im Volk doppelt vorhanden) gegen „Krit“ –
   Chance auf doppelten Schaden (CRITM in 21-combat.js). Die Formation bleibt (FMX steht schon fest). */
const CRITU = {
  bHZ: { crit: 0.2, drop: 'br' } /* Hetzreiter */,
  eKT: { crit: 0.2, drop: 'br' } /* Klingentänzer */,
  zPS: { crit: 0.2, drop: 'pike' } /* Pavesenschützen */,
  oHA: { crit: 0.2, drop: 'br' } /* Hauer */,
  hSI: { crit: 0.2, drop: 'hunt' } /* Silberklingen */
};
for (const t in CRITU)
  if (U[t]) {
    delete U[t][CRITU[t].drop];
    U[t].crit = CRITU[t].crit;
  }
/* Namen der Krit-Einheiten für die Regeln */
const CRITL = () => Object.keys(CRITU).filter(t => U[t]).map(t => U[t].n).join(', ');
