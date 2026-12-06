/* Autobattler · Grafiken: Plaketten, Steine, Symbole */
const RIM = ['', '#b07a3a', '#d3d9e1', '#f2c64c'];
const EIC = { f: '#4a1205', i: '#0c2a52', b: '#1d3340', r: '#2a1a0c', d: '#e6d8ff' };
MK.forEach(k => (EIC[k] = '#1c0e0a'));
/* Eigene Symbole für Einheiten, die sich bisher ein Symbol teilten (Kombis erben sie als Grundsymbol) */
const SYMX = {
  bKX: 'u-cauldron',
  bSC: 'u-skull',
  bFT: 'u-torch',
  ePE: 'u-javelin',
  eHO: 'u-shspear',
  eKN: 'u-skull',
  eSN: 'u-moon',
  eOR: 'u-eye',
  eGM: 'u-vial',
  eSI: 'u-harp',
  zJS: 'u-bolts',
  zKB: 'u-ballista',
  zKR: 'u-xcrown',
  zFL: 'u-firelance',
  zSN: 'u-medic',
  hPL: 'u-arrows',
  hAK: 'u-musket',
  hMU: 'u-blunder'
};
Object.entries(SYMX).forEach(([t, s]) => U[t] && !U[t].par && (U[t].sym = s));
/* Plaketten-Form je Volk: Zwerge Achteck, Hochelfen Tropfen, Dunkelelfen Raute, Orks Wappenschild, Barbaren gezackt.
   Wesen (mit Element) bleiben rund. */
const polyP = (n, r, a0) =>
  'M' +
  [...Array(n)]
    .map((_, i) => {
      const a = ((a0 + (360 / n) * i) * Math.PI) / 180;
      return (24 + r * Math.cos(a)).toFixed(2) + ' ' + (24 + r * Math.sin(a)).toFixed(2);
    })
    .join('L') +
  'Z';
const jagP = () =>
  'M' +
  [...Array(28)]
    .map((_, i) => {
      const a = (i * Math.PI) / 14 - Math.PI / 2,
        r = i % 2 ? 19.4 : 22.4;
      return (24 + r * Math.cos(a)).toFixed(2) + ' ' + (24 + r * Math.sin(a)).toFixed(2);
    })
    .join('L') +
  'Z';
/* Plakettenform je Volk: aus den Paketen (Teil plakette; 40-icons.js trägt sie ein, sobald die Pakete geladen sind) */
const FSH = {};
/* Plakettenform der neuen Völker (19-volk-*.js) */
for (const f in VOLK) if (VOLK[f].fsh) FSH[f] = VOLK[f].fsh;
/* Wappen eines Volkes: Plakettenform des Volkes mit seinem Lager-Zeichen (Startbildschirm u. a.) */
const facEmblem = f =>
  `<svg class="emb" viewBox="0 0 48 48" aria-hidden="true"><path d="${FSH[f]}" fill="#3a1b20" stroke="#f2c64c" stroke-width="2"/><use href="#camp-${f}" x="12" y="11" width="24" height="24" style="color:#f2c64c;--kb:#eadcc3"/></svg>`;
/* Volk einer Plakette: Einheiten tragen es selbst, das Lager gehört der jeweiligen Seite */
const tokFac = (T, side) =>
  T.king ? (typeof S !== 'undefined' && S ? (side ? S.opp && S.opp.fac : S.fac) : '') : T.fac;
/* Ausschnitte aus Sammelbildern sind innere <svg>: Größe zusätzlich als style, sonst greifen Regeln wie „.gem svg { width: 40px }“
   auch auf den Ausschnitt und zeigen die Nachbarbilder mit. */
