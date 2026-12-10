/* Autobattler · Figurenbilder vorab malen (Leistung, Runde 3 – claude/leistung.md)
   Die Bilder einer Figur (gfFrames, 48-gfx-figures.js: sieben Bilder mit Kontur und Schatten) werden beim ersten Auftritt
   gemalt. Die gegnerischen Regimenter treten erst in der Schlacht auf – alle im ersten Bild zugleich. Das ergab beim
   Start der Schlacht ein Standbild (am Handy deutlich, Haker-Protokoll 3.12.: „1,8 s Standbild zu Schlachtbeginn“).
   Jetzt malt das Spiel beim Aufstellen in freien Augenblicken (requestIdleCallback) vorab: zuerst das eigene Heer, dann
   das gegnerische – je Augenblick höchstens eine Figur. Gezeichnet wird dadurch nichts anders; die Bilder liegen nur
   früher im Speicher. Neue Art von Figur ohne gfFrames: hier nichts zu tun. */
const VORRAT = { warte: [], laeuft: false, sig: '' };
/* Regimenter (keine Einzelmodelle, Könige, Monster): nur sie werden aus gfFrames gezeichnet (41-board.js, `fo`) */
const vorratRegiment = u => u && U[u.t] && !isK(u) && !isSingle(u.t);
function vorratListe() {
  const L = [];
  /* Völker mit Pixel-Sprites (48-gfx-pixel.js): nichts malen, nur den Atlas schon beim Aufstellen laden */
  const add = (u, side) => vorratRegiment(u) && !(typeof pxFrames === 'function' && PXS.on && pxEintrag(u.t) && (pxFrames(u.t, side), 1)) && L.push([u.t, side]);
  (typeof fielded === 'function' ? fielded() : []).forEach(u => add(u, 0));
  if (S.opp && S.opp.army) S.opp.army.forEach(u => add(u, 1));
  return L;
}
function vorratSchritt(dl) {
  VORRAT.laeuft = false;
  if (!(typeof gfxUnitsOn === 'function' && gfxUnitsOn())) return (VORRAT.warte = []);
  /* nur malen, wenn der Augenblick reicht oder lange genug gewartet wurde */
  while (VORRAT.warte.length) {
    const [t, side] = VORRAT.warte.shift();
    try {
      gfFrames(t, side);
    } catch (e) {
      /* malt die Figur hier nicht, versucht es die Schlacht selbst noch einmal (mit Ersatz) */
    }
    if (!dl || dl.didTimeout || dl.timeRemaining() < 8) break;
  }
  vorratPlanen();
}
function vorratPlanen() {
  if (VORRAT.laeuft || !VORRAT.warte.length) return;
  VORRAT.laeuft = true;
  if (typeof requestIdleCallback === 'function') requestIdleCallback(vorratSchritt, { timeout: 500 });
  else setTimeout(vorratSchritt, 60);
}
/* nach jedem render() beim Aufstellen: fehlende Figuren vormerken (doppelte Schlüssel kosten in gfFrames nichts) */
function vorratPruefen() {
  if (typeof S === 'undefined' || !S || S.phase !== 'build' || S.step !== 'deploy') return;
  if (!(typeof gfxUnitsOn === 'function' && gfxUnitsOn())) return;
  const L = vorratListe(),
    sig = L.map(x => x.join(':')).join(',');
  if (sig === VORRAT.sig) return;
  VORRAT.sig = sig;
  const seen = new Set();
  VORRAT.warte = L.filter(x => {
    const k = x.join(':');
    return !seen.has(k) && seen.add(k);
  });
  vorratPlanen();
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') hookOn('render', vorratPruefen);
