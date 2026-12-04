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
const FSH = {
  zw: polyP(8, 21.6, 22.5),
  he: 'M24 1.4C34.4 8.2 42.8 16.4 42.8 27.4 42.8 38.4 34.4 46.4 24 46.4 13.6 46.4 5.2 38.4 5.2 27.4 5.2 16.4 13.6 8.2 24 1.4Z',
  de: 'M24 1.2L46.4 24 24 46.8 1.6 24Z',
  or: 'M24 2.6L42.4 6.8V22C42.4 33.4 34 41.2 24 45.6 14 41.2 5.6 33.4 5.6 22V6.8Z',
  ba: jagP()
};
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
    ic = el ? EIC[el] : side ? '#f8ecd8' : '#3a1b20',
    bd = badgeOf(t);
  const fac = tokFac(T, side),
    shp = !el && FSH[fac],
    inner = (sc, extra) =>
      shp
        ? `<path d="${shp}" transform="translate(24 24) scale(${sc}) translate(-24 -24)" fill="none" stroke="${rim}" ${extra}/>`
        : `<circle cx="24" cy="24" r="${(19.6 * sc).toFixed(1)}" fill="none" stroke="${rim}" ${extra}/>`;
  let h = '<svg viewBox="0 0 48 48">';
  if (el)
    h += `<circle cx="24" cy="24" r="22.6" fill="none" stroke="${side ? '#c0353f' : '#f3e6cf'}" stroke-width="3"/>`;
  /* Wesen mit Bild (Menüs): neutraler dunkler Grund, damit das Bild nicht in der Elementfarbe untergeht */
  const pic = !noPic && T.cre && typeof CSPR !== 'undefined' && CSPR.m[t] != null;
  const fill = `fill="${pic ? '#2a2622' : `url(#${el ? 'e' + el : side ? 'gE' : 'gP'})`}" stroke="${rim}" stroke-width="${T.tier === 3 || T.king ? 3.2 : 2.3}" stroke-linejoin="round"`;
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
const UP = {
  /* ---------- Rollenmotive je Volk ---------- */
  sword: {
    ba: `<path ${UF} d="M10.2 15V5.4L14 2.4V15Z"/>` + hilt(7.6),
    de: `<path ${UF} d="M12 1.8C14.2 4.8 14.4 9.6 13.2 15H10.8C9.6 9.6 9.8 4.8 12 1.8Z"/>` + hilt(6),
    zw: `<path ${UF} d="M10.5 15C10.1 9.8 11.4 5.4 15.2 2 14.2 6.2 13.6 10.4 13.5 15Z"/><ellipse cx="12" cy="15.8" rx="3.2" ry="1.2" ${UF}/><rect x="11.1" y="16.6" width="1.8" height="4" ${UF}/><path ${US(0.9)} d="M12 20.6c-1.2 1.2-1.6 2.4-.8 3"/>`,
    or: `<path ${UF} d="M11 15V4L12 1.4 13 4V15Z"/><path ${UF} d="M6.8 14.2H17.2L16.4 16.4H7.6Z"/><rect x="11.1" y="16.4" width="1.8" height="4" ${UF}/><path ${UF} d="M12 19.8L13.6 21.4 12 23 10.4 21.4Z"/>`,
    he: `<path ${UF} d="M11.5 15V2.6L12 .8 12.5 2.6V15Z"/><path ${US(1)} d="M9 14.4C9 17.6 15 17.6 15 14.4"/><rect x="11.2" y="15" width="1.6" height="5" ${UF}/><circle cx="12" cy="21.2" r="1.3" ${UF}/>`
  },
  axe: {
    ba: `<rect x="11.2" y="3" width="1.6" height="19.5" rx=".8" ${UF}/><path ${UF} d="M12.6 4.2C16.2 3.6 19.8 5.4 20.3 9.6 19.9 12.8 17.6 14.4 15 15L14 11.8 12.6 10.6Z"/>`,
    de: `<rect x="11.2" y="2" width="1.6" height="20.5" rx=".8" ${UF}/><path ${UF} d="M12.6 5C16.6 3.6 19.8 5.6 19.8 9.2S16.6 14.6 12.6 13.2ZM11.4 5C7.4 3.6 4.2 5.6 4.2 9.2S7.4 14.6 11.4 13.2Z"/>`,
    zw: `<rect x="11.2" y="2.5" width="1.6" height="20" rx=".8" ${UF}/><path ${UF} d="M12.6 4H15.8C19.6 5.4 20.8 9.4 20.2 13 18.6 14.2 15.8 14.4 12.6 14Z"/><circle cx="10" cy="5" r="1.4" ${UF}/>`,
    or: `<rect x="11.2" y="5" width="1.6" height="18" rx=".8" ${UF}/><path ${UF} d="M12.6 2.6C16 3.4 18 6.6 17.6 12 17.2 15.4 15.2 17.6 12.6 18.6Z"/>`,
    he: `<rect x="11.2" y="3.4" width="1.6" height="19.4" rx=".8" ${UF}/><path ${UF} d="M12.6 6C15.6 6 17.6 7.8 17.6 10.4S15.6 14.6 12.6 14.6Z"/><path ${UF} d="M11.2 3.6L12 .6 12.8 3.6ZM11.2 8H8.4L11.2 10Z"/>`
  },
  spear: {
    ba: `<rect x="11.3" y="7" width="1.4" height="16" ${UF}/><path ${UF} d="M12 .8L14.6 7.6 12.9 6.9 13.7 9.2 12 8.3 10.3 9.2 11.1 6.9 9.4 7.6Z"/>`,
    de: `<rect x="11.3" y="8" width="1.4" height="13.6" ${UF}/><path ${UF} d="M12 .8C14 3.4 14.1 6 12.9 8.6H11.1C9.9 6 10 3.4 12 .8ZM11.2 21.4L12 23.8 12.8 21.4Z"/>`,
    zw: `<rect x="11.3" y="7" width="1.4" height="16" ${UF}/><path ${UF} d="M12 1L13.5 5.6 12.6 7.4H11.4L10.5 5.6Z"/><path ${UF} d="M12 7.6C14.6 8.2 15.2 10.8 14 12.4 13.6 10.8 12.8 10 12 9.8 11.2 10 10.4 10.8 10 12.4 8.8 10.8 9.4 8.2 12 7.6Z"/>`,
    or: `<rect x="11.3" y="6.4" width="1.4" height="16.6" ${UF}/><path ${UF} d="M12 1L13.8 6.6H10.2Z"/><rect x="8.6" y="7.4" width="6.8" height="1.4" rx=".5" ${UF}/>`,
    he: `<rect x="11.3" y="7.4" width="1.4" height="15.6" ${UF}/><path ${UF} d="M12 .6L13.4 4.8H15.8L13 8H11L8.2 4.8H10.6Z"/>`
  },
  pole: {
    ba: `<rect x="11.3" y="4" width="1.4" height="19" ${UF}/><path ${UF} d="M12.6 2C17 3.2 18 7.4 15.8 11L12.6 10Z"/>`,
    de: `<rect x="11.5" y="5" width="1" height="18.5" ${UF}/><path ${UF} d="M12 .4L13.2 5.4H10.8Z"/><rect x="10.8" y="12" width="2.4" height="1" ${UF}/><rect x="10.8" y="17" width="2.4" height="1" ${UF}/>`,
    zw: `<rect x="11.4" y="4.6" width="1.2" height="18.8" ${UF}/><path ${UF} d="M12.5 1C16.8 2.2 18 5.6 16.4 9.8L12.5 8.8Z"/><path ${UF} d="M11.5 6.4C9 6 8 7.6 8.6 9.6 9.6 8.4 10.4 8.2 11.5 8.4Z"/>`,
    or: `<rect x="11.4" y="7" width="1.2" height="16.5" ${UF}/><path ${UF} d="M11.2 1.4H12.8V8.4H11.2Z"/><path ${UF} d="M12.8 3.6C16.4 3.6 17 6.6 15.6 8.6 14.8 7 14 6.4 12.8 6.4Z"/>`,
    he: `<rect x="11.55" y="4" width=".9" height="19.6" ${UF}/><path ${UF} d="M12 .2L13.1 4.6H10.9Z"/><path ${US(0.8)} d="M10.4 6.4h3.2"/>`
  },
  bow: (() => {
    const arrow = `<path ${US(1.4)} d="M3 12H18.6"/><path ${UF} d="M21.6 12L17.6 9.8V14.2Z"/><path ${US(1)} d="M3.4 12L1.8 10.2M3.4 12L1.8 13.8"/>`;
    return {
      ba:
        `<path ${US(2.2)} d="M9 4.2C16.4 6.4 16.4 17.6 9 19.8"/><path ${US(1.4)} d="M9 4.2L7.4 2.8M9 19.8L7.4 21.2"/><path ${US(0.7)} d="M9 4.2V19.8"/>` +
        arrow,
      de:
        `<path ${US(2.4)} d="M7.6 2.4C18.6 5 18.6 19 7.6 21.6"/><path ${US(0.7)} d="M7.6 2.4V21.6"/>` + arrow,
      zw:
        `<path ${US(2.2)} d="M7.6 1.2C17.6 2.8 19 13.6 7.6 22.8"/><path ${US(0.7)} d="M7.6 1.2V22.8"/>` +
        arrow,
      or: `<path ${US(2.4)} d="M10 .8C15.8 6 15.8 18 10 23.2"/><path ${US(0.7)} d="M10 .8V23.2"/>` + arrow,
      he:
        `<path ${US(2)} d="M7.6 2.4C14.4 2.4 11.6 9.4 16.4 12 11.6 14.6 14.4 21.6 7.6 21.6"/><path ${US(0.7)} d="M7.6 2.4V21.6"/>` +
        arrow
    };
  })(),
  xbow: (() => {
    const base = `<rect x="11" y="6.4" width="2" height="15.6" rx=".6" ${UF}/><path ${US(2)} d="M3.6 9.6Q12 3.4 20.4 9.6"/><path ${US(0.7)} d="M3.6 9.6L12 14 20.4 9.6"/>`,
      bolt = `<path ${US(1.2)} d="M12 2.6V12"/><path ${UF} d="M12 .6L13.4 3.4H10.6Z"/>`;
    return {
      ba: base + bolt + `<path ${UF} d="M9 16L12 14.6 15 16 12 17.6Z"/>`,
      de: base + bolt + `<circle cx="12" cy="20.6" r="1.6" ${UF}/>`,
      zw:
        base +
        `<rect x="9.4" y="3" width="5.2" height="5.6" rx=".8" ${UF}/><path ${US(0.9)} d="M9.6 17.2h4.8M9.6 19.2h4.8"/>`,
      or: base + bolt + `<circle cx="12" cy="21" r="2.6" ${US(1.4)}/><path ${US(1.2)} d="M9 21h6"/>`,
      he: base + `<path ${US(1.2)} d="M12 5V12"/><path ${UF} d="M12 .2L13.8 3.2 12 6.2 10.2 3.2Z"/>`
    };
  })(),
  gun: {
    ba: `<rect x="5" y="9" width="12" height="11" rx="3.2" ${UF}/><path ${US(1)} d="M5.6 12.4h10.8M5.6 16.6h10.8"/><path ${US(1.2)} d="M11 9C11 6 13.6 5 15.6 3.6"/><path ${UF} d="M16.4 1.2L17.4 3.2 19.6 3 18 4.6 18.8 6.8 16.8 5.6 15 6.6 15.6 4.4Z"/>`,
    de: `<rect x="7" y="9" width="7" height="12.6" rx="3.2" ${UF}/><path ${US(1.6)} d="M10.5 9V6.6L15.4 4"/><path ${UF} d="M15 3.2L19.6.8 19.4 6.8 16 5.6Z"/><path ${UF} d="M19.8 2.2C22.4 2.8 23.4 5 22.2 6.8 21.8 5.2 21 4.4 19.8 4.4Z" opacity=".7"/>`,
    zw: `<rect x="11.3" y="11" width="1.4" height="12" ${UF}/><rect x="9.8" y="4.6" width="4.4" height="7.4" rx="1" ${UF}/><path ${US(0.8)} d="M9.8 7.2h4.4M9.8 9.6h4.4"/><path ${UF} d="M12 .2C14 1.8 14.6 3.4 13.4 4.6H10.6C9.4 3.4 10 1.8 12 .2Z"/>`,
    or: `<path ${UF} d="M8 19L15.6 5.4 18.4 7 10.8 20.6Z"/><path ${UF} d="M8.2 18.4L5.6 22.6 8.6 23.4 10.6 19.8Z"/><rect x="14.8" y="2.6" width="4" height="3" rx="1" transform="rotate(30 16.8 4.1)" ${UF}/>`,
    he: `<rect x="11.3" y="1" width="1.4" height="13.6" rx=".4" ${UF}/><path ${UF} d="M10.6 13.6H13.4L14.8 22.8H10.2Z"/><rect x="13.2" y="11" width="2.4" height="1.6" ${UF}/><circle cx="12" cy="1.4" r="1.2" ${UF}/>`
  },
  shield: {
    ba: `<circle cx="12" cy="12" r="9.6" ${UF}/><circle cx="12" cy="12" r="6.4" ${UKS(1)}/><circle cx="12" cy="12" r="2.4" ${UK}/>`,
    de: `<circle cx="12" cy="12" r="9.8" ${UF}/><path ${UKS(1.6)} d="M7.6 16.4L12 6.4 16.4 16.4"/>`,
    zw: `<rect x="5" y="2.4" width="14" height="19.2" rx="2" ${UF}/><path ${UKS(1)} d="M8 6.4h8M8 10h8M8 13.6h8M8 17.2h8"/>`,
    or: `<path ${UF} d="M4 3H20V11C20 16.4 16.2 19.8 12 22 7.8 19.8 4 16.4 4 11Z"/><path ${UKS(1.6)} d="M12 5.6V18.4M7 10H17"/>`,
    he: `<ellipse cx="12" cy="12" rx="7.6" ry="10.2" ${UF}/><path ${UK} d="M12 6.2L13.4 10.6 18 10.6 14.3 13.3 15.7 17.8 12 15 8.3 17.8 9.7 13.3 6 10.6 10.6 10.6Z"/>`
  },
  helm: {
    ba:
      helmBase +
      `<path ${UF} d="M6.6 11.4C3.4 10.6 2.2 6.8 2.8 3.4 4.4 6.6 6.2 8 8.8 8.6ZM17.4 11.4C20.6 10.6 21.8 6.8 21.2 3.4 19.6 6.6 17.8 8 15.2 8.6Z"/><rect x="11.2" y="11" width="1.6" height="6" ${UK}/>`,
    de: `<path ${UF} d="M6.4 21C5.8 14 7 6.6 12 6.6S18.2 14 17.6 21H14.6L13 15.4H11L9.4 21Z"/><path ${UF} d="M4.6 7.6C6.8 2.4 17.2 2.4 19.4 7.6 17 5.6 7 5.6 4.6 7.6Z"/><path ${UKS(1)} d="M8 12.6h3M13 12.6h3"/>`,
    zw: `<path ${UF} d="M5 17.4C5 11 8 6.6 12 4.2 16 6.6 19 11 19 17.4Z"/><path ${UF} d="M3.4 17.4H20.6L19.6 20H4.4Z"/><path ${UF} d="M12 4.4C10.6 2.6 11 1 12 .4 13 1 13.4 2.6 12 4.4Z"/><path ${UKS(0.9)} d="M7.6 11.4h8.8M6.6 14.4h10.8"/>`,
    or: `<path ${UF} d="M5.6 21V7.4C5.6 5 8.4 4 12 4S18.4 5 18.4 7.4V21Z"/><path ${UKS(1.3)} d="M6.4 11h11.2M12 11V19"/>`,
    he: `<path ${UF} d="M7.2 15.6C7.2 11 9.2 8.2 12 8.2S16.8 11 16.8 15.6Z"/><path ${UF} d="M2.4 15.4C6 18.4 18 18.4 21.6 15.4 21 18.8 3 18.8 2.4 15.4Z"/><path ${UF} d="M12 8.4C11.4 5 13.4 2 17.6 1.2 15.4 3 15 5.6 15.2 8.4 14 7.6 13 7.6 12 8.4Z"/>`
  },
  horse: {
    ba: horse(`<path ${UF} d="M16.2 10.4L19.6 9.4 17.4 12.2 20.6 13 17.8 14.6 20.4 16.6 18.4 17Z"/>`),
    de: horse(`<path ${UF} d="M12.4 4.8C13 1.4 17 .2 20 1.6 17.4 2.2 15.4 3.8 14.6 6.2Z"/>`),
    zw: horse(
      `<path ${UF} d="M6.6 14C6.2 16 6.8 17.6 8 18.4 7.6 16.8 8 15.4 9 14.2Z"/><circle cx="8" cy="19.2" r="1.4" ${UF}/>`
    ),
    or: horse(
      `<path ${UF} d="M8.6 6.2L4.2 3.4 7 7.6Z"/><path ${UKS(1)} d="M10.6 14.4L16.6 13.4M11 18.4L17.6 17.4"/>`
    ),
    he: horse(
      `<path ${UF} d="M13.4 5.2C12.8 2.6 13.8 .8 15.6.4 15 1.8 15.2 3.4 16 4.6 16.4 2.8 17.6 1.6 19.2 1.4 17.8 2.8 17.4 4.6 17.8 6.4Z"/><path ${UKS(0.8)} d="M6.8 10.6L10.4 9"/>`
    )
  },
  staff: {
    ba: `<rect x="11.3" y="6" width="1.4" height="17" ${UF}/><path ${US(1.3)} d="M12 6.6L8.4 2.4M12 6.6L15.6 2.4M10 4.4L8 5M14 4.4L16 5"/><path ${UF} d="M12 9.4L9.4 13.4 10.2 9.4ZM12 9.4L14.6 13.4 13.8 9.4Z"/>`,
    de: `<rect x="11.3" y="7.4" width="1.4" height="15.6" ${UF}/><path ${UF} d="M8.4 1.6C6.8 5.4 9 9 12 9S17.2 5.4 15.6 1.6C15.6 4.6 14 6.6 12 6.6S8.4 4.6 8.4 1.6Z"/>`,
    zw: `<rect x="11.3" y="8" width="1.4" height="15" ${UF}/><circle cx="12" cy="5" r="3.8" ${US(1.4)}/><circle cx="8.6" cy="7" r="1.1" ${UF}/><circle cx="15.4" cy="7" r="1.1" ${UF}/><path ${US(1.2)} d="M12 1.2V8.8"/>`,
    or: `<rect x="11.3" y="8.4" width="1.4" height="14.6" ${UF}/><path ${US(1.6)} d="M12 9V5.6C12 2.6 17 2.2 17 5.4 17 7.2 15.4 7.8 14.4 7"/>`,
    he: `<rect x="11.3" y="8" width="1.4" height="15" ${UF}/><path ${UF} d="M12 0L14.2 4.4 12 8.8 9.8 4.4Z"/><path ${US(0.8)} opacity=".5" d="M7.6 4.4h8.8M12 .8V8"/>`
  },
  fire: {
    ba: `<rect x="11.2" y="10" width="1.6" height="13" rx=".6" ${UF}/><path ${UF} d="M12 .6C15.6 3.6 16.8 7 14.6 10.6H9.4C7.2 7 8.4 3.6 12 .6Z"/><path ${UF} opacity=".5" d="M8.6 8.4C6.4 7 6.4 4.8 7.6 3.4 8 5 8.8 6 10 6.4Z"/>`,
    de: `<path ${UF} d="M6 21C6 15 9 12.4 12 12.4S18 15 18 21Z"/><path ${US(1.6)} d="M12 12.4V8"/><path ${UF} d="M12 .4C15 2.8 15.6 5.6 13.8 8H10.2C8.4 5.6 9 2.8 12 .4Z"/>`,
    zw: `<path ${UF} d="M8.4 22C5.6 22 4.4 19.6 5.6 17.4L10 9.6V5H14V9.6L18.4 17.4C19.6 19.6 18.4 22 15.6 22Z"/><rect x="9" y="2.6" width="6" height="2.4" rx=".8" ${UF}/><circle cx="10.4" cy="17.6" r="1.2" ${UK}/><circle cx="13.8" cy="15.2" r=".9" ${UK}/>`,
    or: `<circle cx="12" cy="15" r="7" ${UF}/><path ${US(1.4)} d="M7.2 9.6C7.2 4.6 16.8 4.6 16.8 9.6"/><path ${UF} d="M12 .6C14 2.2 14.4 4 13.2 5.6H10.8C9.6 4 10 2.2 12 .6Z"/>`,
    he: `<circle cx="11" cy="15" r="7" ${UF}/><rect x="13.8" y="6.4" width="3" height="3" rx=".6" transform="rotate(40 15.3 7.9)" ${UF}/><path ${US(1.1)} d="M16.6 6.4C17.4 4.6 18.8 4 20 4.4"/><path ${UF} d="M21 1.6L21.6 3.4 23.4 3.4 22 4.6 22.6 6.4 21 5.2 19.4 6.4 20 4.6 18.6 3.4 20.4 3.4Z"/>`
  },
  cannon: {
    ba: `<path ${UF} d="M2.6 14.6L16.8 6.4 19.2 10.8 5 19Z"/><circle cx="8.4" cy="17.4" r="4.4" ${US(1.8)}/><circle cx="8.4" cy="17.4" r="1.2" ${UF}/>`,
    de: `<path ${UF} d="M2.6 14.6L16.8 6.4 19.2 10.8 5 19Z"/><circle cx="8.4" cy="17.4" r="4.4" ${US(1.8)}/><circle cx="8.4" cy="17.4" r="1.2" ${UF}/>`,
    zw: `<path ${UF} d="M3 15.2L14.4 8.6 16.6 12.6 5.2 19.2Z"/><path ${UF} d="M14 7.4C16.6 4.6 20.4 4.4 22.4 6.4L20.4 8.2 22.6 10.4C21 12.6 18 13 16.4 12.4Z"/><circle cx="20" cy="6.6" r=".8" fill="none"/><circle cx="8.6" cy="17.6" r="4.2" ${US(1.8)}/><path ${US(1)} d="M8.6 13.4V21.8M4.4 17.6H12.8"/>`,
    or: `<path ${UF} d="M2 13.2L15.6 6.6 18.8 13 5.2 19.6Z"/><path ${UKS(1)} d="M6.4 11.2L9.4 17.2M10.8 9L13.8 15"/><path ${UF} d="M2 20H20V22.6H2Z"/>`,
    he: `<path ${UF} d="M2.6 15.4L19.6 6.6 20.8 9 3.8 17.8Z"/><circle cx="7" cy="18" r="3.8" ${US(1.6)}/><circle cx="15" cy="18" r="3.8" ${US(1.6)}/><path ${US(1.4)} d="M7 18H15"/>`
  },
  engine: {
    ba: `<path ${US(2.2)} d="M12 23V12M12 12L6 3.4M12 12L18 3.4"/><path ${US(1)} d="M6 3.4C8 8 16 8 18 3.4"/><circle cx="12" cy="7.2" r="2.6" ${UF}/>`,
    de: `<path ${UF} d="M5 23V11H8V8H10.4V11H13.6V8H16V11H19V23Z"/><path ${US(1.8)} d="M12 11L18.6 2.6"/><circle cx="19.6" cy="2.4" r="2" ${UF}/>`,
    zw: `<path ${US(1.8)} d="M5 22.6L12 9 19 22.6M7.8 17h8.4"/><path ${US(1.6)} d="M3 6.2L21 11.6"/><path ${US(0.8)} d="M3 6.2V12M21 11.6L21 14.6"/><circle cx="3" cy="13.2" r="1.8" ${UF}/>`,
    or: `<path ${US(1.8)} d="M3 22.6H21M6 22.6L12 10 18 22.6"/><path ${US(1.6)} d="M7.4 4.2L18.4 14.4"/><rect x="15.6" y="13.2" width="5" height="4.6" rx=".6" ${UF}/><circle cx="6.6" cy="3.4" r="2" ${UF}/>`,
    he: `<path ${UF} d="M4.6 22.6L6.4 13.2C6.6 10.4 9 8.6 12 8.6S17.4 10.4 17.6 13.2L19.4 22.6Z"/><ellipse cx="12" cy="8.8" rx="5.8" ry="2" ${UF}/><circle cx="13.4" cy="3" r="2.2" ${UF}/><path ${UKS(0.9)} d="M6 17.6h12"/>`
  },
  /* ---------- Sondermotive ---------- */
  bear: `<circle cx="5.6" cy="6" r="3" ${UF}/><circle cx="18.4" cy="6" r="3" ${UF}/><path ${UF} d="M12 4.4C17.6 4.4 20.4 9 19.6 14 18.8 19.4 15 22 12 22S5.2 19.4 4.4 14C3.6 9 6.4 4.4 12 4.4Z"/><ellipse cx="12" cy="16.6" rx="3.6" ry="2.8" ${UK}/>`,
  wolf: `<path ${UF} d="M4.4 1.4L9.4 7.2H14.6L19.6 1.4 19.4 10.4C19.4 15.6 15.8 19.4 12 23 8.2 19.4 4.6 15.6 4.6 10.4Z"/><path ${UK} d="M8.4 11.6L10.6 12.6 8.6 13.2ZM15.6 11.6L13.4 12.6 15.4 13.2Z"/>`,
  hound: `<path ${UF} d="M3 9C3 5.4 6 3 9.6 3.4L14.6 4.4C16.6 4.8 18 6.4 18.6 8.6L21.6 10.4C22.4 11.4 22 13 20.6 13.2L15.8 13.6 14.6 21.6H8.6L9.4 14.6C5.6 14 3 12 3 9Z"/><path ${UF} d="M6 3.8L3.6 9.8 2 7.4Z" opacity=".5"/><path ${UKS(1.6)} d="M9.4 16.6L14.8 16"/>`,
  boar: `<path ${UF} d="M12 3C17 3 20.4 6.6 20.4 11.4 20.4 16 17 20.8 12 20.8S3.6 16 3.6 11.4C3.6 6.6 7 3 12 3Z"/><path ${UF} d="M4.6 5.6L2.4 1.6 7.4 3.4ZM19.4 5.6L21.6 1.6 16.6 3.4Z"/><path ${UF} d="M6.8 15.6C5 17 4.2 19.6 5 22 6 20.2 7.4 19 9 18.4ZM17.2 15.6C19 17 19.8 19.6 19 22 18 20.2 16.6 19 15 18.4Z"/><ellipse cx="12" cy="16.4" rx="3.2" ry="2.4" ${UK}/>`,
  tiger: `<path ${UF} d="M12 3.4C17.8 3.4 21 7.6 21 12.6 21 18 16.8 21.6 12 21.6S3 18 3 12.6C3 7.6 6.2 3.4 12 3.4Z"/><path ${UF} d="M4 7.8L4.6 2 8.8 4.4ZM20 7.8L19.4 2 15.2 4.4Z"/><path ${UKS(1.2)} d="M12 4V8.6M8.4 5L9.6 9M15.6 5L14.4 9M3.6 12.6H7.2M20.4 12.6H16.8M4.4 16H7.6M19.6 16H16.4"/>`,
  falcon: `<path ${UF} d="M12 3.6C13.8 3.6 15 5 15 6.8L17 7.8 15 8.4 14.6 11 21.6 8.6C20.6 13.4 17 15.6 14.2 15.8L15.6 22H8.4L9.8 15.8C7 15.6 3.4 13.4 2.4 8.6L9.4 11 9 6.8C9 5 10.2 3.6 12 3.6Z"/>`,
  scorpion: `<ellipse cx="12" cy="15" rx="3.6" ry="5.4" ${UF}/><path ${US(1.8)} d="M12 10C12 5.8 14.4 2.8 17.6 3.6 19.6 4.2 19.6 6.6 18.2 7.6"/><path ${UF} d="M18.4 5.6L21.4 6.8 18.8 8.8Z"/><path ${US(1.4)} d="M8.6 13.4L4.6 11.4 3 13M15.4 13.4L19.4 11.4 21 13M8.6 16.4L4.4 17.4M15.4 16.4L19.6 17.4M8.8 19L5.4 21.6M15.2 19L18.6 21.6"/>`,
  wheel: `<circle cx="12" cy="12" r="8.6" ${US(2.2)}/><circle cx="12" cy="12" r="2.2" ${UF}/><path ${US(1.4)} d="M12 3.4V20.6M3.4 12H20.6M5.9 5.9L18.1 18.1M18.1 5.9L5.9 18.1"/>`,
  scythe: `<circle cx="12" cy="12" r="7" ${US(2)}/><circle cx="12" cy="12" r="2" ${UF}/><path ${US(1.2)} d="M12 5V19M5 12H19"/><path ${UF} d="M18.6 9.6C21.4 7.4 23 4.4 23.2 1.4 20.6 4.4 18.4 5.6 16.8 7.6ZM5.4 14.4C2.6 16.6 1 19.6.8 22.6 3.4 19.6 5.6 18.4 7.2 16.4Z"/>`,
  skull: `<path ${UF} d="M12 2.4C17 2.4 20 6 20 10.4 20 13.4 18.4 15 17 15.8V19H7V15.8C5.6 15 4 13.4 4 10.4 4 6 7 2.4 12 2.4Z"/><path ${UF} d="M8.4 19H10.6V22H8.4ZM13.4 19H15.6V22H13.4Z"/><circle cx="9" cy="10.8" r="2" fill="none"/><path ${UK} d="M7 9.2H10.8V12.6H7ZM13.2 9.2H17V12.6H13.2Z"/>`,
  eye: `<path ${UF} d="M1.4 12C5 5.6 19 5.6 22.6 12 19 18.4 5 18.4 1.4 12Z"/><circle cx="12" cy="12" r="4.4" ${UK}/><circle cx="12" cy="12" r="1.8" ${UF}/>`,
  moon: `<path ${UF} d="M15.6 2.4C10 2.6 5.6 6.8 5.6 12.2S10 21.6 15.6 21.8C11.6 19.8 9.6 16.2 9.6 12.2S11.6 4.4 15.6 2.4Z"/>`,
  star: `<path ${UF} d="M12 1L14.6 9.4 23 12 14.6 14.6 12 23 9.4 14.6 1 12 9.4 9.4Z"/>`,
  sun: `<circle cx="12" cy="12" r="5" ${UF}/><path ${US(1.8)} d="M12 1.6V4.6M12 19.4V22.4M1.6 12H4.6M19.4 12H22.4M4.6 4.6L6.8 6.8M17.2 17.2L19.4 19.4M19.4 4.6L17.2 6.8M6.8 17.2L4.6 19.4"/>`,
  flame: `<path ${UF} d="M12 1C17.4 5.6 19.4 10.4 18 15.4 17 19.4 14.4 22 12 22S7 19.4 6 15.4C5 11.4 7 8.6 9 7 9 9.4 10 11 11.6 11.6 10.8 7.4 11.4 4 12 1Z"/>`,
  bolt: `<path ${UF} d="M14 .8L4.4 13.6H11L9.4 23.2 19.6 9.6H12.8Z"/>`,
  cauldron: `<path ${UF} d="M3 10.6H21C21 16.6 17.4 20.4 12 20.4S3 16.6 3 10.6Z"/><path ${US(1.4)} d="M5 20.6L3.6 23M19 20.6L20.4 23"/><circle cx="9" cy="6.6" r="2" ${UF} opacity=".5"/><circle cx="14.4" cy="4.4" r="1.4" ${UF} opacity=".5"/><circle cx="12.4" cy="8.4" r="1.1" ${UF} opacity=".5"/>`,
  vial: `<path ${UF} d="M9.6 1.6H14.4V3.4H13.6V9C17.4 10.4 19.4 13.4 19.4 16.4 19.4 20.2 16.2 22.6 12 22.6S4.6 20.2 4.6 16.4C4.6 13.4 6.6 10.4 10.4 9V3.4H9.6Z"/><path ${UK} d="M7 15.4C9.6 14 14.4 17 17 15.4 17 18.8 14.8 20.6 12 20.6S7 18.8 7 15.4Z"/>`,
  harp: `<path ${US(2.2)} d="M6 22V5C6 2.6 9 1.6 11 3.4 13.4 5.6 15.8 6 19 5.4 17 11 15.6 16 15.4 22Z"/><path ${US(0.8)} d="M8.4 6V22M10.8 5.2V22M13.2 6.8V22M15.6 6.8V19"/>`,
  mitre: `<path ${UF} d="M5.4 20.6V10C5.4 6.4 8.4 3.2 12 1.2 15.6 3.2 18.6 6.4 18.6 10V20.6Z"/><path ${UKS(1.6)} d="M12 6V18M8 11H16"/><path ${UF} d="M7.4 20.6L6.4 23.6H8.6L9.4 20.6ZM16.6 20.6L17.6 23.6H15.4L14.6 20.6Z"/>`,
  hood: `<path ${UF} d="M12 1.6C17 1.6 20 6 20 11.4V22.4H4V11.4C4 6 7 1.6 12 1.6Z"/><path ${UK} d="M12 7.6C14.8 7.6 16.4 10 16.4 12.8 16.4 15.4 14.4 17.6 12 17.6S7.6 15.4 7.6 12.8C7.6 10 9.2 7.6 12 7.6Z"/><path ${UF} d="M9.6 12.4L11.2 13 9.8 13.6ZM14.4 12.4L12.8 13 14.2 13.6Z"/>`,
  fist: `<path ${UF} d="M6 10.4C6 8.4 7.4 7.6 8.6 7.8 8.8 6.2 10.4 5.6 11.6 6.4 12 4.8 13.8 4.4 15 5.4 15.8 4.4 18 4.8 18 7V14C18 18 15.6 20 13 20V23H8.4V20C6.8 19 6 17.4 6 15.6Z"/><path ${UKS(0.9)} d="M8.6 7.8V11.4M11.6 6.4V11M15 5.4V10.6M6.4 12.6C8.6 12 10.4 12.6 11 14.4"/>`,
  crown: `<path ${UF} d="M2.4 20V8.6L7.2 13 12 4.4 16.8 13 21.6 8.6V20Z"/><circle cx="12" cy="3.4" r="1.6" ${UF}/><circle cx="2.4" cy="7.4" r="1.4" ${UF}/><circle cx="21.6" cy="7.4" r="1.4" ${UF}/>`,
  laurel: `<path ${US(1.3)} d="M12 21.6C6.4 20.4 3.4 15.6 4.2 9.2M12 21.6C17.6 20.4 20.6 15.6 19.8 9.2"/><path ${UF} d="M4.2 9.2C2.6 7.6 3 5.6 4.4 4.6 5.4 6 5.4 7.8 4.2 9.2ZM4.6 13.4C2.6 12.6 2 10.8 2.6 9.2 4.2 10 5 11.6 4.6 13.4ZM6.4 17.2C4.4 17.2 3.2 15.8 3.2 14.2 5 14.4 6.2 15.6 6.4 17.2ZM9.2 20.2C7.2 20.6 5.8 19.6 5.4 18 7.2 17.8 8.6 18.8 9.2 20.2ZM19.8 9.2C21.4 7.6 21 5.6 19.6 4.6 18.6 6 18.6 7.8 19.8 9.2ZM19.4 13.4C21.4 12.6 22 10.8 21.4 9.2 19.8 10 19 11.6 19.4 13.4ZM17.6 17.2C19.6 17.2 20.8 15.8 20.8 14.2 19 14.4 17.8 15.6 17.6 17.2ZM14.8 20.2C16.8 20.6 18.2 19.6 18.6 18 16.8 17.8 15.4 18.8 14.8 20.2Z"/>`,
  wings: `<path ${UF} d="M11 12C9 6.4 5.4 3.4.8 3.4 2.6 5 3 6.6 2.6 8 4.4 8 5.6 8.8 5.6 10 3.6 10.2 2.6 11.4 2.8 13 6 12 8.8 12.8 11 15.6ZM13 12C15 6.4 18.6 3.4 23.2 3.4 21.4 5 21 6.6 21.4 8 19.6 8 18.4 8.8 18.4 10 20.4 10.2 21.4 11.4 21.2 13 18 12 15.2 12.8 13 15.6Z"/><ellipse cx="12" cy="14.4" rx="1.8" ry="5.4" ${UF}/>`,
  tower: `<path ${UF} d="M5 22.6V9H3.4V3.4H6.2V5.4H8.4V3.4H10.6V5.4H13.4V3.4H15.6V5.4H17.8V3.4H20.6V9H19V22.6Z"/><path ${UK} d="M10 22.6V17.4C10 15.6 14 15.6 14 17.4V22.6ZM11 10H13V13H11Z"/>`,
  menhir: `<path ${UF} d="M8 22.6C7 16 7 9 8.6 4.4 9.6 1.6 14.6 1.6 15.6 4.4 17.2 9 17 16 16 22.6Z"/><path ${UKS(1.1)} d="M12 6.4L10.4 9.6 12 12.8 13.6 9.6ZM12 14.6V19.4M10 17H14"/><path ${UF} d="M4 22.6H20V24H4Z"/>`,
  golem: `<path ${UF} d="M6 3.6H18L19.6 9.4 18.4 16.4 14.6 21.6H9.4L5.6 16.4 4.4 9.4Z"/><path ${UK} d="M7.6 9.4H10.6V11.6H7.6ZM13.4 9.4H16.4V11.6H13.4ZM9.4 15.4H14.6V16.8H9.4Z"/><path ${UKS(0.9)} d="M12 3.6L11 7M18 3.6L16 6.4"/>`,
  medic: `<circle cx="12" cy="12" r="10" ${UF} opacity=".5"/><path ${UF} d="M9.6 3.6H14.4V9.6H20.4V14.4H14.4V20.4H9.6V14.4H3.6V9.6H9.6Z"/>`,
  flail: `<rect x="3" y="15" width="1.8" height="8.4" rx=".6" transform="rotate(-30 3.9 19.2)" ${UF}/><path ${US(1)} d="M6.4 14.6L9 11.4 11 9.6 13.2 8.2"/><circle cx="16.4" cy="7" r="4" ${UF}/><path ${UF} d="M16.4 1L17.6 3.2H15.2ZM22.4 7L20.2 8.2V5.8ZM16.4 13L15.2 10.8H17.6ZM20.6 2.8L19.8 5.2 18.2 3.6Z"/>`,
  hammer: `<rect x="11.2" y="8" width="1.6" height="15" rx=".6" ${UF}/><rect x="4.6" y="2" width="14.8" height="7" rx="1.2" ${UF}/><path ${UKS(1)} d="M8 2.4V8.6M16 2.4V8.6"/>`,
  shovel: `<rect x="11.3" y="2.6" width="1.4" height="12" ${UF}/><path ${US(1.4)} d="M9 2.6H15"/><path ${UF} d="M7.6 14.4H16.4V18.4C16.4 21 14.4 23 12 23.4 9.6 23 7.6 21 7.6 18.4Z"/>`,
  banner: `<rect x="6" y="1.6" width="1.6" height="21.4" rx=".6" ${UF}/><path ${UF} d="M7.6 2.6H20L17 7 20 11.4H7.6Z"/><circle cx="6.8" cy="1.6" r="1.4" ${UF}/><path ${UF} d="M3.8 23H9.8V24H3.8Z"/>`,
  ghost: `<path ${UF} d="M12 2C16.6 2 19.4 5.6 19.4 10.4V22L16.8 19.8 14.4 22.4 12 19.8 9.6 22.4 7.2 19.8 4.6 22V10.4C4.6 5.6 7.4 2 12 2Z"/><path ${UK} d="M8.4 9.6C8.4 8 11 8 11 9.6V12.6H8.4ZM13 9.6C13 8 15.6 8 15.6 9.6V12.6H13ZM10.6 14.6H13.4L13 17.4H11Z"/>`,
  horn: `<path ${UF} d="M2 17.6C6.4 17.6 13.4 14 18.4 5.4L21.6 7.4C17.6 16.6 9.6 21.6 2.4 21.6Z"/><path ${UF} d="M17.8 4.4L22.6 7.4 21.8 8.8 17 5.8Z"/><path ${UKS(1)} d="M7.6 17.8L9 20.6M12 15.8L13.8 18.4M15.6 12.6L17.8 14.6"/>`,
  mask: `<path ${UF} d="M4 4.4C8 2.6 16 2.6 20 4.4 20.6 11.6 18.4 18.6 12 22 5.6 18.6 3.4 11.6 4 4.4Z"/><path ${UK} d="M6.6 9.4L10.6 10.4 10 12.4 7 11.6ZM17.4 9.4L13.4 10.4 14 12.4 17 11.6ZM9.6 16H14.4L12 18.6Z"/><path ${US(1.2)} d="M4.4 4.6L1.6 1.6M19.6 4.6L22.4 1.6M12 3.4V.4"/>`,
  lantern: `<path ${US(1.4)} d="M9 4.6C9 2 15 2 15 4.6"/><path ${UF} d="M7.4 4.6H16.6L15.6 7H8.4ZM8.4 18H15.6L16.6 20.4H7.4Z"/><path ${UK} d="M8.6 7H15.4V18H8.6Z"/><path ${UF} d="M12 8.6C14 10.6 14.2 13 12 16 9.8 13 10 10.6 12 8.6Z"/>`,
  book: `<path ${UF} d="M2 5.6C5.6 4.2 9 4.4 11.4 6.4V21.4C9 19.6 5.6 19.4 2 20.6ZM22 5.6C18.4 4.2 15 4.4 12.6 6.4V21.4C15 19.6 18.4 19.4 22 20.6Z"/><path ${UKS(0.8)} d="M4.4 9.4C6.4 8.8 8 9 9.4 9.8M4.4 12.6C6.4 12 8 12.2 9.4 13M14.6 9.8C16 9 17.6 8.8 19.6 9.4M14.6 13C16 12.2 17.6 12 19.6 12.6"/>`,
  rockets: `<path ${UF} d="M5 6.6L6.6 2.6 8.2 6.6V17H5ZM10.4 4.6L12 .6 13.6 4.6V15H10.4ZM15.8 6.6L17.4 2.6 19 6.6V17H15.8Z"/><path ${US(1)} d="M6.6 17V21M12 15V19M17.4 17V21"/><path ${UF} d="M3 20.4H21V23H3Z"/>`,
  ballista: `<path ${US(2.4)} d="M1.6 10.4Q12 2.4 22.4 10.4"/><path ${US(0.8)} d="M1.6 10.4L12 15.4 22.4 10.4"/><rect x="10.6" y="5.6" width="2.8" height="15" rx=".6" ${UF}/><path ${UF} d="M12 .4L13.8 4H10.2Z"/><path ${US(1.6)} d="M6 22.6L10.6 18.4M18 22.6L13.4 18.4"/>`,
  ram: `<path ${UF} d="M3.4 13.6H17.4V18H3.4Z"/><path ${UF} d="M17.4 11.6C20 11 22.6 12.4 22.6 15.8S20 20.6 17.4 20Z"/><path ${US(1.6)} d="M6 13.6L9.4 6.4 12.8 13.6M9.4 6.4L15.6 13.6"/><circle cx="5.4" cy="20.6" r="2" ${UF}/><circle cx="14.4" cy="20.6" r="2" ${UF}/>`,
  chariot: `<path ${UF} d="M3 6.6H14C14 11.6 12 14.4 8.6 15.4H3Z"/><circle cx="8.4" cy="17.2" r="5" ${US(1.8)}/><path ${US(1)} d="M8.4 12.2V22.2M3.4 17.2H13.4"/><path ${US(1.6)} d="M14 9.4L22.6 6.4"/>`,
  centaur: `<path ${UF} d="M3.6 13.6C3.6 11 5.6 9.6 8.6 9.6H14.6L15.4 6.4C15.2 4.4 16.2 3 17.6 3S20 4.4 19.6 6.4L18.4 9.4 19.6 13.6 17.6 14.6 16.6 12.6V14.6L17.4 22.6H15.4L14.4 16.6H8.4L7.4 22.6H5.4L5.6 16.6C4.4 16 3.6 15 3.6 13.6Z"/><path ${US(1.6)} d="M21.6 2V12"/><path ${US(0.7)} d="M21.6 2C17.6 4.6 17.6 9.4 21.6 12"/>`,
  pegasus: horse(
    `<path ${UF} d="M9.4 12.6C6.6 9.4 3 8.6.4 9.6 2 10.4 2.6 11.6 2.4 12.6 4 12.4 5.2 13 5.4 14 3.4 14.4 2.6 15.6 3 17 6 15.6 8.2 15.2 10 16Z" transform="translate(24 0) scale(-1 1)"/>`
  ),
  harpy: `<path ${UF} d="M12 3.4C13.6 3.4 14.8 4.6 14.8 6.4S13.6 9.4 12 9.4 9.2 8.2 9.2 6.4 10.4 3.4 12 3.4ZM12 9.6L14.6 10.6 22.6 5.4C22 11 18.6 14.6 15 15.4L14.6 19 16.6 22.6H13.4L12 20 10.6 22.6H7.4L9.4 19 9 15.4C5.4 14.6 2 11 1.4 5.4L9.4 10.6Z"/><path ${UF} d="M10 3.6C8.4 2.2 8.6.6 9.8.2 9.8 1.4 10.6 2.4 11.6 3Z"/>`,
  gorgon: `<path ${UF} d="M12 6.6C15.4 6.6 17.4 9.4 17.4 13 17.4 17.4 15 21 12 21S6.6 17.4 6.6 13C6.6 9.4 8.6 6.6 12 6.6Z"/><path ${US(1.5)} d="M8 8.4C5.6 6.4 4.4 7.6 2.6 5.6M9.6 7C9 4.4 7.4 3.6 7 1.4M12 6.6V1.4M14.4 7C15 4.4 16.6 3.6 17 1.4M16 8.4C18.4 6.4 19.6 7.6 21.4 5.6M7 12C4.6 12 3.4 13.6 1.6 13M17 12C19.4 12 20.6 13.6 22.4 13"/><path ${UK} d="M9 12.4L11 13 9.2 13.8ZM15 12.4L13 13 14.8 13.8ZM10.4 17H13.6L12 18.4Z"/>`,
  titan: `<path ${UF} d="M12 1.6C13.8 1.6 15 3 15 4.8S13.8 8 12 8 9 6.6 9 4.8 10.2 1.6 12 1.6ZM6 9.2H18L21.6 15.4 19.6 16.6 17 13V23H13.4L12 16.8 10.6 23H7V13L4.4 16.6 2.4 15.4Z"/>`,
  serpent: `<path ${US(3)} d="M5 21.4C10 21.4 10.4 17.6 7.4 15.6 4.4 13.6 5 9.4 9 9.4H14.6"/><path ${UF} d="M13.4 6.4C17.6 5 21.6 6.6 22 9.4 21.6 12.2 17.6 13.8 13.4 12.4Z"/><path ${US(1)} d="M22 9.4L23.6 8.6M22 9.4L23.6 10.4"/>`,
  dragon: `<path ${UF} d="M3 21.6C3 14.6 6.4 9.4 11.4 8L10.4 3.6 13.6 6.6 15.4 2 16.2 7.2C19.6 7.6 22.4 9.6 22.6 12L17.6 12.6 21 14.6C19 16.6 16.4 16.2 14.6 14.6 11.6 15.4 9.6 18 9.2 21.6Z"/><path ${UK} d="M15.6 9.4L17.4 10.2 15.6 10.8Z"/>`,
  phoenix: `<path ${UF} d="M12 2.4C13.4 2.4 14.4 3.4 14.4 4.8L16 5.6 14.4 6.4 13.8 9.4 22.6 4.6C21.6 11 17.6 14 13.6 14.6L12 23 10.4 14.6C6.4 14 2.4 11 1.4 4.6L10.2 9.4 9.6 6.4 9.6 4.8C9.6 3.4 10.6 2.4 12 2.4Z"/><path ${UF} opacity=".5" d="M12 23C9 21.6 7.6 19 8 16.4 9.4 18 10.6 18.6 11.4 18.6ZM12 23C15 21.6 16.4 19 16 16.4 14.6 18 13.4 18.6 12.6 18.6Z"/>`,
  salamander: `<path ${UF} d="M12 1.6C13.6 1.6 14.6 3 14.4 4.8L13.6 8.4C14.6 11 14.6 14 13.4 16.4 13.6 19.6 15.4 21.6 18.6 22.4 14.6 23.4 11.4 21.4 10.6 17.6 9.4 14.4 9.4 11 10.4 8.4L9.6 4.8C9.4 3 10.4 1.6 12 1.6Z"/><path ${US(1.5)} d="M10.4 9.4L6.4 7.6 5 9M13.6 9.4L17.6 7.6 19 9M10.4 14.4L6.6 16.6 6.6 18.4M13.4 14.4L17 16.4 17.6 18.2"/>`,
  drop: `<path ${UF} d="M12 1.6C16.4 7.6 19 11.4 19 15 19 19 15.8 22.4 12 22.4S5 19 5 15C5 11.4 7.6 7.6 12 1.6Z"/><path ${UK} d="M8.6 15C8.6 17.4 10 18.8 12 19.2 10.6 18 10 16.6 10.2 14.8Z"/>`,
  wave: `<path ${US(2.2)} d="M1.6 9.4C4.6 6 7.4 6 9 9.4S13.4 12.8 15 9.4 19.4 6 22.4 9.4M1.6 16.4C4.6 13 7.4 13 9 16.4S13.4 19.8 15 16.4 19.4 13 22.4 16.4"/>`,
  spiral: `<path ${US(2)} d="M12 12.4C12 10.8 14.6 10.8 14.6 12.6 14.6 15 11 15.6 9.6 13.4 7.6 10.4 10.6 7 14 7.6 18.2 8.4 19 13.6 16.4 16.6 12.6 20.8 5.4 19 4.4 13.6 3.4 8 7.6 3.4 13.4 3.4"/>`,
  cloud: `<path ${UF} d="M6.4 18.4C3.6 18.4 1.6 16.4 1.6 13.8S3.6 9.2 6.2 9.2C7 6 9.6 3.8 12.8 3.8 16.6 3.8 19.4 6.6 19.6 10.2 21.4 10.6 22.6 12.4 22.6 14.4 22.6 16.6 20.8 18.4 18.4 18.4Z"/>`,
  rock: `<path ${UF} d="M2 21.4L4.6 11.4 9.4 6.4 15.4 5.6 20 10.4 22 21.4Z"/><path ${UKS(1)} d="M9.4 6.4L11 13.4 16 15M11 13.4L6.4 17.4M20 10.4L16 15 17.4 21.4"/>`,
  mountain: `<path ${UF} d="M.8 21.6L8.6 6.4 12.4 12.6 15.4 8.4 23.2 21.6Z"/><path ${UK} d="M8.6 6.4L11 11 9.4 10.4 7.6 12 6.4 10.6Z"/>`,
  tree: `<path ${UF} d="M12 1.4C16.6 1.4 20 4.6 20 8.6 21.6 10 22 12 21 13.8 20 16 17.6 17 15.4 16.4L13.4 16.8V23H10.6V16.8L8.6 16.4C6.4 17 4 16 3 13.8 2 12 2.4 10 4 8.6 4 4.6 7.4 1.4 12 1.4Z"/><path ${UKS(1)} d="M12 16.6V10.6M12 13L9 10.4M12 12L15.4 9"/>`,
  tornado: `<path ${US(2)} d="M2.6 3.4H21.4M4.6 7.6H19M6.8 11.8H16.8M9 16H15M10.6 20.2H13.6"/>`,
  mammoth: `<path ${UF} d="M5 7.6C5 4 8 1.6 12 1.6S19 4 19 7.6C21.2 8.4 22.4 10.4 21.6 12.6L18.6 11.6V13.6C18.6 16.4 16.6 18.4 14.4 19V22.6H12.4L12 19 11.6 22.6H9.6V19C7.4 18.4 5.4 16.4 5.4 13.6V11.6L2.4 12.6C1.6 10.4 2.8 8.4 5 7.6Z"/><path ${US(1.6)} d="M9.4 16.6C7.6 19.6 4.6 20.4 2.6 19M14.6 16.6C16.4 19.6 19.4 20.4 21.4 19"/>`,
  nightmare: horse(
    `<path ${UF} d="M16.4 10.4C18.6 8.4 21.4 8.4 23 10.4 21.4 10.6 20.4 11.6 20.4 13 19.4 11.6 18 11.4 16.8 12Z"/><path ${UF} d="M10.6 6.4L8.6 1.4 12.4 4.6Z"/>`
  ),
  orb: `<circle cx="12" cy="12" r="7.4" ${UF}/><circle cx="12" cy="12" r="10.6" ${US(1)} opacity=".5" stroke-dasharray="2 2.2"/><circle cx="9.6" cy="9.6" r="2" ${UK}/>`,
  chain: `<rect x="2" y="8.4" width="8.6" height="7.2" rx="3.6" ${US(1.8)}/><rect x="13.4" y="8.4" width="8.6" height="7.2" rx="3.6" ${US(1.8)}/><path ${US(1.8)} d="M8.4 12H15.6"/>`,
  pavise: `<path ${UF} d="M5.4 2.4H18.6L19.4 21.6 12 23.4 4.6 21.6Z"/><path ${UKS(1.4)} d="M12 2.6V23"/><path ${UK} d="M8.4 8.4C9.6 6.6 14.4 6.6 15.6 8.4 15.6 12 14 14.4 12 15.4 10 14.4 8.4 12 8.4 8.4Z"/>`,
  key: `<circle cx="12" cy="6" r="4.4" ${US(2)}/><path ${US(2)} d="M12 10.4V22.4M12 17.6H15.6M12 21H15"/>`,
  gear: `<path ${UF} d="M10.4 1.6H13.6L14.2 4.4 16.6 5.4 19 3.8 21.2 6 19.6 8.4 20.6 10.8 23.4 11.4V14.6L20.6 15.2 19.6 17.6 21.2 20 19 22.2 16.6 20.6 14.2 21.6 13.6 24H10.4L9.8 21.6 7.4 20.6 5 22.2 2.8 20 4.4 17.6 3.4 15.2.6 14.6V11.4L3.4 10.8 4.4 8.4 2.8 6 5 3.8 7.4 5.4 9.8 4.4Z"/><circle cx="12" cy="12.8" r="4" ${UK}/>`,
  candle: `<rect x="8.6" y="9.4" width="6.8" height="12" rx="1" ${UF}/><path ${UF} d="M12 1.4C14 3.6 14.4 5.6 13.2 7.6H10.8C9.6 5.6 10 3.6 12 1.4Z"/><path ${UF} d="M5 21.4H19V23.4H5Z"/>`,
  dagger: `<path ${UF} d="M12 1.4C13.2 4.6 13.4 8.8 12.8 13H11.2C10.6 8.8 10.8 4.6 12 1.4Z"/><path ${UF} d="M7.6 12.6C9 14.2 15 14.2 16.4 12.6L16 14.6C14.6 15.6 9.4 15.6 8 14.6Z"/><rect x="11.1" y="15" width="1.8" height="4.8" ${UF}/><circle cx="12" cy="21" r="1.4" ${UF}/>`,
  sickle: `<path ${UF} d="M10.8 14.4C6 13.4 3.6 9.6 4.6 5.4 5.8 1.4 10.4-.2 14.4 1.6 10.6 1.8 8 4.6 8.6 8.2 9 11 11.2 12.6 13.6 12.4Z"/><rect x="11.4" y="12.4" width="1.8" height="10" rx=".6" transform="rotate(-20 12.3 17.4)" ${UF}/>`
};
/* kleine Zeichen für Zusätze (oben rechts) und Kronen nutzen dieselben Motive */
const UICO = {
  /* Barbaren */
  bPL: 'sword',
  bAX: 'axe',
  bSH: 'shield',
  bSW: 'x:spear',
  bRE: 'm:horse|spear',
  bHU: 'wolf',
  bBA: 'bear',
  bSC: 'b:staff|skull',
  bSS: 'engine',
  bFT: 'fire',
  bGR: 'horn',
  bHG: 'helm',
  bRB: 'm:horse|bow',
  bHR: 'm:horse|axe',
  bMW: 'menhir',
  bPB: 'gun',
  bFW: 'flame',
  bST: 'bolt',
  bKX: 'cauldron',
  bAP: 'mask',
  bWU: 'x:axe',
  bSM: 'r:shield',
  bPH: 'x:spear,sword',
  bHZ: 'm:wolf|spear',
  bBE: 'm:bear|axe',
  bFR: 'm:horse|fire',
  bAR: 'horn+skull',
  bKH: 'b:shield|helm',
  bAG: 'k:mask',
  bBK: 'k:bear',
  bBS: 'x:fire',
  bGH: 't:axe',
  bKW: 'k:r:shield',
  /* Dunkelelfen */
  eMY: 'sword',
  eSK: 'x:dagger',
  eHO: 'b:shield|spear',
  ePE: 'x:spear',
  eTO: 'bow',
  eHI: 'm:horse|spear',
  eHT: 'm:horse|sword',
  eSW: 'chariot',
  eOR: 'eye',
  eAK: 'b:staff|star',
  eSP: 'scorpion',
  eSI: 'harp',
  eFS: 'gun',
  eON: 'engine',
  eSF: 'r:axe',
  eTW: 'helm',
  eKN: 'skull',
  eSN: 'moon',
  eGM: 'vial',
  eAG: 'shield',
  eAR: 'b:shield|helm',
  eHK: 'b:moon|staff',
  eKS: 'centaur',
  eKT: 't:dagger',
  ePG: 'pegasus',
  ePH: 'r:shield',
  eSC: 'scythe',
  eSS: 'scorpion+bolt',
  eGG: 'gorgon',
  eHA: 'harpy',
  eSG: 'chariot+bolt',
  eSV: 'k:hood',
  eTR: 'titan',
  eUP: 'k:r:shield',
  /* Zwerge (Kaiserreich der Berge) */
  zDA: 'sword',
  zHB: 'pole',
  zRA: 'xbow',
  zFL: 'gun',
  zRW: 'rockets',
  zKA: 'cannon',
  zTB: 'engine',
  zPR: 'm:horse|pole',
  zLR: 'm:horse|spear',
  zMO: 'fist',
  zTK: 'golem',
  zGD: 'helm',
  zGM: 'mountain',
  zJS: 'bow',
  zKB: 'ballista',
  zAL: 'fire',
  zGB: 'lantern',
  zTI: 'tiger',
  zSN: 'medic',
  zKR: 'k:xbow',
  zDG: 'b:shield|helm',
  zDR: 'm:horse|gun',
  zDW: 'dragon',
  zER: 'k:horse',
  zES: 'r:shield',
  zFB: 'rockets+flame',
  zPS: 'b:pavise|xbow',
  zTM: 'b:tiger|fist',
  zHD: 'cannon+bolt',
  zJG: 'k:helm',
  zKK: 'k:cannon',
  zSR: 'm:horse|bolt',
  zWF: 'gear',
  /* Orden */
  oHA: 'sword',
  oPK: 'shield',
  oBW: 'xbow',
  oKR: 'boar',
  oHR: 'm:horse|axe',
  oOR: 'm:horse|sword',
  oBG: 'pole',
  oDB: 'cannon',
  oWB: 'engine',
  oSB: 'spear',
  oKN: 'm:horse|spear',
  oKP: 'staff',
  oGE: 'flail',
  oLB: 'bow',
  oFT: 'fire',
  oHX: 'book',
  oTB: 'candle',
  oGA: 'tower',
  oBH: 'hound',
  oTK: 'helm',
  oBP: 'k:cannon',
  oEW: 'b:shield|pole',
  oHH: 'x:spear,xbow',
  oHJ: 'm:boar|spear',
  oLS: 'x:spear',
  oPA: 'k:helm',
  oPZ: 'b:staff|flail',
  oWK: 'b:shield|sword',
  oFW: 'r:shield',
  oFZ: 'cannon+flame',
  oGS: 'k:staff',
  oHB: 't:spear',
  oRO: 'k:m:horse|sword',
  /* Hochelfen */
  hRO: 'b:shield|sword',
  hPI: 'pole',
  hBG: 'bow',
  hAK: 'x:gun',
  hMU: 'gun',
  hJI: 'm:horse|bow',
  hLA: 'm:horse|spear',
  hPR: 'm:horse|gun',
  hKG: 'helm',
  hFA: 'cannon',
  hGR: 'fire',
  hIN: 'sun',
  hMA: 'b:staff|star',
  hKS: 'xbow',
  hMB: 'engine',
  hSG: 'shovel',
  hPL: 'x:spear',
  hJA: 'falcon',
  hSI: 'sword',
  hFK: 'banner',
  hFB: 'cannon+fire',
  hFR: 't:gun',
  hHM: 'k:staff',
  hKA: 'x:pole,gun',
  hKH: 'gun+gear',
  hKU: 'k:horse',
  hLF: 'x:sword',
  hSF: 'm:horse|falcon',
  hGK: 'r:pole',
  hKD: 'gun+crown',
  hKR: 'k:x:pole',
  hSS: 'k:m:horse|gun',
  hSW: 'k:sun',
  /* Wesen der Dunkelelfen */
  SAL: 'salamander',
  FEL: 'flame+orb',
  PHX: 'phoenix',
  KOB: 'drop',
  EGO: 'golem+wave',
  WYR: 'serpent',
  IRL: 'spiral',
  SGE: 'cloud+bolt',
  DVO: 'falcon+bolt',
  FLS: 'rock',
  WHU: 'tree',
  BGI: 'mountain+golem',
  NGE: 'ghost',
  KUG: 'spiral+flame',
  LGO: 'golem+flame',
  HWO: 'cloud',
  MAM: 'mammoth',
  MGO: 'tornado',
  SCH: 'hood',
  NMA: 'nightmare',
  SDR: 'dragon+moon',
  HHU: 'wolf+flame',
  MGE: 'ghost+drop',
  BSH: 'ghost+wave',
  GRU: 'golem+skull'
};
/* seltene Einheiten (18-rare.js) bringen ihr Icon selbst mit */
Object.keys(RARE).forEach(t => U[t] && (UICO[t] = RARE[t].ic));
/* neue Einheiten aus den Rollen (18-roles.js) ebenso */
Object.keys(NEWU).forEach(t => U[t] && NEWU[t].ic && (UICO[t] = NEWU[t].ic));
/* neue Völker (19-volk-*.js): Icons ihrer Einheiten und neue Motive der Bildsprache */
for (const f in VOLK) {
  Object.assign(UICO, VOLK[f].uico || {});
  for (const k in VOLK[f].icons || {}) UP[k] = VOLK[f].icons[k](UF, UK, US, UKS);
}
/* Zeichnen: Motiv je Volk auflösen, Bildsprache aus UICO in Gruppen mit Transform übersetzen */
const uPrim = (n, f) => {
  const p = UP[n];
  if (!p) return '';
  return typeof p === 'string' ? p : p[f] || p.or;
};
const uG = (inner, x = 12, y = 12, s = 1, r = 0, op = 1, flip = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s}) translate(-12 -12)"${op < 1 ? ` opacity="${op}"` : ''}>${inner}</g>`;
/* Freistellung: Vordergrund bekommt einen Rand in der Hintergrundfarbe (--kb vom <use>), damit Überlappungen lesbar bleiben */
const uKo = inner =>
  `<g style="color:var(--kb,transparent)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round">${inner}</g>${inner}`;
