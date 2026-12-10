// Furten und Brücken (claude/furten.md): Furten breiter (NATUR.furt, 20-karten-natur.js), Brücke in der Flussmitte
// (20-bruecken.js), keine Schleife Kolonne ↔ Linie am Furtrand (BEWX.furtFest, 21-bewegung.js)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const lauf = R => { const s = [0]; for (let i = 1; i < R.p.length; i++) s.push(s[i - 1] + Math.hypot(R.p[i][0] - R.p[i - 1][0], R.p[i][1] - R.p[i - 1][1])); return s; };
/* seichte Lauflänge (Tiefe < 1) eines Flusses */
const seicht = R => {
  const s = lauf(R);
  let L = 0;
  for (let i = 1; i < R.p.length; i++)
    for (let k = 0; k < 20; k++) if (R.p[i - 1][2] + ((R.p[i][2] - R.p[i - 1][2]) * (k + 0.5)) / 20 < 1) L += (s[i] - s[i - 1]) / 20;
  return L;
};
// 1) Furt doppelt so lang seicht: dieselbe Flussbeschreibung mit NATUR.furt = 1 und = 2
{
  /* eine Furt ohne Nachbarn: voller Faktor */
  const roh = { w: 6, p: [[-2, 50, 2], [30, 50, 2], [37, 50, 0.6], [40, 50, 0.3], [43, 50, 0.6], [50, 50, 2], [82, 50, 2]] };
  const k0 = NATUR.furt;
  NATUR.furt = 1; const a = natFluss(JSON.parse(JSON.stringify(roh)), () => 0.5);
  NATUR.furt = 2; const b = natFluss(JSON.parse(JSON.stringify(roh)), () => 0.5);
  NATUR.furt = k0;
  const q = seicht(b) / Math.max(0.01, seicht(a));
  chk(q > 1.6 && q < 2.4, 'Furt doppelt so lang seicht (' + seicht(a).toFixed(1) + ' → ' + seicht(b).toFixed(1) + ' Raster)');
  chk(Math.min(...b.p.map(p => p[2])) === 0.3, 'Tiefe in der Furtmitte bleibt 0,3');
}
// 2) Zwischen zwei Furten bleibt tiefes Wasser – auch auf dem Inselring und dicht liegenden Furten
{
  const flach = [];
  MAPS.forEach(M => (M.rivers || []).forEach(R => {
    const max0 = Math.max(...R.p.map(p => p[2]));
    if (R.p.some(p => p[2] < 1) && max0 >= 1.5 && !R.p.some(p => p[2] >= Math.min(1.5, max0 - 0.01))) flach.push(M.n);
  }));
  const ins = MAPS.find(M => M.n === 'Die Insel im Senn');
  chk(!!ins && ins.rivers[0].p.filter(p => p[2] >= 1.5).length >= 8, 'Inselring: tiefes Wasser zwischen den vier Furten');
  chk(!flach.length, 'kein Fluss mit Furt wird ganz seicht' + (flach.length ? ': ' + flach.join(', ') : ''));
}
// 3) Brücken: nahe der Mitte, quer zum Fluss, trocken, nur auf Karten mit Furt und tiefer Mitte
{
  const mitB = MAPS.map((M, i) => [i, (M.marks || []).filter(m => m[0] === 'bruecke')]).filter(([, b]) => b.length);
  chk(mitB.length >= 12, mitB.length + ' Karten mit Brücke');
  let schlecht = [];
  for (const [i, B] of mitB) {
    const M = MAPS[i], m = { i, v: 0 };
    mapDims(m);
    const R = baked(m), s = WS * (M.big ? MAPK : 1);
    for (const [, x, y, z] of B) {
      if (Math.hypot(x - GW / 2, y - GH / 2) > BRUECKE.mitte * s + 0.01) schlecht.push(M.n + ' (Mitte)');
      if (dR(R, x, y) > 0.01) schlecht.push(M.n + ' (nass)');
      if (!(z > M.rivers[0].w * 0.5)) schlecht.push(M.n + ' (zu kurz)');
    }
  }
  chk(!schlecht.length, 'Brücken in der Mitte, trocken, länger als der Fluss breit' + (schlecht.length ? ': ' + schlecht.join(', ') : ''));
  /* Weidenfurt: Fußvolk kommt über die Brücke von einem Ufer zum anderen (Wegfindung durch die Mitte statt Umweg) */
  const wi = MAPS.findIndex(M => M.n === 'Die Weidenfurt am Slurr'), wm = { i: wi, v: 0 };
  mapDims(wm);
  const R = baked(wm), b = R.marks.find(m => m[0] === 'bruecke');
  chk(!!b, 'Weidenfurt hat eine Brücke');
  if (b) {
    const [, x, y, z, rot] = b, ux = Math.cos((rot * Math.PI) / 180), uy = Math.sin((rot * Math.PI) / 180);
    let ok = true;
    for (let t = -z * 0.95; t <= z * 0.95; t += 0.5) ok = ok && standR(R, 'siege', x + ux * t, y + uy * t);
    chk(ok, 'auch Geschütze stehen überall auf der Fahrbahn');
    const naß = [-1, 1].every(sg => [-0.6, -0.3, 0, 0.3, 0.6].some(f => [2, 3, 4].some(k => dR(R, x + ux * z * f - uy * sg * (BRUECKE.breit / 2 + k), y + uy * z * f + ux * sg * (BRUECKE.breit / 2 + k)) > 0.9)));
    chk(naß, 'beiderseits der Fahrbahn bleibt der Fluss tief');
  }
  /* abschaltbar */
  const M2 = { n: 'Probe', rivers: [{ w: 6, p: [[0, 50, 2], [20, 50, 0.3], [40, 50, 2], [60, 50, 0.3], [80, 50, 2]] }] };
  BRUECKE.on = 0; kartBruecken(M2); BRUECKE.on = 1;
  chk(!(M2.marks || []).length, 'BRUECKE.on = 0: keine Brücke');
  kartBruecken(M2);
  chk((M2.marks || []).filter(m => m[0] === 'bruecke').length === 1, 'Probe-Fluss: genau eine Brücke in der Mitte');
}
// 4) Festgefahren mit Feind nahe: keine Marschkolonne aus bewHang (sonst löst actPin sie gleich wieder auf)
{
  const m = mkMap(0);
  mapDims(m);
  CTX = simCtx(m, 'klar', {});
  const t = Object.keys(U).find(k => U[k].cls === 'foot' && !U[k].king && ROLE[k] === 'linie');
  const u = bu({ uid: 1, t, s: 1, b: zero(), f: 0, pos: { x: 30, y: 60 }, el: '', q: 0 }, 0, {}),
    f = bu({ uid: 2, t, s: 1, b: zero(), f: 0, pos: { x: 30, y: 60 - BEWX.kolFeind + 4 }, el: '', q: 0 }, 1, {});
  CTX.us = [u, f];
  u.x = 30; u.y = 60; f.x = 30; f.y = 60 - BEWX.kolFeind / 2 - 6;
  u.edgeB = 1; u.hgT = BEWX.colT; u.col = false; u.qcol = false;
  const w0 = u.w;
  bewHang({ u, foesA: [f] }, { x: 30, y: 10 }, u.x, u.y);
  chk(!u.col && u.w === w0, 'Feind ' + gapAB(u, f).toFixed(0) + ' Schritt nah: bleibt Linie');
  f.y = 5; u.hgT = BEWX.colT;
  bewHang({ u, foesA: [f] }, { x: 30, y: 10 }, u.x, u.y);
  chk(u.col, 'Feind weit: wird Kolonne');
  chk(u.colH >= (u.rfT || CTX.t) + BEWX.colH - 1e-9, 'Kolonne hält ab dem Ende des Umformens');
  CTX = null;
}
