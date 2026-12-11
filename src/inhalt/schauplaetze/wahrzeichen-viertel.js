/* Autobattler · Stadtviertel für die Schauplätze (Florens 11.12.: „Die Stadtkarten sehen nicht aus wie Städte“).
   Bausteine über regWahrzeichen (20-schauplatz-register.js), alle rechteckig mit zweiter Halbachse zy:
   Marke [Art, x, y, z, Drehung, zy] – z = halbe Breite, zy = halbe Tiefe (fehlt zy, ist der Baustein quadratisch).
     pflaster_buerger  Kopfsteinpflaster, macht das Gelände frei (Grund unter einem ganzen Viertel; als Erstes legen)
     pflaster_arm      Lehm mit lückenhaftem Pflaster, Pfützen (Unterstadt, Vorstadt)
     pflaster_platz    große helle Steinplatten (Plätze im Gildenviertel)
     block_buerger     Häuserblock: Häuser rundum an der Straße, innen ein Hof (Gärten, Brunnen); Gelände Dorf
     block_arm         dasselbe ärmlich: Holzschindeln, Stroh, geflickte Dächer, Schuppen und Wäscheleinen im Hof
     block_reich       dasselbe vornehm: Schiefer, Kupfer, Ziergärten mit Springbrunnen
     markt             Marktstände mit gestreiften Planen, Kisten und Körben (Gelände bleibt frei)
     stadtbaum         Baum auf Platz oder Straße (Gelände bleibt frei)
     karren            Handkarren mit Ladung
   Die Muster hängen nur vom Ort der Marke ab (Saat aus der Lage auf der Leinwand) – gespiegelte Blöcke sehen anders aus,
   dieselbe Karte immer gleich. Keine Aura (aura: false, 39-gfx-life.js). Pflaster als Kachel einmal je Stil gemalt. */
{
  /* Zufall aus einer Saat (Park-Miller), damit jede Marke ihr eigenes, festes Muster bekommt */
  const saat = s => {
      let q = Math.abs(Math.round(s)) % 2147483646 || 1;
      return () => (q = (q * 16807) % 2147483647) / 2147483647;
    },
    /* Saat aus der Lage der Marke auf der Leinwand (Verschiebung der Zeichenmatrix) */
    ortSaat = H => {
      const m = H.g.getTransform ? H.g.getTransform() : { e: 1, f: 1 };
      return m.e * 7.31 + m.f * 13.7 + 101;
    },
    farbe = (c, f) => {
      const [r, g, b] = c;
      return `rgb(${Math.max(0, Math.min(255, Math.round(r * f)))},${Math.max(0, Math.min(255, Math.round(g * f)))},${Math.max(0, Math.min(255, Math.round(b * f)))})`;
    };

  /* ---------- Pflaster ---------- */
  /* Stile: w/h Steingröße in Schritten, fuge Fugenfarbe, c Steinfarben, luecke Anteil fehlender Steine,
     t Kachelgröße in Schritten, flecken Abnutzung, pfuetzen Pfützen je 100 Quadratschritt, rand Rinnstein */
  const PFL = {
    buerger: { w: 0.85, h: 0.6, fuge: [92, 84, 72], c: [[150, 142, 128], [138, 132, 122], [160, 150, 132], [128, 122, 114], [148, 136, 116]], luecke: 0, t: 12, flecken: 'rgba(70,58,40,.10)', pfuetzen: 0.05, rand: [104, 96, 84] },
    arm: { w: 0.9, h: 0.65, fuge: [112, 92, 64], c: [[136, 124, 104], [124, 114, 98], [146, 132, 108], [118, 106, 90]], luecke: 0.38, t: 12, flecken: 'rgba(84,62,36,.16)', pfuetzen: 0.18, rand: [96, 80, 58] },
    platz: { w: 1.6, h: 1.3, fuge: [138, 128, 110], c: [[196, 186, 164], [186, 176, 156], [204, 194, 172], [178, 170, 152]], luecke: 0, t: 12.8, flecken: 'rgba(90,76,52,.07)', pfuetzen: 0, rand: [150, 140, 120] }
  };
  const KACHEL = {};
  /* Kachel eines Stils (Bildpunkte, ganze Pixel – Pixelgrafik) */
  const kachel = (st, PX) => {
    const key = st + '|' + PX;
    if (KACHEL[key]) return KACHEL[key];
    const S = PFL[st],
      rh = Math.max(2, Math.round(S.h * PX)),
      n = rh * Math.max(4, Math.round((S.t * PX) / rh)),
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      rnd = saat(st.length * 977 + 31);
    g.fillStyle = farbe(S.fuge, 1);
    g.fillRect(0, 0, n, n);
    /* Lehmgrund: etwas Körnung */
    if (S.luecke) for (let k = 0; k < (n * n) / 40; k++) {
      g.fillStyle = farbe(S.fuge, 0.86 + rnd() * 0.24);
      g.fillRect((rnd() * n) | 0, (rnd() * n) | 0, 1 + ((rnd() * 2) | 0), 1);
    }
    const stein = (x, y, w, h, c) => {
      for (const dx of [0, -n, n]) {
        const xx = x + dx;
        if (xx + w < 0 || xx > n) continue;
        g.fillStyle = farbe(c, 1);
        g.fillRect(xx + 1, y + 1, w - 1, h - 1);
        /* Licht von oben links, Schatten unten rechts */
        g.fillStyle = farbe(c, 1.14);
        g.fillRect(xx + 1, y + 1, w - 2, 1);
        g.fillStyle = farbe(c, 0.8);
        g.fillRect(xx + 1, y + h - 1, w - 1, 1);
        g.fillRect(xx + w - 1, y + 1, 1, h - 1);
      }
    };
    for (let y = 0; y < n; y += rh) {
      let x = -Math.round(rnd() * S.w * PX);
      while (x < n) {
        const w = Math.max(2, Math.round(S.w * PX * (0.7 + rnd() * 0.6))),
          c = S.c[(rnd() * S.c.length) | 0],
          f = 0.92 + rnd() * 0.16;
        if (rnd() >= S.luecke) stein(x, y, w, rh, c.map(v => v * f));
        x += w;
      }
    }
    return (KACHEL[key] = c);
  };
  const pflaster = st => ({
    aura: false,
    ter: (u, v, rr, z, zy) => (Math.abs(u) < z && Math.abs(v) < (zy || z) ? TC.plain : undefined),
    draw(z, H, zy) {
      if (typeof document === 'undefined') return;
      zy = zy || z;
      const { g, P } = H,
        S = PFL[st],
        rnd = saat(ortSaat(H));
      g.save();
      g.fillStyle = g.createPattern(kachel(st, H.PX), 'repeat');
      g.fillRect(P(-z), P(-zy), P(2 * z), P(2 * zy));
      g.restore();
      /* abgetretene und schmutzige Stellen */
      const n = Math.round((z * zy) / 6);
      for (let k = 0; k < n; k++) {
        const x = (rnd() * 2 - 1) * (z - 1),
          y = (rnd() * 2 - 1) * (zy - 1),
          r = 1 + rnd() * 2.6;
        g.fillStyle = S.flecken;
        g.beginPath();
        g.ellipse(P(x), P(y), P(r), P(r * (0.5 + rnd() * 0.5)), rnd() * 3, 0, 7);
        g.fill();
      }
      /* Pfützen: dunkler Rand, Himmel im Wasser */
      const np = Math.round(((4 * z * zy) / 100) * S.pfuetzen);
      for (let k = 0; k < np; k++) {
        const x = (rnd() * 2 - 1) * (z - 2),
          y = (rnd() * 2 - 1) * (zy - 2),
          r = 0.6 + rnd() * 1.1;
        g.fillStyle = 'rgba(60,52,40,.35)';
        g.beginPath();
        g.ellipse(P(x), P(y), P(r * 1.1), P(r * 0.7), 0.3, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(120,140,150,.55)';
        g.beginPath();
        g.ellipse(P(x - 0.05), P(y - 0.05), P(r * 0.85), P(r * 0.5), 0.3, 0, 7);
        g.fill();
        H.rect(x - r * 0.3, y - r * 0.15, r * 0.5, 0.1, 'rgba(220,232,238,.55)');
      }
      /* Rinnstein am Rand */
      g.strokeStyle = farbe(S.rand, 1);
      g.lineWidth = P(0.3);
      g.strokeRect(P(-z + 0.15), P(-zy + 0.15), P(2 * z - 0.3), P(2 * zy - 0.3));
    }
  });
  regWahrzeichen('pflaster_buerger', pflaster('buerger'));
  regWahrzeichen('pflaster_arm', pflaster('arm'));
  regWahrzeichen('pflaster_platz', pflaster('platz'));

  /* ---------- Häuserblöcke ---------- */
  /* Dachfarben: [Licht, Mitte, Schatten], Art der Deckung (ziegel, schindel, stroh, schiefer) */
  const DAECHER = {
    ziegel: { c: [[184, 92, 62], [156, 74, 48], [122, 56, 36]], d: 'ziegel' },
    ziegel2: { c: [[196, 116, 76], [168, 94, 60], [132, 72, 46]], d: 'ziegel' },
    schiefer: { c: [[122, 134, 148], [96, 106, 120], [74, 82, 94]], d: 'schiefer' },
    schindel: { c: [[138, 108, 76], [114, 88, 60], [88, 66, 44]], d: 'schindel' },
    stroh: { c: [[200, 172, 110], [176, 148, 90], [138, 112, 66]], d: 'stroh' },
    moos: { c: [[118, 126, 82], [98, 106, 66], [76, 82, 50]], d: 'schindel' },
    kupfer: { c: [[118, 168, 146], [92, 142, 122], [70, 112, 96]], d: 'schiefer' }
  };
  /* Stile: dach Gewichte (ein Hauptdach je Block, jedes dritte Haus weicht ab), tiefe Haustiefe, bw Hausbreite (Schritte),
     breit Anteil breiter Häuser (First längs der Straße), hof Boden, zaun Parzellengrenzen, hofdinge, hinter Anteil
     Hinterhäuser, flick Flicken, gaube Gauben, gold Knauf */
  const BLOCKSTIL = {
    buerger: { dach: { ziegel: 5, ziegel2: 3, schiefer: 2, schindel: 1 }, tiefe: 5, bw: 3.4, breit: 0.4, hof: [112, 120, 78], zaun: 'rgba(96,74,48,.9)', hofdinge: ['beet', 'baum', 'brunnen', 'schuppen', 'beet', 'holz'], hinter: 0.35, flick: 0, gaube: 0.35 },
    arm: { dach: { schindel: 5, stroh: 3, moos: 2, ziegel: 1 }, tiefe: 4.6, bw: 2.9, breit: 0.3, hof: [112, 96, 70], zaun: 'rgba(84,62,40,.9)', hofdinge: ['schuppen', 'holz', 'waesche', 'schuppen', 'pfuetze', 'waesche', 'beet'], hinter: 0.45, flick: 0.5, gaube: 0.05 },
    reich: { dach: { schiefer: 5, ziegel: 2, kupfer: 1 }, tiefe: 5.6, bw: 4.2, breit: 0.55, hof: [98, 128, 74], zaun: 'rgba(170,160,140,.95)', hofdinge: ['garten', 'baum', 'baum', 'beet'], hinter: 0.2, flick: 0, gaube: 0.5, gold: 0.25 }
  };
  const waehle = (W, r) => {
    let s = 0;
    for (const k in W) s += W[k];
    let x = r * s;
    for (const k in W) if ((x -= W[k]) < 0) return k;
    return Object.keys(W)[0];
  };
  /* ein Haus in Draufsicht: Satteldach, First längs der längeren Seite; strasse = Richtung zur Straße (Einheitsvektor) */
  const haus = (H, S, rnd, x, y, w, h, strasse, haupt) => {
    const { g, P, poly, rect, INK } = H,
      D = DAECHER[haupt && rnd() < 0.68 ? haupt : waehle(S.dach, rnd())],
      f = 0.94 + rnd() * 0.1,
      C = [farbe(D.c[0], f), farbe(D.c[1].map((v, k) => (v + D.c[2][k]) / 2), f), farbe(D.c[2], f * 0.92)],
      quer = w >= h,
      a = w / 2,
      b = h / 2;
    /* Dachflächen: First waagrecht → obere Fläche im Licht; First senkrecht → linke Fläche im Licht */
    if (quer) {
      poly([[x - a, y - b], [x + a, y - b], [x + a, y], [x - a, y]], C[0], INK, 0.07);
      poly([[x - a, y], [x + a, y], [x + a, y + b], [x - a, y + b]], C[1], INK, 0.07);
      rect(x, y + b - 0.12, w - 0.1, 0.16, C[2]);
    } else {
      poly([[x - a, y - b], [x, y - b], [x, y + b], [x - a, y + b]], C[0], INK, 0.07);
      poly([[x, y - b], [x + a, y - b], [x + a, y + b], [x, y + b]], C[1], INK, 0.07);
      rect(x + a - 0.12, y, 0.16, h - 0.1, C[2]);
    }
    /* Deckung: Reihen parallel zum First, Stroh in Halmen quer dazu */
    g.fillStyle = D.d === 'stroh' ? 'rgba(90,70,30,.28)' : 'rgba(30,20,12,.2)';
    const st = D.d === 'schiefer' ? 0.3 : D.d === 'stroh' ? 0.22 : 0.36;
    if (D.d === 'stroh') {
      for (let k = (quer ? -a : -b) + 0.15; k < (quer ? a : b) - 0.1; k += st)
        quer ? g.fillRect(P(x + k), P(y - b + 0.1), Math.max(1, P(0.05)), P(h - 0.2)) : g.fillRect(P(x - a + 0.1), P(y + k), P(w - 0.2), Math.max(1, P(0.05)));
    } else {
      for (let k = st; k < (quer ? b : a) - 0.05; k += st)
        for (const sg of [-1, 1])
          quer ? g.fillRect(P(x - a + 0.06), P(y + sg * k), P(w - 0.12), Math.max(1, P(0.05))) : g.fillRect(P(x + sg * k), P(y - b + 0.06), Math.max(1, P(0.05)), P(h - 0.12));
      /* Ziegel: versetzte Stoßfugen */
      if (D.d === 'ziegel' || D.d === 'schindel')
        for (let k = st / 2; k < (quer ? b : a); k += st)
          for (const sg of [-1, 1])
            for (let q = ((k / st) % 2) * 0.25 - (quer ? a : b) + 0.3; q < (quer ? a : b) - 0.1; q += 0.5)
              quer ? g.fillRect(P(x + q), P(y + sg * k - st / 2), Math.max(1, P(0.04)), P(st * 0.8)) : g.fillRect(P(x + sg * k - st / 2), P(y + q), P(st * 0.8), Math.max(1, P(0.04)));
    }
    /* First hell */
    quer ? rect(x, y, w - 0.1, 0.12, farbe(D.c[0], 1.18)) : rect(x, y, 0.12, h - 0.1, farbe(D.c[0], 1.18));
    /* Flicken auf armen Dächern */
    if (rnd() < S.flick) {
      const px = x + (rnd() - 0.5) * (w - 1.2),
        py = y + (rnd() - 0.5) * (h - 1.2);
      rect(px, py, 0.6 + rnd() * 0.5, 0.5 + rnd() * 0.4, farbe(DAECHER[rnd() < 0.5 ? 'schindel' : 'stroh'].c[1], 0.9), 'rgba(30,20,12,.6)', 0.04);
    }
    /* Gaube auf der Straßenseite */
    if (rnd() < S.gaube && Math.min(w, h) > 2.6) {
      const gx = x + strasse[0] * (a * 0.45),
        gy = y + strasse[1] * (b * 0.45);
      rect(gx, gy, quer ? 0.8 : 0.7, quer ? 0.7 : 0.8, C[1], INK, 0.05);
      rect(gx + strasse[0] * 0.2, gy + strasse[1] * 0.2, 0.3, 0.3, 'rgba(40,36,40,.85)');
    }
    /* Schornstein */
    if (rnd() < 0.65) {
      const sx = x + (quer ? (rnd() - 0.5) * (w - 1.2) : -a * 0.35),
        sy = y + (quer ? -b * 0.35 : (rnd() - 0.5) * (h - 1.2));
      rect(sx + 0.12, sy + 0.16, 0.5, 0.5, 'rgba(20,14,8,.45)');
      rect(sx, sy, 0.5, 0.5, '#8a6e5a', INK, 0.05);
      rect(sx, sy, 0.28, 0.28, '#2e2420');
    }
    /* Knauf in Gold auf vornehmen Häusern */
    if (S.gold && rnd() < S.gold) H.circ(x, y, 0.2, '#d4aa40', INK, 0.04);
  };
  /* Dinge im Hof */
  const HOF = {
    beet(H, rnd, x, y, w, h) {
      const bw = Math.min(w, 3.2),
        bh = Math.min(h, 2.2);
      H.rect(x, y, bw, bh, '#6e5434', 'rgba(60,40,20,.7)', 0.06);
      for (let k = -bh / 2 + 0.35; k < bh / 2 - 0.2; k += 0.45) H.rect(x, y + k, bw - 0.4, 0.2, rnd() < 0.5 ? '#6a9a4a' : '#88a850');
    },
    garten(H, rnd, x, y, w, h) {
      H.rect(x, y, w - 0.4, h - 0.4, '#7aa05a', 'rgba(60,80,40,.5)', 0.06);
      H.rect(x, y, w - 0.4, 0.5, '#cfc2a0');
      H.rect(x, y, 0.5, h - 0.4, '#cfc2a0');
      H.circ(x, y, 0.75, '#b8b0a0', H.INK, 0.05);
      H.circ(x, y, 0.45, '#7ab0c8');
    },
    baum(H, rnd, x, y) {
      H.circ(x + 0.5, y + 0.6, 1.3, 'rgba(20,14,8,.35)');
      H.circ(x, y, 1.3, '#4e7a3a', H.INK, 0.06);
      H.circ(x - 0.35, y - 0.35, 0.75, '#6a9a4a');
      H.circ(x - 0.5, y - 0.5, 0.3, '#8ab860');
    },
    brunnen(H, rnd, x, y) {
      H.circ(x, y, 0.7, '#9a9284', H.INK, 0.06);
      H.circ(x, y, 0.42, '#2c4a5a');
      H.rect(x, y - 0.75, 1.4, 0.12, '#5a4028');
    },
    schuppen(H, rnd, x, y, w, h) {
      const sw = Math.min(w - 0.4, 2 + rnd()),
        sh = Math.min(h - 0.4, 1.4 + rnd() * 0.6);
      H.rect(x + 0.25, y + 0.3, sw, sh, 'rgba(20,14,8,.35)');
      H.rect(x, y, sw, sh, '#7a5c3c', H.INK, 0.06);
      for (let k = -sw / 2 + 0.3; k < sw / 2; k += 0.3) H.rect(x + k, y, 0.04, sh - 0.1, 'rgba(40,26,14,.45)');
    },
    holz(H, rnd, x, y) {
      for (let k = 0; k < 6; k++) H.circ(x - 0.8 + (k % 3) * 0.5, y - 0.2 + ((k / 3) | 0) * 0.45, 0.24, '#a07a4a', 'rgba(60,40,20,.8)', 0.04);
    },
    waesche(H, rnd, x, y, w) {
      const l = Math.min(w - 0.6, 3.4);
      H.rect(x, y, l, 0.05, 'rgba(60,50,40,.8)');
      const F = ['#e8e2d0', '#a8b8d0', '#d0a090', '#e8e2d0', '#b0c090'];
      for (let q = -l / 2 + 0.3; q < l / 2 - 0.2; q += 0.55) H.rect(q + x, y + 0.22, 0.38, 0.4, F[(rnd() * F.length) | 0]);
    },
    pfuetze(H, rnd, x, y) {
      H.circ(x, y, 0.8, 'rgba(80,70,56,.6)');
      H.circ(x - 0.1, y - 0.1, 0.55, 'rgba(140,160,170,.8)');
    }
  };
  const block = st => ({
    aura: false,
    eigen: true,
    ter: (u, v, rr, z, zy) => (Math.abs(u) < z - 0.4 && Math.abs(v) < (zy || z) - 0.4 ? TC.village : undefined),
    draw(z, H, zy) {
      zy = zy || z;
      const S = BLOCKSTIL[st],
        rnd = saat(ortSaat(H)),
        D = Math.min(S.tiefe, zy * 0.95, z * 0.95);
      /* Häuserzeilen planen: oben und unten über die ganze Breite, links und rechts dazwischen */
      const haupt = waehle(S.dach, rnd()),
        HS = [],
        breite = () => S.bw * (rnd() < S.breit ? 1.5 + rnd() * 0.5 : 0.8 + rnd() * 0.4);
      for (const sg of [-1, 1]) {
        let x = -z;
        while (x < z - 0.3) {
          let w = breite();
          if (z - x - w < S.bw * 0.6) w = z - x;
          HS.push([x + w / 2, sg * (zy - D / 2), w, D, [0, sg]]);
          x += w;
        }
      }
      const iw = 2 * z - 2 * D,
        ih = 2 * zy - 2 * D;
      if (ih > 0.6)
        for (const sg of [-1, 1]) {
          let y = -zy + D;
          while (y < zy - D - 0.3) {
            let h = breite();
            if (zy - D - y - h < S.bw * 0.6) h = zy - D - y;
            HS.push([sg * (z - D / 2), y + h / 2, D, h, [sg, 0]]);
            y += h;
          }
        }
      /* Schatten des ganzen Blocks, Hofboden */
      H.shadow(() => H.rect(0, 0, 2 * z, 2 * zy, 'rgba(20,14,8,.42)'), 0.9, 1.2);
      H.rect(0, 0, 2 * z, 2 * zy, farbe(S.hof, 1), H.INK, 0.1);
      if (iw > 1.2 && ih > 1.2) {
        for (let k = 0; k < (iw * ih) / 3; k++) H.circ((rnd() - 0.5) * iw, (rnd() - 0.5) * ih, 0.3 + rnd() * 0.5, farbe(S.hof, 0.88 + rnd() * 0.24));
        /* Parzellen: jedes Haus der oberen und unteren Zeile hat seinen Hofteil bis zur Mitte, Zäune dazwischen */
        const zaun = (x1, y1, x2, y2) => {
          H.g.strokeStyle = S.zaun;
          H.g.lineWidth = Math.max(1, H.P(0.14));
          H.g.beginPath();
          H.g.moveTo(H.P(x1), H.P(y1));
          H.g.lineTo(H.P(x2), H.P(y2));
          H.g.stroke();
        };
        if (ih > 3) zaun(-iw / 2, 0, iw / 2, 0);
        for (const [hx, hy, w, , st] of HS) {
          if (st[0] || hx + w / 2 <= -iw / 2 || hx - w / 2 >= iw / 2) continue;
          const x1 = Math.max(-iw / 2, hx - w / 2),
            x2 = Math.min(iw / 2, hx + w / 2),
            pw = x2 - x1,
            y0 = st[1] * (ih / 2),
            ph = ih > 3 ? ih / 2 : ih;
          if (pw < 0.8) continue;
          if (x2 < iw / 2 - 0.2) zaun(x2, y0, x2, ih > 3 ? 0 : -y0);
          const cx = (x1 + x2) / 2,
            cy = y0 - (st[1] * ph) / 2;
          /* Hinterhaus am Vorderhaus oder etwas im Hof */
          if (rnd() < S.hinter && pw > 1.6) {
            const t = Math.min(ph - 0.6, 1.6 + rnd() * 1.4);
            haus(H, S, rnd, cx, y0 - (st[1] * t) / 2, pw - 0.3, t, [0, -st[1]], haupt);
          } else if (rnd() < 0.8) HOF[S.hofdinge[(rnd() * S.hofdinge.length) | 0]](H, rnd, cx, cy, pw, ph);
        }
      }
      /* Vorderhäuser darüber */
      for (const [x, y, w, h, st] of HS) haus(H, S, rnd, x, y, w, h, st, haupt);
    }
  });
  regWahrzeichen('block_buerger', block('buerger'));
  regWahrzeichen('block_arm', block('arm'));
  regWahrzeichen('block_reich', block('reich'));

  /* ---------- Markt, Bäume, Karren ---------- */
  const PLANE = [
    ['#b8402c', '#e8dcc0'],
    ['#2c5a9a', '#e8dcc0'],
    ['#4a7a3a', '#e0c860'],
    ['#8a3a6a', '#e8dcc0'],
    ['#c88a2c', '#7a4a20']
  ];
  regWahrzeichen('markt', {
    aura: false,
    draw(z, H, zy) {
      zy = zy || z;
      const rnd = saat(ortSaat(H)),
        { rect, circ, INK } = H;
      for (let y = -zy + 1.2; y < zy - 1; y += 3.4)
        for (let x = -z + 1.4; x < z - 1.2; x += 3.6) {
          if (rnd() < 0.18) continue;
          const [a, b] = PLANE[(rnd() * PLANE.length) | 0],
            px = x + (rnd() - 0.5) * 0.5,
            py = y + (rnd() - 0.5) * 0.4;
          /* Tisch und Waren vor dem Stand, dann die Plane in Streifen */
          rect(px, py + 1.15, 2.2, 0.6, '#8a6a44', INK, 0.04);
          for (let k = 0; k < 4; k++) circ(px - 0.8 + k * 0.53, py + 1.15, 0.18, ['#c8a040', '#a04030', '#6a8a3a', '#d8c8a0'][(rnd() * 4) | 0]);
          rect(px + 0.35, py + 0.4, 2.4, 1.7, 'rgba(20,14,8,.35)');
          rect(px, py, 2.4, 1.7, a, INK, 0.06);
          for (let k = -1.2 + 0.3; k < 1.2; k += 0.6) rect(px + k, py, 0.3, 1.66, b);
          rect(px, py, 2.4, 0.1, 'rgba(255,255,255,.25)');
          /* Kisten und Körbe daneben */
          if (rnd() < 0.6) rect(px + 1.6, py + 0.6, 0.6, 0.6, '#9a7244', INK, 0.04);
          if (rnd() < 0.5) circ(px - 1.6, py + 0.8, 0.32, '#c8b080', INK, 0.04);
        }
    }
  });
  regWahrzeichen('stadtbaum', {
    aura: false,
    draw(z, H) {
      const { circ } = H;
      circ(z * 0.35, z * 0.45, z, 'rgba(20,14,8,.35)');
      circ(0, 0, z, '#46703a', H.INK, 0.07);
      circ(-z * 0.15, z * 0.2, z * 0.6, '#3e6434');
      circ(-z * 0.28, -z * 0.25, z * 0.55, '#5e8e46');
      circ(-z * 0.4, -z * 0.4, z * 0.22, '#86b45e');
    }
  });
  regWahrzeichen('karren', {
    aura: false,
    draw(z, H) {
      const { rect, circ, INK } = H;
      rect(0.25, 0.3, 2 * z, z, 'rgba(20,14,8,.35)');
      rect(0, 0, 2 * z, z, '#8a6440', INK, 0.06);
      for (let k = 0; k < 3; k++) circ(-z * 0.5 + k * z * 0.5, 0, z * 0.28, ['#c8b080', '#9a7244', '#7a9a4a'][k], INK, 0.04);
      rect(z * 1.3, 0, z * 0.7, 0.1, '#6a4a2a');
      circ(-z * 0.2, -z * 0.55, z * 0.25, '#4a3a2a');
      circ(-z * 0.2, z * 0.55, z * 0.25, '#4a3a2a');
    }
  });
}
