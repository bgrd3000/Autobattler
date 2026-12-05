// Geschosse passend zur Waffe (41-geschosse.js, Florens 5.12.): keine Pfeile aus Gewehren, Armbrüsten, Stäben
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const R = Object.keys(U).filter(t => isRanged(t) && !U[t].king);
const gsPlan = t => { fxBudget = 999; const ev = { n: t, id: 1, tid: 2, a: [0, 0], b: [10, 10] }; return volleyPlan(ev, { us: [] }); };
const K = {};
for (const t of R) K[t] = gsPlan(t).kind;
const bad = w => R.filter(t => U[t].wp === w && K[t] === 'arrow').map(t => U[t].n);
chk(bad('gun').length === 0, 'kein Gewehr schießt Pfeile (' + R.filter(t => U[t].wp === 'gun').map(t => U[t].n + ':' + K[t]).slice(0, 6).join(', ') + ' …)');
chk(bad('xbow').length === 0 && R.filter(t => U[t].wp === 'xbow').some(t => K[t] === 'quarrel'), 'Armbrüste schießen Bolzen (oder Kanonenkugeln bei Geschützen)');
chk(bad('jav').length === 0 && R.filter(t => U[t].wp === 'jav').every(t => K[t] === 'jav' || K[t] !== 'arrow'), 'Wurfspeere fliegen als Wurfspeer');
chk(bad('staff').length === 0, 'Stäbe schießen keine Pfeile (Priester, Schamanen)');
chk(R.filter(t => U[t].wp === 'bow').every(t => K[t] === 'arrow'), 'Bögen schießen weiter Pfeile');
chk(K.hFR === 'bullet' && K.hKD === 'bullet', 'Feuerreihe und Königsdonner (vorher Pfeile) schießen Kugeln');
chk(K.zRA === 'quarrel' && K.hGR === 'ball' && K.ePE === 'jav' && K.zMO === 'magic', 'Einzelfälle: Repetierarmbrust Bolzen, Grenadiere Kugel, Dornwerfer Wurfspeer, Runenpriester Zauber');
chk(R.every(t => K[t] !== 'magic' || gsPlan(t).mc), 'jedes Zaubergeschoss hat eine Farbe');
chk(R.every(t => ['arrow', 'quarrel', 'jav', 'bullet', 'ball', 'rock', 'magic'].includes(K[t])), 'nur bekannte Geschossarten');
chk(['arrow', 'quarrel', 'jav'].every(k => GXARROW[k]), 'Pfeilartige Geschosse in der Grafik bekannt');
const A = Object.entries(K).filter(([, k]) => k === 'arrow').map(([t]) => U[t].n);
console.log('noch Pfeile: ' + A.length + ' – ' + A.slice(0, 40).join(', '));
