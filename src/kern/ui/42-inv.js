/* Autobattler · Inventar-Leiste beim Bauen (Florens, 2.12.)
   Seit 9.12. (Florens: „Es sollte im rüsten Reiter jederzeit klar sein, welche Steine vorhanden sind. Beim draft
   müssen vorhandene Steine auch zu sehen sein.“) steht die Spalte in allen drei Reitern des Rüstens (Truppen,
   Alchemie, Armeelager), verankert an der Tafel des Reiters (invAnker); body[data-inv] sagt dem Stil, dass die Tafeln
   rechts Platz lassen. In der Wahl (Draft) liegt sie quer über der Knopfleiste (Klasse quer, body[data-invq]) – die
   Karten brauchen dort die Breite; am PC steht „Rohstoffe“ ohnehin daneben, dort blendet der Stil sie aus.
   Im Reiter „Truppen“ steht am rechten Rand der Bau-Tafel eine Spalte (seit 6.12.; vorher eine schmale Leiste über
   der Knopfleiste) mit allem, was im Lager liegt – zusammengefasst: je Stapel nur Bild, Kürzel (drei Buchstaben) und Anzahl, geordnet nach Güte (beste
   zuerst, die Güte steht als kleine Marke vor ihrer Gruppe). Sie bleibt beim Scrollen stehen; mehr durch Wischen in der Spalte.
   Nur Anzeige – ausgewählt wird weiter über „Jetzt möglich“. Gegenstände stehen im Reiter „Armeelager“, nicht hier.
   Aufruf: invRender() am Ende von renderStash (42-panels.js); Platz: <div id="invbar"> vor #navb (index.html). */
/* nicht in der Alchemie: dort liegen die Steine antippbar über der Fassung (Florens, 10.12.) */
const INV_TABS = ['units', 'gear']; /* der Reiter „Charaktere“ ist entfallen (2.12.) */
/* Tafel, an der die Spalte hängt: in der Wahl die Wahl-Tafel, beim Rüsten die Tafel des Reiters. '' = keine Spalte. */
function invAnker() {
  if (S.phase !== 'build') return '';
  /* Wahl: quer über der Knopfleiste (die Karten brauchen die Breite); leer = nichts. Am PC steht „Rohstoffe“
     daneben – dort blendet der Stil die Leiste aus */
  if (S.step === 'draft') return invGroups().length ? 'quer' : '';
  if (S.step !== 'build' || !INV_TABS.includes(S.btab || 'units')) return '';
  return (S.btab || 'units') === 'units' ? 'resP' : 'offP';
}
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
  const an = invAnker(),
    on = !!an;
  el.hidden = !on;
  const quer = an === 'quer';
  if (el.classList) el.classList.toggle('quer', quer);
  if (document.body && document.body.dataset) {
    if (on && !quer) document.body.dataset.inv = an;
    else delete document.body.dataset.inv;
    if (quer) document.body.dataset.invq = '1';
    else delete document.body.dataset.invq;
  }
  if (!on) return;
  el.innerHTML = `<div class="invin">${quer ? '<span class="invt">Steine</span>' : ''}${invHTML()}</div>`;
  /* Spalte am rechten Rand der Bau-Tafel (Florens, 6.12.: „etwas größer und an einer Seite“): unten endet sie über
     der Knopfleiste, oben an der Tafel bzw. am Bildschirmrand, links schließt sie an die Tafel an */
  /* erst vor dem nächsten Bild messen (die Knopfleiste wird nach dem Lager gezeichnet); sofort zu messen zwänge
     den Browser, mitten im Bildaufbau die ganze Seite zu vermessen. Ohne rAF (Tests) gleich. */
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(invFit);
  else invFit();
}
function invFit() {
  const el = $('invbar'),
    nb = $('navb');
  if (!el || el.hidden) return;
  /* über der Knopfleiste enden – dort, wo sie gerade steht (am Seitenende steht sie höher als der Bildschirmrand) */
  let unten = nb && nb.offsetHeight ? nb.offsetHeight : 0;
  if (unten && nb.getBoundingClientRect && typeof innerHeight === 'number') unten = Math.max(unten, Math.round(innerHeight - nb.getBoundingClientRect().top));
  el.style.bottom = unten + 4 + 'px';
  /* quer (Wahl): volle Breite über der Knopfleiste */
  if (el.classList && el.classList.contains('quer')) {
    el.style.top = 'auto';
    el.style.left = '';
    /* steht die Tafel „Rohstoffe“ selbst im Bild (Seitenende), braucht es die Leiste nicht doppelt */
    const st = $('stash'),
      r = st && st.getBoundingClientRect && st.offsetHeight ? st.getBoundingClientRect() : null;
    el.style.visibility = r && typeof innerHeight === 'number' && r.bottom > 0 && r.bottom < innerHeight - unten - 4 ? 'hidden' : '';
    return;
  }
  el.style.visibility = '';
  const p = $((document.body && document.body.dataset && document.body.dataset.inv) || 'resP');
  if (!p || !p.getBoundingClientRect) return;
  const r = p.getBoundingClientRect();
  /* nie unter die stehenden Leisten (Schritte, Reiter) rutschen */
  let oben = 6;
  for (const id of ['steps', 'btabs']) {
    const s = $(id);
    if (s && s.getBoundingClientRect && s.offsetHeight) oben = Math.max(oben, Math.round(s.getBoundingClientRect().bottom) + 4);
  }
  el.style.top = Math.max(oben, Math.round(r.top)) + 'px';
  el.style.left = Math.round(r.right + 4) + 'px';
}
/* beim Scrollen und Drehen mitführen (nur solange die Spalte sichtbar ist) */
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('scroll', invFit, { passive: true });
  window.addEventListener('resize', invFit);
}
