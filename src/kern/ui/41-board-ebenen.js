/* Autobattler · Teil von 41-board.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
function layerSize() {
  if (!LSZ.w || !LSZ.h || typeof ResizeObserver === 'undefined') {
    LSZ.w = layer.clientWidth || 0;
    LSZ.h = layer.clientHeight || 0;
  }
  return [LSZ.w, LSZ.h];
}
/* Teile eines Regiments-Feldzeichens einmal suchen statt in jedem Schritt sieben Mal (Leistung, Runde 3);
   el._q wird beim Neuaufbau des Inhalts (neue Signatur) verworfen */
function feldTeile(el) {
  if (!el._q) {
    const q = s => el.querySelector(s);
    el._q = { bk: q('.bk'), bi: q('.bi'), tc: q('.tc'), hb: q('.bhp'), hs: q('.bhp span'), sx: q('.bsx'), tkE: q('.btk') };
  }
  return el._q;
}
function drawLayer(list) {
  const mseen = new Set(),
    gseen = new Set();
  layer.classList.toggle('swarm', SWARM);
  const seen = new Set(),
    ms = S.phase === 'battle' ? S.spd : 180,
    tr = `left ${ms}ms linear,top ${ms}ms linear,width ${ms}ms linear,height ${ms}ms linear,transform ${ms}ms linear,opacity .3s`,
    /* Regimenter: Größe springt beim Umformen, die Einzelmodelle werden neu aufgestellt – nichts wird gestaucht */
    trB = `left ${ms}ms linear,top ${ms}ms linear,transform ${ms}ms linear,opacity .3s`,
    /* Schlacht (Schlüssel „b…“): Der Ort steckt in transform (Bildpunkte) statt in left/top – so schiebt der Browser
       die Feldzeichen selbst weiter, ohne in jedem Bild die Seite neu zu vermessen. Maße einmal je Schritt lesen. */
    trM = `transform ${ms}ms linear,opacity .3s`,
    [lw, lh] = layerSize();
  for (const o of list) {
    seen.add(o.k);
    let el = TK.get(o.k);
    const blk = !!o.w && !o.sg,
      sig = o.t + o.side + o.st + (o.el || '') + (o.ob || '') + (o.ch || '') + (o.rl || '') + blk + (U[o.t].king ? tokFac(U[o.t], o.side) : '');
    if (!el) {
      el = document.createElement('div');
      layer.appendChild(el);
      TK.set(o.k, el);
      el._rot = null;
    }
    if (el.dataset.sig !== sig) {
      el.dataset.sig = sig;
      /* neuer Inhalt (z. B. Charakter angeschlossen): Modelle neu zeichnen */
      el._mk = null;
      el.className = 'tk' + (blk ? ' blk' : '');
      const tok =
        tokSVG(o.t, o.side, o.st, o.el, 1) +
        (o.ob ? `<span class="ob">${o.ob}</span>` : '') +
        (o.ch && CHR[o.ch] ? `<span class="chb">${chSVG(o.ch, 1)}</span>` : '');
      el._q = null; /* Teile neu suchen (feldTeile) */
      el.innerHTML = blk
        ? `<div class="bk"></div><div class="bi"><div class="tin">${bannerSVG(o.t, o.side, o.st, o.el)}${o.ob ? `<span class="ob">${o.ob}</span>` : ''}${o.ch && CHR[o.ch] ? `<span class="chb">${chSVG(o.ch, 1)}</span>` : ''}</div><span class="tc"></span><span class="bhp"><span></span></span><span class="bsx"></span><span class="btk"></span></div>`
        : U[o.t].king
          ? `<div class="tin campt">${campObjSVG(tokFac(U[o.t], o.side), o.side)}${o.hpb ? '<span class="hp"><span></span></span>' : ''}</div>`
          : `<div class="tin">${tok}${o.hpb ? '<span class="hp"><span></span></span>' : ''}</div>`;
    }
    el.classList.toggle('s1', o.side === 1);
    el.classList.toggle('sel', !!o.sel);
    el.classList.toggle('ghost', !!o.ghost);
    el.classList.toggle('chg', !!o.cg);
    el.classList.toggle('flee', !!o.fl);
    /* Leuchtrahmen nur für Verzauberungen (Element = Farbe und Bewegung, css/stil/). Banner und Ausrüstung
       zeigen sich selbst: leuchtendes Bannertuch und Ausrüstungs-Zeichen am Feldzeichen (geDeco). */
    const mg = o.en || '';
    el.classList.toggle('mag', !!mg);
    const me = !mg ? '' : EK.includes(mg[0]) ? mg[0] : 'x';
    if (el.dataset.me !== me) el.dataset.me = me;
    if (mg) {
      const c0 = EL[mg[0]].c,
        c1 = EL[mg[mg.length - 1]].c;
      el.style.setProperty('--ec', c0);
      el.style.setProperty('--ec2', c1);
    }
    el.classList.remove('gone');
    const mv = lw > 0 && o.k[0] === 'b',
      at = mv ? `translate(${((o.x / GW) * lw).toFixed(1)}px,${((o.y / GH) * lh).toFixed(1)}px) translate(-50%,-50%)` : '';
    el.style.transition = mv ? trM : blk ? trB : tr;
    el.style.left = mv ? '0' : (o.x * 100) / GW + '%';
    el.style.top = mv ? '0' : (o.y * 100) / GH + '%';
    if (blk) {
      let deg = ((o.fa ?? (o.side ? Math.PI / 2 : -Math.PI / 2)) * 180) / Math.PI + 90;
      if (el._rot != null) {
        let d = deg - el._rot;
        d -= 360 * Math.round(d / 360);
        deg = el._rot + d;
      }
      el._rot = deg;
      el.style.width = (o.w / GW) * 100 + '%';
      el.style.height = (o.d / GH) * 100 + '%';
      el.style.transform = `${at || 'translate(-50%,-50%)'} rotate(${deg}deg)`;
      if (SWARM) swarmModels(o, deg, blk ? (S.phase === 'battle' ? S.spd : 180) : 180, mseen);
      const Q = feldTeile(el),
        bk = Q.bk,
        mk = [o.n, o.f, o.rk, o.w, o.d, o.fm].join('|');
      if (!SWARM && el._mk !== mk) {
        el._mk = mk;
        bk.innerHTML = modelsSVG(o);
      }
      const bi = Q.bi;
      bi.style.width = (FZ.w(o) / o.w) * 100 + '%';
      /* Feldzeichen bleibt aufrecht und steht über dem Regiment (Florens, 2.12.: die Figuren sollen frei bleiben);
         --camk (37-gfx-cam): beim Zoomen bleibt das Feldzeichen bildschirmgroß */
      bi.style.transform = FZ.tf(o, deg);
      const tc = Q.tc,
        tn = '' + (o.n || '');
      if (tc.textContent !== tn) tc.textContent = tn;
      /* Lebensbalken und Zustände direkt am Feldzeichen (nur in der Schlacht) */
      const hb = Q.hb,
        hs = Q.hs,
        sx = Q.sx,
        tkE = Q.tkE;
      /* Aufgabe aus dem Schlachtplan als Zeichen am Feldzeichen; „?“ = ohne Befehl */
      if (tkE) {
        const g = o.tkk && TASKG[o.tkk] ? TASKG[o.tkk][0] : '';
        if (tkE.textContent !== g) tkE.textContent = g;
        tkE.classList.toggle('self', o.tkk === 'self');
      }
      if (hb) hb.hidden = !o.hpb;
      if (o.hpb && hs) {
        const p = Math.max(0, Math.min(1, o.hp / o.max));
        hs.style.width = p * 100 + '%';
        hs.style.background = p < 0.3 ? '#e0505a' : p < 0.6 ? '#e0b13a' : '#6fcf6a';
      }
      if (sx) {
        const st = (o.fl ? '⚑' : '') + [...(o.sx || '')].map(k => TSX[k] || '').join('') + (o.mt < 0 ? '!' : '');
        if (sx.textContent !== st) sx.textContent = st;
      }
      /* Ausrüstung sichtbar (48-gfx-gear): Banner am Feldzeichen, Held vorn, Waffenschein, Talisman-Aura */
      geDeco(o, el, deg, S.phase === 'battle' ? S.spd : 180, mseen);
      /* Held als eigene Figur vorne rechts neben dem Regiment (48-gfx-held.js) */
      if (typeof heldFigur === 'function') heldFigur(o, deg, S.phase === 'battle' ? S.spd : 180, mseen);
    } else {
      el.style.width = ((o.r * (U[o.t].king ? 2.3 : 3.4)) / GW) * 100 + '%';
      el.style.height = '';
      el.style.transform = at;
      /* Einzelmodelle: gemaltes Wesen auf der Grafik-Bühne (48-gfx-monsters), sonst die Figur der Einheit (48-gfx-solo);
         die Marke wird zum Abzeichen */
      /* Beschwörungen mit geladener Pixel-Figur gehen an gsoloModel (Florens 10.12.: „pixel sprites für alle“) */
      const gm =
        (U[o.t].cre && typeof gsoloPixel === 'function' && gsoloPixel(o) && gsoloModel(o, ms, mseen)) ||
        gmonModel(o, null, ms, gseen) ||
        (typeof gsoloModel === 'function' && gsoloModel(o, ms, mseen));
      el.classList.toggle('gmon', !!gm);
      const hb = el.querySelector('.hp span');
      if (hb) hb.style.width = Math.max(0, Math.min(100, (o.hp / o.max) * 100)) + '%';
    }
  }
  swarmSweep(mseen);
  geSweep(mseen);
  if (typeof heldSweep === 'function') heldSweep(mseen);
  gmonSweep(gseen);
  for (const [k, el] of TK)
    if (!seen.has(k) && !el.classList.contains('gone')) {
      el.classList.add('gone');
      setTimeout(() => {
        if (el.classList.contains('gone')) {
          el.remove();
          /* Nur das eigene Element abmelden: Taucht ein Regiment kurz nach dem Verschwinden wieder auf, gibt es
             unter demselben Schlüssel schon ein neues – das würde sonst verwaist auf dem Feld stehen bleiben. */
          if (TK.get(k) === el) TK.delete(k);
        }
      }, 320);
    }
  /* Sicherheitsnetz: Feldzeichen ohne Eintrag in TK (verwaist) sofort entfernen */
  const live = new Set(TK.values());
  for (const el of layer.querySelectorAll(':scope > .tk')) if (!live.has(el)) el.remove();
}
/* Einzelmodelle eines Regiments: o.f Mann breit, o.rk Glieder tief, vorn ist oben.
   Das letzte Glied ist nur teilweise besetzt und mittig ausgerichtet. Reiter und Gerät haben eigene Formen. */
