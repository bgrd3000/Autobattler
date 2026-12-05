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
const FK = Object.keys(FAC);
let U = uSchutz(); /* während der alten Wertfolge geschützt (10-fertig.js); danach eine gewöhnliche Tabelle */
/* Grundeinheiten: [Volk, Kürzel, Name, Rezept (zwei Rohstoffe)] – Reihenfolge und Rezepte. Die Werte jeder Einheit stehen
   im Volkspaket src/inhalt/voelker/<kürzel>/<kürzel>-einheiten.js (eine Zeile je Einheit). */
const UBASE = [
  /* ba */
  ['ba', 'bPL', 'Plünderer', 'el'],
  ['ba', 'bAX', 'Axtkrieger', 'ee'],
  ['ba', 'bSH', 'Schildträger', 'eh'],
  ['ba', 'bSW', 'Speerwerfer', 'hn'],
  ['ba', 'bRE', 'Steppenreiter', 'lo'],
  ['ba', 'bHU', 'Kriegshunde', 'cl'],
  ['ba', 'bBA', 'Höhlenbären', 'cc'],
  ['ba', 'bSC', 'Knochenschamane', 'cu'],
  ['ba', 'bSS', 'Onager', 'nt'],
  ['ba', 'bFT', 'Brandstifter', 'hp'],
  ['ba', 'bGR', 'Geisterrufer', 'ak'],
  ['ba', 'bHG', 'Häuptlingsgarde', 'es'],
  ['ba', 'bRB', 'Reiterbogner', 'no'],
  ['ba', 'bHR', 'Häuptlingsreiter', 'os'],
  ['ba', 'bMW', 'Menhirwächter', 'kt'],
  ['ba', 'bPB', 'Pulverbrecher', 'pt'],
  ['ba', 'bFW', 'Funkenwerfer', 'kp'],
  ['ba', 'bST', 'Sturmrufer', ''],
  ['ba', 'bKX', 'Kräuterhexe', 'au'],
  ['ba', 'bAP', 'Ahnenpriester', 'su'],
  /* de */
  ['de', 'ePE', 'Dornwerfer', 'hl'],
  ['de', 'eMY', 'Klingenschar', 'el'],
  ['de', 'eHO', 'Schildspeere', 'eh'],
  ['de', 'eSK', 'Schattenklingen', 'cl'],
  ['de', 'eTO', 'Nachtbogner', 'hn'],
  ['de', 'eHI', 'Schattenreiter', 'lo'],
  ['de', 'eHT', 'Fürstenreiter', 'eo'],
  ['de', 'eSW', 'Streitwagen', 'ho'],
  ['de', 'eOR', 'Schicksalsweberin', 'su'],
  ['de', 'eAK', 'Arkanisten', 'ak'],
  ['de', 'eSP', 'Skorpion', 'ht'],
  ['de', 'eSI', 'Sirenen', 'an'],
  ['de', 'eFS', 'Feuersiphon', 'np'],
  ['de', 'eON', 'Schleuderturm', 'pt'],
  ['de', 'eSF', 'Sklavenschar', 'kp'],
  ['de', 'eTW', 'Tempelwächter', 'tu'],
  ['de', 'eKN', 'Knochenseher', 'ck'],
  ['de', 'eSN', 'Schattenpriesterin', 'cs'],
  ['de', 'eGM', 'Giftmischerin', 'au'],
  ['de', 'eAG', 'Thronwache', 'es'],
  /* zw */
  ['zw', 'zDA', 'Axtbrüder', 'el'],
  ['zw', 'zHB', 'Hellebardiere', 'eh'],
  ['zw', 'zRA', 'Repetierarmbrust', 'hn'],
  ['zw', 'zFL', 'Sprengmeister', 'hp'],
  ['zw', 'zRW', 'Raketenwerfer', 'np'],
  ['zw', 'zKA', 'Bronzekanone', 'ep'],
  ['zw', 'zTB', 'Trebuchet', 'ht'],
  ['zw', 'zPR', 'Panzerreiter', 'eo'],
  ['zw', 'zLR', 'Leichte Reiter', 'lo'],
  ['zw', 'zMO', 'Runenpriester', 'tu'],
  ['zw', 'zTK', 'Steinkrieger', 'tt'],
  ['zw', 'zGD', 'Bergkönigsgarde', 'es'],
  ['zw', 'zGM', 'Geomant', 'ak'],
  ['zw', 'zJS', 'Jadeschützen', 'ks'],
  ['zw', 'zKB', 'Knochenballiste', 'ck'],
  ['zw', 'zAL', 'Alchemisten', 'au'],
  ['zw', 'zGB', 'Geisterbeschwörer', 'ak'],
  ['zw', 'zTI', 'Tigerbändiger', 'cl'],
  ['zw', 'zSN', 'Sanitätsreiter', 'ou'],
  ['zw', 'zKR', 'Königsarmbrust', 'ns'],
  /* or */
  ['or', 'oHA', 'Hauer', 'el'],
  ['or', 'oPK', 'Panzerknechte', 'eh'],
  ['or', 'oBW', 'Bolzenwerfer', 'hn'],
  ['or', 'oKR', 'Keilerreiter', 'lo'],
  ['or', 'oHR', 'Hauerritter', 'eo'],
  ['or', 'oOR', 'Ordensritter', 'os'],
  ['or', 'oBG', 'Burggarde', 'es'],
  ['or', 'oDB', 'Donnerbüchse', 'ep'],
  ['or', 'oWB', 'Wurfbock', 'ht'],
  ['or', 'oSB', 'Spießbauern', 'hl'],
  ['or', 'oKN', 'Knappen', 'no'],
  ['or', 'oKP', 'Feldkaplan', 'su'],
  ['or', 'oGE', 'Geißler', 'cu'],
  ['or', 'oLB', 'Langbogner', 'hh'],
  ['or', 'oFT', 'Feuertopfwerfer', 'pt'],
  ['or', 'oHX', 'Hexer', 'ak'],
  ['or', 'oTB', 'Totenbeschwörer', 'ak'],
  ['or', 'oGA', 'Torwächter', 'kt'],
  ['or', 'oBH', 'Bluthunde', 'cl'],
  ['or', 'oTK', 'Turnierritter', 'oo'],
  /* he */
  ['he', 'hRO', 'Schildfechter', 'el'],
  ['he', 'hPI', 'Langpikeniere', 'eh'],
  ['he', 'hBG', 'Silberbogner', 'hn'],
  ['he', 'hAK', 'Hakenbüchsen', 'hp'],
  ['he', 'hMU', 'Donnermusketen', 'ep'],
  ['he', 'hJI', 'Windreiter', 'lo'],
  ['he', 'hLA', 'Lanzenreiter', 'eo'],
  ['he', 'hPR', 'Pistolenreiter', 'op'],
  ['he', 'hKG', 'Königsgarde', 'es'],
  ['he', 'hFA', 'Falkonett', 'pt'],
  ['he', 'hGR', 'Grenadiere', 'np'],
  ['he', 'hIN', 'Lichtpriester', 'su'],
  ['he', 'hMA', 'Sternmagier', 'ak'],
  ['he', 'hKS', 'Kristallschützen', 'kp'],
  ['he', 'hMB', 'Mauerbrecher', 'ht'],
  ['he', 'hSG', 'Schanzgräber', 'tt'],
  ['he', 'hPL', 'Elfenplänkler', 'hl'],
  ['he', 'hJA', 'Falkner', 'cl'],
  ['he', 'hSI', 'Silberklingen', 'ks'],
  ['he', 'hFK', 'Fahnenkompanie', 'ns']
];
const RECF = Object.fromEntries(FK.map(f => [f, {}]));
/* legt die Grundeinheit an (Reihenfolge in U) und trägt ihr Rezept ein. Ihre Werte stehen als fertige Zeile im
   Volkspaket (10-fertig.js); nur gestrichene Einheiten (UCUT) tragen bis zum Streichen diese Rumpfzeile */
