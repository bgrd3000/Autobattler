/* Autobattler · Barbaren: Tabellen des Volkes (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Alles, was das Volk außer Einheiten und Volksregel mitbringt – Texte, Namen, Farben, Charaktere, Helden, Strategie.
   Jeder Teil wird von einem Modul als Sicht gelesen (volkTeil / volkTeilFlach, 11-einheiten-register.js); welches,
   steht am Teil. Übersicht aller Teile: src/inhalt/voelker/_vorlage/LIESMICH.md. */
regVolkTeil('ba', {
  /* Name des Volkes im Satz (volkFall/prVolk, 11-einheiten-register.js): n „… führen Krieg“, g „das Heer …“,
     d „mit …“, a „gegen …“; pl = Mehrzahl (für die Verbform) */
  namensformen: { n: 'die Barbaren', g: 'der Barbaren', d: 'den Barbaren', a: 'die Barbaren', pl: true },
  /* Stufe 3 (19-stufe3.js): Element-Stein je Stufe-3-Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit;
     ohne Eintrag nach Rolle) und die einzigartige Einheit des Volkes */
  stufe3stein: { bBE: 'F', bKW: 'R', bSB: 'R' },
  /* keine einzigartige Einheit (Florens, 10.12.: „Keine“) */
  einzigartig: '',
  /* Nebenstein je Stufe-2-Kombination (19-nebenstein.js): ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim
     Kombinieren verbraucht (e Eisen, h Holz, l Leder, o Pferde, n Hanf, t Stein, p Pulver, k Kristall, a Arkan,
     u Kräuter, c Knochen, s Silber) */
  nebenstein: { bWU: 'a', bHZ: 'o', bAR: 'k', bKH: 's', bSD: 'n', bBA: 't' },
  /* Startheer (30-state.js startHeer): Plünderer und Speerträger */
  startheer: ['bAX', 'bSP'],
  /* Charaktere (14-chars.js): rk Rang (1 Unteroffizier, 2 Held/Spezialist, 3 General), need Rezept, fx Wirkung je Stufe */
  charaktere: {
    bRF: { fac: 'ba', n: 'Sippenführer', rk: 1, need: ['l', 't'], ic: 'u-axe', fx: { atk: 1 } },
    bSA: { fac: 'ba', n: 'Geisterschamane', rk: 2, need: ['u', 'p'], ic: 'ic-KL', fx: { heal: 2 } },
    bRK: { fac: 'ba', n: 'Blutrecke', rk: 2, need: ['c', 'a'], ic: 'ic-HE', fx: { atk: 2, hpP: 10, ls: true } },
    bTM: {
      fac: 'ba',
      n: 'Bestienmeister',
      rk: 2,
      need: ['o', 'u'],
      ic: 'u-wolf',
      fx: { atk: 1, ini: 1, spd: 0.5 }
    },
    bHT: { fac: 'ba', n: 'Kriegshäuptling', rk: 3, gen: 1, need: ['s', 'k'], ic: 'ic-GE', fx: { aura: 1 } }
  },
  /* Helden (33-heroes.js): hf Volk, base Charakter als Vorlage, fx Wirkung, art eigenes Artefakt */
  helden: {
    /* Barbaren */
    hBA1: { hf: 'ba', base: 'bRF', rk: 1, n: 'Hrodgar Blutaxt', ti: 'der Unbeugsame', fx: { atk: 2, hpP: 5, tr: { berserk: 1 } }, art: ['xBA1', 'Blutaxt', { atk: 4 }, null, 'LI', '#e0505a'], lore: 'Sieben Narben, sieben Fehden, kein einziger Schritt zurück.' },
    hBA2: { hf: 'ba', base: 'bSA', rk: 2, n: 'Vala Aschenseherin', ti: 'Stimme der Ahnen', fx: { heal: 3, tr: { revive: 1 } }, art: ['xBA2', 'Ahnenschädel', { hp: 8, arm: 1 }, null, 'KL', '#d8d0b8'], lore: 'Die Toten flüstern ihr, wer heute noch nicht sterben darf.' },
    hBA3: { hf: 'ba', base: 'bHT', rk: 3, gen: 1, n: 'Wulfgar Sturmbringer', ti: 'König der Stämme', fx: { aura: 2, tr: { fear: 1 } }, art: ['xBA3', 'Hörnerhelm der Stämme', { arm: 2, atk: 2 }, null, 'GE', '#f2c64c'], lore: 'Zwölf Stämme, ein Horn – wenn er ruft, bebt die Steppe.' }
  },
  /* Fähigkeit je Helden-Artefakt (33-held-art.js) */
  heldenartefakte: {
    /* Barbaren */
    xBA1: { ls: 1, lsF: 0.35 } /* Blutaxt */,
    xBA2: { fear: 1 } /* Ahnenschädel */,
    xBA3: { sap: 1 } /* Hörnerhelm der Stämme */
  },
  /* Merkmale, die nur Charaktere dieses Volkes bekommen (33-merkmale.js) */
  merkmale: {
    /* ── Merkmale je Volk (nur Charaktere dieses Volkes; eines davon kommt oft ins Angebot) ── */
    ba_blut: { fac: 'ba', n: 'Blutrausch', d: 'Regiment: Hetzjagd +2 gegen Verwundete', fx: { tr: { hunt: 2 } } },
    ba_sippe: { fac: 'ba', n: 'Sippenruf', d: 'nach jedem Sieg +15 Rekruten', eco: 'winRek', v: 15, ok: () => typeof rekOn === 'function' && rekOn() },
    /* Feldzug-Merkmale ohne Rekruten (Florens, 3.12., 09:43): je Volk eines, das immer geht */
    ba_troph: { fac: 'ba', n: 'Trophäenjäger', d: 'nach jedem Sieg 1 Knochen oder Leder (Güte 3)', eco: 'winRaw', v: ['c', 'l'] }
  },
  /* Volksstrategie (22-strat-volk.js) */
  strategien: {
    wildjagd: {
    fac: 'ba',
    ic: 'u-wolf',
    place: 'linie',
    n: 'Wilde Jagd',
    d: 'Bestien und Reiterei stürmen voraus und reißen Lücken, das Fußvolk folgt langsam nach. Die Vorhut ist in den ersten 20 s um 20 % schneller.',
    fit: R => svOk(R.mon + R.cav >= 2, 2 + R.mon + R.cav, `${R.mon + R.cav} Bestien und Reiter für die Vorhut`, 'braucht 2 Bestien- oder Reiterregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'mon' || r === 'cav') return 'brk';
      if (r === 'line' || r === 'pike') return 'slow';
      return null;
    },
    spd: u => (CTX.t < 20 && ['mon', 'cav'].includes(roleOf(u)) ? 1.2 : 1)
  }
  },
  /* Schaubild der Volksstrategie für das Strategie-Fenster (22-strat-volk.js, 42-strat-bild.js) */
  strategiebilder: {
    /* Bestien und Reiter voraus, Fußvolk folgt langsam */
    wildjagd: () =>
    SB.cav(26, 36) + SB.arr(26, 33, 32, 16) + SB.cav(50, 32) + SB.arr(50, 29, 50, 16) + SB.cav(74, 36) + SB.arr(74, 33, 68, 16) +
    [32, 50, 68].map(x => SB.ft(x, 52) + SB.arr(x, 49, x, 42, ' sbs2')).join('')
  },
  /* Mischung des KI-Heers nach Truppenart (32-ai.js) */
  kimix: { linie: 0.45, fern: 0.05, reiter: 0.25, spezial: 0.25 } /* 9.12.: Bestien + Fußvolk, kaum Fernkampf */,
  /* Namen für den Erzfeind dieses Volkes (33-glory.js) */
  erzfeindnamen: ['Ragnulf', 'Hrothi', 'Skarde', 'Hjalmund'],
  /* Stimme des gegnerischen Generals dieses Volkes (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Ich rieche euch seit drei Tagen. Ihr stinkt nach Angst und Stadt.', 'Meine Krieger haben gewettet, wie lange ihr steht. Keiner hat mehr als bis Mittag gesetzt.'],
    unit: [(n, v) => `Meine ${n} ${v}. Danach trinken wir aus euren Schädeln.`, (n, v) => `Wenn meine ${n} kommen, zittert der Boden – sie ${v}.`],
    it: [n => `Seht ihr ${n}? Noch warm vom Blut des letzten Mannes, der mir drohte.`],
    won: ['Euer letzter Feldherr hat um Gnade gefleht. Hat ihm nichts genützt.'],
    lost: ['Seit eurem Sieg trage ich keinen Bart mehr. Ich habe geschworen, ihn erst mit eurem Blut wachsen zu lassen.'],
    taunt: ['Für die Ahnen!', 'Schädel für den Thron!'],
    bye: ['Die Hörner rufen. Kommt, wenn ihr euch traut.', 'Esst gut heute Abend. Es ist euer letztes Mahl.']
  },
  /* Spott des gegnerischen Generals über dieses Volk, wenn man es spielt (33-foe-stimmen.js) */
  erzfeindspott: ['Barbaren. Viel Gebrüll, wenig Verstand.', 'Ich habe gehört, ihr Wilden zählt nur bis zehn. Mein Heer ist größer.'],
  /* Rede des Erzfeinds dieses Volkes (33-foe-rede.js) */
  erzfeindrede: {
    hi: ['Hört ihr die Hörner? Das ist euer Totenlied, Flachländer.', 'Die Ahnen haben mir eure Schädel versprochen.', 'Ich habe Bären mit bloßen Händen erwürgt. Ihr seid kleiner.'],
    unit: (n, v) => `Meine ${n} ${v} – und sie lachen dabei.`,
    it: n => `Seht ihr ${n}? Ich habe es einem König abgenommen. Seinen Kopf auch.`,
    won: 'Eure Gefallenen schmücken schon meine Zeltstangen. Es ist Platz für mehr.',
    lost: 'Ihr habt mich einmal geschlagen. Die Ahnen haben es mir nicht verziehen. Ihr werdet büßen.',
    taunt: ['Blut für die Ahnen!', 'Zerschmettert sie!', 'Kein Schritt zurück!']
  },
  /* Endgegner dieses Volkes: Namen und Artefakt (33-boss.js) */
  boss: { n: ['Khagan Brannok', 'Ragnar Schädelthron'], a: 'xBba' },
  /* Rufe der eigenen Truppen (42-stimmen.js) */
  stimmen: ['Für die Ahnen!', 'Heute fließt Blut!', 'Wer zuletzt steht, trinkt zuerst!'],
  /* Erkennungszeichen der seltenen Einheiten und ihrer Abarten: [Farbe, Zeichen] (48-gfx-rare.js) */
  zeichen: {
    bBZ: ['#c02020', 'skull'],
    bKC: ['#ece4cc', 'horn'],
    bES: ['#4a9a3a', 'leaf'],
    bTT: ['#e0a040', 'totem'],
    bAD: ['#f4f0e6', 'wing'],
    bJR: ['#f0ece0', 'wing']
  },
  /* Farben der Helden-Bilder (40-chrpix.js): sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
  heldfarben: { sk: '#d9a67a', hr: '#6b3a1c', mt: '#8a8680', cl: '#8c2f2a', fur: '#7a5634', ac: '#e8dcc0', ey: '#2a4a6a' },
  /* Farben der Figuren auf dem Feld (48-gfx-figures.js) */
  figurfarben: { sk: '#c99470', hr: '#5e3418', mt: '#6f6a64', fur: '#7a5634', wood: '#7b5530', horse: '#6b4428' },
  /* Gestalt der Figuren auf dem Feld (48-gfx-folk.js) */
  /* sc Größe, sw Schulterbreite, sd Rumpftiefe */
  figurmass: { sc: 1.02, sw: 0.96, sd: 0.52 },
  /* Bildstreifen unter den Reitern und Heerlager (42-tabscene-volk.js): Gestalt, Farben, Zeltform */
  bildstreifen: {
    fig: 'man',
    skin: '#d9a67a',
    flag: ['#9c2f2c', '#d9a441'],
    cloth: ['#7a2e2c', '#6b4a2a', '#35603a', '#5a4a3a'],
    helm: '#8a6a4a',
    wood: ['#3a2a1c', '#44311f'],
    sky: ['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44'],
    tent: 'hide',
    tc: ['#6b4a2a', '#8a6a3c', '#2a1a10']
  },
  /* Farbe des Volkes in der Werkstatt (42-forge-volk.js) */
  werkfarbe: '#9c2f2c',
  /* Pixel-Stücke der Werkstatt (42-forge-volk.js): [x, y, b, h, Farbe, Klasse?] */
  werkstuecke: {
    schaedel: [
      [0, 0, 2, 1, '#c8b890'], [0, 1, 1, 3, '#c8b890'], [12, 0, 2, 1, '#c8b890'], [13, 1, 1, 3, '#c8b890'], [3, 2, 8, 6, '#e8e0c8'], [2, 4, 1, 3, '#e8e0c8'],
      [11, 4, 1, 3, '#e8e0c8'], [4, 4, 2, 2, '#1a1614'], [8, 4, 2, 2, '#1a1614'], [6, 6, 2, 1, '#1a1614'], [4, 8, 6, 2, '#d8d0b8'], [5, 9, 1, 1, '#1a1614'], [8, 9, 1, 1, '#1a1614']
    ],
    fell: [
      [1, 3, 14, 6, '#7a5634'], [0, 5, 16, 3, '#6a4a2a'], [2, 2, 3, 1, '#8a6a44'], [9, 2, 4, 1, '#8a6a44'], [3, 9, 2, 2, '#5a3d22'],
      [8, 9, 2, 2, '#5a3d22'], [12, 9, 2, 1, '#5a3d22'], [4, 4, 1, 1, '#a88a5a'], [10, 5, 1, 1, '#a88a5a']
    ]
  },
  /* Bildstreifen „Schmiede“: Dinge des Volkes (42-forge-volk.js) */
  /* Schädel mit Hörnern an der Wand, Fellteppich */
  werkszene(g, W, H, t) {
    const gy = H - 4,
      x = Math.round(W * 0.5);
    for (const [dx, dy] of [[0, 3], [9, 6]]) {
      tpx(g, x + dx, dy, 5, 4, '#e8e0c8');
      tpx(g, x + dx + 1, dy + 1, 1, 1, '#1a1614');
      tpx(g, x + dx + 3, dy + 1, 1, 1, '#1a1614');
      tpx(g, x + dx - 1, dy - 1, 1, 2, '#c8b890');
      tpx(g, x + dx + 5, dy - 1, 1, 2, '#c8b890');
    }
    tpx(g, x - 4, gy - 1, 22, 2, '#7a5634');
    tpx(g, x - 3, gy - 1, 3, 1, '#8a6a44');
  }
});
