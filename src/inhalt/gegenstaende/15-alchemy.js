/* Autobattler · Alchemie: Element-Steine kombinieren – für alle Völker gleich
   1–3 Element-Steine werden im Lager zusammengeführt. Heraus kommt
   · nach einem Rezept (ALC) ein Gegenstand mit genau einer Fähigkeit, ein Elementarwesen oder ein Charakter,
   · sonst ein Talisman mit eigenem Namen (TALN in 14-names.js): die kleinen Boni der Steine addiert (Feuer +1 Angriff, Wasser +6 LP …).
   Im Spiel steht nirgends, was ein Rezept ergibt – Spieler sollen es ausprobieren.
   Gegenstände sind Einträge in RELI/RS (12-items.js) und werden wie andere Gegenstände angelegt;
   ihre Fähigkeit (tr) liest der Kampf über UB(o) wie eine angeborene. */

/* Reihenfolge der Elemente in einem Rezept-Schlüssel (sortiert) */
const ELS = ['f', 'i', 'b', 'r', 'd', 'l', 'z', 'y', 'x', 'g', 't', 'v', 'c', 'a'];
const essKey = s =>
  [...(s || '')]
    .filter(e => ELS.includes(e))
    .sort((a, b) => ELS.indexOf(a) - ELS.indexOf(b))
    .join('');
const ALCMAX = 3;

/* ── Fähigkeiten (Merkmale): Text ─────────────────────────────────────────────────────────────── */
const TRC = {
  burn: () => 'Treffer setzen das Ziel in Brand',
  freeze: () => 'Treffer lassen das Ziel stillstehen (höchstens jeden 2. Treffer)',
  jump: () => 'Treffer springen zu 50 % auf einen weiteren Gegner über',
  chain: () => 'Blitzkette: Treffer springen auf zwei weitere Gegner (60 %)',
  root: () => 'Treffer fesseln das Ziel 2 s an den Boden',
  stun: () => 'Treffer betäuben (höchstens jeden 2. Zug)',
  splash: () => 'Flächenschaden: halber Schaden an Gegnern dicht beim Ziel',
  rg: v => `Regeneration: heilt sich jeden Zug um ${v} LP je Stern`,
  fear: () => 'Furcht: Gegner im Nahkampf müssen Mutproben bestehen',
  shade: () => 'Tarnung: erst auf 15 Schritt zu sehen',
  berserk: () => 'Raserei: stärker, je verwundeter, flieht nie',
  hunt: v => `Hetzjagd: +${v} Schaden gegen Verwundete`,
  crit: v => `Krit: ${Math.round(v * 100)} % Chance auf doppelten Schaden`,
  shield: () => 'Schildwehr: der erste Treffer verpufft',
  rhalf: () => 'Halber Fernkampfschaden',
  mist: () => 'Nebelleib: Fernkampf geht hindurch',
  imm: () => 'Unberührbar: Brand, Frost, Fesseln und Betäubung wirken nicht',
  rebirth: () => 'Wiedergeburt: steht einmal mit einem Drittel der LP wieder auf',
  pierceM: () => 'Nahkampf ignoriert Rüstung',
  blink: () => 'Sprung: taucht alle 7 s neben dem schwächsten Gegner auf',
  pull: () => 'Sog: zieht jeden Zug einen Gegner heran',
  steady: () => 'Standfest: lässt sich nicht wegstoßen',
  dread: () => 'Grauen: Getroffene müssen eine Mutprobe bestehen (höchstens alle 3 s)',
  dodge: v => `Wesenlos: weicht ${Math.round(v * 100)} % der Nahkampftreffer aus`,
  dispel: () => 'Entzaubern: der erste Treffer nimmt dem Ziel die Kraft seines Gegenstands',
  deathB: v => `Letzter Atem: beim Tod ${v} Schaden an allen Gegnern in Berührung`,
  haste: v => `Eile: greift ${Math.round(v * 100)} % schneller an`,
  mend: v => `Lebensquell: heilt jeden 2. Zug Verbündete im Umkreis von 12 um ${v}`,
  sap: () => 'Seelenraub: jedes vernichtete Regiment gibt der eigenen Seite Moral',
  echo: v => `Echo: ${Math.round(v * 100)} % Chance, sofort noch einmal zuzuschlagen`,
  glare: () => 'Gleißen: feindlicher Fernkampf auf das Regiment −2 Angriff',
  gravity: () => 'Schwere: Gegner in Berührung sind halb so schnell',
  ls: () => 'Lebensraub: heilt sich um ⅓ des Schadens',
  /* Meisterstücke: nur mit seltenen Steinen */
  holy: () => 'Heiliger Schein: Verbündete im Umkreis von 15 bestehen jede Mutprobe',
  storm: v => `Gewitter: jeden 3. Zug trifft ein Blitz den nächsten Gegner im Umkreis von 40 (${v} Schaden, ohne Rüstung)`,
  revive: () => 'Wiederkehr: Verbündete, die im Umkreis von 15 fallen, stehen einmal mit ¼ der LP wieder auf',
  plague: v => `Seuche: Getroffene verlieren 5 s lang jeden Zug ${v} LP; fällt ein Kranker, springt sie über`,
  soul: () => 'Seelenfang: das erste vernichtete Feindregiment steht als Geist auf deiner Seite wieder auf (⅓ LP)',
  crush: v => `Tiefendruck: Gegner im Umkreis von 12 haben ${v} Rüstung weniger`,
  drain: () => 'Leerenschlund: jeder Treffer stiehlt dem Ziel 1 Angriff (höchstens 3 je Ziel)',
  rewind: v => `Zeitschleife: fällt es, kehrt es einmal zu seinen LP von vor ${v} s zurück`,
  bloodP: () => 'Blutpakt: jedes vernichtete Feindregiment gibt +2 Angriff und heilt 10 LP'
};
const STN = { atk: 'Angriff', arm: 'Rüstung', hp: 'LP', ini: 'Initiative', spd: 'Tempo', ld: 'Standhaftigkeit', vis: 'Sicht' };

