/* Autobattler · Neutrales Heer: Raubritter (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Das ganze Heer in einer Datei: Bilder und Stimme als Teile (regVolkTeil), dann die Anmeldung (regNeutral, 19-neutral.js)
   mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke), Gewichten, Namen und Figuren.
   Figuren (gfx): Draufsicht, Blick nach −y, r = halber Körper; Werkzeuge aus 48-gfx-*: gfEll, gfPoly, gfStick, gfMix,
   gfMan. Gezeichnet wird erst in der Schlacht – die Werkzeuge stehen dann bereit.
   Neues neutrales Heer: Ordner kopieren, füllen, in src/module.json hinter die anderen Heere eintragen; in den
   Landschaften (inhalt/biome/) sein Gewicht unter neutrale nennen. */
regVolkTeil('nk', {
  /* Wappenbild je Einheit (19-neutral-bild.js, Bildsprache wie UICO in 40-icons.js) */
  wappenbilder: { nRR: 'm:horse|spear+greathelm', nKN: 'm:horse|pennant', nBK: 'b:tower|spear', nGW: 'greathelm+coin', nWI: 'b:boar|bow' },
  /* Fahne über den Regimentern (44 × 44 wie FLAG) */
  fahne: 'M7 7H37V36H25L22 41 19 36H7Z',
  /* Zeichen am Lager */
  lagerzeichen: '<path fill="currentColor" d="M5 22.4V9.8C5 6.4 7.8 4.6 12 4.6S19 6.4 19 9.8V22.4ZM5.6 6.4C3.6 5.4 2.4 3.4 2.4 1.2 4.2 2.6 6 3.4 7.6 4.6ZM18.4 6.4C20.4 5.4 21.6 3.4 21.6 1.2 19.8 2.6 18 3.4 16.4 4.6Z"/><path fill="#0008" d="M6.6 11.6H17.4V13H6.6ZM11.4 13H12.6V21H11.4Z"/>',
  /* Wappen des Heeres */
  wappen: { f: '#1e1a18', s: '#c9a23a', r: '#c9a23a' },
  /* Lager des Heeres auf dem Feld */
  /* Raubritter: Bergfried mit Palisade, Wappen schwarz-gold */
  lager: () =>
      `<circle cx="20" cy="21" r="13.6" fill="none" stroke="#5a4228" stroke-width="2.4" stroke-dasharray="1.6 1"/>` +
      `<rect x="13" y="13" width="14" height="14" fill="#7a746a" stroke="#000" stroke-width=".6"/>` +
      [13, 17, 21, 25].map(x => `<rect x="${x}" y="11.4" width="2" height="2.4" fill="#7a746a" stroke="#000" stroke-width=".4"/>`).join('') +
      `<rect x="16.6" y="17" width="6.8" height="6.8" fill="#1e1a18" stroke="#000" stroke-width=".4"/><path d="M16.6 17H20V20.4H16.6ZM20 20.4H23.4V23.8H20Z" fill="#c9a23a"/>`,
  /* Farben der Anführer-Bilder (wie CPX_FAC in 40-chrpix.js) */
  portraitfarben: { sk: '#d4a684', hr: '#3a2a1a', mt: '#9a9aa4', cl: '#1e1a18', fur: '#3a3030', ac: '#c9a23a', ey: '#6a4a2a' },
  /* Bauteile der Anführer-Bilder */
  portraitteile(p) {
    p.body = 'bodyArmor';
    p.hat = 'helmGreat';
    p.hair = null;
    p.beard = null;
    p.top = null;
    p.gear = 'spear';
    p.shield = true;
  },
  /* Umhangfarbe des Anführers auf dem Feld (48-gfx-neutral.js) */
  anfuehrerfarbe: '#1e1a18',
  /* Stimme des Anführers (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['Ihr betretet das Land derer von meinem Haus. Das kostet Zoll.', 'Ein Ritter fordert Wegegeld. Ihr zahlt in Gold oder in Blut.', 'Mein Großvater hat diese Furt schon gehalten. Ich halte sie noch.'],
    unit: [(n, v) => `Meine ${n} ${v} – in Eisen von Kopf bis Huf.`],
    it: [n => `${n} – Erbstück meines Hauses. Es hat Grafen gefällt.`],
    won: ['Euer Zoll vom letzten Mal war großzügig. Ich nehme heute mehr.'],
    lost: ['Ihr habt meine Ehre beschmutzt. Das wird gesühnt.'],
    taunt: ['Lanzen fällt!', 'Für Burg und Banner!'],
    bye: ['Meine Herolde werden eure Niederlage verkünden.']
  }
});
/* Raubritter: wenige, schwer gepanzert, Lanzen – fordern Wegzoll */
regNeutral('nk', {
  n: 'Raubritter',
  d: 'Verarmte Ritter, die von ihren Burgen aus Zoll erpressen: wenige, aber in schwerem Eisen.',
  names: ['Die Herren von Rabeneck', 'Der Bund vom Schwarzen Turm', 'Ritter Kuno und sein Gefolge', 'Die Zöllner von Eisenfurt'],
  w: { nRR: 3, nKN: 2, nBK: 2, nGW: 2, nWI: 1 },
  units: {
    nRR: { n: 'Raubritter', r: '--', role: 'reiter', hp: 40, atk: 6, arm: 4, ini: 4, val: 5, spd: 7, cls: 'cav', tr: 10, meta: ['morale'], charge: 1, wp: 'lance', mnt: 'horse', sym: 'u-lance', dx: 'Schwere Lanzen, schwere Pferde, kein Gewissen' },
    nKN: { n: 'Knappen', r: '--', role: 'leicht', hp: 26, atk: 4, arm: 2, ini: 5, val: 3, spd: 8, cls: 'cav', tr: 12, meta: ['recon'], wp: 'spear', mnt: 'horse', sym: 'u-shoe', dx: 'Junge Reiter, die ihren Herren nacheifern' },
    nBK: { n: 'Burgknechte', r: '--', role: 'linie', hp: 32, atk: 3, arm: 2, ini: 4, val: 2, spd: 4.6, cls: 'foot', tr: 28, meta: ['camp'], wp: 'spear', sym: 'ic-SI', dx: 'Die Besatzung der Burg, mit Spieß und Kettenhemd' },
    nGW: { n: 'Gepanzerte Wegzöllner', r: '--', role: 'schwer', hp: 40, atk: 5, arm: 4, ini: 3, val: 4, spd: 4, cls: 'heavy', tr: 16, meta: ['drill'], wp: 'sword', sym: 'u-axe', dx: 'Abgesessene Ritter in Plattenrüstung' },
    nWI: { n: 'Wilderer', r: '--', role: 'schuetzen', hp: 16, atk: 3, arm: 0, ini: 5, val: 3, spd: 5, cls: 'foot', tr: 20, meta: ['hunt'], rng: 3, wp: 'xbow', sym: 'u-star', dx: 'Jäger aus den Bannwäldern der Ritter' }
  },
  /* Plakette: eigene Umrissform (40-icons.js, FSH) */
  fsh: 'M6 4H42V22C42 34 34 42 24 46 14 42 6 34 6 22Z',
  /* Raubritter: Topfhelm mit Sehschlitz und Hörnerzier, Wappenrock schwarz-gold geviert, Schulterplatten */
  gfx: {
    pal: { sk: '#d4a684', hr: '#3a2a1a', mt: '#8a8a94', fur: '#3a3030', wood: '#3a2a1a', horse: '#3a3030' },
    folk: { sc: 1.04, sw: 0.96, sd: 0.54 },
    back(g, r, s, P) {
      gfPoly(g, [[-0.5 * r, 0.1 * r], [0, 0.1 * r], [0, 0.74 * r], [-0.44 * r, 0.74 * r]], '#1e1a18');
      gfPoly(g, [[0, 0.1 * r], [0.5 * r, 0.1 * r], [0.44 * r, 0.74 * r], [0, 0.74 * r]], '#c9a23a');
      gfPoly(g, [[-0.2 * r, 0.42 * r], [0, 0.42 * r], [0, 0.74 * r], [-0.24 * r, 0.74 * r]], '#c9a23a');
      gfPoly(g, [[0, 0.42 * r], [0.2 * r, 0.42 * r], [0.24 * r, 0.74 * r], [0, 0.74 * r]], '#1e1a18');
      return true;
    },
    shoulders(g, r, s, P, S, F) {
      const x = (F.sw - 0.12) * r;
      for (const k of [-1, 1]) {
        gfEll(g, k * x, -0.02 * r, 0.3 * r, 0.3 * r, P.mt);
        gfStick(g, k * (x - 0.18 * r), -0.02 * r, k * (x + 0.18 * r), -0.02 * r, r * 0.05, gfMix(P.mt, 1.35));
      }
      return true;
    },
    head(g, r, fc, side, P, heavy) {
      const y = -0.02 * r,
        h = 0.4 * r;
      for (const k of [-1, 1]) {
        gfStick(g, k * 0.24 * r, y + 0.05 * r, k * 0.62 * r, y + 0.32 * r, r * 0.13, '#1e1a18');
        gfStick(g, k * 0.24 * r, y + 0.05 * r, k * 0.6 * r, y + 0.3 * r, r * 0.06, '#c9a23a');
      }
      gfPoly(g, [[-h, y - h * 0.95], [h, y - h * 0.95], [h * 1.02, y + h], [-h * 1.02, y + h]], P.mt);
      gfStick(g, -h * 0.75, y - h * 0.4, h * 0.75, y - h * 0.4, r * 0.07, '#111');
      gfStick(g, 0, y - h * 0.9, 0, y + h * 0.9, r * 0.06, gfMix(P.mt, 1.35));
      return true;
    }
  },
  nem: ['Ritter Kuno', 'Burgvogt Hagen', 'Die Herrin von Rabeneck', 'Eberhard Eisenzoll', 'Junker Wolfram', 'Die Zöllnerin']
});
