/* Autobattler · Kleine Umgebungs-Animationen (Ergänzung zu 39-gfx-life): Rauch aus Dorfschornsteinen, Schmetterlinge
   über Wiesen, Libellen und springende Fische an Seen, Glühwürmchen im Wald, Blasen auf Lava, Staub im Sonnenlicht.
   Hängt sich an lifeSetup/lifeFrame an (zeichnet auf dieselben Leinwände LO/HI, in Spielschritten) und lädt danach
   die Texturen der Grafik-Engine neu. Alles klein und zurückhaltend; bei „Bewegung reduzieren“ nichts. */
const LFX = { st: null };

function lfxSetup(R) {
  const st = { smoke: [], chim: [], fly: [], drag: [], fish: [], glow: [], lava: [], bub: [], dust: [] },
    L = LIFE.st || {};
  /* Schornsteine: Häuser wie in paintDeco, jedes zweite raucht */
  lifeHouses(R).forEach(([jx, jy], k) => {
    if (k % 2 !== 0) return;
    /* stehende Häuser (41-haeuser-3d.js): Rauch aus dem Schornstein auf dem hohen Dach */
    const [x, y] = typeof stehAn === 'function' && stehAn() ? h3Rauch(jx, jy, R.bio || 'gras') : [jx - 0.5, jy - 0.7];
    st.chim.push({ x, y, t: zufallBild() * 2 });
  });
  st.chim = st.chim.slice(0, 14);
  /* Lava: Stellen für Blasen */
  for (let y = 1; y < GH; y += 3)
    for (let x = 1; x < GW; x += 3) if (R.ter[ci(x, y)] === 3) st.lava.push([x + 0.5, y + 0.5]);
  const grassy = !['winter', 'asche', 'wueste'].includes(R.bio);
  /* Schmetterlinge über Wiesen */
  if (grassy)
    (L.plain || [])
      .slice()
      .sort(() => zufallBild() - 0.5)
      .slice(0, 6)
      .forEach(([x, y]) =>
        st.fly.push({ x, y, hx: x, hy: y, a: lr(0, 6), ph: lr(0, 6), c: ['#f4e3a1', '#f2f2f2', '#e7a64a', '#9fc2f0'][(zufallBild() * 4) | 0] })
      );
  /* Libellen über Seen */
  const lk = (L.lake || []).filter(p => p[2] < 1.2);
  if (R.bio !== 'winter')
    lk.sort(() => zufallBild() - 0.5)
      .slice(0, 3)
      .forEach(([x, y]) => st.drag.push({ x, y, hx: x, hy: y, tx: x, ty: y, w: 0, ph: lr(0, 6) }));
  st.lakes = lk;
  /* Glühwürmchen im Wald */
  (L.forest || [])
    .slice()
    .sort(() => zufallBild() - 0.5)
    .slice(0, 16)
    .forEach(([x, y]) => st.glow.push({ x: x + lr(-1, 1), y: y + lr(-1, 1), ph: lr(0, 6), v: lr(0.6, 1.4) }));
  /* Staub im Sonnenlicht */
  for (let k = 0; k < 26; k++) st.dust.push({ x: lr(0, GW), y: lr(0, GH), ph: lr(0, 6), v: lr(0.3, 0.9) });
  st.nextFish = lr(1, 4);
  /* ── Tiere, die vor Truppen fliehen ── */
  const plain = (L.plain || []).slice().sort(() => zufallBild() - 0.5),
    shore = (L.lake || []).filter(p => p[2] < 0.45),
    deep = (L.lake || []).filter(p => p[2] >= 0.45),
    forest = L.forest || [],
    nearF = plain.filter(([x, y]) => forest.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 8));
  st.spots = { crow: plain, duck: deep.length ? deep : L.lake || [], heron: shore, deer: nearF.length ? nearF : plain };
  st.fl = [];
  st.deer = [];
  if (R.bio !== 'asche') {
    /* Krähen: kleine Trupps auf der Ebene */
    plain.slice(0, 3).forEach(([x, y]) => {
      const n = 3 + ((zufallBild() * 4) | 0);
      for (let k = 0; k < n; k++) st.fl.push(lfxFlyer('crow', x + lr(-1.5, 1.5), y + lr(-1.2, 1.2)));
    });
    /* Enten auf Seen, Reiher am Ufer */
    if (R.bio !== 'winter' && st.spots.duck.length)
      st.spots.duck
        .slice()
        .sort(() => zufallBild() - 0.5)
        .slice(0, 2)
        .forEach(([x, y]) => {
          for (let k = 0; k < 3; k++) st.fl.push(lfxFlyer('duck', x + lr(-1, 1), y + lr(-0.8, 0.8)));
        });
    if (shore.length) st.fl.push(lfxFlyer('heron', ...shore[(zufallBild() * shore.length) | 0]));
    /* Rehe am Waldrand */
    if (['gras', 'heide', 'winter'].includes(R.bio) || !R.bio)
      st.spots.deer.slice(0, 2).forEach(([x, y]) => {
        for (let k = 0; k < 2 + (zufallBild() < 0.5); k++)
          st.deer.push({ x: x + lr(-1.5, 1.5), y: y + lr(-1.5, 1.5), a: lr(0, 6), v: 0, t: lr(0, 3), ph: lr(0, 6), fear: 0 });
      });
  }
  st.wake = [];
  LFX.st = st;
}
/* Vogel am Boden oder in der Luft: s = g (Boden/Wasser), f (fliegt), h = Flughöhe in Schritten */
function lfxFlyer(k, x, y) {
  return { k, x, y, h: 0, s: 'g', ph: lr(0, 6), tx: x, ty: y, v: { crow: 11, duck: 13, heron: 6 }[k], cd: lr(0, 2) };
}
/* Truppen in Bildschirm-Koordinaten [x, y, Radius]: in der Schlacht aus dem Kampfbild, sonst die Aufstellung */
function lfxTroops() {
  if (typeof S === 'undefined' || !S) return [];
  const fr = (S.phase === 'battle' || S.phase === 'result') && S.frames && S.frames[S.fi];
  if (fr) return fr.us.filter(u => u.hp > 0).map(u => [u.x, u.y, Math.max(u.r || 1, (u.w || 0) / 2), u]);
  if (S.phase !== 'build') return [];
  const lat = isLat(S.map);
  return fielded()
    .filter(u => u.pos)
    .map(u => {
      const [x, y] = lat ? toDisp(u.pos.x, u.pos.y) : [u.pos.x, u.pos.y];
      return [x, y, urad(u), null];
    });
}
/* nächste Truppe: [Abstand bis zum Rand, dx, dy] */
function lfxNear(T, x, y) {
  let best = [1e9, 0, 0];
  for (const [a, b, r] of T) {
    const d = Math.hypot(x - a, y - b) - r;
    if (d < best[0]) best = [d, x - a, y - b];
  }
  return best;
}
/* ruhiger Landeplatz weit weg von den Truppen */
function lfxSpot(k, T) {
  const L = LFX.st.spots[k] || [];
  for (let n = 0; n < 25 && L.length; n++) {
    const [x, y] = L[(zufallBild() * L.length) | 0];
    if (lfxNear(T, x, y)[0] > 22) return [x + lr(-1, 1), y + lr(-1, 1)];
  }
  return null;
}

