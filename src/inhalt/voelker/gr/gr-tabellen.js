/* Autobattler · Welkender Hain: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('gr', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'der Welkende Hain', g: 'des Welkenden Hains', d: 'dem Welkenden Hain', a: 'den Welkenden Hain', pl: false },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  einzigartig: 'gUR',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { gDW: 'n', gFJ: 's', gMH: 'p', gBS: 't', gKW: 'k' },
  /* Start-Armee (30-state.js: startHeer) */
  startheer: ['gTS', 'gDB'],
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Welkender Hain */
    xGR1: { root: 1 } /* Galgenstrick */,
    xGR2: { rg: 2 } /* Welker Mistelzweig */,
    xGR3: { sap: 1 } /* Federkrone der Raben */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    gr_tot: { fac: 'gr', n: 'Totenhüter', d: 'nach jeder Schlacht kehren 10 % der eigenen Gefallenen als Rekruten zurück', eco: 'ownRek', v: 0.1, ok: () => typeof rekOn === 'function' && rekOn() },
    gr_wurzel: { fac: 'gr', n: 'Wurzelgriff', d: 'Regiment: Treffer fesseln das Ziel 2 s', fx: { tr: { root: 1 } } },
    gr_moder: { fac: 'gr', n: 'Moderschoß', d: 'nach jedem Sieg 1 Erde-Grundstein (Güte 2)', eco: 'winEl', v: 'R' }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    wuchern: {
    fac: 'gr',
    ic: 'u-leafstaff',
    place: 'linie',
    n: 'Die Fahle Hatz',
    d: 'Hirsche und leichte Geisterreiter jagen die Verwundeten, die Totenjäger brechen durch, Flieger fallen hinter die feindliche Linie. Das Fußvolk hält das Totholz und ist standhafter (+1).',
    fit: R => svOk(R.cav + R.fly >= 2, 1.5 + R.cav + R.fly / 2, `${R.cav + R.fly} Regimenter Geisterreiter und Flieger hetzen den Feind`, 'braucht 2 Regimenter Reiterei oder Flieger'),
    pk: u => {
      const r = roleOf(u);
      if (U[u.t].cls === 'fly') return 'deep';
      if (r === 'cav') return ROLE[u.t] === 'leicht' ? 'hunt' : 'brk';
      if (r === 'line' || r === 'pike') return 'hold';
      return null;
    },
    setup: (us, s) =>
      us.forEach(o => {
        if (o.side === s && !U[o.t].king && ['line', 'pike'].includes(roleOf(o))) o.ld = (o.ld || 0) + 1;
      })
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Geisterreiter jagen vorn, Fußvolk hält dahinter das Totholz, Flieger hinter die Linie */
    wuchern: () =>
    [25, 50, 75].map(x => SB.cav(x, 36) + SB.arr(x, 33, x, 15)).join('') +
    [38, 62].map(x => SB.ft(x, 56) + SB.bar(x, 51)).join('') + SB.arc(88, 56, 104, 24, 70, 3)
  },
  /* Hilfe zur Volksregel im Spiel (19-volk-hilfe.js) */
  hilfe: q => ({
    kern: 'Der Hain kämpft auf seinem eigenen Boden: Totholz. Darin heilt er und ist unerschütterlich – fern davon welkt er.',
    teile: [
      [
        'Totholz entsteht',
        [
          'wo du beim Aufstellen deine Haine pflanzt (Knopf „Haine“) – setzt du keinen, unter dem eigenen Heer und vor beiden Flügeln',
          'wo ein Regiment fällt – eigenes wie feindliches',
          'wo das Regiment mit dem Grabgärtner steht (alle 8 s)',
          `wo ein Baumwesen steht (alle ${q.treeT} s) und wo anderes Fußvolk ${q.holdT} s die Stellung hält`,
          `höchstens ${q.cap} Flecken je Schlacht; im Blütenland wächst nichts nach; Feuer brennt Totholz nieder`
        ]
      ],
      [
        'Im Totholz',
        [
          `Regimenter des Hains heilen ${pctT(q.heal)} LP alle 2 s und gehen ungebremst`,
          'es ist Wald: Deckung, Sicht nur 8 Schritt',
          'Feinde darin legen Mutproben mit −1 ab'
        ]
      ],
      [
        'Haine und Moder',
        [
          'Haine: zwei, +1 je Baumwesen-Regiment (höchstens fünf), +1 mit dem Grabgärtner; auch ein Stück über die Mitte hinaus',
          'Moder: jeder Totholz-Fleck, der nach der Schlacht noch steht, wird zu einem Moder (höchstens 12)',
          'beim Aufstellen: ein Hain mehr für 3 Moder, größere Haine für 2 Moder'
        ]
      ],
      [
        'Baumwesen',
        [
          'Knorrlinge, Eichenwacht, Der Uralte',
          'langsam und zäh, wachsen nach – und schlagen Wurzeln: der Wald wächst mit ihnen'
        ]
      ],
      [
        'Wurzelbindung',
        [
          'Regimenter des Hains fliehen nie',
          `wer länger als ${q.away} s weiter als ${q.rad} Schritt vom Totholz entfernt steht, welkt: −${pctT(q.wither)} LP alle 2 s`
        ]
      ]
    ],
    tipps: [
      'Stelle das Heer so auf, dass die Front im eigenen Totholz beginnt – vorne wächst es mit jedem gefallenen Regiment weiter.',
      'Schützen und Verwundete gehören ins Totholz; Reiterei und Flieger dürfen nicht lange draußen bleiben.',
      'Gegner mit Feuer (Brand) vernichten deinen Boden.'
    ]
  }),
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Jeder Baum, den ihr gefällt habt, hat einen Namen. Wir kennen sie alle.', 'Das Moos wächst schon auf euren Stiefeln. Ihr merkt es nur nicht.'],
    unit: [(n, v) => `Unsere ${n} ${v}, langsam wie die Jahreszeiten und ebenso sicher.`, (n, v) => `Wenn unsere ${n} kommen – sie ${v}, und Ranken wachsen über die Gefallenen.`],
    it: [n => `Was ich trage – ${n} – hat kein Schmied berührt. Es ist gewachsen.`],
    won: ['Eure Gefallenen sind zu Erde geworden. Gute Erde.'],
    lost: ['Ihr habt uns verbrannt. Aus Asche wächst der Wald dichter.'],
    taunt: ['Zurück in die Erde!', 'Der Wald nimmt alles.'],
    bye: ['Der Herbst kommt. Für euch.', 'Wir warten. Wie die Wurzeln.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Ein wandelnder Wald. Ich habe genug Äxte mitgebracht.', 'Holz brennt. Auch Holz, das sich bewegt.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Der Wald erinnert sich an jede Axt. Auch an eure.', 'Wir sind älter als eure Städte. Wir werden auch eure Gräber überwachsen.', 'Hört ihr das Knarren? Das ist der Hain, der aufwacht.'],
    unit: (n, v) => `Meine ${n} ${v}, und wo sie gehen, wächst Totholz.`,
    it: n => `${n} wuchs an der Wurzel eines Weltenbaums. Es wird euch begraben.`,
    won: 'Eure Toten nähren schon unsere Wurzeln. Es sind noch nicht genug.',
    lost: 'Ihr habt einen Ast gebrochen. Der Baum vergisst das nicht.',
    taunt: ['Der Hain erwacht.', 'Wurzel und Dorn!', 'Kein Halm bleibt stehen.']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Der Erste Baum', 'Die Dornenmutter'], a: 'xBgr' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['*Holz knarrt*', 'Wurzeln fassen.', 'Der Hain ist hier.'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    gPK: ['#d04030', 'shroom'],
    gKF: ['#e8c04a', 'feather'],
    gWH: ['#e8f4ff', 'star'],
    gMR: ['#7ae04a', 'skull'],
    gES: ['#e0c060', 'sickle'],
    gDK: ['#6a9a3a', 'leaf']
  },
  /* Farben der eigenen Figurenteile (48-gfx-volk-neu.js) */
  neufarben: { bark: '#4e4234', barkL: '#6a5a44', moss: '#5a7a30', mossL: '#7a9a40', leaf: '#6a8a3a', wilt: '#9a7a2a', acorn: '#8a6a30', glow: '#8fe07a' },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'tree',
    skin: '#7a6a4c',
    horn: '#c8b890',
    flag: ['#3a4a2a', '#c8b890'],
    cloth: ['#4a5a30', '#5a4a30', '#3a4a2a', '#6a6a4a'],
    helm: '#5a4a30',
    wood: ['#2a2a1c', '#36341f'],
    sky: ['#0f1410', '#161e16', '#1e2a1c', '#2a3622', '#3a4226', '#4a4c2a'],
    tent: 'root',
    tc: ['#3a2e1e', '#4a3c26', '#9be08a']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#4f9a5c',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    pilz: [
      [1, 4, 6, 2, '#b84a3a'], [2, 3, 4, 1, '#c85a4a'], [3, 6, 2, 4, '#e8e0c8'], [8, 2, 7, 3, '#5fd0a0'], [9, 1, 5, 1, '#8fe8c0'], [10, 5, 3, 5, '#d8e8d0'],
      [2, 4, 1, 1, '#f4f0e0'], [5, 4, 1, 1, '#f4f0e0'], [11, 2, 1, 1, '#fff', 'fl a'], [0, 10, 16, 1, '#3a2a1a']
    ],
    wurzel: [
      [6, 0, 3, 4, '#5a3d22'], [4, 3, 2, 3, '#5a3d22'], [9, 3, 2, 4, '#5a3d22'], [2, 6, 2, 3, '#4a3020'], [11, 7, 2, 3, '#4a3020'], [7, 4, 1, 3, '#7ad88a', 'fl a'],
      [3, 8, 1, 2, '#7ad88a', 'fl b'], [12, 9, 1, 2, '#7ad88a', 'fl a']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* Wurzeln von der Decke, leuchtende Pilze */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    for (let i = 0; i < 4; i++) {
      const rx = x + i * 5;
      tpx(g, rx, 0, 2, 4 + (i % 2) * 3, '#5a3d22');
      tpx(g, rx + 1, 4 + (i % 2) * 3, 1, 2, '#4a3020');
    }
    const p = 0.5 + 0.5 * Math.sin(t * 2);
    bglow(g, x + 8, gy - 3, 10, 0.3 + 0.3 * p);
    for (let i = 0; i < 3; i++) {
      tpx(g, x + 4 + i * 4, gy - 3, 1, 3, '#d8e8d0');
      tpx(g, x + 3 + i * 4, gy - 5, 3, 2, '#5fd0a0');
    }
  }
});
