/* Autobattler · Dorf in Faux-3D: Marktstände, Karren, Fässer, Kisten, Dorflinde und Gärten mit Zaun stehen aufrecht
   auf der Bühne (41-stehend.js), passend zu den stehenden Häusern (41-haeuser-3d.js). Florens, 12.12.: „Karten neu
   zeichnen, und die Objekte mitdenken.“ – „Bedenken, dass manches plattgedrückt wird, wenn die Armee drüber zieht
   (Marktstände, sträucher etc.)“: Stände, Ware und Zäune haben ein Plattbild (stehPlattBild) und werden niedergetrampelt.
   Boden (Schatten, Beete) malt paintDeco über dorf3Boden ins Kartenbild; alles Stehende meldet regSteh('dorf').
   Lagen kommen aus townPlan (R.town) und sind fest je Karte. Neue Dorfdinge: Maler (Bildschlüssel) + Eintrag in dorf3Dinge. */
const DORF3 = {
  markise: [
    ['#c0392b', '#f2e6cc'],
    ['#2c5aa0', '#f2e6cc'],
    ['#3a7a3a', '#f2e6cc'],
    ['#d9a63c', '#7a3a22']
  ],
  ware: ['#c0392b', '#e0a030', '#6a9a3a', '#d8c49a', '#8a4a8a'],
  holz: stehLeiter('#7a5530'),
  hell: stehLeiter('#a07a48'),
  sack: stehLeiter('#d6c8a4'),
  zaun: stehLeiter('#8a6a44'),
  /* Stand: Breite, Tiefe, Pfostenhöhe in Schritten (vor STEH.gross) */
  stand: [2.1, 1.25, 1.2],
  /* Garten: Breite, Tiefe in Schritten, Anteil der Häuser mit Garten */
  garten: [1.9, 1.4, 0.65]
};
const dorf3Ton = (hex, f) => stehTon(stehRGB(hex), f);

