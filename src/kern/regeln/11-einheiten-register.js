/* Autobattler · Einheiten-Register (Umbau Stufe 4, claude/umbau-stufe-4.md)
   Ein Paket meldet seine Einheiten mit regEinheiten(kürzel, { volk, grund, stufe2, stufe3, selten, spaet }) an:
   · volk: Name, Beschreibung und Disziplin-Zuschlag (dis) – macht das Paket zu einem wählbaren Volk;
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
/* Tabellen je Volk (Umbau Stufe 4): Was ein Volk an Texten, Namen, Farben und Listen mitbringt, steht in seinem Ordner
   (src/inhalt/voelker/<kürzel>/<kürzel>-volk.js) und meldet sich mit regVolkTeil(kürzel, { teil: wert, … }) an.
   Die Module holen sich ihren Teil als Sicht: volkTeil('stimmen') → { ba: …, de: … } in der Folge der Anmeldung;
   volkTeilFlach('merkmale') → die Einträge aller Völker in einer Tabelle (für Tabellen nach Einheit, Held, Merkmal …).
   Welche Teile es gibt und wer sie liest: src/inhalt/voelker/_vorlage/LIESMICH.md; tests/t_paket.js prüft sie. */
const VTEIL = {};
function regVolkTeil(f, T) {
  for (const k in T) (VTEIL[k] = VTEIL[k] || {})[f] = T[k];
}
const volkTeil = k => ({ ...(VTEIL[k] || {}) }),
  volkTeilFlach = k => Object.assign({}, ...Object.values(VTEIL[k] || {}));
