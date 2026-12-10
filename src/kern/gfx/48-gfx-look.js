/* Autobattler · Erkennbarkeit der Figuren (Florens, 2.12., 23:08, Multiple-Choice): Rolle an der Silhouette,
   sichtbare Stufe, deutlicheres Volk, klarere Silhouetten. Haken für gfMan und gfFrames (48-gfx-figures).
     Rolle  – Waffen und Bögen größer (LOOK.wsc), damit Speer, Hellebarde, Bogen, Büchse, Axt schon von weitem zu sehen sind.
     Stufe  – Stufe 2: Helmbusch in der Saumfarbe der Seite. Stufe 3: großer goldener Busch, Stirnreif, Umhang mit
              Goldsaum, Figur etwas größer (LOOK.tier).
     Volk   – Gestalt stärker getrennt: Zwerge kleiner, Orks größer, Elfen schlanker (LOOK.folk, ersetzt Werte in GF_FOLK).
   Ohne DOM-Zugriff beim Laden. */
const LOOK = {
  /* Waffengröße je Art; _ = alle übrigen. 10.12. (Florens: „realistischer, aber gleichzeitig gut erkennbar … viel zu große
     waffen“): Klingen, Äxte, Hämmer, Stäbe in Lebensgröße; Bogen und Büchse bleiben etwas größer, damit Schützen erkennbar
     sind. Erkennbar machen jetzt Form und Haltung, nicht die Größe; die dünne Kontur der Waffen kommt aus gfWl/GF_OL_W. */
  wsc: { bow: 1.15, gun: 1.1, xbow: 1.05, pike: 0.86, halb: 0.95, spear: 1.05, sspear: 1.02, lance: 1, sword: 1, axe: 1, hammer: 1, taxe: 1, staff: 1, jav: 1.05, banner: 1, _: 1 },
  /* Haltung: Drehung der Waffe in der rechten Hand (Bogenmaß, + = Spitze nach außen); Stangen bleiben aufrecht */
  wrot: { shield: 0.45, sword: 0.5, axe: 0.6, taxe: 0.5, gun: 0.22, xbow: 0.25, staff: 0.18, jav: 0.12, halb: 0.12, spear: 0.06 },
  /* Stufe: Größe der Figur, Busch (Länge in r), Umhang */
  tier: { 2: { sc: 1.03, pl: 0.55 }, 3: { sc: 1.08, pl: 0.75, cloak: 1, gold: '#e8c04a' } }
};
const gfTier = s => Math.min(3, (U[s.u] && U[s.u].tier) || 1);
/* Teil des Texturschlüssels: Stufe (seltene Einheiten haben ohnehin eigene Bilder) */
const gfLookKey = t => 't' + Math.min(3, (U[t] && U[t].tier) || 1);
const gfLookSc = s => (s.noLook ? 1 : (LOOK.tier[gfTier(s)] || {}).sc || 1);
/* Umhang der Stufe 3: lang, Seitenfarbe, Goldsaum */
function gfLookBack(g, r, s, P, S) {
  /* Anführer neutraler Heere (48-gfx-neutral.js) */
  if (s.lead) return (NGF.hit = 1), gfLeadBack(g, r, s);
  const T = LOOK.tier[gfTier(s)];
  if (!T || !T.cloak || s.noLook) return;
  gfPoly(g, [[-0.7 * r, 0], [0.7 * r, 0], [0.6 * r, 0.95 * r], [0, 1.12 * r], [-0.6 * r, 0.95 * r]], S.dk);
  g.strokeStyle = T.gold;
  g.lineWidth = r * 0.09;
  g.beginPath();
  g.moveTo(-0.62 * r, 0.9 * r);
  g.lineTo(0, 1.06 * r);
  g.lineTo(0.62 * r, 0.9 * r);
  g.stroke();
}
/* Helmbusch: von der Stirn nach hinten; Stufe 3 golden mit Stirnreif */
function gfLookHead(g, r, s, P, S) {
  if (s.lead) return gfLeadHead(g, r, s);
  const T = LOOK.tier[gfTier(s)];
  if (!T || s.noLook) return;
  const col = T.gold || S.tr,
    L = T.pl * r;
  g.lineCap = 'round';
  g.strokeStyle = '#111';
  g.lineWidth = r * 0.34;
  g.beginPath();
  g.moveTo(0, -0.25 * r);
  g.lineTo(0, -0.25 * r + L);
  g.stroke();
  g.strokeStyle = col;
  g.lineWidth = r * 0.22;
  g.stroke();
  if (T.gold) {
    g.strokeStyle = T.gold;
    g.lineWidth = r * 0.07;
    g.beginPath();
    g.arc(0, 0, 0.36 * r, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
  }
}
