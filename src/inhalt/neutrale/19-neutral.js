/* Autobattler · Neutrale Heere: Banditen, Renegaten, Raubritter, Monster (Florens, 3.12.2026, 09:43).
   Multiple-Choice: tauchen als Feld in der Kartenwahl und über Ereignisse auf; vier Heere zu je 4–5 Einheiten;
   so stark wie das KI-Heer derselben Schlacht (Feldzug-Logik in 33-neutral.js).
   Die neutralen Völker melden sich wie die neuen Völker über regVolk an (Einheiten, Farben der Figuren), werden aber
   aus FK wieder herausgenommen: man kann sie nicht spielen, nicht wählen und nicht bauen (keine Rezepte).
   NEUF: Schlüssel → Name, Text, Namen der Heere, Gewichte der Einheiten. Neues neutrales Heer: Eintrag in NEUF und
   ein regNeutral-Block mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke). */
const NEUF = {};
/* Figuren der neutralen Heere (Draufsicht, Blick nach −y, r = halber Körper; Werkzeuge aus 48-gfx-*: gfEll, gfPoly,
   gfStick, gfMix, gfMan). Gezeichnet wird erst in der Schlacht – die Werkzeuge stehen dann bereit. */
const NGFX = {
  /* Banditen: zerlumpter Kapuzenumhang, Kapuze mit Zipfel, Halstuch */
  nb: {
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
  /* Renegaten: Eisenhut mit breiter Krempe, zerrissene Feldbinde in der Farbe des alten Herrn */
  nr: {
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
  /* Raubritter: Topfhelm mit Sehschlitz und Hörnerzier, Wappenrock schwarz-gold geviert, Schulterplatten */
  nk: {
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
  /* Monster: Trolle grün mit langer Nase und Moos, der Hügelriese mit Menschenhaut und Baumstamm */
  nm: {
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
  }
};
function regNeutral(f, V) {
  regVolk(f, V);
  VOLK[f].neu = 1;
  /* in FAC nicht aufzählbar: Name und Text sind da (FAC[f].n), aber Schleifen über alle Völker sehen sie nicht */
  const F = FAC[f];
  delete FAC[f];
  Object.defineProperty(FAC, f, { value: F, enumerable: false, writable: true, configurable: true });
  const i = FK.indexOf(f);
  if (i >= 0) FK.splice(i, 1);
  NEUF[f] = { n: V.n, d: V.d, names: V.names, w: V.w || {} };
}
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
  gfx: { pal: { sk: '#c89a76', hr: '#4a3a2a', mt: '#6a5a44', fur: '#5a4a30', wood: '#4a3a24', horse: '#6a4a2a' }, ...NGFX.nb },
  nem: ['Schwarzer Jorg', 'Grete Galgenstrick', 'Rotbart', 'Messer-Konz']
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
  gfx: { pal: { sk: '#d0a080', hr: '#5a4a3a', mt: '#7a7a82', fur: '#5a4040', wood: '#4a3a2a', horse: '#5a4a3a' }, ...NGFX.nr },
  nem: ['Hauptmann Grauwolf', 'Feldwebel Ohnehand', 'Ritter Abgeschworen', 'Die Witwe vom Pass']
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
  gfx: { pal: { sk: '#d4a684', hr: '#3a2a1a', mt: '#8a8a94', fur: '#3a3030', wood: '#3a2a1a', horse: '#3a3030' }, ...NGFX.nk },
  nem: ['Ritter Kuno', 'Burgvogt Hagen', 'Die Herrin von Rabeneck', 'Eberhard Eisenzoll']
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
  gfx: { pal: { sk: '#8a9a7a', hr: '#3a3a2a', mt: '#6a6a5a', fur: '#5a5048', wood: '#4a3a24', horse: '#5a5048' }, ...NGFX.nm },
  nem: ['Grauzahn', 'Der Alte vom Berg', 'Moosbart', 'Knochenbrecher']
});