function modelsSVG(o) {
  const n = Math.max(1, o.n || 1),
    sh = o.fm === 'wedge' || o.fm === 'square',
    f = Math.max(1, o.f),
    rk = sh ? Math.max(1, o.rk) : Math.max(1, Math.ceil(n / f)),
    cw = o.w / f,
    chh = o.d / Math.max(rk, o.rk || rk),
    cls = U[o.t].cls,
    m = [];
  for (let i = 0; i < n; i++) {
    const [cx, cy] = fmSlot(o.fm, i, n, f, rk),
      x = cx * cw,
      y = cy * chh;
    if (cls === 'cav' || cls === 'beast')
      m.push(
        `<rect class="m" x="${x - cw * 0.3}" y="${y - chh * 0.4}" width="${cw * 0.6}" height="${chh * 0.8}" rx="${cw * 0.25}"/>`
      );
    else if (cls === 'siege' || cls === 'giant')
      m.push(
        `<rect class="m" x="${x - cw * 0.36}" y="${y - chh * 0.36}" width="${cw * 0.72}" height="${chh * 0.72}" rx="${cw * 0.1}"/>`
      );
    else m.push(`<circle class="m" cx="${x}" cy="${y}" r="${Math.min(cw, chh) * (o.fm === 'skirm' ? 0.24 : 0.36)}"/>`);
  }
  return `<svg viewBox="0 0 ${o.w} ${o.d}" preserveAspectRatio="none">${m.join('')}</svg>`;
}
/* kurzes Aufblitzen (Treffer, Heilung, Brand). Läuft als eigene Animation – ohne die Seite mitten im Bild neu
   vermessen zu lassen (das frühere Aus-/Einschalten der Klasse erzwang je Treffer ein Layout). */
