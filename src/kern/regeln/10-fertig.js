/* Autobattler · Einheiten mit fertigen Werten (Umbau Stufe 3+4, claude/umbau-stufe-3.md)
   Ein Volkspaket (src/inhalt/voelker/<kürzel>/<kürzel>-einheiten.js) trägt seine Einheiten mit Endwerten in UFERTIG ein:
   eine Zeile je Einheit, das ist der ganze Wertesatz – keine Korrekturtabellen dahinter.

   Übergang: Die alte Wertfolge (11-units.js: UBASE, derive, tune, SPD, TR … BALFIX; 18-rare.js; 18-roles.js;
   19-balance.js) läuft für die noch nicht umgestellten Völker weiter und legt weiterhin alle Einheiten in ihrer
   Reihenfolge an (die Reihenfolge in U bestimmt Listen und Zufallsziehungen). Für eine Einheit aus UFERTIG gilt dabei:
   Beim Anlegen steht sofort ihre fertige Zeile in U, und bis uFertigEnde() ist sie schreibgeschützt – was die alte
   Wertfolge an ihr setzen oder löschen will, bleibt ohne Wirkung. uFertigEnde() (19-fertig-ende.js, nach 19-balance.js)
   hebt den Schutz auf; danach ist U eine gewöhnliche Tabelle.
   Sind alle Völker umgestellt, entfällt die alte Wertfolge und mit ihr dieser Übergang. */
const UFERTIG = {},
  /* Formation je fertiger Einheit (line, tight, square, horde, skirm, wedge …) – steht im Paket, statt aus Zwischenwerten
     der alten Wertfolge zu folgen */
  UFORM = {};
let uFertigAus = null;
/* U für die Dauer der alten Wertfolge: nimmt für fertige Einheiten die Zeile aus UFERTIG statt der zugewiesenen */
function uSchutz() {
  const store = {},
    zu = { set: () => true, deleteProperty: () => true, defineProperty: () => true },
    roh = {};
  const zeile = k => (roh[k] = roh[k] || JSON.parse(JSON.stringify(UFERTIG[k])));
  uFertigAus = () => {
    for (const k in roh) if (k in store) store[k] = roh[k];
    return store;
  };
  return new Proxy(store, {
    set(o, k, v) {
      o[k] = k in UFERTIG ? o[k] || new Proxy(zeile(k), zu) : v;
      return true;
    },
    deleteProperty(o, k) {
      if (!(k in UFERTIG)) delete o[k];
      return true;
    }
  });
}