function uDraw(spec, f) {
  let badge = '';
  const pi = spec.lastIndexOf('+');
  if (pi > 0) {
    badge = spec.slice(pi + 1);
    spec = spec.slice(0, pi);
  }
  let h;
  if (spec.startsWith('k:'))
    h = uG(uDraw(spec.slice(2), f), 12, 14.4, 0.78) + uKo(uG(uPrim('crown', f), 12, 3.4, 0.34));
  else if (spec.startsWith('x:')) {
    const [a, b] = spec.slice(2).split(',');
    h = uG(uPrim(a, f), 12, 12, 0.92, -36) + uKo(uG(uPrim(b || a, f), 12, 12, 0.92, 36, 1, 1));
  } else if (spec.startsWith('t:')) {
    const a = spec.slice(2);
    h =
      uG(uPrim(a, f), 12, 12.6, 0.8, -40) +
      uG(uPrim(a, f), 12, 12.6, 0.8, 40, 1, 1) +
      uKo(uG(uPrim(a, f), 12, 11.6, 0.86, 0));
  } else if (spec.startsWith('r:')) {
    const a = spec.slice(2);
    h =
      uG(uPrim(a, f), 5.6, 12.6, 0.52) +
      uG(uPrim(a, f), 18.4, 12.6, 0.52) +
      uKo(uG(uPrim(a, f), 12, 11.6, 0.6));
  } else if (spec.startsWith('b:')) {
    const [a, b] = spec.slice(2).split('|');
    h = uG(uPrim(a, f), 12, 12, 1, 0, 0.5) + uKo(uG(uPrim(b, f), 12, 12.4, 0.74));
  } else if (spec.startsWith('m:')) {
    const [a, b] = spec.slice(2).split('|');
    h = uG(uPrim(a, f), 13.6, 13, 0.86) + uKo(uG(uPrim(b, f), 6.4, 11, 0.78, -18));
  } else h = uPrim(spec, f);
  if (badge) h = uG(h, 10.6, 13.4, 0.86) + uKo(uG(uPrim(badge, f), 19.2, 4.8, 0.4));
  return h;
}
const uIconSym = t => {
  const u = U[t];
  return `<symbol id="ux-${t}" viewBox="0 0 24 24">${uDraw(UICO[t] || 'sword', u.cre ? 'de' : u.fac)}</symbol>`;
};
/* Symbole einmalig in den Sprite-Container legen (dort liegen die übrigen Symbole) */
function uIconsInit() {
  const host = document.getElementById('ic-LI');
  if (!host || !host.parentNode || document.getElementById('ux-bPL')) return;
  host.parentNode.insertAdjacentHTML(
    'beforeend',
    Object.keys(UICO)
      .filter(t => U[t])
      .map(uIconSym)
      .join('') +
      /* Lager-Zeichen der neuen Völker (die alten stehen in index.html) */
      Object.keys(VOLK)
        .filter(f => VOLK[f].campSym && !document.getElementById('camp-' + f))
        .map(f => `<symbol id="camp-${f}" viewBox="0 0 24 24">${VOLK[f].campSym}</symbol>`)
        .join('')
  );
}
/* Feldzeichen über einem Regiment: Fahne in Volksform, Symbol (bei Kombis das Wappen), Sterne */
const FLAG = {
  ba: 'M7 7H37V30L34 33.5 31 30 28 34 25 30 22 34 19 30 16 34 13 30 10 33.5 7 30Z',
  de: 'M7 7H37V27L22 42 7 27Z',
  zw: 'M7 7H37V31H33V35H11V31H7Z',
  or: 'M7 7H37V39L22 29.5 7 39Z',
  he: 'M7 7H37V26C37 34.5 30.5 40 22 40 13.5 40 7 34.5 7 26Z'
};
for (const f in VOLK) if (VOLK[f].flag) FLAG[f] = VOLK[f].flag;
function bannerSVG(t, side, st, el0) {
  const T = U[t],
    fac = tokFac(T, side),
    rim = T.king ? '#f2c64c' : T.rare ? RIMR : RIM[T.tier] || '#b07a3a',
    ic = side ? '#f8ecd8' : '#3a1b20',
    fl = side ? '#8a2530' : '#efe2c6',
    bd = badgeOf(t),
    mi = T.icon ? 'u-' + T.icon : baseOf(t),
    E = T.el || (el0 && EL[el0] ? el0 : '');
  let h = `<svg viewBox="0 0 40 56"><rect x="4.2" y="3" width="2.4" height="52" rx="1" fill="#3a2414"/><rect x="4" y="5.2" width="34.5" height="2" rx="1" fill="#3a2414"/><circle cx="5.4" cy="3" r="2.6" fill="${rim}" stroke="#2a1216" stroke-width=".8"/>`;
  /* Fahnentuch in eigener Gruppe: weht auf dem Spielfeld (CSS .tk .flg), Takt je Fahne versetzt */
  h += `<g class="flg" style="animation-delay:-${(Math.random() * 3).toFixed(2)}s">`;
  h += `<path d="${FLAG[fac] || 'M7 7H37V34H7Z'}" fill="${fl}" stroke="${rim}" stroke-width="1.7" stroke-linejoin="round"/>`;
  h += bd
    ? `<path d="M10 33L35 9.5" stroke="${rim}" stroke-width="2.6" stroke-linecap="round"/><use href="#${mi}" x="8.5" y="9" width="14" height="14" style="color:${ic}"/><use href="#${bd}" x="22.5" y="19" width="13" height="13" style="color:${ic}"/>`
    : `<use href="#${T.king && FSH[fac] ? 'camp-' + fac : baseOf(t)}" x="11" y="9.5" width="22" height="22" style="color:${ic};--kb:${fl}"/>`;
  if (st > 1)
    h += `<text x="22" y="${bd ? 37 : 36}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#f2c64c" stroke="#2a1216" stroke-width="1.5" paint-order="stroke">${'★'.repeat(st)}</text>`;
  if (E)
    [...new Set(E)].slice(0, 2).forEach((c, i) => {
      h += `<circle cx="${34 - i * 7}" cy="10.5" r="3.4" fill="${EL[c].c}" stroke="#2a1216" stroke-width=".9"/>`;
    });
  return h + '</g></svg>';
}
/* Symbol im Sprite: Gegenstands-Symbole heißen ic-…, Einheiten-Symbole (u-axe, u-star …) behalten ihren Namen */
const icRef = ic => (ic.startsWith('u-') ? ic : 'ic-' + ic);
/* Gegenstand: Bild aus dem Sammelbild (40-itemspr.js) auf dunklem Grund, sonst gezeichnetes Symbol (Raute in seiner Farbe).
   id = Kennung für das Bild; mit Güte q zusätzlich ein Rand bzw. Ring in der Farbe seiner Seltenheit (14-names.js) */
