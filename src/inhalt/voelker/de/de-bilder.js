/* Autobattler · Dunkelelfen: gezeichnete Teile (Umbau Stufe 4, claude/umbau-stufe-4.md) – Plakette, Fahne, Wappenmotive, Feldlager.
   Lädt nach 40-icons-werkzeug.js: UF, UK, US, UKS (Füllung, Ausstanzung, Strich), hilt, horse, helmBase und die Hilfen für
   Bogen und Armbrust stehen bereit. Motive sind SVG-Stücke im Feld 24 × 24; welche Einheit welches Motiv zeigt, steht
   in UICO (40-icons.js) bzw. am Feld bild der Einheit. Fehlt einem Volk ein Motiv, gilt das der Orks. */
regVolkTeil('de', {
  /* Umriss der Plakette (48 × 48) */
  plakette: 'M24 1.2L46.4 24 24 46.8 1.6 24Z',
  /* Fahne über den Regimentern (44 × 44) */
  fahne: 'M7 7H37V27L22 42 7 27Z',
  /* Wappenmotive (40-icons.js, UP) */
  wappenmotive: {
    sword: `<path ${UF} d="M12 1.8C14.2 4.8 14.4 9.6 13.2 15H10.8C9.6 9.6 9.8 4.8 12 1.8Z"/>` + hilt(6),
    axe: `<rect x="11.2" y="2" width="1.6" height="20.5" rx=".8" ${UF}/><path ${UF} d="M12.6 5C16.6 3.6 19.8 5.6 19.8 9.2S16.6 14.6 12.6 13.2ZM11.4 5C7.4 3.6 4.2 5.6 4.2 9.2S7.4 14.6 11.4 13.2Z"/>`,
    spear: `<rect x="11.3" y="8" width="1.4" height="13.6" ${UF}/><path ${UF} d="M12 .8C14 3.4 14.1 6 12.9 8.6H11.1C9.9 6 10 3.4 12 .8ZM11.2 21.4L12 23.8 12.8 21.4Z"/>`,
    pole: `<rect x="11.5" y="5" width="1" height="18.5" ${UF}/><path ${UF} d="M12 .4L13.2 5.4H10.8Z"/><rect x="10.8" y="12" width="2.4" height="1" ${UF}/><rect x="10.8" y="17" width="2.4" height="1" ${UF}/>`,
    bow: `<path ${US(2.4)} d="M7.6 2.4C18.6 5 18.6 19 7.6 21.6"/><path ${US(0.7)} d="M7.6 2.4V21.6"/>` + uBowArrow,
    xbow: uXbowBase + uXbowBolt + `<circle cx="12" cy="20.6" r="1.6" ${UF}/>`,
    gun: `<rect x="7" y="9" width="7" height="12.6" rx="3.2" ${UF}/><path ${US(1.6)} d="M10.5 9V6.6L15.4 4"/><path ${UF} d="M15 3.2L19.6.8 19.4 6.8 16 5.6Z"/><path ${UF} d="M19.8 2.2C22.4 2.8 23.4 5 22.2 6.8 21.8 5.2 21 4.4 19.8 4.4Z" opacity=".7"/>`,
    shield: `<circle cx="12" cy="12" r="9.8" ${UF}/><path ${UKS(1.6)} d="M7.6 16.4L12 6.4 16.4 16.4"/>`,
    helm: `<path ${UF} d="M6.4 21C5.8 14 7 6.6 12 6.6S18.2 14 17.6 21H14.6L13 15.4H11L9.4 21Z"/><path ${UF} d="M4.6 7.6C6.8 2.4 17.2 2.4 19.4 7.6 17 5.6 7 5.6 4.6 7.6Z"/><path ${UKS(1)} d="M8 12.6h3M13 12.6h3"/>`,
    horse: horse(`<path ${UF} d="M12.4 4.8C13 1.4 17 .2 20 1.6 17.4 2.2 15.4 3.8 14.6 6.2Z"/>`),
    staff: `<rect x="11.3" y="7.4" width="1.4" height="15.6" ${UF}/><path ${UF} d="M8.4 1.6C6.8 5.4 9 9 12 9S17.2 5.4 15.6 1.6C15.6 4.6 14 6.6 12 6.6S8.4 4.6 8.4 1.6Z"/>`,
    fire: `<path ${UF} d="M6 21C6 15 9 12.4 12 12.4S18 15 18 21Z"/><path ${US(1.6)} d="M12 12.4V8"/><path ${UF} d="M12 .4C15 2.8 15.6 5.6 13.8 8H10.2C8.4 5.6 9 2.8 12 .4Z"/>`,
    cannon: `<path ${UF} d="M2.6 14.6L16.8 6.4 19.2 10.8 5 19Z"/><circle cx="8.4" cy="17.4" r="4.4" ${US(1.8)}/><circle cx="8.4" cy="17.4" r="1.2" ${UF}/>`,
    engine: `<path ${UF} d="M5 23V11H8V8H10.4V11H13.6V8H16V11H19V23Z"/><path ${US(1.8)} d="M12 11L18.6 2.6"/><circle cx="19.6" cy="2.4" r="2" ${UF}/>`
  },
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument.
     Florens, 10.12.: „die Lager der einzelnen Völker noch detailreicher gestalten“ (claude/lager-detail.md) */
  /* Dunkelelfen: Obsidian-Palisade aus Dornen, schwarzer Seidenpavillon mit Spitztürmchen, zwei Zelte, violette
     Feuerbecken, Ständer mit Wurfspeeren, Sklavenkäfig, Spinnen-Banner, Kisten */
  feldlager: ({ L, T, ring, fire, poly, zelt, kiste, staender, fahne }) => {
    const becken = (x, y) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#2a2430" ${T}/><circle cx="${x}" cy="${y}" r="1" fill="#b070ff" class="cfire"/><circle cx="${x}" cy="${y}" r=".45" fill="#f0d8ff"/>`,
      dorn = (x, y, t) => `<path d="M${x} ${y}L${20 + Math.cos(t) * 19.6} ${20 + Math.sin(t) * 19.6}" stroke="#1a161e" stroke-width="1.1" stroke-linecap="round"/>`;
    let o = `<circle cx="20" cy="20" r="17.2" fill="none" stroke="#2a2430" stroke-width="1.4"/>` + ring(24, 17.2, dorn, 0.28);
    o += poly(20, 21.5, 7.4, 8, '#3a2a4a', '#2a1e36', '#b08ad8');
    for (const [x, y] of [[13.6, 18], [26.4, 18], [15.8, 27.4], [24.2, 27.4]]) o += `<path d="M${x} ${y - 1.6}L${x + 1.1} ${y}L${x} ${y + 1.6}L${x - 1.1} ${y}Z" fill="#1a1420" stroke="#b08ad8" stroke-width=".3"/>`;
    o += zelt(9.4, 13.2, 5, 3.6, '#4a3458', '#33243e', -30, '#8a6ab0') + zelt(30.6, 13.2, 5, 3.6, '#4a3458', '#33243e', 30, '#8a6ab0');
    o += becken(8, 22) + becken(32, 22) + becken(14, 33) + becken(26, 33);
    o += staender(9, 29.6, 4, '#c8c0d8', 40);
    o += `<rect x="28.6" y="27.4" width="4.6" height="3.4" fill="none" stroke="#8a8a90" stroke-width=".45"/><path d="M29.7 27.4V30.8M30.9 27.4V30.8M32.1 27.4V30.8" stroke="#8a8a90" stroke-width=".3"/><circle cx="30.3" cy="29.1" r=".55" fill="#c8a080"/><circle cx="31.5" cy="29.4" r=".55" fill="#b89070"/>`;
    o += fahne(33.6, 33.6, '#5a2a7a', 0.9) + kiste(20, 34.2, 2.4, 1.8, '#3a2a38');
    return o;
  }
});
