/* Autobattler · Wappenbilder der Einheiten, Fahnen, Gegenstands- und Steinbilder (zweiter Teil von 40-icons; die Werkzeuge
   stehen in 40-icons-werkzeug.js, die Motive je Volk in src/inhalt/voelker/<kürzel>/<kürzel>-bilder.js) */
Object.assign(FSH, volkTeil('plakette'));
/* Motiv n je Volk aus den Paketen (Teil wappenmotive) */
const volkMotiv = n => Object.fromEntries(Object.entries(volkTeil('wappenmotive')).filter(([, M]) => M[n] !== undefined).map(([f, M]) => [f, M[n]]));
const UP = {
  /* ---------- Rollenmotive je Volk ---------- */
  sword: volkMotiv('sword'),
  axe: volkMotiv('axe'),
  spear: volkMotiv('spear'),
  pole: volkMotiv('pole'),
  bow: volkMotiv('bow'),
  xbow: volkMotiv('xbow'),
  gun: volkMotiv('gun'),
  shield: volkMotiv('shield'),
  helm: volkMotiv('helm'),
  horse: volkMotiv('horse'),
  staff: volkMotiv('staff'),
  fire: volkMotiv('fire'),
  cannon: volkMotiv('cannon'),
  engine: volkMotiv('engine'),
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
  bAX: 'axe',
  bSH: 'shield',
  bRE: 'm:horse|spear',
  bHU: 'wolf',
  bBA: 'bear',
  bSB: 'k:bear',
  bSC: 'b:staff|skull',
  bGR: 'horn',
  bWU: 'x:axe',
  bHZ: 'm:wolf|spear',
  bBE: 'm:bear|axe',
  bAR: 'horn+skull',
  bKH: 'b:shield|helm',
  bKW: 'k:r:shield',
  /* Dunkelelfen */
  eMY: 'sword',
  eHO: 'b:shield|spear',
  ePE: 'x:spear',
  eTO: 'bow',
  eHI: 'm:horse|spear',
  eAK: 'b:staff|star',
  eAR: 'b:shield|helm',
  eKS: 'centaur',
  eKT: 't:dagger',
  ePG: 'pegasus',
  eHA: 'harpy',
  eSV: 'k:hood',
  eUP: 'k:r:shield',
  /* Zwerge (Kaiserreich der Berge) */
  zHB: 'pole',
  zRA: 'xbow',
  zRW: 'rockets',
  zKA: 'cannon',
  zPR: 'm:horse|pole',
  zMO: 'fist',
  zTK: 'golem',
  zGD: 'helm',
  zDG: 'b:shield|helm',
  zDW: 'dragon',
  zES: 'r:shield',
  zFB: 'rockets+flame',
  zPS: 'b:pavise|xbow',
  zJG: 'k:helm',
  zKK: 'k:cannon',
  zWF: 'gear',
  /* Orden */
  oBW: 'bow',
  oKR: 'boar',
  oHR: 'm:horse|axe',
  oBG: 'pole',
  oHA: 'axe',
  oKP: 'staff',
  oRF: 'b:helm|sword',
  oLS: 'x:spear',
  oPA: 'k:helm',
  oGS: 'k:staff',
  oRO: 'k:m:horse|sword',
  hAD: 'm:falcon',
  hAG: 'k:m:falcon|spear',
  oAR: 'm:boar|xbow',
  oKJ: 'k:m:boar|spear',
  /* Hochelfen */
  hPI: 'pole',
  hAK: 'x:gun',
  hLA: 'm:horse|spear',
  hKG: 'helm',
  hMA: 'b:staff|star',
  hFR: 't:gun',
  hHM: 'k:staff',
  hKA: 'x:pole,gun',
  hKU: 'k:horse',
  hGK: 'r:pole',
  hKD: 'gun+crown',
  hSS: 'k:m:pegasus|gun',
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
Object.keys(UBILD).forEach(t => U[t] && (UICO[t] = UBILD[t]));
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
  /* nur einmal: eigene Marke statt einer Einheiten-ID (bis 10.12. 'ux-bPL' – nach dem Wegfall der Plünderer lief das
     Einfügen bei jedem render() erneut, die Seite wuchs auf Hunderttausende Elemente) */
  if (!host || !host.parentNode || uIconsInit.done) return;
  uIconsInit.done = 1;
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
/* Feldzeichen über einem Regiment als Kriegsbanner (Florens, 10.12., Multiple-Choice „A Kriegsbanner“,
   claude/pixel-menues.md): Stange mit Spitze, Querstange mit Goldknäufen, Tuch in der Armee-Farbe mit Falten,
   Saum in der Randfarbe der Stufe, Schwalbenschwanz mit Fransen; darauf das Rollen-Symbol mit dunklem Umriss
   (bei Kombis Wappen und Zusatz, beim Lager sein Zeichen), Sterne und Element-Punkte. FLAG (Fahnenform je Volk)
   bleibt für andere Stellen erhalten. */
const FLAG = volkTeil('fahne');
for (const f in VOLK) if (VOLK[f].flag) FLAG[f] = VOLK[f].flag;
/* Farbe heller (f > 0) oder dunkler (f < 0) – für Falten und Glanz im Tuch */
const banTon = (c, f) => {
  const n = parseInt(String(c).slice(1), 16);
  if (!/^#[0-9a-f]{6}$/i.test(c)) return c;
  const t = v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => t(v).toString(16).padStart(2, '0')).join('');
};
function bannerSVG(t, side, st, el0) {
  const T = U[t],
    fac = tokFac(T, side),
    rim = T.king ? '#e8c46a' : T.rare ? RIMR : RIM[T.tier] || '#b07a3a',
    ic = armF(side).ic /* Armee-Farbe, 40-armeefarbe.js */,
    fl = armF(side).fl,
    bd = badgeOf(t),
    mi = T.icon ? 'u-' + T.icon : baseOf(t),
    E = T.el || (el0 && EL[el0] ? el0 : '');
  /* Stange mit Spitze, Querstange mit Knäufen */
  let h =
    `<svg viewBox="0 0 40 56"><rect x="18.8" y="2" width="2.4" height="53" fill="#4a2f19"/><rect x="18.8" y="2" width=".8" height="53" fill="#7d5530"/>` +
    `<path d="M19 2l1-2 1 2z" fill="#cdd8e2" stroke="#0f1416" stroke-width=".4"/><rect x="5" y="5" width="30" height="2.6" fill="#4a2f19"/><rect x="5" y="5" width="30" height=".8" fill="#9c6e40"/>` +
    `<circle cx="5" cy="6.3" r="2" fill="${rim}" stroke="#0f1416" stroke-width=".7"/><circle cx="35" cy="6.3" r="2" fill="${rim}" stroke="#0f1416" stroke-width=".7"/>`;
  /* Tuch in eigener Gruppe: weht auf dem Spielfeld (CSS .tk .flg), Takt je Fahne versetzt */
  h += `<g class="flg" style="animation-delay:-${(zufallBild() * 3).toFixed(2)}s">`;
  h += `<path d="M7 7.6H33V38L20 31.5 7 38Z" fill="${fl}" stroke="#0f1416" stroke-width="1"/>`;
  h += `<path d="M12 7.6V35.5M27.5 7.6V35" stroke="${banTon(fl, -0.38)}" stroke-width="2.4" opacity=".55"/><path d="M9.5 7.6V36.5M23 7.6V33" stroke="${banTon(fl, 0.3)}" stroke-width="1.1" opacity=".45"/>`;
  h += `<path d="M8.2 9H31.8V36L20 30.2 8.2 36Z" fill="none" stroke="${rim}" stroke-width="1.2"/>`;
  /* Rollen-Symbol (Florens 5.12., Prio 6 „Klarere Fahnen“: 40-rollen-symbole.js) – das Lager behält sein Zeichen */
  const rs = !T.king && typeof RSYM !== 'undefined' && RSYM[ROLE[t]];
  h += rs
    ? `<svg x="11" y="10.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0f1416" stroke-width="5">${rs}</g><g stroke="${ic}" stroke-width="2.6">${rs}</g></svg>`
    : bd
      ? `<path d="M10 29L30 10" stroke="${rim}" stroke-width="2.2" stroke-linecap="round"/><use href="#${mi}" x="9" y="9.5" width="12" height="12" style="color:${ic}"/><use href="#${bd}" x="19.5" y="17" width="11" height="11" style="color:${ic}"/>`
      : `<use href="#${T.king && FSH[fac] ? 'camp-' + fac : baseOf(t)}" x="11" y="10" width="18" height="18" style="color:${ic};--kb:${fl}"/>`;
  /* Fransen am Schwalbenschwanz */
  h += `<path d="M7 38v2.5M10 36.5v2.5M13 35v2.5M16 33.5v2.5M24 33.5v2.5M27 35v2.5M30 36.5v2.5M33 38v2.5" stroke="${rim}" stroke-width=".9"/>`;
  if (st > 1)
    h += `<text x="20" y="${bd ? 33 : 31}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#e8c46a" stroke="#161d1f" stroke-width="1.5" paint-order="stroke">${sternTxt(st)}</text>`;
  if (E)
    [...new Set(E)].slice(0, 2).forEach((c, i) => {
      h += `<circle cx="${30 - i * 7}" cy="12" r="3.2" fill="${EL[c].c}" stroke="#161d1f" stroke-width=".9"/>`;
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
  /* Magie: Spruchrolle oder Bannstein (42-magie.js) */
  if (typeof id === 'string' && id.startsWith('mg') && typeof magSVG === 'function') return magSVG(id, q);
  const k = id != null && typeof ISPR !== 'undefined' ? ISPR.m[id] : null;
  if (k == null) {
    /* ohne Bild im Sammelbild: Bild aus dem Fundus nach Art und Farbe (40-forgeicons.js), sonst Zeichen */
    const f = id != null && RELI[id] && typeof relFundSVG === 'function' ? relFundSVG(id, RELI[id], q) : null;
    return f || relSym(ic, c, q);
  }
  const sx = (k % ISPR.cols) * 32,
    sy = ((k / ISPR.cols) | 0) * 32;
  return `<svg viewBox="0 0 40 40" class="isp"><rect x="2" y="2" width="36" height="36" fill="#1d2628" stroke="${q ? rarOf(q).c : c}" stroke-width="${q ? 2.2 : 1.6}" stroke-opacity="${q ? 1 : 0.8}"/><svg x="4" y="4" width="32" height="32" style="width:32px;height:32px;overflow:hidden;filter:none" viewBox="${sx} ${sy} 32 32"><image href="css/ui/items.png" width="${ISPR.cols * 32}" height="${ISPR.rows * 32}" style="image-rendering:pixelated"/></svg></svg>`;
};
const relSym = (ic, c, q) =>
    `<svg viewBox="0 0 40 40">${q ? `<circle cx="20" cy="20" r="18.6" fill="none" stroke="${rarOf(q).c}" stroke-width="2.6"/>` : ''}<rect x="5" y="5" width="30" height="30" transform="rotate(45 20 20)" fill="#161d1f" stroke="${c}" stroke-width="2.2"/><use href="#${icRef(ic)}" x="10" y="10" width="20" height="20" style="color:${c}"/></svg>`;
const itemSVG = it =>
    it.type === 'st'
      ? gemSVG(it)
      : it.type === 'gold'
        ? coinSVG(it.v)
        : it.type === 'hero'
          ? heroSVG(it.h)
          : it.type === 'rel'
          ? relSVG(RELI[it.r].ic, RELI[it.r].c, it.r, it.q || 2)
          : '',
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
  return `${q > 6 ? `<circle cx="20" cy="20" r="19.5" fill="${c}" opacity=".35"/><circle cx="20" cy="20" r="19.5" fill="none" stroke="#fff3c4" stroke-width=".8" stroke-dasharray="1.5 2.5"/>` : ''}<polygon points="${oct}" fill="${c}"/><polygon points="13,4 27,4 36,13 29,15 11,15 4,13" fill="#fff" opacity=".5"/><polygon points="4,27 13,36 27,36 36,27 29,25 11,25" fill="#000" opacity=".22"/><path d="M11 15h18v10H11zM13 4l-2 11M27 4l2 11M4 13l7 2M36 13l-7 2M4 27l7-2M36 27l-7-2M13 36l-2-11M27 36l2-11" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/><polygon points="${oct}" fill="none" stroke="#e8c46a" stroke-width="${q > 6 ? 2.4 : 1.8}"/>`;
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
  return `<svg viewBox="0 0 40 40">${st.el ? `<circle cx="20" cy="19" r="19.5" fill="${EL[st.el].c}" opacity=".45"/>` : ''}${q > 3 ? `<rect x="1.5" y=".5" width="37" height="37" fill="${ring}" opacity="${q > 6 ? 0.45 : 0.28}"/>` : ''}<rect x="4" y="3" width="32" height="32" fill="#1d2628" stroke="${ring}" stroke-width="${q > 3 ? 3 : 2.4}"/>${resImg(k, 6, 4, 28)}${q > 3 ? `<text x="20" y="38.5" text-anchor="middle" font-size="9" font-weight="800" font-family="sans-serif" fill="#ffe9a8" stroke="#161d1f" stroke-width="2.2" paint-order="stroke">${q}</text>` : [...Array(q)].map((_, i) => `<circle cx="${20 + (i - (q - 1) / 2) * 6}" cy="36" r="2.2" fill="#ffe9a8" stroke="#161d1f" stroke-width=".8"/>`).join('')}</svg>`;
};
/* veredelte Element-Steine (19-refine.js): ein Punkt je Güte unter dem Stein */
const elPips = st =>
  stQ(st) > 1
    ? [...Array(stQ(st))].map((_, i) => `<circle cx="${20 + (i - (stQ(st) - 1) / 2) * 6}" cy="35" r="2.2" fill="#ffe9a8" stroke="#161d1f" stroke-width=".8"/>`).join('')
    : '';
const gemSVG = st => {
  const c = RES[st.k].c,
    E = RES[st.k].el,
    pk = typeof RSPR === 'undefined' ? null : resKey(st);
  if (pk && E)
    return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.5" fill="${c}" opacity=".35"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="${c}" stroke-width="1.6"/>${resImg(pk, 7, 7, 26)}${elPips(st)}</svg>`;
  if (pk) return gemPix(st, pk);
  if (E)
    return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="${c}"/><circle cx="15" cy="14" r="5" fill="#fff" opacity=".35"/><use href="#ic-${E}" x="11" y="11" width="18" height="18" style="color:${['t', 'v', 'a'].includes(E) ? '#f4ead2' : '#161d1f'}"/>${elPips(st)}</svg>`;
  return `<svg viewBox="0 0 40 40">${st.el ? `<polygon points="20,1 37,11 37,29 20,39 3,29 3,11" fill="${EL[st.el].c}" opacity=".55"/>` : ''}${stoneBody(stQ(st), c)}<text x="20" y="25" text-anchor="middle" font-size="11" font-weight="800" font-family="sans-serif" fill="#0f1416cc">${stName(st).slice(0, 2)}</text>${RES[st.k].el ? '' : stQ(st) > 3 ? `<text x="20" y="36.5" text-anchor="middle" font-size="9" font-weight="800" font-family="sans-serif" fill="#ffe9a8" stroke="#161d1f" stroke-width="2.2" paint-order="stroke">${stQ(st)}</text>` : [...Array(stQ(st))].map((_, i) => `<circle cx="${20 + (i - (stQ(st) - 1) / 2) * 6}" cy="33" r="2.2" fill="#ffe9a8" stroke="#161d1f" stroke-width=".8"/>`).join('')}${(st.n || 1) > 1 ? `<text x="35" y="12" text-anchor="end" font-size="10" font-weight="800" font-family="sans-serif" fill="#fff" stroke="#161d1f" stroke-width="2.5" paint-order="stroke">×${st.n}</text>` : ''}${st.el ? `<circle cx="30" cy="30" r="8" fill="#161d1f" stroke="${EL[st.el].c}" stroke-width="1.5"/><use href="#ic-${st.el}" x="25" y="25" width="10" height="10" style="color:${EL[st.el].c}"/>` : ''}</svg>`;
};
const gem = (st, a, i, sel, off, n, ns) =>
  `<button class="gem${sel ? ' sel' : ''}${off ? ' off' : ''}${isRare(st) ? ' rare' : ''}" data-a="${a}" data-v="${i}" aria-label="${itName(st)}">${itemSVG(st)}${n > 1 || ns > 1 ? `<b class="gct">${ns ? ns + '/' : '×'}${n}</b>` : ''}<small>${st.type === 'rel' ? RELI[st.r].n : stName(st)}</small></button>`;
/* Charakter-Plakette: Rang-Farbe am Rand */
/* id: Kennung des Charakters im Heer – eigenes Porträt je Charakter (40-chrpix-vielfalt.js) */
const chSVG = (c, noPic, id) =>
  `<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" fill="#161d1f" stroke="${['', '#b07a3a', '#d3d9e1', '#e8c46a'][CHR[c].rk]}" stroke-width="3"/>${(!noPic && (crePic(c, 4, 4, 32) || chPix(c, 3, 3, 34, id))) || `<use href="#${CHR[c].ic}" x="9" y="9" width="22" height="22" style="color:#f3e6cf"/>`}</svg>`;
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
