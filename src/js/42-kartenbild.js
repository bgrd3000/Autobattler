/* Autobattler · Kartenbild der Feldzugskarte (Florens, 3.12., 09:07: „Da bei der Auswahl nichts anderes rechnet, kann der
   Kartenausschnitt sehr detailreich und animiert sein. Ähnlich viele Details wie die Schlachtfelder, nur in anderem
   Maßstab.“). Doc: claude/feldzugkarte.md
   Malt nur den Ausschnitt der Kartenwahl (data-v am <canvas class="fzcv">), fein und bewegt; Namen, Weg und Kreuze liegen
   als SVG darüber (42-feldzugkarte.js). Die Welt selbst (Gebiete, Flüsse, Seen, Orte, Straßen) steht in 42-weltkarte.js.
   - Standbild (kbBuild): Boden je Bildpunktblock mit Relief (Licht von links oben), Küste, Flüsse mit Ufer, Seen mit
     Schilf, Straßen, Felder um die Dörfer, Wald Baum für Baum mit Schatten, Gebirge mit Graten und Schnee, Hügel, Felsen,
     Gras, Blumen, Sumpf, Dünen, Kakteen, Oasen, Vulkane, Lava, tote Bäume, Dörfer aus Häusern mit Kirche und Mühle, Burgen
     mit Mauern und Türmen, das Lager des eigenen Heeres. Gemalt wird in Häppchen (KBQ.rows Zeilen je Bild), damit das
     Fenster sofort steht; bis dahin liegt das grobe Weltbild darunter.
   - Bewegung (kbFrame, höchstens KBQ.fps Bilder/s): Glitzern auf Meer und Seen, Strömung in den Flüssen, ziehende
     Wolken mit Schatten, Rauch aus Schornsteinen und Vulkanen, Mühlenflügel, wehende Fahnen, glühende Lava, Vögel,
     Lagerfeuer, schaukelnde Boote. Bei „Bewegung reduzieren“ nur das Standbild.
   - Das Standbild wird je Ausschnitt einmal gemalt (KB.key) und bei jedem Neuzeichnen des Fensters wiederverwendet.
   Neues Zeichen: Pinsel in KBD, Platz in kbScatter; neue Bewegung: Liste in KB.an, Zeichnen in kbFrame. */

const KBQ = { res: 2 /* Bildpunkte je CSS-Pixel, mindestens (sonst Gerätepixel) */, maxW: 1500, rows: 40, fps: 30, step: 0.24 /* Raster der Zeichen */ };
const KB = { key: '', st: null, y: 0, done: false, an: null, raf: 0, last: 0, img: null, imgUrl: '' };
/* Haken für andere Module (33-welt-*, 42-welt-bild.js): key – Teil des Bild-Schlüssels (ändert er sich, wird neu gemalt);
   tint(T) – Farben je Landschaft eintragen (T[k] = [r,g,b], Schleier und Grenze); ort(o) – Zustand eines Orts
   ({ s: 'pl' geplündert | 'bef' befreit | '', fl: Fahnenfarbe }); stat(L, P) – Zeichen ins Standbild (L-Einträge wie in
   kbScatter, P = Weltpunkt → Bildpunkt); anim(ctx, t) – bewegte Zeichen je Bild */
