/* Autobattler · Dunkelelfen: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('de', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Dunkelelfen', g: 'der Dunkelelfen', d: 'den Dunkelelfen', a: 'die Dunkelelfen', pl: true },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { eHA: 'B', eSV: 'D', eUP: 'I' },
  einzigartig: 'eUP',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { eKS: 'n', eKT: 'u', eSZ: 'p', ePG: 'k', eAR: 'c', eSL: 't' },
  /* Charaktere (14-chars.js): rk Rang (1 Unteroffizier, 2 Held/Spezialist, 3 General), need Rezept, fx Wirkung je Stufe */
  charaktere: {
    eLO: { fac: 'de', n: 'Schattenwächterin', rk: 1, need: ['h', 't'], ic: 'ic-SI', fx: { arm: 1 } },
    eZA: { fac: 'de', n: 'Hexenzauberin', rk: 2, need: ['a', 'p'], ic: 'ic-MA', fx: { bolt: 2 } },
    eHR: { fac: 'de', n: 'Klingenschwester', rk: 2, need: ['l', 's'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
    eSE: { fac: 'de', n: 'Blutseherin', rk: 2, need: ['s', 'u'], ic: 'u-star', fx: { rward: 1, vis: 1 } },
    eST: { fac: 'de', n: 'Schattenfürstin', rk: 3, gen: 1, need: ['s', 'a'], ic: 'ic-GE', fx: { aura: 1 } }
  },
  /* Helden (33-heroes.js): hf Volk, base Charakter als Vorlage, fx Wirkung, art eigenes Artefakt */
  helden: {
    /* Dunkelelfen */
    hDE1: { hf: 'de', base: 'eLO', rk: 1, n: 'Syreth Nachtdorn', ti: 'Wächterin der Schatten', fx: { arm: 2, tr: { shade: 1 } }, art: ['xDE1', 'Nachtdornmantel', { arm: 2, ini: 1 }, null, 'SI', '#8a6bb8'], lore: 'Man hört sie nie. Man sieht nur, wo sie war.' },
    hDE2: { hf: 'de', base: 'eZA', rk: 2, n: 'Malvessa die Kalte', ti: 'Eishexe von Karond', fx: { bolt: 3, tr: { freeze: 1 } }, art: ['xDE2', 'Eisherzsplitter', { hp: 6, atk: 2 }, null, 'MA', '#9fd8ff'], lore: 'Ihr Herz schlägt einmal im Winter.' },
    hDE3: { hf: 'de', base: 'eST', rk: 3, gen: 1, n: 'Ilvaris Blutmond', ti: 'Hohepriesterin des Mordes', fx: { aura: 2, tr: { bloodP: 1 } }, art: ['xDE3', 'Blutmonddolch', { atk: 3, ini: 2 }, null, 'LI', '#b0203a'], lore: 'Jedes Opfer nährt den roten Mond – und ihre Klingen.' }
  },
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Dunkelelfen */
    xDE1: { dodge: 0.2 } /* Nachtdornmantel */,
    xDE2: { shield: 1 } /* Eisherzsplitter */,
    xDE3: { ls: 1, lsF: 0.35 } /* Blutmonddolch */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    de_klinge: { fac: 'de', n: 'Schattenklinge', d: 'Regiment: 10 % Krit', fx: { tr: { crit: 0.1 } } },
    de_jagd: { fac: 'de', n: 'Sklavenjäger', d: 'nach jedem Sieg 10 % der gefallenen Gegner als Rekruten', eco: 'preyRek', v: 0.1, ok: () => typeof rekOn === 'function' && rekOn() },
    de_schatten: { fac: 'de', n: 'Schattenhändlerin', d: 'nach jedem Sieg 1 Dunkelheit-Grundstein (Güte 2)', eco: 'winEl', v: 'D' }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    ueberfall: {
    fac: 'de',
    ic: 'b-eye',
    place: 'linie',
    n: 'Blitzüberfall',
    d: 'Reiter, leichte Truppen und Flieger fallen sofort über Schützen und Gerät her, das Fußvolk greift ohne Zögern an. Das ganze Heer ist in den ersten 15 s um 15 % schneller.',
    fit: R => svOk(R.cav + R.fly + R.light >= 2, 2 + R.cav + R.fly + R.light / 2, `${R.cav + R.fly + R.light} schnelle Regimenter für den Überfall`, 'braucht 2 Reiter-, Flieger- oder leichte Regimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'cav' || (r === 'skir' && ROLE[u.t] === 'leicht')) return 'hunt';
      if (r === 'line' || r === 'pike' || r === 'mon') return 'line';
      return null;
    },
    spd: () => (CTX.t < 15 ? 1.15 : 1)
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* schnelle Truppen auf Schützen und Gerät, Fußvolk greift an */
    ueberfall: () =>
    [38, 62].map(x => SB.ft(x, 44) + SB.arr(x, 41, x, 16)).join('') +
    SB.cav(12, 46) + SB.arc(12, 43, 2, 14, 16, 6) + SB.cav(88, 46) + SB.arc(88, 43, 98, 14, 84, 6)
  },
  /* Mischung des KI-Heers nach Truppenart (32-ai.js) */
  kimix: { linie: 0.25, fern: 0.3, reiter: 0.35, spezial: 0.1 } /* 9.12.: Plänkler + leichte Reiterei */,
  /* Namen für den Erzfeind dieses Volkes (33-glory.js) */
  erzfeindnamen: ['Nyssara', 'Morriss', 'Sythra', 'Kaelruh'],
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Ah. Frisches Fleisch für die Sklavenmärkte.', 'Ich habe Gift in eure Brunnen geben lassen. Scherz. Vielleicht.'],
    unit: [(n, v) => `Meine ${n} ${v} – und flüstern dabei eure Namen.`, (n, v) => `Habt ihr je meine ${n} gesehen? Sie ${v}. Lautlos.`],
    it: [n => `${n} – geschmiedet in der Dunkelheit, gekühlt in Tränen.`],
    won: ['Eure Gefangenen vom letzten Mal dienen mir noch. Einige singen sogar.'],
    lost: ['Euer letzter Sieg hat mich drei Offiziere gekostet. Ich habe sie selbst hingerichtet.'],
    taunt: ['Ketten für alle!', 'Lasst einige leben.'],
    bye: ['Schlaft gut. Solange ihr noch könnt.', 'Ich freue mich auf eure Schreie.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Dunkelelfen. Ich halte meinen Rücken frei, wenn ihr in der Nähe seid.', 'Eure Grausamkeit ist berühmt. Meine Geduld nicht.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Wie rührend. Ihr glaubt, ihr hättet eine Wahl.', 'Ich habe Klügere als euch in Ketten gelegt.', 'Eure Angst schmeckt süß. Ich koste sie schon von hier.'],
    unit: (n, v) => `Meine ${n} ${v}. Langsam. Mit Genuss.`,
    it: n => `Ihr bewundert ${n}? Bald liegt es an eurer Kehle.`,
    won: 'Erinnert ihr euch an eure letzte Niederlage? Ich schon. Gern.',
    lost: 'Euer letzter Sieg war ein Versehen. Ich habe den Schuldigen schon gehäutet.',
    taunt: ['Keine Gnade.', 'Fangt mir ein paar lebend.', 'Wie zerbrechlich sie aussehen.']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Hexenkönigin Morathiel', 'Fürst Vaelrith der Kalte'], a: 'xBde' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['Schweigend, wie Schatten.', 'Sie werden uns nicht kommen hören.'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    eNM: ['#cfd8ff', 'moon'],
    eHR: ['#e03080', 'flame'],
    eAT: ['#8a80a0', 'feather'],
    eSA: ['#a040c0', 'shield'],
    eKE: ['#f07a20', 'flame'],
    eBS: ['#d08a3a', 'horn']
  },
  /* Farben der Helden-Bilder (40-chrpix.js): sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
  heldfarben: { sk: '#c8c4d8', hr: '#1c1824', mt: '#7c7a8c', cl: '#4a1a40', fur: '#2c2034', ac: '#a8243c', ey: '#ff2a3a' },
  /* Farben der Figuren auf dem Feld (48-gfx-figures.js) */
  figurfarben: { sk: '#cfc6dc', hr: '#ece8f2', mt: '#b8903f', fur: '#2c2034', wood: '#3a2c2a', horse: '#5a3424', crest: '#3a1840' },
  /* Gestalt der Figuren auf dem Feld (48-gfx-folk.js): Größe sc, Schulterbreite sw, Rumpftiefe sd */
  figurmass: { sc: 0.97, sw: 0.74, sd: 0.44 },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'elf',
    /* feine Gestalt im PC-Streifen (42-tabscene-figuren.js): Klingenhelm mit Flossen, Kapuze, lange dunkle Robe */
    gestalt: 'dunkelelf',
    metal: '#4a4a5e',
    cloak: '#1a1426',
    plume: '#8a3aa8',
    skin: '#cbb8d8',
    hair: '#e8e2f0',
    flag: ['#4a2a6a', '#c8ccd8'],
    cloth: ['#3a2450', '#2a2a44', '#4a2f5a', '#33304a'],
    helm: '#3a3a4e',
    wood: ['#1e1a2a', '#2a2438'],
    sky: ['#0e0c1c', '#161228', '#221a38', '#2e2046', '#3c2852', '#4a305a'],
    tent: 'dark',
    tc: ['#2a2040', '#6a4a9a', '#0e0a18']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#6a4a9a',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    kristall: [
      [6, 0, 2, 9, '#b07cff'], [6, 0, 1, 7, '#e0c8ff'], [3, 3, 2, 6, '#8a5ad8'], [10, 2, 2, 7, '#8a5ad8'], [10, 2, 1, 4, '#c8a8ff'],
      [1, 6, 2, 3, '#6a3ab0'], [2, 9, 11, 2, '#2a2040'], [7, 0, 1, 1, '#fff', 'fl a'], [11, 3, 1, 1, '#fff', 'fl b']
    ],
    kette: [
      [0, 1, 3, 2, '#8a8a9a'], [2, 2, 1, 1, '#2a2a34'], [3, 3, 3, 2, '#9a9aaa'], [6, 5, 3, 2, '#8a8a9a'], [8, 6, 1, 1, '#2a2a34'],
      [9, 7, 3, 2, '#9a9aaa'], [12, 9, 3, 2, '#8a8a9a'], [13, 11, 1, 2, '#6a2a3a'], [12, 13, 3, 1, '#6a2a3a']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* violetter Kristall, der pulsiert, Ketten an der Wand */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.54),
      p = 0.5 + 0.5 * Math.sin(t * 2.2);
    bglow(g, x + 2, gy - 6, 14, 0.4 + 0.4 * p);
    tpx(g, x, gy - 9, 2, 9, '#8a5ad8');
    tpx(g, x + 3, gy - 12, 2, 12, '#b07cff');
    tpx(g, x + 6, gy - 7, 2, 7, '#8a5ad8');
    tpx(g, x + 3, gy - 12, 1, 6, '#e0c8ff');
    for (let i = 0; i < 5; i++) tpx(g, x - 6 + i * 2, 2 + i, 2, 1, i % 2 ? '#8a8a9a' : '#6a6a7a');
  }
});
