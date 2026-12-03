/* Autobattler · Neutrale Heere: Banditen, Renegaten, Raubritter, Monster (Florens, 3.12.2026, 09:43).
   Multiple-Choice: tauchen als Feld in der Kartenwahl und über Ereignisse auf; vier Heere zu je 4–5 Einheiten;
   so stark wie das KI-Heer derselben Schlacht (Feldzug-Logik in 33-neutral.js).
   Die neutralen Völker melden sich wie die neuen Völker über regVolk an (Einheiten, Farben der Figuren), werden aber
   aus FK wieder herausgenommen: man kann sie nicht spielen, nicht wählen und nicht bauen (keine Rezepte).
   NEUF: Schlüssel → Name, Text, Namen der Heere, Gewichte der Einheiten. Neues neutrales Heer: Eintrag in NEUF und
   ein regNeutral-Block mit Einheiten (Werte wie bei den Völkern: LP nach Mannstärke). */
const NEUF = {};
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
  gfx: { pal: { sk: '#c89a76', hr: '#4a3a2a', mt: '#6a5a44', fur: '#5a4a30', wood: '#4a3a24', horse: '#6a4a2a' } },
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
  gfx: { pal: { sk: '#d0a080', hr: '#5a4a3a', mt: '#7a7a82', fur: '#5a4040', wood: '#4a3a2a', horse: '#5a4a3a' } },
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
  gfx: { pal: { sk: '#d4a684', hr: '#3a2a1a', mt: '#8a8a94', fur: '#3a3030', wood: '#3a2a1a', horse: '#3a3030' } },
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
  gfx: { pal: { sk: '#8a9a7a', hr: '#3a3a2a', mt: '#6a6a5a', fur: '#5a5048', wood: '#4a3a24', horse: '#5a5048' } },
  nem: ['Grauzahn', 'Der Alte vom Berg', 'Moosbart', 'Knochenbrecher']
});
