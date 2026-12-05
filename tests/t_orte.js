/* Besondere Orte als Pakete (20-ort-register.js, src/inhalt/orte/ort-*.js): jeder Ort vollständig */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const fehlt = (L, was) => chk(!L.length, was + (L.length ? ' – betrifft: ' + L.join(', ') : ''));
  const OK = Object.keys(ORTE),
    NEU = OK.filter(k => ORTE[k].ort && ORTE[k].ort.draw),
    ALT = OK.filter(k => !NEU.includes(k));
  chk(OK.length >= 25 && ALT.length === 5, 'Orte angemeldet (' + OK.length + ', davon ' + ALT.length + ' der ersten)');
  fehlt(OK.filter(k => !(ORTE[k].karte && ORTE[k].karte.site === k && ORTE[k].karte.n && ORTE[k].karte.d)), 'jede Karte nennt ihren Ort (site), Name und Beschreibung');
  fehlt(OK.filter(k => !BIOME[ORTE[k].karte.bio || '']), 'jede Karte liegt in einer angemeldeten Landschaft');
  fehlt(OK.filter(k => { const o = ORTE[k].ort; return !(o && o.n && o.w); }), 'jeder Ort hat Name und Lohn-Text');
  fehlt(NEU.filter(k => { const o = ORTE[k].ort; return !(typeof o.draw === 'function' && (o.ar || typeof o.win === 'function')); }), 'jeder neue Ort hat ein Bild und ein Artefakt oder eine eigene Belohnung');
  fehlt(NEU.filter(k => { const s = ORTE[k].stimmung; return !(s && s.d && s.l && s.l.length); }), 'jede neue Stimmung hat Abdunkeln und Leuchten');
  fehlt(ALT.filter(k => { const s = ORTE[k].stimmung; return !(s && typeof s.dk === 'function' && typeof s.lt === 'function'); }), 'die ersten fünf Orte malen ihre Stimmung selbst (dk, lt)');
  fehlt(OK.filter(k => { const n = ORTE[k].nr; return !(n && MAPS[n[0]] && MAPS[n[0]].site === k && !MAPS[n[0]].big && MAPS[n[1]] && MAPS[n[1]].site === k && MAPS[n[1]].big); }), 'jeder Ort steht mit normaler und großer Karte an seinen festen Plätzen in MAPS');
  fehlt(OK.filter(k => MAPS.filter(m => m.site === k).length !== 2), 'jeder Ort hat genau zwei Karten');
  chk(Object.keys(SITE2).length === NEU.length && Object.keys(MOOD2).length === NEU.length, 'Regeln und Stimmungen der neuen Orte lesen aus den Paketen');
  chk(OK.every(k => HSITE[k] && MOOD[k]), 'alle Orte stehen in HSITE und MOOD');
}
