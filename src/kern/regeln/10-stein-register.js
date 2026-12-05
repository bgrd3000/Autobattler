/* Autobattler · Rohstoffe und Element-Steine als Pakete (Umbau Stufe 5, claude/umbau-stand.md)
   Jeder Stein meldet sich über regStein an (src/inhalt/steine/steine-rohstoffe.js, steine-elemente.js) und trägt alles
   bei sich, was ihn ausmacht. Der Kern und die übrigen Module lesen daraus ihre Tabellen – niemand führt mehr eine
   eigene Liste je Stein.
     STEINE[k]  das ganze Paket (k = Kürzel: Kleinbuchstabe Rohstoff, Großbuchstabe Element-Stein)
     RES        Name, Farbe, Wert (und el bei Element-Steinen) – wie bisher
     RK, ESK, ESR   Rohstoffe, Grundsteine, seltene Steine in der Reihenfolge der Anmeldung
     steinTeil(feld)             { Kürzel: Paket[feld] }
     steinTeil(feld, 'el')       { Element: Paket[feld] } – Schlüssel ist das Element (Kleinbuchstabe)
     steinTeil(feld, 'el', f)    nur Steine, für die f(Paket) gilt (z. B. nur seltene) */
const STEINE = {},
  RES = {},
  RK = [],
  ESK = [],
  ESR = [];
function regStein(k, P) {
  STEINE[k] = P;
  RES[k] = P.el ? { n: P.n, c: P.c, v: P.v, el: P.el } : { n: P.n, c: P.c, w: P.w, v: P.v };
  (P.el ? (P.selten ? ESR : ESK) : RK).push(k);
}
const steinTeil = (feld, nach, nur) =>
  Object.fromEntries(
    Object.keys(STEINE)
      .filter(k => STEINE[k][feld] !== undefined && (!nur || nur(STEINE[k])))
      .map(k => [nach === 'el' ? STEINE[k].el : k, STEINE[k][feld]])
  );