function lfxFrame(dt) {
  const st = LFX.st;
  if (!st || !LIFE.lo) return;
  const lo = LIFE.lo.getContext('2d'),
    hi = LIFE.hi.getContext('2d'),
    wx = (typeof S !== 'undefined' && S && S.wx) || 'klar',
    wet = wx === 'regen' || wx === 'sturm',
    wind = wx === 'sturm' ? 2.6 : 1,
    t = LIFE.t;
  /* Rauch: kleine graue Wölkchen steigen auf und treiben mit dem Wind */
  st.chim.forEach(c => {
    if ((c.t -= dt) <= 0) {
      c.t = lr(0.25, 0.5);
      st.smoke.push({ x: c.x, y: c.y, r: 0.35, a: 0.32, vx: 0.4 * wind, vy: -0.9 });
    }
  });
  st.smoke = st.smoke.filter(p => (p.a -= dt * 0.12) > 0);
  st.smoke.forEach(p => {
    p.x += (p.vx + Math.sin(t + p.y) * 0.2) * dt;
    p.y += p.vy * dt;
    p.r += dt * 0.35;
    hi.fillStyle = `rgba(200,196,190,${p.a.toFixed(3)})`;
    hi.beginPath();
    hi.arc(p.x, p.y, p.r, 0, 7);
    hi.fill();
  });
  /* Schmetterlinge: taumeln um ihren Platz, Flügel klappen */
  if (!wet && wx !== 'frost')
    st.fly.forEach(f => {
      f.a += lr(-2, 2) * dt;
      if (Math.hypot(f.x - f.hx, f.y - f.hy) > 6) f.a = Math.atan2(f.hy - f.y, f.hx - f.x);
      f.x += Math.cos(f.a) * 1.6 * dt;
      f.y += Math.sin(f.a) * 1.6 * dt;
      f.ph += dt * 14;
      const w = 0.45 * (0.3 + Math.abs(Math.sin(f.ph)));
      lo.fillStyle = f.c;
      lo.beginPath();
      lo.ellipse(f.x - w * 0.6, f.y, w, 0.34, 0, 0, 7);
      lo.ellipse(f.x + w * 0.6, f.y, w, 0.34, 0, 0, 7);
      lo.fill();
    });
  /* Libellen: stehen kurz, schießen dann zu einem neuen Punkt über dem Wasser */
  if (!wet)
    st.drag.forEach(d => {
      if ((d.w -= dt) <= 0) {
        d.w = lr(0.6, 2);
        d.tx = d.hx + lr(-4, 4);
        d.ty = d.hy + lr(-3, 3);
      }
      d.x += (d.tx - d.x) * Math.min(1, dt * 6);
      d.y += (d.ty - d.y) * Math.min(1, dt * 6);
      d.ph += dt * 40;
      lo.strokeStyle = 'rgba(40,70,90,.85)';
      lo.lineWidth = 0.14;
      lo.beginPath();
      lo.moveTo(d.x, d.y - 0.45);
      lo.lineTo(d.x, d.y + 0.45);
      lo.stroke();
      lo.strokeStyle = `rgba(220,240,255,${(0.45 + 0.3 * Math.sin(d.ph)).toFixed(2)})`;
      lo.beginPath();
      lo.moveTo(d.x - 0.5, d.y - 0.1);
      lo.lineTo(d.x + 0.5, d.y - 0.1);
      lo.stroke();
    });
  /* Fische: ab und zu ein Sprung mit Ring */
  if (st.lakes.length && (st.nextFish -= dt) <= 0) {
    st.nextFish = lr(2, 6);
    const [x, y] = st.lakes[(zufallBild() * st.lakes.length) | 0];
    st.fish.push({ x, y, t: 0, d: zufallBild() < 0.5 ? -1 : 1 });
  }
  st.fish = st.fish.filter(f => (f.t += dt) < 1.6);
  st.fish.forEach(f => {
    if (f.t < 0.5) {
      const p = f.t / 0.5,
        h = Math.sin(p * Math.PI) * 0.9;
      lo.fillStyle = 'rgba(70,90,100,.8)';
      lo.beginPath();
      lo.ellipse(f.x + f.d * (p - 0.5) * 1.2, f.y - h, 0.35, 0.14, f.d * (p - 0.5) * 1.6, 0, 7);
      lo.fill();
    }
    const r = 0.3 + f.t * 0.9;
    lo.strokeStyle = `rgba(235,245,255,${(0.5 * (1 - f.t / 1.6)).toFixed(2)})`;
    lo.lineWidth = 0.1;
    lo.beginPath();
    lo.ellipse(f.x + f.d * 0.6, f.y, r, r * 0.55, 0, 0, 7);
    lo.stroke();
  });
  /* Glühwürmchen: weiche Lichtpunkte im Wald, langsam an und aus (nicht bei Regen) */
  if (!wet) {
    const dim = wx === 'nebel' ? 1 : 0.55;
    st.glow.forEach(g => {
      g.ph += dt * g.v;
      const a = Math.max(0, Math.sin(g.ph)) * 0.6 * dim;
      if (a < 0.03) return;
      const x = g.x + Math.sin(g.ph * 0.7) * 0.6,
        y = g.y + Math.cos(g.ph * 0.5) * 0.5,
        gr = hi.createRadialGradient(x, y, 0, x, y, 0.8);
      gr.addColorStop(0, `rgba(230,255,150,${a.toFixed(2)})`);
      gr.addColorStop(1, 'rgba(230,255,150,0)');
      hi.fillStyle = gr;
      hi.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    });
  }
  /* Lava: Blasen wachsen und platzen mit einem Funken */
  if (st.lava.length && zufallBild() < dt * 3) {
    const [x, y] = st.lava[(zufallBild() * st.lava.length) | 0];
    st.bub.push({ x: x + lr(-1, 1), y: y + lr(-1, 1), t: 0, m: lr(0.8, 1.6) });
  }
  st.bub = st.bub.filter(b => (b.t += dt) < b.m + 0.3);
  st.bub.forEach(b => {
    if (b.t < b.m) {
      const r = 0.15 + (b.t / b.m) * 0.55;
      lo.fillStyle = 'rgba(255,170,60,.55)';
      lo.beginPath();
      lo.arc(b.x, b.y, r, 0, 7);
      lo.fill();
      lo.strokeStyle = 'rgba(90,20,0,.5)';
      lo.lineWidth = 0.08;
      lo.stroke();
    } else {
      const p = (b.t - b.m) / 0.3;
      hi.fillStyle = `rgba(255,220,120,${(0.8 * (1 - p)).toFixed(2)})`;
      hi.beginPath();
      hi.arc(b.x, b.y - p * 1.2, 0.12, 0, 7);
      hi.fill();
    }
  });
  const T = lfxTroops();
  lfxCritFlee(T);
  lfxDeer(lo, st, T, dt, t);
  lfxFlyers(lo, hi, st, T, dt, t);
  lfxCamps(lo, hi, st, T, dt, t);
  lfxWakes(lo, st, T, dt);
  /* Schmetterlinge stieben auseinander, wenn Truppen kommen */
  st.fly.forEach(f => {
    const [d, dx, dy] = lfxNear(T, f.x, f.y);
    if (d < 6) {
      f.a = Math.atan2(dy, dx);
      f.x += Math.cos(f.a) * 5 * dt;
      f.y += Math.sin(f.a) * 5 * dt;
      f.hx = f.x;
      f.hy = f.y;
    }
  });
  /* Staub im Sonnenlicht: helle Pünktchen schweben (nur bei klarem Wetter) */
  if (wx === 'klar' && LIFE.R && LIFE.R.bio !== 'asche')
    st.dust.forEach(d => {
      d.ph += dt * d.v;
      d.x += Math.sin(d.ph) * 0.3 * dt + 0.15 * dt;
      d.y += Math.cos(d.ph * 0.8) * 0.25 * dt;
      if (d.x > GW) d.x = 0;
      const a = 0.25 + 0.2 * Math.sin(d.ph * 2.3);
      hi.fillStyle = `rgba(255,248,220,${a.toFixed(2)})`;
      hi.fillRect(d.x, d.y, 0.18, 0.18);
    });
}

