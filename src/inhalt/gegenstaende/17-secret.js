/* Autobattler · Artefakt-Rezepte der Schmiede (früher „Geheimrezepte“; Florens, 2.12., 23:22: ≈ 40 Mischungen, Gerüchte +
   Rezeptbuch – seit 9.12., Auftrag A „Schmiede überarbeiten“, Multiple-Choice „40 Geheimrezepte + 9 neue“: **ohne Glück**).
   Ein Rezept ist eine ganz bestimmte Mischung: ein Werkstoff (Form) und genau diese Element-Steine, egal in welcher
   Reihenfolge. Sind alle Steine mindestens Güte SECQ, entsteht immer das Artefakt mit eigenem Namen und eigenen Fähigkeiten;
   sonst glühen die Steine nur auf und der Gegenstand wird wie gewohnt geschmiedet. Zufällige Artefakte gibt es nicht mehr.
   Technisch ist ein Rezept-Artefakt ein geschmiedeter Gegenstand mit Artefakt-Nummer SECA + Index
   (Kennung fx…!1xx, 17-forge.js): Werte wie die Mischung × SECF, dazu die Fähigkeiten aus SECRET, Name aus SECRET.
   Neue Rezepte: unten anhängen (Reihenfolge nicht ändern – der Index steckt in Kennungen).
   Gerüchte: Ereignis-Karten in 33-ev-geheim.js; Rezeptbuch: 49-secret-book.js. Doc claude/schmiede-rezepte.md. */
const SECQ = 2 /* Mindestgüte jedes Steins im Rezept */,
  SECA = 100,
  SECF = 1.5,
  SECAURA = 2.5;
/* [Form, Steine (Element-Kürzel), Name, Fähigkeiten]. Formen: k Waffe, t Rüstung, s Banner, a Talisman (Aura ×SECAURA).
   Keine drei gleichen Steine (die würden in der Fassung veredelt). */