/* ---------- Maler ---------- */
/* Marktstand: Pfosten, gestreifte Markise (hinten höher), Ladentisch mit Ware; hinten = Rückseite mit Stoffwand */
function dorf3Stand(c, v, hinten) {
  const P = STEH.px,
    [sw, sd, sh] = DORF3.stand,
    W = Math.round(sw * P),
    D = Math.round(sd * P * 0.5),
    hp = Math.round(sh * P),
    ox = 2,
    b = W + 4,
    h = hp + D + 6,
    fy = h - 2;
  return stehBild('d3stand|' + c.join() + '|' + v + '|' + (hinten ? 1 : 0) + '|' + P, b, h, ox + W / 2, fy, F => {
    const H = DORF3.holz,
      streif = (x, f) => dorf3Ton(c[(Math.floor((x - ox) / 5) + 2) % 2], f),
      pfosten = (x, y0, y1) => {
        for (let y = y1; y <= y0; y++) F.set(x, y, H[x === ox ? 2 : 1]);
      };
    /* hintere Pfosten */
    pfosten(ox, fy - D, fy - D - hp);
    pfosten(ox + W - 1, fy - D, fy - D - hp);
    if (hinten) {
      /* Rückwand aus Stoff zwischen den vorderen Pfosten */
      for (let y = fy - hp + 2; y < fy - 1; y++) for (let x = ox; x < ox + W; x++) F.set(x, y, streif(x, 0.72 + stehRaster(x, y) * 0.1));
    } else {
      /* Ladentisch: Vorderseite und Platte mit Ware */
      for (let y = fy - 6; y < fy; y++) for (let x = ox; x < ox + W; x++) F.set(x, y, H[y === fy - 6 ? 4 : 3]);
      for (let y = fy - 9; y < fy - 6; y++) for (let x = ox; x < ox + W; x++) F.set(x, y, DORF3.hell[5]);
      for (let k = 0; k < 6; k++) {
        const x = ox + 2 + Math.round((k * (W - 4)) / 6),
          w = DORF3.ware[(k + v) % DORF3.ware.length];
        for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) if (dx + dy < 4) F.set(x + dx, fy - 10 + dy, dorf3Ton(w, dy ? 0.85 : 1.15));
      }
    }
    /* vordere Pfosten */
    pfosten(ox, fy, fy - hp);
    pfosten(ox + W - 1, fy, fy - hp);
    /* Markise: Fläche von vorn (fy - hp) nach hinten (höher) und Saum mit Zacken */
    const yv = fy - hp,
      yh = yv - D - 3;
    for (let y = yh; y <= yv; y++) for (let x = ox - 1; x <= ox + W; x++) F.set(x, y, streif(x, 1.12 - ((yv - y) / (yv - yh)) * 0.18));
    for (let y = yv + 1; y <= yv + 3; y++)
      for (let x = ox - 1; x <= ox + W; x++) if (y < yv + 3 || (x - ox + 5) % 5 < 3) F.set(x, y, streif(x, 0.86));
    F.rand([38, 28, 22], 230);
  });
}
/* Fass, Kiste, Sack, Karren: kleine Ware rund um den Markt */
function dorf3Fass() {
  const P = STEH.px,
    r = Math.round(0.3 * P),
    hh = Math.round(0.6 * P);
  return stehBild('d3fass|' + P, 2 * r + 2, hh + r + 3, r + 1, hh + r + 1, F => {
    const L = DORF3.holz;
    for (let y = 0; y < hh + r; y++)
      for (let x = 0; x < 2 * r; x++) {
        const dx = (x + 0.5 - r) / r,
          oben = y < r && dx * dx + ((y + 0.5 - r / 2) / (r / 2)) ** 2 > 1;
        if (oben) continue;
        const reif = y === Math.round(r + hh * 0.2) || y === Math.round(r + hh * 0.75);
        F.set(x + 1, y + 1, reif ? [40, 34, 30] : L[y < r ? 5 : Math.round(4 - dx * 1.5)]);
      }
    F.rand([38, 28, 22], 230);
  });
}
function dorf3Kiste() {
  const P = STEH.px,
    w = Math.round(0.56 * P);
  return stehBild('d3kiste|' + P, w + 2, w + 4, w / 2 + 1, w + 2, F => {
    bau3Kiste(F, 1, w + 2, w, Math.round(w * 0.45), Math.round(w * 0.6), DORF3.hell, (x, y) => (x === Math.round(w / 2) ? -1 : 0));
    F.rand([38, 28, 22], 230);
  });
}
function dorf3Sack() {
  const P = STEH.px,
    r = Math.round(0.3 * P);
  return stehBild('d3sack|' + P, 2 * r + 2, 2 * r + 3, r + 1, 2 * r + 1, F => {
    for (let y = 0; y < 2 * r; y++)
      for (let x = 0; x < 2 * r; x++) {
        const dx = (x + 0.5 - r) / r,
          dy = (y + 0.5 - r) / r;
        if (dx * dx + dy * dy * (dy < 0 ? 1.6 : 0.8) > 1) continue;
        F.set(x + 1, y + 1, DORF3.sack[Math.round(4 - dx * 1.2 - dy)]);
      }
    F.rand([38, 28, 22], 200);
  });
}
function dorf3Karren() {
  const P = STEH.px,
    w = Math.round(1.4 * P),
    hk = Math.round(0.45 * P),
    r = Math.round(0.32 * P),
    b = w + Math.round(0.9 * P) + 2,
    h = hk + r * 2 + Math.round(0.4 * P) + 2,
    fy = h - 1;
  return stehBild('d3karren|' + P, b, h, w / 2 + 1, fy, F => {
    /* Kasten mit Ladung, Deichsel nach rechts, zwei Räder (vorderes ganz, hinteres halb) */
    bau3Kiste(F, 1, fy - r, w, Math.round(P * 0.35), hk, DORF3.holz);
    for (let x = 3; x < w - 1; x++) for (let y = fy - r - hk - Math.round(P * 0.35) - 2; y < fy - r - hk - 1; y++) if (stehZ(x, y, 5) > 0.2) F.set(x, y, DORF3.sack[4 + (stehZ(x, y, 6) > 0.6 ? 1 : 0)]);
    for (let x = w + 1; x < b - 1; x++) F.set(x, fy - r - 2 - Math.round((x - w) * 0.15), DORF3.holz[2]);
    const rad = cx => {
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d <= r && (d > r - 1.6 || x === 0 || y === 0)) F.set(cx + x, fy - r + y, [52, 38, 26]);
        }
    };
    rad(Math.round(w * 0.3));
    F.rand([38, 28, 22], 230);
  });
}
/* Holzstapel: Scheite übereinander, Stirnseiten mit Jahresringen */
function dorf3Holz() {
  const P = STEH.px,
    w = Math.round(1.6 * P),
    r = Math.max(2, Math.round(0.14 * P)),
    lagen = 4;
  return stehBild('d3holz|' + P, w + 2, lagen * 2 * r + 4, w / 2 + 1, lagen * 2 * r + 2, F => {
    const L = DORF3.holz;
    for (let l = 0; l < lagen; l++) {
      const y = lagen * 2 * r + 1 - l * 2 * r - r,
        n = Math.floor((w - (l % 2) * r) / (2 * r));
      for (let k = 0; k < n; k++) {
        const cx = 1 + r + (l % 2) * r + k * 2 * r;
        for (let dy = -r; dy < r; dy++)
          for (let dx = -r; dx < r; dx++) {
            const d = Math.hypot(dx + 0.5, dy + 0.5);
            if (d < r) F.set(cx + dx, y + dy, d < r * 0.4 ? [200, 160, 110] : d < r - 1 ? [176, 132, 84] : L[2]);
          }
      }
    }
    F.rand([38, 28, 22], 230);
  });
}
/* Heuballen: runder Ballen, oben hell */
function dorf3Heu() {
  const P = STEH.px,
    R = Math.round(0.5 * P),
    L = stehLeiter('#d2b45a');
  return stehBild('d3heu|' + P, 2 * R + 2, Math.round(R * 1.7) + 3, R + 1, Math.round(R * 1.7) + 1, F => {
    for (let y = 0; y < R * 1.7; y++)
      for (let x = 0; x < 2 * R; x++) {
        const dx = (x + 0.5 - R) / R,
          dy = (y + 0.5 - R * 0.85) / (R * 0.85);
        if (dx * dx + dy * dy > 1) continue;
        F.set(x + 1, y + 1, L[Math.max(0, Math.min(6, Math.round(4 - dx * 1.4 - dy * 1.2 + (stehZ(x, y, 3) > 0.8 ? -1 : 0))))]);
      }
    F.rand([60, 44, 20], 220);
  });
}
/* Gartenzaun: Staketen rundum, vorn mit Tor; b × d Schritte Grundfläche */
function dorf3Zaun(gw, gd) {
  const P = STEH.px,
    W = Math.round(gw * P),
    D = Math.round(gd * P),
    zh = Math.round(0.42 * P),
    b = W + 2,
    h = D + zh + 3,
    fy = h - 2;
  return stehBild('d3zaun|' + W + '|' + D + '|' + P, b, h, W / 2 + 1, fy, F => {
    const L = DORF3.zaun,
      latte = (x, yF, hell) => {
        for (let y = yF - zh; y <= yF; y++) F.set(x, y, L[y === yF - zh ? 6 : hell]);
      },
      riegel = (x0, x1, yF) => {
        for (let x = x0; x <= x1; x++) F.set(x, yF - Math.round(zh * 0.55), L[2]);
      };
    const y0 = fy - D;
    /* hinten, Seiten, vorn (mit Tor in der Mitte) */
    riegel(1, W, y0);
    for (let x = 1; x <= W; x += 2) latte(x, y0, 3);
    for (let y = y0; y <= fy; y += 2) {
      latte(1, y, 4);
      latte(W, y, 2);
    }
    riegel(1, W, fy);
    const tor = [W / 2 - 3, W / 2 + 3];
    for (let x = 1; x <= W; x += 2) if (x < tor[0] || x > tor[1]) latte(x, fy, 5);
    F.rand([38, 28, 22], 200);
  });
}

