/* Autobattler · Pixelbilder der Charaktere (32 × 32, Brustbild von vorn) für Menüs und Leisten.
   Jedes Bild wird beim ersten Gebrauch aus Bausteinen gemalt – Volk (Haut, Haar, Helmform, Farben), Aufgabe
   (General, Magier, Heiler, Kämpfer, Verteidiger, Bannerträger, Schütze, Tiermeister, Tüftler, Späher) und Rang –
   und als Bild zwischengespeichert. Neue Charaktere bekommen damit automatisch ein passendes Bild; eigene Züge
   über CPX_OWN (z. B. Helden). Ohne DOM (Tests, Server) bleibt das alte Symbol.
   Genutzt von chSVG (40-icons). */
const CPX = { n: 32, cache: new Map() };
/* Grundton: düster wie ein Warhammer-Bild – Farben entsättigt (sat) und abgedunkelt, Licht hart von oben links,
   Schatten kühl nach unten rechts (lit, dk, cool) */
const CPX_TONE = { sat: 0.58, lum: 0.8, lit: 1.16, dk: 0.52, fall: 0.55, cool: [0.92, 0.95, 1.08] };

/* Farben je Volk: sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
const CPX_FAC = {
  ba: { sk: '#d9a67a', hr: '#6b3a1c', mt: '#8a8680', cl: '#8c2f2a', fur: '#7a5634', ac: '#e8dcc0', ey: '#2a4a6a' },
  de: { sk: '#c4bcd4', hr: '#f0ecf6', mt: '#b8903f', cl: '#4a1f48', fur: '#2c2034', ac: '#b04ac0', ey: '#c02040' },
  zw: { sk: '#e2aa7c', hr: '#c0662a', mt: '#a4abb2', cl: '#3c5a8a', fur: '#8a6a3a', ac: '#d9b04a', ey: '#2a3a5a' },
  or: { sk: '#7a9a44', hr: '#2e2a22', mt: '#8a9098', cl: '#6c2230', fur: '#4e3e2a', ac: '#f0e8d0', ey: '#d0a020' },
  he: { sk: '#e4c8aa', hr: '#f0d27a', mt: '#d6dbe2', cl: '#2f5fa8', fur: '#efe6d2', ac: '#f2c64c', ey: '#2a6a9a' },
  '*': { sk: '#d8b090', hr: '#5a4a3a', mt: '#9aa0a8', cl: '#4a4a52', fur: '#5a4a3a', ac: '#c9a24a', ey: '#3a3a3a' }
};
/* eigene Züge einzelner Charaktere: sex 'w' (Frau), hr Haarfarbe, cl Stoff, mask, beard, hood … */
const CPX_OWN = {
  wKA: { hr: '#8a8a8a', cl: '#5a5f66', beard: 'stubble' },
  wMI: { sex: 'w', hr: '#c84a2a', cl: '#2a6a8a' },
  wAN: { mask: 'beak', cl: '#2a2a2a' },
  wNA: { sex: 'w', mask: 'veil', cl: '#3a2a4a' },
  hBA2: { sex: 'w', hr: '#d8d0c0' },
  hDE1: { sex: 'w' },
  hDE2: { sex: 'w', hr: '#cfe8ff', cl: '#2a4a7a' },
  hDE3: { sex: 'w', hr: '#e0d8f0', cl: '#6a1020' },
  hHE1: { sex: 'w' },
  hHE2: { sex: 'w', hr: '#fff2b0' },
  hZW2: { hr: '#e07a2a' },
  hZW3: { hr: '#d8d8d8' },
  hOR2: { cl: '#1a1a1e' },
  hHE3: { hr: '#f4f4f0', cl: '#e8ecf4' },
  /* Elementar-Charaktere (Alchemie): eigene Farbe je Zauber */
  aLB: { cl: '#e0a020', orb: '#fff0a0', hr: '#f2d060' },
  aSR: { sex: 'w', cl: '#3a4a8a', orb: '#a0e0ff', hr: '#c8d0e0' },
  aDR: { sex: 'w', cl: '#3a6a2a', orb: '#9ae07a', hr: '#6a4a2a', antler: 1 },
  aTB: { cl: '#3a3428', orb: '#c8ffb0', sk: '#e8e0c8', skull: 1 },
  aGS: { cl: '#5a7a8a', orb: '#c0f0ff', sk: '#c8e0e8', hr: '#e8f4f8' },
  aTW: { cl: '#5a3a24', orb: '#ff8a3a', hr: '#2a2420' },
  aLW: { cl: '#1a1420', orb: '#b070ff', sk: '#9a90a8', mask: 'veil' },
  aCH: { cl: '#6a5a8a', orb: '#ffe8a0', hr: '#e0e0e0', beard: 'long' },
  aBF: { sex: 'w', cl: '#5a0a18', orb: '#ff3040', sk: '#ece4ec', hr: '#1a1014' }
};
/* Frau am Namen erkennen (Endungen der deutschen Berufsbezeichnungen), sonst Mann */
const cpxSex = (c, C) => (CPX_OWN[c] && CPX_OWN[c].sex) || (/(in|schwester|hexe|herrin|zauberin)$/i.test(C.n.split(' ').pop()) ? 'w' : 'm');
/* Aufgabe aus Symbol und Wirkung */
function cpxRole(C) {
  const ic = C.ic || '',
    fx = C.fx || {};
  if (C.free) return 'captain';
  if (fx.spell) return C.ic === 'ic-KL' ? 'priest' : 'mage';
  if (C.gen || ic === 'ic-GE') return 'general';
  if (fx.heal || ic === 'ic-KL') return 'priest';
  if (fx.bolt || ic === 'ic-MA' || /star|world/.test(ic)) return 'mage';
  if (/banner/.test(ic)) return 'banner';
  if (/cannon|gun/.test(ic)) return 'gunner';
  if (/wolf|boar|bear/.test(ic) || /meister$/i.test(C.n) && /Bestien|Keiler/.test(C.n)) return 'beast';
  if (/gear/.test(ic)) return 'tinker';
  if (/shoe|hood/.test(ic)) return 'scout';
  if (ic === 'ic-SI' || /lance/.test(ic) || fx.arm) return 'guard';
  return 'warrior';
}