/* ── kleine Boni der einzelnen Steine (Talisman = Summe) ──────────────────────────────────────── */
const STONE = {
  f: { atk: 1 },
  i: { hp: 6 },
  b: { ini: 1 },
  r: { arm: 1 },
  d: { ld: 1 },
  l: { ld: 2, hp: 4 },
  z: { ini: 2, atk: 1 },
  y: { hp: 12 },
  x: { atk: 2 },
  g: { ld: 1, ini: 1 },
  t: { arm: 2 },
  v: { arm: 1, ld: 1 },
  c: { ini: 1, spd: 0.5 },
  a: { atk: 1, hp: 6 }
};
/* Einzelstein als Fähigkeit (Charakter-Verzauberung, Pulverkammer III) */
const ESS1 = {
  f: { burn: 1 },
  i: { freeze: 1 },
  b: { jump: 1 },
  r: { steady: 1 },
  d: { shade: 1, fear: 1 }
};

/* ── Rezepte ──────────────────────────────────────────────────────────────────────────────────── */
/* Ergebnisse mit ihrem Thema (Elemente, an die sie gebunden sind). Welche Mischung was ergibt, wird beim Laden
   mit fester Saat verteilt: thematisch (mindestens ein Stein des Themas steckt drin), aber ohne Muster –
   zwei gleiche Steine sind nicht immer ein Wesen, zwei seltene nicht immer ein Charakter.
   Höchstens ein seltener Stein je Rezept, damit jedes Rezept auch wirklich erreichbar ist.
   it: Gegenstand {n, ic, st, tr} · u: Elementarwesen (CREC-Schlüssel) · ch: Charakter (CHR-Schlüssel) */