const relSVG = (ic, c, id, q) => {
  /* geschmiedete Gegenstände: Bild aus Form und Steinen (40-forgeicons.js) */
  if (typeof id === 'string' && id.startsWith('fx') && typeof forgeSVG === 'function') return forgeSVG(id, q);
  const k = id != null && typeof ISPR !== 'undefined' ? ISPR.m[id] : null;
  if (k == null) {
    /* ohne Bild im Sammelbild: Bild aus dem Fundus nach Art und Farbe (40-forgeicons.js), sonst Zeichen */
    const f = id != null && RELI[id] && typeof relFundSVG === 'function' ? relFundSVG(id, RELI[id], q) : null;
    return f || relSym(ic, c, q);
  }
  const sx = (k % ISPR.cols) * 32,
    sy = ((k / ISPR.cols) | 0) * 32;
  return `<svg viewBox="0 0 40 40" class="isp"><rect x="2" y="2" width="36" height="36" rx="6" fill="#1e1a18" stroke="${q ? rarOf(q).c : c}" stroke-width="${q ? 2.2 : 1.6}" stroke-opacity="${q ? 1 : 0.8}"/><svg x="4" y="4" width="32" height="32" style="width:32px;height:32px;overflow:hidden;filter:none" viewBox="${sx} ${sy} 32 32"><image href="css/ui/items.png" width="${ISPR.cols * 32}" height="${ISPR.rows * 32}" style="image-rendering:pixelated"/></svg></svg>`;
};
const relSym = (ic, c, q) =>
    `<svg viewBox="0 0 40 40">${q ? `<circle cx="20" cy="20" r="18.6" fill="none" stroke="${rarOf(q).c}" stroke-width="2.6"/>` : ''}<rect x="5" y="5" width="30" height="30" rx="7" transform="rotate(45 20 20)" fill="#2a1216" stroke="${c}" stroke-width="2.2"/><use href="#${icRef(ic)}" x="10" y="10" width="20" height="20" style="color:${c}"/></svg>`,
  insSVG = ic =>
    `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#4a1d5e" stroke="#f2c64c" stroke-width="2.4"/><use href="#ic-${ic}" x="10" y="10" width="20" height="20" style="color:#f2c64c"/></svg>`;