/* ---------- Lagen ---------- */
/* Gärten an den Häusern: seitlich neben dem Haus, ganz im Dorf, nicht auf Platz, Häusern oder anderen Gärten */
function dorf3Gaerten(R, town) {
  if (town.gaerten) return town.gaerten;
  const G = STEH.gross,
    bio = R.bio || 'gras',
    [bw, bd, anteil] = DORF3.garten,
    gw = bw * G,
    gd = bd * G,
    imDorf = (x, y) => {
      const i = ci(x, y);
      return x >= 0 && y >= 0 && x < GW && y < GH && R.ter[i] === TC.village && R.dep[i] <= 0.15;
    },
    H = town.houses.map(([x, y]) => ({ x, y, m: h3Mass(x, y, bio) })),
    out = [];
  for (const h of H) {
    if (hsh((h.x * 31) | 0, (h.y * 17) | 0) > anteil) continue;
    const s = hsh((h.x * 13) | 0, (h.y * 7) | 0) > 0.5 ? 1 : -1;
    for (const seite of [s, -s]) {
      const x = h.x + seite * (h.m.w / 2 + gw / 2 + 0.4),
        y = h.y + h.m.d * 0.1;
      const frei =
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => imDorf(x + (a * gw) / 2, y + (b * gd) / 2)) &&
        !town.plazas.some(p => Math.hypot(p.x - x, p.y - y) < p.r + gw * 0.7) &&
        !H.some(o => o !== h && Math.abs(o.x - x) < o.m.w / 2 + gw / 2 + 0.3 && Math.abs(o.y - y) < o.m.d / 2 + gd / 2 + 0.3) &&
        !out.some(o => Math.abs(o.x - x) < gw + 0.3 && Math.abs(o.y - y) < gd + 0.3);
      if (frei) {
        out.push({ x, y, w: gw, d: gd });
        break;
      }
    }
  }
  return (town.gaerten = out);
}
/* Markt: Stände im Ring um die Platzmitte (so viele, wie nebeneinander passen), Ware in der Mitte */
function dorf3Markt(town) {
  const G = STEH.gross,
    out = [];
  town.plazas.forEach(p => {
    if (!p.market) return out.push({ art: 'linde', x: p.x, y: p.y + 0.3 });
    const H = (a, b) => hsh((a * 11) | 0, (b * 17) | 0),
      ring = p.r * 0.78,
      n = Math.max(3, Math.min(9, 3 + ((p.n / 50) | 0), Math.floor((2 * Math.PI * ring) / (DORF3.stand[0] * G + 1.4))));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + H(p.x, p.y);
      out.push({ art: 'stand', x: p.x + Math.cos(a) * ring, y: p.y + Math.sin(a) * ring * 0.85, c: (k + ((p.x | 0) % 4)) % 4, v: k, hinten: Math.sin(a) > 0.35 });
    }
    out.push({ art: 'karren', x: p.x, y: p.y + 0.4 });
    [[0.9, 1.1, 'fass'], [1.3, 0.8, 'fass'], [-1.1, 0.9, 'kiste'], [-1.4, 0.4, 'sack'], [-0.9, -1.1, 'kiste'], [1.1, -1, 'sack']].forEach(([ox, oy, art]) =>
      out.push({ art, x: p.x + ox * G, y: p.y + oy * G })
    );
  });
  return out;
}

