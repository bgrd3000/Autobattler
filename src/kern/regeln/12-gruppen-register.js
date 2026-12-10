/* Autobattler · Gegenstandsgruppen als Pakete (Umbau Stufe 5, claude/umbau-stufe-5.md)
   Jede Gruppe (Platz: Banner, Rüstung, Waffe, Talisman, Artefakt, Trank/Zauber) meldet sich über regGruppe an
   (src/inhalt/gegenstaende/gruppen.js) und trägt alles bei sich, was sie ausmacht. Schmiede, Alchemie, Ausrüsten,
   Bilder und Stimmen lesen daraus ihre Tabellen – niemand führt mehr eine eigene Liste je Platz oder Werkstoff.
     GRUPPEN[platz]          das ganze Paket
     grpTeil(feld)           { Platz: Paket[feld] }
     grpTeil(feld, 'stoff')  { Werkstoff: Paket[feld] } – nur Gruppen, die aus einem Werkstoff geschmiedet werden
     grpTeil(pfad, nach)     pfad darf 'a.b' sein (z. B. 'schmiede.main')
     grpListe(f)             Plätze, für die f(Paket) gilt, in der Reihenfolge der Anmeldung */
const GRUPPEN = {};
function regGruppe(platz, P) {
  GRUPPEN[platz] = P;
}
const grpWert = (P, pfad) => pfad.split('.').reduce((o, k) => (o == null ? undefined : o[k]), P);
const grpTeil = (pfad, nach) =>
  Object.fromEntries(
    Object.keys(GRUPPEN)
      .filter(k => grpWert(GRUPPEN[k], pfad) !== undefined && (nach !== 'stoff' || GRUPPEN[k].werkstoff))
      .map(k => [nach === 'stoff' ? GRUPPEN[k].werkstoff : k, grpWert(GRUPPEN[k], pfad)])
  );
const grpListe = f => Object.keys(GRUPPEN).filter(k => f(GRUPPEN[k]));
