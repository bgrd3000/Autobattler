/* Autobattler · Sonnenreich: Tabellen des Volkes (Auftrag C, claude/sonnenreich.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Strategie, Werkstatt.
   Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('sr', {
  /* Name des Volkes im Satz (volkFall/prVolk): n „… führt Krieg“, g „das Heer …“, d „mit …“, a „gegen …“ */
  namensformen: { n: 'das Sonnenreich', g: 'des Sonnenreichs', d: 'dem Sonnenreich', a: 'das Sonnenreich', pl: false },
  /* Stufe 3: die Steine stehen an den Einheiten (needEl); einzigartig ist die Garde */
  einzigartig: 'sES',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { sPW: 'e', sPS: 'n', sKS: 's', sSW: 't', sRR: 'c', sPR: 'e', sSO: 'a' },
  /* Start-Armee (30-state.js: startHeer) */
  startheer: ['sSP', 'sDW'],
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    xSR1: { shield: 1 } /* Narbenschild */,
    xSR2: { rg: 2 } /* Glutschale */,
    xSR3: { holy: 1 } /* Sonnenstandarte */
  },
  /* Merkmale nur für Charaktere dieses Volkes (33-merkmale.js) */
  merkmale: {
    sr_glied: { fac: 'sr', n: 'Gliedmeister', d: 'Regiment: Speersalve', fx: { tr: { salve: 1 } } },
    sr_sonne: { fac: 'sr', n: 'Sonnenkind', d: 'Regiment: +1 Initiative, wärmt die Nachbarn', fx: { ini: 1, tr: { warm: 1 } } },
    sr_gelege: { fac: 'sr', n: 'Gelegehüter', d: 'nach jedem Sieg 1 Feuer-Grundstein (Güte 2)', eco: 'winEl', v: 'F' }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    gleichschritt: {
      fac: 'sr',
      ic: 'b-flag',
      place: 'linie',
      n: 'Gleichschritt',
      d: 'Die Glieder rücken geschlossen vor, die Schützen dicht dahinter; Reiterei und Bestien warten, bis die Front gebunden ist.',
      fit: R => svOk(R.elite >= 2, 2 + R.elite, `${R.elite} Glieder rücken geschlossen vor`, 'braucht 2 Kernregimenter (Linie, Schwere, Speere oder Karree)'),
      pk: u => {
        const RL = ROLE[u.t];
        if (RL === 'linie' || RL === 'schwer' || RL === 'speere' || RL === 'karree') return 'line';
        if (RL === 'reiter' || RL === 'monster' || RL === 'leicht') return 'welle';
        return null;
      }
    }
  },
  /* Schaubild der Volksstrategie (42-strat-bild.js) */
  strategiebilder: {
    /* Glieder in einer Reihe mit kurzem Pfeil, Reiter seitlich zurück */
    gleichschritt: () => [26, 42, 58, 74].map(x => SB.ft(x, 40) + SB.arr(x, 36, x, 26)).join('') + [12, 88].map(x => SB.ft(x, 54) + SB.bar(x, 49)).join('')
  },
  /* Hilfe zur Volksregel im Spiel (19-volk-hilfe.js) */
  hilfe: q => ({
    kern: 'Das Sonnenreich kämpft in Gliedern: Wurfspeere vor dem Zusammenprall, Schilde gegen Pfeile, frische Reihen für müde – in der Hitze schnell, in der Kälte träge.',
    teile: [
      ['Speersalve', [`Linie, Speere und Salvenreihe werfen einmal Wurfspeere, sobald ein Feind nur noch ${q.salR} Schritt entfernt ist`, `${pctT(q.salF)} des Angriffs, das Ziel hat ${q.salT} s lang −${q.salA} Rüstung`]],
      ['Schildkröte', ['Fußvolk unter Beschuss, das nicht im Nahkampf steht, schließt die Schilde: halber Fernkampfschaden', `dafür langsamer (Tempo × ${q.turtleSp})`, 'Panzerwall und Schuppenmauer stehen immer so']],
      ['Gliederwechsel', [`fällt ein Fußregiment im Nahkampf auf weniger als ${pctT(q.gw)} LP und steht ein frisches dahinter (bis ${q.gwR} Schritt), tauschen sie die Plätze`, `das müde erholt sich hinten (${pctT(q.gwHeal)} LP alle 2 s bis ${pctT(q.gwBack)}) und kämpft dann wieder – einmal je Regiment`]],
      ['Kaltblüter', ['Hitze (Wüste, Dschungel, Aschenland, klarer Sommer): +1 Initiative, schneller', 'Kälte und Nässe (Winter, Regen, Frost, Winter-Jahreszeit): −1 Initiative, langsamer', `Zeichendeuter, Sonnenwächter und der Hornkönig wärmen alle Nachbarn bis ${q.warmR} Schritt`]]
    ],
    tipps: ['Stelle zwei Glieder hintereinander – dann kann das hintere das vordere ablösen.', 'Zeichendeuter gehören hinter die Front, besonders im Winter.', 'Gegen viele Schützen hilft der Panzerwall.']
  }),
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Das Sonnenreich grüßt euch. Kurz.', 'Wir haben euer Lager vermessen. Es ist zu klein.'],
    unit: [(n, v) => `Unsere ${n} ${v} – in Reih und Glied.`, (n, v) => `Habt ihr je ${n} gesehen? Sie ${v}, Schritt für Schritt.`],
    it: [n => `${n}. Erbeutet, gezählt, verbucht.`],
    won: ['Wir haben euch schon einmal geschlagen. Es steht in den Tafeln.'],
    lost: ['Ein Fehler im Glied. Er wurde behoben.'],
    taunt: ['Schließt die Reihen!', 'Werft!'],
    bye: ['Die Sonne geht unter. Für euch.', 'Wir sehen uns beim nächsten Feldzug.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Echsen in Reih und Glied. Wartet, bis es schneit.', 'Kaltblüter. Wir haben Eis mitgebracht.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Jeder Schritt gezählt, jeder Speer geworfen. So siegt das Sonnenreich.', 'Ihr kämpft wie ein Haufen. Wir kämpfen wie ein Körper.', 'Die Sonne steht hoch. Ihr steht im Weg.'],
    unit: (n, v) => `Unsere ${n} ${v} – Glied um Glied.`,
    it: n => `${n}? Hübsch. Wird in die Schatzkammer eingetragen.`,
    won: 'Ihr seid schon einmal vor unseren Schilden gewichen.',
    lost: 'Einmal habt ihr ein Glied gebrochen. Einmal.',
    taunt: ['Schilde hoch!', 'Wechselt die Glieder!', 'Werft!']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Der Sonnenkönig', 'Feldherr Tzarakk'], a: 'xBsr' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['Schilde hoch!', 'Glied wechseln!', 'Für den Sonnenthron!'],
  /* Erkennungszeichen der seltenen Einheiten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    sFE: ['#e8702a', 'flame'],
    sGS: ['#d8b878', 'eye'],
    sTB: ['#e0b040', 'star'],
    sSG: ['#f0d060', 'gem'],
    sOR: ['#f0e0a0', 'eye'],
    sFL: ['#f2f2ee', 'wing']
  },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js) */
  bildstreifen: {
    fig: 'lizard',
    skin: '#7a9a5a',
    eye: '#e8c040',
    flag: ['#8a3a2a', '#e0b040'],
    cloth: ['#8a3a2a', '#a08a58', '#6a5a3a', '#7a2a1a'],
    helm: '#a07a3a',
    wood: ['#4a3a20', '#5a4428'],
    sky: ['#2a1a10', '#4a2a14', '#7a4018', '#b0661e', '#d89030', '#f0c060'],
    tent: 'pav',
    tc: ['#c8a058', '#e0c078', '#3a2a14']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#e0b040',
  /* Pixel-Stücke der Werkstatt: [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    schild: [
      [2, 1, 12, 1, '#a07a3a'], [1, 2, 14, 10, '#8a3a2a'], [2, 12, 12, 1, '#a07a3a'], [7, 2, 2, 10, '#e0b040'], [2, 6, 12, 2, '#e0b040'], [6, 5, 4, 4, '#f0d060', 'bu a']
    ],
    speer: [
      [7, 0, 2, 3, '#d8d8d0'], [7, 3, 2, 10, '#6a4a2a'], [6, 12, 4, 1, '#a07a3a'], [3, 4, 2, 3, '#d8d8d0'], [3, 7, 2, 7, '#6a4a2a'], [11, 4, 2, 3, '#d8d8d0'], [11, 7, 2, 7, '#6a4a2a']
    ]
  },
  /* Bildstreifen „Schmiede“: Glutschale und aufgereihte Schilde */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    tpx(g, x, gy - 4, 10, 4, '#6a4a2a');
    tpx(g, x + 1, gy - 5, 8, 1, '#e0b040');
    bglow(g, x + 5, gy - 6, 10, 0.45 + 0.1 * Math.sin(t * 4));
    for (let i = 0; i < 3; i++) {
      tpx(g, x + 14 + i * 5, gy - 8, 4, 8, '#8a3a2a');
      tpx(g, x + 15 + i * 5, gy - 5, 2, 2, '#e0b040');
    }
  }
});
