// Charakter-Baukasten (60-baukasten.js, 40-chrpix-gesicht.js, 40-chrpix-ausruestung.js, 33-helden-baukasten.js; Florens 6.12.)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const bkNeu = [].concat(...Object.values(CPX_GESICHT)), bkAus = [].concat(...Object.values(CPX_AUSR));
chk(bkNeu.length === 38 && bkAus.length === 42, `80 neue Bauteile (Gesicht ${bkNeu.length}, Ausrüstung ${bkAus.length})`);
chk([...bkNeu, ...bkAus].every(k => CPX_ART[k] && CPX_ART[k].L.length), 'jedes neue Teil hat ein Bild');
chk(new Set([...bkNeu, ...bkAus]).size === 80, 'keine Doppelten');
/* jedes Teil verändert das Bild – auf drei Köpfen mit verschiedener Lage der Augen */
const bkK = { sk: '#d8b090', hr: '#5a4a3a', mt: '#9aa0a8', cl: '#4a4a52', ac: '#c9a24a', fur: '#6a4a3a', ey: '#5a5a5a', lip: '#4a1818', orb: '#8fe0ff', gem: '#c03040' };
const bkGrund = h => ({ head: h, body: 'bodyArmor', hair: null, beard: null, hat: null, gear: 'sword', face: [], x: [] });
let bkStumm = [];
for (const h of ['headMan', 'headOrc', 'headDwarf']) {
  const a = JSON.stringify(cpxMale(bkGrund(h), bkK));
  for (const k of bkNeu) if (JSON.stringify(cpxMale({ ...bkGrund(h), face: [k] }, bkK)) === a) bkStumm.push(k + '@' + h);
}
const bkPlatz = { shield: 'shield', gear: 'gear', x: 'x', back: 'back', hat: 'hat' };
for (const [pl, L] of Object.entries(CPX_AUSR)) for (const k of L) {
  const p = bkGrund('headMan'), a = JSON.stringify(cpxMale(p, bkK));
  if (pl === 'x') p.x = [k]; else p[bkPlatz[pl]] = k;
  if (JSON.stringify(cpxMale(p, bkK)) === a) bkStumm.push(k);
}
chk(!bkStumm.length, 'jedes neue Teil ist im Bild zu sehen ' + bkStumm.join(','));
chk(cpxAnker('headOrc').ex === 11 && cpxAnker('headMan').ex === 13 && cpxAnker('headOrc').my === 18, 'Augen und Mund je Kopf gemessen');
/* Schilde vor dem Rumpf, Umhang dahinter */
chk(CPX_AUSR.shield.every(k => CPX_ART[k].vorn) && CPX_ART.cloakBack.hinten, 'Schilde vorn, Umhang hinten');

