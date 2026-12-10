/* Autobattler · Barbaren: gezeichnete Teile (Umbau Stufe 4, claude/umbau-stufe-4.md) – Plakette, Fahne, Wappenmotive, Feldlager.
   Lädt nach 40-icons-werkzeug.js: UF, UK, US, UKS (Füllung, Ausstanzung, Strich), hilt, horse, helmBase und die Hilfen für
   Bogen und Armbrust stehen bereit. Motive sind SVG-Stücke im Feld 24 × 24; welche Einheit welches Motiv zeigt, steht
   in UICO (40-icons.js) bzw. am Feld bild der Einheit. Fehlt einem Volk ein Motiv, gilt das der Orks. */
regVolkTeil('ba', {
  /* Umriss der Plakette (48 × 48) */
  plakette: jagP(),
  /* Fahne über den Regimentern (44 × 44) */
  fahne: 'M7 7H37V30L34 33.5 31 30 28 34 25 30 22 34 19 30 16 34 13 30 10 33.5 7 30Z',
  /* Wappenmotive (40-icons.js, UP) */
  wappenmotive: {
    sword: `<path ${UF} d="M10.2 15V5.4L14 2.4V15Z"/>` + hilt(7.6),
    axe: `<rect x="11.2" y="3" width="1.6" height="19.5" rx=".8" ${UF}/><path ${UF} d="M12.6 4.2C16.2 3.6 19.8 5.4 20.3 9.6 19.9 12.8 17.6 14.4 15 15L14 11.8 12.6 10.6Z"/>`,
    spear: `<rect x="11.3" y="7" width="1.4" height="16" ${UF}/><path ${UF} d="M12 .8L14.6 7.6 12.9 6.9 13.7 9.2 12 8.3 10.3 9.2 11.1 6.9 9.4 7.6Z"/>`,
    pole: `<rect x="11.3" y="4" width="1.4" height="19" ${UF}/><path ${UF} d="M12.6 2C17 3.2 18 7.4 15.8 11L12.6 10Z"/>`,
    bow: `<path ${US(2.2)} d="M9 4.2C16.4 6.4 16.4 17.6 9 19.8"/><path ${US(1.4)} d="M9 4.2L7.4 2.8M9 19.8L7.4 21.2"/><path ${US(0.7)} d="M9 4.2V19.8"/>` +
      uBowArrow,
    xbow: uXbowBase + uXbowBolt + `<path ${UF} d="M9 16L12 14.6 15 16 12 17.6Z"/>`,
    gun: `<rect x="5" y="9" width="12" height="11" rx="3.2" ${UF}/><path ${US(1)} d="M5.6 12.4h10.8M5.6 16.6h10.8"/><path ${US(1.2)} d="M11 9C11 6 13.6 5 15.6 3.6"/><path ${UF} d="M16.4 1.2L17.4 3.2 19.6 3 18 4.6 18.8 6.8 16.8 5.6 15 6.6 15.6 4.4Z"/>`,
    shield: `<circle cx="12" cy="12" r="9.6" ${UF}/><circle cx="12" cy="12" r="6.4" ${UKS(1)}/><circle cx="12" cy="12" r="2.4" ${UK}/>`,
    helm: helmBase +
    `<path ${UF} d="M6.6 11.4C3.4 10.6 2.2 6.8 2.8 3.4 4.4 6.6 6.2 8 8.8 8.6ZM17.4 11.4C20.6 10.6 21.8 6.8 21.2 3.4 19.6 6.6 17.8 8 15.2 8.6Z"/><rect x="11.2" y="11" width="1.6" height="6" ${UK}/>`,
    horse: horse(`<path ${UF} d="M16.2 10.4L19.6 9.4 17.4 12.2 20.6 13 17.8 14.6 20.4 16.6 18.4 17Z"/>`),
    staff: `<rect x="11.3" y="6" width="1.4" height="17" ${UF}/><path ${US(1.3)} d="M12 6.6L8.4 2.4M12 6.6L15.6 2.4M10 4.4L8 5M14 4.4L16 5"/><path ${UF} d="M12 9.4L9.4 13.4 10.2 9.4ZM12 9.4L14.6 13.4 13.8 9.4Z"/>`,
    fire: `<rect x="11.2" y="10" width="1.6" height="13" rx=".6" ${UF}/><path ${UF} d="M12 .6C15.6 3.6 16.8 7 14.6 10.6H9.4C7.2 7 8.4 3.6 12 .6Z"/><path ${UF} opacity=".5" d="M8.6 8.4C6.4 7 6.4 4.8 7.6 3.4 8 5 8.8 6 10 6.4Z"/>`,
    cannon: `<path ${UF} d="M2.6 14.6L16.8 6.4 19.2 10.8 5 19Z"/><circle cx="8.4" cy="17.4" r="4.4" ${US(1.8)}/><circle cx="8.4" cy="17.4" r="1.2" ${UF}/>`,
    engine: `<path ${US(2.2)} d="M12 23V12M12 12L6 3.4M12 12L18 3.4"/><path ${US(1)} d="M6 3.4C8 8 16 8 18 3.4"/><circle cx="12" cy="7.2" r="2.6" ${UF}/>`
  },
  /* Armeelager auf dem Feld, Draufsicht 40 × 40 (41-board.js, CAMPO); die Hilfen kommen als Argument.
     Florens, 10.12.: „die Lager der einzelnen Völker noch detailreicher gestalten“ (claude/lager-detail.md) */
  /* Barbaren: Pfahlring mit Schädeln und Tor nach vorn, große Jurte mit Rauchloch und Fellen, zwei kleine Jurten,
     Feuergrube mit Spieß und Braten, Knochentotem, Gerbrahmen mit Haut, Hackklotz mit Äxten, Felle und Fässer */
  feldlager: ({ L, T, ring, fire, yurt, fass, pfahl, fell, rauch, stein }) => {
    const sk = (x, y) => `<circle cx="${x}" cy="${y}" r=".85" fill="#e8dcbf" ${T}/><circle cx="${x - 0.3}" cy="${y - 0.1}" r=".2" fill="#222"/><circle cx="${x + 0.3}" cy="${y - 0.1}" r=".2" fill="#222"/>`;
    let o = ring(30, 17.9, (x, y) => pfahl(x, y, 0.95), 0.3);
    o += ring(30, 17.9, (x, y, t) => (Math.round(t * 10) % 4 === 0 ? sk(x, y) : ''), 0.3);
    o += yurt(20, 23.4, 7.2, '#9a7650', '#7a5a38') + fell(14.6, 21.4, 0.8, '#6a4a30', 30) + fell(25.6, 25.8, 0.8, '#c8b490', -20);
    o += yurt(9.2, 28, 4.4, '#8b6a45', '#6c5034') + yurt(30.8, 28, 4.4, '#8b6a45', '#6c5034') + rauch(20, 23.4, 0.9);
    o += fire(28.6, 12.4) + `<path d="M25.8 12.4H31.4" stroke="#5a3a1a" stroke-width=".55"/><ellipse cx="28.6" cy="12.4" rx="1.5" ry=".8" fill="#8a4a2a" ${T}/>`;
    o += `<circle cx="11" cy="12.6" r="1.4" fill="#5a3e22" ${T}/><path d="M9 11C8 9.6 8.4 8.4 9.2 8M13 11C14 9.6 13.6 8.4 12.8 8" stroke="#e8dcbf" stroke-width=".7" fill="none"/>` + sk(11, 11.2);
    o += `<rect x="14.2" y="30.6" width="4.4" height="3.2" fill="none" stroke="#5a3a1a" stroke-width=".5"/><rect x="14.8" y="31.1" width="3.2" height="2.2" fill="#c8a878" stroke="#000" stroke-width=".2"/>`;
    o += `<circle cx="24.6" cy="31.6" r="1.3" fill="#7a5530" ${T}/><path d="M24 30.4l-1.4-1.4M25.4 30.6l1.2-1.6" stroke="#5a3e22" stroke-width=".45"/><path d="M22.2 28.6l.9-.3-.3.9ZM26.8 28.8l-.9-.2.4.9Z" fill="#c9c2b4" stroke="#000" stroke-width=".15"/>`;
    o += fell(6.4, 19.6, 0.75, '#5a3e2a', 70) + fass(33.4, 18.6, 0.9) + fass(32, 21, 0.9) + stein(7.6, 23.6, 0.7);
    return o;
  }
});
