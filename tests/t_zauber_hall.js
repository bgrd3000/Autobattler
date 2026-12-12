// Zauber auffällig mit Nachhall (kern/gfx/41-zauber-hall.js, Doc claude/zauber-hall.md; Florens 12.12.) – nur Darstellung
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const us = [{ id: 1, x: 10, y: 20 }];
  const Z = zhVon({ k: 'zaub', z: 'sturmfeuer', nm: 'Glutregen', id: 1, n: 'x', b: [30, 40], area: [[30, 40, 5]], side: 0 }, { us });
  chk(Z && Z.nm === 'Glutregen' && Z.c === KZFX.sturmfeuer.c && Z.q[0] === 10, 'Spruch (zaub): Name, Farbe und Zauberer');
  const k = Object.keys(SPL)[0];
  const S2 = zhVon({ k: 'spell', s: k, a: [1, 2], b: [3, 4], r: 7, hits: [], side: 1 }, { us: [] });
  chk(S2 && S2.nm === SPL[k].n && S2.r === 7 && S2.q[0] === 1, 'Schlachtfeldzauber (spell): Name und Wirkradius');
  chk(zhVon({ k: 'zaub', z: 'gibtsnicht', b: [0, 0] }, { us: [] }) === null, 'unbekannter Effekt: nichts');
  chk(zhHex(0xff7a20) === '#ff7a20' && zhZahl('#b48cff') === 0xb48cff, 'Farben umrechnen');
  chk(ZH_K.hall >= 2 && ZH_K.band >= 2000, 'Nachhall und Spruchband stehen mehrere Sekunden');
}
