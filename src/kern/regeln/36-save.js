/* Autobattler · Spielstand des Einzelspiels: liegt im Browser (localStorage), nicht auf dem Server.
   Gespeichert wird nach jeder Aktion (höchstens alle 2 s) und beim Verlassen der Seite; ein Gerät hat genau
   einen laufenden Feldzug. Schlachten werden nie mittendrin gespeichert: Sobald gekämpft wurde, merkt sich der
   Spielstand nur noch das Ergebnis – wer während der Schlacht schließt, landet beim nächsten Mal danach
   (kein erneutes Auswürfeln). Mehrspieler-Partien speichert der Server, sie bleiben hier außen vor. */
const SAVE_K = 'kampagne.save',
  SAVE = { last: 0, timer: 0, fought: false };
/* nicht gespeichert: Kampfbilder und Kampf-Rohdaten (groß, nach der Schlacht nicht mehr nötig) */
const SAVE_SKIP = ['frames', 'res', 'bmods', 'bmap', 'showRep', 'rareNew', 'stratM', 'routeHide', 'mapFull', 'selS', 'selU', 'selC', 'selB', 'selE'];
const saveOk = () => saveHere() && S && !S.mp && S.fac && S.phase !== 'over';
function saveRun() {
  clearTimeout(SAVE.timer);
  SAVE.last = Date.now();
  if (!saveOk()) return;
  const o = {};
  for (const k in S) if (!SAVE_SKIP.includes(k)) o[k] = S[k];
  /* gemeinsame Verweise als Nummern: S.opp ist eines der KI-Heere, S.enemy dessen Armee */
  o.opp = S.ai.indexOf(S.opp);
  o.enemy = !!S.enemy;
  /* nach dem Kampf: nur der Ausgang, beim Laden geht es direkt mit „Weiter“ weiter */
  if (SAVE.fought || S.phase === 'battle' || S.phase === 'result') {
    o.phase = 'result';
    o.res = S.res ? { out: S.res.out } : null;
  }
  try {
    localStorage.setItem(SAVE_K, JSON.stringify({ v: VERSION, at: Date.now(), S: o }));
  } catch (e) {
    /* privater Modus oder Speicher voll: Spiel läuft weiter, nur ohne Spielstand */
  }
}
/* höchstens alle 2 s schreiben; spätere Änderungen holt ein Nachzügler-Aufruf nach */
function saveSoon() {
  if (!saveOk()) return;
  const wait = 2000 - (Date.now() - SAVE.last);
  if (wait <= 0) return saveRun();
  clearTimeout(SAVE.timer);
  SAVE.timer = setTimeout(saveRun, wait);
}
/* älteste Version, deren Spielstand noch geladen wird */
const SAVE_MIN = '0.22.0',
  saveNeu = v => {
    const a = String(v || '0').split('.').map(Number),
      b = SAVE_MIN.split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    return true;
  };
function saveInfo() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_K));
    /* Stände vor SAVE_MIN passen nicht mehr (Karten haben neue Plätze, Tross und Vorschau sind entfernt) */
    return d && d.S && d.S.fac && saveNeu(d.v) ? d : null;
  } catch (e) {
    return null;
  }
}
function dropSave() {
  clearTimeout(SAVE.timer);
  SAVE.fought = false;
  try {
    localStorage.removeItem(SAVE_K);
  } catch (e) {
    /* nichts zu löschen */
  }
}
/* Spielstand laden; false, wenn keiner da ist oder er nicht mehr passt (dann wird er verworfen) */
function loadRun() {
  const d = saveInfo();
  if (!d) return false;
  const keep = S;
  try {
    const o = d.S;
    S = o;
    S.opp = S.ai[o.opp] || aiFor(S.round);
    S.enemy = o.enemy && S.opp.army ? S.opp.army : null;
    /* neutrales Heer als Gegner dieser Runde (33-neutral.js): es steht nicht in S.ai */
    if (S.neuOpp && S.neuR === S.round) (S.opp = S.neuOpp), (S.enemy = o.enemy ? S.opp.army : null);
    /* gemeinsame Verweise wiederherstellen – JSON macht daraus Kopien (Fehler 7.12.: Draft hing nach dem Laden,
       „ai.army is not iterable“ beim Kampf): der offene Pack ist S.dr.packs[0], das KI-Heer besteht aus ihren Einheiten */
    if (S.dr && S.dr.packs && S.dr.packs.length) S.booster = S.dr.packs[0];
    /* die alten Rezept-Gegenstände gibt es seit 10.12. nicht mehr (claude/aufraeumen-code-stile.md): aus Lager und Ausrüstung nehmen */
    S.stash = (S.stash || []).filter(x => x.type !== 'rel' || RELI[x.r]);
    for (const u of [...(S.units || []), ...(S.chr || []), ...(S.ai || []).flatMap(ai => ai.units || [])])
      for (const o of [u, u.ch].filter(Boolean)) for (const k in o.eq || {}) if (o.eq[k] && !RELI[o.eq[k].r]) delete o.eq[k];
    for (const ai of S.ai || []) {
      if (!Array.isArray(ai.army)) continue;
      const by = {};
      for (const u of [...(ai.units || []), ai.king].filter(Boolean)) by[u.uid] = u;
      ai.army = ai.army.map(u => by[u.uid] || u);
    }
    if (S.enemy || o.enemy) S.enemy = S.opp && S.opp.army ? S.opp.army : null;
    S.selS = [];
    S.selU = [];
    S.selC = null;
    S.showRep = false;
    S.frames = [];
    SAVE.fought = false;
    if (S.phase === 'result') {
      /* die Schlacht ist geschlagen: Belohnungen verteilen, weiter zur Kartenwahl (wie „Weiter“) */
      S.res = S.res || { out: 'loss' };
      next();
    }
    $('rules').innerHTML = rulesHTML();
    render();
    return true;
  } catch (e) {
    console.error('Spielstand nicht ladbar:', e);
    S = keep;
    dropSave();
    return false;
  }
}
/* nur im Browser: Tests und Server haben weder localStorage noch Zeitgeber */
const saveHere = () => typeof SERVER === 'undefined' && typeof localStorage !== 'undefined' && typeof setTimeout !== 'undefined';
hookOn('render', () => {
  if (!saveHere()) return;
  if (S && (S.phase === 'route' || S.phase === 'over')) SAVE.fought = false;
  if (S && S.phase === 'over') dropSave();
  else saveSoon();
});
/* Kampf gerechnet: sofort sichern (nach dem Ende von fight(), dann steht die Phase auf „battle“) */
hookOn('battle', () => {
  if (!saveHere() || S.mp) return;
  SAVE.fought = true;
  setTimeout(saveRun, 0);
});
/* nur im Browser – nicht in der Mehrspieler-Engine auf dem Server (SERVER) */
if (typeof SERVER === 'undefined' && typeof window !== 'undefined' && typeof document !== 'undefined') {
  /* Handy: Tab wechselt in den Hintergrund oder wird geschlossen – jetzt sichern */
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && saveRun());
  window.addEventListener('pagehide', saveRun);
}
