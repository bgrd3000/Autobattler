/* Autobattler · Hochelfen: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('he', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Hochelfen', g: 'der Hochelfen', d: 'den Hochelfen', a: 'die Hochelfen', pl: true },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { hGK: 'R', hKD: 'F', hSS: 'B' },
  einzigartig: 'hGK',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { hKA: 'l', hFR: 'n', hKU: 't', hHM: 'u', hHG: 't', hAG: 'c' },
  /* Start-Armee (30-state.js: startHeer) */
  startheer: ['hHW', 'hAK'],
  /* Charaktere (14-chars.js): rk Rang (1 Unteroffizier, 2 Held/Spezialist, 3 General), need Rezept, fx Wirkung je Stufe */
  charaktere: {
    hRM: { fac: 'he', n: 'Pikenmeisterin', rk: 1, need: ['h', 's'], ic: 'u-lance', fx: { arm: 1 } },
    hBM: { fac: 'he', n: 'Sonnenbüchsner', rk: 2, need: ['p', 'k'], ic: 'u-cannon', fx: { atk: 1, vis: 1 } },
    hFC: { fac: 'he', n: 'Klingentänzerin', rk: 2, need: ['n', 's'], ic: 'u-hood', fx: { atk: 2, ini: 2 } },
    hLM: { fac: 'he', n: 'Lichtmagierin', rk: 2, need: ['a', 'c'], ic: 'ic-MA', fx: { bolt: 2 } },
    hMS: { fac: 'he', n: 'Hochprinz', rk: 3, gen: 1, need: ['s', 'k'], ic: 'ic-GE', fx: { aura: 1 } }
  },
  /* Helden (33-heroes.js): hf Volk, base Charakter als Vorlage, fx Wirkung, art eigenes Artefakt */
  helden: {
    /* Hochelfen */
    hHE1: { hf: 'he', base: 'hRM', rk: 1, n: 'Aelith Morgentau', ti: 'Hüterin des Sonnentors', fx: { arm: 2, tr: { glare: 1 } }, art: ['xHE1', 'Morgentauspeer', { atk: 2, ini: 2 }, null, 'LI', '#fff3c0'], lore: 'Ihr Speer fängt das erste Licht des Tages.' },
    hHE2: { hf: 'he', base: 'hLM', rk: 2, n: 'Ithriel Sonnenweber', ti: 'Erzmagierin des Lichts', fx: { bolt: 3, tr: { holy: 1 } }, art: ['xHE2', 'Sonnenwebstab', { hp: 6, ini: 2 }, null, 'MA', '#ffe07a'], lore: 'Sie webt Mittag in die Nacht.' },
    hHE3: { hf: 'he', base: 'hMS', rk: 3, gen: 1, n: 'Caelan Weißflamme', ti: 'Prinz von Lothaern', fx: { aura: 2, ini: 2, tr: { rebirth: 1 } }, art: ['xHE3', 'Weißflammenklinge', { atk: 3, ini: 2 }, null, 'LI', '#f3f7ff'], lore: 'Zweimal totgesagt, zweimal zurückgekehrt.' }
  },
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Hochelfen */
    xHE1: { haste: 0.2 } /* Morgentauspeer */,
    xHE2: { burn: 1 } /* Sonnenwebstab */,
    xHE3: { echo: 0.2 } /* Weißflammenklinge */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    he_licht: { fac: 'he', n: 'Lichtgesegnet', d: 'Regiment: Gleißen – feindlicher Fernkampf −2 Angriff', fx: { tr: { glare: 1 } } },
    he_schild: { fac: 'he', n: 'Sonnenschild', d: 'Regiment: der erste Treffer verpufft', fx: { tr: { shield: 1 } } },
    he_stern: { fac: 'he', n: 'Sternenkundig', d: 'nach jedem Sieg wird der beste Kristall oder Arkan im Lager eine Güte besser', eco: 'raise', v: ['k', 'a'] }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    feuerpike: {
    fac: 'he',
    ic: 'b-grid',
    place: 'linie',
    n: 'Feuer und Pike',
    d: 'Piken, Karrees und Fußvolk rücken geschlossen und langsam vor, die Schützen ziehen mit, bis der Feind in Schussweite ist, und feuern dann. Die Reiterei jagt Schützen.',
    fit: R => svOk(R.pike >= 1 && R.shoot >= 2, 2 + R.pike + R.shoot / 2, `${R.pike} Piken- oder Karreeregiment${R.pike > 1 ? 'er' : ''} decken ${R.shoot} Schützen`, 'braucht 1 Piken- oder Karreeregiment und 2 Schützenregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'line' || r === 'pike') return 'slow';
      if (r === 'shoot') return 'kite';
      return r === 'cav' ? 'hunt' : null;
    }
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Piken rücken geschlossen langsam vor, Schützen ziehen mit und schießen */
    feuerpike: () =>
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 29, ' sbs2')).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 50) + SB.shot(x, 47, x < 50 ? x + 6 : x - 6, 15)).join('') +
    SB.cav(90, 52) + SB.arc(90, 49, 98, 28, 88, 13)
  },
  /* Mischung des KI-Heers nach Truppenart (32-ai.js) */
  kimix: { linie: 0.4, fern: 0.3, reiter: 0.2, spezial: 0.1 },
  /* Namen für den Erzfeind dieses Volkes (33-glory.js) */
  erzfeindnamen: ['Ilsarion', 'Taurendil', 'Ceredwen', 'Lothrin'],
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Eure Fahnen sind schief, eure Reihen krumm. Wir werden das ordnen.', 'Die Sterne haben euren Fall vorhergesagt. Wir sind nur ihr Werkzeug.'],
    unit: [(n, v) => `Unsere ${n} ${v}, wie es seit Zeitaltern geschrieben steht.`, (n, v) => `Seht unsere ${n} – sie ${v}, ohne einen Schritt Unordnung.`],
    it: [n => `${n} trug schon ein Prinz, als eure Ahnen das Feuer entdeckten.`],
    won: ['Unser letzter Sieg über euch wurde in Versen festgehalten. Kurzen Versen.'],
    lost: ['Unsere Niederlage gegen euch war ein Missklang. Heute stimmen wir neu.'],
    taunt: ['Für die Flamme Asurs!', 'Ordnung halten!'],
    bye: ['Möge euer Ende würdevoller sein als euer Marsch.', 'Wir erwarten euch. Geduldig, wie immer.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Elfen. Schön anzusehen, schnell zu zerbrechen.', 'Ihr seid alt, Hochelfen. Und das Alter fällt.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Wir standen schon hier, als eure Ahnen noch in Höhlen hausten.', 'Ihr kämpft mit Wut. Wir kämpfen mit Jahrhunderten.', 'Legt die Waffen nieder. Es wäre die erste weise Tat eures Volkes.'],
    unit: (n, v) => `Meine ${n} ${v} – in vollkommener Ordnung.`,
    it: n => `Ihr erkennt ${n} nicht? Natürlich nicht. Es ist älter als eure Sprache.`,
    won: 'Wir haben uns schon einmal gemessen. Das Ergebnis war vorhersehbar.',
    lost: 'Euer letzter Sieg war ein Fehler im Lauf der Sterne. Wir berichtigen ihn heute.',
    taunt: ['Für Ehre und Licht!', 'In Ordnung vorrücken.', 'Keine Gnade für die Unbelehrbaren.']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Phönixkönig Aenarion', 'Prinzessin Alarielle Sternwacht'], a: 'xBhe' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['In vollkommener Ordnung.', 'Für Ehre und Licht.'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    hDS: ['#e0e4ea', 'sword'],
    hKX: ['#e8c04a', 'crown'],
    hDU: ['#f4f0e6', 'star'],
    hKO: ['#e8c04a', 'banner'],
    hPX: ['#ff8a20', 'flame'],
    hBO: ['#e8c04a', 'gear']
  },
  /* Farben der Helden-Bilder (40-chrpix.js): sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
  heldfarben: { sk: '#ecd2b4', hr: '#f4e2a0', mt: '#e4e8ee', cl: '#2c5aa8', fur: '#efe6d2', ac: '#f2c64c', ey: '#3a9ad8' },
  /* Farben der Figuren auf dem Feld (48-gfx-figures.js) */
  figurfarben: { sk: '#f0d4b4', hr: '#e6cc84', mt: '#c9ced6', fur: '#efe6d2', wood: '#6a4a2c', horse: '#e4e0d8', plume: '#f2c64c' },
  /* Gestalt der Figuren auf dem Feld (48-gfx-folk.js): Größe sc, Schulterbreite sw, Rumpftiefe sd */
  figurmass: { sc: 0.98, sw: 0.78, sd: 0.46 },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'elf',
    /* feine Gestalt im PC-Streifen (42-tabscene-figuren.js): hoher Helm mit Kamm, lange Robe, Brustpanzer, Umhang
       (Florens, 10.12.: „gerne warhammer stil übernehmen. hohe helme, roben“) */
    gestalt: 'hochelf',
    metal: '#d8dce6',
    cloak: '#2a5aa8',
    plume: '#e8e8f0',
    skin: '#ecd2b4',
    hair: '#f0d890',
    flag: ['#e8e8f0', '#2a5aa8'],
    cloth: ['#8a2a34', '#e0e0ea', '#2a5aa8', '#6a1f28'],
    helm: '#d8dce6',
    wood: ['#6a6a78', '#80808e'],
    sky: ['#14203c', '#1c2c50', '#2a3c66', '#3e5078', '#5a6888', '#7c8494'],
    tent: 'pav',
    tc: ['#e8e8f0', '#2a5aa8', '#30384a']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#5fb8ff',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    phiole: [
      [5, 0, 3, 2, '#c8d4d8'], [5, 2, 3, 2, '#9ab8c8'], [3, 4, 7, 6, '#5fb8ff'], [2, 5, 9, 4, '#5fb8ff'], [3, 4, 2, 2, '#d8f0ff'], [4, 10, 5, 1, '#3d8bc0'],
      [6, 5, 1, 1, '#fff', 'bu a'], [8, 7, 1, 1, '#fff', 'bu b'], [5, 7, 1, 1, '#e4f6ff', 'bu c']
    ],
    astrolab: [
      [3, 0, 8, 1, '#d9a441'], [1, 1, 2, 2, '#d9a441'], [11, 1, 2, 2, '#d9a441'], [0, 3, 1, 6, '#d9a441'], [13, 3, 1, 6, '#d9a441'], [1, 9, 2, 2, '#d9a441'],
      [11, 9, 2, 2, '#d9a441'], [3, 11, 8, 1, '#d9a441'], [6, 2, 1, 9, '#b8862a'], [2, 6, 10, 1, '#b8862a'], [6, 6, 1, 1, '#fff3c4', 'fl a']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* Sternlaterne mit blauem Licht, Sternenkarte */
  werkszene(g, W, H, t) {
    const x = Math.round(W * 0.54),
      p = 0.6 + 0.4 * Math.sin(t * 1.4);
    tpx(g, x + 2, 0, 1, 4, '#8a8a94');
    bglow(g, x + 2, 7, 12, 0.35 * p);
    tpx(g, x, 4, 5, 5, '#d9a441');
    tpx(g, x + 1, 5, 3, 3, '#bfe6ff');
    tpx(g, x + 8, 2, 12, 8, '#1c2a44');
    for (let i = 0; i < 6; i++) tpx(g, x + 9 + bhash(i, 3) * 10, 3 + bhash(i, 5) * 6, 1, 1, '#fff3c4');
    tpx(g, x + 8, 2, 12, 1, '#d9a441');
  }
});
