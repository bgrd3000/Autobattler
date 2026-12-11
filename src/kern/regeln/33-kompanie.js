/* Autobattler · Die Kompanie: Fortschritt über die Feldzüge hinweg (Rogue-like).
   Florens, 11.12., 19:46: „ich hätte gerne, dass man am anfang definitiv nach einigen schlachten verliert. dann erfahrung
   sammelt, und nochmal spielt. rogue like.“ – Karten 19:50: „Beides: Boni und Freischaltungen“, frisches Heer verliert
   etwa in Schlacht 5–7 (Kurve: AIX in 33-ai-endlos.js). Doc: claude/kompanie.md.

   Dein Heer ist eine Söldnerkompanie, die zwischen den Feldzügen weiterlebt (nur Einzelspiel, ohne Tutorial, nur mit
   Speicher im Browser – im Testlauf und auf dem Server ruht alles, der Prüfstand bleibt unberührt).
   - Kriegserfahrung (KE) sammelt sich im Feldzug (kompGib): je Schlacht, je Sieg; am Ende dazu Trophäen und jede
     Schlacht über den bisherigen Rekord hinaus. Beim Ende des Feldzugs wandert sie in die Kompanie (kompBank).
   - Talente (Register KTAL, Zweige KZWEIG): mit KE ausgebaut, je drei Ränge (KOMPQ.kosten). Wirkung im Inhalt
     (inhalt/feldzug/33-kompanie-talente.js); zum Feldzugbeginn laufen die Funktionen in KSTART.
   - Meilensteine (Register KMEIL): schalten Völker und Helden frei (inhalt/feldzug/33-kompanie-meilensteine.js).
     Was kein Meilenstein sperrt, ist immer offen.
   Oberfläche: kern/ui/44-kompanie.js. Hier kein HTML. */
/* aus = 1: Kompanie ruht (Testlauf, tests/lauf.js; t_kompanie.js schaltet sie wieder an) */
const KOMPQ = { aus: 0, key: 'kampagne.kompanie', schlacht: 2, sieg: 3, troph: 1, rekord: 2, kosten: [10, 25, 50] };
const KTAL = {},
  KZWEIG = {},
  KMEIL = {},
  KSTART = [];
/* Anmelden: Zweig { n, ic, d }; Talent { z, n, w: [Rang 1, 2, 3], d: wert → Text }; Meilenstein { n, d, ok: K → bool, frei } */
const regZweig = (k, Z) => (KZWEIG[k] = Z),
  regTalent = (k, T) => (KTAL[k] = T),
  regMeilenstein = (k, M) => (KMEIL[k] = M);

const kompLeer = () => ({ v: 1, xp: 0, ges: 0, runs: 0, best: 0, siege: 0, gold: 0, tal: {}, ms: {} });
function kompLoad() {
  try {
    const K = typeof localStorage === 'undefined' ? null : JSON.parse(localStorage.getItem(KOMPQ.key) || 'null');
    return K && K.v === 1 ? { ...kompLeer(), ...K } : kompLeer();
  } catch (e) {
    return kompLeer();
  }
}
function kompStore(K) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(KOMPQ.key, JSON.stringify(K));
  } catch (e) {
    /* privates Fenster: ohne Kompanie weiter */
  }
}
/* gilt die Kompanie in diesem Feldzug? */
const kompOn = () =>
  !!(
    typeof S !== 'undefined' &&
    S &&
    !KOMPQ.aus &&
    !S.mp &&
    typeof SERVER === 'undefined' &&
    typeof localStorage !== 'undefined' &&
    !kompTut()
  );
/* Tutorial an? (TUT steht in einem späteren Modul; im gebauten Paket ist es beim ersten Zeichnen noch nicht da) */
function kompTut() {
  try {
    return !!TUT.on;
  } catch (e) {
    return false;
  }
}
/* Rang eines Talents (0 = nicht ausgebaut) und sein Wert */
const kompRang = k => (kompOn() && KTAL[k] ? Math.min(KTAL[k].w.length, kompLoad().tal[k] || 0) : 0),
  kompWert = k => (kompRang(k) ? KTAL[k].w[kompRang(k) - 1] : 0),
  /* Stufe der Kompanie aus aller je verdienten Kriegserfahrung: 0 → 1, 10 → 2, 40 → 3, 90 → 4, 160 → 5 … */
  kompStufe = K => 1 + Math.floor(Math.sqrt(((K || kompLoad()).ges || 0) / 10)),
  kompKosten = k => KOMPQ.kosten[kompLoad().tal[k] || 0];