const PULSE = {
  lunge: (dx, dy) => [[{ offset: 0.5, transform: `translate(${dx || 0}, ${dy || 0}) scale(1.08)` }], 320, 'ease'],
  hurt: () => [
    [
      { offset: 0.25, transform: 'translateX(-8%)', filter: 'drop-shadow(0 0 8px #ff3b2f)' },
      { offset: 0.75, transform: 'translateX(8%)' }
    ],
    320,
    'ease'
  ],
  healed: () => [[{ offset: 0.5, filter: 'drop-shadow(0 0 10px #8dff8a)' }], 500, 'ease'],
  burn: () => [[{ offset: 0.5, filter: 'drop-shadow(0 0 10px #ff7a2f)' }], 500, 'ease']
};
const pulseCalm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function pulse(el, c) {
  if (!el) return;
  const t = el.querySelector && el.querySelector('.tin');
  if (t && t.animate && PULSE[c]) {
    if (pulseCalm()) return;
    const [kf, ms, ease] = PULSE[c](el.style.getPropertyValue('--dx'), el.style.getPropertyValue('--dy'));
    if (t._pa) t._pa.cancel();
    t._pa = t.animate(kf, { duration: ms, easing: ease });
    return;
  }
  /* ohne Web-Animationen: wie früher über die Klasse (css/stil/) */
  el.classList.remove(c);
  void el.offsetWidth;
  el.classList.add(c);
  setTimeout(() => el.classList.remove(c), 520);
}
/* Zahlen im Kampftext ganz anzeigen: Schaden und Heilung sind teils Bruchzahlen (Prozent-Heilung, Volksregeln) –
   gerundet wird nur die Anzeige, die Rechnung der Schlacht bleibt gleich. Kleine Werte zeigen mindestens 1. */