const itemSVG = it =>
    it.type === 'st'
      ? gemSVG(it)
      : it.type === 'gold'
        ? coinSVG(it.v)
        : it.type === 'hero'
          ? heroSVG(it.h)
          : it.type === 'rel'
          ? relSVG(RELI[it.r].ic, RELI[it.r].c, it.r, it.q || 2)
          : insSVG(INSI[it.i].ic),
  coinSVG = v =>
    `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="14" fill="#a8741c"/><circle cx="20" cy="19" r="14" fill="#f0c04a" stroke="#a8741c" stroke-width="1.5"/><circle cx="20" cy="19" r="9.5" fill="none" stroke="#c8952e" stroke-width="1.2"/><text x="20" y="24" text-anchor="middle" font-size="14" font-weight="800" font-family="sans-serif" fill="#6a4510">${v}</text></svg>`;
/* Seltene Steine tragen im Bild kein eigenes Zeichen mehr (Florens, 2.12.): Der goldene Rand der Karte beim Kauf genügt. */
/* Rohstein nach Güte: 1 roh und matt · 2 behauen · 3 geschliffen mit Facetten · 4–6 Edelschliff mit Goldfassung · 7–9 zusätzlich Lichtschein */
const stoneBody = (q, c) => {
  if (q <= 1)
    return `<polygon points="19,5 29,7 35,16 33,28 23,35 11,33 5,23 8,11" fill="${c}"/><polygon points="19,5 29,7 35,16 33,28 23,35 11,33 5,23 8,11" fill="#000" opacity=".22"/><polygon points="19,5 29,7 24,14 12,13 8,11" fill="#fff" opacity=".14"/><path d="M13 9l4 6-2 4M28 25l-4 3" fill="none" stroke="#0006" stroke-width="1"/>`;
  const hex = `<polygon points="20,4 34,12.5 34,27.5 20,36 6,27.5 6,12.5" fill="${c}"/>`;
  if (q === 2)
    return `${hex}<polygon points="20,4 34,12.5 20,18 6,12.5" fill="#fff" opacity=".35"/><polygon points="6,27.5 20,36 34,27.5 20,22" fill="#000" opacity=".22"/><polygon points="20,18 34,12.5 34,27.5 20,22" fill="#000" opacity=".08"/>`;
  if (q === 3)
    return `${hex}<polygon points="20,4 34,12.5 20,18 6,12.5" fill="#fff" opacity=".45"/><polygon points="6,27.5 20,36 34,27.5 20,22" fill="#000" opacity=".2"/><path d="M20 4V18M6 12.5l14 5.5 14-5.5M6 27.5L20 22l14 5.5M20 22v14" fill="none" stroke="#fff" stroke-width=".7" opacity=".55"/><polygon points="20,4 34,12.5 34,27.5 20,36 6,27.5 6,12.5" fill="none" stroke="#e8edf2" stroke-width="1.2"/>`;
  const oct = '13,4 27,4 36,13 36,27 27,36 13,36 4,27 4,13';
  return `${q > 6 ? `<circle cx="20" cy="20" r="19.5" fill="${c}" opacity=".35"/><circle cx="20" cy="20" r="19.5" fill="none" stroke="#fff3c4" stroke-width=".8" stroke-dasharray="1.5 2.5"/>` : ''}<polygon points="${oct}" fill="${c}"/><polygon points="13,4 27,4 36,13 29,15 11,15 4,13" fill="#fff" opacity=".5"/><polygon points="4,27 13,36 27,36 36,27 29,25 11,25" fill="#000" opacity=".22"/><path d="M11 15h18v10H11zM13 4l-2 11M27 4l2 11M4 13l7 2M36 13l-7 2M4 27l7-2M36 27l-7-2M13 36l-2-11M27 36l2-11" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/><polygon points="${oct}" fill="none" stroke="#f2c64c" stroke-width="${q > 6 ? 2.4 : 1.8}"/>`;
};
/* Pixelbild eines Steins aus css/ui/res.png (40-resspr.js); k = 'e1' … oder Element-Kennung */
const resImg = (k, x, y, w) => {
  const i = RSPR.m[k];
  const p = RSPR.px || 16;
  return `<svg x="${x}" y="${y}" width="${w}" height="${w}" style="width:${w}px;height:${w}px;overflow:hidden;filter:none" viewBox="${(i % RSPR.cols) * p} ${((i / RSPR.cols) | 0) * p} ${p} ${p}"><image href="css/ui/res.png" width="${RSPR.cols * p}" height="${RSPR.rows * p}" style="image-rendering:pixelated"/></svg>`;
};
/* Bild-Schlüssel: Rohstoffe je Güte bis 6 (k1 … k6), veredelte Element-Steine Güte 2–3 (F2, F3), sonst der Grundstein (F);
   fehlt ein Bild, gilt das der nächst niedrigeren Güte */
