// Armee-Farbe (40-armeefarbe.js, Florens 5.12.): 8 Farben, Feind weicht bei Rot aus, Pergament = bisherige Farben
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
chk(ARMF.length === 8 && new Set(ARMF.map(f => f.fl)).size === 8, '8 verschiedene Farben');
click('restart');
const t = Object.keys(U).find(k => ROLE[k] === 'speere' && U[k].fac === 'zw'), kng = Object.keys(U).find(k => U[k].king);
S.cfg.col = 'perg';
chk(armF(0).fl === '#efe2c6' && armF(1).fl === '#8a2530' && bannerSVG(t, 0, 1, '').includes('#efe2c6') && bannerSVG(t, 1, 1, '').includes('#8a2530'), 'Pergament: Fahnen wie bisher (hell gegen rot)');
chk(tokSVG(t, 0, 1, '').includes('url(#gS0)') && tokSVG(t, 1, 1, '').includes('url(#gS1)'), 'Plaketten nutzen die Verläufe der Seiten');
S.cfg.col = 'blau';
chk(bannerSVG(t, 0, 1, '').includes('#2f5fa8') && bannerSVG(t, 1, 1, '').includes('#8a2530'), 'Königsblau: eigene Fahne blau, Feind bleibt rot');
chk(campObjSVG('zw', 0).includes('#2f5fa8'), 'Lagerwimpel in der Armee-Farbe');
chk(armF(0).mk !== armF(1).mk && armF(0).fx !== armF(1).fx, 'Markierungen und Salven unterscheiden sich von der Feindfarbe');
S.cfg.col = 'rot';
chk(armF(0).fl === '#b0303a' && armF(1).fl === '#24406e', 'Blutrot: der Feind wird dunkelblau');
S.cfg.col = 'xyz';
chk(armF(0).k === 'perg' && cfgFix({ ...S.cfg }).col === 'perg', 'unbekannte Farbe → Pergament');
// Spieloptionen
SETUP.c = cfgLoad();
click('suCol', 'gruen');
const H = setupPage();
chk(SETUP.c.col === 'gruen' && /data-a="suCol" data-v="gruen"/.test(H) && /armf on[^>]*data-v="gruen"/.test(H) && /Waldgrün/.test(H), 'Spieloptionen: Farbfelder, Auswahl übernommen');
chk(cfgFix({ ...SETUP.c }).col === 'gruen', 'Farbe bleibt beim Speichern erhalten');
SETUP.c = null;
// Mehrspieler: Farbe aus den gespeicherten Spieloptionen, wenn die Partie keine hat
const C0 = S.cfg; S.cfg = { n: 2 }; armMem = 'violett';
chk(armF(0).k === 'violett', 'Mehrspieler: gespeicherte Farbe gilt');
S.cfg = C0; armMem = null;
