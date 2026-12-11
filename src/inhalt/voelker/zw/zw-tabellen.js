/* Autobattler · Zwerge: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('zw', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Zwerge', g: 'der Zwerge', d: 'den Zwergen', a: 'die Zwerge', pl: true },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { zJG: 'R', zKK: 'F', zWF: 'R' },
  einzigartig: 'zJG',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { zPS: 'l', zDW: 'a', zFB: 'o', zES: 'c', zDG: 'k', zRW: 'n' },
  /* Startheer (30-state.js startHeer): Hellebardiere und Repetierarmbrust */
  startheer: ['zHB', 'zRA'],
  /* Charaktere (14-chars.js): rk Rang (1 Unteroffizier, 2 Held/Spezialist, 3 General), need Rezept, fx Wirkung je Stufe */
  charaktere: {
    zZF: { fac: 'zw', n: 'Schildwart', rk: 1, need: ['t', 'h'], ic: 'u-lance', fx: { arm: 1 } },
    zPM: { fac: 'zw', n: 'Donnermeister', rk: 2, need: ['p', 'k'], ic: 'u-cannon', fx: { atk: 1, ench: 'f' } },
    zIN: { fac: 'zw', n: 'Maschinenmeister', rk: 2, need: ['t', 'o'], ic: 'u-gear', fx: { rward: 1, th: 1 } },
    zKP: { fac: 'zw', n: 'Eisenbrecher', rk: 2, need: ['e', 't'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
    zFH: { fac: 'zw', n: 'Thain', rk: 3, gen: 1, need: ['s', 'c'], ic: 'ic-GE', fx: { aura: 1 } }
  },
  /* Helden (33-heroes.js): hf Volk, base Charakter als Vorlage, fx Wirkung, art eigenes Artefakt */
  helden: {
    /* Zwerge */
    hZW1: { hf: 'zw', base: 'zZF', rk: 1, n: 'Borin Steinbart', ti: 'Torhüter von Karak Dum', fx: { arm: 2, tr: { steady: 1, shield: 1 } }, art: ['xZW1', 'Ahnenschild', { arm: 4 }, null, 'SI', '#b9c0c8'], lore: 'Das Tor fiel nie. Borin auch nicht.' },
    hZW2: { hf: 'zw', base: 'zPM', rk: 2, n: 'Durgrim Funkenbart', ti: 'Meister der Donnerrohre', fx: { atk: 2, ench: 'f', tr: { splash: 1 } }, art: ['xZW2', 'Funkenhammer', { atk: 3, arm: 1 }, null, 'LI', '#ff7a2f'], lore: 'Sein Bart hat zweimal gebrannt. Er trägt es mit Stolz.' },
    hZW3: { hf: 'zw', base: 'zFH', rk: 3, gen: 1, n: 'Grimnir Eisenkrone', ti: 'Hochkönig unter dem Berg', fx: { aura: 2, ald: 1, tr: { holy: 1 } }, art: ['xZW3', 'Runenkrone der Thaine', { arm: 3, hp: 8 }, null, 'GE', '#f2c64c'], lore: 'Unter seiner Krone hat noch kein Zwerg einen Groll vergessen.' }
  },
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Zwerge */
    xZW1: { rhalf: 1 } /* Ahnenschild */,
    xZW2: { burn: 1 } /* Funkenhammer */,
    xZW3: { dispel: 1 } /* Runenkrone der Thaine */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    zw_groll: { fac: 'zw', n: 'Ahnengroll', d: 'Regiment: standfest, +1 Mut', fx: { tr: { steady: 1 }, ld: 1 } },
    zw_rune: { fac: 'zw', n: 'Runenschmied', d: 'nach jedem Sieg 1 Eisen oder Stein (Güte 3)', eco: 'winRaw', v: ['e', 't'] }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    eisenwall: {
    fac: 'zw',
    ic: 'b-shield',
    place: 'igel',
    n: 'Eisenwall',
    d: 'Das Fußvolk steht als Mauer vor Schützen und Geschützen, Dampfwagen, Festungen und Reiterei warten, bis der Feind an der Mauer gebunden ist, und brechen dann ein. Schützen und Geschütze haben 25 % mehr Munition.',
    fit: R => svOk(R.rng >= 2 && R.foot >= 2, 2 + R.rng + R.foot / 2, `${R.foot} Regimenter Fußvolk decken ${R.rng} Schützen und Geschütze`, 'braucht 2 Schützen- oder Geschützregimenter und 2 Regimenter Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'line' || r === 'pike') return 'hold';
      if (r === 'cav' || r === 'mon') return 'welle';
      return null;
    },
    setup: (us, s) =>
      us.forEach(o => {
        if (o.side === s && o.am0 > 0) {
          o.am0 = Math.round(o.am0 * 1.25);
          o.am = Math.round(o.am * 1.25);
        }
      })
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Fußvolk als Mauer, Schützen dahinter, Reiterei wartet in der Mitte */
    eisenwall: () =>
    SB.come(32, 14, 26) + SB.come(68, 14, 26) +
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.bar(x, 35)).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 50) + SB.shot(x, 47, x < 50 ? x + 6 : x - 6, 15)).join('') +
    SB.cav(50, 58) + SB.arr(46, 56, 40, 40, ' sbs2')
  },
  /* Mischung des KI-Heers nach Truppenart (32-ai.js) */
  kimix: { linie: 0.4, fern: 0.4, reiter: 0.1, spezial: 0.1 } /* 9.12.: Artillerie + schweres Fußvolk */,
  /* Namen für den Erzfeind dieses Volkes (33-glory.js) */
  erzfeindnamen: ['Bralgrim', 'Hurdok', 'Kazrik', 'Ogrum'],
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Wir haben Tunnel unter euren Füßen gegraben. Vielleicht. Wer weiß.', 'Ein Zwerg vergisst nie. Und ich habe ein sehr langes Gedächtnis.'],
    unit: [(n, v) => `Meine ${n} ${v}. Ohne Murren, ohne Rast.`, (n, v) => `Ihr kennt meine ${n}? Sie ${v} – mit Bart und Eisen.`],
    it: [n => `${n} – sieben Runen, neun Winter Arbeit. Und ihr habt nur Holz.`],
    won: ['Ihr seid letztes Mal gerannt. Zwerge rennen nicht. Wir gehen bestimmt.'],
    lost: ['Unser letzter Groll steht im Buch – mit Tinte aus meinem eigenen Blut.'],
    taunt: ['Khazuk!', 'Schilde hoch!'],
    bye: ['Das Bier ist kalt gestellt. Für nach der Schlacht.', 'Wir halten. Wie immer.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Zwerge! Ich dachte, ihr wärt größer.', 'Habt ihr eure Berge verlassen, um hier im Schlamm zu sterben?'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Euer Name steht im Buch des Grolls. Heute wird er durchgestrichen.', 'Bart und Ahnen! Ihr seid kleiner, als ich dachte – und das will was heißen.', 'Ich habe Berge versetzt. Euch versetze ich in die Erde.'],
    unit: (n, v) => `Meine ${n} ${v}. Wie seit tausend Jahren.`,
    it: n => `Seht euch ${n} an. Zwergenarbeit. Hält länger als euer Heer.`,
    won: 'Ich habe euch schon einmal Manieren beigebracht. Ihr wart schlechte Schüler.',
    lost: 'Ihr habt mich einmal geschlagen. Das steht jetzt im Buch. Mit eurem Namen.',
    taunt: ['Haltet die Linie!', 'Für die Ahnen und das Gold!', 'Kein Zwerg weicht!']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Hochkönig Thorgrim', 'Runenfürst Balin Eisenbart'], a: 'xBzw' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['Bart und Amboss!', 'Ein Zwerg weicht nicht.', 'Das kommt ins Buch – so oder so.'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    zKH: ['#6ad0ff', 'rune'],
    zPW: ['#f07a20', 'flame'],
    zTA: ['#b0b4ba', 'anvil'],
    zAG: ['#e8c04a', 'crown'],
    zKC: ['#e0b030', 'wing'],
    zBK: ['#e8c04a', 'gear'],
    zPR: ['#b0b4ba', 'anvil']
  },
  /* Farben der Helden-Bilder (40-chrpix.js): sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
  heldfarben: { sk: '#e6b48c', hr: '#8e4420', mt: '#a4abb2', cl: '#3c5a8a', fur: '#8a6a3a', ac: '#d9b04a', ey: '#2a3a5a' },
  /* Farben der Figuren auf dem Feld (48-gfx-figures.js) */
  figurfarben: { sk: '#d6a272', hr: '#7a4a24', beard: '#b8642a', mt: '#9aa1a8', fur: '#8a6a3a', wood: '#8a5a2a', horse: '#b08a52', hat: '#cfae62' },
  /* Gestalt der Figuren auf dem Feld (48-gfx-folk.js): Größe sc, Schulterbreite sw, Rumpftiefe sd */
  figurmass: { sc: 0.82, sw: 1.1, sd: 0.6 },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'dwarf',
    skin: '#d9a67a',
    beard: '#c96f2a',
    flag: ['#2a4a7a', '#d9a441'],
    cloth: ['#2e4a7a', '#5a4a3a', '#6a5a2a', '#4a5a6a'],
    helm: '#a9aeb9',
    wood: ['#4a4a50', '#5a5a62'],
    sky: ['#161a24', '#1e2430', '#2a303c', '#3a3c46', '#4c4640', '#5e4e3a'],
    tent: 'hut',
    tc: ['#55565e', '#6b6c76', '#ffb347']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#c9a24a',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    rune: [
      [2, 1, 10, 10, '#6a6460'], [2, 1, 10, 1, '#8a847e'], [1, 11, 12, 2, '#4b4643'], [6, 3, 2, 6, '#ffd27a', 'fl a'], [4, 4, 6, 1, '#ffd27a', 'fl a'],
      [4, 7, 2, 1, '#ffd27a', 'fl b'], [8, 7, 2, 1, '#ffd27a', 'fl b']
    ],
    krug: [
      [2, 2, 8, 9, '#8a5a2e'], [2, 2, 8, 1, '#a8743e'], [2, 5, 8, 1, '#6a6e75'], [2, 9, 8, 1, '#6a6e75'], [10, 4, 2, 1, '#8a5a2e'], [11, 5, 1, 3, '#8a5a2e'],
      [10, 8, 2, 1, '#8a5a2e'], [2, 0, 8, 2, '#f4f0e0'], [3, 0, 2, 1, '#fff', 'bu a'], [7, 0, 2, 1, '#fff', 'bu b']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* glühende Runen an der Wand, Bierfass */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5),
      a = 0.5 + 0.5 * Math.sin(t * 1.7);
    g.globalAlpha = 0.5 + 0.5 * a;
    for (let i = 0; i < 3; i++) {
      const rx = x + i * 6;
      tpx(g, rx + 1, 3, 1, 5, '#ffd27a');
      tpx(g, rx, 4 + (i % 2) * 2, 3, 1, '#ffd27a');
    }
    g.globalAlpha = 1;
    tpx(g, x + 4, gy - 7, 7, 7, '#7a5632');
    tpx(g, x + 4, gy - 5, 7, 1, '#4b4643');
    tpx(g, x + 4, gy - 2, 7, 1, '#4b4643');
    tpx(g, x + 6, gy - 4, 2, 1, '#2a1a10');
  }
});