const resKey = st => {
  const el = RES[st.k] && RES[st.k].el;
  for (let q = Math.min(6, stQ(st)); q >= (el ? 2 : 1); q--) if (RSPR.m[st.k + q] != null) return st.k + q;
  return el && RSPR.m[st.k] != null ? st.k : null;
};
/* Randfarbe je Güte (wie Seltenheitsstufen): 1 grau · 2 grün · 3 blau · 4 lila · 5 orange · 6+ rot (7–9 mit Schein) */
const GQC = ['#8a8580', '#8a8580', '#4cbf5a', '#3d8bff', '#b05cff', '#ff9a1f', '#e8403a'];
/* Rohstein mit Bild: Fassung nach Güte (1 schlicht · 2 Bronze · 3 Silber · 4–6 Gold · 7–9 Gold mit Schein), Güte-Punkte bzw. Zahl unten */
const gemPix = (st, k) => {
  const q = stQ(st),
    ring = GQC[Math.min(q, GQC.length - 1)];
  return `<svg viewBox="0 0 40 40">${st.el ? `<circle cx="20" cy="19" r="19.5" fill="${EL[st.el].c}" opacity=".45"/>` : ''}${q > 3 ? `<rect x="1.5" y=".5" width="37" height="37" rx="7" fill="${ring}" opacity="${q > 6 ? 0.45 : 0.28}"/>` : ''}<rect x="4" y="3" width="32" height="32" rx="${q > 3 ? 4 : 7}" fill="#1e1a18" stroke="${ring}" stroke-width="${q > 3 ? 3 : 2.4}"/>${resImg(k, 6, 4, 28)}${q > 3 ? `<text x="20" y="38.5" text-anchor="middle" font-size="9" font-weight="800" font-family="sans-serif" fill="#ffe9a8" stroke="#2a1216" stroke-width="2.2" paint-order="stroke">${q}</text>` : [...Array(q)].map((_, i) => `<circle cx="${20 + (i - (q - 1) / 2) * 6}" cy="36" r="2.2" fill="#ffe9a8" stroke="#2a1216" stroke-width=".8"/>`).join('')}</svg>`;
};
/* veredelte Element-Steine (19-refine.js): ein Punkt je Güte unter dem Stein */
const elPips = st =>
  stQ(st) > 1
    ? [...Array(stQ(st))].map((_, i) => `<circle cx="${20 + (i - (stQ(st) - 1) / 2) * 6}" cy="35" r="2.2" fill="#ffe9a8" stroke="#2a1216" stroke-width=".8"/>`).join('')
    : '';
