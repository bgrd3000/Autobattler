/* Autobattler · Figuren nach Völkern: Gestalt, Rücken, Schultern, Kopf und Waffenform je Volk, dazu die Figuren der
   neuen Einheiten (Minotauren, Kriegslöwen, gepanzerte Kriegskeiler, Hellebarden, Wurfäxte).
   Genutzt von gfMan/gfWeapon/gfPaint (48-gfx-figures). Draufsicht, Blick nach oben (−y), r = halber Körper.

   Leitbilder:
     Barbaren     – breit, Fellumhang, wildes Haar mit Zöpfen, Schwere mit Hörnerhelm; rohe Klingen
     Dunkelelfen  – schlank, langer spitzer Umhang, Kapuze, Dornen-Schulterstücke; gebogene Klingen
     Zwerge       – klein und gedrungen, Bart nach vorn, Helm mit Rand, Schwere mit Kammhelm; kurze breite Klingen
     Ork-Ritter   – groß und wuchtig, grüne Fäuste, Topfhelm mit Helmzier, Wappenrock; schwere Klingen
     Hochelfen    – schlank, Federhut bzw. Morion mit Federbusch, Puffärmel; Degen mit Korb */
const GF_FOLK = {
  /* sc Größe, sw Schulterbreite, sd Rumpftiefe */
  ba: { sc: 1.02, sw: 0.96, sd: 0.52 },
  de: { sc: 0.97, sw: 0.8, sd: 0.44 },
  zw: { sc: 0.86, sw: 1.04, sd: 0.6 },
  or: { sc: 1.1, sw: 1.06, sd: 0.56 },
  he: { sc: 0.98, sw: 0.84, sd: 0.46 },
  '': { sc: 1, sw: 0.88, sd: 0.5 }
};
/* neue Völker (19-volk-*.js): Gestalt; Rücken, Schultern und Kopf zeichnen sie selbst (gfx.back/shoulders/head) */
for (const f in VOLK) if (VOLK[f].gfx && VOLK[f].gfx.folk) GF_FOLK[f] = VOLK[f].gfx.folk;
const gfVX = fc => typeof VOLK !== 'undefined' && VOLK[fc] && VOLK[fc].gfx;
/* Waffe je Einheit, wo die Rolle eine eigene Form verlangt (Hellebarden, Wurfäxte) */
const GF_UW = { hHW: 'halb', hHG: 'halb', zSW: 'halb', oBU: 'halb', zHB: 'halb', zKH: 'halb', zAW: 'taxe' };
const gfWpn = t => GF_UW[t] || wpnOf(t);