/* Kleintiere der lebendigen Karte (Hasen, Schafe, Füchse, Echsen) laufen vor Truppen davon */
function lfxCritFlee(T) {
  const C = (LIFE.st && LIFE.st.crit) || [];
  C.forEach(c => {
    const [d, dx, dy] = lfxNear(T, c.x, c.y);
    if (d < 10) {
      c.a = Math.atan2(dy, dx) + lr(-0.3, 0.3);
      c.hop = { schaf: 3, echse: 9, fuchs: 7, hase: 7.5 }[c.k] || (typeof KLEINT !== 'undefined' && KLEINT[c.k] ? KLEINT[c.k].flucht : 6);
      c.t = 0.9;
    }
  });
}
/* Rehe am Waldrand: äsen, heben den Kopf, springen in Sätzen davon */
function lfxDeer(g, st, T, dt, t) {
  st.deer.forEach(r => {
    const [d, dx, dy] = lfxNear(T, r.x, r.y);
    if (d < 16) {
      r.fear = 2.5;
      r.a = Math.atan2(dy, dx) + lr(-0.2, 0.2);
    }
    if (r.fear > 0) {
      r.fear -= dt;
      r.v = 9;
    } else if ((r.t -= dt) <= 0) {
      r.t = lr(2, 5);
      r.a += lr(-1, 1);
      r.v = zufallBild() < 0.5 ? 0.6 : 0;
    }
    const nx = r.x + Math.cos(r.a) * r.v * dt,
      ny = r.y + Math.sin(r.a) * r.v * dt,
      i = ci(nx, ny);
    if (nx > 1 && ny > 1 && nx < GW - 1 && ny < GH - 1 && LIFE.R.dep[i] < 0.1 && LIFE.R.ter[i] !== TC.lava) {
      r.x = nx;
      r.y = ny;
    } else r.a += Math.PI * 0.7;
    r.ph += dt * (r.fear > 0 ? 9 : 1);
    const up = r.fear > 0 ? Math.abs(Math.sin(r.ph)) * 0.7 : 0,
      head = r.fear > 0 || Math.sin(t * 0.7 + r.ph) > 0.3;
    g.save();
    g.translate(r.x, r.y);
    g.fillStyle = 'rgba(20,14,8,.28)';
    g.beginPath();
    g.ellipse(0.15, 0.25, 0.7, 0.35, r.a, 0, 7);
    g.fill();
    g.translate(0, -up);
    g.rotate(r.a);
    g.fillStyle = '#9a6a3c';
    g.beginPath();
    g.ellipse(0, 0, 0.7, 0.3, 0, 0, 7);
    g.fill();
    g.fillStyle = '#f2ead8';
    g.beginPath();
    g.arc(-0.68, 0, 0.13, 0, 7);
    g.fill();
    g.fillStyle = '#8a5c32';
    g.beginPath();
    g.arc(head ? 0.82 : 0.62, 0, 0.2, 0, 7);
    g.fill();
    if (head) {
      g.strokeStyle = '#5a3c22';
      g.lineWidth = 0.07;
      g.beginPath();
      g.moveTo(0.85, -0.12);
      g.lineTo(1.05, -0.3);
      g.moveTo(0.85, 0.12);
      g.lineTo(1.05, 0.3);
      g.stroke();
    }
    g.restore();
  });
}
/* Krähen, Enten, Reiher: sitzen, picken, schwimmen – fliegen auf, wenn Truppen kommen, und landen woanders */
function lfxFlyers(lo, hi, st, T, dt, t) {
  st.fl.forEach(b => {
    const R0 = { crow: 13, duck: 11, heron: 14 }[b.k],
      [d] = lfxNear(T, b.x, b.y);
    b.ph += dt;
    if (b.s === 'g') {
      /* am Boden: Krähen trippeln, Enten paddeln, Reiher steht still */
      if ((b.cd -= dt) <= 0) {
        b.cd = lr(0.8, 2.5);
        b.ga = lr(0, 6);
      }
      const sp = b.k === 'heron' ? 0 : b.k === 'duck' ? 0.5 : 0.35;
      const nx = b.x + Math.cos(b.ga || 0) * sp * dt,
        ny = b.y + Math.sin(b.ga || 0) * sp * dt,
        i = ci(nx, ny),
        wet = LIFE.R.dep[i] > 0.15;
      if (b.k === 'duck' ? wet : !wet) {
        b.x = nx;
        b.y = ny;
      }
      if (d < R0) {
        const tg = lfxSpot(b.k, T);
        b.s = 'f';
        b.tx = tg ? tg[0] : b.x < GW / 2 ? -12 : GW + 12;
        b.ty = tg ? tg[1] : b.y + lr(-20, 20);
        b.d0 = Math.hypot(b.tx - b.x, b.ty - b.y) || 1;
        b.del = b.k === 'crow' ? lr(0, 0.35) : lr(0, 0.2);
      }
    } else {
      if ((b.del -= dt) > 0) return lfxBird(lo, hi, b, t);
      const dx = b.tx - b.x,
        dy = b.ty - b.y,
        L = Math.hypot(dx, dy);
      if (L < 0.4) {
        b.s = 'g';
        b.h = 0;
        if (b.x < -8 || b.x > GW + 8) {
          /* aus dem Bild geflogen: später an einem ruhigen Platz wieder einfallen */
          const tg = lfxSpot(b.k, T);
          if (tg) {
            b.s = 'f';
            b.x = tg[0] + (zufallBild() < 0.5 ? -40 : 40);
            b.y = tg[1] - 10;
            b.tx = tg[0];
            b.ty = tg[1];
            b.d0 = Math.hypot(b.tx - b.x, b.ty - b.y);
            b.del = lr(4, 10);
            b.hide = true;
          }
        }
      } else {
        const v = Math.min(L, b.v * dt);
        b.x += (dx / L) * v;
        b.y += (dy / L) * v;
        b.a = Math.atan2(dy, dx);
        /* steigen, dann im Gleitflug landen */
        const p = 1 - L / b.d0;
        b.h = Math.max(0, Math.min(1, p * 5, (1 - p) * 4)) * (b.k === 'heron' ? 5 : 4);
      }
    }
    lfxBird(lo, hi, b, t);
  });
}
function lfxBird(lo, hi, b, t) {
  const fly = b.s === 'f' && b.del <= 0,
    col = { crow: '#1c1814', duck: '#7a5a3a', heron: '#a8aeb4' }[b.k],
    z = { crow: 0.32, duck: 0.36, heron: 0.5 }[b.k];
  if (b.x < -15 || b.x > GW + 15) return;
  if (b.hide) {
    if (fly) b.hide = false;
    else return;
  }
  if (!fly) {
    /* sitzend: Körper, Kopf; Krähen picken (Kopf wippt), Enten mit grünem Kopf und Kielwasser */
    const peck = b.k === 'crow' ? Math.max(0, Math.sin(t * 5 + b.ph * 7)) * 0.12 : 0,
      a = b.ga || 0;
    if (b.k === 'duck') {
      lo.strokeStyle = 'rgba(235,245,255,.35)';
      lo.lineWidth = 0.08;
      lo.beginPath();
      lo.arc(b.x - Math.cos(a) * 0.3, b.y - Math.sin(a) * 0.3, 0.5, a + 2.3, a + 3.9);
      lo.stroke();
    }
    lo.fillStyle = col;
    lo.beginPath();
    lo.ellipse(b.x, b.y, z, z * 0.6, a, 0, 7);
    lo.fill();
    lo.fillStyle = b.k === 'duck' ? '#2f6b3a' : col;
    const hx = b.x + Math.cos(a) * (z + peck),
      hy = b.y + Math.sin(a) * (z + peck);
    lo.beginPath();
    lo.arc(hx, hy, z * 0.42, 0, 7);
    lo.fill();
    if (b.k === 'heron') {
      lo.strokeStyle = '#d8dde2';
      lo.lineWidth = 0.12;
      lo.beginPath();
      lo.moveTo(b.x, b.y);
      lo.lineTo(hx + Math.cos(a) * 0.5, hy + Math.sin(a) * 0.5);
      lo.stroke();
    }
    return;
  }
  /* fliegend: Schatten unten versetzt, Körper oben mit Flügelschlag */
  lo.fillStyle = 'rgba(20,14,8,.2)';
  lo.beginPath();
  lo.ellipse(b.x + b.h * 0.6, b.y + b.h * 0.9, z * 1.2, z * 0.6, 0, 0, 7);
  lo.fill();
  const fl = Math.sin(t * (b.k === 'heron' ? 5 : 13) + b.ph * 3),
    w = z * (b.k === 'heron' ? 3.2 : 2.6);
  hi.save();
  hi.translate(b.x, b.y - b.h);
  hi.rotate(b.a || 0);
  hi.fillStyle = col;
  hi.beginPath();
  hi.ellipse(0, 0, z * 1.1, z * 0.45, 0, 0, 7);
  hi.fill();
  hi.strokeStyle = col;
  hi.lineWidth = z * 0.45;
  hi.lineCap = 'round';
  hi.beginPath();
  hi.moveTo(-z * 0.2, -w * (0.4 + 0.6 * Math.abs(fl)));
  hi.quadraticCurveTo(z * 0.3, -w * 0.25, 0, 0);
  hi.quadraticCurveTo(z * 0.3, w * 0.25, -z * 0.2, w * (0.4 + 0.6 * Math.abs(fl)));
  hi.stroke();
  if (b.k === 'heron') {
    hi.lineWidth = z * 0.25;
    hi.beginPath();
    hi.moveTo(-z, 0);
    hi.lineTo(-z * 2.4, 0);
    hi.stroke();
  }
  hi.restore();
}
/* Lagerfeuer: Rauch und Flackern über jedem Armeelager */
function lfxCamps(lo, hi, st, T, dt, t) {
  T.forEach(([x, y, r, u]) => {
    const king = u ? U[u.t] && U[u.t].king : false;
    if (!king) return;
    if (zufallBild() < dt * 3) st.smoke.push({ x: x + lr(-0.6, 0.6), y: y - r * 0.2, r: 0.4, a: 0.3, vx: 0.4, vy: -1.1 });
    const f = 0.35 + 0.25 * Math.sin(t * 17 + x) * Math.sin(t * 7.3 + y),
      gr = lo.createRadialGradient(x, y, 0, x, y, 2.2);
    gr.addColorStop(0, `rgba(255,170,70,${f.toFixed(2)})`);
    gr.addColorStop(1, 'rgba(255,140,40,0)');
    lo.fillStyle = gr;
    lo.fillRect(x - 2.2, y - 2.2, 4.4, 4.4);
  });
  /* in der Aufstellung kennt lfxTroops die Einheit nicht: das Lager per Kennung suchen */
  if (S && S.phase === 'build') {
    const lat = isLat(S.map);
    fielded()
      .filter(u => U[u.t].king && u.pos)
      .forEach(u => {
        const [x, y] = lat ? toDisp(u.pos.x, u.pos.y) : [u.pos.x, u.pos.y];
        if (zufallBild() < dt * 3) st.smoke.push({ x: x + lr(-0.6, 0.6), y, r: 0.4, a: 0.3, vx: 0.4, vy: -1.1 });
      });
  }
}
/* Kielwasser: Regimenter, die durch Wasser waten, ziehen helle Bögen hinter sich her */
function lfxWakes(lo, st, T, dt) {
  T.forEach(([x, y, r, u]) => {
    if (!u || LIFE.R.dep[ci(x, y)] < 0.15) return;
    const k = u.id + '';
    const last = (st.wk = st.wk || {})[k];
    st.wk[k] = [x, y];
    if (!last || Math.hypot(x - last[0], y - last[1]) < 0.05) return;
    if (zufallBild() < dt * 8) st.wake.push({ x, y, a: Math.atan2(y - last[1], x - last[0]), r: Math.max(1, r * 0.6), t: 0 });
  });
  st.wake = st.wake.filter(w => (w.t += dt) < 1.4).slice(-60);
  st.wake.forEach(w => {
    const rr = w.r + w.t * 1.6;
    lo.strokeStyle = `rgba(235,245,255,${(0.45 * (1 - w.t / 1.4)).toFixed(2)})`;
    lo.lineWidth = 0.12;
    lo.beginPath();
    lo.arc(w.x, w.y, rr, w.a + Math.PI - 0.9, w.a + Math.PI + 0.9);
    lo.stroke();
  });
}

/* an die lebendige Karte anhängen (ohne deren Code zu ändern) */
if (typeof lifeSetup === 'function' && typeof lifeFrame === 'function') {
  lifeSetup = huelle('lifeSetup', lifeSetup, function (weiter, R) {
    weiter(R);
    try {
      lfxSetup(R);
    } catch (e) {
      LFX.st = null;
      console.warn('Umgebungs-Animationen aus', e);
    }
  });
  lifeFrame = huelle('lifeFrame', lifeFrame, function (weiter, dt, still) {
    /* erst alles zeichnen, dann einmal hochladen (vorher gingen beide Leinwände je Bild zweimal an die Grafikkarte) */
    LIFE.hold = true;
    try {
      weiter(dt, still);
      if (!still && LFX.st) lfxFrame(dt);
    } catch (e) {
      LFX.st = null;
      console.warn('Umgebungs-Animationen aus', e);
    } finally {
      LIFE.hold = false;
      lifeFlush();
    }
  });
}
