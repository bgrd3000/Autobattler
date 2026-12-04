/* Autobattler · Bilder der neutralen Heere (Florens, 3.12.2026, 19:05: „grafiken für die neutralen“; Multiple-Choice:
   Bilder im Spiel, Figuren auf dem Feld besser, Porträts).
   Dieser Teil liefert nur Daten und hängt sie an die Völker-Einträge der neutralen Heere (19-neutral.js), so wie die
   neuen Völker es selbst tun – die übrigen Module lesen sie von dort:
     ic      Wappenbild je Einheit (Bildsprache aus 40-icons.js; uico)
     icons   neue Motive der Bildsprache (Bandit, Keule, Topfhelm, Troll, Säbelzahn …)
     flag    Umriss der Fahne über dem Regiment (40-icons.js FLAG)
     campSym Zeichen des Heeres auf der Lager-Plakette und im Wappen (42-neutral-bild.js)
     camp    Lager auf dem Schlachtfeld (41-board.js campObjSVG)
     cpx, cpxParts, cpxOwn  Farben und Züge der Anführer-Porträts (40-chrpix.js)
     wap     Farben des Wappens (Feld, Zeichen, Rand)
   Muss nach 19-neutral.js und vor 40-icons.js / 40-chrpix.js laden. Ohne DOM-Zugriff. */
