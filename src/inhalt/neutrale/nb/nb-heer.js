/* Autobattler · Neutrales Heer: Banditen (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Das ganze Heer in einer Datei: Bilder und Stimme als Teile (regVolkTeil), dann die Anmeldung (regNeutral, 19-neutral.js)
   mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke), Gewichten, Namen und Figuren.
   Figuren (gfx): Draufsicht, Blick nach −y, r = halber Körper; Werkzeuge aus 48-gfx-*: gfEll, gfPoly, gfStick, gfMix,
   gfMan. Gezeichnet wird erst in der Schlacht – die Werkzeuge stehen dann bereit.
   Neues neutrales Heer: Ordner kopieren, füllen, in src/module.json hinter die anderen Heere eintragen; in den
   Landschaften (inhalt/biome/) sein Gewicht unter neutrale nennen. */
regVolkTeil('nb', {
  /* Wappenbild je Einheit (19-neutral-bild.js, Bildsprache wie UICO in 40-icons.js) */
  wappenbilder: { nWL: 'b:bandit|club', nHS: 'b:tree|xbow', nMS: 'x:dagger+bandit', nBR: 'm:horse|club', nSL: 'club+fist' },
  /* Fahne über den Regimentern (44 × 44 wie FLAG) */
  fahne: 'M7 7H37L34 15 37 22 33 29 35 36 28 32 22 38 17 31 10 35 11 27 7 22Z',
  /* Zeichen am Lager */
  lagerzeichen: '<path fill="currentColor" d="M12 1.4C17.2 1.4 20.2 5.8 20.2 11.4V22.6H3.8V11.4C3.8 5.8 6.8 1.4 12 1.4Z"/><path fill="#0008" d="M7.6 9.4H16.4V12.6H7.6ZM6.4 14.2C9.6 15.6 14.4 15.6 17.6 14.2L16.6 17.6 12 19.4 7.4 17.6Z"/>',
  /* Wappen des Heeres */
  wappen: { f: '#2e3a22', s: '#c8463a', r: '#8a7a54' },
  /* Lager des Heeres auf dem Feld */
  /* Räuberlager: Unterstände aus Ästen im Kreis, Feuer, ein geraubter Wagen */
  lager: () =>
      [[10, 12], [30, 12], [8, 26], [32, 26], [20, 31]]
        .map(([x, y]) => `<path d="M${x - 4} ${y + 3}L${x} ${y - 3.4}L${x + 4} ${y + 3}Z" fill="#3c4a2c" stroke="#000" stroke-width=".5"/><path d="M${x} ${y - 3.4}V${y + 3}" stroke="#1e2414" stroke-width=".6"/>`)
        .join('') +
      `<rect x="15.4" y="7.6" width="9" height="5.4" rx=".8" fill="#7a5430" stroke="#000" stroke-width=".5"/><circle cx="16.6" cy="13.4" r="1.4" fill="#2a1e14"/><circle cx="23.2" cy="13.4" r="1.4" fill="#2a1e14"/>` +
      `<circle cx="20" cy="21" r="2.6" fill="#3a2a1a"/><path d="M20 17.6C21.6 19.4 22 20.8 20 22.8 18 20.8 18.4 19.4 20 17.6Z" fill="#f08a2a"/>`,
  /* Farben der Anführer-Bilder (wie CPX_FAC in 40-chrpix.js) */
  portraitfarben: { sk: '#c89a76', hr: '#4a3a2a', mt: '#6a6458', cl: '#3c4a2c', fur: '#5a4a30', ac: '#a83a2e', ey: '#c8b060' },
  /* Bauteile der Anführer-Bilder */
  portraitteile(p) {
    p.body = 'bodyFur';
    p.hat = 'hood';
    p.top = null;
    p.gear = 'sword';
    p.shield = false;
  },
  /* Umhangfarbe des Anführers auf dem Feld (48-gfx-neutral.js) */
  anfuehrerfarbe: '#2e3a22',
  /* Stimme des Anführers (33-foe-stimmen.js) */
  /* neutrale Heere */
  erzfeindstimmen: {
    hi: ['Hübsche Wagen habt ihr da. Wär doch schade, wenn ihnen was passiert.', 'Das hier ist unser Wald. Wer durch will, zahlt – oder blutet.', 'Ihr seid weit weg von zu Hause, Herrschaften.'],
    unit: [(n, v) => `Meine ${n} ${v} – und nehmen sich, was übrig bleibt.`],
    it: [n => `${n}? Hab ich einem Kaufmann abgenommen. Er braucht's nicht mehr.`],
    won: ['Ihr habt uns schon einmal eure Wagen geschenkt. Danke noch mal.'],
    lost: ['Letztes Mal hattet ihr Glück. Diesmal sind wir mehr.'],
    taunt: ['Holt euch die Wagen!', 'Keine Zeugen!'],
    bye: ['Legt das Gold auf den Weg und wir vergessen euch.', 'Die Krähen warten schon.']
  }
});
/* Banditen: viele, schlecht gerüstet, schnell – Hinterhalt und Messer */
regNeutral('nb', {
  n: 'Banditen',
  d: 'Gesindel aus den Wäldern: viele Klingen, wenig Rüstung, schnell im Hinterhalt.',
  names: ['Die Rote Hand', 'Wolfsbande vom Krähenpass', 'Die Galgenvögel', 'Schwarzer Jorgs Leute', 'Die Heckenreiter'],
  w: { nWL: 3, nHS: 2, nMS: 2, nBR: 2, nSL: 1 },
  units: {
    nWL: { n: 'Wegelagerer', r: '--', role: 'linie', hp: 30, atk: 3, arm: 0, ini: 5, val: 2, spd: 5.2, cls: 'foot', tr: 30, meta: ['loot'], wp: 'sword', sym: 'u-hood', dx: 'Gesindel mit Knüppeln und rostigen Schwertern' },
    nHS: { n: 'Heckenschützen', r: '--', role: 'schuetzen', hp: 16, atk: 3, arm: 0, ini: 5, val: 3, spd: 5, cls: 'foot', tr: 20, meta: ['hunt'], rng: 2.4, wp: 'xbow', sym: 'u-star', dx: 'Armbrüste aus dem Unterholz' },
    nMS: { n: 'Messerstecher', r: '--', role: 'plaenkler', hp: 18, atk: 4, arm: 0, ini: 7, val: 2, spd: 6.5, cls: 'foot', tr: 18, meta: ['hunt'], skir: 1, hunt: 1, wp: 'sword', sym: 'u-hood', dx: 'Flinke Klingen, die Verwundete jagen' },
    nBR: { n: 'Bandenreiter', r: '--', role: 'leicht', hp: 24, atk: 4, arm: 1, ini: 6, val: 3, spd: 8, cls: 'cav', tr: 12, meta: ['recon'], wp: 'spear', mnt: 'horse', sym: 'u-shoe', dx: 'Gestohlene Pferde, schnelle Überfälle' },
    nSL: { n: 'Schläger', r: '--', role: 'schwer', hp: 36, atk: 5, arm: 2, ini: 4, val: 3, spd: 4.6, cls: 'foot', tr: 16, meta: ['drill'], wp: 'hammer', sym: 'u-axe', dx: 'Die Leibwache des Bandenführers' }
  },
  /* Plakette: eigene Umrissform (40-icons.js, FSH) */
  fsh: 'M24 3L30 8 38 6 40 14 46 20 41 27 44 35 36 38 32 45 24 41 16 45 12 38 4 35 7 27 2 20 8 14 10 6 18 8Z',
  /* Banditen: zerlumpter Kapuzenumhang, Kapuze mit Zipfel, Halstuch */
  gfx: {
    pal: { sk: '#c89a76', hr: '#4a3a2a', mt: '#6a5a44', fur: '#5a4a30', wood: '#4a3a24', horse: '#6a4a2a' },
    folk: { sc: 0.96, sw: 0.82, sd: 0.46 },
    back(g, r, s, P) {
      const c = gfMix(P.fur, 0.9);
      gfPoly(g, [[-0.6 * r, 0.05 * r], [0.6 * r, 0.05 * r], [0.5 * r, 0.7 * r], [0.3 * r, 0.6 * r], [0.16 * r, 0.82 * r], [0, 0.66 * r], [-0.18 * r, 0.86 * r], [-0.32 * r, 0.62 * r], [-0.5 * r, 0.74 * r]], c);
      return true;
    },
    head(g, r, fc, side, P, heavy) {
      const y = -0.02 * r,
        h = 0.4 * r,
        hood = heavy ? gfMix(P.mt, 0.8) : '#3c4a2c';
      /* Zipfel nach hinten, Kapuze, dunkles Gesicht vorn, rotes Halstuch */
      gfPoly(g, [[-0.16 * r, y + h * 0.6], [0.16 * r, y + h * 0.6], [0.06 * r, y + h * 1.7], [-0.04 * r, y + h * 1.6]], gfMix(hood, 0.85));
      gfEll(g, 0, y, h * 1.05, h * 1.1, hood);
      gfEll(g, 0, y - h * 0.45, h * 0.55, h * 0.42, '#1c1812', 0, 0);
      gfPoly(g, [[-h * 0.9, y + h * 0.15], [h * 0.9, y + h * 0.15], [h * 0.7, y + h * 0.42], [-h * 0.7, y + h * 0.42]], '#8a2a22', 0.6);
      return true;
    }
  },
  nem: ['Schwarzer Jorg', 'Grete Galgenstrick', 'Rotbart', 'Messer-Konz', 'Krähen-Lene', 'Der Stumme Ulf']
});
