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
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument.
     Florens, 10.12.: „die Lager der einzelnen Völker noch detailreicher gestalten“ (claude/lager-detail.md) */
  /* Orks (Ritterheer): Palisade aus Stämmen, gestreifter Hauptpavillon mit Wimpeln, zwei Rundzelte, Turnierbahn mit
     Planke, Wappenschilde am Ständer, Keilerpferch mit Tränke, Lanzenständer, Feuer mit Kessel */
  feldlager: ({ L, T, ring, fire, striped, fass, pfahl, staender, fahne, kessel }) => {
    let o = ring(30, 18, (x, y) => pfahl(x, y, 1.05, '#7a5530'), 0.3);
    o += striped(20, 21, 7, '#b8322a', '#ece4d2') + striped(8.6, 27.6, 3.8, '#2c4a8a', '#ece4d2', 10) + striped(31.4, 27.6, 3.8, '#2c4a8a', '#ece4d2', 10);
    for (const [x, y] of [[20, 14.6], [8.6, 24.4], [31.4, 24.4]]) o += fahne(x, y, '#e8c04a', 0.6);
    o += `<rect x="23.6" y="9.4" width="10" height="2" fill="#c8a878" ${T}/><path d="M23.6 10.4H33.6" stroke="#b8322a" stroke-width=".5" stroke-dasharray="1 1"/>`;
    for (const [x, c] of [[7, '#2c4a8a'], [10, '#b8322a'], [13, '#e8c04a']]) o += `<path d="M${x - 1.1} 9.6h2.2v1.4c0 1.1-.8 1.8-1.1 2-.3-.2-1.1-.9-1.1-2Z" fill="${c}" ${T}/>`;
    o += `<path d="M5.8 8.6H14.2" stroke="#5a3a1a" stroke-width=".5"/>`;
    o += `<rect x="13" y="30.4" width="6" height="4" fill="#8a6a40" opacity=".55" stroke="#5a3a1a" stroke-width=".45"/><ellipse cx="14.8" cy="32.2" rx="1.3" ry=".8" fill="#5a3a2a" ${T}/><ellipse cx="17.2" cy="32.6" rx="1.3" ry=".8" fill="#6a4632" ${T}/><rect x="19.6" y="31" width="1" height="2.8" fill="#4a7ab0" ${T}/>`;
    o += staender(27, 33.2, 3, '#d8d0c0', -10) + kessel(10, 17.6, '#8a6a3a') + fass(30.4, 16.4, 0.9) + fass(32.4, 17.6, 0.9);
    return o;
  }
});
