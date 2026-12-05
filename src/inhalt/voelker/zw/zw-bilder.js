/* Autobattler · Zwerge: gezeichnete Teile (Umbau Stufe 4, claude/umbau-stufe-4.md) – Plakette, Fahne, Wappenmotive, Feldlager.
   Lädt nach 40-icons-werkzeug.js: UF, UK, US, UKS (Füllung, Ausstanzung, Strich), hilt, horse, helmBase und die Hilfen für
   Bogen und Armbrust stehen bereit. Motive sind SVG-Stücke im Feld 24 × 24; welche Einheit welches Motiv zeigt, steht
   in UICO (40-icons.js) bzw. am Feld bild der Einheit. Fehlt einem Volk ein Motiv, gilt das der Orks. */
regVolkTeil('zw', {
  /* Umriss der Plakette (48 × 48) */
  plakette: polyP(8, 21.6, 22.5),
  /* Fahne über den Regimentern (44 × 44) */
  fahne: 'M7 7H37V31H33V35H11V31H7Z',
  /* Wappenmotive (40-icons.js, UP) */
  wappenmotive: {
    sword: `<path ${UF} d="M10.5 15C10.1 9.8 11.4 5.4 15.2 2 14.2 6.2 13.6 10.4 13.5 15Z"/><ellipse cx="12" cy="15.8" rx="3.2" ry="1.2" ${UF}/><rect x="11.1" y="16.6" width="1.8" height="4" ${UF}/><path ${US(0.9)} d="M12 20.6c-1.2 1.2-1.6 2.4-.8 3"/>`,
    axe: `<rect x="11.2" y="2.5" width="1.6" height="20" rx=".8" ${UF}/><path ${UF} d="M12.6 4H15.8C19.6 5.4 20.8 9.4 20.2 13 18.6 14.2 15.8 14.4 12.6 14Z"/><circle cx="10" cy="5" r="1.4" ${UF}/>`,
    spear: `<rect x="11.3" y="7" width="1.4" height="16" ${UF}/><path ${UF} d="M12 1L13.5 5.6 12.6 7.4H11.4L10.5 5.6Z"/><path ${UF} d="M12 7.6C14.6 8.2 15.2 10.8 14 12.4 13.6 10.8 12.8 10 12 9.8 11.2 10 10.4 10.8 10 12.4 8.8 10.8 9.4 8.2 12 7.6Z"/>`,
    pole: `<rect x="11.4" y="4.6" width="1.2" height="18.8" ${UF}/><path ${UF} d="M12.5 1C16.8 2.2 18 5.6 16.4 9.8L12.5 8.8Z"/><path ${UF} d="M11.5 6.4C9 6 8 7.6 8.6 9.6 9.6 8.4 10.4 8.2 11.5 8.4Z"/>`,
    bow: `<path ${US(2.2)} d="M7.6 1.2C17.6 2.8 19 13.6 7.6 22.8"/><path ${US(0.7)} d="M7.6 1.2V22.8"/>` +
      uBowArrow,
    xbow: uXbowBase +
      `<rect x="9.4" y="3" width="5.2" height="5.6" rx=".8" ${UF}/><path ${US(0.9)} d="M9.6 17.2h4.8M9.6 19.2h4.8"/>`,
    gun: `<rect x="11.3" y="11" width="1.4" height="12" ${UF}/><rect x="9.8" y="4.6" width="4.4" height="7.4" rx="1" ${UF}/><path ${US(0.8)} d="M9.8 7.2h4.4M9.8 9.6h4.4"/><path ${UF} d="M12 .2C14 1.8 14.6 3.4 13.4 4.6H10.6C9.4 3.4 10 1.8 12 .2Z"/>`,
    shield: `<rect x="5" y="2.4" width="14" height="19.2" rx="2" ${UF}/><path ${UKS(1)} d="M8 6.4h8M8 10h8M8 13.6h8M8 17.2h8"/>`,
    helm: `<path ${UF} d="M5 17.4C5 11 8 6.6 12 4.2 16 6.6 19 11 19 17.4Z"/><path ${UF} d="M3.4 17.4H20.6L19.6 20H4.4Z"/><path ${UF} d="M12 4.4C10.6 2.6 11 1 12 .4 13 1 13.4 2.6 12 4.4Z"/><path ${UKS(0.9)} d="M7.6 11.4h8.8M6.6 14.4h10.8"/>`,
    horse: horse(
    `<path ${UF} d="M6.6 14C6.2 16 6.8 17.6 8 18.4 7.6 16.8 8 15.4 9 14.2Z"/><circle cx="8" cy="19.2" r="1.4" ${UF}/>`
    ),
    staff: `<rect x="11.3" y="8" width="1.4" height="15" ${UF}/><circle cx="12" cy="5" r="3.8" ${US(1.4)}/><circle cx="8.6" cy="7" r="1.1" ${UF}/><circle cx="15.4" cy="7" r="1.1" ${UF}/><path ${US(1.2)} d="M12 1.2V8.8"/>`,
    fire: `<path ${UF} d="M8.4 22C5.6 22 4.4 19.6 5.6 17.4L10 9.6V5H14V9.6L18.4 17.4C19.6 19.6 18.4 22 15.6 22Z"/><rect x="9" y="2.6" width="6" height="2.4" rx=".8" ${UF}/><circle cx="10.4" cy="17.6" r="1.2" ${UK}/><circle cx="13.8" cy="15.2" r=".9" ${UK}/>`,
    cannon: `<path ${UF} d="M3 15.2L14.4 8.6 16.6 12.6 5.2 19.2Z"/><path ${UF} d="M14 7.4C16.6 4.6 20.4 4.4 22.4 6.4L20.4 8.2 22.6 10.4C21 12.6 18 13 16.4 12.4Z"/><circle cx="20" cy="6.6" r=".8" fill="none"/><circle cx="8.6" cy="17.6" r="4.2" ${US(1.8)}/><path ${US(1)} d="M8.6 13.4V21.8M4.4 17.6H12.8"/>`,
    engine: `<path ${US(1.8)} d="M5 22.6L12 9 19 22.6M7.8 17h8.4"/><path ${US(1.6)} d="M3 6.2L21 11.6"/><path ${US(0.8)} d="M3 6.2V12M21 11.6L21 14.6"/><circle cx="3" cy="13.2" r="1.8" ${UF}/>`
  },
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument */
  /* Zwerge (Kaiserreich der Berge): Pagodenzelte in Lack-Rot und Gold, Lattenzaun, Laternen, Kriegstrommel */
  feldlager: ({ L, T, ring, fire, yurt, ridge, striped, poly, pagoda }) =>
      `<rect x="2.4" y="2.4" width="35.2" height="35.2" fill="none" stroke="#6b4a2a" stroke-width="1.1"/><rect x="2.4" y="2.4" width="35.2" height="35.2" fill="none" stroke="#a07a48" stroke-width=".5" stroke-dasharray=".6 1.4"/>` +
      `<rect x="16" y="1" width="8" height="3" fill="#7f5a3a"/>` +
      pagoda(20, 22, 15, '#a3302a', '#d9a63c') +
      pagoda(9.6, 31, 7.4, '#8c2a24', '#d9a63c') +
      pagoda(30.4, 31, 7.4, '#8c2a24', '#d9a63c') +
      `<circle cx="15" cy="4.6" r="1.3" fill="#d8402c" ${T}/><circle cx="25" cy="4.6" r="1.3" fill="#d8402c" ${T}/><circle cx="15" cy="4.6" r=".5" fill="#ffd66a"/><circle cx="25" cy="4.6" r=".5" fill="#ffd66a"/>` +
      `<circle cx="30" cy="11" r="2.8" fill="#7a3a22" ${L}/><circle cx="30" cy="11" r="2" fill="#d8c49a" ${T}/>` +
      fire(10, 11, 0.8)
});
