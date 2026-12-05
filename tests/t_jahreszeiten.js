// Jahreszeiten (jahreszeiten.js, Florens 5.12.): je 4 Schlachten, Aussehen aller Landschaften, Wetter
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
chk([1, 4, 5, 8, 9, 12, 13, 16, 17].map(jzOf).join('') === '001122330', 'Frühling 1–4, Sommer 5–8, Herbst 9–12, Winter 13–16, dann wieder Frühling');
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
click('restart'); click('fac', 'zw');
S.round = 13;
chk(/Winter/.test(roundTxt()), 'Kopfzeile nennt die Jahreszeit: ' + roundTxt());
const g = k => JSON.stringify(BIO[k].g);
const farbe = {};
for (const r of [1, 5, 9, 13]) { S.round = r; jzApply(); farbe[r] = { gras: g('gras'), winter: g('winter'), asche: g('asche'), baum: BIOME.herbst.baeume[0].c.join() }; }
chk(new Set([1, 5, 9, 13].map(r => farbe[r].gras)).size === 4, 'Grasland hat vier verschiedene Farbwelten');
chk(new Set([1, 5, 9, 13].map(r => farbe[r].winter)).size === 4 && new Set([1, 5, 9, 13].map(r => farbe[r].asche)).size === 4, 'auch Winter und Aschland ändern sich');
chk(new Set([1, 5, 9, 13].map(r => farbe[r].baum)).size === 4, 'Baumfarben ändern sich');
const hell = s => { const c = JSON.parse(s)[0]; return c[0] + c[1] + c[2]; };
chk(hell(farbe[13].asche) > hell(farbe[5].asche) + 60, 'Aschland im Winter deutlich heller (Schnee)');
// Wetter: im Winter Frost häufig, im Sommer nie
S.map = mkMap(MAPS.findIndex(m => !m.site && bioOf(MAPS.indexOf(m)) === ''));
const zaehl = r => { S.round = r; let f = 0; for (let i = 0; i < 400; i++) if (rollWx() === 'frost') f++; return f; };
const fW = zaehl(13), fS = zaehl(5);
chk(fW > 60 && fS === 0, 'Frost: Winter ' + fW + ' von 400, Sommer ' + fS);
const wue = MAPS.findIndex((m, i) => !m.site && bioOf(i) === 'wueste');
S.map = mkMap(wue); S.round = 13; let fw = 0; for (let i = 0; i < 400; i++) if (rollWx() === 'frost') fw++;
chk(fw > 0, 'auch in der Wüste kann es im Winter frieren (' + fw + ' von 400)');
// abschalten: alles wie vorher
jzAus = 1; jzIst = -1; jzApply();
chk(JSON.stringify(BIO.gras) === JSON.stringify(JZ0.bio.gras) && roundTxt().indexOf('Winter') < 0, 'jzAus: Farben und Kopfzeile wie vorher');
jzAus = 0; jzIst = -1;