/* ---------- Pixelraster ---------- */
function cpxGrid() {
  const N = CPX.n,
    a = new Array(N * N).fill(null);
  const set = (x, y, c) => {
    x |= 0;
    y |= 0;
    if (x >= 0 && y >= 0 && x < N && y < N && c) a[y * N + x] = c;
  };
  return {
    a,
    set,
    rect: (x0, y0, w, h, c) => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c);
    },
    ell: (cx, cy, rx, ry, c) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx,
            dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) set(x, y, c);
        }
    },
    line: (x0, y0, x1, y1, c, w = 1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          y = y0 + ((y1 - y0) * i) / n;
        for (let k = 0; k < w; k++) set(Math.round(x) + k, Math.round(y), c);
      }
    },
    poly: (pts, c) => {
      const ys = pts.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i],
            [x1, y1] = pts[(i + 1) % pts.length];
          if ((y0 <= y + 0.5 && y1 > y + 0.5) || (y1 <= y + 0.5 && y0 > y + 0.5)) xs.push(x0 + ((y + 0.5 - y0) / (y1 - y0)) * (x1 - x0));
        }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) set(x, y, c);
      }
    }
  };
}
/* Farbe entsättigen und abdunkeln, Schatten kühl */
const cpxTone = h => {
  const n = parseInt(h.slice(1, 7), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255],
    l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2],
    T = CPX_TONE,
    k = l < 90 ? T.cool : [1, 1, 1];
  return '#' + c.map((v, i) => Math.max(0, Math.min(255, Math.round((l + (v - l) * T.sat) * T.lum * k[i]))).toString(16).padStart(2, '0')).join('');
};
const cpxHex = (h, f) => {
  const n = parseInt(h.slice(1, 7), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};

/* ---------- Bausteine ---------- */
/* Schultern und Rumpf: Stoff, darüber je Aufgabe Rüstung, Fell oder Robe */
function cpxBody(G, P, role, fc, R, own) {
  const cl = own.cl || P.cl,
    robe = role === 'mage' || role === 'priest';
  G.poly([[3, 31], [5, 24], [10, 21], [22, 21], [27, 24], [29, 31]], robe ? cl : cpxHex(cl, 0.9));
  if (!robe) {
    /* Brustpanzer bzw. Fell */
    if (fc === 'ba' || role === 'beast') G.poly([[6, 31], [7, 24], [11, 22], [21, 22], [25, 24], [26, 31]], P.fur);
    else G.poly([[8, 31], [9, 24], [12, 22], [20, 22], [23, 24], [24, 31]], P.mt);
    /* Schulterstücke */
    for (const s of [-1, 1]) G.ell(16 + s * 9.5, 24, 3.6, 2.6, fc === 'ba' ? P.fur : cpxHex(P.mt, 1.1));
    if (fc === 'de') for (const s of [-1, 1]) G.poly([[16 + s * 8, 22], [16 + s * 13, 19], [16 + s * 11, 24]], P.mt);
  } else {
    /* Robe mit Saum und Stola */
    G.rect(14, 22, 4, 10, P.ac);
  }
  /* Wappen/Zier mittig */
  if (role === 'general' || role === 'captain') G.rect(15, 25, 2, 3, P.ac);
  if (fc === 'or' && !robe) {
    G.rect(13, 23, 6, 8, cl);
    G.rect(15, 23, 2, 8, P.ac);
  }
  /* Umhang des Generals in Rangfarbe */
  if (R >= 3 && !robe) for (const s of [-1, 1]) G.line(16 + s * 11, 22, 16 + s * 13, 31, cl, 2);
}
/* Kopf mit Gesicht; Elfen spitze Ohren, Orks Hauer */
function cpxHead(G, P, fc, sex, own) {
  const sk = own.sk || P.sk;
  G.rect(14, 18, 4, 4, cpxHex(sk, 0.85));
  G.ell(16, 13, fc === 'zw' ? 6.2 : fc === 'or' ? 6.6 : 5.6, 6.8, sk);
  if (fc === 'de' || fc === 'he') for (const s of [-1, 1]) G.poly([[16 + s * 5, 11], [16 + s * 9, 8], [16 + s * 5.5, 14]], sk);
  if (fc === 'or') for (const s of [-1, 1]) G.ell(16 + s * 6.6, 12, 1.4, 2, sk);
  /* Augen, Brauen, Mund */
  /* ernster Blick: Augen im Schatten, Brauen schräg zur Nasenwurzel herab, schmaler Mund */
  const brow = fc === 'or' ? '#1a1a10' : cpxHex(own.hr || P.hr, 0.55);
  for (const s of [-1, 1]) {
    const ex = 16 + s * 2.5 - (s < 0 ? 1 : 0),
      ox = ex + (s < 0 ? -1 : 1);
    G.set(ex, 12, cpxHex(sk, 0.62));
    G.set(ox, 12, cpxHex(sk, 0.62));
    G.set(ex, 13, '#140c0a');
    G.set(ox, 13, P.ey);
    G.set(ex, 14, cpxHex(sk, 0.78));
    G.set(ox + (s < 0 ? -1 : 1), 11, brow);
    G.set(ox, 11, brow);
    G.set(ex, 12, brow);
    G.set(ex - (s < 0 ? -1 : 1), 12, brow);
  }
  G.set(15, 12, cpxHex(sk, 0.7));
  G.set(16, 15, cpxHex(sk, 0.68));
  G.set(15, 15, cpxHex(sk, 0.68));
  G.rect(14, 17, 4, 1, sex === 'w' ? '#6a2a30' : cpxHex(sk, 0.5));
  /* Wangen hohl, Kinn im Schatten */
  for (const s of [-1, 1]) G.set(16 + s * 3.5 - (s < 0 ? 1 : 0), 15, cpxHex(sk, 0.8));
  G.rect(14, 18, 4, 1, cpxHex(sk, 0.8));
  /* Narbe bei Kämpfern der rauen Völker */
  if (own.scar) G.line(18, 10, 20, 16, cpxHex(sk, 0.55), 1);
  if (fc === 'or') for (const s of [-1, 1]) G.rect(16 + s * 2 - (s < 0 ? 1 : 0), 16, 1, 2, P.ac);
  if (fc === 'de') for (const s of [-1, 1]) G.set(16 + s * 2.5 - (s < 0 ? 1 : 0), 14, '#6a4a7a');
  if (own.skull) {
    /* Totenschädel: leere Augenhöhlen, Nasenloch, Zahnreihe */
    for (const s of [-1, 1]) G.ell(16 + s * 2.6, 13, 1.7, 1.6, '#1a1210');
    G.rect(15, 15, 2, 2, '#1a1210');
    for (let x = 13; x < 20; x += 2) G.set(x, 18, '#1a1210');
  }
}
/* Haar und Bart (unter Helm oder Hut) */
function cpxHair(G, P, fc, sex, own) {
  const hr = own.hr || P.hr;
  if (sex === 'w' || fc === 'de' || fc === 'he') {
    /* langes Haar seitlich bis auf die Schultern */
    for (const s of [-1, 1]) G.poly([[16 + s * 5, 8], [16 + s * 7.5, 12], [16 + s * 7.5, 22], [16 + s * 5, 22], [16 + s * 5, 14]], hr);
  }
  if (fc === 'ba' && sex === 'm') for (const s of [-1, 1]) G.line(16 + s * 6, 14, 16 + s * 6.5, 23, cpxHex(hr, 0.85), 2);
  /* Bart */
  if (sex === 'm' && own.beard !== 'none') {
    if (fc === 'zw') {
      G.poly([[9, 14], [23, 14], [22, 22], [19, 28], [13, 28], [10, 22]], hr);
      G.rect(15, 23, 2, 4, cpxHex(hr, 0.8));
      G.rect(14, 26, 4, 1, P.ac);
      G.rect(14, 17, 4, 1, '#a0505a');
    } else if (fc === 'ba') G.poly([[11, 16], [21, 16], [20, 21], [16, 23], [12, 21]], hr);
    else if (own.beard === 'long') G.poly([[11, 15], [21, 15], [19, 25], [16, 29], [13, 25]], hr);
    else if (own.beard === 'stubble') for (let x = 12; x < 21; x += 2) G.set(x, 17 + (x % 4 ? 1 : 0), cpxHex(hr, 0.9));
    if (fc !== 'zw') G.rect(15, 17, 3, 1, '#7a3a3a');
  }
}
/* Kopfbedeckung je Aufgabe und Volk */
function cpxHat(G, P, fc, role, R, own) {
  const mt = P.mt,
    hr = own.hr || P.hr;
  const crown = col => {
    G.rect(10, 6, 12, 3, col);
    for (const x of [10, 14, 17, 21]) G.rect(x, 3, 1, 3, col);
    G.set(15, 7, '#e0505a');
    G.set(16, 7, '#e0505a');
    G.set(11, 7, '#7fd0ff');
    G.set(20, 7, '#7fd0ff');
  };
  if (role === 'mage' || role === 'priest' || role === 'scout') {
    /* Kapuze bzw. Stirnreif */
    const c = own.cl || P.cl;
    /* keine Spitzhüte: Hochelfen-Magier mit Stirnreif, alle anderen mit runder, tiefer Kapuze */
    if (role === 'mage' && fc === 'he') {
      G.ell(16, 8, 6, 3, own.hr || P.hr);
      G.rect(10, 8, 12, 1, '#c9a24a');
      G.set(15, 8, own.orb || '#7fd0ff');
      G.set(16, 8, own.orb || '#7fd0ff');
    } else {
      G.poly([[8, 11], [9, 6], [12, 3], [20, 3], [23, 6], [24, 11], [24, 18], [22, 22], [22, 12], [10, 12], [10, 22], [8, 18]], c);
      G.rect(10, 11, 12, 1, cpxHex(c, 0.6));
    }
    if (own.antler) for (const s of [-1, 1]) {
      G.line(16 + s * 5, 4, 16 + s * 10, 0, '#8a6a4a', 1);
      G.line(16 + s * 8, 2, 16 + s * 8, 0, '#8a6a4a', 1);
    }
    if (role === 'priest' && fc === 'ba') for (const s of [-1, 1]) G.line(16 + s * 4, 4, 16 + s * 8, 0, P.ac, 1);
    return;
  }
  if (role === 'general') {
    if (fc === 'or') {
      /* Topfhelm mit Krone */
      G.rect(9, 5, 14, 14, mt);
      G.rect(10, 12, 12, 1, '#111');
      G.rect(15, 13, 2, 5, '#111');
      crown(P.ac === '#f0e8d0' ? '#f2c64c' : P.ac);
      return;
    }
    if (fc !== 'ba') G.ell(16, 8, 6, 3, hr);
    crown('#f2c64c');
    if (fc === 'ba') for (const s of [-1, 1]) G.line(16 + s * 6, 6, 16 + s * 10, 1, '#e8dcc0', 2);
    return;
  }
  if (role === 'captain') {
    /* Feldmütze mit Feder */
    G.ell(16, 7, 7.5, 3, own.cl || P.cl);
    G.line(19, 6, 25, 1, P.ac, 1);
    return;
  }
  if (role === 'gunner' || role === 'tinker') {
    /* Hut mit Krempe; Tüftler mit Schutzbrille */
    G.rect(7, 7, 18, 2, cpxHex(P.fur, 0.9));
    G.rect(10, 2, 12, 6, P.fur);
    if (role === 'tinker') {
      G.rect(11, 9, 10, 2, '#4a3a2a');
      for (const s of [-1, 1]) G.ell(16 + s * 2.6, 10, 1.6, 1.4, '#7fd0ff');
    }
    if (role === 'gunner') G.rect(10, 6, 12, 1, P.ac);
    return;
  }
  if (role === 'beast') {
    /* Fellhaube mit Ohren */
    G.ell(16, 7, 7, 4, P.fur);
    for (const s of [-1, 1]) G.poly([[16 + s * 3, 4], [16 + s * 6, 0], [16 + s * 7, 5]], P.fur);
    return;
  }
  /* Kämpfer, Verteidiger, Bannerträger: Helm je Volk */
  switch (fc) {
    case 'ba':
      G.ell(16, 8, 6.5, 4, mt);
      G.rect(15, 5, 2, 9, cpxHex(mt, 1.25));
      for (const s of [-1, 1]) G.poly([[16 + s * 5, 7], [16 + s * 10, 4], [16 + s * 11, 0], [16 + s * 8, 7]], '#e8dcc0');
      break;
    case 'de':
      G.poly([[9, 11], [10, 5], [16, 1], [22, 5], [23, 11]], mt);
      G.rect(15, 0, 2, 10, P.ac);
      break;
    case 'zw':
      G.ell(16, 8, 7, 4.5, mt);
      G.rect(9, 9, 14, 2, cpxHex(mt, 0.85));
      G.rect(15, 9, 2, 6, cpxHex(mt, 1.2));
      if (R >= 2) for (const s of [-1, 1]) G.poly([[16 + s * 6, 7], [16 + s * 10, 3], [16 + s * 7, 9]], P.ac);
      break;
    case 'or':
      G.rect(9, 4, 14, 15, mt);
      G.rect(10, 11, 12, 1, '#111');
      G.rect(15, 12, 2, 5, '#111');
      for (const s of [-1, 1]) G.line(16 + s * 4, 4, 16 + s * 8, 0, own.cl || P.cl, 2);
      break;
    case 'he':
      G.ell(16, 8, 6.5, 3.5, mt);
      G.rect(15, 3, 2, 6, cpxHex(mt, 1.15));
      G.line(17, 4, 23, 0, P.ac, 2);
      break;
    default:
      G.ell(16, 8, 6.5, 4, mt);
  }
}
/* Maske (Pestarzt, Seherin) */
function cpxMask(G, own) {
  if (own.mask === 'beak') {
    G.poly([[10, 10], [22, 10], [21, 16], [16, 26], [11, 16]], '#e8dcc0');
    for (const s of [-1, 1]) G.ell(16 + s * 2.7, 13, 1.6, 1.6, '#3a5a3a');
  } else if (own.mask === 'veil') G.rect(10, 12, 12, 9, '#2a2030');
}
/* Waffe bzw. Gerät rechts im Bild, Schild links */
function cpxGear(G, P, fc, role, own) {
  const mt = cpxHex(P.mt, 1.2),
    wood = '#6a4a2c';
  switch (role) {
    case 'mage':
      G.line(27, 31, 27, 6, wood, 1);
      G.ell(27.5, 5, 2.5, 2.5, own.orb || (fc === 'de' ? '#c080ff' : fc === 'he' ? '#fff0a0' : '#8fe0ff'));
      G.set(27, 4, '#ffffff');
      break;
    case 'priest':
      G.line(27, 31, 27, 7, wood, 1);
      if (fc === 'ba' || fc === 'or') {
        G.ell(27.5, 6, 2.4, 2.2, '#ece4d0');
        G.set(26, 6, '#1a1210');
        G.set(28, 6, '#1a1210');
      } else G.ell(27.5, 6, 2.2, 2.2, own.orb || '#7fe08a');
      break;
    case 'banner':
      G.line(27, 31, 27, 1, wood, 1);
      G.rect(28, 2, 4, 7, own.cl || P.cl);
      G.rect(28, 5, 4, 1, P.ac);
      break;
    case 'gunner':
      G.line(24, 31, 29, 4, wood, 2);
      G.line(28, 10, 30, 2, '#3a3a3a', 1);
      break;
    case 'tinker':
      G.line(26, 31, 26, 14, mt, 2);
      G.poly([[24, 13], [29, 13], [29, 10], [27, 11], [26, 9], [24, 10]], mt);
      break;
    case 'scout':
      G.line(26, 30, 28, 20, mt, 1);
      G.rect(25, 29, 3, 2, wood);
      break;
    case 'beast':
      G.line(26, 31, 29, 8, '#4a3020', 1);
      G.line(29, 8, 31, 14, '#4a3020', 1);
      break;
    case 'guard':
      /* Schild links, Speer rechts */
      G.ell(5.5, 25, 5, 6, own.cl || P.cl);
      G.ell(5.5, 25, 1.6, 1.6, P.ac);
      G.line(27, 31, 27, 2, wood, 1);
      G.poly([[26, 3], [27, 0], [28, 3]], mt);
      break;
    case 'general':
    case 'captain':
      if (role === 'captain') {
        G.line(25, 30, 28, 22, '#3a2a20', 2);
        G.rect(27, 21, 2, 2, P.ac);
      } else {
        G.line(27, 31, 27, 9, mt, 2);
        G.rect(24, 24, 7, 1, '#c9a24a');
      }
      break;
    default:
      /* Kämpfer: Waffe je Volk */
      if (fc === 'ba' || fc === 'zw') {
        G.line(27, 31, 27, 8, wood, 1);
        G.poly([[27, 7], [31, 5], [31, 13], [27, 11]], mt);
      } else if (fc === 'or') {
        G.poly([[25, 31], [28, 31], [30, 6], [26, 8]], mt);
        G.rect(24, 26, 6, 1, '#5a4030');
      } else if (fc === 'de') {
        G.poly([[26, 31], [27, 31], [30, 10], [28, 5], [27, 12]], mt);
        G.rect(24, 27, 5, 1, P.ac);
      } else {
        G.line(27, 31, 27, 6, mt, 1);
        G.rect(25, 26, 5, 2, P.ac);
      }
  }
}
/* Umriss und Licht von oben links */
function cpxFinish(G) {
  const N = CPX.n,
    a = G.a.map(c => c && cpxTone(c)),
    T = CPX_TONE,
    out = a.slice(),
    at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? null : a[y * N + x]);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const c = at(x, y);
      if (c) {
        const ul = at(x - 1, y - 1) || at(x, y - 1),
          dr = at(x + 1, y + 1) || at(x, y + 1);
        /* Lichtabfall über das Bild: oben links hell, unten rechts dunkel */
        const f = 1 + T.fall * (0.35 - (x + y * 1.3) / (2.3 * N));
        let o = !ul ? cpxHex(c, T.lit) : !dr ? cpxHex(c, T.dk) : c;
        out[y * N + x] = cpxHex(o, Math.min(f, 1));
      } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) out[y * N + x] = '#1a1210';
    }
  return out;
}