/* Rücken: Umhang, Fell, Mantel – hinter dem Rumpf */
function gfFolkBack(g, r, s, P, S) {
  const { fc, heavy } = s;
  if (gfVX(fc) && gfVX(fc).back && gfVX(fc).back(g, r, s, P, S)) return;
  if (fc === 'ba') {
    /* zottiges Fell mit Fransen */
    gfEll(g, 0, 0.38 * r, 0.84 * r, 0.44 * r, P.fur);
    g.strokeStyle = gfMix(P.fur, 1.25);
    g.lineWidth = r * 0.05;
    g.lineCap = 'round';
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.moveTo(k * 0.26 * r, 0.42 * r);
      g.lineTo(k * 0.3 * r, 0.66 * r);
      g.stroke();
    }
  } else if (fc === 'de') {
    /* langer spitzer Umhang */
    gfPoly(g, [[-0.62 * r, 0.05 * r], [0.62 * r, 0.05 * r], [0.42 * r, 0.8 * r], [0, 1.08 * r], [-0.42 * r, 0.8 * r]], heavy ? P.crest : S.dk);
  } else if (fc === 'or') {
    /* Wappenrock fällt nach hinten */
    gfPoly(g, [[-0.5 * r, 0.1 * r], [0.5 * r, 0.1 * r], [0.42 * r, 0.72 * r], [-0.42 * r, 0.72 * r]], S.cl);
    gfStick(g, 0, 0.15 * r, 0, 0.68 * r, r * 0.14, S.tr);
  } else if (fc === 'he' && heavy) {
    gfPoly(g, [[-0.55 * r, 0.05 * r], [0.55 * r, 0.05 * r], [0.48 * r, 0.75 * r], [-0.48 * r, 0.75 * r]], S.dk);
  } else if (fc === 'zw') {
    /* Rucksack/Lederschurz hinten */
    gfEll(g, 0, 0.4 * r, 0.5 * r, 0.3 * r, gfMix(P.fur, 0.9));
  }
}
/* Schultern: Schulterplatten, Dornen, Puffärmel – über dem Rumpf */
function gfFolkShoulders(g, r, s, P, S, F) {
  if (gfVX(s.fc) && gfVX(s.fc).shoulders && gfVX(s.fc).shoulders(g, r, s, P, S, F)) return;
  const { fc, heavy } = s,
    x = (F.sw - 0.12) * r;
  if (fc === 'de') {
    if (heavy || s.b === 'cav')
      for (const k of [-1, 1]) {
        gfPoly(g, [[k * (x - 0.22 * r), -0.2 * r], [k * (x + 0.28 * r), -0.12 * r], [k * (x + 0.05 * r), 0.22 * r]], P.mt);
        gfPoly(g, [[k * (x + 0.05 * r), -0.18 * r], [k * (x + 0.42 * r), -0.42 * r], [k * (x + 0.2 * r), -0.08 * r]], gfMix(P.mt, 1.2), 1);
      }
    else for (const k of [-1, 1]) gfEll(g, k * x, -0.02 * r, 0.18 * r, 0.24 * r, S.dk, 0, 1);
  } else if (fc === 'or') {
    /* wuchtige runde Schulterstücke, auch bei leichten Orks */
    for (const k of [-1, 1]) {
      gfEll(g, k * x, -0.02 * r, (heavy ? 0.36 : 0.3) * r, (heavy ? 0.34 : 0.28) * r, P.mt);
      gfEll(g, k * x, -0.02 * r, 0.1 * r, 0.1 * r, gfMix(P.mt, 1.3), 0, 1);
    }
  } else if (fc === 'zw') {
    for (const k of [-1, 1]) gfEll(g, k * x, -0.02 * r, (heavy ? 0.32 : 0.24) * r, (heavy ? 0.3 : 0.24) * r, heavy ? P.mt : gfMix(P.fur, 1.1));
  } else if (fc === 'he') {
    /* geschlitzte Puffärmel, Schwere mit polierten Platten */
    for (const k of [-1, 1]) {
      gfEll(g, k * x, 0, 0.24 * r, 0.27 * r, heavy ? gfMix(P.mt, 1.12) : S.tr, 0, 1.2);
      if (!heavy) gfStick(g, k * x, -0.18 * r, k * x, 0.18 * r, r * 0.05, S.cl);
    }
  } else if (fc === 'ba') {
    if (heavy) for (const k of [-1, 1]) gfEll(g, k * x, -0.02 * r, 0.3 * r, 0.28 * r, P.mt);
    else gfEll(g, 0, -0.26 * r, 0.52 * r, 0.14 * r, P.fur, 0, 1);
  } else if (heavy) for (const k of [-1, 1]) gfEll(g, k * x, -0.02 * r, 0.3 * r, 0.3 * r, P.mt);
}
/* Kopf von oben je Volk (ersetzt den alten Einheitskopf) */
function gfFolkHead(g, r, fc, side, P, heavy) {
  if (gfVX(fc) && gfVX(fc).head && gfVX(fc).head(g, r, fc, side, P, heavy)) return;
  const S = GF_SIDE[side],
    y = -0.02 * r,
    h = 0.4 * r;
  switch (fc) {
    case 'ba':
      if (heavy) {
        /* Hörnerhelm */
        for (const k of [-1, 1]) {
          g.lineCap = 'round';
          g.strokeStyle = '#111';
          g.lineWidth = r * 0.2;
          g.beginPath();
          g.moveTo(k * 0.3 * r, y);
          g.quadraticCurveTo(k * 0.75 * r, y - 0.05 * r, k * 0.7 * r, y - 0.42 * r);
          g.stroke();
          g.strokeStyle = '#e8dcc0';
          g.lineWidth = r * 0.12;
          g.stroke();
        }
        gfEll(g, 0, y, h, h * 1.05, P.mt);
        gfStick(g, 0, y - h, 0, y + h * 0.6, r * 0.08, gfMix(P.mt, 1.3));
      } else {
        /* wildes Haar mit zwei Zöpfen */
        gfEll(g, 0, y + 0.04 * r, h * 1.08, h * 1.12, P.hr);
        for (const k of [-1, 1]) gfStick(g, k * 0.22 * r, y + 0.25 * r, k * 0.32 * r, y + 0.7 * r, r * 0.11, gfMix(P.hr, 0.85));
        gfEll(g, -0.1 * r, y - 0.1 * r, 0.14 * r, 0.1 * r, gfMix(P.hr, 1.25), 0, 0);
      }
      break;
    case 'de':
      if (heavy) {
        /* hoher Kammhelm */
        gfEll(g, 0, y, h * 0.95, h * 1.1, P.mt);
        gfPoly(g, [[-0.08 * r, y - h * 1.5], [0.08 * r, y - h * 1.5], [0.1 * r, y + h], [-0.1 * r, y + h]], P.crest);
      } else {
        /* spitze Kapuze, die nach hinten fällt */
        gfPoly(g, [[-h, y - 0.05 * r], [0, y - h * 1.15], [h, y - 0.05 * r], [h * 0.6, y + h * 0.9], [0, y + h * 1.45], [-h * 0.6, y + h * 0.9]], S.dk);
        gfEll(g, 0, y - 0.05 * r, h * 0.55, h * 0.6, P.hr, 0, 1);
      }
      break;
    case 'zw':
      /* mächtiger Bart nach vorn über die Brust, geflochten, mit Metallringen */
      gfPoly(g, [[-0.42 * r, y - 0.1 * r], [0.42 * r, y - 0.1 * r], [0.36 * r, y - 0.72 * r], [0.12 * r, y - 1.12 * r], [-0.12 * r, y - 1.12 * r], [-0.36 * r, y - 0.72 * r]], P.beard);
      for (const k of [-1, 1]) gfStick(g, k * 0.13 * r, y - 0.55 * r, k * 0.1 * r, y - 1.05 * r, r * 0.1, gfMix(P.beard, 0.8));
      for (const k of [-1, 1]) gfEll(g, k * 0.11 * r, y - 0.9 * r, 0.07 * r, 0.05 * r, '#c9a24a', 0, 1);
      if (heavy) {
        gfEll(g, 0, y, h * 1.02, h, P.mt);
        gfStick(g, 0, y - h, 0, y + h, r * 0.14, gfMix(P.mt, 1.3));
        gfEll(g, 0, y, 0.1 * r, 0.1 * r, S.tr, 0, 1);
      } else {
        gfEll(g, 0, y, 0.5 * r, 0.48 * r, gfMix(P.mt, 0.95));
        gfEll(g, 0, y, 0.34 * r, 0.32 * r, P.mt, 0, 1);
        gfEll(g, 0, y, 0.08 * r, 0.08 * r, gfMix(P.mt, 1.35), 0, 0);
      }
      break;
    case 'or':
      if (heavy) {
        /* Topfhelm mit Sehschlitz und Helmzier (Hörner in Seitenfarbe) */
        for (const k of [-1, 1]) gfStick(g, k * 0.2 * r, y - 0.1 * r, k * 0.55 * r, y + 0.15 * r, r * 0.12, S.tr);
        gfPoly(g, [[-h, y - h * 0.9], [h, y - h * 0.9], [h * 1.02, y + h], [-h * 1.02, y + h]], P.mt);
        gfStick(g, -h * 0.7, y - h * 0.35, h * 0.7, y - h * 0.35, r * 0.06, '#111');
        gfStick(g, 0, y - h * 0.8, 0, y + h * 0.9, r * 0.05, gfMix(P.mt, 1.3));
      } else {
        /* Kettenhaube, Hauer sichtbar */
        gfEll(g, 0, y, 0.47 * r, 0.47 * r, gfMix(P.mt, 0.9));
        gfEll(g, 0, y, h * 0.7, h * 0.7, P.mt, 0, 1);
        for (const k of [-1, 1]) gfPoly(g, [[k * 0.14 * r, y - 0.38 * r], [k * 0.2 * r, y - 0.62 * r], [k * 0.26 * r, y - 0.36 * r]], '#f0e8d0', 1);
      }
      break;
    case 'he':
      if (heavy) {
        /* Morion mit Kamm und Federbusch */
        gfEll(g, 0, y, h * 1.15, h * 1.0, gfMix(P.mt, 1.08));
        gfStick(g, 0, y - h * 1.05, 0, y + h * 1.05, r * 0.1, gfMix(P.mt, 1.3));
        g.lineCap = 'round';
        g.strokeStyle = P.plume;
        g.lineWidth = r * 0.14;
        g.beginPath();
        g.moveTo(0, y + 0.1 * r);
        g.quadraticCurveTo(0.3 * r, y + 0.35 * r, 0.22 * r, y + 0.72 * r);
        g.stroke();
      } else {
        /* breiter Barett-Hut mit Feder */
        gfEll(g, 0, y, 0.58 * r, 0.5 * r, S.cl);
        gfEll(g, 0, y, 0.36 * r, 0.32 * r, gfMix(S.cl, 0.85), 0, 1);
        g.lineCap = 'round';
        g.strokeStyle = '#111';
        g.lineWidth = r * 0.17;
        g.beginPath();
        g.moveTo(0.1 * r, y);
        g.quadraticCurveTo(0.42 * r, y + 0.05 * r, 0.46 * r, y + 0.48 * r);
        g.stroke();
        g.strokeStyle = P.plume;
        g.lineWidth = r * 0.11;
        g.stroke();
      }
      break;
    default:
      gfEll(g, 0, y, h, h, heavy ? P.mt : P.hr);
  }
}
/* Klingen je Volk: Form statt Einheitsschwert */
function gfFolkSword(g, r, P, fc) {
  const mt = P.mt;
  if (fc === 'de') {
    /* gebogene Klinge */
    gfPoly(g, [[-0.07 * r, 0.05 * r], [0.07 * r, 0.05 * r], [0.2 * r, -0.7 * r], [0.06 * r, -1.3 * r], [-0.02 * r, -0.7 * r]], gfMix(mt, 1.25), 1.2);
    gfStick(g, -0.2 * r, -0.02 * r, 0.2 * r, 0.06 * r, r * 0.08, gfMix(mt, 0.7));
  } else if (fc === 'he') {
    /* Degen mit Korb */
    gfStick(g, 0, 0.1 * r, 0, -1.45 * r, r * 0.07, gfMix(mt, 1.35));
    gfEll(g, 0, -0.06 * r, 0.2 * r, 0.14 * r, gfMix(mt, 1.1), 0, 1);
  } else if (fc === 'or') {
    /* breites Haumesser */
    gfPoly(g, [[-0.1 * r, 0.05 * r], [0.12 * r, 0.05 * r], [0.2 * r, -1.1 * r], [-0.06 * r, -1.25 * r]], gfMix(mt, 1.15), 1.2);
    gfStick(g, -0.26 * r, -0.02 * r, 0.26 * r, -0.02 * r, r * 0.12, gfMix(mt, 0.75));
  } else if (fc === 'zw') {
    /* kurzes breites Schwert */
    gfPoly(g, [[-0.1 * r, 0.05 * r], [0.1 * r, 0.05 * r], [0.11 * r, -0.85 * r], [0, -1.02 * r], [-0.11 * r, -0.85 * r]], gfMix(mt, 1.25), 1.2);
    gfStick(g, -0.24 * r, -0.02 * r, 0.24 * r, -0.02 * r, r * 0.12, '#c9a24a');
  } else {
    gfStick(g, 0, 0.1 * r, 0, -1.25 * r, r * 0.14, gfMix(mt, 1.25));
    gfStick(g, -0.22 * r, -0.05 * r, 0.22 * r, -0.05 * r, r * 0.1, gfMix(mt, 0.8));
  }
}
/* neue Waffen: Hellebarde (Axtblatt, Spitze, Haken) und Wurfäxte (kurz, eine in der Hand, zwei am Gürtel) */
function gfFolkWeapon(g, w, r, P) {
  if (w === 'halb') {
    gfStick(g, 0, 0.9 * r, 0, -2.1 * r, r * 0.09, P.wood);
    gfPoly(g, [[0, -2.42 * r], [0.08 * r, -2.1 * r], [-0.08 * r, -2.1 * r]], gfMix(P.mt, 1.3), 1.2);
    gfPoly(g, [[0.04 * r, -2.08 * r], [0.48 * r, -2.2 * r], [0.52 * r, -1.72 * r], [0.04 * r, -1.82 * r]], gfMix(P.mt, 1.15), 1.2);
    gfPoly(g, [[-0.04 * r, -2.0 * r], [-0.32 * r, -1.98 * r], [-0.04 * r, -1.88 * r]], gfMix(P.mt, 1.0), 1);
    return true;
  }
  if (w === 'taxe') {
    gfStick(g, 0, 0.15 * r, 0, -0.75 * r, r * 0.1, P.wood);
    gfPoly(g, [[0, -0.75 * r], [0.36 * r, -0.88 * r], [0.4 * r, -0.5 * r], [0, -0.56 * r]], gfMix(P.mt, 1.2), 1.2);
    return true;
  }
  return false;
}

