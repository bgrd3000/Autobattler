/* Autobattler · Kartennamen im Satz (Florens, 6.12.: „In der Bestenliste werden die Karten mit Namen erwähnt. Daher
   brauchen sie echte Namen aus der Spielwelt … Die Beschreibung muss in den Namen aufgehen. Die Präpositionen müssen
   stimmen.“) Doc: claude/kartennamen.md
   Jede Karte hat neben dem Namen (n, Nominativ: „Das Glasmeer“, „Die Furt an der Albrin“, „Aldwick am Kreuzweg“)
   die Form im Dativ (nd: „dem Glasmeer“, „der Furt an der Albrin“, „Aldwick am Kreuzweg“).
   Sätze nehmen kartVon / kartBei: „Die Schlächter vom Glasmeer“, „gefallen bei der Furt an der Albrin“,
   „Schlacht 3 bei Aldwick am Kreuzweg“. Gespeicherte Namen (Chronik, Vermächtnis, Bestenliste) sind Zeichenketten –
   die Helfer suchen dann die Karte zum Namen. Neue Karte: n und nd angeben. */

const KARTF = 'dem Feld';
/* Dativ zu Karte oder gespeichertem Namen */
const kartD = x => {
    if (!x) return KARTF;
    if (typeof x === 'object') return x.nd || (x.n ? kartD(x.n) : KARTF);
    const M = typeof MAPS !== 'undefined' ? MAPS.find(m => m && m.n === x && m.nd) : null;
    return M ? M.nd : x;
  },
  /* Präposition mit Dativ, „von dem“ → „vom“, „bei dem“ → „beim“ */
  kartPr = (p, x) => {
    const d = kartD(x);
    return d.startsWith('dem ') ? `${p === 'von' ? 'vom' : p === 'bei' ? 'beim' : p + ' dem'} ${d.slice(4)}` : `${p} ${d}`;
  },
  kartVon = x => kartPr('von', x),
  kartBei = x => kartPr('bei', x),
  /* Satzanfang groß */
  kartGross = t => t.charAt(0).toUpperCase() + t.slice(1);