/* ---------- Bild eines Charakters ---------- */
function cpxPaint(c) {
  const C = CHR[c];
  if (!C) return null;
  const fc = C.hf || C.fac || '*',
    P = CPX_FAC[fc] || CPX_FAC['*'],
    own = { ...(CPX_OWN[c] || {}) },
    /* Helden: Rolle wie ihre Vorlage, Umhangfarbe aus ihrem Artefakt */
    H = typeof HERO !== 'undefined' && HERO[c],
    B = H && H.base ? CHR[H.base] : C,
    role = cpxRole({ ...B, n: B.n, gen: C.gen || B.gen, free: C.free }),
    sex = cpxSex(c, C),
    G = cpxGrid();
  if (own.scar === undefined) own.scar = sex === 'm' && ['ba', 'or', 'zw', '*'].includes(fc) && ['warrior', 'general', 'captain', 'guard'].includes(role) && (c.charCodeAt(1) + c.charCodeAt(2)) % 2 === 0;
  if (H && !own.cl) own.cl = H.art && H.art[5] ? cpxHex(H.art[5], 0.7) : P.cl;
  cpxBody(G, P, role, fc, C.rk || 1, own);
  cpxHead(G, P, fc, sex, own);
  cpxHair(G, P, fc, sex, own);
  cpxHat(G, P, fc, role, C.rk || 1, own);
  cpxMask(G, own);
  /* unter Helm und Kapuze liegen die Augen im Schatten – nur die Augen selbst leuchten hervor */
  if (!own.mask && !own.skull && role !== 'general' && role !== 'captain' && !(role === 'mage' && fc === 'he'))
    for (let y = 10; y <= 14; y++)
      for (let x = 10; x <= 21; x++) {
        const i = y * CPX.n + x,
          col = G.a[i];
        if (col && col !== P.ey) G.a[i] = cpxHex(col, 0.62 + (y - 10) * 0.06);
      }
  cpxGear(G, P, fc, role, own);
  /* Helden: goldene Schulterkanten und ein Juwel in der Farbe ihres Artefakts */
  if (H) {
    for (const s of [-1, 1]) G.line(16 + s * 7, 21, 16 + s * 12, 23, '#f2c64c', 1);
    G.rect(14, 24, 4, 4, '#f2c64c');
    G.rect(15, 25, 2, 2, (H.art && H.art[5]) || '#e0505a');
  }
  return cpxFinish(G);
}
/* Bild als Daten-URL (zwischengespeichert); null ohne DOM */
function cpxURL(c) {
  if (CPX.cache.has(c)) return CPX.cache.get(c);
  if (typeof document === 'undefined' || !document.createElement) return null;
  const N = CPX.n,
    cv = document.createElement('canvas');
  if (!cv || !cv.getContext) return null;
  const px = cpxPaint(c);
  if (!px) return null;
  cv.width = cv.height = N;
  const g = cv.getContext && cv.getContext('2d');
  if (!g || !cv.toDataURL) return null;
  /* dunkler Grund, schwaches Licht von oben links */
  const bg = g.createRadialGradient(N * 0.3, N * 0.25, 1, N * 0.5, N * 0.5, N * 0.75);
  bg.addColorStop(0, '#3a3034');
  bg.addColorStop(1, '#0c0a0c');
  g.fillStyle = bg;
  g.fillRect(0, 0, N, N);
  px.forEach((col, i) => {
    if (!col) return;
    g.fillStyle = col;
    g.fillRect(i % N, (i / N) | 0, 1, 1);
  });
  const u = cv.toDataURL('image/png');
  CPX.cache.set(c, u);
  return u;
}
/* Bild als SVG-Teil für chSVG (x, y, Breite in viewBox-Einheiten) */
const chPix = (c, x, y, w) => {
  const u = cpxURL(c);
  return u
    ? `<clipPath id="cpxc"><circle cx="20" cy="20" r="15.6"/></clipPath><image href="${u}" x="${x}" y="${y}" width="${w}" height="${w}" clip-path="url(#cpxc)" style="image-rendering:pixelated"/>`
    : '';
};