/* ---------- Figuren der neuen Einheiten ---------- */
/* Minotaurus: Stierkopf mit Hörnern, breite fellige Schultern, Doppelaxt */
function gfMinotaur(g, r, s, fr) {
  const S = GF_SIDE[s.side],
    walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    fur = '#5a3a2a',
    [rot, fwd] = gfPose('axe', fr);
  g.save();
  g.scale(1.35, 1.35);
  /* Hufe */
  for (const k of [-1, 1]) gfEll(g, k * 0.36 * r, 0.18 * r - k * walk * 0.42 * r, 0.18 * r, 0.24 * r, '#2a1e16', 0, 1.2);
  /* Rumpf: Fell, Lendentuch in Seitenfarbe */
  gfEll(g, 0, 0.1 * r, 0.98 * r, 0.6 * r, fur);
  gfEll(g, 0, 0.3 * r, 0.6 * r, 0.3 * r, S.cl);
  gfStick(g, -0.5 * r, 0.3 * r, 0.5 * r, 0.3 * r, r * 0.07, S.tr);
  for (const k of [-1, 1]) gfEll(g, k * 0.82 * r, -0.02 * r, 0.3 * r, 0.3 * r, gfMix(fur, 1.15));
  /* Doppelaxt in der rechten Hand */
  g.save();
  g.translate(0.72 * r, -0.36 * r + fwd * r);
  g.rotate(rot);
  gfStick(g, 0, 0.4 * r, 0, -1.4 * r, r * 0.13, '#4a3020');
  for (const k of [-1, 1]) gfPoly(g, [[0, -1.32 * r], [k * 0.58 * r, -1.55 * r], [k * 0.62 * r, -0.92 * r], [0, -1.04 * r]], '#b0b4ba', 1.4);
  g.restore();
  gfEll(g, 0.72 * r, -0.36 * r + fwd * r, 0.17 * r, 0.17 * r, gfMix(fur, 0.8), 0, 1.2);
  gfEll(g, -0.7 * r, -0.36 * r, 0.17 * r, 0.17 * r, gfMix(fur, 0.8), 0, 1.2);
  /* Stierkopf mit Schnauze nach vorn und Hörnern */
  for (const k of [-1, 1]) {
    g.lineCap = 'round';
    g.strokeStyle = '#111';
    g.lineWidth = r * 0.22;
    g.beginPath();
    g.moveTo(k * 0.25 * r, -0.1 * r);
    g.quadraticCurveTo(k * 0.75 * r, -0.1 * r, k * 0.62 * r, -0.55 * r);
    g.stroke();
    g.strokeStyle = '#e8dcc0';
    g.lineWidth = r * 0.13;
    g.stroke();
  }
  gfEll(g, 0, -0.08 * r, 0.42 * r, 0.42 * r, gfMix(fur, 0.85));
  gfEll(g, 0, -0.5 * r, 0.26 * r, 0.24 * r, gfMix(fur, 1.2));
  gfEll(g, -0.09 * r, -0.6 * r, 0.05 * r, 0.05 * r, '#111', 0, 0);
  gfEll(g, 0.09 * r, -0.6 * r, 0.05 * r, 0.05 * r, '#111', 0, 0);
  g.restore();
}
/* Löwe: Vierbeiner mit Mähne (Ring um den Kopf); Kriegslöwen der Hochelfen weiß mit goldener Decke */
function gfLion(g, r, s, fr) {
  gfQuad(g, r, s, fr, 'lion');
}
/* Panzerung für Tiere ohne Reiter (Kriegskeiler): Platten über Rücken und Stirn */
function gfBarding(g, r, s, T, c) {
  const P = GF_FAC[s.fc] || GF_FAC[''],
    S = GF_SIDE[s.side];
  for (const y of [-0.55, -0.1, 0.35]) gfEll(g, 0, y * T.bl * r, T.bw * 0.82 * r, 0.24 * r, P.mt);
  gfStick(g, 0, -0.75 * T.bl * r, 0, 0.55 * T.bl * r, r * 0.12, S.cl);
  /* Stirnplatte mit Dorn */
  const hy = -(T.bl + T.nk + T.hd * 0.8) * r;
  gfPoly(g, [[-0.2 * r, hy + 0.12 * r], [0.2 * r, hy + 0.12 * r], [0, hy - 0.42 * r]], gfMix(P.mt, 1.2), 1.2);
}

