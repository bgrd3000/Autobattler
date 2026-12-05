/* Besondere Orte als Pakete (20-ort-register.js, src/inhalt/orte/ort-*.js): jeder Ort vollständig */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const OK = Object.keys(ORTE);
  chk(OK.length >= 20, 'Orte angemeldet (' + OK.length + ')');
  chk(OK.every(k => ORTE[k].karte && ORTE[k].karte.site === k && ORTE[k].karte.n && ORTE[k].karte.d), 'jede Karte nennt ihren Ort (site), Name und Beschreibung');
  chk(OK.every(k => BIOME[ORTE[k].karte.bio || '']), 'jede Karte liegt in einer angemeldeten Landschaft');
  chk(OK.every(k => { const o = ORTE[k].ort; return o && o.n && o.w && typeof o.draw === 'function' && (o.ar || typeof o.win === 'function'); }), 'jeder Ort hat Name, Lohn-Text, Bild und ein Artefakt oder eine eigene Belohnung');
  chk(OK.every(k => { const s = ORTE[k].stimmung; return s && s.d && s.l && s.l.length; }), 'jede Stimmung hat Abdunkeln und Leuchten');
  chk(OK.every(k => MAPS.filter(m => m.site === k).length === 2 && MAPS.some(m => m.site === k && m.big)), 'jeder Ort steht mit normaler und großer Karte in MAPS');
  chk(Object.keys(SITE2).length === OK.length && Object.keys(MOOD2).length === OK.length, 'Regeln und Stimmungen lesen aus den Paketen');
}
