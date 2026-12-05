/* Autobattler · Orks: gezeichnete Teile (Umbau Stufe 4, claude/umbau-stufe-4.md) – Plakette, Fahne, Wappenmotive, Feldlager.
   Lädt nach 40-icons-werkzeug.js: UF, UK, US, UKS (Füllung, Ausstanzung, Strich), hilt, horse, helmBase und die Hilfen für
   Bogen und Armbrust stehen bereit. Motive sind SVG-Stücke im Feld 24 × 24; welche Einheit welches Motiv zeigt, steht
   in UICO (40-icons.js) bzw. am Feld bild der Einheit. Fehlt einem Volk ein Motiv, gilt das der Orks. */
regVolkTeil('or', {
  /* Umriss der Plakette (48 × 48) */
  plakette: 'M24 2.6L42.4 6.8V22C42.4 33.4 34 41.2 24 45.6 14 41.2 5.6 33.4 5.6 22V6.8Z',
  /* Fahne über den Regimentern (44 × 44) */
  fahne: 'M7 7H37V39L22 29.5 7 39Z',
  /* Wappenmotive (40-icons.js, UP) */
  wappenmotive: {
    sword: `<path ${UF} d="M11 15V4L12 1.4 13 4V15Z"/><path ${UF} d="M6.8 14.2H17.2L16.4 16.4H7.6Z"/><rect x="11.1" y="16.4" width="1.8" height="4" ${UF}/><path ${UF} d="M12 19.8L13.6 21.4 12 23 10.4 21.4Z"/>`,
    axe: `<rect x="11.2" y="5" width="1.6" height="18" rx=".8" ${UF}/><path ${UF} d="M12.6 2.6C16 3.4 18 6.6 17.6 12 17.2 15.4 15.2 17.6 12.6 18.6Z"/>`,
    spear: `<rect x="11.3" y="6.4" width="1.4" height="16.6" ${UF}/><path ${UF} d="M12 1L13.8 6.6H10.2Z"/><rect x="8.6" y="7.4" width="6.8" height="1.4" rx=".5" ${UF}/>`,
    pole: `<rect x="11.4" y="7" width="1.2" height="16.5" ${UF}/><path ${UF} d="M11.2 1.4H12.8V8.4H11.2Z"/><path ${UF} d="M12.8 3.6C16.4 3.6 17 6.6 15.6 8.6 14.8 7 14 6.4 12.8 6.4Z"/>`,
    bow: `<path ${US(2.4)} d="M10 .8C15.8 6 15.8 18 10 23.2"/><path ${US(0.7)} d="M10 .8V23.2"/>` + uBowArrow,
    xbow: uXbowBase + uXbowBolt + `<circle cx="12" cy="21" r="2.6" ${US(1.4)}/><path ${US(1.2)} d="M9 21h6"/>`,
    gun: `<path ${UF} d="M8 19L15.6 5.4 18.4 7 10.8 20.6Z"/><path ${UF} d="M8.2 18.4L5.6 22.6 8.6 23.4 10.6 19.8Z"/><rect x="14.8" y="2.6" width="4" height="3" rx="1" transform="rotate(30 16.8 4.1)" ${UF}/>`,
    shield: `<path ${UF} d="M4 3H20V11C20 16.4 16.2 19.8 12 22 7.8 19.8 4 16.4 4 11Z"/><path ${UKS(1.6)} d="M12 5.6V18.4M7 10H17"/>`,
    helm: `<path ${UF} d="M5.6 21V7.4C5.6 5 8.4 4 12 4S18.4 5 18.4 7.4V21Z"/><path ${UKS(1.3)} d="M6.4 11h11.2M12 11V19"/>`,
    horse: horse(
    `<path ${UF} d="M8.6 6.2L4.2 3.4 7 7.6Z"/><path ${UKS(1)} d="M10.6 14.4L16.6 13.4M11 18.4L17.6 17.4"/>`
    ),
    staff: `<rect x="11.3" y="8.4" width="1.4" height="14.6" ${UF}/><path ${US(1.6)} d="M12 9V5.6C12 2.6 17 2.2 17 5.4 17 7.2 15.4 7.8 14.4 7"/>`,
    fire: `<circle cx="12" cy="15" r="7" ${UF}/><path ${US(1.4)} d="M7.2 9.6C7.2 4.6 16.8 4.6 16.8 9.6"/><path ${UF} d="M12 .6C14 2.2 14.4 4 13.2 5.6H10.8C9.6 4 10 2.2 12 .6Z"/>`,
    cannon: `<path ${UF} d="M2 13.2L15.6 6.6 18.8 13 5.2 19.6Z"/><path ${UKS(1)} d="M6.4 11.2L9.4 17.2M10.8 9L13.8 15"/><path ${UF} d="M2 20H20V22.6H2Z"/>`,
    engine: `<path ${US(1.8)} d="M3 22.6H21M6 22.6L12 10 18 22.6"/><path ${US(1.6)} d="M7.4 4.2L18.4 14.4"/><rect x="15.6" y="13.2" width="5" height="4.6" rx=".6" ${UF}/><circle cx="6.6" cy="3.4" r="2" ${UF}/>`
  },
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument */
  /* Orks (Ritterheer): gestreifte Wappenzelte, Holzpalisade vorn, Pferdekoppel, Schildständer */
  feldlager: ({ L, T, ring, fire, yurt, ridge, striped, poly, pagoda }) =>
      ring(30, 17.6, (x, y) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#6b4a2a" ${T}/>`, 0.36) +
      striped(20, 22, 8, '#9a2a2a', '#ece4d2') +
      striped(9.4, 30, 4.6, '#2c4a8a', '#ece4d2', 8) +
      striped(30.6, 30, 4.6, '#2c4a8a', '#ece4d2', 8) +
      `<path d="M25 9H35" stroke="#5a3e22" stroke-width=".8"/><ellipse cx="27.4" cy="11.6" rx="1.3" ry="2.6" fill="#7a5430" ${T}/><ellipse cx="32" cy="11.6" rx="1.3" ry="2.6" fill="#4a3220" ${T}/>` +
      `<path d="M7 9h5.6v2.6C12.6 13.6 11 14.8 9.8 15.4 8.6 14.8 7 13.6 7 11.6Z" fill="#2c4a8a" ${L}/><path d="M9.8 9V15" stroke="#ece4d2" stroke-width=".9"/>` +
      fire(31.6, 19.4, 0.7)
});
