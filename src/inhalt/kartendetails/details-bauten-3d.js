/* Autobattler · Kleine Gebäude im Gelände stehen aufrecht (Faux-3D, 41-stehend.js; Gebäude: details-bauten.js).
   Mit Grafik-Engine zeichnet details-bauten.js nur noch den Boden (Garten, Teppich, Feuerstelle, Steg, Grabsteine …) und
   den Schatten; das Gebäude selbst steht als Pixelbild auf der Bühne zwischen den Figuren. Ohne Engine bleibt alles flach.
   Je Gebäude ein Eintrag in BAU3: teile(o) → [{ dx, dy, bild }] – dx/dy Fußpunkt relativ zur Mitte des Fundstücks in
   Schritten (wie in details-bauten.js, vor der Vergrößerung FIND_K), bild aus stehBild. Häuser über h3Haus
   (41-haeuser-3d.js), Rundbauten, Kisten und Galgen mit eigenen Malern hier. Neues Gebäude: Eintrag in BAU3 und in
   details-bauten.js den Bau in `if (!C.steh)` setzen. */

/* ---------- Maler ---------- */
/* Haus eines Fundstücks: m wie h3Mass (w, d, hw, hr, wand, dach, giebel, schlot, schnee, v …); extra(F, r, P) danach */
function bau3Haus(key, m, extra) {
  const P = STEH.px,
    W = Math.round(m.w * P),
    D = Math.round(m.d * P),
    b = W + Math.round(P * 0.6) + 2,
    h = D + Math.round((m.hw + m.hr) * P * H3.kv) + Math.round(m.w * P * 0.45) + Math.round(P * 1.8) + 4,
    ox = Math.round(P * 0.3) + 1,
    oy = h - 2;
  const mm = { anbau: false, schlot: false, ...m };
  return stehBild('bau3|' + key + '|' + P, b, h, ox + W / 2, oy, F => {
    /* hinter: vor dem Haus zeichnen (Glockenturm wächst aus dem First), Lage aus einem Probelauf */
    if (extra && extra.hinter) extra.hinter(F, h3Haus(stehFeld(b, h), mm, ox, oy, P), P);
    const r = h3Haus(F, mm, ox, oy, P);
    if (extra && extra.vorn) extra.vorn(F, r, P);
    if (m.schlot) h3Schlot(F, Math.round(r.sx), Math.round(r.sy), P);
    F.rand([38, 28, 22], 230, true);
  });
}
/* Glockenturm auf dem First (Wegkapelle): Wand mit Schallöffnungen und Glocke, Zeltdach in Licht und Schatten */
function bau3Turm(F, cx, fy, top, P, wand, dach) {
  /* steht auf der Mitte des Firsts (fy) und ragt eine Schrittlänge über den höchsten Punkt des Daches (top) */
  const tb = Math.round(P * 0.7),
    yb = Math.round(fy),
    th = Math.round(yb - top + P * 0.85),
    hd = Math.round(P * 0.8),
    x0 = Math.round(cx - tb / 2);
  h3Wand(F, x0, yb - th, x0 + tb, yb, 'stein', 1, 3, wand);
  /* Schallöffnung mit Rundbogen und Glocke, oben im Turm */
  const sx = Math.round(cx) - 1,
    sy = yb - th + 2;
  for (let y = sy; y < sy + Math.round(P * 0.4); y++) for (let x = sx - (y > sy ? 1 : 0); x < sx + 2 + (y > sy ? 1 : 0); x++) F.set(x, y, [30, 30, 36]);
  F.set(sx, sy + 3, [200, 160, 64]);
  F.set(sx + 1, sy + 3, [168, 128, 48]);
  const L = stehLeiter(dach, [0.5, 0.65, 0.8, 0.95, 1.1]);
  h3Fuellen(F, [[x0 - 1, yb - th], [cx, yb - th - hd], [cx, yb - th + 1]], (x, y) => L[(x + y) % 4 === 0 ? 2 : 3]);
  h3Fuellen(F, [[cx, yb - th - hd], [x0 + tb + 1, yb - th], [cx, yb - th + 1]], (x, y) => L[(x + y) % 4 === 0 ? 0 : 1]);
  F.set(Math.round(cx), yb - th - hd - 1, [216, 176, 80]);
}
/* Zylinder schräg von oben: Grundkreis (cx, cy, R) bleibt ein Kreis (wie die Karte), Höhe h(θ) senkrecht nach oben.
   farbe(x, y, seite, u, t): seite 'vorn'|'innen', u = −1 … 1 quer, t = Bildpunkte über dem Boden */
