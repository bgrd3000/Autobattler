/* Autobattler · Rollen-Symbole (Florens 5.12., Ideenliste Prio 5 – MC: „Ein Symbol je Rolle“; Orte: wie bisher,
   Einheitenkarte, Draft). Je feiner Rolle aus RL (18-roles.js) ein eigenes Linien-Symbol im Stil von RTYP (40-icons.js).
   RTYP (7 grobe Gruppen) bleibt für die Schlacht-Logik und die Gruppen im Rüsten.
   rolSVG(t)  → Symbol der Rolle der Einheit t (ohne feste Rolle: grobe Gruppe wie bisher)
   rolLeg()   → Legende aller Rollen (Regeln)
   Neue Rolle: Eintrag in RL und hier in RSYM (Pfade auf 24 × 24, nur Linien – Farbe/Strich kommen aus .rty).
   In den Menüs zeigt css/skin-pixel.css statt der Linien das Pixelbild css/ui-px/rol-<rolle>.png (Klasse r-<rolle>,
   erzeugt von tools/pixel-ui.py, Tafel ROL); die Fahnen auf dem Feld zeichnen weiter RSYM. */
const RSYM = {
  /* Schild mit Mittelgrat: hält die Linie */
  linie: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/><path d="M12 6v12"/>',
  /* Turmschild mit Querband und Buckel: schweres Fußvolk */
  schwer: '<path d="M6 3h12v11c0 3.5-3 6-6 7.5-3-1.5-6-4-6-7.5z"/><path d="M6 9.5h12"/><circle cx="12" cy="9.5" r="1.6"/>',
  /* drei Spitzen dicht an dicht: die Horde */
  horde: '<path d="M2.5 20l3.5-8 3.5 8M8.5 18l3.5-10 3.5 10M14.5 20l3.5-8 3.5 8"/>',
  /* zwei Speere: gegen Reiterei */
  speere: '<path d="M8 22V7M16 22V7M8 2l-2.5 5h5zM16 2l-2.5 5h5z"/>',
  /* Viereck, Speere nach allen Seiten: Karree */
  karree: '<path d="M7.5 7.5h9v9h-9z"/><path d="M12 7.5V2M12 16.5V22M7.5 12H2M16.5 12H22"/>',
  /* Bogen mit Pfeil: Schützen */
  schuetzen: '<path d="M7 3c7 3 7 15 0 18M7 3v18M4 12h15M16 9l3 3-3 3"/>',
  /* schräger Wurf aus lockerer Ordnung: Plänkler */
  plaenkler: '<path d="M4 20L17 7M13 6h5v5"/><circle cx="6" cy="9" r="1.6"/><circle cx="15" cy="18" r="1.6"/>',
  /* Hufeisen mit Fahrtlinien: leichte Reiterei */
  leicht: '<path d="M10 20v-7a4.5 4.5 0 0 1 9 0v7M8 20h4M17 20h4"/><path d="M2 9h5M3.5 13h4M2 17h5"/>',
  /* Hufeisen mit eingelegter Lanze: schwere Reiterei */
  reiter: '<path d="M7 21v-7a5 5 0 0 1 10 0v7M4.5 21h5M14.5 21h5"/><path d="M3 3l9 9M3 3h3.5M3 3v3.5"/>',
  /* Schwingen im Flug: Flieger */
  flieger: '<path d="M2 6c4 .5 7.5 3 10 7.5C14.5 9 18 6.5 22 6"/><path d="M5 12c2.6.4 5 2 7 5.5 2-3.5 4.4-5.1 7-5.5"/>',
  /* Geschütz auf Rad: Artillerie */
  artillerie: '<circle cx="9" cy="17" r="3.2"/><path d="M8 13.5L19.5 7l1.8 3L11 16"/>',
  /* Klauenspuren: Ungeheuer */
  monster: '<path d="M6 4c2.5 6 2.5 11 0 16M12 3c2.5 6 2.5 12 0 18M18 4c2.5 6 2.5 11 0 16"/>',
  /* Stab mit Stern: Magier und Unterstützer */
  magier: '<path d="M6 22L15 8"/><path d="M17 2l1.2 2.8L21 6l-2.8 1.2L17 10l-1.2-2.8L13 6l2.8-1.2z"/>'
};
const rolSym = (r, n) => `<svg class="rty r-${r}" viewBox="0 0 24 24" aria-label="${n}"><title>${n}</title>${RSYM[r]}</svg>`;
function rolSVG(t) {
  const r = ROLE[t];
  if (RSYM[r] && RL[r]) return rolSym(r, RL[r].n);
  return typeof rtypSVG === 'function' && U[t] ? rtypSVG(roleOf({ t })) : '';
}
const rolLeg = () => Object.keys(RL).filter(r => RSYM[r]).map(r => `<span>${rolSym(r, RL[r].n)}${RL[r].n}</span>`).join('');