const ALCR = [
  /* pw: 1 = einfach (nur aus einfachen Steinen), 2 = stark (braucht einen seltenen Stein) */
  ...['f2', 'i2', 'b2', 'r2', 'd2'].map(u => ({ th: u[0], u })),
  ...['f3', 'i3', 'b3', 'r3', 'd3'].map(u => ({ th: u[0], u, pw: 2 })),
  ...['fi', 'fb', 'fr', 'fd', 'ib', 'ir', 'id', 'br', 'bd', 'rd'].map(u => ({ th: u, u, pw: 2 })),
  { th: 'fi', it: { n: 'Dampfhelm', ic: 'cwisp', tr: { rhalf: 1 } } },
  { th: 'fr', pw: 2, it: { n: 'Magmahammer', ic: 'cgolem', tr: { pierceM: 1 } } },
  { th: 'fd', it: { n: 'Höllenbrand', ic: 'f', st: { atk: 1 }, tr: { burn: 1 } } },
  { th: 'fb', pw: 2, it: { n: 'Glutfächer', ic: 'f', tr: { splash: 1 } } },
  { th: 'ib', pw: 2, it: { n: 'Sturmglocke', ic: 'b', tr: { jump: 1 } } },
  { th: 'ir', it: { n: 'Quellstein', ic: 'i', tr: { rg: 2 } } },
  { th: 'id', it: { n: 'Moorlaterne', ic: 'd', tr: { root: 1 } } },
  { th: 'br', it: { n: 'Sandschleier', ic: 'ccloud', tr: { shade: 1 } } },
  { th: 'bd', pw: 2, it: { n: 'Nachtschwinge', ic: 'cwing', tr: { blink: 1 } } },
  { th: 'ir', it: { n: 'Wellenbrecher', ic: 'SI', tr: { shield: 1 } } },
  { th: 'rd', pw: 2, it: { n: 'Grabstein', ic: 'r', tr: { rebirth: 1 } } },
  { th: 'fd', pw: 2, it: { n: 'Schreckensmaske', ic: 'd', tr: { fear: 1 } } },
  { th: 'l', it: { n: 'Sonnenschwert', ic: 'LI', st: { atk: 1 }, tr: { crit: 0.2 } } },
  { th: 'l', it: { n: 'Heiliger Kelch', ic: 'KL', tr: { mend: 2 } } },
  { th: 'l', it: { n: 'Lichtschild', ic: 'SI', tr: { glare: 1 } } },
  { th: 'l', it: { n: 'Zwielichtmantel', ic: 'cwisp', tr: { dodge: 0.25 } } },
  { th: 'z', it: { n: 'Donnerklinge', ic: 'LI', tr: { chain: 1 } } },
  { th: 'z', it: { n: 'Gewitterhorn', ic: 'b', tr: { stun: 1 } } },
  { th: 'z', it: { n: 'Windläuferstiefel', ic: 'cwing', tr: { haste: 0.25 } } },
  { th: 'y', it: { n: 'Lebensquelle', ic: 'KL', tr: { rg: 4 } } },
  { th: 'y', it: { n: 'Wurzelharnisch', ic: 'ctree', st: { arm: 3, hp: 15 } } },
  { th: 'x', it: { n: 'Aschensense', ic: 'LI', tr: { hunt: 4 } } },
  { th: 'x', it: { n: 'Seelenkrug', ic: 'cserpent', tr: { sap: 1 } } },
  { th: 'x', it: { n: 'Totenkrone', ic: 'r', tr: { deathB: 8 } } },
  { th: 'g', it: { n: 'Geistermantel', ic: 'ccloud', tr: { mist: 1 } } },
  { th: 'g', it: { n: 'Spukmaske', ic: 'd', tr: { dread: 1 } } },
  { th: 't', it: { n: 'Ankerkette', ic: 'cgolem', tr: { gravity: 1 } } },
  { th: 't', it: { n: 'Mahlstromhorn', ic: 'i', tr: { pull: 1 } } },
  { th: 'v', it: { n: 'Leerenamulett', ic: 'KL', tr: { imm: 1 } } },
  { th: 'v', it: { n: 'Bannkreis', ic: 'MA', tr: { dispel: 1 } } },
  { th: 'c', it: { n: 'Zeitglas', ic: 'cwisp', tr: { echo: 0.3 } } },
  { th: 'c', it: { n: 'Uhrwerk', ic: 'cgolem', st: { ini: 3, spd: 1 } } },
  { th: 'a', it: { n: 'Blutklinge', ic: 'LI', tr: { ls: 1 } } },
  { th: 'a', it: { n: 'Berserkerhalsband', ic: 'cserpent', tr: { berserk: 1 } } },
  /* Meisterstücke: je seltenem Stein eine Fähigkeit, die es sonst nirgends gibt */
  { th: 'l', it: { n: 'Sonnenbanner', ic: 'LI', tr: { holy: 1 } } },
  { th: 'z', it: { n: 'Gewitterkrone', ic: 'b', tr: { storm: 5 } } },
  { th: 'y', it: { n: 'Saat des Lebensbaums', ic: 'ctree', tr: { revive: 1 } } },
  { th: 'x', it: { n: 'Pestbanner', ic: 'd', tr: { plague: 2 } } },
  { th: 'g', it: { n: 'Seelenfänger', ic: 'ccloud', tr: { soul: 1 } } },
  { th: 't', it: { n: 'Abgrundstein', ic: 'cgolem', tr: { crush: 2 } } },
  { th: 'v', it: { n: 'Leerenschlund', ic: 'MA', tr: { drain: 1 } } },
  { th: 'c', it: { n: 'Zeitschleife', ic: 'cwisp', tr: { rewind: 6 } } },
  { th: 'a', it: { n: 'Blutpakt', ic: 'cserpent', tr: { bloodP: 1 } } },
  ...[
    ['l', 'aLB'],
    ['z', 'aSR'],
    ['y', 'aDR'],
    ['x', 'aTB'],
    ['g', 'aGS'],
    ['t', 'aTW'],
    ['v', 'aLW'],
    ['c', 'aCH'],
    ['a', 'aBF']
  ].map(([th, ch]) => ({ th, ch }))
];
/* Elementar-Charaktere: für jedes Volk, nur über die Alchemie zu bekommen. Keiner gleicht einem Volks-Charakter oder
   einer Einheit: jeder wirkt einen eigenen Schlachtfeldzauber (SPL in 16-magic.js) aus seinem Regiment heraus. */
