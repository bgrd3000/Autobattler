/* Autobattler · Neutrales Heer: Monster (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Das ganze Heer in einer Datei: Bilder und Stimme als Teile (regVolkTeil), dann die Anmeldung (regNeutral, 19-neutral.js)
   mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke), Gewichten, Namen und Figuren.
   Figuren (gfx): Draufsicht, Blick nach −y, r = halber Körper; Werkzeuge aus 48-gfx-*: gfEll, gfPoly, gfStick, gfMix,
   gfMan. Gezeichnet wird erst in der Schlacht – die Werkzeuge stehen dann bereit.
   Neues neutrales Heer: Ordner kopieren, füllen, in src/module.json hinter die anderen Heere eintragen; in den
   Landschaften (inhalt/biome/) sein Gewicht unter neutrale nennen. */
regVolkTeil('nm', {
  /* Wappenbild je Einheit (19-neutral-bild.js, Bildsprache wie UICO in 40-icons.js) */
  wappenbilder: { nWR: 'r:wolf', nHB: 'b:mountain|bear', nTR: 'troll', nSZ: 'saber', nRI: 'giant' },
  /* Fahne über den Regimentern (44 × 44 wie FLAG) */
  fahne: 'M9 6C14 8 19 5 24 7S34 5 37 8L35 16 38 24 34 31 36 38 29 35 22 39 15 35 8 38 10 30 6 23 9 15Z',
  /* Zeichen am Lager */
  lagerzeichen: '<path fill="currentColor" d="M4.4 2C6.4 7.4 6.6 14.6 4.6 22 9 15.6 9.6 8.6 4.4 2ZM10.6 1.4C12.6 7.4 12.8 15.4 10.8 22.6 15.4 15.8 15.8 8.2 10.6 1.4ZM16.8 2C18.8 7.4 19 14.6 17 22 21.4 15.6 22 8.6 16.8 2Z"/>',
  /* Wappen des Heeres */
  wappen: { f: '#3a3028', s: '#d8c8a8', r: '#6a5a48' },
  /* Lager des Heeres auf dem Feld */
  /* Monsterhöhle: Felsen, Höhleneingang, Knochen */
  lager: ({ stein }) =>
      `<path d="M5 30C4 22 8 12 15 9 22 6 31 9 35 16 38 22 36 30 33 32Z" fill="#6a6258" stroke="#000" stroke-width=".6"/><path d="M14 30C14 24 16.6 20.4 20 20.4S26 24 26 30Z" fill="#1a1612"/>` +
      stein(12, 16, 5, '#6a6258') + stein(27, 14, 6, '#6a6258') + stein(31, 25, 4, '#5e564c') +
      `<path d="M9 16L13 13 17 15M24 12L29 14 31 19" stroke="#4a443c" stroke-width="1"/>` +
      [[10, 34, 20], [26, 35, -30], [33, 30, 70]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 3} ${y}H${x + 3}" stroke="#e8dcc0" stroke-width="1.1"/><circle cx="${x - 3}" cy="${y}" r=".9" fill="#e8dcc0"/><circle cx="${x + 3}" cy="${y}" r=".9" fill="#e8dcc0"/></g>`).join(''),
  /* Farben der Anführer-Bilder (wie CPX_FAC in 40-chrpix.js) */
  portraitfarben: { sk: '#7a9a5a', hr: '#3a4a2a', mt: '#6a6a5a', cl: '#4a4030', fur: '#5a5048', ac: '#c8b890', ey: '#e0c030' },
  /* Bauteile der Anführer-Bilder */
  portraitteile(p, role, sex, own) {
    p.body = 'bodyFur';
    p.head = own.giant ? 'headMan' : 'headOrc';
    p.hair = own.giant ? 'hairLong' : null;
    p.beard = own.giant ? 'beardBarb' : null;
    p.hat = null;
    p.top = own.giant ? null : 'trollHair';
    p.gear = 'club';
    p.shield = false;
  },
  /* Umhangfarbe des Anführers auf dem Feld (48-gfx-neutral.js) */
  anfuehrerfarbe: '#3a3028',
  /* Stimme des Anführers (33-foe-stimmen.js) */
  erzfeindstimmen: {
    hi: ['*Ein tiefes Grollen rollt aus dem Wald.*', '*Etwas Großes bricht durchs Unterholz. Die Pferde scheuen.*', '*Geheul, erst eines, dann viele.*'],
    unit: [(n, v) => `*Zwischen den Bäumen bewegen sich die ${n}. Sie ${v}.*`],
    it: [n => `*Zwischen den Knochen vor der Höhle glänzt etwas: ${n}.*`],
    won: ['*Die Spuren vom letzten Mal sind noch frisch. Sie erinnern sich an euren Geruch.*'],
    lost: ['*Eine Narbe im Fell, von eurer letzten Begegnung. Es hat nicht vergessen.*'],
    taunt: ['*Gebrüll!*', '*Knurren von allen Seiten.*'],
    bye: ['*Stille. Dann bricht ein Ast.*']
  }
});
/* Monster: Rudel und Ungeheuer aus der Wildnis – keine Schützen, viel Furcht */
regNeutral('nm', {
  n: 'Monster',
  d: 'Bestien der Wildnis: Wolfsrudel, Bären, Trolle und Riesen. Keine Schützen, aber Furcht und Wucht.',
  names: ['Das Rudel vom Nebelwald', 'Die Brut unter dem Berg', 'Trolle der Steinbrücke', 'Der Hunger der Wildnis'],
  w: { nWR: 3, nHB: 2, nTR: 2, nSZ: 2, nRI: 1 },
  units: {
    nWR: { n: 'Wolfsrudel', r: '--', role: 'leicht', hp: 26, atk: 4, arm: 0, ini: 7, val: 3, spd: 9, cls: 'beast', tr: 12, meta: ['scent'], hunt: 1, wp: '', bk: 'wolf', sym: 'u-wolf', dx: 'Hungrige Wölfe, die Verwundete wittern' },
    nHB: { n: 'Höhlenbären', r: '--', role: 'monster', hp: 48, atk: 6, arm: 2, ini: 4, val: 4, spd: 6, cls: 'beast', tr: 4, meta: ['scent'], fear: 1, wp: '', bk: 'bear', sym: 'u-bear', dx: 'Groß wie ein Fuhrwerk, zornig im Winter' },
    nTR: { n: 'Trolle', r: '--', role: 'monster', hp: 60, atk: 7, arm: 2, ini: 3, val: 5, spd: 5, cls: 'beast', bd: 'giant', tr: 3, meta: ['morale'], rg: 3, wp: '', sym: 'u-bear', dx: 'Dumm, hässlich und kaum totzukriegen – ihre Wunden schließen sich' },
    nSZ: { n: 'Säbelzahnkatzen', r: '--', role: 'monster', hp: 36, atk: 6, arm: 1, ini: 6, val: 4, spd: 8, cls: 'beast', tr: 6, meta: ['scent'], hunt: 1, wp: '', bk: 'tiger', sym: 'u-bear', dx: 'Lauern im hohen Gras, springen an die Kehle' },
    nRI: { n: 'Hügelriese', r: '--', role: 'monster', hp: 70, atk: 9, arm: 2, ini: 2, val: 6, spd: 5, cls: 'beast', bd: 'giant', tr: 1, meta: ['morale'], fear: 1, splash: 1, wp: '', sym: 'u-bear', dx: 'Ein Riese mit einem Baumstamm als Keule' }
  },
  /* Plakette: eigene Umrissform (40-icons.js, FSH) */
  fsh: 'M24 2L29 13 41 7 35 19 46 24 35 29 41 41 29 35 24 46 19 35 7 41 13 29 2 24 13 19 7 7 19 13Z',
  /* Monster: Trolle grün mit langer Nase und Moos, der Hügelriese mit Menschenhaut und Baumstamm */
  gfx: {
    pal: { sk: '#8a9a7a', hr: '#3a3a2a', mt: '#6a6a5a', fur: '#5a5048', wood: '#4a3a24', horse: '#5a5048' },
    folk: { sc: 1.08, sw: 1.04, sd: 0.58 },
    paint(g, r, s, f) {
      if (s.b !== 'giant') return false;
      const riese = s.u === 'nRI';
      g.scale(riese ? 1.32 : 1.14, riese ? 1.32 : 1.14);
      gfMan(g, r, { ...s, b: 'man', fc: riese ? 'ba' : 'nm', w: 'hammer', heavy: false, done: 0 }, f);
      if (!riese)
        for (const [x, y] of [[-0.55, 0.05], [0.5, 0.15], [-0.1, 0.45]]) gfEll(g, x * r, y * r, 0.16 * r, 0.1 * r, '#4a6a2a', 0.4, 0);
      return true;
    },
    head(g, r, fc, side, P) {
      const y = -0.02 * r,
        h = 0.4 * r;
      /* Troll: Ohren, lange Nase nach vorn, Haarbüschel */
      for (const k of [-1, 1]) gfPoly(g, [[k * h * 0.7, y - 0.05 * r], [k * h * 1.55, y + 0.05 * r], [k * h * 0.8, y + 0.2 * r]], gfMix(P.sk, 0.9));
      gfEll(g, 0, y, h * 1.02, h * 1.08, P.sk);
      gfEll(g, 0, y - h * 1.05, 0.1 * r, 0.22 * r, gfMix(P.sk, 0.85));
      gfEll(g, 0.04 * r, y + 0.12 * r, 0.2 * r, 0.14 * r, P.hr, 0, 0);
      for (const k of [-1, 1]) gfEll(g, k * 0.13 * r, y - 0.18 * r, 0.05 * r, 0.05 * r, '#d8c040', 0, 0);
      return true;
    }
  },
  nem: ['Grauzahn', 'Der Alte vom Berg', 'Moosbart', 'Knochenbrecher', 'Schlammmaul', 'Die Steinmutter']
});
