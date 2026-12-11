// Bilder zu Ereignissen (kern/ui/42-ev-bild.js, inhalt/ereignisse/bilder/, Florens 11.12.) und Fenster ohne Flackern
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const ids = Object.keys(EVBILD);
  chk(ids.length >= 30, 'Bilder angemeldet: ' + ids.length);
  chk(SAGA.wrack.kap.every(c => EVBILD[c.id]), 'jedes Kapitel der Hauptstory hat ein Bild');
  chk(ids.every(id => EVT[id]), 'jedes Bild gehört zu einer Ereigniskarte');
  chk(ids.every(id => EVBILD[id].n && typeof EVBILD[id].draw === 'function'), 'jedes Bild hat Titel und Zeichnung');
  /* Zeichnen auf einer Attrappe: kein Fehler, nichts außerhalb der Leinwand in großen Mengen */
  const Z = { n: 0, aus: 0 };
  const g = {
    fillStyle: '', globalAlpha: 1, getTransform: () => ({ a: 1 }),
    fillRect(x, y, w, h) { Z.n++; if (x > 220 || y > 110 || x + w < -20 || y + h < -20) Z.aus++; },
    clearRect() {}, save() {}, restore() {}, setTransform() {},
    createRadialGradient: () => ({ addColorStop() {} })
  };
  let fehler = '';
  for (const id of ids)
    for (const t of [0, 1.3, 7.9])
      try { EVBILD[id].draw(g, EVBILDQ.w, EVBILDQ.h, t); } catch (e) { fehler += `${id}@${t}: ${e.message} `; }
  chk(!fehler, 'alle Bilder zeichnen ohne Fehler ' + fehler);
  chk(Z.n > 500 && Z.aus < Z.n * 0.02, `Zeichnung liegt auf der Leinwand (${Z.n} Flächen, ${Z.aus} außerhalb)`);
  /* Fenster: Leinwand unter der Kopfzeile, nur bei Karten mit Bild */
  newRun();
  S.phase = 'build';
  S.evt = { id: ids[0], why: 'Hauptstory' };
  const h = evtModal();
  chk(/<p class="rkick">[^]*?<\/p><canvas class="evbild"/.test(h), 'Bild steht gleich unter der Kopfzeile');
  S.evt = null;
  S.evRes = { id: ids[0], o: 0, fx: [] };
  chk(/<canvas class="evbild"/.test(evtResModal()), 'auch das Ergebnisfenster zeigt das Bild');
  S.evRes = null;
  const ohne = Object.keys(EVT).find(k => !EVBILD[k] && !sagaVon(k));
  S.evt = { id: ohne };
  chk(!/evbild/.test(evtModal()), 'Karte ohne Bild bleibt ohne Leinwand (' + ohne + ')');
  S.evt = null;
}