Object.assign(CHR, {
  aLB: { fac: '*', n: 'Sonnenorakel', rk: 2, need: [], ic: 'ic-KL', fx: { spell: 'sun' } },
  aSR: { fac: '*', n: 'Gewitterhexe', rk: 2, need: [], ic: 'ic-MA', fx: { spell: 'storm' } },
  aDR: { fac: '*', n: 'Hainmutter', rk: 2, need: [], ic: 'ic-KL', fx: { spell: 'grow' } },
  aTB: { fac: '*', n: 'Knochenkönig', rk: 2, need: [], ic: 'ic-MA', fx: { spell: 'reap' } },
  aGS: { fac: '*', n: 'Seelenhirte', rk: 2, need: [], ic: 'u-star', fx: { spell: 'haunt' } },
  aTW: { fac: '*', n: 'Abgrundrufer', rk: 2, need: [], ic: 'ic-SI', fx: { spell: 'quake' } },
  aLW: { fac: '*', n: 'Nichtsprecher', rk: 2, need: [], ic: 'ic-MA', fx: { spell: 'rift' } },
  aCH: { fac: '*', n: 'Stundenweber', rk: 2, need: [], ic: 'u-star', fx: { spell: 'stop' } },
  aBF: { fac: '*', n: 'Blutgräfin', rk: 2, need: [], ic: 'ic-HE', fx: { spell: 'blood' } }
});
/* Gegenstände der Rezepte und alle Talismane als RELI/RS-Einträge anlegen */
/* jede Mischung hat einen eigenen Namen (14-names.js); der Sammelname bleibt nur als Notnagel */
const talName = k => TALN[k] || 'Talisman: ' + [...k].map(e => EL[e].n).join(' · ');
const sumStones = k => {
  const st = {};
  for (const e of k) for (const s in STONE[e]) st[s] = +((st[s] || 0) + STONE[e][s]).toFixed(1);
  return st;
};
/* Ohne Rezept bleibt es schlicht: jeder gewöhnliche Element-Stein zählt je Sorte nur einmal (seltene voll),
   und das Ergebnis ist eine Güte niedriger (plainQ) – so schlägt keine Zufallsmischung ein Rezept */
