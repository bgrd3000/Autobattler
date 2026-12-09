// Klassen der Charaktere und ihre Aufstiegs-Merkmale (33-klassen.js, 33-klassen-helden.js, Florens 9.12.)
{
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const GEW = ['kr', 'ge', 'of', 'ma', 'in', 'wi', 'he'];
chk(GEW.every(k => KLASSE[k]) && KLASSE.wi.n === 'Wildhüter', 'sieben Klassen, „Wildhüter“');
chk(Object.keys(CHR).every(c => klOf(c)), 'jeder Charakter hat eine Klasse');
chk(Object.keys(HERO).every(c => klOf(c) === c && KLASSE[c] && KLASSE[c].held), 'jeder besondere Charakter hat seine eigene Klasse (' + Object.keys(HERO).length + ')');
chk(GEW.every(k => Object.values(MERK).filter(m => m.kl === k).length >= 8), 'je Klasse mindestens 8 Merkmale');
chk(Object.keys(HERO).every(c => Object.values(MERK).filter(m => m.kl === c).length === 5), 'je Held 5 eigene Merkmale');
chk(Object.values(MERK).every(m => m.d && !/undefined|NaN/.test(m.d) && m.n), 'alle Merkmale mit Text');
chk(klOf('zPM') === 'in' && klOf('bSA') === 'he' && klOf('oHM') === 'wi' && klOf('hLM') === 'ma' && klOf('zFH') === 'ge', 'Zuordnung Beispiele');
// Angebote: nur aus der Klasse, Rang beachtet
const ch = { id: 1, c: 'zKP', xp: 0, mk: [] };
let fremd = 0, zuHoch = 0, volk = 0;
for (let i = 0; i < 200; i++) {
  const o = klRoll(ch);
  if (o.length !== 3) fremd += 100;
  o.forEach(k => { if (MERK[k].fac) volk++; else if (MERK[k].kl !== 'kr') fremd++; if ((MERK[k].ab || 1) > 1) zuHoch++; });
}
chk(!fremd && !zuHoch, 'Krieger, Rang I: drei Merkmale nur der Klasse (oder des Volkes), keine ab Rang II');
chk(volk > 20, 'Volks-Merkmal kommt weiter oft ins Angebot (' + volk + '/200)');
ch.mk = ['kl_kr_klinge', 'kl_kr_narben', 'kl_kr_schildk'];
let r4 = 0; for (let i = 0; i < 40; i++) if (klRoll(ch).some(k => MERK[k].ab === 4)) r4++;
chk(r4 > 0, 'Rang IV: starke Merkmale erreichbar (' + r4 + '/40)');
const held = { id: 2, c: 'wOC', xp: 0, mk: [] };
const ho = klRoll(held);
chk(ho.length === 2 && ho.every(k => MERK[k].kl === 'wOC' && MERK[k].ab === 1), 'Océane, Rang I: ihre zwei Merkmale ab I (' + ho.map(k => MERK[k].n).join(', ') + ')');
held.mk = Object.keys(MERK).filter(k => MERK[k].kl === 'wOC');
chk(klRoll(held).length && klRoll(held).every(k => !MERK[k].kl && !MERK[k].fac), 'Held ohne eigene Merkmale mehr: allgemeine');
// im Spiel: Aufstieg, Anzeige, Wirkung
click('restart'); click('fac', 'zw');
const u = S.units.find(x => !isK(x)); const c2 = { id: S.uid++, c: 'zPM', q: 0, xp: 2, mk: [] }; u.ch = c2; u.pos = { x: 20, y: 80 };
mkGain(c2, 2, false);
chk(c2.mkOff && c2.mkOff.every(k => MERK[k].kl === 'in' || MERK[k].fac === 'zw'), 'Donnermeister steigt als Ingenieur auf: ' + c2.mkOff.map(k => MERK[k].n).join(', '));
const h = campPanel();
chk(/Ingenieur · Rang I/.test(h) && !/undefined|NaN/.test(h), 'Armeelager nennt die Klasse');
const k = c2.mkOff.find(x => MERK[x].kl === 'in');
click('mkPick', c2.id + ':' + k);
chk(c2.mk.includes(k) && /Ingenieur/.test(mkLine(c2)), 'gewählt, Zeile mit Klasse: ' + mkLine(c2).replace(/<[^>]+>/g, ''));
let ok = true; try { bu(u, 0, null); } catch (e) { ok = e.message; }
chk(ok === true, 'Kampfeinheit mit Klassen-Merkmal baut ohne Fehler');
}
