// Festung, Dampfwagen, Krähenfürst als Einzelmodelle (Florens, 11.12.: Werte passend zu den Pixel-Sprites) und
// Wehrgang der Wandelnden Festung (21-wehrgang.js): drei Armbrustschützen schießen nebenbei, auch im Nahkampf
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
/* Größe: Einzelmodelle mit Hitbox ihrer Klasse wie andere Monster */
chk(['zWF', 'zDW', 'gKF'].every(t => isSingle(t) && troopsOf({ t, s: 1 }) === 1), 'Festung, Dampfwagen und Krähenfürst sind Einzelmodelle');
chk(formOf('zWF', 1).w === 2 * CL.giant.r && formOf('gKF', 1).w === 2 * CL.fly.r, 'Hitbox: Festung als Koloss, Krähenfürst als Flieger in Monstergröße');
chk(U.gKF.fly && U.gKF.dread && ROLE.gKF === 'flieger', 'Krähenfürst fliegt weiter und behält Grauen');
/* Rollen: Festung schwer gepanzert mit Wehrgang, Dampfwagen rammt */
chk(U.zWF.wehr === 3 && U.zWF.arm >= 4 && !U.zWF.rng && !U.zWF.line, 'Festung: drei Schützen, viel Rüstung, kein Fernkampf-Regiment');
chk(U.zDW.charge && U.zDW.impact && U.zDW.push && !U.zDW.rng && !U.zDW.line, 'Dampfwagen: Rammfahrzeug ohne Schuss');
chk(abilList(U.zWF).some(s => /^Wehrgang: 3 Armbrustschützen/.test([].concat(s).join(': '))), 'Einheitenkarte nennt den Wehrgang');
chk(gsKind('zWF') === 'quarrel', 'Wehrgang schießt Bolzen');
/* Schlacht: Festung gegen Hellebardiere – Schüsse schon im Anmarsch und weiter, wenn der Nahkampf läuft */
{
  const m = mkMap(0);
  mapDims(m);
  const A = [Object.assign(mk('zWF'), { pos: { x: 0, y: 0 } })], B = [Object.assign(mk('zHB'), { pos: { x: 0, y: 0 } })];
  place(A, 0, m);
  place(B, 1, m);
  const r = simulate(A, B, false, null, null, { map: m, w: 'klar', genFree: [0, 0] });
  let shots = 0, melee = 0, shotInMelee = 0;
  for (const fm of r.frames) {
    const ev = fm.ev || [];
    const s = ev.filter(e => e.k === 'shot' && e.n === 'zWF').length,
      h = ev.some(e => e.k === 'hit' && (e.n === 'zWF' || e.tn === 'zWF'));
    shots += s;
    if (h) melee++;
    if (h && s) shotInMelee++;
  }
  chk(shots >= 3, 'Wehrgang schießt in der Schlacht (' + shots + ' Salven)');
  chk(melee > 0 && shotInMelee > 0, 'Wehrgang schießt auch mitten im Nahkampf (' + shotInMelee + ' Bilder)');
}