const numTxt = txt => String(txt).replace(/\d+\.\d+/g, m => String(Math.max(1, Math.round(+m))));
function num(x, y, txt, c) {
  const n = document.createElement('div');
  n.className = 'num ' + (c || '');
  n.textContent = numTxt(txt);
  n.style.left = (x * 100) / GW + '%';
  n.style.top = (y * 100) / GH - 4 + '%';
  layer.appendChild(n);
  setTimeout(() => n.remove(), 820);
}
function shot(a, b, col) {
  if (gfxFxOn()) return gfxShot(a, b, col);
  const ns = 'http://www.w3.org/2000/svg',
    l = document.createElementNS(ns, 'line'),
    c = document.createElementNS(ns, 'circle');
  const [x1, y1, x2, y2] = [a[0], a[1], b[0], b[1]],
    len = Math.hypot(x2 - x1, y2 - y1) || 1;
  Object.entries({ x1, y1, x2, y2, stroke: col, 'stroke-width': 1, class: 'shot' }).forEach(([k, v]) =>
    l.setAttribute(k, v)
  );
  l.style.strokeDasharray = `3 ${len + 10}`;
  if (l.animate)
    l.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -(len - 3) }], {
      duration: 240,
      fill: 'forwards'
    });
  Object.entries({
    cx: x2,
    cy: y2,
    r: 2.2,
    fill: 'none',
    stroke: col,
    'stroke-width': 0.6,
    class: 'boom'
  }).forEach(([k, v]) => c.setAttribute(k, v));
  c.style.animationDelay = '.2s';
  c.style.opacity = 0;
  fxs.append(l, c);
  setTimeout(() => {
    l.remove();
    c.remove();
  }, 700);
}
/* Salve: so viele Geschosse wie Schützen (gedeckelt), jedes von einem Modell des Regiments zu einem Punkt im Ziel.
   Flugbahn als Bogen mit Schatten am Boden: das Geschoss steigt, wird dabei etwas größer und fällt wieder –
   der Schatten zieht gerade darunter her. Musketen und Kanonen fliegen flach und schnell, Wurfgeschütze hoch. */
