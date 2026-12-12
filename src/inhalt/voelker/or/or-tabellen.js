/* Autobattler · Orks: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('or', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Orks', g: 'der Orks', d: 'den Orks', a: 'die Orks', pl: true },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { oGS: 'B', oKJ: 'B', oRO: 'F' },
  einzigartig: 'oRO',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { oRF: 'c', oLS: 'h', oPA: 'a', oBU: 't', oAR: 'n' },
  /* Heer-Regel (19-volk.js: heerSperre, standZahl; Florens, 10.12., Skizze: „Nur 1 Ritter / 2 Fußvolk, 1 Knappe / Ritter“,
     Multiple-Choice: wirkt beim Bauen und Kombinieren; Ritter = alle Ritter samt Ritter zu Fuß, Knappen = leichte Reiter) */
  heerregel: {
    n: 'Ritterstand',
    d: 'Höchstens ein Ritter je zwei Regimenter Fußvolk und höchstens ein Knappe je Ritter – Ritter und Knappen lassen sich sonst nicht bauen oder kombinieren.',
    mass: us => {
      const z = standZahl(us);
      return Math.max(0, z.r - Math.floor(z.f / 2)) + Math.max(0, z.k - z.r);
    },
    grund: us => {
      const z = standZahl(us);
      return z.r > Math.floor(z.f / 2)
        ? `Ritterstand: ${z.r} Ritter brauchen ${2 * z.r} Regimenter Fußvolk – im Heer wären es ${z.f}.`
        : `Ritterstand: höchstens ein Knappe je Ritter – im Heer wären es ${z.k} Knappe${z.k === 1 ? '' : 'n'} und ${z.r} Ritter.`;
    }
  },
  /* Start-Armee (30-state.js: startHeer) */
  startheer: ['oBG', 'oBW'],
  /* Charaktere (14-chars.js): rk Rang (1 Unteroffizier, 2 Held/Spezialist, 3 General), need Rezept, fx Wirkung je Stufe */
  charaktere: {
    oKA: { fac: 'or', n: 'Eisenvogt', rk: 1, need: ['e', 't'], ic: 'ic-SI', fx: { arm: 1 } },
    oBT: { fac: 'or', n: 'Bannerork', rk: 2, need: ['p', 's'], ic: 'u-banner2', fx: { rward: 1, hpP: 5 } },
    oHM: {
      fac: 'or',
      n: 'Keilermeister',
      rk: 2,
      need: ['o', 'u'],
      ic: 'u-shoe',
      fx: { atk: 1, ini: 1, spd: 0.5 }
    },
    oCH: { fac: 'or', n: 'Schwarzritter', rk: 2, need: ['c', 'k'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
    oBF: { fac: 'or', n: 'Hauerfürst', rk: 3, gen: 1, need: ['s', 'o'], ic: 'ic-GE', fx: { aura: 1 } }
  },
  /* Helden (33-heroes.js): hf Volk, base Charakter als Vorlage, fx Wirkung, art eigenes Artefakt */
  helden: {
    /* Orks */
    hOR1: { hf: 'or', base: 'oKA', rk: 1, n: 'Gorbag Eisenkiefer', ti: 'Schinder der Gruben', fx: { arm: 2, tr: { dread: 1 } }, art: ['xOR1', 'Eisenkiefer', { arm: 2, atk: 2 }, null, 'SI', '#7d776f'], lore: 'Seinen Kiefer hat er sich selbst geschmiedet. Den alten hat ein Troll.' },
    hOR2: { hf: 'or', base: 'oCH', rk: 2, n: 'Skarnak der Schwarze', ti: 'Ritter ohne Gnade', fx: { atk: 3, hpP: 10, tr: { crush: 2 } }, art: ['xOR2', 'Schwarze Hauerklinge', { atk: 4, hp: 4 }, null, 'LI', '#4a4a52'], lore: 'Er reitet, wo andere fliehen, und lacht dabei.' },
    hOR3: { hf: 'or', base: 'oBF', rk: 3, gen: 1, n: 'Grimzag Hauerkönig', ti: 'Herr der Keilerhorden', fx: { aura: 2, spd: 0.5, tr: { hunt: 2 } }, art: ['xOR3', 'Keilerzahnkrone', { atk: 2, hp: 8 }, null, 'GE', '#c48a52'], lore: 'Wo seine Keiler gegrast haben, wächst drei Jahre nichts.' }
  },
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Orks */
    xOR1: { berserk: 1 } /* Eisenkiefer */,
    xOR2: { pierceM: 1 } /* Schwarze Hauerklinge */,
    xOR3: { haste: 0.15 } /* Keilerzahnkrone */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    or_waaagh: { fac: 'or', n: 'Kriegsgebrüll', d: 'Regiment: Grauen – Getroffene müssen eine Mutprobe bestehen', fx: { tr: { dread: 1 } } },
    or_beute: { fac: 'or', n: 'Beutemacher', d: 'nach jedem Sieg 1 Gegenstand (Güte 2, jedes 3. Mal)', eco: 'winRel', v: 1 / 3 }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    lanzenwelle: {
    fac: 'or',
    ic: 'b-wedge',
    place: 'linie',
    n: 'Lanzenwelle',
    d: 'Keilerreiter und Fußvolk binden den Feind, die Ritter warten dahinter, bis die Front steht, und reiten dann in die gebundenen Feinde. +5 Moral.',
    fit: R => svOk(R.cav >= 2, 2 + 1.2 * R.cav + R.foot / 2, `${R.cav} Reiterregimenter: die ersten binden, die Ritter brechen ein`, 'braucht 2 Reiterregimenter'),
    pk: u => {
      const r = roleOf(u);
      /* Ork-Ritter haben kaum Fußvolk (12.12.): leichte Reiter binden vorn, Ritter folgen als Welle */
      if (r === 'cav' && U[u.t].cls !== 'fly') return ROLE[u.t] === 'leicht' ? 'line' : 'welle';
      if (r === 'line' || r === 'pike') return 'line';
      return null;
    },
    setup: (us, s) => (CTX.mor[s] += 5)
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Fußvolk bindet, die Ritter warten und reiten dann hinein */
    lanzenwelle: () =>
    [32, 50, 68].map(x => SB.ft(x, 36) + SB.arr(x, 33, x, 16)).join('') +
    SB.cav(41, 54) + SB.bar(41, 50, 9) + SB.arr(41, 48, 41, 41, ' sbs2') +
    SB.cav(59, 54) + SB.bar(59, 50, 9) + SB.arr(59, 48, 59, 41, ' sbs2')
  },
  /* Mischung des KI-Heers nach Truppenart (32-ai.js) */
  kimix: { linie: 0.4, fern: 0.2, reiter: 0.3, spezial: 0.1 },
  /* Namen für den Erzfeind dieses Volkes (33-glory.js) */
  erzfeindnamen: ['Grubnak', 'Skagg', 'Ruzgob', 'Moglug'],
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Ich hab mich extra hübsch gemacht. Für euch. Mit Blut.', 'Boss sagt, ich darf heute alle hauen. Boss bin ich.'],
    unit: [(n, v) => `Meine ${n} ${v}. Und schreien laut dabei!`, (n, v) => `Wartet nur, bis meine ${n} kommen – die ${v}!`],
    it: [n => `${n}! Glänzt! Hab ich! Ihr nich!`],
    won: ['Letztes Mal war so lustig, ich hab drei Tage gelacht.'],
    lost: ['Ihr habt mich verhauen. Hab ich den Jungs nicht erzählt. Und ihr erzählt das auch keinem!'],
    taunt: ['Mehr Blut!', 'Haut drauf!'],
    bye: ['Bis gleich, Futter!', 'Lauft ruhig. Laufen macht Spaß. Fangen macht mehr Spaß.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Grünhäute. Ich habe genug von euch erschlagen, um ein Fass Hauer zu füllen.', 'Orks, die Ritter spielen. Wie niedlich.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['WAAAGH! Ihr seid klein und weich. Gut so.', 'Ich hab gehört, ihr seid stark. Ich hab gelacht.', 'Mein Keiler hat Hunger. Ihr seht lecker aus.'],
    unit: (n, v) => `Meine ${n} ${v}. Und dann noch mal.`,
    it: n => `Guck mal: ${n}. Hab ich von 'nem Toten. Bald hab ich noch mehr von Toten.`,
    won: 'Ich hab euch schon mal verhauen. War lustig. Machen wir noch mal.',
    lost: 'Ihr habt mich mal gehauen. Seitdem hab ich nur an euch gedacht. Und an Rache.',
    taunt: ['WAAAGH!', 'Drauf und drüber!', 'Wer zuletzt stirbt, hat gewonnen!']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Großmeister Aldric', 'Ordensmarschall Konrad'], a: 'xBor' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['WAAAGH!', 'Endlich hauen!', 'Wer zuerst kommt, haut zuerst!'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    oGR: ['#ffd040', 'sun'],
    oQR: ['#6ab04a', 'sword'],
    oSK: ['#ece4cc', 'horn'],
    oRT: ['#7ad0ff', 'gem'],
    oWR: ['#6a9a4a', 'wing'],
    oSS: ['#c04020', 'sword']
  },
  /* Farben der Helden-Bilder (40-chrpix.js): sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
  heldfarben: { sk: '#7a9a44', hr: '#2e2a22', mt: '#8a9098', cl: '#6c2230', fur: '#4e3e2a', ac: '#f0e8d0', ey: '#d0a020' },
  /* Farben der Figuren auf dem Feld (48-gfx-figures.js) */
  figurfarben: { sk: '#6f8f3c', hr: '#2e2a22', mt: '#7f868e', fur: '#4e3e2a', wood: '#5a4028', horse: '#4a3a2e' },
  /* Gestalt der Figuren auf dem Feld (48-gfx-folk.js): Größe sc, Schulterbreite sw, Rumpftiefe sd */
  figurmass: { sc: 1.14, sw: 1.0, sd: 0.58 },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'orc',
    skin: '#6f9a4a',
    flag: ['#7a1f1c', '#1a1614'],
    cloth: ['#5a2a22', '#3a3a3e', '#4a3a2a', '#55585e'],
    helm: '#6b6e78',
    wood: ['#33261a', '#3d2e1e'],
    sky: ['#1a1418', '#261a1c', '#382222', '#4c2a24', '#663424', '#804222'],
    tent: 'pav',
    tc: ['#7a1f1c', '#2a2a2e', '#140e0c']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#5a8a2a',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    keule: [
      [6, 5, 2, 8, '#6b4a2a'], [4, 0, 6, 6, '#7a5634'], [3, 1, 1, 4, '#7a5634'], [10, 1, 1, 4, '#7a5634'], [2, 2, 1, 1, '#c9cdd2'], [11, 2, 1, 1, '#c9cdd2'],
      [6, 0, 1, 1, '#c9cdd2'], [5, 3, 1, 1, '#c9cdd2'], [8, 4, 1, 1, '#c9cdd2'], [5, 6, 4, 1, '#3a2a1a']
    ],
    zaehne: [
      [0, 1, 16, 1, '#5a3d22'], [1, 2, 2, 3, '#f0e8d0'], [4, 2, 2, 4, '#f0e8d0'], [7, 2, 2, 5, '#f8f0dc'], [10, 2, 2, 4, '#f0e8d0'], [13, 2, 2, 3, '#f0e8d0'],
      [7, 6, 2, 1, '#9a2a22']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* Totem mit Schädel, Zähne an der Schnur */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.52);
    tpx(g, x + 3, gy - 16, 2, 16, '#5a3d22');
    tpx(g, x + 1, gy - 19, 6, 4, '#e8e0c8');
    tpx(g, x + 2, gy - 18, 1, 1, '#1a1614');
    tpx(g, x + 5, gy - 18, 1, 1, '#1a1614');
    tpx(g, x + 2, gy - 16, 4, 1, '#f0e8d0');
    for (let i = 0; i < 6; i++) tpx(g, x + 10 + i * 2, 3 + (i % 2), 1, 2, '#f0e8d0');
    tpx(g, x + 9, 2, 13, 1, '#5a3d22');
  }
});