const KBH = { key: [], tint: [], ort: [], stat: [], anim: [], fog: [], skip: [] };
/* fog(F) – verhüllte Landschaften eintragen (F[k] = 1, Nebel); skip(x, y) – Zeichen an diesem Weltpunkt weglassen */
const kbOrt = o => KBH.ort.reduce((a, f) => a || f(o), null) || { s: '', fl: null };
const kbOk = () => {
  if (KB.ok != null) return KB.ok;
  try {
    const c = typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null;
    KB.ok = !!(c && c.getContext && c.getContext('2d') && c.getContext('2d').createImageData);
  } catch (e) {
    KB.ok = false;
  }
  return KB.ok;
};
const kbRM = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Höhe für das Relief: Gebirge im Norden und Vulkane im Süden hoch, Küsten flach */
function kbHeight(x, y, B) {
  let h = fzNoise(x / 2.4 + 3, y / 2.4 + 8) * 0.8 + fzN1(x * 1.3, y * 1.3) * 0.2;
  if (B.k === 'winter') h += 0.6 * fzNoise(x / 1.6 + 20, y / 1.6 + 5);
  if (B.k === 'asche') h += 0.35 * fzNoise(x / 1.3 + 9, y / 1.3);
  if (B.k === 'steppe' || B.k === 'wueste') h *= 0.6;
  return h;
}
/* ── Pinsel (Pixelstil: ganze Bildpunkte) ── */
const kbR = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
};
const kbC = (g, x, y, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(Math.round(x), Math.round(y), Math.max(1, r), 0, 7);
  g.fill();
};
const kbShadow = (g, x, y, rx, ry) => {
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.beginPath();
  g.ellipse(Math.round(x + rx * 0.35), Math.round(y), Math.max(1, rx), Math.max(1, ry), 0, 0, 7);
  g.fill();
};
const KBD = {
  baum(g, x, y, u, c) {
    const s = u * 0.32;
    kbShadow(g, x, y + s * 0.4, s * 1.1, s * 0.45);
    kbR(g, x - s * 0.12, y - s * 0.3, s * 0.24, s * 0.7, '#4a331c');
    kbC(g, x, y - s * 0.75, s * 0.85, c[0]);
    kbC(g, x - s * 0.35, y - s * 0.55, s * 0.55, c[0]);
    kbC(g, x + s * 0.35, y - s * 0.6, s * 0.55, c[0]);
    kbC(g, x - s * 0.2, y - s * 1, s * 0.45, c[1]);
    kbC(g, x - s * 0.35, y - s * 1.15, s * 0.18, c[2] || c[1]);
  },
  tanne(g, x, y, u, c, snow) {
    const s = u * 0.34;
    kbShadow(g, x, y + s * 0.3, s * 0.8, s * 0.3);
    kbR(g, x - s * 0.1, y - s * 0.2, s * 0.2, s * 0.5, '#3a2a18');
    for (let i = 0; i < 3; i++) {
      const w = s * (0.75 - i * 0.18),
        top = y - s * (0.55 + i * 0.5);
      g.fillStyle = c[0];
      g.beginPath();
      g.moveTo(x, top - s * 0.5);
      g.lineTo(x + w, top + s * 0.25);
      g.lineTo(x - w, top + s * 0.25);
      g.fill();
      g.fillStyle = c[1];
      g.beginPath();
      g.moveTo(x, top - s * 0.5);
      g.lineTo(x - w, top + s * 0.25);
      g.lineTo(x - w * 0.2, top + s * 0.25);
      g.fill();
      if (snow) kbR(g, x - w * 0.5, top - s * 0.05, w * 0.6, s * 0.12, '#eef4f6');
    }
  },
  busch(g, x, y, u, c) {
    const s = u * 0.16;
    kbShadow(g, x, y + s * 0.3, s * 1.1, s * 0.4);
    kbC(g, x, y - s * 0.3, s, c[0]);
    kbC(g, x - s * 0.3, y - s * 0.6, s * 0.5, c[1]);
  },
  fels(g, x, y, u, c) {
    const s = u * (0.12 + fzHash(x, y) * 0.12);
    kbShadow(g, x, y + s * 0.3, s * 1.2, s * 0.4);
    g.fillStyle = c ? c[0] : '#7d7a74';
    g.beginPath();
    g.moveTo(x - s, y + s * 0.3);
    g.lineTo(x - s * 0.6, y - s * 0.6);
    g.lineTo(x + s * 0.4, y - s * 0.8);
    g.lineTo(x + s, y + s * 0.3);
    g.fill();
    kbR(g, x - s * 0.5, y - s * 0.6, s * 0.6, s * 0.25, c ? c[1] : '#a5a29b');
  },
  gras(g, x, y, u, c) {
    const s = u * 0.12;
    g.strokeStyle = c;
    g.lineWidth = Math.max(1, s * 0.35);
    g.beginPath();
    for (const d of [-1, 0, 1]) {
      g.moveTo(Math.round(x + d * s * 0.6), Math.round(y));
      g.lineTo(Math.round(x + d * s * 0.9), Math.round(y - s * (1.4 - Math.abs(d) * 0.4)));
    }
    g.stroke();
  },
  blume(g, x, y, u, c) {
    const s = Math.max(1, u * 0.06);
    kbR(g, x, y, s, s, c);
    kbR(g, x + s * 2, y + s, s, s, c);
  },
  berg(g, x, y, u, k, snow, col) {
    const w = u * (1 + k * 1.4),
      h = u * (1.2 + k * 1.8);
    col = col || ['#9aa3a6', '#6b7376', '#4a5154'];
    kbShadow(g, x + w * 0.2, y, w * 1.05, u * 0.3);
    g.fillStyle = col[1];
    g.beginPath();
    g.moveTo(x - w, y);
    g.lineTo(x - w * 0.1, y - h);
    g.lineTo(x + w * 0.15, y - h * 0.92);
    g.lineTo(x + w, y);
    g.fill();
    g.fillStyle = col[0];
    g.beginPath();
    g.moveTo(x - w, y);
    g.lineTo(x - w * 0.1, y - h);
    g.lineTo(x - w * 0.05, y - h * 0.4);
    g.lineTo(x + w * 0.1, y);
    g.fill();
    g.strokeStyle = col[2];
    g.lineWidth = Math.max(1, u * 0.05);
    g.beginPath();
    g.moveTo(x - w * 0.1, y - h);
    g.lineTo(x - w * 0.05, y - h * 0.55);
    g.lineTo(x + w * 0.2, y - h * 0.3);
    g.moveTo(x - w * 0.45, y - h * 0.5);
    g.lineTo(x - w * 0.3, y - h * 0.25);
    g.stroke();
    if (snow) {
      g.fillStyle = '#f4f8fa';
      g.beginPath();
      g.moveTo(x - w * 0.1, y - h);
      g.lineTo(x + w * 0.2, y - h * 0.68);
      g.lineTo(x + w * 0.05, y - h * 0.72);
      g.lineTo(x - w * 0.12, y - h * 0.6);
      g.lineTo(x - w * 0.3, y - h * 0.7);
      g.lineTo(x - w * 0.42, y - h * 0.62);
      g.fill();
      g.fillStyle = '#c9d6dc';
      g.beginPath();
      g.moveTo(x - w * 0.1, y - h);
      g.lineTo(x + w * 0.2, y - h * 0.68);
      g.lineTo(x + w * 0.05, y - h * 0.72);
      g.fill();
    }
  },
  huegel(g, x, y, u) {
    const w = u * 0.9;
    g.fillStyle = 'rgba(255,255,230,0.16)';
    g.beginPath();
    g.ellipse(x - w * 0.15, y - u * 0.12, w * 0.75, u * 0.32, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.beginPath();
    g.ellipse(x + w * 0.2, y - u * 0.05, w * 0.6, u * 0.25, 0, Math.PI * 1.5, Math.PI * 2.2);
    g.fill();
  },
  schilf(g, x, y, u) {
    g.strokeStyle = '#2f3b22';
    g.lineWidth = Math.max(1, u * 0.04);
    g.beginPath();
    for (const d of [-0.12, -0.04, 0.05, 0.13]) {
      g.moveTo(Math.round(x + d * u), Math.round(y));
      g.lineTo(Math.round(x + d * u * 1.5), Math.round(y - u * (0.3 + Math.abs(d))));
    }
    g.stroke();
    kbR(g, x - u * 0.03, y - u * 0.34, u * 0.05, u * 0.09, '#5a3a1f');
  },
  pfuetze(g, x, y, u) {
    g.fillStyle = '#34514a';
    g.beginPath();
    g.ellipse(Math.round(x), Math.round(y), u * 0.32, u * 0.14, 0, 0, 7);
    g.fill();
    kbR(g, x - u * 0.12, y - u * 0.05, u * 0.1, u * 0.03, '#6f9088');
  },
  duene(g, x, y, u) {
    const w = u * 0.8;
    g.fillStyle = '#c9a868';
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.2, y - u * 0.45, x + w * 0.4, y);
    g.fill();
    g.fillStyle = '#f2dfae';
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.45, y - u * 0.4, x - w * 0.1, y - u * 0.2);
    g.lineTo(x - w * 0.3, y);
    g.fill();
  },
  kaktus(g, x, y, u) {
    const s = u * 0.22;
    kbShadow(g, x, y, s * 0.6, s * 0.2);
    kbR(g, x - s * 0.15, y - s * 1.3, s * 0.3, s * 1.3, '#4f7a3a');
    kbR(g, x - s * 0.55, y - s * 0.9, s * 0.25, s * 0.5, '#4f7a3a');
    kbR(g, x + s * 0.3, y - s * 1.05, s * 0.25, s * 0.55, '#4f7a3a');
    kbR(g, x - s * 0.15, y - s * 1.3, s * 0.1, s * 1.3, '#6f9a52');
  },
  palme(g, x, y, u) {
    const s = u * 0.4;
    kbShadow(g, x + s * 0.4, y, s * 0.7, s * 0.2);
    g.strokeStyle = '#7a5530';
    g.lineWidth = Math.max(1, s * 0.15);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + s * 0.25, y - s * 0.6, x + s * 0.1, y - s * 1.2);
    g.stroke();
    g.strokeStyle = '#3f7a2e';
    g.lineWidth = Math.max(1, s * 0.16);
    g.beginPath();
    for (const a of [-2.8, -2.2, -1.5, -0.9, -0.3]) {
      g.moveTo(x + s * 0.1, y - s * 1.2);
      g.quadraticCurveTo(x + s * 0.1 + Math.cos(a) * s * 0.4, y - s * 1.4 + Math.sin(a) * s * 0.2, x + s * 0.1 + Math.cos(a) * s * 0.75, y - s * 1.1 + Math.sin(a) * s * 0.3 + s * 0.25);
    }
    g.stroke();
  },
  totbaum(g, x, y, u) {
    const s = u * 0.3;
    g.strokeStyle = '#1b1412';
    g.lineWidth = Math.max(1, s * 0.12);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - s);
    g.moveTo(x, y - s * 0.55);
    g.lineTo(x + s * 0.35, y - s * 0.95);
    g.moveTo(x, y - s * 0.7);
    g.lineTo(x - s * 0.3, y - s * 1.05);
    g.stroke();
  },
  vulkan(g, x, y, u, k) {
    KBD.berg(g, x, y, u, k, false, ['#5a4842', '#3a2d29', '#241b19']);
    const h = u * (1.2 + k * 1.8),
      w = u * (1 + k * 1.4);
    kbR(g, x - w * 0.22, y - h * 0.95, w * 0.32, u * 0.14, '#ff8a2a');
    g.strokeStyle = '#ff6a1acc';
    g.lineWidth = Math.max(1, u * 0.08);
    g.beginPath();
    g.moveTo(x - w * 0.05, y - h * 0.9);
    g.quadraticCurveTo(x + w * 0.15, y - h * 0.5, x + w * 0.05, y - h * 0.1);
    g.stroke();
  },
  haus(g, x, y, u, roof, big) {
    const s = u * (big ? 0.34 : 0.26);
    kbShadow(g, x + s * 0.2, y + s * 0.15, s * 0.9, s * 0.3);
    kbR(g, x - s * 0.6, y - s * 0.6, s * 1.2, s * 0.7, '#d9c7a0');
    kbR(g, x + s * 0.1, y - s * 0.6, s * 0.5, s * 0.7, '#b8a67f');
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(x - s * 0.75, y - s * 0.55);
    g.lineTo(x - s * 0.2, y - s * 1.15);
    g.lineTo(x + s * 0.35, y - s * 1.15);
    g.lineTo(x + s * 0.75, y - s * 0.55);
    g.fill();
    kbR(g, x - s * 0.2, y - s * 1.15, s * 0.55, s * 0.12, 'rgba(255,255,255,0.18)');
    kbR(g, x - s * 0.15, y - s * 0.25, s * 0.25, s * 0.35, '#4a3020');
    kbR(g, x - s * 0.5, y - s * 0.45, s * 0.2, s * 0.15, '#f3d98a');
    kbR(g, x + s * 0.35, y - s * 1.3, s * 0.15, s * 0.35, '#5a4a40');
    return [x + s * 0.42, y - s * 1.35];
  },
  kirche(g, x, y, u) {
    const s = u * 0.32;
    kbShadow(g, x + s * 0.3, y + s * 0.1, s * 1.2, s * 0.35);
    kbR(g, x - s * 0.8, y - s * 0.7, s * 1.3, s * 0.8, '#cfc4ae');
    g.fillStyle = '#5a4a5a';
    g.beginPath();
    g.moveTo(x - s * 0.9, y - s * 0.65);
    g.lineTo(x - s * 0.15, y - s * 1.2);
    g.lineTo(x + s * 0.6, y - s * 0.65);
    g.fill();
    kbR(g, x + s * 0.45, y - s * 1.6, s * 0.45, s * 1.7, '#bdb29b');
    g.fillStyle = '#4a3a4a';
    g.beginPath();
    g.moveTo(x + s * 0.4, y - s * 1.6);
    g.lineTo(x + s * 0.67, y - s * 2.3);
    g.lineTo(x + s * 0.95, y - s * 1.6);
    g.fill();
    kbR(g, x + s * 0.6, y - s * 1.3, s * 0.15, s * 0.2, '#2a2020');
  },
  muehle(g, x, y, u) {
    const s = u * 0.3;
    kbShadow(g, x + s * 0.2, y + s * 0.1, s * 0.7, s * 0.25);
    g.fillStyle = '#d6c7a6';
    g.beginPath();
    g.moveTo(x - s * 0.45, y);
    g.lineTo(x - s * 0.3, y - s * 1.2);
    g.lineTo(x + s * 0.3, y - s * 1.2);
    g.lineTo(x + s * 0.45, y);
    g.fill();
    kbR(g, x - s * 0.35, y - s * 1.45, s * 0.7, s * 0.3, '#7a4a2a');
    return [x, y - s * 1.3, s * 1.1];
  },
  burg(g, x, y, u) {
    const s = u * 0.42;
    kbShadow(g, x + s * 0.3, y + s * 0.2, s * 2.1, s * 0.6);
    kbR(g, x - s * 1.6, y - s * 0.9, s * 3.2, s * 1, '#8f8a83');
    kbR(g, x + s * 0.4, y - s * 0.9, s * 1.2, s * 1, '#77726b');
    for (let i = -1.6; i < 1.6; i += 0.4) kbR(g, x + i * s, y - s * 1.05, s * 0.22, s * 0.18, '#8f8a83');
    for (const dx of [-1.8, 1.25]) {
      kbR(g, x + dx * s, y - s * 1.6, s * 0.6, s * 1.7, '#7d7871');
      kbR(g, x + dx * s + s * 0.35, y - s * 1.6, s * 0.25, s * 1.7, '#66615b');
      for (let i = 0; i < 3; i++) kbR(g, x + dx * s + i * s * 0.22, y - s * 1.78, s * 0.14, s * 0.18, '#7d7871');
    }
    kbR(g, x - s * 0.4, y - s * 2.2, s * 0.8, s * 1.4, '#8a857e');
    kbR(g, x + s * 0.1, y - s * 2.2, s * 0.3, s * 1.4, '#6e6963');
    g.fillStyle = '#5a3a3a';
    g.beginPath();
    g.moveTo(x - s * 0.5, y - s * 2.2);
    g.lineTo(x, y - s * 2.8);
    g.lineTo(x + s * 0.5, y - s * 2.2);
    g.fill();
    kbR(g, x - s * 0.22, y - s * 0.45, s * 0.44, s * 0.55, '#2a2420');
    kbR(g, x - s * 0.15, y - s * 1.8, s * 0.12, s * 0.22, '#f3d98a');
    return [x, y - s * 2.8, s];
  },
  /* geplünderter Ort: verkohlte Mauern, eingestürztes Dach; rauch = 0 ohne Rauch */
  ruine(g, x, y, u, rauch) {
    const s = u * 0.26;
    kbShadow(g, x + s * 0.2, y + s * 0.15, s * 0.9, s * 0.3);
    kbR(g, x - s * 0.6, y - s * 0.45, s * 0.35, s * 0.55, '#6a5a4a');
    kbR(g, x + s * 0.15, y - s * 0.6, s * 0.45, s * 0.7, '#5a4a3c');
    kbR(g, x - s * 0.25, y - s * 0.2, s * 0.4, s * 0.3, '#3a2e26');
    kbR(g, x - s * 0.55, y - s * 0.5, s * 0.25, s * 0.08, '#1e1814');
    kbR(g, x + s * 0.2, y - s * 0.65, s * 0.35, s * 0.08, '#1e1814');
    kbR(g, x - s * 0.1, y + s * 0.02, s * 0.5, s * 0.1, '#2a2420');
    return rauch === 0 ? null : { sm: [x, y - s * 0.6, 0.9, fzHash(x, y) * 6] };
  },
  /* Fahnenmast (Farbe des Herrn oder des eigenen Heeres) */
  mast(g, x, y, u, c) {
    return { fl: [x, y, u * 0.42, c] };
  },
  zelt(g, x, y, u, c) {
    const s = u * 0.22;
    kbShadow(g, x + s * 0.3, y, s, s * 0.3);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - s, y);
    g.lineTo(x, y - s * 1.1);
    g.lineTo(x + s, y);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.moveTo(x, y - s * 1.1);
    g.lineTo(x + s, y);
    g.lineTo(x + s * 0.1, y);
    g.fill();
  },
  feld(g, x, y, u, c, rot) {
    const w = u * (0.8 + fzHash(x, 1) * 0.6),
      h = u * (0.5 + fzHash(y, 2) * 0.4);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(rot);
    g.fillStyle = c;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.14)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = -w / 2 + 2; i < w / 2; i += Math.max(2, u * 0.1)) {
      g.moveTo(Math.round(i), -h / 2);
      g.lineTo(Math.round(i), h / 2);
    }
    g.stroke();
    g.strokeStyle = 'rgba(60,40,20,0.35)';
    g.strokeRect(-w / 2, -h / 2, w, h);
    g.restore();
  }
};
/* ── Standbild ── */
function kbParse(el) {
  const v = (el.dataset.v || '').split(' ').map(Number),
    c = (el.dataset.cur || '').split(',').map(Number);
  return { V: { x: v[0], y: v[1], w: v[2], h: v[3] }, cur: c.length === 2 && !isNaN(c[0]) ? c : null };
}
function kbBegin(V, cur, W, H) {
  const st = document.createElement('canvas');
  st.width = W;
  st.height = H;
  const g = st.getContext('2d');
  g.imageSmoothingEnabled = false;
  Object.assign(KB, { st, g, V, cur, W, H, u: W / V.w, y: 0, done: false, img: g.createImageData(W, H), an: { glitz: [], smoke: [], mills: [], flags: [], lava: [], boats: [], fire: null } });
  KB.tint = {};
  KBH.tint.forEach(f => f(KB.tint));
  KB.fog = {};
  KBH.fog.forEach(f => f(KB.fog));
}
/* Boden: KBQ.rows Zeilen (in 2er-Blöcken) je Aufruf */
function kbGroundStep() {
  const { V, W, H, u, img } = KB,
    D = img.data,
    end = Math.min(H, KB.y + KBQ.rows),
    e = 0.12;
  for (let py = KB.y; py < end; py += 2)
    for (let px = 0; px < W; px += 2) {
      const x = V.x + (px + 1) / u,
        y = V.y + (py + 1) / u,
        B = fzBioM(x, y);
      let c = fzGround(x, y, B);
      if (B.k !== '~') {
        /* Relief: Licht von links oben */
        const h0 = kbHeight(x, y, B),
          h1 = kbHeight(x - e, y - e, B),
          sh = Math.max(-0.28, Math.min(0.28, (h1 - h0) * 6));
        c = c.map(v => v * (1 - sh));
        /* Körnung je Bildpunkt */
        const f = (fzHash(px, py) - 0.5) * 10;
        c = c.map(v => v + f);
        /* Reiche: Schleier in der Farbe des Herrn, Grenzlinie zum Nachbarn */
        const T = KB.fog[B.k] ? null : KB.tint[B.k];
        if (T) c = c.map((v, j) => v * 0.86 + T[j] * 0.14);
        if (KB.fog[B.k]) c = c.map((v, j) => v * 0.3 + [196, 200, 206][j] * 0.7);
        else if (B.m < 0.13 && B.k2 !== '~' && (T || KB.tint[B.k2])) {
          const T2 = T || KB.tint[B.k2];
          c = c.map((v, j) => v * 0.35 + T2[j] * 0.45);
        }
      } else if (B.m > 0.5 && fzHash(px >> 2, py >> 2) < 0.02) KB.an.glitz.push([px, py, fzHash(px, py, 5) * 6.28]);
      for (let dy = 0; dy < 2 && py + dy < H; dy++)
        for (let dx = 0; dx < 2 && px + dx < W; dx++) {
          const o = ((py + dy) * W + px + dx) * 4;
          D[o] = c[0];
          D[o + 1] = c[1];
          D[o + 2] = c[2];
          D[o + 3] = 255;
        }
    }
  KB.y = end;
  if (KB.y >= H) {
    KB.g.putImageData(img, 0, 0);
    kbDetails();
    KB.done = true;
  }
}
const kbIn = (x, y, m = 1.5) => x > KB.V.x - m && x < KB.V.x + KB.V.w + m && y > KB.V.y - m && y < KB.V.y + KB.V.h + m;
const kbP = (x, y) => [(x - KB.V.x) * KB.u, (y - KB.V.y) * KB.u];
function kbDetails() {
  const { g, u } = KB;
  /* Seen */
  for (const [cx, cy, a, b] of WELT.see) {
    if (!kbIn(cx, cy, a + 2)) continue;
    const [x, y] = kbP(cx, cy);
    g.fillStyle = '#cdbf8e';
    g.beginPath();
    g.ellipse(x, y, (a + 0.3) * u, (b + 0.3) * u, 0, 0, 7);
    g.fill();
    g.fillStyle = '#2f5a6a';
    g.beginPath();
    g.ellipse(x, y, a * u, b * u, 0, 0, 7);
    g.fill();
    g.fillStyle = '#477a88';
    g.beginPath();
    g.ellipse(x - a * u * 0.15, y - b * u * 0.2, a * u * 0.7, b * u * 0.55, 0, 0, 7);
    g.fill();
    for (let j = 0; j < 14; j++) {
      const t = (j / 14) * 6.28,
        rx = x + Math.cos(t) * a * u * 1.02,
        ry = y + Math.sin(t) * b * u * 1.02;
      if (fzHash(cx, j) < 0.6) KBD.schilf(g, rx, ry, u);
      KB.an.glitz.push([x + Math.cos(t * 1.7) * a * u * 0.5, y + Math.sin(t * 2.3) * b * u * 0.5, t]);
    }
    for (let j = 0; j < 4; j++) kbC(g, x + (fzHash(cx, j, 1) - 0.5) * a * u * 1.3, y + (fzHash(cy, j, 2) - 0.5) * b * u * 1.2, u * 0.08, '#4f7a3a');
    if (a > 2) KB.an.boats.push([x + a * u * 0.2, y + b * u * 0.1]);
  }
  /* Flüsse mit Ufer */
  FZFL = FZFL || WELT.fluss.map(fzFlussPts);
  KB.an.fl = [];
  FZFL.forEach(P => {
    const Q = P.filter(([x, y]) => kbIn(x, y, 3)).map(([x, y]) => kbP(x, y));
    if (Q.length < 2) return;
    for (const [w, c] of [
      [0.62, '#5a6a3a'],
      [0.46, '#2e5566'],
      [0.24, '#3f7383']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = u * w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    KB.an.fl.push(Q);
  });
  /* Straßen */
  g.setLineDash([]);
  for (const [a, b] of fzWege()) {
    if (!kbIn(a.x, a.y, 16) && !kbIn(b.x, b.y, 16)) continue;
    const mx = (a.x + b.x) / 2 + (fzHash(a.x, b.y) - 0.5) * 3,
      my = (a.y + b.y) / 2 + (fzHash(b.x, a.y) - 0.5) * 3,
      [x0, y0] = kbP(a.x, a.y),
      [x1, y1] = kbP(mx, my),
      [x2, y2] = kbP(b.x, b.y);
    for (const [w, c] of [
      [0.22, '#6b5532'],
      [0.13, '#b09466']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = u * w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x1, y1, x2, y2);
      g.stroke();
    }
  }
  /* Felder um die Dörfer */
  for (const o of fzOrte()) {
    if (o.t !== 'dorf' || !kbIn(o.x, o.y, 3) || ['winter', 'asche', 'wueste'].includes(o.k)) continue;
    for (let j = 0; j < 7; j++) {
      const a = fzHash(o.x, j, 21) * 6.28,
        r = 1.4 + fzHash(o.y, j, 22) * 1.6,
        x = o.x + Math.cos(a) * r,
        y = o.y + Math.sin(a) * r * 0.8;
      if (fzWasser(x, y, 0.5) || fzBio(x, y) !== o.k) continue;
      const [px, py] = kbP(x, y);
      KBD.feld(g, px, py, u, ['#c9b05a', '#9aa848', '#b78a4a', '#7f9a3e', '#d8c07a'][j % 5], (fzHash(o.x, j) - 0.5) * 0.8);
    }
  }
  /* Lava im Aschenland */
  for (let j = 0; j < 22; j++) {
    let x = 40 + fzHash(j, 71) * 30,
      y = 82 + fzHash(j, 72) * 16;
    if (!kbIn(x, y, 4) || fzBio(x, y) !== 'asche') continue;
    const L = [kbP(x, y)];
    for (let s = 0; s < 10; s++) {
      x += (fzHash(j, s, 73) - 0.5) * 1.4;
      y += (fzHash(j, s, 74) - 0.3) * 1;
      L.push(kbP(x, y));
    }
    g.strokeStyle = '#2a1a14';
    g.lineWidth = u * 0.2;
    g.beginPath();
    L.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.stroke();
    KB.an.lava.push(L);
  }
  kbScatter();
}
/* Zeichen streuen, von oben nach unten malen */
function kbScatter() {
  const { g, u, V } = KB,
    L = [],
    st = KBQ.step,
    near = (x, y, r) => fzOrte().some(o => Math.abs(o.x - x) < r && Math.abs(o.y - y) < r * 0.8);
  for (let y = Math.floor(V.y) - 1; y < V.y + V.h + 2; y += st)
    for (let x = Math.floor(V.x) - 1; x < V.x + V.w + 1; x += st) {
      const jx = x + (fzHash(x, y, 1) - 0.5) * st,
        jy = y + (fzHash(x, y, 2) - 0.5) * st,
        B = fzBioM(jx, jy);
      if (B.k === '~' || (B.k2 === '~' && B.m < 0.6) || fzWasser(jx, jy, 0.35)) continue;
      const r = fzHash(x, y, 3),
        f = fzNoise(jx / 3.2 + 50, jy / 3.2),
        mtn = fzNoise(jx / 2.6 + 20, jy / 2.6 + 5),
        town = near(jx, jy, 2.2),
        k = B.k,
        add = (...a) => L.push([jy, ...a, jx]);
      if (k === 'winter') {
        if (mtn > 0.5 && r < 0.2 && !town) add('berg', (mtn - 0.5) * 1.4, true);
        else if (jy > 12 && f > 0.52 && r < 0.6 && !town) add('tanne', ['#2d4a38', '#3f6450'], true);
        else if (r < 0.05) add('fels', ['#9aa5aa', '#e8eef0']);
      } else if (k === 'herbst') {
        if (f > 0.48 && r < 0.85 && !town) add('baum', [['#9a4a22', '#c9702e', '#e3a050'], ['#7a3420', '#b0542a', '#d07a3a'], ['#b8882a', '#d9b048', '#f0d070'], ['#5e4222', '#86603a', '#a88050']][Math.floor(r * 40) % 4]);
        else if (mtn > 0.66 && r < 0.2) add('huegel');
        else if (r < 0.08) add('gras', '#7a5a2a');
        else if (r < 0.1) add('fels');
      } else if (k === 'heide') {
        if (f > 0.52 && r < 0.75 && !town) add('tanne', ['#22362a', '#30493a']);
        else if (mtn < 0.4 && r < 0.4) add(r < 0.16 ? 'pfuetze' : 'schilf');
        else if (r < 0.16) add('busch', ['#4a5a36', '#62744a']);
        else if (r < 0.22) add('blume', '#a67fb0');
      } else if (k === '') {
        if (f > 0.54 && r < 0.88 && !town) add('baum', r < 0.45 ? ['#2a5220', '#3f7030', '#6a9a48'] : ['#33602a', '#4e8236', '#7aa852']);
        else if (mtn > 0.68 && r < 0.25) add('huegel');
        else if (r < 0.08) add('busch', ['#3f6a2a', '#5a8a3a']);
        else if (r < 0.14) add('blume', r < 0.11 ? '#f2e08a' : '#ffffff');
        else if (r < 0.2) add('gras', '#4a7a2a');
      } else if (k === 'bluete') {
        if (f > 0.58 && r < 0.7 && !town) add('baum', r < 0.35 ? ['#c47a9a', '#e3a6bf', '#f6d2df'] : ['#d8d6c8', '#f1f0e4', '#ffffff']);
        else if (r < 0.4) add('blume', ['#e7a0b8', '#f2e08a', '#ffffff', '#c46a8a', '#b48ad8'][Math.floor(r * 100) % 5]);
        else if (r < 0.46) add('busch', ['#5a8a3a', '#7aa84a']);
      } else if (k === 'steppe') {
        if (r < 0.3) add('gras', r < 0.15 ? '#8a7a3a' : '#a89a4a');
        else if (mtn > 0.65 && r < 0.4) add('huegel');
        else if (f > 0.72 && r < 0.5 && !town) add('baum', ['#5e6e30', '#7a8a40', '#9aa858']);
        else if (r < 0.34) add('fels', ['#9a8a6a', '#c0b090']);
      } else if (k === 'wueste') {
        if (mtn > 0.62 && r < 0.12) add('berg', 0.15, false, ['#c99d5d', '#9c7444', '#7a5634']);
        else if (r < 0.28) add('duene');
        else if (fzWasser(jx, jy, 2.4) && r < 0.6) add('palme');
        else if (r < 0.31) add('kaktus');
        else if (r < 0.34) add('fels', ['#b0885a', '#d8b888']);
      } else if (k === 'asche') {
        if (mtn > 0.6 && r < 0.08 && !town) add('vulkan', (mtn - 0.6) * 2);
        else if (r < 0.12) add('totbaum');
        else if (r < 0.2) add('fels', ['#3a302c', '#5a4c46']);
      }
    }
  /* Orte */
  for (const o of fzOrte()) {
    if (!kbIn(o.x, o.y, 2)) continue;
    const st = kbOrt(o);
    if (o.t === 'burg') L.push([o.y, st.s === 'pl' ? 'ruine' : 'burg', o.x, st.fl]);
    else {
      for (let h = 0; h < 7; h++) {
        const x = o.x + (fzHash(o.x, h, 1) - 0.5) * 1.8,
          y = o.y + (fzHash(o.y, h, 2) - 0.5) * 1.2;
        if (st.s === 'pl') L.push([y, 'ruine', x, h < 2 ? null : 0]);
        else L.push([y, h === 0 ? 'kirche' : h === 6 && !['winter', 'asche'].includes(o.k) ? 'muehle' : 'haus', x, ['#9a3a2a', '#6b4a3a', '#8a5a2a', '#5a5a6a', '#7a3020'][h % 5]]);
      }
      if (st.fl) L.push([o.y + 0.7, 'mast', o.x + 1, st.fl]);
    }
  }
  /* Lager des eigenen Heeres */
  if (KB.cur) {
    const [cx, cy] = KB.cur;
    for (let j = 0; j < 5; j++) L.push([cy + (j % 2) * 0.4 - 0.4, 'zelt', cx + (j - 2) * 0.55, ['#c9b98a', '#a8392f', '#d8c8a0'][j % 3]]);
    KB.an.fire = kbP(cx + 0.1, cy + 0.6);
  }
  KBH.stat.forEach(f => f(L, kbP));
  L.sort((a, b) => a[0] - b[0]);
  for (const it of L) {
    const [y, t, ...rest] = it,
      x = rest.pop(),
      [px, py] = kbP(x, y);
    if (KBH.skip.length && KBH.skip.some(f => f(x, y))) continue;
    if (t === 'burg') {
      const fl = KBD.burg(g, px, py, u);
      KB.an.flags.push([...fl, rest[0] || null]);
      continue;
    }
    if (!KBD[t]) continue;
    const res = KBD[t](g, px, py, u, ...rest);
    /* Zeichen mit Fahne oder Rauch (Ruinen, Masten, Heere) */
    if (res && res.fl) KB.an.flags.push(res.fl);
    if (res && res.sm) KB.an.smoke.push(res.sm);
    if (t === 'haus' && fzHash(px, py) < 0.45) KB.an.smoke.push([res[0], res[1], 0.6, fzHash(px, py, 9) * 6]);
    if (t === 'muehle') KB.an.mills.push(res);
    if (t === 'vulkan') KB.an.smoke.push([px, py - u * (1.2 + rest[0] * 1.8), 2.2, fzHash(px, 1) * 6]);
  }
  /* Vignette: Ränder leicht dunkler */
  const gr = g.createRadialGradient(KB.W / 2, KB.H / 2, KB.W * 0.35, KB.W / 2, KB.H / 2, KB.H * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(20,12,4,0.35)');
  g.fillStyle = gr;
  g.fillRect(0, 0, KB.W, KB.H);
}
/* ── Bewegung ── */
function kbFrame(ctx, t) {
  const { u, an } = KB;
  ctx.drawImage(KB.st, 0, 0);
  if (kbRM()) return;
  /* Glitzern */
  ctx.fillStyle = '#e8f4f6';
  for (const [x, y, p] of an.glitz) {
    const a = Math.sin(t * 1.6 + p) * 0.5 + 0.5;
    if (a < 0.55) continue;
    ctx.globalAlpha = (a - 0.55) * 2;
    ctx.fillRect(Math.round(x + Math.sin(t * 0.7 + p) * u * 0.15), Math.round(y), Math.max(2, Math.round(u * 0.18)), Math.max(1, Math.round(u * 0.05)));
  }
  ctx.globalAlpha = 1;
  /* Strömung */
  ctx.fillStyle = '#9cc6d0';
  for (const Q of an.fl || [])
    for (let i = 0; i + 1 < Q.length; i += 2) {
      const f = (t * 0.6 + i * 0.37) % 1,
        [x0, y0] = Q[i],
        [x1, y1] = Q[i + 1];
      ctx.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), Math.max(2, Math.round(u * 0.08)), Math.max(1, Math.round(u * 0.05)));
    }
  /* Lava */
  for (const L of an.lava) {
    ctx.strokeStyle = `rgba(255,${120 + Math.round(60 * Math.sin(t * 2 + L[0][0]))},40,${0.7 + 0.3 * Math.sin(t * 3 + L[0][1])})`;
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.beginPath();
    L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  /* Boote */
  for (const [x, y] of an.boats) {
    const b = Math.sin(t * 1.8) * u * 0.05;
    kbR(ctx, x - u * 0.25, y + b, u * 0.5, u * 0.12, '#6b4a2a');
    kbR(ctx, x - u * 0.02, y - u * 0.35 + b, u * 0.04, u * 0.35, '#3a2a1a');
    kbR(ctx, x + u * 0.02, y - u * 0.33 + b, u * 0.18, u * 0.2, '#e8dcc0');
  }
  /* Mühlen */
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = Math.max(1, u * 0.05);
  for (const [x, y, s] of an.mills) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = t * 1.2 + (i * Math.PI) / 2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    }
    ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    for (let i = 0; i < 4; i++) {
      const a = t * 1.2 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.3, y + Math.sin(a) * s * 0.3);
      ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      ctx.lineTo(x + Math.cos(a + 0.35) * s * 0.9, y + Math.sin(a + 0.35) * s * 0.9);
      ctx.fill();
    }
  }
  /* Fahnen der Burgen */
  for (const [x, y, s, col] of an.flags) {
    kbR(ctx, x - 1, y - s * 0.9, Math.max(1, s * 0.08), s * 0.9, '#3a2a1a');
    ctx.fillStyle = col || '#b8323a';
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.9);
    for (let i = 0; i <= 6; i++) ctx.lineTo(x + (i / 6) * s * 0.8, y - s * 0.9 + Math.sin(t * 5 + i) * s * 0.06);
    for (let i = 6; i >= 0; i--) ctx.lineTo(x + (i / 6) * s * 0.8, y - s * 0.55 + Math.sin(t * 5 + i) * s * 0.06);
    ctx.fill();
  }
  /* Lagerfeuer */
  if (an.fire) {
    const [x, y] = an.fire;
    for (let i = 0; i < 3; i++) kbC(ctx, x + Math.sin(t * 9 + i * 2) * u * 0.05, y - i * u * 0.08, u * (0.13 - i * 0.03) * (0.8 + 0.3 * Math.sin(t * 11 + i)), ['#ff6a1a', '#ffa83a', '#ffe08a'][i]);
  }
  /* Rauch */
  for (const [x, y, sz, p] of an.smoke)
    for (let i = 0; i < 4; i++) {
      const f = (t * 0.28 + i / 4 + p) % 1;
      ctx.globalAlpha = (1 - f) * 0.45;
      kbC(ctx, x + Math.sin(f * 4 + p) * u * 0.25 * sz + f * u * 0.5 * sz, y - f * u * 1.4 * sz, u * (0.08 + f * 0.22) * sz, sz > 1 ? '#6a625e' : '#d8d4cc');
    }
  ctx.globalAlpha = 1;
  /* Vögel */
  ctx.strokeStyle = '#1e1a16';
  ctx.lineWidth = Math.max(1, u * 0.04);
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.03 + i * 0.27) % 1,
      x = f * KB.W * 1.2 - KB.W * 0.1,
      y = KB.H * (0.15 + i * 0.18) + Math.sin(t * 0.8 + i) * u * 0.6,
      w = Math.sin(t * 7 + i) * u * 0.08;
    ctx.beginPath();
    ctx.moveTo(x - u * 0.18, y - w);
    ctx.lineTo(x, y);
    ctx.lineTo(x + u * 0.18, y - w);
    ctx.stroke();
  }
  /* Wolken mit Schatten */
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.012 + i * 0.37) % 1,
      x = f * KB.W * 1.6 - KB.W * 0.3,
      y = KB.H * (0.2 + i * 0.3),
      r = u * (2.2 + i * 0.6);
    ctx.fillStyle = 'rgba(10,20,30,0.13)';
    for (const [dx, dy, k] of [
      [0, 0, 1],
      [r * 0.8, r * 0.1, 0.8],
      [-r * 0.7, r * 0.15, 0.7]
    ]) kbC(ctx, x + dx + u * 1.2, y + dy + u * 1.6, r * k * 0.8, 'rgba(10,20,30,0.12)');
    for (const [dx, dy, k] of [
      [0, 0, 1],
      [r * 0.8, r * 0.1, 0.8],
      [-r * 0.7, r * 0.15, 0.7]
    ]) kbC(ctx, x + dx, y + dy, r * k * 0.8, 'rgba(255,255,255,0.2)');
  }
  KBH.anim.forEach(f => f(ctx, t));
}
/* Haupt-Schleife: malt in Häppchen, dann bewegt; endet, wenn das Fenster zu ist */
function kbLoop(now) {
  KB.raf = 0;
  const el = document.querySelector('#routeM .fzcv');
  if (!el || typeof S === 'undefined' || !S || S.phase !== 'route') return;
  const { V, cur } = kbParse(el),
    cssW = el.clientWidth || 260,
    W = Math.min(KBQ.maxW, Math.round(cssW * Math.max(KBQ.res, (typeof window !== 'undefined' && window.devicePixelRatio) || 1))),
    H = Math.round((W * V.h) / V.w),
    key = [V.x, V.y, V.w, V.h, W, cur ? cur.join() : '', ...KBH.key.map(f => f())].join('|');
  if (KB.key !== key) {
    KB.key = key;
    kbBegin(V, cur, W, H);
  }
  if (el.width !== W) (el.width = W), (el.height = H);
  const ctx = el.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (!KB.done) {
    kbGroundStep();
    /* bis fertig: grobes Weltbild darunter, darüber die fertigen Zeilen */
    if (!KB.done) {
      if (FZIMG.url && KB.imgUrl !== FZIMG.url && typeof Image !== 'undefined') {
        KB.wimg = new Image();
        KB.wimg.src = KB.imgUrl = FZIMG.url;
      }
      if (KB.wimg && KB.wimg.complete) {
        const p = WELT.px;
        ctx.drawImage(KB.wimg, V.x * p, V.y * p, V.w * p, V.h * p, 0, 0, W, H);
      }
      /* fertige Zeilen des Bodens */
      ctx.putImageData(KB.img, 0, 0, 0, 0, W, KB.y);
    }
  }
  if (KB.done) {
    const rm = kbRM();
    if (rm || now - KB.last >= 1000 / KBQ.fps || !KB.last) {
      KB.last = now;
      kbFrame(ctx, now / 1000);
    }
    /* „Bewegung reduzieren“: einmal das Standbild, dann Ruhe */
    if (rm) return;
  }
  KB.raf = requestAnimationFrame(kbLoop);
}
function kbStart() {
  if (!kbOk() || KB.raf || typeof requestAnimationFrame !== 'function') return;
  fzWorldImg();
  KB.raf = requestAnimationFrame(kbLoop);
}
