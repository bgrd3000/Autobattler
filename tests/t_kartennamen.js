// Kartennamen (20-kartennamen.js, Florens 6.12.): echte Namen aus der Spielwelt, Dativ für „vom …“ / „bei …“
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const ohne = MAPS.filter(m => !m.nd).map(m => m.n);
chk(!ohne.length, 'jede Karte hat einen Dativ (nd)' + (ohne.length ? ': fehlt bei ' + [...new Set(ohne)].join(', ') : ''));
const gew = MAPS.filter(m => !m.site && !m.big);
chk(new Set(gew.map(m => m.n)).size === gew.length, 'gewöhnliche Karten haben verschiedene Namen');
const alt = ['Offenes Feld', 'Steppe', 'Oase', 'Krater', 'Hochland', 'Furt am Weißen Fluss', 'Kornfelder am Fluss'];
chk(!MAPS.some(m => alt.includes(m.n)), 'keine bloß beschreibenden Namen mehr');
/* Artikel im Dativ passt zum Nominativ */
const art = { 'Der ': ['dem '], 'Das ': ['dem '], 'Die ': ['der ', 'den '] };
const falsch = MAPS.filter(m => {
  const a = Object.keys(art).find(k => m.n.startsWith(k));
  return a ? !art[a].some(d => m.nd.startsWith(d)) : m.nd !== m.n && !/^(dem|der|den) /.test(m.nd);
});
chk(!falsch.length, 'Artikel im Dativ passt' + (falsch.length ? ': ' + falsch.map(m => m.n + ' → ' + m.nd).join('; ') : ''));
/* feste Namen von Florens kommen in Kartennamen nicht vor */
if (typeof NAMEN_FEST !== 'undefined') {
  const f = MAPS.filter(m => NAMEN_FEST.some(n => new RegExp('\\b' + n + '\\b').test(m.n)));
  chk(!f.length, 'keine festen Personennamen in Kartennamen' + (f.length ? ': ' + f.map(m => m.n).join(', ') : ''));
}
/* Präpositionen */
chk(kartVon('Das Glasmeer') === 'vom Glasmeer' && kartBei('Das Glasmeer') === 'beim Glasmeer', 'vom/beim: ' + kartVon('Das Glasmeer'));
chk(kartVon('Die Furt an der Albrin') === 'von der Furt an der Albrin', 'von der: ' + kartVon('Die Furt an der Albrin'));
chk(kartBei('Die Kornfelder an der Velmar') === 'bei den Kornfeldern an der Velmar', 'bei den: ' + kartBei('Die Kornfelder an der Velmar'));
chk(kartBei('Aldwick am Kreuzweg') === 'bei Aldwick am Kreuzweg', 'Ortsname ohne Artikel: ' + kartBei('Aldwick am Kreuzweg'));
chk(kartVon(null) === 'vom Feld' && kartBei(MAPS[0]) === 'bei ' + MAPS[0].nd, 'ohne Karte und mit Kartenobjekt');
chk(kartBei('Unbekannt') === 'bei Unbekannt', 'alter Spielstand mit unbekanntem Namen bleibt lesbar');
/* Titel der Bestenliste */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
click('restart'); click('fac', 'zw');
S.chron = [{ r: 1, k: 'schlacht', t: 'x', map: 'Die Ebene von Sarun', x: { out: 'win' } }];
chk(/ von der Ebene von Sarun$/.test(chronTitle()), 'Chronik-Titel: ' + chronTitle());
S.chron = [{ r: 1, k: 'evt', t: 'x', map: 'Das Feld von Aranthe' }];
chk(/, gefallen beim Feld von Aranthe$/.test(chronTitle()), 'Chronik-Titel ohne Sieg: ' + chronTitle());