const plainStones = els => {
    const k = [...els];
    return k.filter((e, i) => ESR.includes(e.toUpperCase()) || k.indexOf(e) === i);
  },
  plainQ = q => Math.max(2, (q || 3) - 1);
const stTxt = st =>
  Object.entries(st || {})
    .filter(([, v]) => v)
    .map(([k, v]) => `${v < 0 ? '−' : '+'}${String(Math.abs(v)).replace('.', ',')} ${STN[k]}`)
    .join(', ');
const itemTxt = (st, tr) =>
  [stTxt(st), ...Object.entries(tr || {}).map(([t, v]) => TRC[t](v))].filter(Boolean).join('; ');
function alcAll() {
  const out = [];
  for (let i = 0; i < ELS.length; i++) {
    out.push(ELS[i]);
    for (let j = i; j < ELS.length; j++) {
      out.push(ELS[i] + ELS[j]);
      for (let m = j; m < ELS.length; m++) out.push(ELS[i] + ELS[j] + ELS[m]);
    }
  }
  return out;
}
/* Verteilung der Ergebnisse auf Mischungen (feste Saat – für alle Spieler und den Server gleich) */
const ALC = {};
(function () {
  let seed = 20261127;
  const RNG = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296,
    rare = e => !'fibrd'.includes(e),
    keys = alcAll().filter(k => k.length >= 2 && [...k].filter(rare).length <= 1),
    used = new Set(),
    order = ALCR.map(r => ({ r, o: RNG() }))
      .sort((x, y) => x.o - y.o)
      .map(x => x.r);
  for (const R of order) {
    const th = [...R.th],
      rt = th.find(rare),
      fit = k => !used.has(k) && (rt ? k.includes(rt) : th.some(e => k.includes(e))),
      base = keys.filter(k => fit(k) && ![...k].some(rare)),
      withR = keys.filter(k => fit(k) && [...k].some(rare)),
      pool = rt || R.pw === 2 ? withR : base;
    if (!pool.length) continue;
    const k = pool[Math.floor(RNG() * pool.length)];
    used.add(k);
    ALC[k] = R.u ? { u: R.u } : R.ch ? { ch: R.ch } : { it: R.it };
  }
})();
/* Seltene Steine ergeben (fast) immer etwas Besonderes: Mischungen mit einem seltenen Stein ohne eigenes Rezept
   werden zu Reliquien des Elements – eine Kraft aus RAREF (je Mischung fest gewählt) plus die kleinen Boni der Steine.
   Der Platz folgt der Kraft: Waffen- und Rüstungskräfte für Regimenter, Bannerkräfte als Banner, sonst Artefakt. */