const gemSVG = st => {
  const c = RES[st.k].c,
    E = RES[st.k].el,
    pk = typeof RSPR === 'undefined' ? null : resKey(st);
  if (pk && E)
    return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.5" fill="${c}" opacity=".35"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="${c}" stroke-width="1.6"/>${resImg(pk, 7, 7, 26)}${elPips(st)}</svg>`;
  if (pk) return gemPix(st, pk);
  if (E)
    return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="${c}"/><circle cx="15" cy="14" r="5" fill="#fff" opacity=".35"/><use href="#ic-${E}" x="11" y="11" width="18" height="18" style="color:${['t', 'v', 'a'].includes(E) ? '#f4ead2' : '#2a1216'}"/>${elPips(st)}</svg>`;
  return `<svg viewBox="0 0 40 40">${st.el ? `<polygon points="20,1 37,11 37,29 20,39 3,29 3,11" fill="${EL[st.el].c}" opacity=".55"/>` : ''}${stoneBody(stQ(st), c)}<text x="20" y="25" text-anchor="middle" font-size="11" font-weight="800" font-family="sans-serif" fill="#1a0a0dcc">${stName(st).slice(0, 2)}</text>${RES[st.k].el ? '' : stQ(st) > 3 ? `<text x="20" y="36.5" text-anchor="middle" font-size="9" font-weight="800" font-family="sans-serif" fill="#ffe9a8" stroke="#2a1216" stroke-width="2.2" paint-order="stroke">${stQ(st)}</text>` : [...Array(stQ(st))].map((_, i) => `<circle cx="${20 + (i - (stQ(st) - 1) / 2) * 6}" cy="33" r="2.2" fill="#ffe9a8" stroke="#2a1216" stroke-width=".8"/>`).join('')}${(st.n || 1) > 1 ? `<text x="35" y="12" text-anchor="end" font-size="10" font-weight="800" font-family="sans-serif" fill="#fff" stroke="#2a1216" stroke-width="2.5" paint-order="stroke">×${st.n}</text>` : ''}${st.el ? `<circle cx="30" cy="30" r="8" fill="#2a1216" stroke="${EL[st.el].c}" stroke-width="1.5"/><use href="#ic-${st.el}" x="25" y="25" width="10" height="10" style="color:${EL[st.el].c}"/>` : ''}</svg>`;
};
const gem = (st, a, i, sel, off, n, ns) =>
  `<button class="gem${sel ? ' sel' : ''}${off ? ' off' : ''}${isRare(st) ? ' rare' : ''}" data-a="${a}" data-v="${i}" aria-label="${itName(st)}">${itemSVG(st)}${n > 1 || ns > 1 ? `<b class="gct">${ns ? ns + '/' : '×'}${n}</b>` : ''}<small>${st.type === 'rel' ? RELI[st.r].n : stName(st)}</small></button>`;
/* Charakter-Plakette: Rang-Farbe am Rand */
const chSVG = (c, noPic) =>
  `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#2a1216" stroke="${['', '#b07a3a', '#d3d9e1', '#f2c64c'][CHR[c].rk]}" stroke-width="3"/>${(!noPic && (crePic(c, 6, 6, 28) || chPix(c, 4, 4, 32))) || `<use href="#${CHR[c].ic}" x="9" y="9" width="22" height="22" style="color:#f3e6cf"/>`}</svg>`;
/* Knopf-Symbole: Aktion → Symbol im Sprite (index.html) */

/* Einheitentyp = Rolle im Kampf (roleOf): kleines Symbol */
const RTYP = {
  line: ['Linie', '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>'],
  pike: ['Speere/Piken', '<path d="M8 22V7M16 22V7M8 2l-2.5 5h5zM16 2l-2.5 5h5z"/>'],
  shoot: ['Schützen', '<path d="M7 3c7 3 7 15 0 18M7 3v18M4 12h15M16 9l3 3-3 3"/>'],
  skir: [
    'Plänkler',
    '<path d="M4 20L17 7M13 6h5v5"/><circle cx="6" cy="9" r="1.6"/><circle cx="15" cy="18" r="1.6"/>'
  ],
  siege: ['Artillerie', '<circle cx="9" cy="17" r="3.2"/><path d="M8 13.5L19.5 7l1.8 3L11 16"/>'],
  cav: ['Reiterei', '<path d="M7 20v-8a5 5 0 0 1 10 0v8M4.5 20h5M14.5 20h5"/>'],
  mon: ['Ungeheuer', '<path d="M6 4c2.5 6 2.5 11 0 16M12 3c2.5 6 2.5 12 0 18M18 4c2.5 6 2.5 11 0 16"/>']
};
const rtypSVG = r =>
  `<svg class="rty" viewBox="0 0 24 24" aria-label="${RTYP[r][0]}"><title>${RTYP[r][0]}</title>${RTYP[r][1]}</svg>`;
const ico = id => `<svg class="bico" aria-hidden="true"><use href="#${id}"/></svg>`,
  oiT = t => `<span class="oi">${tokSVG(t, 0, 1, '')}</span>`,
  BI = {
    build: 'b-hammer',
    enchA: 'b-spark',
    equipA: 'b-shield',
    mergeA: 'b-star',
    combineA: 'b-link',
    alcRefine: 'b-gem',
    reserve: 'b-down',
    allRes: 'b-down',
    dismiss: 'b-x',
    clear: 'b-x',
    council: 'b-scroll',
    report: 'b-scroll',
    fight: 'b-swords',
    speed: 'b-fast',
    skip: 'b-skip',
    next: 'b-next',
    restart: 'b-redo',
    autoD: 'b-dice',
    autoP: 'b-grid',
    rmap: 'b-map',
    prev: 'b-eye',
    recruit: 'b-crown',
    detach: 'b-x',
    equipC: 'b-shield',
    chsel: 'b-link',
    promote: 'b-up'
  },
  btnIco = (a, t) =>
    a === 'go' ? (/^Zurück/.test(t) ? 'b-back' : 'b-next') : a.startsWith('route') ? 'b-map' : BI[a];
const btn = (a, t, dis, c) => {
  const i = btnIco(a, t);
  return `<button class="btn${i ? ' ib' : ''} ${c || ''}" data-a="${a}"${dis ? ' disabled' : ''}>${i ? ico(i) : ''}${t}</button>`;
};
