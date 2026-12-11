/* Gegenstandsgruppen als Pakete (12-gruppen-register.js, src/inhalt/gegenstaende/gruppen.js): jede Gruppe vollständig */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const GK = Object.keys(GRUPPEN),
    gs = GK.filter(p => GRUPPEN[p].werkstoff);
  chk(GK.length >= 6, 'Gruppen angemeldet (' + GK.length + ')');
  chk(GK.every(p => GRUPPEN[p].n && GRUPPEN[p].zeichen && ['regiment', 'charakter', 'magier'].includes(GRUPPEN[p].traeger)), 'jede hat Name, Zeichen, Träger');
  /* Zauber (traeger magier, 18-magie.js) hat einen eigenen Platz neben SLU/SLC */
  chk(SLU.length + SLC.length === GK.filter(p => GRUPPEN[p].traeger !== 'magier').length && SLU.every(p => GRUPPEN[p].traeger === 'regiment'), 'Plätze der Regimenter und der Charaktere folgen der Anmeldung');
  chk(gs.every(p => RES[GRUPPEN[p].werkstoff] && !RES[GRUPPEN[p].werkstoff].el), 'Werkstoff ist ein Rohstoff');
  chk(new Set(gs.map(p => GRUPPEN[p].werkstoff)).size === gs.length, 'kein Werkstoff für zwei Gruppen');
  chk(gs.every(p => { const s = GRUPPEN[p].schmiede; return s && s.main && s.ic && s.g6 && s.fn && s.fn.length === 6 && s.fn.every(x => x[0] && ['m', 'f', 'n', 'pl'].includes(x[1])); }), 'Schmiede: Hauptwert, Symbol, Güte-6-Fähigkeit, sechs Namen mit Geschlecht');
  chk(gs.every(p => GRUPPEN[p].ziffer && GRUPPEN[p].ziffer.length === 2) && new Set(gs.flatMap(p => GRUPPEN[p].ziffer)).size === gs.length * 2, 'Ziffern der Werkstoffe eindeutig');
  chk(GK.every(p => GRUPPEN[p].bilder || GRUPPEN[p].bildform || (GRUPPEN[p].traeger === 'magier' && typeof magSVG === 'function')), 'jede Gruppe hat Bilder oder nennt, wessen Bilder sie zeigt');
  chk(GK.every(p => GRUPPEN[p].stimmen && GRUPPEN[p].stimmen.length), 'Stimmen beim Ausrüsten');
  chk(Object.keys(FORGE.form).length === gs.length && gs.every(p => FORGE.form[GRUPPEN[p].werkstoff].sl === p), 'Schmiede liest ihre Formen aus den Gruppen');
  chk(Object.keys(SLN).length === GK.length && Object.keys(FGRSL).length === GK.length && Object.keys(FGIC).length === gs.length, 'Ausrüsten und Bilder lesen aus den Gruppen');
}