function bau3Zylinder(F, cx, cy, R, hoch, farbe, luecke) {
  for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
    const dx = (x + 0.5 - cx) / R;
    if (Math.abs(dx) >= 1) continue;
    const th = Math.acos(dx);
    for (const [seite, a] of [['innen', -th], ['vorn', th]]) {
      const ang = (a + 6.283) % 6.283;
      if (luecke && luecke(ang)) continue;
      const yG = cy + R * Math.sin(a),
        hh = hoch(ang),
        yT = yG - hh;
      for (let y = Math.floor(yT); y < yG; y++) {
        const c = farbe(x, y, seite, dx, yG - y, y < yT + 1);
        if (c) F.set(x, y, c);
      }
    }
  }
}
/* Kiste (Quader): Vorderseite w × h, Oberseite w × d darüber; L Tonleiter, muster(x, y, oben) optional */
function bau3Kiste(F, x0, yF, w, d, h, L, muster) {
  for (let y = Math.round(yF - h - d); y < yF; y++)
    for (let x = Math.round(x0); x < x0 + w; x++) {
      const oben = y < yF - h,
        z = stehZ(x, y, 13),
        m = muster ? muster(x - x0, oben ? y - (yF - h - d) : y - (yF - h), oben) : 0;
      let t = oben ? 5 : 3;
      if (x < x0 + 1 || (oben && y < yF - h - d + 1)) t += 1;
      if (x >= x0 + w - 1) t -= 1;
      if (!oben && y < yF - h + 1) t -= 2;
      t += m + (z > 0.88 ? -1 : 0);
      F.set(x, y, L[Math.max(0, Math.min(L.length - 1, t))]);
    }
}

