/* Rohstoffe und Element-Steine als Pakete (10-stein-register.js, src/inhalt/steine/steine-*.js): jeder Stein vollständig */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const SK = Object.keys(STEINE),
    roh = SK.filter(k => !STEINE[k].el),
    grund = SK.filter(k => STEINE[k].el && !STEINE[k].selten),
    selten = SK.filter(k => STEINE[k].selten);
  chk(roh.length >= 12 && grund.length >= 5 && selten.length >= 9, `Steine angemeldet: ${roh.length} Rohstoffe, ${grund.length} Grundsteine, ${selten.length} seltene`);
  chk(JSON.stringify(RK) === JSON.stringify(roh) && JSON.stringify(ESK) === JSON.stringify(grund) && JSON.stringify(ESR) === JSON.stringify(selten), 'RK, ESK, ESR folgen der Anmeldung');
  chk(SK.every(k => RES[k] && RES[k].n && /^#[0-9a-f]{6}$/i.test(RES[k].c) && RES[k].v > 0), 'jeder Stein hat Name, Farbe, Wert');
  chk(roh.every(k => k === k.toLowerCase()) && [...grund, ...selten].every(k => k === k.toUpperCase() && STEINE[k].el === k.toLowerCase()), 'Kürzel: Rohstoff klein, Element-Stein groß, el = Kleinbuchstabe dazu');
  chk(roh.every(k => STEINE[k].guete && STEINE[k].guete.length === 6 && STEINE[k].familie && STEINE[k].draft > 0 && STEINE[k].w > 0), 'Rohstoff: sechs Güte-Namen, Familie, Gewicht im Draft');
  chk([...grund, ...selten].every(k => { const s = STEINE[k]; return s.veredelt && s.veredelt.length === 2 && s.bonus && s.platz && s.beiwort && s.beiname && s.schmiede; }), 'Element-Stein: veredelte Namen, Bonus, Platz, Beiwort, Beiname, Schmiede');
  chk(grund.every(k => STEINE[k].schmiede.v && STEINE[k].schmiede.g6 && STEINE[k].trank), 'Grundstein: Schmiedewert, Güte-6-Fähigkeit, Trank');
  chk(selten.every(k => typeof STEINE[k].schmiede.lv === 'function' && [1, 2, 3, 4, 5].every(n => Object.keys(STEINE[k].schmiede.lv(n)).length) && STEINE[k].schmiede.g6 && STEINE[k].kraft && STEINE[k].kraft.tr.length), 'seltener Stein: Fähigkeit je Stufe 1–5, Güte-6-Fähigkeit, Kraft');
  chk(Object.keys(FORGE.base).length === grund.length && Object.keys(FORGE.rare).length === selten.length && Object.keys(STONE).length === grund.length + selten.length && Object.keys(RKW).length === roh.length, 'Module lesen ihre Teile aus den Paketen (Schmiede, Alchemie, Draft)');
}
