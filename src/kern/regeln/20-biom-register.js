/* Autobattler · Landschaften als Pakete (Umbau Stufe 5, claude/umbau-stand.md)
   Jede Landschaft meldet sich mit einer Datei src/inhalt/biome/biom-<name>.js über regBiom an. Das Paket trägt alles,
   was die Landschaft ausmacht: Name, Nachbarn, Wetter, Beute, neutrale Heere, Spott, Kleintiere, Farbwelt, Lagerboden,
   Baumarten. Der Kern und die übrigen Module lesen daraus ihre Tabellen – niemand führt mehr eine eigene Liste je
   Landschaft.
     BIOME[k]   das ganze Paket ('' = Grünland)
     BIOM       Name und Nachbarn (Kartenwahl, 20-biome.js)       BIOWX  Wetter-Gewichte
     BIO, BION  Farbwelt und kurzer Name – Schlüssel wie im Kartenfeld R.bio ('gras' statt '')
     bioTeil(feld)        Tabelle { Landschaft: Paket[feld] } für ein Modul, das einen eigenen Teil braucht
     bioTeil(feld, true)  dasselbe mit den Schlüsseln der Karte ('gras' statt '') */
const BIOME = {},
  BIOM = {},
  BIOWX = {},
  BIO = {},
  BION = {};
function regBiom(k, P) {
  const g = k || 'gras';
  BIOME[k] = P;
  BIOM[k] = { n: P.n, nb: P.nb || [], g: P.g || '' };
  if (P.wetter) BIOWX[k] = P.wetter;
  if (P.farben) BIO[g] = P.farben;
  if (P.kurz) BION[g] = P.kurz;
}
const bioTeil = (feld, karte) =>
  Object.fromEntries(
    Object.keys(BIOME)
      .filter(k => BIOME[k][feld] !== undefined)
      .map(k => [karte ? k || 'gras' : k, BIOME[k][feld]])
  );
