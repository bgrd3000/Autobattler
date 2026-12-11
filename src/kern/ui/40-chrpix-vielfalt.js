/* Autobattler · Vielfalt der Charakterbilder (Florens, 6.12., Multiple-Choice „Zufällig je Charakter“).
   Jeder Charakter bekommt passend zu Volk und Rolle eine feste Mischung aus den Bausteinen (40-chrpix-art.js,
   40-chrpix-teile.js): Kopf, Haar, Bart, Kopfbedeckung, Rumpf, Waffe und bis zu zwei Zeichen (Narbe, Ohrring …).
   Fest heißt: derselbe Charakter (Schlüssel c und, wo bekannt, seine Kennung im Heer) sieht immer gleich aus.
   Benannte Helden und Charaktere mit eigenen Zügen (CPX_OWN) bleiben unverändert.
   Neue Teile: in die passenden Listen von CPX_VIEL eintragen; ein Eintrag null heißt „ohne“. Die erste Stelle jeder Liste
   ist der bisherige Standard und kommt etwas häufiger. */
const CPX_VIEL = {
  /* Köpfe je Volk und Geschlecht */
  head: {
    '*': { m: ['headMan', 'headMan', 'headOld', 'headYoung', 'headGaunt', 'headBroad'], w: ['headWoman', 'headWoman', 'headYoung', 'headMan'] },
    ba: { m: ['headMan', 'headBroad', 'headOld', 'headGaunt', 'headYoung'], w: ['headWoman', 'headWoman', 'headYoung'] },
    or: { m: ['headOrc', 'headOrc', 'headOrcOld', 'headGoblin'], w: ['headOrc', 'headGoblin'] },
    zw: { m: ['headDwarf', 'headDwarf', 'headDwarfOld'], w: ['headDwarf'] },
    he: { m: ['headElf'], w: ['headElfW', 'headElfW', 'headElf'] },
    de: { m: ['headElf'], w: ['headElfW', 'headElfW', 'headElf'] }
  },
  hair: {
    '*': { m: ['hairShort', 'hairShort', 'hairSide', 'hairBowl', 'hairReceding', 'hairShaved', 'hairCurly', 'hairWild', null], w: ['hairLong', 'hairLongW', 'hairBraids', 'hairBun', 'hairCurly'] },
    ba: { m: ['hairLong', 'hairLong', 'hairBraids', 'hairWild', 'hairMohawk', 'hairTopknot', 'hairDread', 'hairShaved'], w: ['hairLong', 'hairLongW', 'hairBraids', 'hairWild'] },
    or: { m: [null, null, 'hairMohawk', 'hairTopknot'], w: ['hairMohawk', 'hairBraids', 'hairTopknot'] },
    zw: { m: [null, 'hairReceding', 'hairShaved'], w: ['hairBraids', 'hairBun', 'hairLong'] },
    he: { m: ['hairElf'], w: ['hairElfW', 'hairElfW', 'hairElf', 'hairBun'] },
    de: { m: ['hairElf', 'hairElf', 'hairTopknot'], w: ['hairElfW', 'hairElf', 'hairTopknot'] }
  },
  /* Bärte nur für Männer, nicht für Elfen und Orks */
  beard: {
    '*': [null, null, 'beardShort', 'beardGoatee', 'beardMustache', 'beardHandlebar', 'beardChops', 'beardStubble', 'beardBarb'],
    ba: ['beardBarb', 'beardBarb', 'beardForked', 'beardBraided', 'beardChops', 'beardShort', null],
    zw: ['beardDwarf', 'beardDwarf', 'beardBraided', 'beardHuge', 'beardForked'],
    alt: ['beardWizard', 'beardDwarf', 'beardShort', 'beardGoatee']
  },
  /* Kopfbedeckung je Rolle; 'helm' = Helm des Volkes */
  hat: {
    helm: {
      /* Helme je Volk aus 40-chrpix-helme.js (Florens, 10.12.: „mehr helm optionen“) */
      '*': ['helmZw', 'helmNasal', 'helmKettle', 'helmSallet', 'helmMorion', 'helmCoif', 'helmBarbute', 'helmCrest', 'helmFeder', 'helmFeder'],
      ba: ['helmBa', 'helmBa', 'helmHorned', 'helmWinged', 'helmNasal', null, 'bandana', 'headband', 'helmBaMaske', 'helmBaStier', 'helmBaStier'],
      or: ['helmOr', 'helmOr', 'helmSpiked', 'capLeather', 'helmSkull', 'helmOrHauer', 'helmOrHauer', 'helmOrKeiler'],
      zw: ['helmZw', 'helmZw', 'helmHorned', 'helmNasal', 'helmKettle', 'capLeather', 'helmZwHorn', 'helmZwHorn', 'helmZwEisen', 'helmZwRune'],
      de: ['helmDe', 'helmDe', 'helmSkull', 'helmCrest', null, 'helmDeMaske', 'helmDeDrache', 'helmDeDrache'],
      /* Hochelfen (Florens, 10.12.: „hohe helme“): hohe Helme vor dem Barett */
      /* 22:32 Seegarde-Vorlage: der hohe Silberhelm ist der Standard der Krieger */
      /* 11.12.: „Es fehlt noch der typische konische Elfenhelm und seine Varianten“ – Kegelhelm (huete_selten.py), geschlossener Mandelhelm nach seinem Foto */
      he: ['helmHeKegel', 'helmHeKegel', 'helmHeMandel', 'helmHeMandel', 'helmHeKegelBusch', 'helmHeKegelFluegel', 'helmHeSee', 'helmHeSee', 'helmHeKamm', 'helmHeSchwan', 'helmHeLoewe', 'beret', 'helmWinged'],
      sr: [null, 'helmSrFeder'],
      mb: [null, 'helmMbRost', 'helmMbRost']
    },
    general: {
      '*': ['crown', 'crown', 'crownSpiked', 'laurel', 'helmCrest', 'helmWinged', 'helmFeder'],
      or: ['helmOr', 'helmSpiked', 'helmSkull', 'helmOrHauer'],
      de: ['helmDeHexer', 'helmDeHexer', 'crownSpiked', 'helmDe', 'helmDeDrache'],
      zw: ['crown', 'helmZwKrone', 'helmZwKrone', 'helmZwRune'],
      he: ['helmHeArkan', 'helmHeArkan', 'helmHeArkan', 'helmHeKamm', 'helmHeSchwan', 'helmHeKegelFluegel', 'helmHeKegelBusch'],
      ba: ['crown', 'helmBaStier', 'helmBaMaske'],
      sr: ['crown', 'helmSrFeder'],
      mb: ['crown', 'helmMbRost']
    },
    robe: { '*': ['hoodSamt', 'hood', 'turban', 'headband', 'circlet', null], w: ['hoodSamt', 'circlet', 'tiara', 'headband'], priest: ['hood', 'crownThorn', 'headband', 'circlet'] },
    /* Magier und Priester der Elfen nach Florens' Vorlagen (10.12., 22:30): hohe Helme statt Kapuze */
    volk: {
      he: { m: ['helmHeArkan', 'helmHeArkan', 'helmHeArkan', 'circlet', 'hoodSamt'], w: ['helmHeDiadem', 'helmHeDiadem', 'helmHeArkan', 'circlet'] },
      de: { m: ['helmDeHexer', 'helmDeHexer', 'helmDeHexer', 'hoodSamt', 'circlet'], w: ['helmDeHexer', 'helmHeDiadem', 'hoodSamt', 'circlet'] }
    },
    scout: ['hood', 'hood', 'hatWide', 'bandana', 'capSoft'],
    gunner: ['hat', 'hatWide', 'hatTricorn', 'capSoft', 'helmMorion', 'helmKettle', 'helmFeder'],
    beast: ['furHood', 'furHood', 'helmHorned', 'bandana', null],
    captain: [null, 'capSoft', 'hatWide', 'helmKettle', 'helmNasal', 'headband', 'helmFeder']
  },
  body: {
    bodyArmor: {
      '*': ['bodyArmor', 'bodyChain', 'bodyScale', 'bodyTabard', 'bodyBrigandine', 'bodyPlate', 'bodyMantle'],
      zw: ['bodyArmor', 'bodyPlate', 'bodyScale', 'bodyChain', 'bodyBrigandine'],
      or: ['bodyArmor', 'bodyLeather', 'bodyScale', 'bodyBones', 'bodyRags'],
      de: ['bodyArmor', 'bodyScale', 'bodyMantle', 'bodyBones']
    },
    bodyFur: { '*': ['bodyFur', 'bodyFur', 'bodyLeather', 'bodyFurCollar', 'bodyChain', 'bodyRags'] },
    bodyRobe: { '*': ['bodyRobe', 'bodyRobe', 'bodyMonk', 'bodyMantle', 'bodyNoble'] },
    bodyLands: { '*': ['bodyLands', 'bodyLands', 'bodyNoble', 'bodyTabard', 'bodyPlate'], he: ['bodySee', 'bodySee', 'bodySee', 'bodyLands', 'bodyPlate'] },
    mage: ['bodyMagier', 'bodyMagier', 'bodyMagier', 'bodyRobe'],
    captain: ['bodyNoble', 'bodyMantle', 'bodyLeather', 'bodyBrigandine']
  },
  gear: {
    warrior: { '*': ['sword', 'sword', 'mace', 'morningstar', 'flail', 'greatsword', 'dagger'], zw: ['axe', 'axe', 'hammer', 'pick', 'mace'], or: ['axe', 'cleaver', 'mace', 'morningstar'], ba: ['axe', 'axe', 'greatsword', 'flail', 'sword'], de: ['sword', 'dagger', 'scythe', 'flail'], he: ['sword', 'greatsword', 'halberd'] },
    guard: ['spear', 'spear', 'halberd', 'trident', 'mace'],
    mage: { '*': ['staff', 'staff', 'wand', 'book'], de: ['staff', 'skullStaff', 'wand', 'book'] },
    priest: ['staff', 'book', 'lantern', 'mace', 'potion'],
    gunner: { '*': ['gun', 'gun', 'crossbow', 'bow'], he: ['bow', 'bow', 'crossbow'] },
    scout: ['bow', 'crossbow', 'dagger', 'spyglass', 'torch'],
    beast: { '*': ['axe', 'warhorn', 'spear', 'totem'], or: ['totem', 'cleaver', 'warhorn'] },
    tinker: ['hammer', 'pick', 'lantern', 'potion'],
    general: { '*': ['sword', 'sword', 'greatsword', 'mace'], or: ['axe', 'cleaver', 'morningstar'] },
    captain: ['sword', 'dagger', 'mace', 'spyglass']
  },
  /* bis zu zwei Zeichen je Charakter */
  x: {
    '*': ['earring', 'necklace', 'scar', 'monocle', 'pipe', 'cheekScar', 'amulet', 'eyepatch'],
    ba: ['warpaint', 'woad', 'earring', 'necklace', 'skullPauldron', 'hairFeathers', 'scar', 'cheekScar'],
    or: ['warpaint', 'tusks', 'skullPauldron', 'chainNeck', 'eyepatch', 'scar', 'earring'],
    zw: ['pipe', 'necklace', 'goggles', 'eyepatch', 'scar'],
    de: ['tattoo', 'earring', 'skullPauldron', 'halfMask', 'necklace', 'kragenDe', 'kragenDe'],
    he: ['earring', 'amulet', 'necklace', 'hairFeathers', 'monocle', 'schulterGold', 'schulterGold'],
    gr: ['eyesGlow', 'skullPauldron', 'chainNeck'],
    mb: ['eyepatch', 'bandage', 'chainNeck', 'skullPauldron'],
    mage: ['eyesGlow', 'amulet', 'tattoo'] /* Augenbinde nur noch im Baukasten: im Bild ein Balken (Florens 10.12.) */
  }
};
/* fester Zufall aus einem Text (FNV-1a), Folge mit xorshift */
function cpxRng(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return ((h >>> 0) % 100000) / 100000;
  };
}
/* Liste je Volk: eigener Eintrag oder '*' */
const cpxFor = (t, fc) => (Array.isArray(t) ? t : t[fc] || t['*']);
/* Bauteile p (aus cpxParts) abwandeln; rnd = fester Zufall des Charakters */
function cpxVary(p, fc, role, sex, rnd) {
  const V = CPX_VIEL,
    pick = L => (L && L.length ? L[Math.floor(rnd() * L.length)] : undefined),
    has = k => k == null || CPX_ART[k],
    set = (slot, L) => {
      const v = pick(L);
      if (v !== undefined && has(v)) p[slot] = v;
    },
    robe = role === 'mage' || role === 'priest' || role === 'scout';
  if (V.head[fc]) set('head', V.head[fc][sex]);
  else if (p.head === 'headMan') set('head', V.head['*'][sex]);
  const hr = V.hair[fc] || (p.hair !== null || sex === 'w' ? V.hair['*'] : null);
  if (hr) set('hair', hr[sex]);
  if (sex === 'm' && fc !== 'he' && fc !== 'de' && fc !== 'or') {
    const old = (role === 'mage' || role === 'priest') && rnd() < 0.5;
    set('beard', old ? V.beard.alt : V.beard[fc] || V.beard['*']);
  }
  /* Kopfbedeckung: nur tauschen, was zur Rolle gehört */
  const H = V.hat;
  if (role === 'general') set('hat', cpxFor(H.general, fc));
  else if ((role === 'mage' || role === 'priest') && H.volk[fc]) set('hat', H.volk[fc][sex]);
  else if (role === 'mage' || role === 'priest') set('hat', role === 'priest' ? H.robe.priest : sex === 'w' ? H.robe.w : H.robe['*']);
  else if (role === 'scout') set('hat', H.scout);
  else if (role === 'gunner' || role === 'tinker') set('hat', H.gunner);
  else if (role === 'beast') set('hat', H.beast);
  else if (role === 'captain') set('hat', H.captain);
  else set('hat', cpxFor(H.helm, fc));
  /* Rumpf: innerhalb seiner Art (Rüstung bleibt Rüstung, Robe bleibt Robe) */
  if (role === 'captain') set('body', V.body.captain);
  else if (role === 'mage') set('body', V.body.mage);
  else if (V.body[p.body]) set('body', cpxFor(V.body[p.body], fc));
  /* Gerät: Banner bleibt Banner */
  const G = V.gear[role === 'banner' ? '' : role];
  if (G) set('gear', cpxFor(G, fc));
  /* Zeichen: halbe Chance keins, sonst eins oder zwei */
  const xs = [...cpxFor(V.x, fc), ...(robe ? V.x.mage : [])].filter(k => CPX_ART[k]),
    n = rnd() < 0.5 ? 0 : rnd() < 0.7 ? 1 : 2;
  p.x = [];
  for (let i = 0; i < n; i++) {
    const k = pick(xs);
    if (k && !p.x.includes(k)) p.x.push(k);
  }
  p.shade = cpxSchatten(p.hat) || ['helmZw', 'helmBa', 'helmDe', 'helmHe', 'furHood', 'hat', 'helmKettle', 'helmNasal', 'helmHorned', 'helmWinged', 'helmCoif', 'helmSallet', 'helmMorion', 'helmSpiked', 'helmCrest', 'hatWide', 'hatTricorn', 'capLeather', 'helmBarbute'].includes(p.hat);
}