let fxBudget = 0;
/* Salve planen: Quelle, Ziel, Geschossart und Zahl der Geschosse (begrenzt durch das Budget je Bild) */
function volleyPlan(ev, fr) {
  const src = fr.us.find(o => o.id === ev.id),
    dst = fr.us.find(o => o.id === ev.tid),
    T = U[ev.n] || {},
    mc = magCol(ev.n),
    kind = mc ? 'magic' : T.line ? 'ball' : T.pierce ? 'bullet' : T.splash && T.rng >= 4 ? 'rock' : 'arrow',
    men = src && !src.sg ? src.n || 1 : 1,
    want =
      kind === 'magic'
        ? Math.max(1, Math.min(6, Math.round(men / 8)))
        : kind === 'ball' || kind === 'rock'
          ? Math.min(men, 4)
          : Math.max(1, Math.min(24, Math.round(men / 3))),
    cnt = Math.max(1, Math.min(want, fxBudget));
  fxBudget -= cnt;
  return { src, dst, mc, kind, cnt };
}
/* zufälliger Punkt im Block eines Regiments (Breite w, Tiefe d, gedreht nach Blickrichtung); ohne Block um fb */
function blockPt(o, fb) {
  if (!o || o.sg || !o.w) return [fb[0] + (zufallBild() - 0.5) * 2, fb[1] + (zufallBild() - 0.5) * 2];
  const u = (zufallBild() - 0.5) * o.w,
    v = (zufallBild() - 0.5) * o.d,
    c = Math.cos(o.fa),
    s = Math.sin(o.fa);
  return [o.x + c * v - s * u, o.y + s * v + c * u];
}
function volley(ev, fr, col) {
  if (gfxFxOn()) return gfxVolley(ev, fr, col);
  const { src, dst, mc, kind, cnt } = volleyPlan(ev, fr),
    pt = blockPt;
  if (cnt <= 0 || typeof requestAnimationFrame === 'undefined') return shot(ev.a, ev.b, col);
  const ns = 'http://www.w3.org/2000/svg',
    g = document.createElementNS(ns, 'g'),
    P = [];
  for (let i = 0; i < cnt; i++) {
    const a = pt(src, ev.a),
      b = pt(dst, ev.b),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      arc = { arrow: 0.22, quarrel: 0.08, jav: 0.3, rock: 0.35, bullet: 0.015, ball: 0.05, magic: 0.12, rocket: 0.16 }[kind],
      sh = document.createElementNS(ns, 'ellipse'),
      pr = document.createElementNS(ns, GXARROW[kind] ? 'line' : 'circle');
    sh.setAttribute('class', 'pshadow');
    sh.setAttribute('rx', kind === 'rock' ? 0.9 : 0.5);
    sh.setAttribute('ry', kind === 'rock' ? 0.45 : 0.25);
    if (GXARROW[kind]) {
      pr.setAttribute('stroke', col);
      pr.setAttribute('stroke-width', 0.35);
      pr.setAttribute('stroke-linecap', 'round');
    } else if (kind === 'rocket') {
      pr.setAttribute('fill', '#ffb050');
      pr.setAttribute('stroke', '#ff5a10');
      pr.setAttribute('stroke-width', 0.2);
    } else if (kind === 'magic') {
      pr.setAttribute('fill', mc);
      pr.setAttribute('stroke', '#fff');
      pr.setAttribute('stroke-width', 0.12);
      pr.setAttribute('class', 'magp');
    } else {
      pr.setAttribute('fill', kind === 'bullet' ? '#fff6c8' : '#2b2420');
      pr.setAttribute('stroke', kind === 'bullet' ? 'none' : '#00000080');
      pr.setAttribute('stroke-width', 0.15);
    }
    g.append(sh, pr);
    P.push({
      kind,
      a,
      b,
      h: L * arc,
      t0: zufallBild() * (kind === 'bullet' ? 60 : 160),
      dur: { arrow: 380, quarrel: 260, jav: 480, rock: 620, bullet: 140, ball: 260, magic: 420, rocket: 560 }[kind] + L * (kind === 'bullet' ? 1 : kind === 'magic' ? 2 : 3),
      r: { rock: 0.8, ball: 0.45, bullet: 0.22, magic: 0.7, rocket: 0.5 }[kind] || 0,
      mc,
      sh,
      pr
    });
    if (kind === 'bullet' || kind === 'ball' || kind === 'rocket') fxRing(a[0], a[1], kind === 'ball' ? 2.5 : 1.2, kind === 'rocket' ? '#ffb070' : '#fff0b0');
  }
  fxs.append(g);
  const start = performance.now();
  const step = now => {
    let live = 0;
    for (const p of P) {
      const t = Math.min(1, Math.max(0, (now - start - p.t0) / p.dur));
      if (t <= 0) {
        p.pr.style.opacity = p.sh.style.opacity = 0;
        live++;
        continue;
      }
      const x = p.a[0] + (p.b[0] - p.a[0]) * t,
        y = p.a[1] + (p.b[1] - p.a[1]) * t,
        z = 4 * p.h * t * (1 - t),
        k = 1 + z / 25,
        yy = y - z;
      p.pr.style.opacity = t >= 1 ? 0 : 1;
      p.sh.style.opacity = t >= 1 ? 0 : 0.45 / k;
      p.sh.setAttribute('cx', x);
      p.sh.setAttribute('cy', y);
      if (p.pr.tagName === 'line') {
        /* Pfeil zeigt entlang der Flugrichtung (Steigung der Bahn) */
        const dx = (p.b[0] - p.a[0]) / (p.dur / 16),
          dy = (p.b[1] - p.a[1]) / (p.dur / 16) - (4 * p.h * (1 - 2 * t)) / (p.dur / 16),
          n = Math.hypot(dx, dy) || 1,
          l = 1.1 * k * (GXARROW[p.kind] ? GXARROW[p.kind][0] / 2.6 : 1);
        p.pr.setAttribute('x1', x - (dx / n) * l);
        p.pr.setAttribute('y1', yy - (dy / n) * l);
        p.pr.setAttribute('x2', x + (dx / n) * l);
        p.pr.setAttribute('y2', yy + (dy / n) * l);
      } else {
        p.pr.setAttribute('cx', x);
        p.pr.setAttribute('cy', yy);
        p.pr.setAttribute('r', p.r * k);
      }
      if (t >= 1 && p.mc && !p.hit) {
        p.hit = 1;
        fxRing(p.b[0], p.b[1], 1.6, p.mc);
      }
      if (t >= 1 && p.kind === 'rocket' && !p.hit) {
        p.hit = 1;
        fxRing(p.b[0], p.b[1], 2.6, '#ffa040');
      }
      if (t < 1) live++;
    }
    if (live) requestAnimationFrame(step);
    else g.remove();
  };
  requestAnimationFrame(step);
  return null;
}
function fxRing(x, y, r, col) {
  if (gfxFxOn()) return gfxRing(x, y, r, col);
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  Object.entries({ cx: x, cy: y, r, fill: 'none', stroke: col, 'stroke-width': 0.8, class: 'boom' }).forEach(
    ([k, v]) => c.setAttribute(k, v)
  );
  fxs.append(c);
  setTimeout(() => c.remove(), 600);
}
function fx(f) {
  /* höchstens 90 Geschosse pro Bild, damit es auch auf dem Handy flüssig bleibt */
  fxBudget =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 90;
  hookEmit('fx', f);
  (f.ev || []).slice(0, 14).forEach(ev => {
    const tEl = TK.get('b' + ev.tid),
      aEl = TK.get('b' + ev.id),
      [tx, ty] = ev.b;
    if (ev.k === 'shot') {
      volley(ev, f, armF(ev.side).fx);
      setTimeout(() => pulse(tEl, 'hurt'), 260);
      num(tx, ty, '−' + ev.v + (ev.crit ? '!' : ''), ev.crit ? 'crit' : '');
    }
    if (ev.k === 'rewind' || ev.k === 'revive' || ev.k === 'soul') {
      fxRing(tx, ty, 10, ev.k === 'soul' ? '#b8a8ff' : ev.k === 'revive' ? '#8fe08a' : '#a8e0ff');
      num(tx, ty - 4, ev.k === 'soul' ? 'Seelenfang!' : ev.k === 'revive' ? 'Wiederkehr!' : 'Zeitschleife!', 'cg');
    }
    if (ev.k === 'use') {
      fxRing(tx, ty, 7, '#f2c64c');
      num(tx, ty - 4, ev.nm || 'Trank', 'cg');
    }
    if (ev.k === 'chfall') num(tx, ty - 4, 'Held gefallen', 'cg');
    if (ev.k === 'plan' && ev.w === 'flank' && ev.a) {
      fxRing(ev.a[0], ev.a[1], 9, armF(ev.side).mk);
      num(ev.a[0], ev.a[1] - 3, 'Flanke steht!', 'cmd');
    }
    /* Befehlskette: der Nachfolger des Generals übernimmt */
    if (ev.k === 'plan' && (ev.w === 'nf' || (ev.w === 'gen' && ev.c)) && ev.a) {
      fxRing(ev.a[0], ev.a[1], 9, armF(ev.side).mk);
      num(ev.a[0], ev.a[1] - 3, 'Übernimmt den Befehl!', 'cmd');
    }
    if (ev.k === 'cmd') {
      fxRing(ev.a[0], ev.a[1], 10, armF(ev.side).mk);
      num(ev.a[0], ev.a[1] - 3, `Befehle ${prUN('an', ev.n, 'a', 1)}`, 'cmd');
    }
    if (ev.crit) fxRing(tx, ty, 6, '#ffd84a'); /* die Zahl selbst ist schon groß und gelb */
    if (ev.k === 'hit' && ev.charge) {
      fxRing(tx, ty, 8, '#fff0b0');
      num(tx, ty - 4, 'Sturmangriff!', 'cg');
    }
    if (ev.k === 'hit' && ev.pikes) {
      fxRing(tx, ty, 6, '#c8d8ff');
      num(tx, ty - 4, 'Speerwall!', 'cg');
    }
    if (ev.k === 'hit') {
      if (aEl && !ev.kill) {
        aEl.style.setProperty('--dx', (tx - ev.a[0]) * 6 + '%');
        aEl.style.setProperty('--dy', (ty - ev.a[1]) * 6 + '%');
        pulse(aEl, 'lunge');
      }
      pulse(tEl, 'hurt');
      num(tx, ty, '−' + ev.v + (ev.crit ? '!' : ''), ev.crit ? 'crit' : '');
    }
    if (ev.k === 'heal') {
      pulse(tEl, 'healed');
      num(tx, ty, '+' + ev.v, 'h');
    }
    if (ev.k === 'burn') {
      pulse(tEl, 'burn');
      num(tx, ty, '−' + ev.v, 'f');
    }
    if (ev.area) {
      ev.area.forEach(([x, y, v]) => num(x, y, '−' + v, 'f'));
      fxRing(ev.a[0], ev.a[1], ev.k === 'boom' ? 9 : 5, '#ffb070');
      if (aEl) pulse(aEl, 'burn');
    }
    if (ev.k === 'hail') {
      shot([tx, Math.max(0, ty - 25)], [tx, ty], '#c9ecff');
      setTimeout(() => pulse(tEl, 'hurt'), 200);
      num(tx, ty, '−' + ev.v);
    }
    if (ev.k === 'pull') {
      shot(ev.a, ev.b, '#c9a7ff');
      pulse(tEl, 'hurt');
    }
    if (ev.k === 'blink') {
      fxRing(ev.a[0], ev.a[1], 3, EL.b.c);
      fxRing(ev.b[0], ev.b[1], 3, EL.b.c);
    }
    if (ev.k === 'terra') fxRing(tx, ty, 4, '#9be38f');
    if (ev.k === 'flee') fxRing(ev.a[0], ev.a[1], 6, '#e0505a');
    if (ev.k === 'rally') fxRing(ev.a[0], ev.a[1], 6, '#f2c64c');
    if (ev.k === 'brk') fxRing(ev.a[0], ev.a[1], 5, '#ff9a3c');
    if (ev.chain)
      ev.chain.forEach(([a, b, c, d], k) => setTimeout(() => shot([a, b], [c, d], EL.b.c), 120 * k));
    if (ev.extra)
      ev.extra.forEach(([x, y, v], k) =>
        setTimeout(
          () => {
            shot(ev.a, [x, y], armF(ev.side).fx);
            num(x, y, '−' + v);
          },
          140 * (k + 1)
        )
      );
    if (ev.fire) pulse(tEl, 'burn');
    if (ev.freeze) pulse(tEl, 'healed');
  });
}
let paintKey = '';
/* Biome: Farbwelt der Karte (nur Grafik). g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser flach/tief */
/* Teil-Neuzeichnen (PAINT): Ändert sich mitten in der Schlacht ein Stück Gelände (Krater, Eis, Brand, Erdwall), wird nur
   der betroffene Ausschnitt neu gerechnet statt der ganzen Karte – das volle Bild kostet auf dem Handy fast eine
   Sekunde und ließ die Schlacht jedes Mal stocken. PAINT.pad = Rand in Schritten um die geänderten Felder (Bäume,
   Schatten, weiche Übergänge); über PAINT.max Flächenanteil lohnt es nicht, dann wird ganz gemalt. */
const PAINT = { pad: 5, max: 0.6, bk: '', im: null, old: null, box: null, F: ['ter', 'dep', 'hgt', 'ice', 'dead'] /* dead: Totholz, 19-volk-gr.js */ };
