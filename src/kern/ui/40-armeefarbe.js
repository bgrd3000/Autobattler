/* Autobattler · Armee-Farbe (Florens 5.12., Ideenliste Prio 8 – MC: Fahnen und Plaketten, Lager, Markierungen färben;
   8 feste Farben in den Spieloptionen; der Feind bleibt rot und weicht aus, wenn du Rot wählst).
   Gespeichert mit den Spieloptionen (cfg.col); gilt auch im Mehrspieler (aus den gespeicherten Spieloptionen).
   armF(side) → Farben einer Seite: fl Tuch (Fahne, Lagerwimpel), ic Zeichen darauf, g Verlauf der Plakette (3 Stufen),
   ring Rand der Element-Plaketten, mk Markierung (Ringe), fx Salven-Linien, hex = mk als Zahl (PixiJS).
   Pergament = die bisherigen Farben (Standard). Neue Farbe: Eintrag in ARMF. */
const ARMF = [
  { k: 'perg', n: 'Pergament', fl: '#efe2c6', ic: '#3a1b20', g: ['#fffaf0', '#eadcc3', '#c8b08a'], ring: '#f3e6cf', mk: '#f2c64c', fx: '#fff3c4' },
  { k: 'blau', n: 'Königsblau', fl: '#2f5fa8', ic: '#f4ecd8', g: ['#7aa2dc', '#2f5fa8', '#1a3566'], ring: '#7aa2dc', mk: '#7fb2ff', fx: '#d4e4ff' },
  { k: 'gruen', n: 'Waldgrün', fl: '#2f7a3e', ic: '#f4ecd8', g: ['#74c482', '#2f7a3e', '#174422'], ring: '#74c482', mk: '#7fdc8c', fx: '#dcf5d0' },
  { k: 'gold', n: 'Gold', fl: '#d9a63c', ic: '#2a1a08', g: ['#ffe6a0', '#d9a63c', '#8a6418'], ring: '#ffe6a0', mk: '#ffd257', fx: '#fff0b8' },
  { k: 'schwarz', n: 'Schwarz', fl: '#2a2a2e', ic: '#e8e2d4', g: ['#6e6e78', '#36363c', '#16161a'], ring: '#9a9aa4', mk: '#d8d8e2', fx: '#eeeef4' },
  { k: 'violett', n: 'Violett', fl: '#6a3a9a', ic: '#f4ecd8', g: ['#ab84da', '#6a3a9a', '#3a1d58'], ring: '#ab84da', mk: '#c79bff', fx: '#ecdcff' },
  { k: 'petrol', n: 'Petrol', fl: '#1f8a8a', ic: '#f4ecd8', g: ['#64d2cd', '#1f8a8a', '#0f4a4a'], ring: '#64d2cd', mk: '#6fe6df', fx: '#d4fbf8' },
  { k: 'rot', n: 'Blutrot', fl: '#b0303a', ic: '#f8ecd8', g: ['#d85a62', '#b0303a', '#5e1218'], ring: '#d85a62', mk: '#ff8a8a', fx: '#ffd8d0', feind: 1 }
];
/* Feind: Rot wie bisher; trägst du selbst Rot, Dunkelblau */
const ARMFE = [
  { k: 'feind', n: 'Feind', fl: '#8a2530', ic: '#f8ecd8', g: ['#b8383f', '#7d1d25', '#4c0f15'], ring: '#c0353f', mk: '#ff9a8a', fx: '#ffd2c4' },
  { k: 'feindb', n: 'Feind (blau)', fl: '#24406e', ic: '#f4ecd8', g: ['#5a7fb8', '#24406e', '#122440'], ring: '#5a7fb8', mk: '#8ab4ff', fx: '#d0dcff' }
];
let armMem = null; /* gespeicherte Wahl (für den Mehrspieler, der eigene Spieloptionen hat) */
const armK = () => {
    if (S && S.cfg && S.cfg.col) return S.cfg.col;
    if (armMem == null) armMem = (typeof cfgLoad === 'function' && cfgLoad().col) || 'perg';
    return armMem;
  },
  armOwn = () => ARMF.find(f => f.k === armK()) || ARMF[0],
  armF = side => (side ? ARMFE[armOwn().feind ? 1 : 0] : armOwn()),
  armHex = c => parseInt(c.slice(1), 16);
/* Verläufe der Plaketten (gS0, gS1) in den Bildvorrat legen bzw. an die gewählte Farbe anpassen */
let armGrad = '';
function armSync() {
  if (typeof document === 'undefined' || !document.getElementById) return;
  const key = armF(0).k + armF(1).k;
  if (key === armGrad && document.getElementById('gS0')) return;
  const host = document.getElementById('gP');
  if (!host || !host.parentNode) return;
  for (const s of [0, 1]) {
    const F = armF(s),
      old = document.getElementById('gS' + s);
    if (old) old.remove();
    host.parentNode.insertAdjacentHTML(
      'beforeend',
      `<radialGradient id="gS${s}" cx="40%" cy="32%" r="75%">${F.g.map((c, i) => `<stop offset="${[0, 0.65, 1][i]}" stop-color="${c}"/>`).join('')}</radialGradient>`
    );
  }
  armGrad = key;
}
/* Spieloptionen: Zeile mit 8 Farbfeldern */
const armRow = c =>
  `<div class="cfgr"><span class="lbl">Farbe</span><span class="armc">${ARMF.map(
    f => `<button class="armf${(c.col || 'perg') === f.k ? ' on' : ''}" data-a="suCol" data-v="${f.k}" title="${f.n}" aria-label="${f.n}" style="--af:${f.fl};--ai:${f.ic}"><i></i></button>`
  ).join('')}<small>${(ARMF.find(f => f.k === (c.col || 'perg')) || ARMF[0]).n}</small></span></div>`;