/* ---------- Rundbauten, Galgen, Pyramide ---------- */
function bau3Ruine(o, st) {
  const P = STEH.px,
    R = 1.15 * P,
    H = 2.3 * P * H3.kv,
    b = Math.ceil(2 * R) + 6,
    h = Math.ceil(2 * R + H) + 6,
    cx = b / 2,
    cy = h - 3 - R,
    a0 = ((o.r * 6) % 6.283 + 6.283) % 6.283,
    bruch = 1.4,
    L = stehLeiter(st[1], [0.5, 0.64, 0.78, 0.9, 1, 1.1, 1.22]),
    seg = a => Math.floor(((a - a0 + 12.566) % 6.283) / 0.35);
  return stehBild('bau3|ruine|' + st[1] + '|' + Math.round(a0 * 10) + '|' + !!o.C.snow + '|' + P, b, h, cx, cy + R, F => {
    bau3Zylinder(
      F,
      cx,
      cy,
      R,
      a => {
        /* zur Bruchstelle hin niedriger, oben gezackt in Quadern */
        const w = (a - a0 + 12.566) % 6.283,
          rand = Math.min(w, 6.283 - bruch - w);
        return Math.max(P * 0.4, H * Math.min(1, 0.35 + rand * 0.35) * (0.75 + stehZ(seg(a), 3, o.r * 100) * 0.25));
      },
      (x, y, seite, u, t, oben) => {
        const reihe = Math.floor(t / 3),
          fuge = Math.floor(t) % 3 === 0 || (x + reihe * 2) % 5 === 0;
        let i = seite === 'innen' ? 2 : u < -0.3 ? 5 : u < 0.3 ? 4 : 2;
        if (fuge) i -= 2;
        if (oben) i = seite === 'innen' ? 3 : 6;
        /* Efeu bzw. Schnee in Flecken */
        if (!oben && stehZ(x >> 1, y >> 1, o.r * 50) > 0.9) return o.C.snow ? [236, 242, 246] : [74, 122, 52];
        return L[Math.max(0, Math.min(6, i))];
      },
      a => {
        const w = (a - a0 + 12.566) % 6.283;
        return w > 6.283 - bruch;
      }
    );
    F.rand(stehTon(stehRGB(st[0]), 0.4), 220, true);
  });
}
function bau3Jurte(o) {
  const P = STEH.px,
    R = 1.2 * P,
    hw = 1.05 * P * H3.kv,
    hd = 0.7 * P * H3.kv,
    b = Math.ceil(2 * R) + 6,
    h = Math.ceil(2 * R + hw + hd) + 6,
    cx = b / 2,
    cy = h - 3 - R,
    filz = stehLeiter('#d8ccae', [0.6, 0.72, 0.84, 0.94, 1, 1.06]),
    dach = stehLeiter('#cfc2a4', [0.55, 0.68, 0.8, 0.92, 1, 1.08]);
  return stehBild('bau3|jurte|' + P, b, h, cx, cy + R, F => {
    /* Wand: Filz, oben das blaue Schmuckband mit Punkten, vorn die bemalte Tür */
    bau3Zylinder(
      F,
      cx,
      cy,
      R,
      () => hw,
      (x, y, seite, u, t) => {
        if (seite === 'innen') return null;
        if (t > hw - 3) return (x & 1) === 0 && t > hw - 2 ? (x & 2 ? [217, 166, 60] : [154, 44, 52]) : [44, 74, 122];
        if (Math.abs(u) < 0.18 && t < hw * 0.8) return Math.abs(u) < 0.1 ? [232, 176, 64] : [200, 74, 42];
        return filz[u < -0.3 ? 4 : u < 0.4 ? 3 : 1];
      }
    );
    /* Dach: flacher Kegel bis zum Dachkranz, Stangen als Linien */
    const top = cy - hw - hd;
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = (x + 0.5 - cx) / R;
      if (Math.abs(dx) >= 1) continue;
      const yo = top + Math.abs(dx) * hd * 0.9,
        yu = cy - hw + R * Math.sqrt(1 - dx * dx);
      for (let y = Math.floor(yo); y < yu; y++) {
        const stange = Math.round((Math.atan2(y - top, x + 0.5 - cx) * 12) / 3.1416) % 2 === 0 && (y + x) % 2 === 0;
        F.set(x, y, dach[(dx < -0.2 ? 4 : dx < 0.3 ? 3 : 1) - (stange ? 1 : 0)]);
      }
    }
    for (let x = -2; x <= 2; x++) F.set(cx + x, top, [138, 90, 42]);
    F.rand([60, 48, 34], 230, true);
  });
}
function bau3Brunnen(o) {
  const P = STEH.px,
    st = o.C.sand ? ['#b89a6a', '#d4b888', '#8a7048'] : ['#8c8476', '#aca494', '#5e584e'],
    R = 0.72 * P,
    hr = 0.45 * P * H3.kv,
    hp = 1.5 * P * H3.kv,
    b = Math.ceil(2.2 * P) + 6,
    h = Math.ceil(2 * R + hp + P * 0.6) + 6,
    cx = b / 2,
    cy = h - 3 - R,
    L = stehLeiter(st[1], [0.5, 0.64, 0.78, 0.9, 1, 1.12]),
    Lh = stehLeiter('#7a5a3a', [0.5, 0.7, 0.9, 1.05, 1.2]);
  return stehBild('bau3|brunnen|' + st[1] + '|' + P, b, h, cx, cy + R, F => {
    /* hintere Pfosten-Hälfte: Pfosten stehen auf der Mittellinie (y = cy) */
    const pf = [Math.round(cx - 0.75 * P), Math.round(cx + 0.75 * P) - 2];
    for (const px of pf) for (let y = Math.round(cy - hp); y < cy; y++) for (let k = 0; k < 2; k++) F.set(px + k, y, Lh[k ? 1 : 3]);
    /* Brunnenrand: Steinring, innen dunkles Wasser */
    bau3Zylinder(
      F,
      cx,
      cy,
      R,
      () => hr,
      (x, y, seite, u, t, oben) => {
        if (seite === 'innen') return L[1];
        const fuge = Math.floor(t) % 3 === 0 || (x + Math.floor(t / 3) * 2) % 4 === 0;
        return L[oben ? 5 : (u < -0.3 ? 4 : u < 0.3 ? 3 : 1) - (fuge ? 1 : 0)];
      }
    );
    for (let y = Math.floor(cy - hr - R); y < cy - hr + R; y++)
      for (let x = Math.floor(cx - R); x < cx + R; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - (cy - hr));
        if (d < R * 0.72) F.set(x, y, d < R * 0.3 && x < cx ? [40, 72, 90] : [20, 32, 42]);
        else if (d < R && y < cy - hr) F.set(x, y, L[(x + y) % 3 ? 4 : 5]);
      }
    /* Walze mit Seil und Eimer, Satteldach darüber */
    const yw = Math.round(cy - hp + P * 0.35);
    for (let x = pf[0]; x < pf[1] + 2; x++) {
      F.set(x, yw, Lh[3]);
      F.set(x, yw + 1, Lh[1]);
    }
    for (let y = yw + 2; y < cy - hr - R * 0.2; y++) F.set(Math.round(cx), y, [184, 160, 112]);
    for (let y = 0; y < 3; y++) for (let x = -2; x <= 2; x++) F.set(Math.round(cx) + x, Math.round(cy - hr - R * 0.2) + y, y === 0 ? [74, 58, 36] : [106, 74, 42]);
    const dl = stehLeiter('#8a5a36', [0.5, 0.7, 0.9, 1.1]),
      yd = Math.round(cy - hp);
    h3Fuellen(F, [[pf[0] - 4, yd + 2], [cx, yd - P * 0.55], [cx, yd + 3]], (x, y) => dl[(x + y) % 3 ? 3 : 2]);
    h3Fuellen(F, [[cx, yd - P * 0.55], [pf[1] + 6, yd + 2], [cx, yd + 3]], (x, y) => dl[(x + y) % 3 ? 1 : 0]);
    F.rand([40, 32, 24], 220, true);
  });
}
function bau3Meiler(o) {
  const P = STEH.px,
    R = 1.15 * P,
    b = Math.ceil(2 * R) + 6,
    h = Math.ceil(1.75 * R) + 6,
    cx = b / 2,
    cy = h - 3 - R * 0.62;
  return stehBild('bau3|meiler|' + P, b, h, cx, h - 3, F => {
    b3Kugeln(F, [[cx, cy, R, 0, 0.72]], stehLeiter('#5e5040', [0.5, 0.65, 0.8, 0.92, 1, 1.12, 1.25]), { v: 7, cx, cy, R });
    /* Grassoden und Glutlöcher */
    for (let k = 0; k < 14; k++) {
      const x = Math.round(cx + (stehZ(k, 1, 77) - 0.5) * R * 1.6),
        y = Math.round(cy + (stehZ(k, 2, 77) - 0.6) * R * 1.1);
      if (!F.voll(x, y) || !F.voll(x + 2, y + 1)) continue;
      for (let q = 0; q < 3; q++) for (let p = 0; p < 2; p++) F.set(x + q, y + p, k % 2 ? [74, 90, 46] : [62, 74, 40]);
    }
    for (let k = 0; k < 4; k++) {
      const x = Math.round(cx + (k - 1.5) * R * 0.45),
        y = Math.round(cy + R * 0.25 - Math.abs(k - 1.5) * 2);
      F.set(x, y, [255, 208, 96]);
      F.set(x + 1, y, [216, 96, 42]);
    }
    F.set(Math.round(cx), Math.round(cy - R * 0.7), [255, 144, 64]);
    F.rand([30, 24, 20], 230, true);
  });
}
function bau3Galgen(o) {
  const P = STEH.px,
    hoch = 2.2 * P * H3.kv,
    lang = 0.95 * P,
    b = Math.ceil(lang + P * 0.8),
    h = Math.ceil(hoch + 6),
    px = 3,
    fy = h - 2,
    L = stehLeiter('#5e4630', [0.55, 0.75, 0.95, 1.1, 1.25]);
  return stehBild('bau3|galgen|' + P, b, h, px + 1, fy, F => {
    /* Pfosten, Querbalken, Kopfband */
    for (let y = Math.round(fy - hoch); y < fy; y++) for (let k = 0; k < 3; k++) F.set(px + k, y, L[[3, 2, 0][k]]);
    for (let x = px; x < px + lang + 3; x++) for (let k = 0; k < 3; k++) F.set(x, Math.round(fy - hoch) + k, L[[3, 2, 0][k]]);
    for (let k = 0; k < Math.round(P * 0.45); k++) {
      F.set(px + 3 + k, Math.round(fy - hoch) + 3 + Math.round(P * 0.45) - k, L[1]);
      F.set(px + 3 + k, Math.round(fy - hoch) + 4 + Math.round(P * 0.45) - k, L[0]);
    }
    /* Seil und Schlinge */
    const sx = Math.round(px + lang),
      sy = Math.round(fy - hoch) + 3;
    for (let y = sy; y < sy + P * 0.9; y++) F.set(sx, y, [184, 160, 112]);
    const ry = Math.round(sy + P * 0.9) + 2;
    for (let a = 0; a < 6.283; a += 0.4) F.set(Math.round(sx + Math.cos(a) * 2), Math.round(ry + Math.sin(a) * 2.5), [200, 176, 120]);
    /* Krähe auf dem Balken */
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, -1], [3, -1]]) F.set(px + 5 + dx, Math.round(fy - hoch) - 1 + dy, [28, 26, 30]);
    F.rand([30, 22, 16], 200, true);
  });
}
function bau3Pyramide(o) {
  const P = STEH.px,
    hs = Math.round(0.55 * P * H3.kv),
    ST = [[3, 2.6, '#6e6e5a'], [2.3, 2, '#82826c'], [1.6, 1.4, '#96967e']],
    b = Math.ceil(3 * P) + 4,
    h = Math.ceil(2.6 * P + 3 * hs + 1.4 * P) + 4,
    cx = b / 2,
    fy = h - 2;
  return stehBild('bau3|pyramide|' + P, b, h, cx, fy, F => {
    /* Stufen: jede steht auf der Oberseite der unteren, nach hinten versetzt */
    let yF = fy,
      dPrev = 0;
    ST.forEach(([w, d, c], s) => {
      const W = Math.round(w * P),
        D = Math.round(d * P);
      if (s) yF -= hs + Math.round((dPrev - D) / 2);
      bau3Kiste(F, cx - W / 2, yF, W, D, hs, stehLeiter(c, [0.55, 0.68, 0.8, 0.9, 1, 1.1, 1.2]), (u, t, oben) => (!oben && (t % 4 === 0 || (u + Math.floor(t / 4) * 3) % 6 === 0) ? -1 : 0));
      dPrev = D;
    });
    /* Treppe vorn */
    const tw = Math.round(0.6 * P);
    for (let k = 0; k < 3 * hs; k++) for (let x = 0; x < tw; x++) F.set(Math.round(cx - tw / 2) + x, fy - 1 - k, k % 2 ? [138, 138, 114] : [158, 158, 134]);
    /* Kopf des Götzen auf der obersten Stufe: Federkrone, Ohrpflöcke, Jadeaugen, Zähne */
    const kb = Math.round(0.9 * P),
      kh = Math.round(0.85 * P),
      kx = Math.round(cx - kb / 2),
      ky = yF - hs - Math.round(dPrev * 0.45);
    ['#2a9a6a', '#d8b040', '#c8402a', '#2a9a6a', '#d8b040'].forEach((c, k) => {
      const fx = kx + Math.round(((k + 0.5) / 5) * kb);
      for (let y = 0; y < Math.round(P * 0.45); y++) {
        F.set(fx, ky - kh - y, stehRGB(c));
        F.set(fx + 1, ky - kh - y, stehTon(stehRGB(c), 0.75));
      }
    });
    bau3Kiste(F, kx, ky, kb, 2, kh, stehLeiter('#7a7a64', [0.55, 0.68, 0.8, 0.9, 1, 1.1, 1.2]));
    const ay = ky - Math.round(kh * 0.6);
    for (const ex of [kx + 2, kx + kb - 5]) {
      for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) F.set(ex + x, ay + y, [30, 42, 32]);
      F.set(ex + 1, ay, [58, 240, 176]);
    }
    for (let x = 2; x < kb - 2; x++) F.set(kx + x, ky - 3, x % 2 ? [216, 212, 192] : [42, 42, 32]);
    F.set(kx - 1, ay + 1, [216, 176, 64]);
    F.set(kx + kb, ay + 1, [216, 176, 64]);
    F.rand([40, 40, 30], 220, true);
  });
}

