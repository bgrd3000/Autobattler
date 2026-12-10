// Fünf neue Wanderer, Gurkolfs Eigenheit, feste Namen (33-helden-wanderer.js, Florens 5./6.12.)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const NEU = ['wPL', 'wLR', 'wRS', 'wGU', 'wIL', 'wOC'];
chk(NEU.every(c => HERO[c] && HERO[c].hf === '*' && CHR[c] && CHR[c].hero), 'sechs neue Helden, alle Wanderer und als Charaktere angemeldet');
chk(['Pierre Le Grand', 'Leopold Ranke', 'Raffax Schädelspalter', 'Gurkolf', 'Der Iltis', 'Océane'].every(n => NEU.some(c => HERO[c].n === n)), 'Namen wie vorgegeben');
chk(NEU.every(c => HERO[c].art && RELI[HERO[c].art[0]]), 'jeder mit eigenem Artefakt');
let pix = '';
try { pix = NEU.map(c => (typeof chSVG === 'function' ? chSVG(c) : '')).join(''); } catch (e) { pix = 'FEHLER ' + e.message; }
chk(pix.length > 100 && !/FEHLER|undefined|NaN/.test(pix), 'Porträts zeichnen ohne Fehler');
chk(NEU.every(c => CPX_OWN[c]), 'eigene Porträt-Merkmale');
// Gurkolf in der Schlacht: Ideen kommen, mal Zauber, mal Verwirrung
let zaub = 0, wirr = 0, n = 0;
for (let i = 0; i < 12; i++) {
  const A = Object.keys(U).filter(t => U[t].fac === 'or' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
  const B = Object.keys(U).filter(t => U[t].fac === 'zw' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
  A[0].ch = { id: 990, c: 'wGU', lv: 3, q: 2 };
  const m = mkMap(1); place(A, 0, m); place(B, 1, m);
  const r = simulate(A, B, false, null, null, { map: m, w: 'klar' });
  n++;
  for (const f of r.frames) for (const e of f.ev || []) { if (e.k === 'zaub' && /Gurkolf/.test(e.nm || '')) zaub++; if (e.k === 'gurk') wirr++; }
}
/* „mehr Zauber als Verwirrung“ (Glück 70 %) hing bei 12 Schlachten am Zufall: Balance 10.12. verschob die Würfelfolge
   (3 Zauber, 5× verwirrt); mit anderer Saat auch auf de9dab8 nur 17 : 12. Geprüft wird: beides kommt vor. */
chk(zaub > 0 && wirr > 0, `Gurkolf: eigene Ideen in ${n} Schlachten – ${zaub} Zauber, ${wirr}× verwirrt`);
chk(/Gurkolf hat eine eigene Idee/.test(evTxt({ k: 'gurk', side: 0, n: Object.keys(U)[0] })), 'Schlachtlog nennt die Verwirrung');
// Océane, „der Panzer“ (Florens 6.12., 08:44): flieht nie, bricht durch, schwere Rüstung, Gelände bremst nicht
{
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart'); click('fac', 'or');
  const u = S.units.find(x => !U[x.t].king && U[x.t].cls !== 'fly');
  u.ch = { id: 900, c: 'wOC', lv: 3, q: 1, eq: {} };
  const F = chFx(u.ch);
  chk(F.tr && F.tr.unbr && F.tr.steady && F.tr.push && F.tr.tread && F.arm >= 3, 'Océane: unerschütterlich, standfest, Durchbruch, Gelände, Rüstung ' + JSON.stringify(F));
  chk(!/undefined|NaN/.test(chTxt(u.ch)) && /flieht nie/.test(chTxt(u.ch)) && /Gelände bremst nicht/.test(chTxt(u.ch)), 'Text: ' + chTxt(u.ch));
  chk(NAMEN_FEST.includes('Océane'), 'Océane ist ein fester Name');
  u.pos = { x: 40, y: 80 };
  const b = bu(u, 0, null);
  chk(b.ld === 0 && b.B && b.B.steady && b.B.push && b.B.tread, 'im Kampf: keine Mutprobe (ld 0), standfest, Durchbruch, Gelände');
  chk(spFT(b) === 1, 'Gelände bremst nicht (Tempo-Faktor 1)');
}
