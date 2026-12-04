/* Autobattler · Inventar-Leiste beim Bauen (Florens, 2.12.)
   In den Reitern „Truppen“ und „Charaktere“ schwebt über der unteren Knopfleiste eine schmale Leiste mit allem, was im
   Lager liegt – zusammengefasst: je Stapel nur Bild, Kürzel (drei Buchstaben) und Anzahl, geordnet nach Güte (beste
   zuerst, die Güte steht als kleine Marke vor ihrer Gruppe). Sie scrollt mit; höchstens zwei Zeilen, mehr durch Wischen.
   Nur Anzeige – ausgewählt wird weiter über „Jetzt möglich“. Gegenstände stehen im Reiter „Armeelager“, nicht hier.
   Aufruf: invRender() am Ende von renderStash (42-panels.js); Platz: <div id="invbar"> vor #navb (index.html). */
const INV_TABS = ['units']; /* der Reiter „Charaktere“ ist entfallen (2.12.) */
/* Kürzel: die ersten drei Buchstaben des Rohstoff-Namens (Eis, Hol, Kri, Krä, Feu …) */
const invAb = st => RES[st.k].n.slice(0, 3);
/* Farbe der Güte-Marke: dieselbe wie der Rand der Steine (GQC, 40-icons.js: 1 grau, 2 grün, 3 blau, 4 violett, 5 orange, ab 6 rot);
   die Zahl darauf dunkel oder hell, je nachdem, was besser lesbar ist */
const invQC = q => (typeof GQC === 'undefined' ? '#c9973a' : GQC[Math.min(q, GQC.length - 1)]),
  invInk = c => {
    const n = parseInt(c.slice(1), 16),
      l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return l > 140 ? '#14181c' : '#fff';
  };
/* Stapel nach Güte: [{q, list: [{st, n}]}], beste Güte zuerst, darin in Lager-Reihenfolge */
function invGroups() {
  const by = new Map();
  for (const g of stGroups()) {
    const st = S.stash[g[0]];
    if (st.type === 'rel') continue;
    const q = stQ(st);
    if (!by.has(q)) by.set(q, []);
    by.get(q).push({ st, n: g.length });
  }
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([q, list]) => ({ q, list }));
}
function invHTML() {
  const G = invGroups();
  if (!G.length) return '<span class="invq leer">Lager leer</span>';
  /* Marke und erster Stapel bleiben zusammen, damit keine Marke allein am Zeilenende steht */
  return G.map(g => {
    const c = invQC(g.q),
      chip = x =>
        `<span class="invc" title="${esc(stNameQ(x.st))}${x.n > 1 ? ' ×' + x.n : ''}">${gemSVG(x.st)}<b>${invAb(x.st)}</b>${x.n > 1 ? `<i>${x.n}</i>` : ''}</span>`;
    return (
      `<span class="invg"><span class="invq" style="background:${c};color:${invInk(c)}" title="Güte ${g.q}">${g.q}</span>${chip(g.list[0])}</span>` +
      g.list.slice(1).map(chip).join('')
    );
  }).join('');
}
function invRender() {
  const el = $('invbar');
  if (!el) return;
  const on = S.phase === 'build' && S.step === 'build' && INV_TABS.includes(S.btab || 'units');
  el.hidden = !on;
  if (!on) return;
  el.innerHTML = `<div class="invin">${invHTML()}</div>`;
  /* genau über der Knopfleiste schweben: deren Höhe als Abstand von unten */
  const fit = () => {
    const nb = $('navb');
    el.style.bottom = (nb && nb.offsetHeight ? nb.offsetHeight : 0) + 'px';
  };
  /* erst vor dem nächsten Bild messen (die Knopfleiste wird nach dem Lager gezeichnet); sofort zu messen zwänge
     den Browser, mitten im Bildaufbau die ganze Seite zu vermessen. Ohne rAF (Tests) gleich. */
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fit);
  else fit();
}
