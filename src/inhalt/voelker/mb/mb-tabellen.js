/* Autobattler · Moorbrut: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('mb', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Moorbrut', g: 'der Moorbrut', d: 'der Moorbrut', a: 'die Moorbrut', pl: false },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { rFW: 'B', rGA: 'I' },
  einzigartig: 'rKT',
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Moorbrut */
    xMB1: { rhalf: 1 } /* Nassfellmantel */,
    xMB2: { rg: 2 } /* Egelglas */,
    xMB3: { fear: 1 } /* Pestmitra */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    mb_fieber: { fac: 'mb', n: 'Fieberfürst', d: 'Regiment: Seuche 1', fx: { tr: { plague: 1 } } },
    mb_brut: { fac: 'mb', n: 'Brutmutter', d: '+15 Rekruten je Runde', eco: 'roundRek', v: 15, ok: () => typeof rekOn === 'function' && rekOn() },
    mb_laich: { fac: 'mb', n: 'Laichpfuhl', d: 'nach jedem Sieg 1 Wasser-Grundstein (Güte 2)', eco: 'winEl', v: 'I' }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    rattenflut: {
    fac: 'mb',
    ic: 'b-flag',
    place: 'linie',
    n: 'Rattenflut',
    d: 'Die Horden stürmen sofort auf den nächsten Feind, die Kerntruppen warten, bis er gebunden ist, und fallen dann über ihn her.',
    fit: R => svOk(R.horde >= 1 && R.elite >= 1, 2 + R.horde + R.elite / 2, `${R.horde} Horde${R.horde > 1 ? 'n binden' : ' bindet'}, ${R.elite} Kernregiment${R.elite > 1 ? 'er schlagen' : ' schlägt'} zu`, 'braucht 1 Horde und 1 Kernregiment (Schwere, Linie, Ungetüm oder Reiterei)'),
    pk: u => {
      const RL = ROLE[u.t];
      if (RL === 'horde') return 'line';
      if (RL === 'schwer' || RL === 'linie' || RL === 'monster' || RL === 'reiter') return 'welle';
      return null;
    }
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Horden stürmen sofort, die Kerntruppen warten dahinter */
    rattenflut: () =>
    [20, 35, 50, 65, 80].map(x => SB.ft(x, 34) + SB.arr(x, 31, x, 16)).join('') +
    [38, 62].map(x => SB.ft(x, 54) + SB.bar(x, 49)).join('')
  },
  /* Hilfe zur Volksregel im Spiel (19-volk-hilfe.js) */
  hilfe: q => ({
    kern: 'Die Moorbrut legt Morast vor ihr Heer, versteckt sich darin und steckt den Feind mit Fieber an.',
    teile: [
      [
        'Morast und Wasser',
        [
          'vor der Schlacht wird ein Streifen vor dem eigenen Heer zu Morast (Sumpf)',
          'Sumpf und Wasser bremsen die Moorbrut nicht – Feinde schon',
          'darin sind ihre Regimenter getarnt (erst auf 15 Schritt zu sehen)',
          `und erholen sich: ${pctT(q.heal)} LP alle 2 s`
        ]
      ],
      [
        'Moorfieber',
        [
          `Nahkampftreffer machen krank: Angriff −1 je Ansteckung, höchstens −${q.max}`,
          `alle ${q.spread} s springt das Fieber auf ein Nachbarregiment derselben Seite (bis 8 Schritt)`,
          'der Seuchenpriester steckt doppelt an'
        ]
      ],
      [
        'Masse',
        [
          `+1 bei Mutproben je eigenem Regiment im Umkreis von ${q.num} Schritt (höchstens +${q.numMax})`,
          `dafür Standhaftigkeit −${q.ld}`,
          `in Wüste und Aschenland trocknet die Brut aus: −${pctT(1 - q.dry)} LP zu Beginn`
        ]
      ],
      [
        'Bestien und Schwarm',
        [
          `Krötenthron: ruft alle ${q.sumT} s eine Rattenflut (halbe Horde Moorratten, höchstens ${q.sumN} zugleich)`,
          `Moorhydra: ein riesiges Tier mit fünf Köpfen – jeder weitere Kopf beißt ein eigenes Ziel und vergiftet es; Köpfe gehen mit den LP verloren und wachsen außerhalb des Nahkampfs nach (${pctT(q.regen)} LP alle 2 s)`,
          'Der Rattenkönig: hundert verknotete Ratten, eine Horde, die Feinde das Fürchten lehrt'
        ]
      ]
    ],
    tipps: [
      'Stelle die Linie dicht hinter den Morast: Der Feind muss hindurchwaten und wird dort angefallen.',
      'Halte die Regimenter beisammen – jeder Nachbar macht mutiger.',
      'Viele kleine Nahkampftreffer verbreiten das Fieber am besten.'
    ]
  }),
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Hihi! Ein Heer! Ein großes Heer! Großes Futter!', 'Wir haben eure Spuren gerochen, ja. Und eure Vorräte. Und eure Angst.'],
    unit: [(n, v) => `Unsere ${n} ${v}, ja, und dann fressen sie, fressen!`, (n, v) => `Kennt ihr unsere ${n}? Nein? Sie ${v}! Viele, viele!`],
    it: [n => `${n}, ja, gefunden im Schlamm. Riecht noch nach dem letzten Besitzer.`],
    won: ['Ihr habt so lustig gequiekt beim letzten Mal!'],
    lost: ['Ihr habt uns zertreten. Wir sind zurückgekrochen. Immer. Immer!'],
    taunt: ['Beißt sie!', 'Keine Pause!'],
    bye: ['Bis bald, ja, bis sehr bald!', 'Das Moor wartet auf euch.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Ratten. Viele Ratten. Ich habe Katzen mitgebracht.', 'Ihr riecht nach Moor und Seuche. Bleibt auf Abstand.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Viele sind wir, viele, viele. Ihr seid wenige. Wenige!', 'Das Moor hat Hunger, ja. Wir bringen ihm Futter.', 'Riecht ihr das? Das ist die Seuche. Sie mag euch.'],
    unit: (n, v) => `Unsere ${n} ${v}, ja, ja – und sie sind viele.`,
    it: n => `Glänzt schön, ${n}, nicht wahr? Gestohlen. Wie bald eure Vorräte.`,
    won: 'Schon einmal gefressen, ja! Hat geschmeckt!',
    lost: 'Ihr habt uns getreten. Wir merken uns das. Wir merken uns alles.',
    taunt: ['Fressen! Fressen!', 'Ins Moor mit ihnen!', 'Viele! Viele!']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Der Moorkönig', 'Krötenfürst Gulgasch'], a: 'xBmb' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['Ja, ja, hier, hier!', 'Viele sind wir, viele!', 'Fressen später, ja?'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    rSL: ['#a8b860', 'reed'],
    rAR: ['#6ab0a0', 'wave'],
    rMS: ['#c8b040', 'snake'],
    rSG: ['#c8b040', 'bell'],
    rSH: ['#c8f060', 'gem'],
    rKN: ['#f2f2ee', 'wing']
  },
  /* Farben der eigenen Figurenteile (48-gfx-volk-neu.js) */
  neufarben: { toad: '#6a7a3a', sick: '#9ac040', slime: '#b8d050', boil: '#c8b050', net: '#c8b890', hyd: '#3e5238', hydB: '#d8a040' },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'toad',
    skin: '#7fa05a',
    eye: '#ffe08a',
    flag: ['#4a5a2a', '#d8c84a'],
    cloth: ['#5a4a2a', '#3a4a3a', '#4a5a2a', '#6a5a3a'],
    helm: '#6a5a3a',
    wood: ['#2e2a1a', '#3a3420'],
    sky: ['#10161a', '#162024', '#1e2c2c', '#283a34', '#34463a', '#42503c'],
    tent: 'reed',
    tc: ['#8a7a3a', '#a89848', '#1a1a10']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#8ab03a',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    bottich: [
      [1, 3, 14, 1, '#5a5048'], [2, 4, 12, 6, '#3a3430'], [3, 10, 10, 1, '#3a3430'], [3, 3, 10, 1, '#8ab03a'], [5, 3, 2, 1, '#c8e870'],
      [5, 1, 1, 1, '#c8e870', 'bu a'], [9, 0, 1, 1, '#c8e870', 'bu b'], [7, 2, 1, 1, '#e8ff9a', 'bu c'], [2, 11, 1, 2, '#3a3430'], [12, 11, 1, 2, '#3a3430']
    ],
    knochen: [
      [1, 2, 2, 2, '#e8e0c8'], [3, 3, 9, 1, '#e8e0c8'], [12, 2, 2, 2, '#e8e0c8'], [2, 7, 2, 2, '#d8d0b8'], [4, 8, 7, 1, '#d8d0b8'], [11, 7, 2, 2, '#d8d0b8'],
      [6, 10, 3, 2, '#c8c0a8'], [7, 11, 1, 1, '#3a3430']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* grüner Bottich, der blubbert, Knochenhaufen */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    tpx(g, x, gy - 8, 12, 8, '#3a3430');
    tpx(g, x + 1, gy - 8, 10, 2, '#8ab03a');
    bglow(g, x + 6, gy - 8, 10, 0.35);
    for (let i = 0; i < 3; i++) {
      const b = (t * 0.8 + i * 0.33) % 1;
      g.globalAlpha = 1 - b;
      tpx(g, x + 3 + i * 3, gy - 9 - b * 8, 1, 1, '#c8e870');
    }
    g.globalAlpha = 1;
    tpx(g, x + 14, gy - 2, 6, 1, '#e8e0c8');
    tpx(g, x + 15, gy - 3, 4, 1, '#d8d0b8');
  }
});
