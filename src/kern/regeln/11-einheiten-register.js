/* Autobattler · Einheiten-Register (Umbau Stufe 4, claude/umbau-stufe-4.md)
   Ein Paket meldet seine Einheiten mit regEinheiten(kürzel, { volk, grund, stufe2, stufe3, selten, spaet }) an:
   · volk: Name und Beschreibung – macht das Paket zu einem wählbaren Volk;
   · je Abschnitt eine Tabelle Kürzel → Zeile. Die Zeile ist der ganze Eintrag der Einheit: vorn ihr Aufbau (Rezept r,
     Rolle role, Formation fm …), dahinter ihr Wertesatz. 11-units.js legt sie an.
   Abschnitte in der Reihenfolge, in der sie angelegt werden (UPHASE): erst die Grundeinheiten aller Pakete, dann die
   Kombinationen der Stufe 2, der Stufe 3, Elementarwesen, Armeelager, seltene Einheiten, später ergänzte Einheiten.
   Diese Folge bestimmt die Reihenfolge der Einheiten in Listen; innerhalb eines Volkes gilt die Folge im Paket.
   Neues Volk mit eigener Volksregel, eigenen Helden und Figuren: regVolk (19-volk.js), Vorlage in
   src/inhalt/voelker/_vorlage/. */
const UPAKET = {},
  UPHASE = ['grund', 'stufe2', 'stufe3', 'wesen', 'lager', 'selten', 'spaet'];
function regEinheiten(f, P) {
  UPAKET[f] = P;
}
