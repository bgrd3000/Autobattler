/* Autobattler · Gesichtszüge für die Charakterbilder (Florens, 6.12.: Einheitenbaukasten, „mehr Bauteile, besonders fürs
   Gesicht“, Multiple-Choice „Etwa 80“). Gleiches Format wie 40-chrpix-art.js (sym/raw, Farbrollen siehe dort).
   Gesichtszüge liegen über dem Kopf und unter Haar, Bart und Kopfbedeckung (Schicht face, 40-chrpix.js cpxMale).
   Gezeichnet für einen Kopf mit Auge in Spalte 13, Zeile 13 und Mund in Zeile 17 (headMan). Andere Köpfe haben Augen
   und Mund woanders; cpxAnker misst das am Kopfbild:
     g: 1 – rückt waagerecht mit den Augen (Augen, Brauen, Narben am Auge)
     m: 1 – rückt senkrecht mit dem Mund (Münder, Narbe an der Lippe)
   Teile ohne g/m (Nase, Wangen) bleiben in der Mitte. */
Object.assign(CPX_ART, {
  /* ── Augen (8) ── */
  eyesWide: { sym: 1, g: 1, y: 12, L: ['...........oooo.', '...........owe..', '...........oooo.'] },
  eyesNarrow: { sym: 1, g: 1, y: 13, L: ['...........ooeoS'] },
  eyesSquint: { sym: 1, g: 1, y: 12, L: ['...........zooo.', '...........zoez.', '............zz..'] },
  eyesTired: { sym: 1, g: 1, y: 13, L: ['...........Soe..', '...........zzzz.'] },
  eyesKind: { sym: 1, g: 1, y: 13, L: ['............oe..', '...........z..z.'] },
  eyesCold: { sym: 1, g: 1, y: 13, L: ['...........owo..'] },
  eyesSlit: { sym: 1, g: 1, y: 13, L: ['...........oYo..', '............o...'] },
  eyesDeep: { sym: 1, g: 1, y: 12, L: ['...........zzzz.', '...........zoez.', '...........zzzz.'] },

  /* ── Brauen (6) ── */
  browHeavy: { sym: 1, g: 1, y: 11, L: ['...........jjjj.', '..........ojjjo.'] },
  browAngry: { sym: 1, g: 1, y: 11, L: ['..........jj....', '...........jjjj.'] },
  browRaised: { sym: 1, g: 1, y: 10, L: ['...........jjj..', '..........j...j.'] },
  browBushy: { sym: 1, g: 1, y: 11, L: ['..........HjHj..', '..........jHjHj.'] },
  browSad: { sym: 1, g: 1, y: 11, L: ['.............jj.', '..........jjj...'] },
  browUni: { sym: 1, y: 12, L: ['...........jjjjj'] },

  /* ── Nasen (6) ── */
  noseHooked: { sym: 1, y: 13, L: ['..............zS', '.............zSS', '.............zSS', '..............zz'] },
  noseBroad: { sym: 1, y: 14, L: ['.............zSS', '............zSSS', '............zzSz'] },
  nosePointy: { sym: 1, y: 13, L: ['...............S', '..............zS', '..............zS', '...............z'] },
  noseButton: { sym: 1, y: 15, L: ['.............zSS', '..............zz'] },
  noseBroken: { x: 14, y: 13, L: ['.z..', '..z.', '.z..', '.zz.'] },
  noseLong: { sym: 1, y: 12, L: ['...............S', '..............zS', '..............zS', '..............zS', '..............zz'] },

  /* ── Münder (8) ── */
  mouthGrin: { sym: 1, m: 1, y: 17, L: ['............owww', '.............ooo'] },
  mouthFrown: { sym: 1, m: 1, y: 17, L: ['.............rrr', '............r...'] },
  mouthSnarl: { sym: 1, m: 1, y: 17, L: ['............owow', '............oooo'] },
  mouthSmirk: { m: 1, x: 13, y: 16, L: ['.....r', 'rrrrr.'] },
  mouthShout: { sym: 1, m: 1, y: 17, L: ['.............ooo', '.............orr', '..............oo'] },
  mouthThin: { sym: 1, m: 1, y: 17, L: ['.............ooo'] },
  mouthFull: { sym: 1, m: 1, y: 17, L: ['.............rrr', '..............rr'] },
  mouthGap: { m: 1, x: 13, y: 17, L: ['owwowwo', '.ooooo.'] },

  /* ── Zeichen im Gesicht (10) ── */
  freckles: { sym: 1, g: 1, y: 14, L: ['..........z.z...', '...........z....'] },
  sunkenCheeks: { sym: 1, y: 15, L: ['.........zz.....', '.........z......'] },
  wart: { x: 18, y: 16, L: ['.o.', 'ozo', '.o.'] },
  tearTattoo: { g: 1, x: 13, y: 14, L: ['Q', 'Q'] },
  noseRing: { sym: 1, y: 16, L: ['...............Y', '...............y'] },
  lipScar: { m: 1, x: 14, y: 16, L: ['.r', 'r.', '.r'] },
  burnMark: { x: 16, y: 8, L: ['.zz.', 'zzsz', '.zzz', '..z.'] },
  eyeScar: { g: 1, x: 12, y: 11, L: ['r..', '.r.', '..r', '...', '..r'] },
  scarCross: { x: 14, y: 7, L: ['r.r', '.r.', 'r.r'] },
  runeForehead: { sym: 1, y: 7, L: ['...............G', '..............G.'] }
});

/* Wo Auge und Mund eines Kopfes liegen (gemessen am Bild, zwischengespeichert): ex Spalte des linken Auges, my Zeile des Munds */
const CPX_ANKER = {};
function cpxAnker(head) {
  if (CPX_ANKER[head]) return CPX_ANKER[head];
  const A = CPX_ART[head],
    r = { ex: 13, my: 17 };
  if (A && A.sym) {
    let e = null,
      m = null;
    A.L.forEach((row, j) => {
      const i = row.indexOf('e');
      if (e == null && i >= 0) e = i;
      if (m == null && row.indexOf('r') >= 0) m = A.y + j;
    });
    if (e != null) r.ex = e;
    if (m != null) r.my = m;
  }
  return (CPX_ANKER[head] = r);
}
/* Verschiebung eines Gesichtsteils k auf dem Kopf head: [dx, dy] (dx für die linke Hälfte, gespiegelt rechts) */
const cpxGesichtVers = (k, head) => {
  const A = CPX_ART[k],
    an = cpxAnker(head);
  return [A && A.g ? an.ex - 13 : 0, A && A.m ? an.my - 17 : 0];
};
/* Alle Gesichtsteile, nach Art (für den Baukasten) */
const CPX_GESICHT = {
  augen: ['eyesWide', 'eyesNarrow', 'eyesSquint', 'eyesTired', 'eyesKind', 'eyesCold', 'eyesSlit', 'eyesDeep'],
  brauen: ['browHeavy', 'browAngry', 'browRaised', 'browBushy', 'browSad', 'browUni'],
  nase: ['noseHooked', 'noseBroad', 'nosePointy', 'noseButton', 'noseBroken', 'noseLong'],
  mund: ['mouthGrin', 'mouthFrown', 'mouthSnarl', 'mouthSmirk', 'mouthShout', 'mouthThin', 'mouthFull', 'mouthGap'],
  zeichen: ['freckles', 'sunkenCheeks', 'wart', 'tearTattoo', 'noseRing', 'lipScar', 'burnMark', 'eyeScar', 'scarCross', 'runeForehead']
};
