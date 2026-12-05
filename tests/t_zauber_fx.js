// Effekte der Kräuter-Zauber (41-gfx-kraeuter.js, Florens 5.12.): jeder Zauber hat einen eigenen Effekt
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const Z = Object.keys(KZS).filter(k => KZS[k].art === 'z');
chk(Z.length === 11 && Z.every(k => KZFX[k] && typeof KZFX[k].fx === 'function'), 'jeder Kräuter-Zauber hat einen Effekt (' + Z.length + ')');
chk(new Set(Z.map(k => KZFX[k].fx)).size === Z.length, 'jeder Effekt ist ein eigener');
chk(Z.every(k => Number.isInteger(KZFX[k].c) && KZFX[k].r > 0), 'Farbe und Radius je Zauber');
// Wiedergabe ohne PixiJS: Ringe und Name, kein Absturz
const nums = [];
const num0 = num;
num = (x, y, t, c) => nums.push(t);
let err = '';
try {
  hookEmit('fx', { t: 1, us: [{ id: 5, x: 10, y: 10 }], ev: Z.map(z => ({ k: 'zaub', z, id: 5, side: 0, nm: KZS[z].n, b: [20, 20], a: [20, 20], area: [[21, 20, 4], [19, 21, 0]] })) });
} catch (e) { err = e.message; }
num = num0;
chk(!err, 'Wiedergabe ohne PixiJS ohne Fehler' + (err ? ': ' + err : ''));
chk(nums.filter(t => t.endsWith('!')).length === 3 && nums.includes(KZS[Z[0]].n + '!'), 'Zaubername erscheint (höchstens 3 Zauber je Bild): ' + nums.filter(t => t.endsWith('!')).join(', '));
chk(nums.includes('−4') && !nums.includes('−0'), 'Schadenszahlen über den Getroffenen');
// echte Zauber (21-zauber.js): Ereignis „zaub“ hat, was der Effekt braucht
{
  const m = mkMap(0);
  mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10, ml: [10, 10], mor: [100, 100] });
  const mkB = (side, x, y) => { const o = bu(Object.assign(mk('bAX'), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
  const a = mkB(0, 60, 80), e1 = mkB(1, 60, 92), e2 = mkB(1, 64, 94);
  CTX.us = [a, e1, e2];
  const E = [];
  for (const z of Z) {
    a.use = { use: z, v: 5, x: 3, n: KZS[z].n }; a.useU = 0; a.useN = null; a.useCd = 0;
    const ev = [];
    if (ZB[z]) ZB[z](a, CTX.us, ev, 5);
    E.push(...ev.filter(x => x.k === 'zaub'));
    e1.hp = e1.max; e2.hp = e2.max;
  }
  chk(E.length >= 8 && E.every(x => KZFX[x.z] && x.b && Array.isArray(x.area) && x.nm), 'Ereignisse echter Zauber passen (' + E.length + ' Zauber: ' + [...new Set(E.map(x => x.z))].join(', ') + ')');
}
