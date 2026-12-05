/* Autobattler · Element-Steine als Pakete (regStein, 10-stein-register.js): je Stein ein Block mit allem, was ihn ausmacht.
   n Name, c Farbe, v Wert, el = Kürzel des Elements (Kleinbuchstabe, so heißen die Wirkungen in Alchemie und Schmiede),
   selten = seltener Stein (kommt selten in den Draft, trägt eine Kraft statt eines Grundwerts).
   veredelt = Namen für Güte 2 und 3 · bonus = kleiner Bonus im Talisman (Alchemie) · kraft = Vorsilbe und Kräfte seltener
   Steine (Alchemie) · platz = Platz der arkanen Ausrüstung (w Waffe, r Rüstung, b Banner) · beiwort/beiname = für Namen
   geschmiedeter Gegenstände · schmiede = Grundstein: Wert je Basis (v) und Güte-6-Fähigkeit (g6); seltener Stein:
   Fähigkeit je Stufe (lv) und Güte-6-Fähigkeit · trank = Art und Stärke des Tranks (nur Grundsteine).
   Neuer Stein: Block anhängen – die Reihenfolge hier ist die Reihenfolge im Spiel (ESK Grundsteine, ESR seltene). */
regStein('F', {
  n: 'Feuer', c: '#ff7a2f', v: 2, el: 'f',
  veredelt: ['Glutstein', 'Flammenherz'],
  bonus: { atk: 1 },
  platz: 'w',
  beiwort: 'Glühend', beiname: 'der Glut',
  schmiede: { v: { atk: 0.35 }, g6: { burn: 1 } },
  trank: { k: 'rage', v: 2, max: 20 }
});
regStein('I', {
  n: 'Wasser', c: '#5ab4ff', v: 2, el: 'i',
  veredelt: ['Perlstein', 'Meeresherz'],
  bonus: { hp: 6 },
  platz: 'r',
  beiwort: 'Perlend', beiname: 'der Gezeiten',
  schmiede: { v: { hp: 0.32 }, g6: { shield: 1 } },
  trank: { k: 'heal', v: 12, max: 90 }
});
regStein('B', {
  n: 'Luft', c: '#dff3ff', v: 2, el: 'b',
  veredelt: ['Windstein', 'Sturmherz'],
  bonus: { ini: 1 },
  platz: 'b',
  beiwort: 'Wehend', beiname: 'der Winde',
  schmiede: { v: { ini: 1.7, spd: 0.24 }, g6: { shade: 1 } },
  trank: { k: 'haste', v: 20, max: 150 }
});
regStein('R', {
  n: 'Erde', c: '#c08a4f', v: 2, el: 'r',
  veredelt: ['Felsstein', 'Bergherz'],
  bonus: { arm: 1 },
  platz: 'r',
  beiwort: 'Steinern', beiname: 'der Berge',
  schmiede: { v: { arm: 2.6 }, g6: { steady: 1 } },
  trank: { k: 'ward', v: 1.5, max: 15 }
});
regStein('D', {
  n: 'Dunkelheit', c: '#8a6bb8', v: 2, el: 'd',
  veredelt: ['Schattenstein', 'Nachtherz'],
  bonus: { ld: 1 },
  platz: 'b',
  beiwort: 'Finster', beiname: 'der Nacht',
  schmiede: { v: { ld: 4, atk: 0.15, hp: 0.12 }, g6: { fear: 1 } },
  trank: { k: 'fire', v: 6, max: 60 }
});
regStein('L', {
  n: 'Licht', c: '#ffe27a', v: 3, el: 'l', selten: 1,
  veredelt: ['Strahlstein', 'Sonnenherz'],
  bonus: { ld: 2, hp: 4 },
  kraft: { p: 'Sonnen', tr: [{ glare: 1 }, { mend: 1 }, { dodge: 0.15 }] },
  platz: 'b',
  beiwort: 'Strahlend', beiname: 'des Morgens',
  schmiede: { lv: n => ({ guard: [0.18, 0.26, 0.33, 0.38, 0.42][n - 1] }), g6: { holy: 1 } }
});
regStein('Z', {
  n: 'Blitz', c: '#b8a7ff', v: 3, el: 'z', selten: 1,
  veredelt: ['Donnerstein', 'Gewitterherz'],
  bonus: { ini: 2, atk: 1 },
  kraft: { p: 'Donner', tr: [{ chain: 1 }, { stun: 1 }, { haste: 0.2 }] },
  platz: 'w',
  beiwort: 'Knisternd', beiname: 'des Donners',
  schmiede: { lv: n => ({ chain: 1, chF: [0.7, 0.9, 1.1, 1.3, 1.5][n - 1] }), g6: { storm: 5 } }
});
regStein('Y', {
  n: 'Leben', c: '#6fdc7a', v: 3, el: 'y', selten: 1,
  veredelt: ['Keimstein', 'Lebensherz'],
  bonus: { hp: 12 },
  kraft: { p: 'Lebens', tr: [{ rg: 2 }, { mend: 1 }] },
  platz: 'r',
  beiwort: 'Grünend', beiname: 'des Frühlings',
  schmiede: { lv: n => ({ rg: [2, 3, 4, 5, 6][n - 1] }), g6: { rebirth: 1 } }
});
regStein('X', {
  n: 'Tod', c: '#b9b3a6', v: 3, el: 'x', selten: 1,
  veredelt: ['Gebeinstein', 'Todesherz'],
  bonus: { atk: 2 },
  kraft: { p: 'Toten', tr: [{ sap: 1 }, { deathB: 6 }, { hunt: 3 }] },
  platz: 'w',
  beiwort: 'Bleich', beiname: 'der Gräber',
  schmiede: { lv: n => ({ hunt: [4, 5, 7, 8, 10][n - 1] }), g6: { plague: 2 } }
});
regStein('G', {
  n: 'Geist', c: '#a6f0ef', v: 3, el: 'g', selten: 1,
  veredelt: ['Spukstein', 'Seelenherz'],
  bonus: { ld: 1, ini: 1 },
  kraft: { p: 'Geister', tr: [{ mist: 1 }, { dread: 1 }] },
  platz: 'b',
  beiwort: 'Spukend', beiname: 'der Geister',
  schmiede: { lv: n => ({ dread: 1, dcd: [2, 1.6, 1.2, 0.9, 0.7][n - 1], dM: [1, 1, 2, 2, 3][n - 1], dP: [0.12, 0.16, 0.2, 0.24, 0.28][n - 1] }), g6: { soul: 1 } }
});
regStein('T', {
  n: 'Tiefe', c: '#2f5f8f', v: 3, el: 't', selten: 1,
  veredelt: ['Schlundstein', 'Tiefenherz'],
  bonus: { arm: 2 },
  kraft: { p: 'Tiefen', tr: [{ pull: 1 }, { gravity: 1 }] },
  platz: 'r',
  beiwort: 'Versunken', beiname: 'der Tiefe',
  schmiede: { lv: n => ({ crush: [4, 5, 6, 7, 8][n - 1], crD: [1, 1, 2, 2, 3][n - 1] }), g6: { pull: 1 } }
});
regStein('V', {
  n: 'Leere', c: '#4a3f5c', v: 3, el: 'v', selten: 1,
  veredelt: ['Nichtstein', 'Leerenherz'],
  bonus: { arm: 1, ld: 1 },
  kraft: { p: 'Leeren', tr: [{ imm: 1 }, { dispel: 1 }] },
  platz: 'r',
  beiwort: 'Hohl', beiname: 'des Nichts',
  schmiede: { lv: n => ({ drain: 1, drN: [2, 3, 4, 5, 6][n - 1] }), g6: { dispel: 1 } }
});
regStein('C', {
  n: 'Zeit', c: '#d8b07a', v: 3, el: 'c', selten: 1,
  veredelt: ['Stundenstein', 'Äonenherz'],
  bonus: { ini: 1, spd: 0.5 },
  kraft: { p: 'Zeit', tr: [{ echo: 0.2 }, { haste: 0.2 }] },
  platz: 'b',
  beiwort: 'Uralt', beiname: 'der Äonen',
  schmiede: { lv: n => ({ echo: [0.22, 0.3, 0.38, 0.44, 0.5][n - 1], haste: [0.08, 0.13, 0.18, 0.23, 0.28][n - 1] }), g6: { rewind: 6 } }
});
regStein('A', {
  n: 'Blut', c: '#c2303e', v: 3, el: 'a', selten: 1,
  veredelt: ['Blutjuwel', 'Blutherz'],
  bonus: { atk: 1, hp: 6 },
  kraft: { p: 'Blut', tr: [{ ls: 1 }, { berserk: 1 }] },
  platz: 'w',
  beiwort: 'Blutrot', beiname: 'des Blutes',
  schmiede: { lv: n => ({ ls: 1, lsF: [0.35, 0.45, 0.6, 0.7, 0.8][n - 1] }), g6: { berserk: 1 } }
});