/* Talent ausbauen; gibt einen Text zurück (Erfolg oder Grund) */
function kompKauf(k) {
  const T = KTAL[k],
    K = kompLoad(),
    r = K.tal[k] || 0;
  if (!T) return '';
  if (r >= T.w.length) return `${T.n} ist voll ausgebaut.`;
  const c = KOMPQ.kosten[r];
  if (K.xp < c) return `${T.n}: Es fehlen ${c - K.xp} Kriegserfahrung.`;
  K.xp -= c;
  K.tal[k] = r + 1;
  kompStore(K);
  return `${T.n} ausgebaut: Rang ${r + 1}.`;
}
/* Kriegserfahrung im laufenden Feldzug gutschreiben (g = Grund für die Abrechnung) */
function kompGib(n, g) {
  if (!kompOn() || !(n > 0)) return 0;
  (S.kompE = S.kompE || []).push({ n, g });
  return n;
}
const kompSumme = () => ((S && S.kompE) || []).reduce((a, e) => a + e.n, 0);

/* Freischaltungen: offen, wenn kein Meilenstein die Sache sperrt oder der Meilenstein erreicht ist */
const kompSperre = (art, v) => {
  if (!kompOn()) return null;
  const K = kompLoad();
  for (const k in KMEIL) {
    const F = KMEIL[k].frei || {};
    if ([].concat(F[art] || []).includes(v) && !K.ms[k]) return KMEIL[k];
  }
  return null;
};
/* Volk gesperrt? → Text des Meilensteins, sonst ''. Sind alle Völker der Spieloptionen gesperrt, bleibt alles offen. */
function facZu(f) {
  const M = kompSperre('volk', f);
  if (!M) return '';
  const offen = ((S.cfg && S.cfg.facs) || FK).filter(x => FAC[x] && !kompSperre('volk', x));
  return offen.length ? M.d : '';
}
/* Reihenfolge der Volkswahl: freie Völker zuerst, gesperrte alle zusammen unten (Florens, 11.12., 23:08) */
function facReihe() {
  return FK.filter(f => !facZu(f)).concat(FK.filter(f => facZu(f)));
}
/* Held frei? (33-heroes.js heroFree) */
function heroOffen(c) {
  return !kompSperre('held', c);
}

/* Abrechnung am Ende des Feldzugs (einmal; auch wenn der Feldzug anders endet als mit der letzten Niederlage) */
function kompBank() {
  if (!kompOn() || S.kompBank || S.phase !== 'over' || !S.fac) return;
  S.kompBank = 1;
  const K = kompLoad(),
    tr = Object.values(S.troph || {}),
    t = (S.tab && S.tab['']) || { w: 0 },
    n = S.round || 0;
  const ts = tr.reduce((a, x) => a + (x.s || 0), 0);
  if (ts) kompGib(ts * KOMPQ.troph, `Trophäen (${tr.length})`);
  if (n > K.best) kompGib((n - K.best) * KOMPQ.rekord, `Neuer Rekord: ${n} Schlachten (bisher ${K.best})`);
  const e = kompSumme();
  S.kompVor = kompStufe(K);
  K.xp += e;
  K.ges += e;
  K.runs++;
  K.best = Math.max(K.best, n);
  K.siege += t.w || 0;
  K.gold += tr.filter(x => x.s === 3).length;
  S.kompNeu = Object.keys(KMEIL).filter(k => !K.ms[k] && KMEIL[k].ok(K));
  S.kompNeu.forEach(k => (K.ms[k] = 1));
  kompStore(K);
}
/* Werkzeuge (tools/bild.py, Tests): alle Meilensteine erreicht – jedes Volk und jeder Held frei */
function kompAllesFrei() {
  const K = kompLoad();
  Object.keys(KMEIL).forEach(k => (K.ms[k] = 1));
  kompStore(K);
}
/* Kompanie auflösen: alles zurück auf Anfang */
function kompReset() {
  kompStore(kompLeer());
}

{
  /* Schlacht: Kriegserfahrung für die Schlacht und den Sieg (je Ergebnis einmal) */
  hookOn('battle', r => {
    if (!kompOn() || !r || S.kompR === S.round) return;
    S.kompR = S.round;
    kompGib(KOMPQ.schlacht, 'Schlachten');
    if (r.out === 'win') kompGib(KOMPQ.sieg, 'Siege');
  });
  /* Feldzugbeginn: Volk gesperrt? Sonst Talente anwenden */
  setFac = huelle('setFac', setFac, function (weiter, f, ...rest) {
    if (S && S.step === 'fac' && !S.mp && facZu(f)) {
      S.msg = `${FAC[f].n}: noch nicht freigeschaltet – ${facZu(f)}`;
      return;
    }
    const vor = S && S.fac;
    weiter.call(this, f, ...rest);
    if (!vor && S.fac && kompOn()) KSTART.forEach(fn => fn());
  });
  next = huelle('next', next, function (weiter, ...a) {
    weiter.apply(this, a);
    if (S && S.phase === 'over') kompBank();
  });
  hookOn('render', () => S && S.phase === 'over' && kompBank());
}