/* ---------- Boden (aus paintDeco, nur wenn die Dinge stehen) ---------- */
function dorf3Boden(g, R, town, PX) {
  const G = STEH.gross,
    schatten = (x, y, rx, ry) => {
      g.fillStyle = 'rgba(30,20,12,.28)';
      g.beginPath();
      g.ellipse((x + rx * 0.35) * PX, (y - ry * 0.2) * PX, rx * PX, ry * PX, 0, 0, 7);
      g.fill();
    };
  /* Beete mit Reihen (der Zaun steht) */
  for (const b of dorf3Gaerten(R, town)) {
    const x0 = (b.x - b.w / 2) * PX,
      y0 = (b.y - b.d / 2) * PX;
    g.fillStyle = 'rgba(92,70,40,.6)';
    g.fillRect(x0, y0, b.w * PX, b.d * PX);
    g.strokeStyle = 'rgba(90,130,60,.85)';
    g.lineWidth = 0.14 * PX;
    for (let k = 1; k < 4; k++) {
      const y = y0 + (b.d * PX * k) / 4;
      g.beginPath();
      g.moveTo(x0 + 0.2 * PX, y);
      g.lineTo(x0 + (b.w - 0.2) * PX, y);
      g.stroke();
    }
  }
  for (const d of dorf3Markt(town)) {
    if (d.art === 'stand') schatten(d.x, d.y, DORF3.stand[0] * G * 0.55, DORF3.stand[1] * G * 0.5);
    else if (d.art === 'karren') schatten(d.x, d.y, 0.9 * G, 0.4 * G);
    else if (d.art !== 'linde') schatten(d.x, d.y, 0.32 * G, 0.18 * G);
  }
}

/* ---------- Quelle für die Bühne ---------- */
const DORF3_MALER = {
  stand: d => dorf3Stand(DORF3.markise[d.c], d.v % 3, d.hinten),
  fass: dorf3Fass,
  kiste: dorf3Kiste,
  sack: dorf3Sack,
  karren: dorf3Karren
};
regSteh('dorf', R => {
  const town = R.town || townPlan(R),
    G = STEH.gross,
    bio = R.bio || 'gras',
    L = TREES[bio] || TREES.gras,
    laub = L.find(t => t.k === 'laub') || L[0],
    out = [];
  for (const d of dorf3Markt(town)) {
    const id = 'd' + d.art + d.x.toFixed(2) + ',' + d.y.toFixed(2);
    if (d.art === 'linde') {
      /* Dorflinde auf dem kleinen Platz: ein großer Laubbaum (steht fest) */
      out.push({ id, bild: b3Bild('laub', laub.c[0], 0, bio === 'winter'), x: d.x, y: d.y, k: 1.2 });
      continue;
    }
    const bild = DORF3_MALER[d.art](d);
    out.push({ id, bild, x: d.x, y: d.y, k: G, platt: stehPlattBild(bild), tritt: d.art === 'stand' ? DORF3.stand[0] * G * 0.45 : 0.45 * G });
  }
  for (const b of dorf3Gaerten(R, town)) {
    const bild = dorf3Zaun(b.w / G, b.d / G);
    out.push({ id: 'dzaun' + b.x.toFixed(2) + ',' + b.y.toFixed(2), bild, x: b.x, y: b.y + b.d / 2, k: G, platt: stehPlattBild(bild), tritt: b.w * 0.5 });
  }
  return out;
});