const NBILD = {
  /* neue Motive (24 × 24): F Fläche, K Ausstanzung, S(w) Strich, KS(w) Ausstanz-Strich – wie in 40-icons.js */
  icons: {
    /* Kapuze mit Tuch vor dem Mund */
    bandit: (F, K) =>
      `<path ${F} d="M12 1.4C17.2 1.4 20.2 5.8 20.2 11.4V22.6H3.8V11.4C3.8 5.8 6.8 1.4 12 1.4Z"/><path ${K} d="M7.6 9.4H16.4V12.6H7.6Z"/><path ${F} d="M9 10.4L10.8 11 9.2 11.6ZM15 10.4L13.2 11 14.8 11.6Z"/><path ${K} d="M6.4 14.2C9.6 15.6 14.4 15.6 17.6 14.2L16.6 17.6 12 19.4 7.4 17.6Z"/>`,
    /* Knüppel mit Nägeln */
    club: (F, K) =>
      `<path ${F} d="M10.4 22.6L9.4 12.4C8.4 9 8.6 5.6 10 3 11.8 1.2 14.8 1.4 16 3.6 17 6.4 16.2 9.6 14.6 12.6L13.6 22.6Z"/><path ${F} d="M8.6 5.4L6.4 4.8 8.4 6.8ZM17 5.6L19.2 5 17.4 7ZM8.4 9.4L6.2 9.8 8.6 10.8ZM16.4 9.6L18.6 10 16.2 11Z"/><path ${K} d="M11.2 6.4H13V7.8H11.2Z"/>`,
    /* zerbrochenes Schwert */
    brokensword: (F, K) =>
      `<path ${F} d="M10.6 22.6V19.4H9V17.6H15V19.4H13.4V22.6Z"/><path ${F} d="M7 16.4H17V14.6H7Z"/><path ${F} d="M10.8 14.4V8.6L13.2 7.4V14.4Z"/><path ${F} d="M11.6 6.2L14 4.6 14.6 1.4 12.4 3.4Z"/>`,
    /* Topfhelm mit Sehschlitz und Hörnerzier */
    greathelm: (F, K) =>
      `<path ${F} d="M5 22.4V9.8C5 6.4 7.8 4.6 12 4.6S19 6.4 19 9.8V22.4Z"/><path ${K} d="M6.6 11.6H17.4V13H6.6ZM11.4 13H12.6V21H11.4ZM8 15.8H9V17H8ZM15 15.8H16V17H15Z"/><path ${F} d="M5.6 6.4C3.6 5.4 2.4 3.4 2.4 1.2 4.2 2.6 6 3.4 7.6 4.6ZM18.4 6.4C20.4 5.4 21.6 3.4 21.6 1.2 19.8 2.6 18 3.4 16.4 4.6Z"/>`,
    /* Münze (Sold, Zoll) */
    coin: (F, K) =>
      `<circle ${F} cx="12" cy="12" r="9.6"/><circle ${K} cx="12" cy="12" r="7.2"/><path ${F} d="M12 6.4L13.6 10.4H17.8L14.4 13 15.6 17.2 12 14.6 8.4 17.2 9.6 13 6.2 10.4H10.4Z"/>`,
    /* Wimpel an der Lanze */
    pennant: (F, K) =>
      `<path ${F} d="M11 22.6V1.4H12.6V22.6Z"/><path ${F} d="M12.6 2H21.4L18 5.4 21.4 8.8H12.6Z"/><path ${K} d="M13.8 4.6H17V6.2H13.8Z"/>`,
    /* Trollkopf: Hängeohren, lange Nase, Hauer */
    troll: (F, K) =>
      `<path ${F} d="M12 2.4C16.6 2.4 19 6 19 10 21.6 8.6 23 9.6 22.6 11.6 21 12.2 19.6 12.6 18.8 13.6 18 18.6 15.4 22.4 12 22.4S6 18.6 5.2 13.6C4.4 12.6 3 12.2 1.4 11.6 1 9.6 2.4 8.6 5 10 5 6 7.4 2.4 12 2.4Z"/><path ${K} d="M8.2 10.4L10.6 11.2 8.4 12ZM15.8 10.4L13.4 11.2 15.6 12Z"/><path ${K} d="M10.6 12.6C11 14.6 11.4 16 12 17 12.6 16 13 14.6 13.4 12.6Z"/><path ${K} d="M8.6 18.6L9.4 16.2 10.2 18.8ZM15.4 18.6L14.6 16.2 13.8 18.8Z"/>`,
    /* Säbelzahnkatze: Kopf mit langen Fängen */
    saber: (F, K) =>
      `<path ${F} d="M4.6 2.4L8.6 6.4H15.4L19.4 2.4 20 9.4C20.4 13.4 18.4 16.4 15.6 17.4L12 18.4 8.4 17.4C5.6 16.4 3.6 13.4 4 9.4Z"/><path ${K} d="M7.6 9.6L10.4 10.6 8 11.6ZM16.4 9.6L13.6 10.6 16 11.6Z"/><path ${K} d="M10.6 13H13.4L12 14.6Z"/><path ${F} d="M9 16.4L10.4 22.8 11 16.8ZM15 16.4L13.6 22.8 13 16.8Z"/>`,
    /* Riese mit geschulterter Keule */
    giant: (F, K) =>
      `<circle ${F} cx="10" cy="4.6" r="3.2"/><path ${F} d="M4 22.6L5 13C5.2 9.6 7.2 8.4 10 8.4S14.8 9.6 15 13L16 22.6H12.4L10 15.4 7.6 22.6Z"/><path ${F} d="M13.6 10.6L19.4 1.6C20.6.6 22.6 1.6 22 3.2L15.6 12.4Z"/><path ${K} d="M8.4 4.2H9.4V5.2H8.4ZM10.8 4.2H11.8V5.2H10.8Z"/>`,
    /* Krallenspuren */
    claws: (F, K) =>
      `<path ${F} d="M4.4 2C6.4 7.4 6.6 14.6 4.6 22 9 15.6 9.6 8.6 4.4 2ZM10.6 1.4C12.6 7.4 12.8 15.4 10.8 22.6 15.4 15.8 15.8 8.2 10.6 1.4ZM16.8 2C18.8 7.4 19 14.6 17 22 21.4 15.6 22 8.6 16.8 2Z"/>`
  },
  /* Wappenbild je Einheit (40-icons.js UICO) */
  ic: {
    nb: { nWL: 'b:bandit|club', nHS: 'b:tree|xbow', nMS: 'x:dagger+bandit', nBR: 'm:horse|club', nSL: 'club+fist' },
    nr: { nFF: 'b:banner|brokensword', nSP: 'r:pole+coin', nAA: 'xbow+coin', nDS: 'x:sword+coin' },
    nk: { nRR: 'm:horse|spear+greathelm', nKN: 'm:horse|pennant', nBK: 'b:tower|spear', nGW: 'greathelm+coin', nWI: 'b:boar|bow' },
    nm: { nWR: 'r:wolf', nHB: 'b:mountain|bear', nTR: 'troll', nSZ: 'saber', nRI: 'giant' }
  },
  /* Fahnen über den Regimentern (44 × 44 wie FLAG) */
  flag: {
    nb: 'M7 7H37L34 15 37 22 33 29 35 36 28 32 22 38 17 31 10 35 11 27 7 22Z',
    nr: 'M7 7H37V34L30 28 26 38 20 30 13 36 11 29 7 33Z',
    nk: 'M7 7H37V36H25L22 41 19 36H7Z',
    nm: 'M9 6C14 8 19 5 24 7S34 5 37 8L35 16 38 24 34 31 36 38 29 35 22 39 15 35 8 38 10 30 6 23 9 15Z'
  },
  /* Zeichen auf Lager-Plakette und Wappen (24 × 24, currentColor) */
  campSym: {
    nb: '<path fill="currentColor" d="M12 1.4C17.2 1.4 20.2 5.8 20.2 11.4V22.6H3.8V11.4C3.8 5.8 6.8 1.4 12 1.4Z"/><path fill="#0008" d="M7.6 9.4H16.4V12.6H7.6ZM6.4 14.2C9.6 15.6 14.4 15.6 17.6 14.2L16.6 17.6 12 19.4 7.4 17.6Z"/>',
    nr: '<path fill="currentColor" d="M10.6 22.6V19.4H9V17.6H15V19.4H13.4V22.6ZM7 16.4H17V14.6H7ZM10.8 14.4V8.6L13.2 7.4V14.4ZM11.6 6.2L14 4.6 14.6 1.4 12.4 3.4Z"/>',
    nk: '<path fill="currentColor" d="M5 22.4V9.8C5 6.4 7.8 4.6 12 4.6S19 6.4 19 9.8V22.4ZM5.6 6.4C3.6 5.4 2.4 3.4 2.4 1.2 4.2 2.6 6 3.4 7.6 4.6ZM18.4 6.4C20.4 5.4 21.6 3.4 21.6 1.2 19.8 2.6 18 3.4 16.4 4.6Z"/><path fill="#0008" d="M6.6 11.6H17.4V13H6.6ZM11.4 13H12.6V21H11.4Z"/>',
    nm: '<path fill="currentColor" d="M4.4 2C6.4 7.4 6.6 14.6 4.6 22 9 15.6 9.6 8.6 4.4 2ZM10.6 1.4C12.6 7.4 12.8 15.4 10.8 22.6 15.4 15.8 15.8 8.2 10.6 1.4ZM16.8 2C18.8 7.4 19 14.6 17 22 21.4 15.6 22 8.6 16.8 2Z"/>'
  },
  /* Wappenfarben: Feld, Zeichen, Rand */
  wap: {
    nb: { f: '#2e3a22', s: '#c8463a', r: '#8a7a54' },
    nr: { f: '#5a2a26', s: '#d8d0c0', r: '#7a7a82' },
    nk: { f: '#1e1a18', s: '#c9a23a', r: '#c9a23a' },
    nm: { f: '#3a3028', s: '#d8c8a8', r: '#6a5a48' }
  },
  /* Lager auf dem Schlachtfeld (40 × 40, wie CAMPO in 41-board.js) */
  camp: {
    /* Räuberlager: Unterstände aus Ästen im Kreis, Feuer, ein geraubter Wagen */
    nb: () =>
      [[10, 12], [30, 12], [8, 26], [32, 26], [20, 31]]
        .map(([x, y]) => `<path d="M${x - 4} ${y + 3}L${x} ${y - 3.4}L${x + 4} ${y + 3}Z" fill="#3c4a2c" stroke="#000" stroke-width=".5"/><path d="M${x} ${y - 3.4}V${y + 3}" stroke="#1e2414" stroke-width=".6"/>`)
        .join('') +
      `<rect x="15.4" y="7.6" width="9" height="5.4" rx=".8" fill="#7a5430" stroke="#000" stroke-width=".5"/><circle cx="16.6" cy="13.4" r="1.4" fill="#2a1e14"/><circle cx="23.2" cy="13.4" r="1.4" fill="#2a1e14"/>` +
      `<circle cx="20" cy="21" r="2.6" fill="#3a2a1a"/><path d="M20 17.6C21.6 19.4 22 20.8 20 22.8 18 20.8 18.4 19.4 20 17.6Z" fill="#f08a2a"/>`,
    /* Söldnerlager: Zelte im Viereck, zerrissene Fahne, Waffenständer */
    nr: () =>
      [[11, 12], [29, 12], [11, 28], [29, 28]]
        .map(([x, y]) => `<path d="M${x - 5} ${y + 3.4}L${x} ${y - 3.6}L${x + 5} ${y + 3.4}Z" fill="#8a8470" stroke="#000" stroke-width=".5"/><path d="M${x - 1.4} ${y + 3.4}L${x} ${y - 1}L${x + 1.4} ${y + 3.4}Z" fill="#3a3428"/>`)
        .join('') +
      `<path d="M14 20H26" stroke="#4a4038" stroke-width="1.2"/>` +
      [16, 19, 22, 25].map(x => `<path d="M${x} 16V24" stroke="#9aa0a8" stroke-width=".9"/>`).join('') +
      `<path d="M30 20V31" stroke="#3b2a18" stroke-width=".8"/><path d="M30 20.4H36L34 22.4 36.4 24.6H30Z" fill="#8a3a2a" stroke="#000" stroke-width=".4"/>`,
    /* Raubritter: Bergfried mit Palisade, Wappen schwarz-gold */
    nk: () =>
      `<circle cx="20" cy="21" r="13.6" fill="none" stroke="#5a4228" stroke-width="2.4" stroke-dasharray="1.6 1"/>` +
      `<rect x="13" y="13" width="14" height="14" fill="#7a746a" stroke="#000" stroke-width=".6"/>` +
      [13, 17, 21, 25].map(x => `<rect x="${x}" y="11.4" width="2" height="2.4" fill="#7a746a" stroke="#000" stroke-width=".4"/>`).join('') +
      `<rect x="16.6" y="17" width="6.8" height="6.8" fill="#1e1a18" stroke="#000" stroke-width=".4"/><path d="M16.6 17H20V20.4H16.6ZM20 20.4H23.4V23.8H20Z" fill="#c9a23a"/>`,
    /* Monsterhöhle: Felsen, Höhleneingang, Knochen */
    nm: () =>
      `<path d="M5 30C4 22 8 12 15 9 22 6 31 9 35 16 38 22 36 30 33 32Z" fill="#6a6258" stroke="#000" stroke-width=".6"/><path d="M14 30C14 24 16.6 20.4 20 20.4S26 24 26 30Z" fill="#1a1612"/>` +
      `<path d="M9 16L13 13 17 15M24 12L29 14 31 19" stroke="#4a443c" stroke-width="1"/>` +
      [[10, 34, 20], [26, 35, -30], [33, 30, 70]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 3} ${y}H${x + 3}" stroke="#e8dcc0" stroke-width="1.1"/><circle cx="${x - 3}" cy="${y}" r=".9" fill="#e8dcc0"/><circle cx="${x + 3}" cy="${y}" r=".9" fill="#e8dcc0"/></g>`).join('')
  },
  /* Porträts der Anführer (40-chrpix.js): Farben je Heer und Züge */
  cpx: {
    nb: { sk: '#c89a76', hr: '#4a3a2a', mt: '#6a6458', cl: '#3c4a2c', fur: '#5a4a30', ac: '#a83a2e', ey: '#c8b060' },
    nr: { sk: '#d0a080', hr: '#5a4a3a', mt: '#8a8a92', cl: '#5a2a26', fur: '#4a3a34', ac: '#d8c8a0', ey: '#4a6a8a' },
    nk: { sk: '#d4a684', hr: '#3a2a1a', mt: '#9a9aa4', cl: '#1e1a18', fur: '#3a3030', ac: '#c9a23a', ey: '#6a4a2a' },
    nm: { sk: '#7a9a5a', hr: '#3a4a2a', mt: '#6a6a5a', cl: '#4a4030', fur: '#5a5048', ac: '#c8b890', ey: '#e0c030' }
  },
  /* Bauteile je Heer (cpxParts: p wird verändert) */
  parts: {
    nb(p) {
      p.body = 'bodyFur';
      p.hat = 'hood';
      p.top = null;
      p.gear = 'sword';
      p.shield = false;
    },
    nr(p) {
      p.body = 'bodyArmor';
      p.hat = 'hat';
      p.top = 'feather';
      p.gear = 'sword';
      p.shield = false;
    },
    nk(p) {
      p.body = 'bodyArmor';
      p.hat = 'helmGreat';
      p.hair = null;
      p.beard = null;
      p.top = null;
      p.gear = 'spear';
      p.shield = true;
    },
    nm(p, role, sex, own) {
      p.body = 'bodyFur';
      p.head = own.giant ? 'headMan' : 'headOrc';
      p.hair = own.giant ? 'hairLong' : null;
      p.beard = own.giant ? 'beardBarb' : null;
      p.hat = null;
      p.top = own.giant ? null : 'trollHair';
      p.gear = 'club';
      p.shield = false;
    }
  },
  /* eigene Züge einzelner Anführer (Schlüssel = Name aus nem): Frau, Haar, Riese; p = Bauteile, die abweichen */
  own: {
    'Schwarzer Jorg': { hr: '#1a1614', p: { beard: 'beardBarb' } },
    'Grete Galgenstrick': { sex: 'w', hr: '#8a3a1a', p: { hat: null, hair: 'hairLong', gear: 'axe' } },
    Rotbart: { hr: '#b83a1a', p: { hat: null, hair: 'hairShort', beard: 'beardBarb', gear: 'hammer' } },
    'Messer-Konz': { hr: '#6a5a3a', cl: '#4a3a2a', p: { hat: 'hat', gear: 'sword' } },
    'Hauptmann Grauwolf': { hr: '#8a8a8a', p: { beard: 'beardBarb' } },
    'Feldwebel Ohnehand': { hr: '#7a7a7a', p: { hat: 'helmZw', top: null, gear: 'axe' } },
    'Ritter Abgeschworen': { p: { hat: 'helmGreat', top: null, shield: true } },
    'Die Witwe vom Pass': { sex: 'w', hr: '#2a2422', cl: '#1e1a1c', p: { hat: 'hood', top: null, gear: 'gun' } },
    'Ritter Kuno': {},
    'Burgvogt Hagen': { hr: '#4a3a2a', p: { hat: 'helmZw', beard: 'beardBarb', shield: false, gear: 'axe' } },
    'Die Herrin von Rabeneck': { sex: 'w', hr: '#1a1614', p: { hat: 'circlet', hair: 'hairLong', shield: false, gear: 'sword' } },
    'Eberhard Eisenzoll': { p: { gear: 'hammer', top: 'feather' } },
    Grauzahn: { sk: '#8a9a7a', hr: '#8a8a7a', p: { top: null } },
    'Der Alte vom Berg': { giant: 1, hr: '#c8c4b8', sk: '#c8a080' },
    Moosbart: { hr: '#4a6a2a' },
    Knochenbrecher: { giant: 1, hr: '#5a3a1a', sk: '#b89070', p: { beard: null } }
  }
};
/* an die Völker-Einträge der neutralen Heere hängen */
for (const f of ['nb', 'nr', 'nk', 'nm']) {
  const V = VOLK[f];
  if (!V) continue;
  Object.assign(V.uico || (V.uico = {}), NBILD.ic[f]);
  V.icons = { ...(V.icons || {}), ...NBILD.icons };
  V.flag = NBILD.flag[f];
  V.campSym = NBILD.campSym[f];
  V.camp = NBILD.camp[f];
  V.cpx = NBILD.cpx[f];
  /* Bauteile des Heeres, danach die eigenen des Anführers (own.p) */
  V.cpxParts = (p, role, sex, own) => (NBILD.parts[f](p, role, sex, own), Object.assign(p, own.p || {}));
}
