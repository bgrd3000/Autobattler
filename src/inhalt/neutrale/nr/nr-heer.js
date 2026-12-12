/* Autobattler · Neutrales Heer: Renegaten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Das ganze Heer in einer Datei: Bilder und Stimme als Teile (regVolkTeil), dann die Anmeldung (regNeutral, 19-neutral.js)
   mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke), Gewichten, Namen und Figuren.
   Figuren (gfx): Draufsicht, Blick nach −y, r = halber Körper; Werkzeuge aus 48-gfx-*: gfEll, gfPoly, gfStick, gfMix,
   gfMan. Gezeichnet wird erst in der Schlacht – die Werkzeuge stehen dann bereit.
   Neues neutrales Heer: Ordner kopieren, füllen, in src/module.json hinter die anderen Heere eintragen; in den
   Landschaften (inhalt/biome/) sein Gewicht unter neutrale nennen. */
regVolkTeil('nr', {
  /* Wappenbild je Einheit (19-neutral-bild.js, Bildsprache wie UICO in 40-icons.js) */
  wappenbilder: { nFF: 'b:banner|brokensword', nSP: 'r:pole+coin', nAA: 'xbow+coin', nDS: 'x:sword+coin' },
  /* Fahne über den Regimentern (44 × 44 wie FLAG) */
  fahne: 'M7 7H37V34L30 28 26 38 20 30 13 36 11 29 7 33Z',
  /* Zeichen am Lager */
  lagerzeichen: '<path fill="currentColor" d="M10.6 22.6V19.4H9V17.6H15V19.4H13.4V22.6ZM7 16.4H17V14.6H7ZM10.8 14.4V8.6L13.2 7.4V14.4ZM11.6 6.2L14 4.6 14.6 1.4 12.4 3.4Z"/>',
  /* Wappen des Heeres */
  wappen: { f: '#5a2a26', s: '#d8d0c0', r: '#7a7a82' },
  /* Lager des Heeres auf dem Feld */
  /* Söldnerlager: Zelte im Viereck, zerrissene Fahne, Waffenständer */
  lager: () =>
      [[11, 12], [29, 12], [11, 28], [29, 28]]
        .map(([x, y]) => `<path d="M${x - 5} ${y + 3.4}L${x} ${y - 3.6}L${x + 5} ${y + 3.4}Z" fill="#8a8470" stroke="#000" stroke-width=".5"/><path d="M${x - 1.4} ${y + 3.4}L${x} ${y - 1}L${x + 1.4} ${y + 3.4}Z" fill="#3a3428"/>`)
        .join('') +
      `<path d="M14 20H26" stroke="#4a4038" stroke-width="1.2"/>` +
      [16, 19, 22, 25].map(x => `<path d="M${x} 16V24" stroke="#9aa0a8" stroke-width=".9"/>`).join('') +
      `<path d="M30 20V31" stroke="#3b2a18" stroke-width=".8"/><path d="M30 20.4H36L34 22.4 36.4 24.6H30Z" fill="#8a3a2a" stroke="#000" stroke-width=".4"/>`,
  /* Farben der Anführer-Bilder (wie CPX_FAC in 40-chrpix.js) */
  portraitfarben: { sk: '#d0a080', hr: '#5a4a3a', mt: '#8a8a92', cl: '#5a2a26', fur: '#4a3a34', ac: '#d8c8a0', ey: '#4a6a8a' },
  /* Bauteile der Anführer-Bilder */
  portraitteile(p) {
    p.body = 'bodyArmor';
    p.hat = 'hat';
    p.top = 'feather';
    p.gear = 'sword';
    p.shield = false;
  },
  /* Umhangfarbe des Anführers auf dem Feld (48-gfx-neutral.js) */
  anfuehrerfarbe: '#5a2a26',
  /* Stimme des Anführers (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Wir haben einmal unter einem Banner gekämpft. Es hat uns verraten. Euch wird keins retten.', 'Kein Sold, kein Herr, keine Gnade. So ist das jetzt.'],
    unit: [(n, v) => `Meine ${n} ${v} – gedrillt in zwanzig Feldzügen.`],
    it: [n => `${n} – Lohn für zehn Jahre Dienst, den uns keiner gezahlt hat.`],
    won: ['Wir haben euch schon einmal gezeigt, was Drill bedeutet.'],
    lost: ['Ihr habt uns geschlagen. Wir haben gelernt. Soldaten lernen.'],
    taunt: ['Haltet die Reihe!', 'Für keinen König!'],
    bye: ['Zahlt, oder wir holen uns den Sold selbst.']
  }
});
/* Renegaten: abtrünnige Soldaten – geordnet, gut gerüstet, Piken und Armbrüste */
regNeutral('nr', {
  n: 'Renegaten',
  d: 'Fahnenflüchtige eines zerschlagenen Heeres: Drill und Rüstung, aber kein Herr mehr.',
  names: ['Das Verlorene Fähnlein', 'Die Eidbrecher', 'Hauptmann Grauwolfs Haufen', 'Die Söhne ohne Sold', 'Das Schwarze Regiment'],
  w: { nFF: 3, nSP: 2, nAA: 2, nDS: 2 },
  units: {
    nFF: { n: 'Fahnenflüchtige', r: '--', role: 'linie', hp: 36, atk: 4, arm: 2, ini: 4, val: 3, spd: 4.6, cls: 'foot', tr: 30, meta: ['drill'], wp: 'spear', sym: 'ic-SI', dx: 'Ausgebildete Soldaten, die keinem Banner mehr folgen' },
    nSP: { n: 'Söldnerpiken', r: '--', role: 'speere', hp: 40, atk: 3, arm: 2, ini: 3, val: 3, spd: 4.2, cls: 'foot', tr: 36, meta: ['drill'], pike: 2, wp: 'pike', sym: 'u-lance', dx: 'Ein Igel aus Piken – Reiter meiden sie' },
    nAA: { n: 'Abtrünnige Armbruster', r: '--', role: 'schuetzen', hp: 20, atk: 4, arm: 1, ini: 4, val: 3, spd: 4.4, cls: 'foot', tr: 24, meta: ['hunt'], rng: 2.6, wp: 'xbow', sym: 'u-star', dx: 'Schießen auf den, der zahlt – heute auf dich' },
    nDS: { n: 'Doppelsöldner', r: '--', role: 'schwer', hp: 40, atk: 6, arm: 2, ini: 4, val: 4, spd: 4.4, cls: 'heavy', tr: 20, meta: ['morale'], wp: 'axe', sym: 'u-axe', dx: 'Zweihänder vorn in der Schlacht, doppelter Sold' }
  },
  /* Plakette: eigene Umrissform (40-icons.js, FSH) */
  fsh: 'M15 3H33L45 15V33L33 45H15L3 33V15Z',
  /* Renegaten: Eisenhut mit breiter Krempe, zerrissene Feldbinde in der Farbe des alten Herrn */
  gfx: {
    pal: { sk: '#d0a080', hr: '#5a4a3a', mt: '#7a7a82', fur: '#5a4040', wood: '#4a3a2a', horse: '#5a4a3a' },
    folk: { sc: 1, sw: 0.9, sd: 0.5 },
    back(g, r, s, P) {
      gfStick(g, -0.5 * r, 0.05 * r, 0.42 * r, 0.6 * r, r * 0.16, '#8a3a2a');
      gfPoly(g, [[0.36 * r, 0.52 * r], [0.52 * r, 0.62 * r], [0.44 * r, 0.9 * r], [0.38 * r, 0.74 * r], [0.3 * r, 0.86 * r]], '#8a3a2a');
      return true;
    },
    head(g, r, fc, side, P, heavy) {
      const y = -0.02 * r,
        h = 0.4 * r;
      gfEll(g, 0, y, h * 1.45, h * 1.35, gfMix(P.mt, 0.85));
      gfEll(g, 0, y, h * 0.85, h * 0.85, P.mt, 0, 1);
      gfEll(g, -0.1 * r, y - 0.12 * r, 0.12 * r, 0.08 * r, gfMix(P.mt, 1.35), 0, 0);
      /* abgerissene Feder */
      gfStick(g, 0.2 * r, y + 0.1 * r, 0.42 * r, y + 0.5 * r, r * 0.08, '#c8b890');
      return true;
    }
  },
  nem: ['Hauptmann Grauwolf', 'Feldwebel Ohnehand', 'Ritter Abgeschworen', 'Die Witwe vom Pass', 'Kanonier Brenner', 'Bruder Ohnegott']
});