/* Greifenreiter (zKC, „Neu im Heer“ der Zwerge): Greif wie ein Pegasus gebaut – Löwenleib, Adlerkopf mit Schnabel,
   gefiederte Schwingen –, so groß wie ein Reitpferd, Zwerg im Sattel. Maße wie GF_PEG (gleicher Abstand, SPU). */
function gfGriffin(g, r, s, fr) {
  const up = fr === 1 ? 0.78 : fr === 2 ? 1.1 : 1,
    W = GF_PEG.wg * up,
    fea = '#9a6a38',
    y0 = -0.75 * r;
  g.save();
  g.scale(GF_PEG.m, GF_PEG.m);
  g.translate(0, GF_RIDE.dy * r);
  for (const k of [-1, 1]) {
    gfPoly(g, [[k * 0.3 * r, y0 - 0.25 * r], [k * W * 0.55 * r, y0 - 0.6 * r], [k * W * r, y0 - 0.4 * r], [k * W * 0.9 * r, y0 + 0.2 * r], [k * W * 0.55 * r, y0 + 0.6 * r], [k * 0.3 * r, y0 + 0.5 * r]], fea);
    /* Schwungfedern: helle Spitzen, dunkle Kiele */
    for (let q = 0; q < 5; q++) {
      const f = 0.45 + q * 0.12;
      gfStick(g, k * W * f * r, y0 - 0.35 * r, k * W * (f + 0.06) * r, y0 + 0.45 * r, r * 0.05, gfMix(fea, 0.7));
    }
    gfEll(g, k * W * 0.95 * r, y0 - 0.1 * r, 0.22 * r, 0.3 * r, '#e8dcc0', 0, 1);
  }
  gfQuad(g, r, { ...s, ride: true, hc: '#b8925a' }, fr === 1 || fr === 2 ? 0 : fr, 'griffin');
  g.translate(0, 0.28 * r);
  g.scale(GF_PEG.r / GF_PEG.m, GF_PEG.r / GF_PEG.m);
  gfMan(g, r, { ...s, heavy: true }, fr === 1 || fr === 2 ? 0 : fr);
  g.restore();
}