/* ---------- Gebäude der Fundstücke ---------- */
const BAU3 = {
  Wegkapelle: o => [
    {
      dx: 0,
      dy: 1.4,
      bild: bau3Haus(
        'kapelle|' + (o.C.bio !== 'bluete'),
        { w: 1.6, d: 2.1, hw: 1.3, hr: 1.1, wand: 'stein', wandFarbe: '#c8bfae', dach: 'ziegel', giebel: true, tuer: 0.62, v: 11 },
        { hinter: (F, r, P) => bau3Turm(F, r.fx, r.fy, r.top, P, '#b8b0a0', '#b4623e') }
      )
    }
  ],
  'Bauernkate mit Garten': o => [
    { dx: -1.2, dy: 1.05, bild: bau3Haus('kate', { w: 1.9, d: 1.7, hw: 1.2, hr: 1.1, wand: 'fachwerk', dach: 'stroh', schlot: true, tuer: 0.75, v: 21 }) }
  ],
  'Verschneite Blockhütte': o => [
    { dx: 0, dy: 1.05, bild: bau3Haus('blockhuette', { w: 2.1, d: 1.6, hw: 1.25, hr: 1, wand: 'holz', wandFarbe: '#7a5434', dach: 'holzdach', schnee: true, schlot: true, tuer: 0.62, v: 31 }) }
  ],
  Lehmhaus: o => [
    {
      dx: 0,
      dy: 1.1,
      bild: bau3Haus(
        'lehmhaus',
        { w: 2.2, d: 1.6, hw: 1.4, hr: 0, wand: 'lehm', wandFarbe: '#b88a54', dach: 'flach', tuer: 0.45, v: 41 },
        {
          vorn: (F, r, P) => {
            /* gestreiftes Sonnensegel auf dem Dach, Dattelmatte, vorstehende Balken unter der Brüstung */
            const x0 = Math.round(r.sx + P * 0.35),
              y0 = Math.round(r.top + P * 0.35);
            for (let y = y0; y < y0 + P * 0.9; y++) for (let x = x0; x < x0 + P * 0.75; x++) F.set(x, y, Math.floor((x - x0) / 2) % 2 ? [176, 52, 48] : [232, 224, 204]);
            for (let k = 0; k < 8; k++) F.set(Math.round(r.sx - P * 0.5) + (k % 4) * 2, y0 + 2 + Math.floor(k / 4) * 2, [106, 42, 26]);
            for (let k = 0; k < 6; k++) F.set(Math.round(r.sx - P * 0.55 + k * P * 0.4), Math.round(r.top + P * 1.6) + 1, [106, 74, 42]);
          }
        }
      )
    }
  ],
  Pfahlhaus: o => [
    { dx: 0, dy: 0.65, bild: bau3Haus('pfahlhaus', { w: 1.4, d: 1, hw: 0.95, hr: 0.8, wand: 'holz', wandFarbe: '#8a7a4a', dach: 'stroh', tuer: 0.45, v: 51 }) }
  ],
  Gruft: o => [
    {
      dx: 0,
      dy: 1.2,
      bild: bau3Haus('gruft', { w: 1.7, d: 1.8, hw: 1.15, hr: 0.8, wand: 'stein', wandFarbe: '#9a9aa0', dach: 'schiefer', giebel: true, gitter: true, fenster: false, tuer: 0.5, v: 61 })
    }
  ],
  Köhlermeiler: o => [
    { dx: 0, dy: 0.7, bild: bau3Meiler(o) },
    { dx: -1.75, dy: 1.55, bild: bau3Haus('koehlerhuette|' + !!o.C.snow, { w: 1.1, d: 0.9, hw: 0.8, hr: 0.7, wand: 'holz', wandFarbe: '#5a4430', dach: 'holzdach', schnee: !!o.C.snow, tuer: 0.4, fenster: false, v: 71 }) }
  ],
  Jurte: o => [{ dx: 0, dy: 1.2, bild: bau3Jurte(o) }],
  Turmruine: o => [
    {
      dx: 0,
      dy: 1.15,
      bild: bau3Ruine(o, o.C.bio === 'asche' ? ['#4a4440', '#5e5650', '#363230'] : o.C.bio === 'totes' ? ['#6a6862', '#7e7c74', '#4a4844'] : ['#8c8476', '#a49c8c', '#6a6458'])
    }
  ],
  Ziehbrunnen: o => [{ dx: 0, dy: 0.72, bild: bau3Brunnen(o) }],
  Galgen: o => [{ dx: -0.75, dy: 0.3, bild: bau3Galgen(o) }],
  Götzenstatue: o => [{ dx: 0, dy: 1.3, bild: bau3Pyramide(o) }]
};
/* Steht dieses Fundstück als Gebäude auf der Bühne? (findDraw, 41-terrain-finds.js) */
const stehBau = o => !!(BAU3[o.f.k] || (typeof KLEIN3 !== 'undefined' && KLEIN3[o.f.k])) && stehAn();

/* Quelle für die Bühne */
regSteh('bauten', R =>
  findList(R)
    .filter(o => BAU3[o.f.k])
    .flatMap((o, i) =>
      BAU3[o.f.k](o).map((t, k) => ({
        id: 'f' + o.x.toFixed(2) + ',' + o.y.toFixed(2) + ':' + k,
        bild: t.bild,
        x: o.x + t.dx * FIND_K * STEH.gross,
        y: o.y + t.dy * FIND_K * STEH.gross,
        k: FIND_K * STEH.gross
      }))
    )
);
