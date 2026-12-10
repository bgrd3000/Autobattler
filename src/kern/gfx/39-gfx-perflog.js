/* Test-Build: Haker-Protokoll. Jedes Bild der Schlacht, das länger als PLOG.min dauert, wird festgehalten – mit Zeitpunkt,
   Schlacht-Schritt und der Zeit, die die gemessenen Abschnitte (perfWrap in 39-gfx-perf.js) seit dem vorigen Bild
   gebraucht haben. Ein Tipp auf die Messzeile am Spielfeld oder auf die Marke oben links öffnet die Liste zum Kopieren.
   Erklären die Abschnitte nur einen kleinen Teil der Bildzeit, lag der Haker außerhalb des Skripts
   (Grafikkarte, Browser, Speicher aufräumen). */
const PLOG = { min: 80, max: 120, list: [], t0: 0, el: null, chip: null };
function perfLogFrame(d) {
  const reset = () => Object.values(PSEC).forEach(P => ((P.fr = 0), (P.fn = 0)));
  if (typeof S === 'undefined' || !S || S.phase !== 'battle' || document.hidden || d > 8000) return reset();
  if (d >= PLOG.min && PLOG.list.length < PLOG.max) {
    const secs = Object.entries(PSEC)
        .filter(([, P]) => P.fr >= 1)
        .map(([k, P]) => [k, Math.round(P.fr), P.fn]),
      known = secs.filter(([k]) => !PSEC[k].sub).reduce((a, x) => a + x[1], 0);
    PLOG.list.push({
      r: S.round,
      map: S.map ? S.map.n : '',
      t: PLOG.t0 ? (performance.now() - PLOG.t0) / 1000 : 0,
      fi: S.fi || 0,
      nf: S.frames ? S.frames.length : 0,
      d: Math.round(d),
      secs,
      rest: Math.max(0, Math.round(d - known)),
      reg: S.frames && S.frames[S.fi] ? S.frames[S.fi].us.length : 0,
      spd: S.spd
    });
    perfLogChip();
  }
  reset();
}
/* kleine Marke oben links: bleibt auch erreichbar, wenn das Schlachtergebnis das Feld verdeckt oder gebaut wird */
function perfLogChip() {
  if (!document.body) return;
  if (!PLOG.chip) {
    PLOG.chip = document.createElement('div');
    PLOG.chip.id = 'perfChip';
    PLOG.chip.addEventListener('click', e => {
      e.stopPropagation();
      perfLogOpen();
    });
    document.body.appendChild(PLOG.chip);
  }
  PLOG.chip.textContent = PLOG.list.length ? `Haker ${PLOG.list.length}` : 'Protokoll';
}
/* Anhang der Messzeile */
function perfLogTxt() {
  return PLOG.list.length ? ` · Haker ${PLOG.list.length} (tippen)` : ' · (tippen: Protokoll)';
}
function perfLogText() {
  const r = typeof GFX !== 'undefined' && GFX.app ? GFX.app.renderer : null,
    head = [
      `Die Kampagne ${typeof VERSION !== 'undefined' ? VERSION : ''} – Haker-Protokoll (Bilder ab ${PLOG.min} ms)`,
      `Gerät: ${navigator.userAgent}`,
      `Fenster ${innerWidth}×${innerHeight}, Bildpunkte ×${devicePixelRatio}, Bühne ${r ? Math.round(r.width) + '×' + Math.round(r.height) + ' ×' + r.resolution : '–'}, Stufe ${PERF.lv}`,
      `Mittel ${PERF.ema.toFixed(0)} ms · ` +
        Object.entries(PSEC)
          .filter(([, P]) => P.n)
          .map(([k, P]) => `${k} ${(P.sum / P.n).toFixed(1)}/${P.max.toFixed(0)}`)
          .join(' · '),
      ''
    ],
    rows = PLOG.list.map(
      h =>
        `R${h.r} ${h.map} · ${h.t.toFixed(1)} s · Schritt ${h.fi}/${h.nf} · ${h.d} ms · ` +
        (h.secs.length ? h.secs.map(([k, ms, n]) => `${k} ${ms}${n > 1 ? '×' + n : ''}`).join(', ') : 'nichts gemessen') +
        ` · außerhalb ${h.rest} · ${h.reg} Regimenter`
    );
  const gp = typeof GPROBE !== 'undefined' && GPROBE.text ? [GPROBE.text, ''] : [];
  return head.concat(gp, rows.length ? rows : ['Kein Bild über ' + PLOG.min + ' ms.']).join('\n');
}
function perfLogOpen() {
  if (PLOG.el) return perfLogClose();
  const el = (PLOG.el = document.createElement('div'));
  el.id = 'perfLog';
  el.innerHTML = `<textarea readonly></textarea><div><button type="button" data-k="copy">Kopieren</button><button type="button" data-k="clear">Leeren</button><button type="button" data-k="probe">Gegenprobe</button><button type="button" data-k="close">Schließen</button></div>`;
  const ta = el.querySelector('textarea');
  ta.value = perfLogText();
  el.addEventListener('click', e => {
    e.stopPropagation();
    const k = e.target && e.target.dataset ? e.target.dataset.k : '';
    if (k === 'close') perfLogClose();
    else if (k === 'probe') {
      /* 39-gfx-gegenprobe.js: läuft sofort in der laufenden oder mit der nächsten Schlacht */
      gpArm();
      e.target.textContent = GPROBE.on ? 'Gegenprobe läuft …' : 'Gegenprobe mit der nächsten Schlacht';
    }
    else if (k === 'clear') {
      PLOG.list.length = 0;
      ta.value = perfLogText();
      perfLogChip();
    } else if (k === 'copy') {
      ta.select();
      const done = () => (e.target.textContent = 'Kopiert');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, () => document.execCommand && document.execCommand('copy') && done());
      else if (document.execCommand && document.execCommand('copy')) done();
    }
  });
  document.body.appendChild(el);
}
function perfLogClose() {
  if (PLOG.el) PLOG.el.remove();
  PLOG.el = null;
}
if (MESSEN)
  hookOn('gfxReady', () => {
    /* Teil-Abschnitte: stecken im „Schritt“ bzw. im Neuzeichnen und erklären dessen Spitzen */
    if (typeof gfFrames === 'function') gfFrames = perfWrap('Figurenbilder', gfFrames, true);
    if (typeof bsPanels === 'function') bsPanels = perfWrap('Seitenlisten', bsPanels, true);
    if (typeof paint === 'function') paint = perfWrap('Gelände malen', paint, true);
    /* Runde 2: Teile des Schritts – auf Florens' PC kostete der Schritt 67 ms, in der Cloud-Messung 3–5 ms */
    if (typeof boardRender === 'function') boardRender = perfWrap('Feld', boardRender, true);
    if (typeof drawLayer === 'function') drawLayer = perfWrap('Feldzeichen', drawLayer, true);
    if (typeof gfxModels === 'function') gfxModels = perfWrap('Figuren setzen', gfxModels, true);
    if (typeof fx === 'function') fx = perfWrap('Effekte', fx, true);
    if (typeof renderStatus === 'function') renderStatus = perfWrap('Statuszeile', renderStatus, true);
    hookOn('battle', () => (PLOG.t0 = performance.now()));
    perfLogChip();
    /* Tipp auf die Messzeile (sie entsteht erst beim ersten Anzeigen) */
    document.addEventListener(
      'click',
      e => {
        if (e.target && e.target.id === 'perfN') {
          e.stopPropagation();
          perfLogOpen();
        }
      },
      true
    );
  });
