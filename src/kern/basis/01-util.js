/* Autobattler · Hilfsfunktionen und Erweiterungspunkte */
/* Test-Build: die Module werden als einzelne Dateien geladen (claude.ai). Das Release (tools/build.py)
   bündelt alles in eine index.html – dort ist das Skript eingebettet und TESTB falsch.
   Nur im Test-Build gibt es Abkürzungen wie „Rest automatisch wählen“ und „Automatisch aufstellen“. */
const TESTB = typeof document !== 'undefined' && !!(document.currentScript && document.currentScript.src);
/* Messzeile und Haker-Protokoll mit Gegenprobe (39-gfx-perf*.js): im Test-Build immer, sonst mit „?messen“ an der Adresse
   (z. B. https://die-kampagne-test-production.up.railway.app/?messen) – Test-Builds werden inzwischen meist gebündelt
   ausgeliefert, dann ist TESTB falsch (Leistung, Runde 3) */
/* Testschalter (Draft-Formen, Karten 4×) gibt es nur hier (Florens, 12.12.: „Draft Varianten und große Karte raus aus
   live“): im Test-Build, auf der Test-Adresse (Hostname mit „test“), lokal (localhost, file://) oder mit „?test“ an der
   Adresse. Live sind die Schalter unsichtbar und aus, auch wenn localStorage noch „an“ gemerkt hat. */
const TESTORT =
  TESTB ||
  (typeof location !== 'undefined' &&
    (/test|localhost|127\.0\.0\.1/.test(location.hostname || '') || location.protocol === 'file:' || /[?&]test\b/.test(location.search || '')));
const MESSEN = TESTB || (typeof location !== 'undefined' && /[?&]messen\b/.test(location.search || ''));
const $ = id => document.getElementById(id),
  rnd = n => Math.floor(Math.random() * n);
/* Zufall nur fürs Aussehen (Versatz der Figuren, Fahnentakt, Effekte, Zurufe): eigener Strom, nicht Math.random. Sonst
   verschiebt das Zeichnen den Spielzufall – der Verlauf eines Feldzugs hinge davon ab, was vorher zu sehen war
   (Neustart im selben Fenster; Werkzeuge und Tests mit fester Saat, die mehrere Feldzüge in einem Lauf spielen). */
const zufallBild = (() => {
    let s = 0x2f6b1d3;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })(),
  rndBild = n => Math.floor(zufallBild() * n);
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
/* Hüllen (Umbau Stufe 6, claude/umbau-stufe-6.md): Ein Modul, das eine Funktion des Spiels erweitert, meldet eine Schicht an,
   statt die Funktion von Hand zu ersetzen:
     next = huelle('next', next, function (weiter, …Argumente) { … weiter(…) … }[, rang]);
   weiter ruft, was darunter liegt (die nächste Schicht, zuletzt die ursprüngliche Funktion) – eine Schicht kann davor oder
   danach arbeiten, das Ergebnis ändern oder weiter gar nicht rufen. Reihenfolge: kleiner Rang liegt innen, bei gleichem
   Rang die Folge der Anmeldung (wer später lädt, liegt außen – wie bisher). HUELLEN zeigt, wer was umhüllt
   (name → { kern, L: [{ fn, rang, nr }] }); die Funktion selbst bleibt immer dieselbe, auch für früh gemerkte Verweise. */
const HUELLEN = {};
function huelle(name, cur, fn, rang) {
  let H = HUELLEN[name];
  if (!H || H.lauf !== cur) {
    /* erste Schicht – oder die Funktion wurde inzwischen neu gesetzt: was jetzt gilt, ist der Kern */
    H = HUELLEN[name] = { kern: cur, L: [], kette: cur };
    const h = H;
    H.lauf = function (...a) {
      return h.kette.apply(this, a);
    };
  }
  H.L.push({ fn, rang: rang || 0, nr: H.L.length });
  H.kette = [...H.L]
    .sort((x, y) => x.rang - y.rang || x.nr - y.nr)
    .reduce(
      (innen, l) =>
        function (...a) {
          return l.fn.call(this, innen, ...a);
        },
      H.kern
    );
  return H.lauf;
}
