/* Autobattler · Beute im Bild (33-beute-arten.js; Florens, 9.12.: „vielfältigere Belohnungen“):
   · Trophäen im Lager („besondere Verzierung für's Lager“): im Bildstreifen „Heerlager“ (42-lager-waechst.js) stehen
     sie in der hinteren Reihe rechts.
   · Kundschafterbericht: eigene Tafel unter der Statuszeile (die Statuszeile ist beim Rüsten gekürzt).
   Lädt nach 42-panels.js und 42-lager-waechst.js.
   Neue Trophäe: Eintrag in ZIER (33-beute-arten.js) und ein Pinsel hier in ZIERMAL. Doc: claude/beute-vielfalt.md */
const ZIERMAL = {
  /* Drachenschädel auf einem Pfahl */
  schaedel(g, x, gy) {
    bpx(g, x + 2, gy - 9, 1, 9, '#3a2a1c');
    bpx(g, x, gy - 13, 6, 4, '#e3dac0');
    bpx(g, x + 5, gy - 11, 2, 2, '#e3dac0');
    bpx(g, x + 1, gy - 12, 1, 1, '#1a1614');
    bpx(g, x - 1, gy - 15, 1, 3, '#cfc5a8');
    bpx(g, x + 4, gy - 15, 1, 3, '#cfc5a8');
  },
  /* erbeutete Fahne, zerfetzt */
  fahne(g, x, gy, t) {
    bpx(g, x, gy - 16, 1, 16, '#2a2018');
    for (let j = 0; j < 6; j++) bpx(g, x + 1 + j, gy - 15 + Math.round(Math.sin(t * 3 - j * 0.9) * (j / 5)), 1, j === 5 ? 3 : 5, j % 3 === 1 ? '#1d1d24' : '#8e1f1f');
  },
  /* goldene Statue auf einem Sockel */
  statue(g, x, gy, t) {
    bpx(g, x, gy - 3, 6, 3, '#6d6a62');
    bpx(g, x + 2, gy - 9, 2, 6, '#d8a93a');
    bpx(g, x + 1, gy - 8, 4, 2, '#d8a93a');
    bpx(g, x + 2, gy - 11, 2, 2, '#f0c860');
    bpx(g, x + 4, gy - 12, 1, 4, '#f0c860');
    if (Math.sin(t * 2) > 0.7) bpx(g, x + 3, gy - 10, 1, 1, '#fff6d0');
  },
  /* Kriegstrommel */
  trommel(g, x, gy) {
    bpx(g, x, gy - 6, 7, 6, '#7a4a26');
    bpx(g, x, gy - 7, 7, 1, '#e8dcc0');
    for (let i = 0; i < 3; i++) bpx(g, x + 1 + i * 2, gy - 5, 1, 4, '#c9a23a');
    bpx(g, x + 6, gy - 10, 1, 4, '#3a2a1c');
  },
  /* Runenstein mit leuchtender Rune */
  stein(g, x, gy, t) {
    bpx(g, x, gy - 10, 5, 10, '#7d8087');
    bpx(g, x + 1, gy - 11, 3, 1, '#7d8087');
    bpx(g, x + 2, gy - 8, 1, 5, '#8fe0ff');
    bpx(g, x + 1, gy - 7, 3, 1, '#8fe0ff');
    if (typeof bglow === 'function') bglow(g, x + 2, gy - 6, 5, 0.25 + 0.15 * Math.sin(t * 3));
  },
  /* Kriegshorn auf einem Gestell */
  horn(g, x, gy) {
    bpx(g, x + 1, gy - 5, 1, 5, '#3a2a1c');
    bpx(g, x + 5, gy - 5, 1, 5, '#3a2a1c');
    for (let i = 0; i < 7; i++) bpx(g, x + i, gy - 7 - Math.round(i * 0.4), 1, 2 + (i > 4 ? 1 : 0), i > 4 ? '#c9a23a' : '#e3dac0');
  }
};
if (typeof TS_CAMP2 !== 'undefined') {
  const d0 = TS_CAMP2.draw;
  TS_CAMP2.draw = function (g, W, H, t) {
    d0.call(this, g, W, H, t);
    const Z = (S && !S.mp && S.zier) || [];
    Z.slice(0, 6).forEach((k, i) => ZIERMAL[k] && ZIERMAL[k](g, Math.round(W * (0.7 + i * 0.045)), H - 10, t));
  };
}

/* eigene Tafel unter der Statuszeile (die Statuszeile ist beim Rüsten auf wenige Zeilen gekürzt) */
{
  renderStatus = huelle('renderStatus', renderStatus, function (weiter, ...a) {
    const r = weiter(...a);
    if (typeof document === 'undefined' || !document.getElementById) return r;
    const st = document.getElementById('status');
    let el = document.getElementById('kundB');
    if (!el && st && st.parentElement && document.createElement) {
      el = document.createElement('div');
      el.id = 'kundB';
      el.className = 'kund';
      st.insertAdjacentElement ? st.insertAdjacentElement('afterend', el) : st.parentElement.appendChild(el);
    }
    if (el) {
      const on = !!(S && S.kundTxt && S.phase === 'build' && !S.mp);
      el.hidden = !on;
      if (on && el.innerHTML !== S.kundTxt) el.innerHTML = S.kundTxt;
    }
    return r;
  });
}
