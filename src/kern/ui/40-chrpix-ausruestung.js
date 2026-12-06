/* Autobattler · Ausrüstung für die Charakterbilder (Florens, 6.12.: Einheitenbaukasten, „mehr Bauteile, besonders fürs
   Gesicht und Ausrüstung“, Multiple-Choice „Etwa 80“). Gleiches Format wie 40-chrpix-art.js (sym/raw, Farbrollen dort).
   Schichten (40-chrpix.js cpxMale): Schilde im Platz shield (links; vorn: 1 = vor dem Rumpf, sonst dahinter), Umhänge mit hinten: 1 hinter dem
   Rumpf (Platz back), Rüstteile und Zier im Platz x (über allem außer der Waffe), Waffen im Platz gear (rechts),
   Kopfbedeckungen im Platz hat; sh: 1 = wirft Schatten auf die Augen. */
const cpxReihe = (n, s) => Array(n).fill(s);
Object.assign(CPX_ART, {
  /* ── Schilde (8) ── */
  shieldRound: { vorn: 1, x: 1, y: 18, L: ['...oooo...', '.ooMMMMoo.', 'oMCCCCCCMo', 'oMCCAACCMo', 'oMCAYYACMo', 'oMCAYYACMo', 'oMCCAACCMo', 'oMCCCCCCMo', '.ooMMMMoo.', '...oooo...'] },
  shieldKite: { vorn: 1, x: 1, y: 17, L: ['ooooooooo', 'oMMMMMMMo', 'oMCCACCMo', 'oMCCACCMo', 'oMAAAAAMo', 'oMCCACCMo', '.oMCACMo.', '.oMCACMo.', '..oMCMo..', '..oMCMo..', '...oMo...', '....o....'] },
  shieldTower: { vorn: 1, x: 0, y: 17, L: ['ooooooooo', 'oWWWWWWWo', 'oWMWWWMWo', ...cpxReihe(4, 'oWWWWWWWo'), 'oMMMMMMMo', ...cpxReihe(4, 'oWWWWWWWo'), 'oWMWWWMWo', 'oWWWWWWWo', 'ooooooooo'] },
  shieldBuckler: { vorn: 1, x: 2, y: 21, L: ['.ooo.', 'oMMMo', 'oMYMo', 'oMMMo', '.ooo.'] },
  shieldHeater: { vorn: 1, x: 1, y: 18, L: ['ooooooooo', 'oCCCCAAAo', 'oCCCCAAAo', 'oCCCCAAAo', 'oAAAACCCo', 'oAAAACCCo', '.oAAACCo.', '.oAAACCo.', '..oAACo..', '...oCo...', '....o....'] },
  shieldSpiked: { vorn: 1, x: 1, y: 18, L: ['....o....', '..ooMoo..', '.oMMMMMo.', 'oMMnMnMMo', 'MMnnMnnMM', 'oMMnMnMMo', '.oMMMMMo.', '..ooMoo..', '....o....'] },
  shieldHide: { vorn: 1, x: 1, y: 18, L: ['.ooooooo.', 'oLLlLLLLo', 'oLlLLkLLo', 'oLLLlLLlo', 'oLkLLLlLo', 'oLLlLLLLo', 'oLLLLkLLo', '.oLLlLLo.', '..ooooo..'] },
  shieldSkull: { vorn: 1, x: 1, y: 18, L: ['ooooooooo', 'oQQQQQQQo', 'oQQBBBQQo', 'oQBoBoBQo', 'oQBBBBBQo', 'oQQBwBQQo', '.oQQQQQo.', '..oQQQo..', '...ooo...'] },

  /* ── Waffen und Geräte (14, rechts frei gesetzt) ── */
  club: { x: 22, y: 5, L: ['.ooo.', 'oWWWo', 'oWWWo', 'oWkWo', 'oWWWo', '.oWo.', ...cpxReihe(20, '.oWo.')] },
  sickle: { x: 21, y: 8, L: ['.oooo..', 'oMMMMo.', 'oMo.oMo', '.o...oo', '....oWo', ...cpxReihe(16, '....oWo'), '....oko', '.....o.'] },
  rapier: { x: 23, y: 2, L: ['..o..', ...cpxReihe(18, '.oMo.'), 'oYYYo', 'Y.o.Y', '.YkY.', '..k..', '.oYo.'] },
  sabre: { x: 22, y: 4, L: ['....o.', '...oMo', '...oMo', '..oMo.', '..oMo.', '..oMo.', '.oMo..', '.oMo..', '.oMo..', '.oMo..', '.oMo..', 'oMo...', 'oMo...', 'oMo...', 'YYYo..', '.okYo.', '.oko..', '..o...'] },
  warhammer: { x: 21, y: 4, L: ['.o.....', 'oMo....', 'oMMMMMo', 'oMMWMMo', 'oMMMMMo', '...oWo.', ...cpxReihe(22, '...oWo.')] },
  greataxe: { x: 19, y: 3, L: ['oo.....oo', 'oMoo.ooMo', 'oMMMoMMMo', 'oMMMWMMMo', 'oMMMWMMMo', 'oMMoWoMMo', 'oMo.W.oMo', 'oo.oWo.oo', ...cpxReihe(19, '...oWo...')] },
  glaive: { x: 22, y: 1, L: ['..oo.', '.oMMo', '.oMMo', 'oMMMo', 'oMMo.', 'oMMo.', 'oMo..', '.oWo.', ...cpxReihe(21, '.oWo.')] },
  javelins: { x: 22, y: 3, L: ['.o.o.', 'oMoMo', 'oMoMo', ...cpxReihe(23, 'oWoWo')] },
  sling: { x: 23, y: 18, L: ['o.....o', 'oL...Lo', '.oL.Lo.', '..oLo..', '..oLo..', '...o...', '..oMo..', '...o...'] },
  crookStaff: { x: 21, y: 1, L: ['.oooo..', 'oWWWWo.', 'oWooWWo', 'oo..oWo', ...cpxReihe(25, '....oWo')] },
  crystalStaff: { x: 22, y: 0, L: ['..o..', '.oXo.', 'oXXXo', 'oXwXo', '.oXo.', '.oWo.', ...cpxReihe(25, '.oWo.')] },
  whip: { x: 22, y: 18, L: ['..ooo...', '.oLLLo..', 'oLo.oLo.', 'oLo.oLo.', '.oLLLoko', '..ooooko', '......ko', '......oo'] },
  scepter: { x: 23, y: 4, L: ['.oYo.', 'oYXYo', '.oYo.', ...cpxReihe(21, '.oYo.'), '.oyo.', '..o..'] },
  runeSword: { x: 23, y: 5, L: ['..oo..', ...cpxReihe(8, ['.oMmo.', '.oGmo.']).flat(), 'oYYyyo', '.okko.', '.okko.', '.okko.', '.oYyo.', '..oo..'] },

  /* ── Rüstteile und Umhänge (13) ── */
  pauldronsRound: { sym: 1, y: 20, L: ['..oooo..........', '.oMMMMo.........', 'oMMMMMMo........', 'oMmmmmMo........', '.oonnoo.........'] },
  pauldronsSpiked: { sym: 1, y: 18, L: ['.o..............', '.oMo............', '..oMoo..........', '.oMMMMo.........', 'oMMnMMMo........', 'onnnnnno........', '.oooooo.........'] },
  gorget: { sym: 1, y: 19, L: ['...........ooooo', '..........oMMMMM', '..........onnnnn', '...........ooooo'] },
  cloakClasp: { sym: 1, y: 20, L: ['..........oo....', '.........oCCo...', '........oCCCCo..', '..............oY'] },
  sash: { x: 4, y: 22, L: Array.from({ length: 9 }, (_, i) => '.'.repeat(i * 2) + 'oAAo') },
  bandolier: { x: 4, y: 22, L: Array.from({ length: 9 }, (_, i) => '.'.repeat(16 - i * 2) + (i % 2 ? 'oLLo' : 'oLyo')) },
  belt: { sym: 1, y: 26, L: ['oooooooooooooooo', 'oLLLLLLLLLLLLLYy', 'oooooooooooooooo'] },
  furMantle: { sym: 1, y: 21, L: ['......oooooooooo', '...ooLlLLlLLlLLl', '.ooLLlLLkLLlLLkL', 'oLlLkLLlLLkLLlLk', 'oLLLLlLkLLLlLkLL', '.oklkkokokkolkok', '..o..o..o..o..o.'] },
  tabardEmblem: { sym: 1, y: 24, L: ['..............oA', '.............oAY', '..............oA'] },
  chainShoulder: { x: 1, y: 21, L: ['.onmnmo.', 'onmnmnmo', 'omnmnmno', 'onmnmnmo', '.oooooo.'] },
  highCollar: { sym: 1, y: 16, L: ['.......o........', '.......oCo......', '........oCo.....', '........oCCo....', '.........oCCo...'] },
  medal: { x: 10, y: 23, L: ['.oCo.', '..o..', '.oYo.', 'oYXYo', '.oYo.'] },
  cloakBack: { sym: 1, hinten: 1, y: 15, L: ['.......ooooooooo', '.....ooCCCCCCCCC', '....oCCCCCCCCCCC', '...oCCCCCCCCCCCC', '..oCCCCCCCCCCCCC', '.oCCCCCCCCCCCCCC', 'oCCCCCCCCCCCCCCC', ...cpxReihe(10, 'oCCCCCCCCCCCCCCC')] },

  /* ── Kopfbedeckungen (7) ── */
  wizardHat: { sym: 1, y: 0, L: ['...............o', '..............oC', '.............oCC', '............oCCC', '...........oCCCC', '..........oCCCCC', '.........oCCCCCC', '........oCCCCCCC', '.......oCCCCCCCC', '..ooooooAAAAAAAA', '.oCCCCCCCCCCCCCC', '..oooooooooooooo'] },
  cowl: { sym: 1, sh: 1, kap: 1, y: 3, L: ['..........oooooo', '........ooCCCCCC', '.......oCCCCCCCC', '......oCCCdddddd', '.....oCCCdo.....', '.....oCCdo......', '.....oCCdo......', '.....oCCdo......', '.....oCCo.......', '.....oCCo.......', '......oCo.......', '......oCCo......', '.......oCCo.....'] },
  featherCap: { x: 8, y: 0, L: ['oo................', 'oAo...............', '.oAoooooooo.......', '..oCCCCCCCCoo.....', '.oCCCCCCCCCCCCo...', '.oCCCCCCCCCCCCCo..', '.oddddddddddddddo.', '..oooooooooooooo..'] },
  helmGreat: { sym: 1, y: 3, L: ['..........oooooo', '........ooMMMMMM', '.......oMMMMMMMM', ...cpxReihe(7, '.......oMMMMMMMM'), '.......oMooooeoo', '.......oMMMMMMMM', '.......oMMMoMMoM', '.......oMMMMMMMM', '.......onnnnnnnn', '........oooooooo'] },
  hatPlague: { sym: 1, sh: 1, y: 2, L: ['...........ooooo', '..........oCCCCC', '..........oCCCCC', '..........oCCCCC', '..........oAAAAA', '...oooooooocCCCC', '..oCCCCCCCCCCCCC', '...ooooooooooooo'] },
  crownBone: { sym: 1, y: 3, L: ['........o..o..o.', '.......oBooBooBo', '.......oBBBBBBBB', '.......obbbbbbbb', '........oooooooo'] },
  wimple: { sym: 1, kap: 1, y: 4, L: ['..........oooooo', '........ooCCCCCC', '.......oCCCCCCCC', '......oCCoooooo.', ...cpxReihe(5, '......oCo.......'), '......oCCo......', '......oCCo......', '.......oCCo.....', '........oCCo....'] }
});
/* Alle Ausrüstungsteile, nach Platz (für den Baukasten) */
const CPX_AUSR = {
  shield: ['shieldRound', 'shieldKite', 'shieldTower', 'shieldBuckler', 'shieldHeater', 'shieldSpiked', 'shieldHide', 'shieldSkull'],
  gear: ['club', 'sickle', 'rapier', 'sabre', 'warhammer', 'greataxe', 'glaive', 'javelins', 'sling', 'crookStaff', 'crystalStaff', 'whip', 'scepter', 'runeSword'],
  x: ['pauldronsRound', 'pauldronsSpiked', 'gorget', 'cloakClasp', 'sash', 'bandolier', 'belt', 'furMantle', 'tabardEmblem', 'chainShoulder', 'highCollar', 'medal'],
  back: ['cloakBack'],
  hat: ['wizardHat', 'cowl', 'featherCap', 'helmGreat', 'hatPlague', 'crownBone', 'wimple']
};