const SECRET = [
  /* Waffen (Kristall) */
  ['k', 'zzx', 'Sturmsense des letzten Herbstes', { chain: 1, chF: 1.2, hunt: 8 }],
  ['k', 'ffaa', 'Blutglut', { burn: 1, ls: 1, lsF: 0.6, berserk: 1 }],
  ['k', 'iib', 'Frostzahn', { freeze: 1, haste: 0.25 }],
  ['k', 'ddv', 'Nachtfresser', { drain: 1, drN: 5, dread: 1, dcd: 1 }],
  ['k', 'llfz', 'Sonnenbrecher', { holy: 1, glare: 1, crit: 0.3 }],
  ['k', 'rrt', 'Bergspalter', { pierceM: 1, crush: 6, splash: 1 }],
  ['k', 'gcc', 'Klinge der verlorenen Stunde', { echo: 0.5, haste: 0.3, blink: 1 }],
  ['k', 'xya', 'Pestdorn des ewigen Kreises', { plague: 4, rg: 4, ls: 1, lsF: 0.4 }],
  ['k', 'fbz', 'Funkenflug', { chain: 1, chF: 0.8, jump: 1, haste: 0.2 }],
  ['k', 'vvg', 'Leerenseufzer', { dispel: 1, drain: 1, drN: 4, dodge: 0.2 }],
  ['k', 'ttr', 'Ankerklinge', { pull: 1, gravity: 1, steady: 1 }],
  ['k', 'iyl', 'Quellschwert', { mend: 6, rg: 5 }],
  ['k', 'dxg', 'Seelenschnitter', { soul: 1, dread: 1, dcd: 1.2, hunt: 6 }],
  ['k', 'abz', 'Rasender Funke', { berserk: 1, echo: 0.35, crit: 0.25 }],
  /* Rüstungen (Stein) */
  ['t', 'rri', 'Bollwerk der sieben Brücken', { shield: 1, steady: 1, rhalf: 1 }],
  ['t', 'yyl', 'Panzer des Lebensbaums', { rg: 6, rebirth: 1 }],
  ['t', 'cct', 'Harnisch der Wiederkehr', { rewind: 6, guard: 0.3 }],
  ['t', 'vvd', 'Schattenmantel des Nichts', { mist: 1, shade: 1, dodge: 0.3 }],
  ['t', 'lli', 'Spiegelpanzer', { glare: 1, guard: 0.4, holy: 1 }],
  ['t', 'ffr', 'Drachenschuppen', { imm: 1, burn: 1, rhalf: 1 }],
  ['t', 'xxd', 'Totenhemd', { deathB: 12, fear: 1, rebirth: 1 }],
  ['t', 'ggb', 'Gespensterhaut', { dodge: 0.4, mist: 1 }],
  ['t', 'aay', 'Blutbrünne', { ls: 1, lsF: 0.5, bloodP: 1, rg: 3 }],
  ['t', 'zzr', 'Gewitterplatte', { storm: 10, steady: 1 }],
  ['t', 'tti', 'Tiefseepanzer', { crush: 6, crD: 2, gravity: 1 }],
  ['t', 'bbc', 'Windharnisch', { haste: 0.3, dodge: 0.2, shade: 1 }],
  /* Banner (Silber) */
  ['s', 'llg', 'Banner der unsterblichen Legion', { holy: 1, revive: 1 }],
  ['s', 'ddx', 'Fahne des Schwarzen Todes', { fear: 1, dread: 1, dcd: 1.5, sap: 1 }],
  ['s', 'ffz', 'Flammenstandarte', { storm: 8, burn: 1 }],
  ['s', 'yyi', 'Grünes Banner der Quelle', { mend: 8, rg: 3 }],
  ['s', 'aad', 'Blutfahne', { bloodP: 1, berserk: 1 }],
  ['s', 'ccv', 'Banner der stillstehenden Zeit', { echo: 0.3, haste: 0.25, rewind: 5 }],
  ['s', 'rrl', 'Wappen des ewigen Walls', { steady: 1, shield: 1, holy: 1 }],
  ['s', 'ggx', 'Totenwimpel', { soul: 1, sap: 1 }],
  /* Talismane (Arkan): Aura ×SECAURA */
  ['a', 'ffdb', 'Herz des Vulkans', {}],
  ['a', 'iiyl', 'Träne der Mondgöttin', {}],
  ['a', 'rrtd', 'Stein der Ahnen', {}],
  ['a', 'bbzc', 'Feder des Sturmkönigs', {}],
  ['a', 'ddvg', 'Auge der Finsternis', {}],
  ['a', 'lyzc', 'Weltenkristall', {}],
  /* 9.12.: die benannten Artefakte der seltenen Steine (vorher Zufall mit seltenem Stein ab Güte 4) als feste Rezepte */
  ['a', 'lli', 'Sonnenkrone', { holy: 1, guard: 0.3 }],
  ['k', 'zzb', 'Donnerkeil der Alten', { chain: 1, chF: 1, stun: 1 }],
  ['t', 'yyr', 'Weltenbaumherz', { rg: 6, steady: 1, rebirth: 1 }],
  ['k', 'xxr', 'Sense des Fährmanns', { hunt: 8, soul: 1 }],
  ['s', 'ggd', 'Geisterlaterne', { dread: 1, dcd: 1.5, mist: 1 }],
  ['a', 'ttr', 'Abgrundanker', { gravity: 1, crush: 4 }],
  ['a', 'vvb', 'Leerenauge', { dispel: 1, drain: 1, drN: 3 }],
  ['a', 'ccb', 'Stundenglas der Ewigkeit', { rewind: 5, haste: 0.2 }],
  ['k', 'aai', 'Blutschwur', { ls: 1, lsF: 0.5, bloodP: 1 }]
].map(([w, e, n, tr], i) => ({ i, w, e: [...e].sort().join(''), n, tr }));

/* Geheimrezept zu Werkstoff + Element-Steinen (Index oder -1) */
function secretFind(w, es) {
  if (!w || !FORGE.form[w.k]) return -1;
  const key = es
    .map(st => RES[st.k].el)
    .sort()
    .join('');
  const S0 = SECRET.find(s => s.w === w.k && s.e === key);
  return S0 ? S0.i : -1;
}
/* beim Schmieden: { i, ok } oder null (kein Rezept); ok = alle Steine mindestens Güte SECQ */
function secretCheck(w, es) {
  const i = secretFind(w, es);
  return i < 0 ? null : { i, ok: es.every(st => stQ(st) >= SECQ) };
}
const isSecretArt = P => P && P.art >= SECA && SECRET[P.art - SECA];
/* Zutaten als Text, z. B. „Kristall + Blitz + Blitz + Tod“ */
const secretIng = s => [RES[s.w].n, ...[...s.e].map(e => EL[e].n)].join(' + ');
/* Gerücht: Form, Zahl der Steine und ein Stein (der seltenste) – mehr nicht */
function secretRumor(s) {
  const rare = [...s.e].find(isRareEl) || s.e[0];
  return `${SLN[FORGE.form[s.w].sl]} aus ${RES[s.w].n}, ${s.e.length} Element-Steine, darunter ${EL[rare].n}`;
}
