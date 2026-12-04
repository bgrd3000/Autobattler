/* Autobattler · Hilfsfunktionen und Erweiterungspunkte */
/* Test-Build: die Module werden als einzelne Dateien geladen (claude.ai). Das Release (tools/build.py)
   bündelt alles in eine index.html – dort ist das Skript eingebettet und TESTB falsch.
   Nur im Test-Build gibt es Abkürzungen wie „Rest automatisch wählen“ und „Automatisch aufstellen“. */
const TESTB = typeof document !== 'undefined' && !!(document.currentScript && document.currentScript.src);
const $ = id => document.getElementById(id),
  rnd = n => Math.floor(Math.random() * n);
/* Erweiterungspunkte: Module hängen sich an, ohne den Kern zu ändern.
   Ereignisse: 'render' (nach jedem Neuzeichnen), 'menu' (Menü geht auf), 'battle' (Ergebnis einer eigenen Schlacht),
   'newRun' (neuer Feldzug), 'round' (Rundenbeginn), 'paint' (Gelände fertig gemalt: Zeichenfläche, Karte), 'gfxReady' (Grafik-Engine bereit), 'fx' (Effekte eines Kampfbilds), 'duel' (Schlacht zweier KI-Heere: a, b, Ergebnis). */
const HOOKS = {};
const hookOn = (ev, fn) => (HOOKS[ev] = HOOKS[ev] || []).push(fn),
  hookEmit = (ev, ...a) => (HOOKS[ev] || []).forEach(fn => fn(...a));
/* Aktionen der Oberfläche (data-a="…"): Module melden ihre Aktionen hier an; 50-main ruft sie auf und zeichnet neu */
const ACT = {};
const regAct = o => Object.assign(ACT, o);
/* Tippt jemand gerade in ein Textfeld? (Handy-Tastatur offen) */
const typing = () => {
  const a = typeof document !== 'undefined' && document.activeElement;
  return !!a && a.tagName === 'INPUT' && a.type !== 'checkbox' && !!a.id;
};
/* Neu zeichnen, ohne dem Textfeld Fokus, Text und Cursor zu nehmen */
function keepFocus(fn) {
  if (!typing()) return fn();
  const a = document.activeElement,
    id = a.id,
    v = a.value,
    s0 = a.selectionStart,
    s1 = a.selectionEnd;
  fn();
  const b = $(id);
  if (!b || b === a) return;
  b.value = v;
  b.focus({ preventScroll: true });
  try {
    b.setSelectionRange(s0, s1);
  } catch (e) {
    /* Feldtyp ohne Auswahl */
  }
}
const rkey = (a, b) => [a, b].sort().join('');
const hsh = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function vn(x, y) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    s = t => t * t * (3 - 2 * t),
    u = s(x - xi),
    v = s(y - yi),
    a = hsh(xi, yi),
    b = hsh(xi + 1, yi),
    c = hsh(xi, yi + 1),
    d = hsh(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) =>
  vn(x, y) * 0.6 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.1;

/* innerHTML nur setzen, wenn er sich ändert (Knöpfe bleiben dieselben Elemente – Klicks gehen nicht verloren) */
const setHTML = (el, h) => {
  if (el && el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
};