for (const [f, c, n, r] of UBASE) {
  U[c] = { n, fac: f, tier: 1, meta: [] };
  if (r) RECF[f][rkey(r[0], r[1])] = c;
}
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
  /* legt die Kombination an (Reihenfolge in U, Eltern → Kürzel in COMBO). Ihre Werte stehen als fertige Zeile im
     Volkspaket (10-fertig.js); nur gestrichene Kombinationen (UCUT) tragen bis zum Streichen diese Rumpfzeile */
  for (const [a, b, c, n, x, ic] of list) {
    U[c] = { n, fac: U[a].fac, tier, par: [a, b], icon: ic, meta: [] };
    COMBO[ckey(a, b)] = c;
  }
}
derive(HYB, 2);
derive(HYB3, 3);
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
U.KNG = {}; /* Anlegestelle (Reihenfolge in U); die Werte stehen in lager-einheiten.js */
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
const CLP = ['cav', 'beast', 'heavy', 'foot', 'siege'];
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
const SPC = {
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
/* Horden: Mannstärke bei gleichbleibenden LP (Bauernhaufen, Plünderer, Säbelbrüder) */
const HORDE = { oSB: 100, bPL: 110, zDA: 80 };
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
/* fertige Einheiten: ihre Formation steht im Volkspaket (UFORM, 10-fertig.js) */
Object.assign(FMX, UFORM);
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

const UCUT = ["bHR", "bMW", "bFW", "bST", "bKX", "bAP", "eFS", "eON", "eTW", "eKN", "eSN", "eGM", "zTB", "zGM", "zJS", "zKB", "zAL", "zSN", "zKR", "oLB", "oFT", "oHX", "oGA", "oTK", "hKS", "hMB", "hSG"];
(function () {
  for (const t in U) if (!U[t].king && !U[t].cre && !FMX[t]) FMX[t] = fmOf(t);
  for (const t of UCUT) {
    const f = U[t] && U[t].fac;
    if (f && RECF[f]) for (const k of Object.keys(RECF[f])) if (RECF[f][k] === t) delete RECF[f][k];
    delete U[t];
    delete FMX[t];
  }
})();
/* Kritische Treffer (0.18): diese Einheiten tauschen ihre Fähigkeit (im Volk doppelt vorhanden) gegen „Krit“ –
   Chance auf doppelten Schaden (CRITM in 21-combat.js). Die Formation bleibt (FMX steht schon fest). */
const CRITU = {
  bHZ: { crit: 0.2, drop: 'br' } /* Hetzreiter */,
  eKT: { crit: 0.2, drop: 'br' } /* Klingentänzer */,
  zPS: { crit: 0.2, drop: 'pike' } /* Pavesenschützen */,
  oHA: { crit: 0.2, drop: 'br' } /* Hauer */,
  hSI: { crit: 0.2, drop: 'hunt' } /* Silberklingen */
};
/* Namen der Krit-Einheiten für die Regeln */
const CRITL = () => Object.keys(CRITU).filter(t => U[t]).map(t => U[t].n).join(', ');
