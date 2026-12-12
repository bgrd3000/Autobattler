/* Autobattler · Alchemie: gemeinsame Bausteine der Schmiede – für alle Völker gleich
   · ELS/essKey: Reihenfolge und Schlüssel von Element-Steinen; ALCMAX: höchstens so viele Element-Steine in einer Fassung
   · TRC/STN: Texte der Fähigkeiten und Werte (auch für Charaktere, Wesen und Gegenstände der Schmiede)
   · ESS1: Einzelstein als Fähigkeit (Charakter-Verzauberung, Pulverkammer III)
   · WESENREZ: feste Wesen-Rezepte – genau diese Element-Steine rufen im Reiter Magie ein Elementarwesen (18-magie.js)
   · WESENGLEICH: einfache Beschwörung – zwei gleiche Grundsteine rufen das Stufe-2-Wesen ihres Elements
   Die alten Rezept-Gegenstände, Talismane und Reliquien (ALCR, ALC, al…/ar…/tl…) sind am 10.12. entfernt; die Wesen-Rezepte
   stehen seitdem als feste Tabelle hier (claude/aufraeumen-code-stile.md); am 11.12. so neu geordnet, dass Steine und Name zusammenpassen. */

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
  dispel: () => 'Entzaubern: der erste Treffer nimmt dem Ziel alle Fähigkeiten aus Gegenständen, Steinen und Charakter – angeborene Fähigkeiten und Werte bleiben',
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

/* Einzelstein als Fähigkeit (Charakter-Verzauberung, Pulverkammer III) */
const ESS1 = {
  f: { burn: 1 },
  i: { freeze: 1 },
  b: { jump: 1 },
  r: { steady: 1 },
  d: { shade: 1, fear: 1 }
};

/* ── Wesen-Rezepte ──────────────────────────────────────────────────────────────────────────────────
   Schlüssel (essKey) → Elementarwesen (CREC-Schlüssel). Seit 12.12. ein Bannstein im Reiter Magie (18-magie.js, magWesen).
   11.12. (Florens: „unpassende Wesennamen bereinigen“, claude/wesen-namen.md): die Steine passen zum Wesen – jedes Mischwesen
   enthält seine beiden Grundelemente (CREC-Schlüssel) und einen passenden seltenen Stein, Stufe 3 zwei gleiche + einen seltenen. */
const WESENREZ = {
  /* Stufe 2 (dazu die einfache Beschwörung WESENGLEICH) */
  ib: 'b2', ir: 'i2', fff: 'f2', irr: 'r2', ddg: 'd2' /* Nachtmahr: Dunkelheit + Dunkelheit + Geist */,
  /* Mischwesen: zwei Grundelemente + seltener Stein */
  fig: 'fi' /* Nebelgeist: Feuer + Wasser + Geist */,
  fbz: 'fb' /* Feuerwirbel: Feuer + Luft + Blitz */,
  fry: 'fr' /* Lavagolem: Feuer + Erde + Leben */,
  fda: 'fd' /* Höllenhund: Feuer + Dunkelheit + Blut */,
  iby: 'ib' /* Sturmwolke: Wasser + Luft + Leben */,
  irt: 'ir' /* Schlammkoloss: Wasser + Erde + Tiefe */,
  idx: 'id' /* Moorgeist: Wasser + Dunkelheit + Tod */,
  brv: 'br' /* Windhose: Luft + Erde + Leere */,
  bdg: 'bd' /* Klagegeist: Luft + Dunkelheit + Geist */,
  rdx: 'rd' /* Gruftkoloss: Erde + Dunkelheit + Tod */,
  /* Stufe 3: zwei gleiche Grundsteine + seltener Stein */
  ffy: 'f3' /* Phönix */,
  bbz: 'b3' /* Sturmvogel */,
  iit: 'i3' /* Seeschlange */,
  rrc: 'r3' /* Berggigant */,
  ddx: 'd3' /* Schattendrache */,
  /* Stufe 3 aus zwei verschiedenen seltenen Steinen (Florens, 12.12.: „Mehr Wesen erschaffen.“) */
  ly: 'ly' /* Einhorn: Licht + Leben */,
  lz: 'lz' /* Donnervogel: Licht + Blitz */,
  xg: 'xg' /* Todesross: Tod + Geist */,
  tv: 'tv' /* Schlundwurm: Tiefe + Leere */,
  ya: 'ya' /* Riesenegel: Leben + Blut */,
  xa: 'xa' /* Blutwyvern: Tod + Blut */,
  lc: 'lc' /* Sonnensphinx: Licht + Zeit */,
  gv: 'gv' /* Leerenwandler: Geist + Leere */
};
/* Einfache Beschwörung (Florens, 11.12., claude/wesen-einfach.md): n gleiche Grundsteine → das Wesen der Stufe
   `stufe` ihres Elements (2× Feuer = Feuerelementar, 2× Wasser = Flutgolem …). Die festen Rezepte oben gehen vor;
   Seit 12.12. haben auch die seltenen Steine je ein Wesen der Stufe 2 (2× Licht = Lichthirsch …). */
const WESENGLEICH = { n: 2, stufe: 2 };
const wesenGleich = k =>
  k && k.length === WESENGLEICH.n && [...k].every(e => e === k[0]) && !WESENREZ[k] ? CREC[k[0] + WESENGLEICH.stufe] || null : null;
/* Elementarwesen zu einer Mischung (Schlüssel aus Element-Steinen) oder null */
const wesenVon = key => {
  const k = essKey(key);
  return k && WESENREZ[k] ? CREC[WESENREZ[k]] : wesenGleich(k);
};
/* Elementar-Charaktere: für jedes Volk. Keiner gleicht einem Volks-Charakter oder einer Einheit: jeder wirkt einen eigenen
   Schlachtfeldzauber (SPL in 16-magic.js) aus seinem Regiment heraus. Früher aus der alten Alchemie (ALC); die Schmiede gibt
   sie nicht – zurzeit kommt kein Weg im Spiel zu ihnen (offen, claude/aufraeumen-code-stile.md). */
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
/* Werte als Text: „+2 Angriff, −1 Initiative“ */
const stTxt = st =>
  Object.entries(st || {})
    .filter(([, v]) => v)
    .map(([k, v]) => `${v < 0 ? '−' : '+'}${String(Math.abs(v)).replace('.', ',')} ${STN[k]}`)
    .join(', ');