const RAREF = {
  l: { p: 'Sonnen', tr: [{ glare: 1 }, { mend: 1 }, { dodge: 0.15 }] },
  z: { p: 'Donner', tr: [{ chain: 1 }, { stun: 1 }, { haste: 0.2 }] },
  y: { p: 'Lebens', tr: [{ rg: 2 }, { mend: 1 }] },
  x: { p: 'Toten', tr: [{ sap: 1 }, { deathB: 6 }, { hunt: 3 }] },
  g: { p: 'Geister', tr: [{ mist: 1 }, { dread: 1 }] },
  t: { p: 'Tiefen', tr: [{ pull: 1 }, { gravity: 1 }] },
  v: { p: 'Leeren', tr: [{ imm: 1 }, { dispel: 1 }] },
  c: { p: 'Zeit', tr: [{ echo: 0.2 }, { haste: 0.2 }] },
  a: { p: 'Blut', tr: [{ ls: 1 }, { berserk: 1 }] }
};
/* Platz und Name je Kraft (Waffen und Rüstungen der Regimenter in der Mehrzahl) */
const RARESL = {
  w: ['chain', 'stun', 'haste', 'hunt', 'echo', 'ls', 'berserk'],
  r: ['glare', 'dodge', 'rg', 'mist', 'imm', 'gravity', 'deathB', 'mend'],
  b: ['sap', 'dread', 'pull', 'dispel']
};
const RARENM = { w: 'waffen', r: 'harnische', b: 'standarte', a: 'reliquie' },
  RAREG = { w: 'pl', r: 'pl', b: 'f', a: 'f' };
/* fester Wert je Schlüssel (für die Wahl der Kraft) */
const keyHash = k => [...k].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
function rareRelic(k) {
  const e = [...k].find(x => RAREF[x]);
  if (!e) return null;
  const F = RAREF[e],
    tr = F.tr[keyHash(k) % F.tr.length],
    t = Object.keys(tr)[0],
    sl = Object.keys(RARESL).find(s => RARESL[s].includes(t)) || 'a';
  return { e, tr, sl, n: F.p + RARENM[sl], g: RAREG[sl] };
}
(function () {
  for (const k of alcAll()) {
    const R = ALC[k];
    const RR = !R && rareRelic(k);
    if (RR) {
      const id = 'ar' + k,
        st = sumStones(k),
        /* übrige Steine: alle außer einem Stein des Reliquien-Elements (ein zweiter gleicher zählt mit) */
        rest = [...k];
      rest.splice(rest.indexOf(RR.e), 1);
      RELI[id] = {
        /* die übrigen Steine geben Beiwort und Beinamen: „Glühende Donnerwaffen der Gezeiten“ */
        n: nameMod(RR.n, RR.g, rest),
        ic: RR.e,
        c: EL[RR.e].c,
        d: itemTxt(st, RR.tr),
        tr: RR.tr,
        sl: RR.sl,
        alc: 1,
        rare: 1
      };
      RS[id] = st;
      continue;
    }
    if (R && R.it) {
      const id = 'al' + k;
      RELI[id] = { n: R.it.n, ic: R.it.ic, c: EL[k[0]].c, d: itemTxt(R.it.st, R.it.tr), tr: R.it.tr || {}, alc: 1 };
      RS[id] = { ...(R.it.st || {}) };
    } else if (!R) {
      const id = 'tl' + k,
        st = sumStones(plainStones(k));
      RELI[id] = { n: talName(k), ic: k[0], c: EL[k[0]].c, d: stTxt(st), tr: {}, alc: 1, tal: 1 };
      RS[id] = st;
    }
  }
})();
/* Ergebnis einer Kombination (Schlüssel aus 1–3 Elementen) */
function alcResult(key) {
  const k = essKey(key);
  if (!k || k.length > ALCMAX) return null;
  const R = ALC[k];
  if (R && R.u) return { type: 'u', t: CREC[R.u], k };
  if (R && R.ch) return { type: 'ch', c: R.ch, k };
  return { type: 'rel', r: (R && R.it ? 'al' : RELI['ar' + k] ? 'ar' : 'tl') + k, k };
}