/* Bild eines Elementarwesens oder Charakters aus css/ui/cre.png (40-crespr.js), nur in Menüs; sonst '' */
const crePic = (k, x, y, w) => {
  if (typeof CSPR === 'undefined' || CSPR.m[k] == null) return '';
  const i = CSPR.m[k],
    p = CSPR.px;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w}" style="width:${w}px;height:${w}px;overflow:hidden;filter:none" viewBox="${(i % CSPR.cols) * p} ${((i / CSPR.cols) | 0) * p} ${p} ${p}"><image href="css/ui/cre.png" width="${CSPR.cols * p}" height="${CSPR.rows * p}" style="image-rendering:pixelated"/></svg>`;
};
/* noPic: auf dem Schlachtfeld (41-board.js) bleibt das gezeichnete Zeichen statt des Bildes */
function tokSVG(t, side, st, el0, noPic) {
  const T = U[t],
    el = T.el || '',
    rim = T.king ? '#f2c64c' : T.rare ? RIMR : RIM[T.tier],
    ic = el ? EIC[el] : armF(side).ic /* Armee-Farbe, 40-armeefarbe.js */,
    bd = badgeOf(t);
  const fac = tokFac(T, side),
    shp = !el && FSH[fac],
    inner = (sc, extra) =>
      shp
        ? `<path d="${shp}" transform="translate(24 24) scale(${sc}) translate(-24 -24)" fill="none" stroke="${rim}" ${extra}/>`
        : `<circle cx="24" cy="24" r="${(19.6 * sc).toFixed(1)}" fill="none" stroke="${rim}" ${extra}/>`;
  let h = '<svg viewBox="0 0 48 48">';
  if (el)
    h += `<circle cx="24" cy="24" r="22.6" fill="none" stroke="${armF(side).ring}" stroke-width="3"/>`;
  /* Wesen mit Bild (Menüs): neutraler dunkler Grund, damit das Bild nicht in der Elementfarbe untergeht */
  const pic = !noPic && T.cre && typeof CSPR !== 'undefined' && CSPR.m[t] != null;
  const fill = `fill="${pic ? '#2a2622' : `url(#${el ? 'e' + el : side ? 'gS1' : 'gS0'})`}" stroke="${rim}" stroke-width="${T.tier === 3 || T.king ? 3.2 : 2.3}" stroke-linejoin="round"`;
  h += shp ? `<path d="${shp}" ${fill}/>` : `<circle cx="24" cy="24" r="19.6" ${fill}/>`;
  if (T.tier === 3) h += inner(0.83, 'stroke-width=".9" stroke-dasharray="1.6 1.8"');
  if (T.tier === 2) h += inner(0.85, 'stroke-width=".7" opacity=".7"');
  /* seltene Einheit: Funkelstern oben rechts */
  if (T.rare)
    h += `<path d="M39 3.4l1.5 4.1 4.1 1.5-4.1 1.5-1.5 4.1-1.5-4.1-4.1-1.5 4.1-1.5z" fill="${RIMR}" stroke="#2a1216" stroke-width=".9" stroke-linejoin="round"/>`;
  const mi = T.icon ? 'u-' + T.icon : baseOf(t);
  /* Kombi-Wappen: schräg geteilt (Schrägbalken in Stufenfarbe), oben links die erste, unten rechts die zweite Herkunft;
     Stufe 3 trägt zusätzlich eine Krone */
  h += bd
    ? `<path d="M11.5 39.5L39.5 11.5" stroke="#2a1216" stroke-width="5.6" stroke-linecap="round" opacity=".55"/><path d="M11.5 39.5L39.5 11.5" stroke="${rim}" stroke-width="3.4" stroke-linecap="round"/><use href="#${mi}" x="7.2" y="7.2" width="17.5" height="17.5" style="color:${ic}"/><use href="#${bd}" x="24.4" y="24.4" width="16" height="16" style="color:${ic}"/>` +
      (T.tier === 3
        ? `<path d="M16.5 8.2l1.4-6.6 3.6 3.2 2.5-4.2 2.5 4.2 3.6-3.2 1.4 6.6z" fill="#f2c64c" stroke="#2a1216" stroke-width="1" stroke-linejoin="round"/>`
        : '')
    : (!noPic && T.cre && crePic(t, 8, 8, 32)) ||
      `<use href="#${T.king && fac && FSH[fac] ? 'camp-' + fac : baseOf(t)}" x="12" y="11" width="24" height="24" style="color:${ic};--kb:${el ? EL[el[0]].c : side ? '#7d1d25' : '#eadcc3'}"/>`;
  if (el)
    [...new Set(el)].slice(0, 2).forEach((c, i) => {
      const cx = i ? 37.5 : 10.5;
      h += `<circle cx="${cx}" cy="10.5" r="7.6" fill="#2a1216" stroke="${EL[c].c}" stroke-width="1.6"/><use href="#ic-${c}" x="${cx - 5}" y="5.5" width="10" height="10" style="color:${EL[c].c}"/>`;
    });
  if (st > 1)
    h += `<text x="${bd ? 15 : 24}" y="${bd ? 42 : 43.5}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#f2c64c" stroke="#2a1216" stroke-width="1.6" paint-order="stroke">${'★'.repeat(st)}</text>`;
  if (el0 && !T.el && EL[el0] && el0.length === 1 && bd)
    h += `<circle cx="39" cy="9" r="7.4" fill="#2a1216" stroke="${EL[el0].c}" stroke-width="1.8"/><use href="#ic-${el0}" x="34.8" y="4.8" width="8.4" height="8.4" style="color:${EL[el0].c}"/>`;
  else if (el0 && !T.el && EL[el0] && el0.length === 1)
    h += `<circle cx="9" cy="39" r="8" fill="#2a1216" stroke="${EL[el0].c}" stroke-width="1.8"/><use href="#ic-${el0}" x="4.5" y="34.5" width="9" height="9" style="color:${EL[el0].c}"/>`;
  return h + '</svg>';
}
/* Autobattler · Einheiten-Icons: jede Einheit ein eigenes Wappenbild (Symbol #ux-<Kürzel>, 24×24, currentColor).
   Rollenmotive (Schwert, Axt, Speer, Bogen, Schild, Helm, Pferd …) gibt es je Volk in eigener Ausführung –
   gleiche Rolle = gleiches Motiv, aber nie dasselbe Bild. Zusammenstellung je Einheit in UICO (kleine Bildsprache):
     'name'          ein Motiv
     'x:a,b'         gekreuzt (b fehlt → a zweimal)
     't:a'           drei im Fächer
     'r:a'           drei nebeneinander
     'b:a|b'         a groß dahinter (blass), b davor
     'm:a|b'         Reittier a, Waffe b davor
     'k:spec'        gekrönt
     'spec+z'        kleines Zeichen z oben rechts
   Neue Einheit: Eintrag in UICO; neues Motiv: Eintrag in UP (String oder {ba,de,zw,or,he}). */
const UF = 'fill="currentColor"',
  /* Ausstanzung: Details in Hintergrundfarbe (--kb kommt vom <use>) */
  UK = 'style="fill:var(--kb,transparent)"',
  UKS = w =>
    `fill="none" style="stroke:var(--kb,transparent)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`,
  US = w =>
    `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const hilt = (gw, pom = 1) =>
  `<rect x="${12 - gw / 2}" y="15" width="${gw}" height="1.8" rx=".6" ${UF}/><rect x="11.1" y="16.6" width="1.8" height="3.8" ${UF}/>` +
  (pom ? `<circle cx="12" cy="21.3" r="1.4" ${UF}/>` : '');
const horse = extra =>
  `<path ${UF} d="M18.5 22.5C19 17.6 18.4 13.4 16.2 10.4L14.2 5.8 14.6 2.8 12.3 4.7C9.6 4.6 7.2 5.9 5.4 8.6L3.6 12.6C3.2 13.8 4.3 14.8 5.5 14.3L8.7 12.8C9.9 15 10.4 18.4 10 22.5Z"/>` +
  (extra || '');
const helmBase = `<path ${UF} d="M6 15.5C6 9.4 8.6 5.6 12 5.6S18 9.4 18 15.5V18.5H6Z"/>`;
/* örtliche Hilfen der Motive Bogen und Armbrust */
const uBowArrow = `<path ${US(1.4)} d="M3 12H18.6"/><path ${UF} d="M21.6 12L17.6 9.8V14.2Z"/><path ${US(1)} d="M3.4 12L1.8 10.2M3.4 12L1.8 13.8"/>`,
  uXbowBase = `<rect x="11" y="6.4" width="2" height="15.6" rx=".6" ${UF}/><path ${US(2)} d="M3.6 9.6Q12 3.4 20.4 9.6"/><path ${US(0.7)} d="M3.6 9.6L12 14 20.4 9.6"/>`,
      uXbowBolt = `<path ${US(1.2)} d="M12 2.6V12"/><path ${UF} d="M12 .6L13.4 3.4H10.6Z"/>`;
