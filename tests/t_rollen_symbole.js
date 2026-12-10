// Rollen-Symbole: je feiner Rolle ein eigenes Symbol (40-rollen-symbole.js, Florens 5.12.)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const R = Object.keys(RL);
chk(R.length === 13 && R.every(r => RSYM[r]), 'jede Rolle hat ein Symbol (' + R.length + ')');
chk(new Set(R.map(r => RSYM[r])).size === R.length, 'alle Symbole verschieden');
const T = Object.keys(U).filter(t => ROLE[t] && !U[t].king);
chk(T.every(t => rolSVG(t).includes('<title>' + RL[ROLE[t]].n + '</title>')), 'jede Einheit zeigt das Symbol ihrer eigenen Rolle (' + T.length + ' Einheiten)');
const K = T.filter(t => ROLE[t] === 'karree');
chk(K.length > 0 && K.every(t => rolSVG(t).includes(RSYM.karree) && !rolSVG(t).includes(RSYM.speere)), 'Karree zeigt Karree, nicht Speere (' + K.map(t => U[t].n).join(', ') + ')');
const ohne = Object.keys(U).find(t => !ROLE[t] && !U[t].king);
chk(!ohne || /<svg class="rty[ "]/.test(rolSVG(ohne)), 'ohne feste Rolle: grobe Gruppe wie bisher');
chk((rolLeg().match(/<svg/g) || []).length === 13, 'Legende mit 13 Rollen');
chk(/<i class="rolt"[^>]*><svg class="rty[ "]/.test(roleTag(K[0] || T[0])), 'Rollen-Marke (Einheitenkarte, Bauen) mit Symbol');
// Fahne auf dem Schlachtfeld (bannerSVG): Rollen-Symbol, Lager behält sein Zeichen
const tK = K[0], tKing = Object.keys(U).find(t => U[t].king && U[t].fac === 'zw');
chk(bannerSVG(tK, 0, 1, '').includes(RSYM.karree) && bannerSVG(tK, 1, 1, '').includes(RSYM.karree), 'Fahne zeigt das Rollen-Symbol (beide Seiten)');
chk(!tKing || !Object.values(RSYM).some(p => bannerSVG(tKing, 0, 1, '').includes(p)), 'Lager-Fahne ohne Rollen-Symbol');