/* Katalog: alle Teile da, Plätze vollständig */
const bkKat = bauKatalog();
chk(bkKat.every(s => s.L.length && s.L.every(k => CPX_ART[k]) && new Set(s.L).size === s.L.length), 'Katalog: jedes Teil gibt es, keins doppelt je Platz');
chk([...bkNeu, ...bkAus].every(k => bkKat.some(s => s.L.includes(k))), 'jedes neue Teil ist im Baukasten wählbar');
/* jedes Volk, beide Geschlechter: Grundform zeichnet, Einreichung passt */
let bkFehl = [];
for (const f of ['*', ...FK]) for (const sx of ['m', 'w']) {
  try {
    const w = bauNeu(f, sx, 'mage'), r = bauRaster(w), e = bauEinreichung(w, { vorname: 'Testa', bio: 'Ein Satz zur Probe.' });
    if (r.filter(Boolean).length < 200 || e.volk !== f || !e.teile.head || !e.teile.body || Object.keys(e.farben).length !== 9) bkFehl.push(f + sx);
    if (bauFehler(e).length) bkFehl.push(f + sx + ': ' + bauFehler(e).join(' '));
  } catch (err) { bkFehl.push(f + sx + ' ' + err.message); }
}
chk(!bkFehl.length, 'alle Völker bauen und reichen ein ' + bkFehl.join(' | '));
/* Namen: vergebene Vornamen nur über „Ändern“ */
const bkE = bauEinreichung(bauNeu('*', 'm', 'warrior'), { vorname: 'Malte', bio: 'Ein Satz zur Probe.' });
chk(bauFehler(bkE).length === 1 && !bauFehler({ ...bkE, typ: 'aenderung', ziel: 'wMT' }).length, 'vergebener Vorname nur beim Ändern');
chk(bauFehler({ ...bkE, vorname: 'X' }).length && bauFehler({ ...bkE, vorname: 'Ylva', bio: 'kurz' }).length, 'zu kurzer Name, zu kurze Bio');
chk(!bauFehler({ typ: 'ok', ziel: 'wKA' }).length, 'Approved braucht nur den Helden');
/* Suche über den Vornamen */
chk(bauSuche('mal').includes('wMT') && bauSuche('MALTE').includes('wMT') && bauSuche('gehän').includes('hGR1') && !bauSuche('m').length, 'Suche nach Vorname (und Wort im Namen)');
/* Ändern: der Baukasten liest jeden Helden so, wie das Spiel ihn malt */
let bkAnders = [];
for (const c in HERO) {
  const B = cpxSpec(c), w = bauAusHeld(c);
  if (JSON.stringify(cpxFinish(cpxMale(B.p, B.K, cpxFeinAn()), B.p, B.K)) !== JSON.stringify(bauRaster(w))) bkAnders.push(c);
}
chk(!bkAnders.length, 'alle Helden im Baukasten wie im Spiel ' + bkAnders.join(','));

/* Übernahme ins Spiel: neue Helden, Änderungen, Porträts mit allen Zügen */
const bkD0 = JSON.stringify(HELDB_DATEN);
HELDB_DATEN.neu = { bkTE1: { hf: 'zw', rk: 2, n: 'Testa Probe', ti: 'Magier', ic: 'ic-MA', fx: { bolt: 2 }, art: ['xbkTE1', 'Erbstück', { hp: 4 }, null, 'MA', '#e8c050'], lore: 'Probe.' } };
HELDB_DATEN.aend = { wMT: { n: 'Malte Neu', lore: 'Anders.', pix: { ganz: 1, sex: 'm', head: 'headOrc', face: ['eyesWide'] } } };
HELDB_DATEN.pix = { bkTE1: { ganz: 1, sex: 'w', head: 'headDwarf', body: 'bodyRobe', back: 'cloakBack', shield: 'shieldRound', beard: null } };
const bkH = { wMT: { n: 'Malte Wegbereiter', ti: 'der Vorreiter', lore: 'Alt.' } };
bauHelden(bkH);
chk(bkH.bkTE1 && bkH.bkTE1.hf === 'zw' && bkH.wMT.n === 'Malte Neu' && bkH.wMT.lore === 'Anders.' && bkH.wMT.ti === 'der Vorreiter', 'neue Helden und Änderungen kommen in HERO');
const bkP = bauPix();
chk(bkP.bkTE1 && bkP.wMT && bkP.wMT.head === 'headOrc', 'Porträts für neue und geänderte Helden');
const bkPt = cpxParts('zw', 'mage', 'w', bkP.bkTE1, null);
chk(bkPt.head === 'headDwarf' && bkPt.back === 'cloakBack' && bkPt.shield === 'shieldRound' && bkPt.beard === null, 'Kopf, Umhang, Schild und „kein Bart“ aus dem Baukasten');
Object.assign(HELDB_DATEN, JSON.parse(bkD0));
/* Startwerte je Rolle passen zur Bildrolle des Spiels */
chk(Object.keys(BAU_ROLLEN).every(r => cpxRole({ n: 'X', ic: BAU_ROLLEN[r].ic, fx: BAU_ROLLEN[r].fx }) === r), 'Rollen: Symbol und Werte ergeben dieselbe Bildrolle');
chk(Object.keys(HELDB_DATEN.neu).length === 0 || Object.keys(HELDB_DATEN.neu).every(c => HERO[c] && CHR[c] && CHR[c].hero), 'übernommene Helden sind angemeldet');
