// Sonnenreich (inhalt/voelker/sr/, Auftrag C, claude/sonnenreich.md): Einheiten, Volksregel in echten Schlachten
{
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const SR = Object.keys(U).filter(t => U[t].fac === 'sr' && !U[t].king && !U[t].cre && !U[t].rare && !U[t].rsec);
const T = k => SR.filter(t => U[t].tier === k);
chk(FK.includes('sr') && FAC.sr.n === 'Sonnenreich', 'Volk angemeldet');
chk(T(1).length === 7 && T(2).length === 7 && T(3).length === 3, 'Einheiten 7 / 7 / 3 (Florens, 10.12.): ' + [1, 2, 3].map(k => T(k).length).join(' / '));
chk(T(3).every(t => U[t].needEl) && U.sES.unik, 'Stufe 3 braucht Stein, die Erste Schuppe ist einzigartig');
chk(ROLE.sSP === 'speere' && SR.some(t => U[t].tier === 2 && ROLE[t] === 'speere'), 'Speer-Grundeinheit und Speere auf Stufe 2');
chk(new Set(T(1).map(t => ROLE[t])).size === 7, 'Stufe 1: sieben verschiedene Rollen');
chk(SR.every(t => U[t].hp > 0 && U[t].atk > 0 && !Number.isNaN(U[t].lpm)), 'Werte vollständig');
// Schlachten: Ereignisse der Volksregel einsammeln
const evs = {}, add = r => r.frames.forEach(F => (F.ev || []).forEach(e => (evs[e.k] = (evs[e.k] || 0) + 1)));
const mi = MAPS.findIndex(m => !m.site && !m.asym && (m.bio || 'gras') === 'gras');
for (let rep = 0; rep < 6; rep++) {
  newRun(); setFac('sr'); S.wx = 'klar'; S.map = mkMap(mi); S.map.v &= ~4;
  const me = ['sSP', 'sSP', 'sKS', 'sKS', 'sZD'].map(t => mk(t, ''));
  const K = S.units.find(isK); place([K, ...me], 0, S.map);
  const fT = Object.keys(U).find(t => U[t].fac === 'zw' && isRanged(t) && U[t].cls !== 'siege' && U[t].tier === 1),
    mT = Object.keys(U).filter(t => U[t].fac === 'ba' && U[t].tier === 2 && !isRanged(t) && U[t].cls === 'foot' && !U[t].rare);
  const en = [mk(fT, ''), mk(fT, ''), mk(mT[0], ''), mk(mT[0], ''), mk(mT[1] || mT[0], '')];
  const EK = S.ai[0].king; place([EK, ...en], 1, S.map);
  add(simulate([K, ...me].filter(u => u.pos), [EK, ...en].filter(u => u.pos), false, null, null, { map: S.map, w: 'klar' }));
}
chk(evs.srS > 0, 'Speersalve geworfen (' + (evs.srS || 0) + ')');
chk(evs.srT > 0, 'Schildkröte unter Beschuss (' + (evs.srT || 0) + ')');
chk(evs.srG > 0, 'Gliederwechsel (' + (evs.srG || 0) + ')');
// Kaltblüter: Winter macht träge, Zeichendeuter wärmen
newRun(); setFac('sr'); S.wx = 'frost'; S.map = mkMap(mi);
{ const u = mk('sKS', ''), z = mk('sZD', ''), K = S.units.find(isK); place([K, u, z], 0, S.map); const g = mk(Object.keys(U).find(t => U[t].fac === 'ba' && U[t].tier === 1 && !isRanged(t)), ''); place([S.ai[0].king, g], 1, S.map);
  const r = simulate([K, u, z].filter(x => x.pos), [S.ai[0].king, g].filter(x => x.pos), false, null, null, { map: S.map, w: 'frost' });
  chk(r.frames.some(F => (F.ev || []).some(e => e.k === 'srKalt')), 'Kälte wird gemeldet'); }
// Texte: alle Kampfmeldungen des Volks ohne „undefined“
const e = { side: 0, a: [1, 1], b: [2, 2], v: 3 };
chk(['srHeiss', 'srKalt', 'srS', 'srT', 'srG'].every(k => { const t = VTXT[k](e, 'Du', 'sKS', 'bWU'); return t && !/undefined|NaN/.test(t); }), 'Kampfmeldungen: ' + VTXT.srG(e, 'Du', 'sKS', 'sPS'));
// Spiel als Sonnenreich: Feldzug startet, Schlacht läuft
click('restart'); click('fac', 'sr'); click('autoD'); click('go', 'deploy'); click('autoP'); click('council'); click('fight');
chk(S.res && S.res.out, 'Feldzug als Sonnenreich: erste Schlacht ' + (S.res && S.res.out));
}
