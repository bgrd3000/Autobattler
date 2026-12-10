/* Autobattler · Hochelfen: gezeichnete Teile (Umbau Stufe 4, claude/umbau-stufe-4.md) – Plakette, Fahne, Wappenmotive, Feldlager.
   Lädt nach 40-icons-werkzeug.js: UF, UK, US, UKS (Füllung, Ausstanzung, Strich), hilt, horse, helmBase und die Hilfen für
   Bogen und Armbrust stehen bereit. Motive sind SVG-Stücke im Feld 24 × 24; welche Einheit welches Motiv zeigt, steht
   in UICO (40-icons.js) bzw. am Feld bild der Einheit. Fehlt einem Volk ein Motiv, gilt das der Orks. */
regVolkTeil('he', {
  /* Umriss der Plakette (48 × 48) */
  plakette: 'M24 1.4C34.4 8.2 42.8 16.4 42.8 27.4 42.8 38.4 34.4 46.4 24 46.4 13.6 46.4 5.2 38.4 5.2 27.4 5.2 16.4 13.6 8.2 24 1.4Z',
  /* Fahne über den Regimentern (44 × 44) */
  fahne: 'M7 7H37V26C37 34.5 30.5 40 22 40 13.5 40 7 34.5 7 26Z',
  /* Wappenmotive (40-icons.js, UP) */
  wappenmotive: {
    sword: `<path ${UF} d="M11.5 15V2.6L12 .8 12.5 2.6V15Z"/><path ${US(1)} d="M9 14.4C9 17.6 15 17.6 15 14.4"/><rect x="11.2" y="15" width="1.6" height="5" ${UF}/><circle cx="12" cy="21.2" r="1.3" ${UF}/>`,
    axe: `<rect x="11.2" y="3.4" width="1.6" height="19.4" rx=".8" ${UF}/><path ${UF} d="M12.6 6C15.6 6 17.6 7.8 17.6 10.4S15.6 14.6 12.6 14.6Z"/><path ${UF} d="M11.2 3.6L12 .6 12.8 3.6ZM11.2 8H8.4L11.2 10Z"/>`,
    spear: `<rect x="11.3" y="7.4" width="1.4" height="15.6" ${UF}/><path ${UF} d="M12 .6L13.4 4.8H15.8L13 8H11L8.2 4.8H10.6Z"/>`,
    pole: `<rect x="11.55" y="4" width=".9" height="19.6" ${UF}/><path ${UF} d="M12 .2L13.1 4.6H10.9Z"/><path ${US(0.8)} d="M10.4 6.4h3.2"/>`,
    bow: `<path ${US(2)} d="M7.6 2.4C14.4 2.4 11.6 9.4 16.4 12 11.6 14.6 14.4 21.6 7.6 21.6"/><path ${US(0.7)} d="M7.6 2.4V21.6"/>` +
      uBowArrow,
    xbow: uXbowBase + `<path ${US(1.2)} d="M12 5V12"/><path ${UF} d="M12 .2L13.8 3.2 12 6.2 10.2 3.2Z"/>`,
    gun: `<rect x="11.3" y="1" width="1.4" height="13.6" rx=".4" ${UF}/><path ${UF} d="M10.6 13.6H13.4L14.8 22.8H10.2Z"/><rect x="13.2" y="11" width="2.4" height="1.6" ${UF}/><circle cx="12" cy="1.4" r="1.2" ${UF}/>`,
    shield: `<ellipse cx="12" cy="12" rx="7.6" ry="10.2" ${UF}/><path ${UK} d="M12 6.2L13.4 10.6 18 10.6 14.3 13.3 15.7 17.8 12 15 8.3 17.8 9.7 13.3 6 10.6 10.6 10.6Z"/>`,
    helm: `<path ${UF} d="M7.2 15.6C7.2 11 9.2 8.2 12 8.2S16.8 11 16.8 15.6Z"/><path ${UF} d="M2.4 15.4C6 18.4 18 18.4 21.6 15.4 21 18.8 3 18.8 2.4 15.4Z"/><path ${UF} d="M12 8.4C11.4 5 13.4 2 17.6 1.2 15.4 3 15 5.6 15.2 8.4 14 7.6 13 7.6 12 8.4Z"/>`,
    horse: horse(
    `<path ${UF} d="M13.4 5.2C12.8 2.6 13.8 .8 15.6.4 15 1.8 15.2 3.4 16 4.6 16.4 2.8 17.6 1.6 19.2 1.4 17.8 2.8 17.4 4.6 17.8 6.4Z"/><path ${UKS(0.8)} d="M6.8 10.6L10.4 9"/>`
    ),
    staff: `<rect x="11.3" y="8" width="1.4" height="15" ${UF}/><path ${UF} d="M12 0L14.2 4.4 12 8.8 9.8 4.4Z"/><path ${US(0.8)} opacity=".5" d="M7.6 4.4h8.8M12 .8V8"/>`,
    fire: `<circle cx="11" cy="15" r="7" ${UF}/><rect x="13.8" y="6.4" width="3" height="3" rx=".6" transform="rotate(40 15.3 7.9)" ${UF}/><path ${US(1.1)} d="M16.6 6.4C17.4 4.6 18.8 4 20 4.4"/><path ${UF} d="M21 1.6L21.6 3.4 23.4 3.4 22 4.6 22.6 6.4 21 5.2 19.4 6.4 20 4.6 18.6 3.4 20.4 3.4Z"/>`,
    cannon: `<path ${UF} d="M2.6 15.4L19.6 6.6 20.8 9 3.8 17.8Z"/><circle cx="7" cy="18" r="3.8" ${US(1.6)}/><circle cx="15" cy="18" r="3.8" ${US(1.6)}/><path ${US(1.4)} d="M7 18H15"/>`,
    engine: `<path ${UF} d="M4.6 22.6L6.4 13.2C6.6 10.4 9 8.6 12 8.6S17.4 10.4 17.6 13.2L19.4 22.6Z"/><ellipse cx="12" cy="8.8" rx="5.8" ry="2" ${UF}/><circle cx="13.4" cy="3" r="2.2" ${UF}/><path ${UKS(0.9)} d="M6 17.6h12"/>`
  },
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument.
     Florens, 10.12.: „die Lager der einzelnen Völker noch detailreicher gestalten“ (claude/lager-detail.md) */
  /* Hochelfen: Hecke statt Pfähle, weißer Sechseckpavillon mit blauem Saum und Sternmosaik, zwei kleine Pavillons,
     Magierturm mit leuchtendem Kristall, Pikenständer in Reih und Glied, Kanone mit Pulverfässern, Brunnen, Rosenbeet */
  feldlager: ({ L, T, ring, fire, poly, fass, staender, stein }) => {
    let o = `<circle cx="20" cy="20" r="18" fill="none" stroke="#3a6a32" stroke-width="2.4" stroke-dasharray="20 3.2"/><circle cx="20" cy="20" r="18" fill="none" stroke="#5a8a4a" stroke-width="1" stroke-dasharray="1 1.4"/>`;
    o += poly(20, 22, 7.4, 6, '#ece9e0', '#cfd8e6', '#2a5aa8') + poly(9.4, 28, 3.8, 6, '#ece9e0', '#cfd8e6', '#2a5aa8') + poly(30.6, 28, 3.8, 6, '#ece9e0', '#cfd8e6', '#2a5aa8');
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3;
      o += `<circle cx="${20 + Math.cos(a) * 3.4}" cy="${22 + Math.sin(a) * 3.4}" r=".45" fill="#e8c04a"/>`;
    }
    o += `<circle cx="9" cy="11" r="2.6" fill="#d8d4c8" ${L}/><circle cx="9" cy="11" r="1.6" fill="#ece9e0" ${T}/><path d="M9 9.2l.9 1.8-.9 1.8-.9-1.8Z" fill="#8fd8ff" stroke="#fff" stroke-width=".2"/><circle cx="9" cy="11" r="3.4" fill="none" stroke="#8fd8ff" stroke-width=".3" opacity=".7" class="cfire"/>`;
    o += staender(30, 12.8, 5, '#d8dce8') + staender(30, 16.2, 5, '#d8dce8');
    o += `<rect x="12.6" y="33" width="2" height="1.2" fill="#3b3b40" ${T}/><path d="M12.6 33.6L6.6 33.6" stroke="#3b3b40" stroke-width="1.3" stroke-linecap="round"/><circle cx="13.6" cy="32.4" r=".9" fill="#6b4a2a" ${T}/><circle cx="13.6" cy="34.8" r=".9" fill="#6b4a2a" ${T}/>`;
    o += fass(17, 33.2, 0.8) + fass(18.6, 34.4, 0.8);
    o += `<circle cx="27" cy="33.4" r="1.8" fill="#a5a296" ${T}/><circle cx="27" cy="33.4" r="1.1" fill="#4a7ab0"/>`;
    for (const [x, y] of [[31.6, 32.6], [32.8, 33.8], [31.4, 34.6]]) o += `<circle cx="${x}" cy="${y}" r=".6" fill="#c8324a" ${T}/>`;
    return o;
  }
});
