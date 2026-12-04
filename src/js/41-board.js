/* Autobattler · Spielfeld: Gelände malen, Plaketten bewegen, Effekte, Aufstellen per Antippen/Ziehen */
const layer = $('layer'),
  fxs = $('fx'),
  TK = new Map(),
  /* Schwarm: jedes Modell eines Regiments ist ein eigenes Element, das seinem Platz im Block folgt.
     Vordere Glieder gehen voran, hintere folgen mit kurzer Verzögerung – so strömen Regimenter
     um Hindernisse und formen sichtbar um. Die Simulation rechnet weiter mit Blöcken. */
  MD = new Map(),
  SWARM = true,
  MDMAX = 120;
let mlay = null;
function swarmModels(o, deg, ms, seen) {
  if (gfxUnitsOn()) return gfxModels(o, deg, ms, seen);
  if (!mlay) {
    mlay = document.createElement('div');
    mlay.className = 'mlay';
    if (layer.prepend) layer.prepend(mlay);
    else layer.appendChild(mlay);
  }
  const W = layer.clientWidth || 1,
    H = layer.clientHeight || 1,
    sx = W / GW,
    sy = H / GH,
    n0 = Math.max(1, o.n || 1),
    n = Math.min(MDMAX, n0),
    { f, rk, cw, chh } = fmGrid(o, n),
    a = (deg * Math.PI) / 180,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cls = U[o.t].cls,
    big = bigCls(cls),
    /* Figurengröße nach der Zelle ohne Plänklerabstand – lockere Ordnung heißt mehr Luft, nicht größere Figuren */
    sz = Math.max(2.2, (Math.min(cw, chh) / skSp(o.t, o.fm)) * (big ? 0.7 : 0.62) * sx),
    wp = cls === 'siege' ? '' : wpnOf(o.t),
    bd = bodyOf(o.t),
    fc = U[o.t].cre ? '' : U[o.t].fac || '';
  for (let i = 0; i < n; i++) {
    const key = o.k + '|' + i;
    let el = MD.get(key);
    if (!el) {
      el = document.createElement('div');
      el.className = 'md' + (big ? ' big' : '');
      /* jedes Modell ein wenig eigen: Versatz im Glied, Schrittlänge */
      el._jx = (Math.random() - 0.5) * 0.3;
      el._jy = (Math.random() - 0.5) * 0.3;
      el._df = 0.92 + Math.random() * 0.16;
      mlay.appendChild(el);
      MD.set(key, el);
      el._new = true;
    }
    seen.add(key);
    const [cx, cy] = fmSlot(o.fm, i, n, f, rk),
      jit = o.fm === 'skirm' ? (big ? 1.2 : 2.2) : o.fm === 'horde' ? 1.4 : 1,
      lx = (cx + el._jx * jit) * cw - o.w / 2,
      ly = (cy + el._jy * jit) * chh - o.d / 2,
      gx = o.x + lx * ca - ly * sa,
      gy = o.y + lx * sa + ly * ca,
      /* hintere Glieder folgen einen Hauch später – aber Verzug + Dauer bleiben im Takt */
      dl = Math.round(Math.min(ms * 0.25, (cy / Math.max(1, rk)) * ms * 0.25));
    el.classList.toggle('s1', o.side === 1);
    el.classList.toggle('gone', false);
    if (el._w !== wp) {
      el._w = wp;
      if (wp) el.dataset.w = wp;
      else delete el.dataset.w;
    }
    if (el.dataset.b !== bd) el.dataset.b = bd;
    if (el._f !== fc) {
      el._f = fc;
      if (fc) el.dataset.f = fc;
      else delete el.dataset.f;
    }
    el.style.width = el.style.height = sz.toFixed(1) + 'px';
    el.style.transition = el._new
      ? 'none'
      : `transform ${Math.round(ms * el._df - dl)}ms linear ${dl}ms, opacity .3s`;
    el.style.transform = `translate(${(gx * sx - sz / 2).toFixed(1)}px,${(gy * sy - sz / 2).toFixed(1)}px) rotate(${deg.toFixed(0)}deg)`;
    el._new = false;
  }
}
function swarmSweep(seen) {
  if (gfxUnitsOn()) return gfxSweep(seen);
  for (const [k, el] of MD)
    if (!seen.has(k) && !el.classList.contains('gone')) {
      el.classList.add('gone');
      setTimeout(() => {
        if (el.classList.contains('gone')) {
          el.remove();
          if (MD.get(k) === el) MD.delete(k); /* nicht den Nachfolger abmelden (siehe TK) */
        }
      }, 320);
    }
}
let lastFi = -1;
const urad = u => CL[U[u.t].cls].r,
  fmt = v => String(Math.round(v * 10) / 10).replace('.', ',');
/* Armeelager als Objekt auf dem Feld (statt runder Plakette): Draufsicht, je Volk eigenes Lager, ungefähr so groß
   wie seine Grundfläche. Fahne in Seitenfarbe (hell = eigenes, rot = Gegner); beim Gegner um 180° gedreht. */
const CAMPO = (() => {
  const L = 'stroke="#000" stroke-width=".5"',
    T = 'stroke="#000" stroke-width=".35"',
    ring = (n, r, fn, gap = 0) => {
      let s = '';
      for (let k = 0; k < n; k++) {
        const t = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / n;
        if (gap && Math.abs(Math.atan2(Math.sin(t + Math.PI / 2), Math.cos(t + Math.PI / 2))) < gap) continue;
        s += fn(20 + Math.cos(t) * r, 20 + Math.sin(t) * r, t);
      }
      return s;
    },
    fire = (x, y, s = 1) =>
      `<circle cx="${x}" cy="${y}" r="${2.2 * s}" fill="#2a1a10" ${T}/>` +
      ring(7, 2.2 * s, (a, b) => `<circle cx="${a - 20 + x}" cy="${b - 20 + y}" r="${0.6 * s}" fill="#8d8a80" ${T}/>`) +
      `<circle cx="${x}" cy="${y}" r="${1.2 * s}" fill="#f08a2a" class="cfire"/><circle cx="${x}" cy="${y}" r="${0.55 * s}" fill="#ffd66a"/>`,
    yurt = (x, y, r, c, s) => {
      let sp = '';
      for (let k = 0; k < 8; k++) {
        const t = (k * Math.PI) / 4;
        sp += `M${x + Math.cos(t) * r * 0.3} ${y + Math.sin(t) * r * 0.3}L${x + Math.cos(t) * r} ${y + Math.sin(t) * r}`;
      }
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${L}/><path d="M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}Z" fill="${s}"/><path d="${sp}" stroke="#3a2614" stroke-width=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${L}/><circle cx="${x}" cy="${y}" r="${r * 0.28}" fill="#2a1a10" ${T}/>`;
    },
    ridge = (x, y, w, h, c, s, tr = '#000') =>
      `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx=".5" fill="${c}" ${L}/><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h / 2}" fill="${s}"/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx=".5" fill="none" stroke="${tr}" stroke-width=".55"/><path d="M${x - w / 2} ${y}H${x + w / 2}" stroke="#000" stroke-width=".4"/>`,
    striped = (x, y, r, a, b, n = 12) => {
      let s = '';
      for (let k = 0; k < n; k++) {
        const t0 = (k * 2 * Math.PI) / n,
          t1 = ((k + 1) * 2 * Math.PI) / n;
        s += `<path d="M${x} ${y}L${x + Math.cos(t0) * r} ${y + Math.sin(t0) * r}A${r} ${r} 0 0 1 ${x + Math.cos(t1) * r} ${y + Math.sin(t1) * r}Z" fill="${k % 2 ? a : b}"/>`;
      }
      return s + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${L}/><circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="#d9a63c" ${T}/>`;
    },
    poly = (x, y, r, n, c, s, tr) => {
      const P = [...Array(n)].map((_, k) => {
        const t = -Math.PI / 2 + (k * 2 * Math.PI) / n;
        return [x + Math.cos(t) * r, y + Math.sin(t) * r];
      });
      let o = `<path d="M${P.map(p => p.join(' ')).join('L')}Z" fill="${c}" ${L}/>`;
      P.forEach((p, k) => {
        if (k % 2) o += `<path d="M${x} ${y}L${p[0]} ${p[1]}L${P[(k + 1) % n][0]} ${P[(k + 1) % n][1]}Z" fill="${s}"/>`;
      });
      return o + `<path d="M${P.map(p => p.join(' ')).join('L')}Z" fill="none" stroke="${tr}" stroke-width=".6"/>` + P.map(p => `<path d="M${x} ${y}L${p[0]} ${p[1]}" stroke="${tr}" stroke-width=".3"/>`).join('') + `<circle cx="${x}" cy="${y}" r=".8" fill="${tr}"/>`;
    },
    pagoda = (x, y, w, c, g) => {
      const h = w / 2,
        k = w * 0.12;
      return `<path d="M${x - h} ${y - h}Q${x} ${y - h + k} ${x + h} ${y - h}Q${x + h - k} ${y} ${x + h} ${y + h}Q${x} ${y + h - k} ${x - h} ${y + h}Q${x - h + k} ${y} ${x - h} ${y - h}Z" fill="${c}" ${L}/><path d="M${x - h} ${y - h}L${x + h} ${y + h}M${x + h} ${y - h}L${x - h} ${y + h}" stroke="${g}" stroke-width=".6"/><rect x="${x - w * 0.12}" y="${y - w * 0.12}" width="${w * 0.24}" height="${w * 0.24}" fill="${g}" ${T}/>`;
    };
  return {
    /* Barbaren: Jurten aus Häuten, Pfahlring mit Tor, Totem mit Schädel, Feuergrube */
    ba: () =>
      ring(26, 17.6, (x, y) => `<circle cx="${x}" cy="${y}" r="1.15" fill="#6b4a2a" ${T}/>`, 0.32) +
      yurt(20, 22.5, 7, '#9a7650', '#7a5a38') +
      yurt(9.6, 27.4, 4.3, '#8b6a45', '#6c5034') +
      yurt(30.4, 27.4, 4.3, '#8b6a45', '#6c5034') +
      fire(29, 12.4) +
      `<circle cx="11" cy="12.4" r="1.4" fill="#5a3e22" ${T}/><path d="M9 10.8C8 9.4 8.4 8.2 9.2 7.8M13 10.8C14 9.4 13.6 8.2 12.8 7.8" stroke="#e8dcbf" stroke-width=".7" fill="none"/><circle cx="11" cy="11" r="1.1" fill="#e8dcbf" ${T}/>`,
    /* Dunkelelfen: Säulen-Pavillon in Purpur und Bronze, Feuerschale auf Dreifuß, Speerständer */
    de: () =>
      `<rect x="2.6" y="2.6" width="34.8" height="34.8" rx="2" fill="none" stroke="#7a7064" stroke-width="1.4" stroke-dasharray="3 1.2"/>` +
      ridge(20, 22, 17, 11, '#45304e', '#30203a', '#b8903f') +
      [5.6, 9.6, 13.6, 17.6, 21.6, 25.6].map(i => `<circle cx="${11.5 + i * 0.97}" cy="16.5" r=".7" fill="#d8b866" ${T}/><circle cx="${11.5 + i * 0.97}" cy="27.5" r=".7" fill="#d8b866" ${T}/>`).join('') +
      ridge(9.4, 32, 7.4, 4.6, '#45304e', '#30203a', '#b8903f') +
      ridge(30.6, 32, 7.4, 4.6, '#45304e', '#30203a', '#b8903f') +
      `<circle cx="29" cy="10.6" r="2.4" fill="#b8903f" ${L}/>` +
      fire(29, 10.6, 0.7) +
      `<path d="M8 8L13 13M10 7L15 12M6 10L11 15" stroke="#5a3e22" stroke-width=".7"/><path d="M8 8l-.9-.9M10 7l-.9-.9M6 10l-.9-.9" stroke="#c9c2b4" stroke-width="1.1" stroke-linecap="round"/>`,
    /* Zwerge (Kaiserreich der Berge): Pagodenzelte in Lack-Rot und Gold, Lattenzaun, Laternen, Kriegstrommel */
    zw: () =>
      `<rect x="2.4" y="2.4" width="35.2" height="35.2" fill="none" stroke="#6b4a2a" stroke-width="1.1"/><rect x="2.4" y="2.4" width="35.2" height="35.2" fill="none" stroke="#a07a48" stroke-width=".5" stroke-dasharray=".6 1.4"/>` +
      `<rect x="16" y="1" width="8" height="3" fill="#7f5a3a"/>` +
      pagoda(20, 22, 15, '#a3302a', '#d9a63c') +
      pagoda(9.6, 31, 7.4, '#8c2a24', '#d9a63c') +
      pagoda(30.4, 31, 7.4, '#8c2a24', '#d9a63c') +
      `<circle cx="15" cy="4.6" r="1.3" fill="#d8402c" ${T}/><circle cx="25" cy="4.6" r="1.3" fill="#d8402c" ${T}/><circle cx="15" cy="4.6" r=".5" fill="#ffd66a"/><circle cx="25" cy="4.6" r=".5" fill="#ffd66a"/>` +
      `<circle cx="30" cy="11" r="2.8" fill="#7a3a22" ${L}/><circle cx="30" cy="11" r="2" fill="#d8c49a" ${T}/>` +
      fire(10, 11, 0.8),
    /* Orks (Ritterheer): gestreifte Wappenzelte, Holzpalisade vorn, Pferdekoppel, Schildständer */
    or: () =>
      ring(30, 17.6, (x, y) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#6b4a2a" ${T}/>`, 0.36) +
      striped(20, 22, 8, '#9a2a2a', '#ece4d2') +
      striped(9.4, 30, 4.6, '#2c4a8a', '#ece4d2', 8) +
      striped(30.6, 30, 4.6, '#2c4a8a', '#ece4d2', 8) +
      `<path d="M25 9H35" stroke="#5a3e22" stroke-width=".8"/><ellipse cx="27.4" cy="11.6" rx="1.3" ry="2.6" fill="#7a5430" ${T}/><ellipse cx="32" cy="11.6" rx="1.3" ry="2.6" fill="#4a3220" ${T}/>` +
      `<path d="M7 9h5.6v2.6C12.6 13.6 11 14.8 9.8 15.4 8.6 14.8 7 13.6 7 11.6Z" fill="#2c4a8a" ${L}/><path d="M9.8 9V15" stroke="#ece4d2" stroke-width=".9"/>` +
      fire(31.6, 19.4, 0.7),
    /* Hochelfen: sechseckige Pavillons in Weiß und Blau, Schanzkörbe, Feldgeschütz */
    he: () =>
      ring(18, 17.2, (x, y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#a8895a" ${T}/><path d="M${x - 0.8} ${y}h1.6M${x} ${y - 0.8}v1.6" stroke="#6b4a2a" stroke-width=".35"/>`, 0.42) +
      poly(20, 22, 8.6, 6, '#eef1f4', '#cfd7e2', '#3c5d9c') +
      poly(9.6, 30, 4.6, 6, '#eef1f4', '#cfd7e2', '#3c5d9c') +
      poly(30.4, 30, 4.6, 6, '#eef1f4', '#cfd7e2', '#3c5d9c') +
      `<rect x="9" y="7" width="2" height="8.4" rx=".6" fill="#3b3b40" ${T}/><circle cx="7.4" cy="13.4" r="1.7" fill="none" stroke="#5a3e22" stroke-width=".8"/><circle cx="12.6" cy="13.4" r="1.7" fill="none" stroke="#5a3e22" stroke-width=".8"/>` +
      `<circle cx="29" cy="10" r="1.1" fill="#7a5530" ${T}/><circle cx="31.2" cy="11.2" r="1.1" fill="#7a5530" ${T}/><circle cx="29.2" cy="12.4" r="1.1" fill="#7a5530" ${T}/>`
  };
})();
function campObjSVG(fac, side) {
  const f = CAMPO[fac] ? fac : 'ba',
    fl = side ? '#8a2530' : '#efe2c6',
    /* Lager der neuen Völker (19-volk-*.js) */
    body = !CAMPO[fac] && VOLK[fac] && VOLK[fac].camp ? VOLK[fac].camp : CAMPO[f];
  return (
    `<svg viewBox="0 0 40 40" class="campo"${side ? ' style="transform:rotate(180deg)"' : ''}>` +
    `<circle cx="20" cy="20" r="19.4" fill="#5c4326" opacity=".3"/>` +
    body() +
    `<path d="M20 4.2V15" stroke="#3b2a18" stroke-width=".9"/><path d="M20 4.6H26.6L25 7 26.6 9.4H20Z" fill="${fl}" ${'stroke="#000" stroke-width=".45"'}/><circle cx="20" cy="4.2" r=".8" fill="#d9a63c" stroke="#000" stroke-width=".3"/>` +
    `</svg>`
  );
}
/* Größe von #layer in Bildpunkten. Gemerkt und vom ResizeObserver unten nachgeführt: clientWidth in jedem Schritt zu
   lesen zwang den Browser, die ganze Seite mitten im Schritt neu zu vermessen – im Profil die Hälfte von drawLayer
   (Leistung, Runde 2). Ohne ResizeObserver oder solange noch nichts gemessen ist, wird gelesen. */
const LSZ = { w: 0, h: 0 };
function layerSize() {
  if (!LSZ.w || !LSZ.h || typeof ResizeObserver === 'undefined') {
    LSZ.w = layer.clientWidth || 0;
    LSZ.h = layer.clientHeight || 0;
  }
  return [LSZ.w, LSZ.h];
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
    /* Leuchtrahmen nur für Verzauberungen (Element = Farbe und Bewegung, style.css). Banner und Ausrüstung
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
      const bk = el.querySelector('.bk'),
        mk = [o.n, o.f, o.rk, o.w, o.d, o.fm].join('|');
      if (!SWARM && el._mk !== mk) {
        el._mk = mk;
        bk.innerHTML = modelsSVG(o);
      }
      const bi = el.querySelector('.bi');
      bi.style.width = (FZ.w(o) / o.w) * 100 + '%';
      /* Feldzeichen bleibt aufrecht und steht über dem Regiment (Florens, 2.12.: die Figuren sollen frei bleiben);
         --camk (37-gfx-cam): beim Zoomen bleibt das Feldzeichen bildschirmgroß */
      bi.style.transform = FZ.tf(o, deg);
      const tc = el.querySelector('.tc'),
        tn = '' + (o.n || '');
      if (tc.textContent !== tn) tc.textContent = tn;
      /* Lebensbalken und Zustände direkt am Feldzeichen (nur in der Schlacht) */
      const hb = el.querySelector('.bhp'),
        hs = el.querySelector('.bhp span'),
        sx = el.querySelector('.bsx'),
        tkE = el.querySelector('.btk');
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
    } else {
      el.style.width = ((o.r * (U[o.t].king ? 2.3 : 3.4)) / GW) * 100 + '%';
      el.style.height = '';
      el.style.transform = at;
      /* Einzelmodelle: gemaltes Wesen auf der Grafik-Bühne (48-gfx-monsters), sonst die Figur der Einheit (48-gfx-solo);
         die Marke wird zum Abzeichen */
      const gm = gmonModel(o, null, ms, gseen) || (typeof gsoloModel === 'function' && gsoloModel(o, ms, mseen));
      el.classList.toggle('gmon', !!gm);
      const hb = el.querySelector('.hp span');
      if (hb) hb.style.width = Math.max(0, Math.min(100, (o.hp / o.max) * 100)) + '%';
    }
  }
  swarmSweep(mseen);
  geSweep(mseen);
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
  /* ohne Web-Animationen: wie früher über die Klasse (style.css) */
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
  if (!o || o.sg || !o.w) return [fb[0] + (Math.random() - 0.5) * 2, fb[1] + (Math.random() - 0.5) * 2];
  const u = (Math.random() - 0.5) * o.w,
    v = (Math.random() - 0.5) * o.d,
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
      arc = { arrow: 0.22, rock: 0.35, bullet: 0.015, ball: 0.05, magic: 0.12 }[kind],
      sh = document.createElementNS(ns, 'ellipse'),
      pr = document.createElementNS(ns, kind === 'arrow' ? 'line' : 'circle');
    sh.setAttribute('class', 'pshadow');
    sh.setAttribute('rx', kind === 'rock' ? 0.9 : 0.5);
    sh.setAttribute('ry', kind === 'rock' ? 0.45 : 0.25);
    if (kind === 'arrow') {
      pr.setAttribute('stroke', col);
      pr.setAttribute('stroke-width', 0.35);
      pr.setAttribute('stroke-linecap', 'round');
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
      a,
      b,
      h: L * arc,
      t0: Math.random() * (kind === 'bullet' ? 60 : 160),
      dur: { arrow: 380, rock: 620, bullet: 140, ball: 260, magic: 420 }[kind] + L * (kind === 'bullet' ? 1 : kind === 'magic' ? 2 : 3),
      r: { rock: 0.8, ball: 0.45, bullet: 0.22, magic: 0.7 }[kind] || 0,
      mc,
      sh,
      pr
    });
    if (kind === 'bullet' || kind === 'ball') fxRing(a[0], a[1], kind === 'ball' ? 2.5 : 1.2, '#fff0b0');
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
          l = 1.1 * k;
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
      volley(ev, f, ev.side ? '#ffd2c4' : '#fff3c4');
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
      fxRing(ev.a[0], ev.a[1], 9, ev.side ? '#ff9a8a' : '#f2c64c');
      num(ev.a[0], ev.a[1] - 3, 'Flanke steht!', 'cmd');
    }
    if (ev.k === 'cmd') {
      fxRing(ev.a[0], ev.a[1], 10, ev.side ? '#ff9a8a' : '#f2c64c');
      num(ev.a[0], ev.a[1] - 3, `Befehle an ${ev.n}`, 'cmd');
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
            shot(ev.a, [x, y], ev.side ? '#ff9f8a' : '#fff3c4');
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
const BIO = {
  gras: { g: [[128, 146, 86], [164, 160, 104]], h: [150, 142, 98], f: [[46, 82, 44], [70, 104, 52]], tr: ['rgba(20,44,22,.55)', ['rgba(84,124,64,.95)'], 'rgba(140,176,98,.5)'], tu: ['rgba(52,80,34,.55)', 'rgba(176,180,98,.5)'], fl: ['#f4f0e0', '#f0d24a', '#b48ad2', '#e86a5a'], w: [[134, 182, 198], [38, 82, 128]] },
  winter: { g: [[206, 216, 222], [232, 236, 240]], h: [246, 248, 250], f: [[150, 166, 170], [178, 192, 196]], tr: ['rgba(40,60,70,.45)', ['rgba(40,74,60,.95)', 'rgba(52,88,72,.95)'], 'rgba(246,250,252,.9)'], tu: ['rgba(110,124,120,.45)', 'rgba(150,160,160,.45)'], fl: [], w: [[150, 182, 198], [40, 70, 104]] },
  wueste: { g: [[206, 172, 114], [228, 204, 150]], h: [190, 132, 84], f: [[112, 124, 64], [136, 146, 78]], tr: ['rgba(60,46,20,.45)', ['rgba(92,128,56,.95)', 'rgba(112,142,62,.95)'], 'rgba(190,206,120,.5)'], tu: ['rgba(140,118,60,.5)', 'rgba(168,150,80,.45)'], fl: ['#d86a3a'], w: [[112, 176, 172], [28, 92, 112]] },
  herbst: { g: [[146, 140, 80], [180, 162, 98]], h: [178, 150, 96], f: [[104, 70, 36], [130, 92, 46]], tr: ['rgba(50,30,14,.5)', ['rgba(196,98,40,.95)', 'rgba(214,150,48,.95)', 'rgba(160,60,36,.95)', 'rgba(130,124,52,.95)'], 'rgba(244,206,120,.45)'], tu: ['rgba(130,96,44,.55)', 'rgba(192,162,90,.5)'], fl: ['#e0a030', '#c05030'], w: [[112, 152, 162], [34, 70, 96]] },
  asche: { g: [[84, 80, 74], [104, 98, 90]], h: [124, 114, 102], f: [[50, 46, 40], [66, 60, 52]], tr: ['rgba(10,8,6,.5)', ['rgba(58,52,44,.95)', 'rgba(72,64,52,.95)'], 'rgba(140,120,100,.35)'], tu: ['rgba(60,56,50,.5)', 'rgba(120,110,96,.4)'], fl: ['#e86a2a'], w: [[92, 112, 120], [28, 38, 48]] },
  steppe: { g: [[178, 164, 100], [198, 182, 116]], h: [168, 146, 96], f: [[82, 94, 48], [102, 110, 58]], tr: ['rgba(40,40,14,.5)', ['rgba(110,120,56,.95)'], 'rgba(200,196,120,.4)'], tu: ['rgba(132,112,54,.6)', 'rgba(214,196,120,.55)'], fl: ['#e0c040', '#c07040'], w: [[130, 168, 164], [40, 80, 104]] },
  bluete: { g: [[110, 156, 78], [146, 178, 96]], h: [150, 158, 100], f: [[42, 86, 44], [64, 106, 52]], tr: ['rgba(18,44,20,.55)', ['rgba(80,140,64,.95)'], 'rgba(150,196,110,.5)'], tu: ['rgba(50,100,40,.55)', 'rgba(164,200,104,.5)'], fl: ['#f4f0e0', '#f0d24a', '#e88ab0', '#b48ad2', '#ffffff', '#e86a5a'], fr: [0.06, 0.03], w: [[134, 186, 198], [36, 84, 132]] },
  heide: { g: [[108, 108, 80], [128, 122, 92]], h: [148, 138, 104], f: [[38, 58, 42], [56, 74, 54]], tr: ['rgba(14,26,16,.55)', ['rgba(54,84,58,.95)', 'rgba(64,92,62,.95)'], 'rgba(120,150,100,.45)'], tu: ['rgba(132,78,128,.6)', 'rgba(96,110,70,.5)'], fl: ['#b070c0', '#d090d8'], w: [[98, 124, 124], [30, 52, 64]] }
};
/* Teil-Neuzeichnen (PAINT): Ändert sich mitten in der Schlacht ein Stück Gelände (Krater, Eis, Brand, Erdwall), wird nur
   der betroffene Ausschnitt neu gerechnet statt der ganzen Karte – das volle Bild kostet auf dem Handy fast eine
   Sekunde und ließ die Schlacht jedes Mal stocken. PAINT.pad = Rand in Schritten um die geänderten Felder (Bäume,
   Schatten, weiche Übergänge); über PAINT.max Flächenanteil lohnt es nicht, dann wird ganz gemalt. */
const PAINT = { pad: 5, max: 0.6, bk: '', im: null, old: null, box: null, F: ['ter', 'dep', 'hgt', 'ice', 'dead'] /* dead: Totholz, 19-volk-gr.js */ };
/* geänderte Felder zwischen altem und neuem Gelände: Rechteck [x0, y0, x1, y1] in Schritten, [] = nichts, null = alles */
function paintDirty(R) {
  const O = PAINT.old;
  if (!O || !PAINT.im) return null;
  let x0 = GW,
    y0 = GH,
    x1 = -1,
    y1 = -1;
  for (const k of PAINT.F) {
    const A = O[k],
      B = R[k];
    if (!A && !B) continue;
    if (!A || !B || A.length !== B.length || A.length !== GW * GH) return null;
    for (let i = 0; i < A.length; i++)
      if (A[i] !== B[i]) {
        const x = i % GW,
          y = (i / GW) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  }
  if (x1 < 0) return [];
  const P = PAINT.pad;
  x0 = Math.max(0, x0 - P);
  y0 = Math.max(0, y0 - P);
  x1 = Math.min(GW, x1 + 1 + P);
  y1 = Math.min(GH, y1 + 1 + P);
  return (x1 - x0) * (y1 - y0) > GW * GH * PAINT.max ? null : [x0, y0, x1, y1];
}
/* beim Teil-Neuzeichnen: liegt der Rasterpunkt weit außerhalb des Ausschnitts? (spart das Zeichnen ins Leere) */
const paintOut = (x, y) => {
  const b = PAINT.box;
  return !!b && (x < b[0] - 4 || x > b[2] + 4 || y < b[1] - 4 || y > b[3] + 4);
};
/* ganze Zeile außerhalb (j: Versatz der Punkte in der Zeile) – überspringt die innere Schleife, statt jeden Punkt einzeln
   zu prüfen; die Rasterpunkte selbst bleiben dieselben (Leistung, 3.12.) */
const paintRowOut = (y, j = 0) => {
  const b = PAINT.box;
  return !!b && (y < b[1] - 4 - j || y > b[3] + 4 + j);
};
/* Gleiche Karte, nur neue Ansicht (Reiterwechsel, Größenänderung, auf dem Handy auch das Ein- und Ausblenden der
   Adressleiste): nicht neu malen, sondern das fertige Bild aus der Kopie zurücklegen. Früher hieß das jedes Mal volles
   Neumalen samt Neuaufbau der lebendigen Karte und Textur-Upload (gedrosselt rund 1 s, Tipps gingen verloren). */
function paintSoft() {
  paintKey = paintKey && paintKey[0] === 'm' ? '~' + paintKey : '';
}
function paintRestore(cv, key) {
  const C = PAINT.copy;
  if (!C || C.k !== key || C.width !== cv.width || C.height !== cv.height) return false;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(C, 0, 0);
  return true;
}
function paintKeep(cv, key) {
  try {
    const C = (PAINT.copy = PAINT.copy || document.createElement('canvas'));
    C.width = cv.width;
    C.height = cv.height;
    C.getContext('2d').drawImage(cv, 0, 0);
    C.k = key;
  } catch (e) {
    PAINT.copy = null;
  }
}
function paint(R, key) {
  const cv = $('terr');
  if (!cv || !cv.getContext || paintKey === key) return;
  if (paintKey === '~' + key && paintRestore(cv, key)) {
    paintKey = key;
    return;
  }
  const key0 = paintKey;
  paintKey = key;
  /* Grundfarben mit 4 Bildpunkten je Schritt (P0), alles Gezeichnete mit PX = P0 × SC (41-terrain-hd.js:
     auf dem Handy sonst weich vergrößert) */
  const SC = typeof terrScale === 'function' ? terrScale() : 1,
    P0 = typeof TERRHD !== 'undefined' ? TERRHD.base : 4,
    PX = P0 * SC,
    w = Math.round(GW * P0),
    h = Math.round(GH * P0),
    cw = w * SC,
    ch = h * SC;
  /* dieselbe Schlacht, nur das Gelände hat sich geändert → Ausschnitt */
  const bk = key[0] === 'b' ? key.split('|')[0] + '|' + GW : '';
  /* Schlachtbeginn auf der Karte, die vom Aufstellen her schon fertig gemalt dasteht: das Bild weiterverwenden.
     paintDirty vergleicht das Gelände Feld für Feld – nur wenn es gleich ist (oder sich ein kleiner Ausschnitt
     unterscheidet), entfällt das volle Neumalen, das auf dem Handy rund eine halbe Sekunde kostet. */
  if (bk && bk !== PAINT.bk && key0 && key0[0] === 'm' && PAINT.mk === key0 && PAINT.bio === R.bio && cv.width === cw && cv.height === ch && PAINT.im && PAINT.old) PAINT.bk = bk;
  const part = bk && bk === PAINT.bk && cv.width === cw && cv.height === ch && PAINT.im && PAINT.im.width === w ? paintDirty(R) : null;
  PAINT.bk = bk;
  PAINT.old = Object.fromEntries(PAINT.F.filter(k => R[k]).map(k => [k, R[k].slice()]));
  PAINT.bio = R.bio;
  PAINT.mk = key[0] === 'm' ? key : '';
  if (part && !part.length) return;
  /* Ausschnitt in Bildpunkten des Grundbilds */
  const [X0, Y0, X1, Y1] = part ? part.map(v => v * P0) : [0, 0, w, h];
  if (!part) {
    cv.width = cw;
    cv.height = ch;
  }
  const BI = BIO[R.bio] || BIO.gras,
    g = cv.getContext('2d'),
    im = part ? PAINT.im : g.createImageData(w, h),
    D = im.data,
    /* Stärke der feinen Körnung je Bildpunkt (Land voll, Wasser schwach) */
    GM = SC > 1 ? (part && PAINT.gm && PAINT.gm.length === w * h ? PAINT.gm : new Uint8Array(w * h)) : null,
    smp = (A, x, y) => {
      x = Math.max(0, Math.min(GW - 1.001, x - 0.5));
      y = Math.max(0, Math.min(GH - 1.001, y - 0.5));
      const xi = Math.floor(x),
        yi = Math.floor(y),
        fx = x - xi,
        fy = y - yi,
        i = yi * GW + xi,
        j = Math.min(GW * GH - 1, i + GW);
      return (A[i] * (1 - fx) + A[i + 1] * fx) * (1 - fy) + (A[j] * (1 - fx) + A[j + 1] * fx) * fy;
    },
    mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    /* Bildhöhe der Hügel: echte Höhe mit Ausbuchtungen und Graten, damit sie nicht als Kreise erscheinen */
    hv = (X, Y, h0) => h0 + (fbm(X * 0.55 + 5, Y * 0.55 + 2) - 0.5) * 0.14 * Math.min(1, h0 * 2.2);
  /* Geländeart je Feld (1–9), 0 = Ebene oder unter Wasser */
  const TK = new Uint8Array(GW * GH);
  for (let j = 0; j < GW * GH; j++) TK[j] = R.ter[j] >= 1 && R.ter[j] <= 9 && R.dep[j] < 0.15 ? R.ter[j] : 0;
  for (let py = Y0; py < Y1; py++)
    for (let px = X0; px < X1; px++) {
      const x = (px + 0.5) / P0,
        y = (py + 0.5) / P0,
        n = fbm(x * 0.5, y * 0.5),
        jx = x + (n - 0.5) * 1.4,
        jy = y + (fbm(x * 0.5 + 9, y * 0.5 + 4) - 0.5) * 1.4,
        i = ci(jx, jy),
        hh = smp(R.hgt, x, y),
        d = R.ice[i] ? 0 : smp(R.dep, x, y),
        /* Hangneigung für das Licht: glatt aus der Höhe, auf echten Hügeln mit etwas Unruhe der Ausbuchtungen */
        sl = smp(R.hgt, x - 1.2, y - 1.2) - smp(R.hgt, x + 1.2, y + 1.2) + (hh > 0.25 ? (hv(x - 1, y - 1, smp(R.hgt, x - 1, y - 1)) - hv(x + 1, y + 1, smp(R.hgt, x + 1, y + 1))) * 0.35 * Math.min(1, (hh - 0.25) * 4) : 0);
      let t = 0,
        tw = 0.5;
      /* Geländeart: die Art, deren Anteil an den vier umliegenden Feldern über der Hälfte liegt. Früher wurden dafür
         neun Masken einzeln abgetastet; gerechnet wird dasselbe, nur für die höchstens vier Arten, die dort vorkommen. */
      {
        const sx = Math.max(0, Math.min(GW - 1.001, jx - 0.5)),
          sy = Math.max(0, Math.min(GH - 1.001, jy - 0.5)),
          xi = Math.floor(sx),
          yi = Math.floor(sy),
          fx = sx - xi,
          fy = sy - yi,
          i0 = yi * GW + xi,
          j0 = Math.min(GW * GH - 1, i0 + GW),
          ka = TK[i0],
          kb = TK[i0 + 1],
          kc = TK[j0],
          kd = TK[j0 + 1];
        if (ka | kb | kc | kd) {
          const tryK = k => {
            const v = ((ka === k ? 1 : 0) * (1 - fx) + (kb === k ? 1 : 0) * fx) * (1 - fy) + ((kc === k ? 1 : 0) * (1 - fx) + (kd === k ? 1 : 0) * fx) * fy;
            if (v > tw || (v === tw && t && k < t)) {
              tw = v;
              t = k;
            }
          };
          if (ka) tryK(ka);
          if (kb && kb !== ka) tryK(kb);
          if (kc && kc !== ka && kc !== kb) tryK(kc);
          if (kd && kd !== ka && kd !== kb && kd !== kc) tryK(kd);
        }
      }
      let c = mixc(BI.g[0], BI.g[1], n);
      /* Wüste: Dünenrippen */
      if (R.bio === 'wueste') c = mixc(c, [176, 140, 90], Math.max(0, Math.sin(x * 0.8 + y * 0.35 + fbm(x * 0.2, y * 0.2) * 9) - 0.6) * 0.5);
      /* Hügel: erdige Kuppe, unregelmäßige Höhenlinien (nur Bild – die Spielgrenze bleibt bei halber Höhe) */
      const hn = hh > 0.02 ? hv(x, y, hh) : hh;
      /* Hang behält den Bewuchs, nur die Kuppe wird fleckig kahl und erdig (fbm) */
      const up = Math.max(0, Math.min(1, (hn - 0.36) / 0.16));
      if (up > 0) c = mixc(c, BI.h, up * up * (3 - 2 * up) * (0.3 + fbm(x * 0.9 + 4, y * 0.9) * 0.4));
      /* Höhenlinien: kräftig an der Spielgrenze (halbe Höhe), zart darüber */
      if (Math.abs(hn - 0.5) < 0.014) c = mixc(c, [80, 62, 36], 0.42);
      else if (hn > 0.6 && Math.abs(((hn - 0.5) % 0.2) - 0.1) > 0.092) c = mixc(c, [80, 62, 36], 0.14);
      if (t === 1) c = mixc(BI.f[0], BI.f[1], fbm(x * 1.3, y * 1.3));
      else if (t === 2) {
        c = mixc(
          mixc([98, 104, 62], [120, 118, 74], n),
          [66, 92, 92],
          Math.max(0, Math.min(0.8, (fbm(x * 0.35 + 3, y * 0.35) - 0.45) * 3))
        );
      } else if (t === 3) c = fbm(x * 1.5, y * 1.5) > 0.55 ? [90, 36, 24] : [232, 98, 42];
      else if (t === 4) c = mixc([104, 98, 92], [128, 120, 112], n);
      else if (t === 5) c = mixc([136, 128, 110], [164, 154, 132], fbm(x * 2.2, y * 2.2));
      else if (t === 6) c = mixc([138, 140, 118], [118, 118, 100], fbm(x * 1.6, y * 1.6));
      else if (t === 7) c = mixc([152, 130, 94], [170, 150, 108], n);
      else if (t === 8)
        c = mixc(Math.sin(x * 2.1 + y * 0.5) > 0 ? [206, 182, 96] : [182, 158, 76], [170, 160, 90], n * 0.35);
      else if (t === 9) c = mixc([42, 76, 38], [62, 98, 48], fbm(x * 2, y * 2));
      if (R.ice[i] && R.dep[i] > 0.15) c = mixc([214, 238, 248], [184, 220, 238], n);
      else if (d > 0.12)
        c = mixc(mixc(BI.w[0], [BI.w[0][0] + 20, BI.w[0][1] + 12, BI.w[0][2] + 6], n), BI.w[1], Math.min(1, (d - 0.12) / 1.2));
      /* Licht von oben links: Nordwesthänge hell, Südosthänge im Schatten */
      const s = 1 - Math.max(-0.14, Math.min(0.24, sl * 2.4)),
        o = (py * w + px) * 4;
      D[o] = Math.min(255, c[0] * s);
      D[o + 1] = Math.min(255, c[1] * s);
      D[o + 2] = Math.min(255, c[2] * s);
      D[o + 3] = 255;
      if (GM) GM[py * w + px] = R.ice[i] && R.dep[i] > 0.15 ? 90 : d > 0.12 ? Math.max(0, 70 - (d - 0.12) * 140) : t === 3 ? 60 : 255;
    }
  PAINT.im = im;
  PAINT.gm = GM;
  PAINT.box = part;
  /* Ausschnitt: nur dort die Bildpunkte ersetzen und Bewuchs, Bäume, Lager, Wahrzeichen beschnitten neu zeichnen
     (alles hängt nur vom Ort ab, deshalb passt der Rand nahtlos) */
  const QB = part && [X0 * SC, Y0 * SC, (X1 - X0) * SC, (Y1 - Y0) * SC];
  if (SC > 1) terrUp(g, im, GM, SC, QB);
  else if (part) g.putImageData(im, 0, 0, X0, Y0, X1 - X0, Y1 - Y0);
  else g.putImageData(im, 0, 0);
  if (part) {
    g.save();
    g.beginPath();
    g.rect(QB[0], QB[1], QB[2], QB[3]);
    g.clip();
  }
  paintDeco(g, R, PX);
  paintDetail(g, R, PX);
  /* Hügel und Wälder im Einzelnen (41-terrain-art.js) */
  paintHillArt(g, R, PX);
  /* kleine Fundstücke zum Entdecken (41-terrain-finds.js) */
  paintFinds(g, R, PX);
  paintTrees(g, R, PX);
  /* Lagerplätze beider Seiten als Teil der Landschaft (41-camp.js) */
  if (typeof paintCamps === 'function') paintCamps(g, R, PX);
  paintMarks(g, R, PX);
  if (part) g.restore();
  PAINT.box = null;
  /* neu gemalter Ausschnitt in Bildpunkten (x, y, Breite, Höhe) – die Grafik-Engine lädt nur ihn um (39-gfx) */
  PAINT.done = part ? QB : null;
  /* Kopie für paintSoft (nur Aufbau-Ansichten; in der Schlacht ändert sich das Gelände laufend) */
  if (key[0] === 'm' && !part) paintKeep(cv, key);
  /* drittes Argument: nur ein Ausschnitt wurde neu gemalt (Spuren, Gefallene, Brandflecken bleiben liegen) */
  hookEmit('paint', cv, R, !!part);
}
/* Wahrzeichen zeichnen (Draufsicht, Licht von oben links, Schatten nach unten rechts) */
function paintMarks(g, R, PX) {
  const BI = BIO[R.bio] || BIO.gras,
    P = v => v * PX,
    shadow = (fn, dx = 0.5, dy = 0.7) => {
      g.save();
      g.translate(P(dx), P(dy));
      g.fillStyle = 'rgba(20,14,8,.38)';
      fn(true);
      g.restore();
    },
    poly = (pts, fill, stroke, lw = 0.12) => {
      g.beginPath();
      pts.forEach(([x, y], k) => (k ? g.lineTo(P(x), P(y)) : g.moveTo(P(x), P(y))));
      g.closePath();
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = P(lw);
        g.stroke();
      }
    },
    circ = (x, y, r, fill, stroke, lw = 0.12) => {
      g.beginPath();
      g.arc(P(x), P(y), P(r), 0, 7);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = P(lw);
        g.stroke();
      }
    },
    rect = (x, y, w, h, fill, stroke, lw) =>
      poly(
        [
          [x - w / 2, y - h / 2],
          [x + w / 2, y - h / 2],
          [x + w / 2, y + h / 2],
          [x - w / 2, y + h / 2]
        ],
        fill,
        stroke,
        lw
      ),
    INK = 'rgba(30,22,14,.85)';
  const DRAW = {
    tempel(z) {
      const w = z * 1.6,
        h = z;
      shadow(() => rect(0, 0, w, h, 'rgba(20,14,8,.38)'), 0.7, 0.9);
      rect(0, 0, w, h, '#cbbf9f', INK);
      rect(0, 0, w - 1.2, h - 1.2, '#d9cfb2', 'rgba(90,70,40,.5)', 0.08);
      const cw = w * 0.56,
        ch = h * 0.5;
      rect(0, -ch / 4, cw, ch / 2, '#b85c40', INK, 0.1);
      rect(0, ch / 4, cw, ch / 2, '#8e4430', INK, 0.1);
      g.strokeStyle = INK;
      g.lineWidth = P(0.1);
      g.beginPath();
      g.moveTo(P(-cw / 2), 0);
      g.lineTo(P(cw / 2), 0);
      g.stroke();
      const nx = 9,
        ny = 5;
      for (let k = 0; k < nx; k++) {
        const x = -w / 2 + 0.9 + (k * (w - 1.8)) / (nx - 1);
        circ(x, -h / 2 + 0.9, 0.36, '#efe8d6', INK, 0.08);
        circ(x, h / 2 - 0.9, 0.36, k === 3 || k === 6 ? null : '#efe8d6', k === 3 || k === 6 ? null : INK, 0.08);
      }
      for (let k = 1; k < ny - 1; k++) {
        const y = -h / 2 + 0.9 + (k * (h - 1.8)) / (ny - 1);
        circ(-w / 2 + 0.9, y, 0.36, '#efe8d6', INK, 0.08);
        circ(w / 2 - 0.9, y, 0.36, '#efe8d6', INK, 0.08);
      }
      /* umgestürzte Säulen */
      g.save();
      g.rotate(0.5);
      rect(z * 0.2, h * 0.62, 2.2, 0.7, '#e2dac6', INK, 0.08);
      g.restore();
    },
    obelisk(z) {
      const b = z * 0.55,
        t = z * 0.3;
      shadow(() => poly([[-b, -b], [b, -b], [z * 2.6, z * 3.2], [z * 2.3, z * 3.4], [-b, b]], 'rgba(20,14,8,.42)'), 0, 0);
      rect(0, 0, b * 2.4, b * 2.4, '#8c8476', INK, 0.1);
      rect(0, 0, b * 2, b * 2, '#a49c8c', INK, 0.08);
      poly([[-b, -b], [b, -b], [t, -t], [-t, -t]], '#e0d8c4', INK, 0.06);
      poly([[-b, -b], [-b, b], [-t, t], [-t, -t]], '#cfc6b0', INK, 0.06);
      poly([[b, -b], [b, b], [t, t], [t, -t]], '#8e8572', INK, 0.06);
      poly([[-b, b], [b, b], [t, t], [-t, t]], '#776f60', INK, 0.06);
      rect(0, 0, t * 2, t * 2, '#e8c460', INK, 0.08);
    },
    steinkreis(z) {
      circ(0, 0, z * 0.95, null, 'rgba(70,52,30,.35)', z * 0.3);
      const n = 12;
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * Math.PI) / n,
          x = Math.cos(a) * z * 0.95,
          y = Math.sin(a) * z * 0.95;
        g.save();
        g.translate(P(x), P(y));
        g.rotate(a + Math.PI / 2);
        shadow(() => rect(0, 0, 1.3, 0.7, 'rgba(20,14,8,.4)'), 0.35, 0.45);
        rect(0, 0, 1.3, 0.7, k % 3 ? '#a49c8c' : '#8c8476', INK, 0.08);
        rect(-0.15, -0.1, 0.8, 0.3, '#c4bcac');
        g.restore();
      }
      /* Deckstein zwischen zwei Säulen und Altar in der Mitte */
      shadow(() => rect(0, 0, 2, 1.2, 'rgba(20,14,8,.4)'), 0.4, 0.5);
      rect(0, 0, 2, 1.2, '#9a9284', INK, 0.1);
      circ(0, 0, 0.3, '#5a3e2a');
    },
    turm(z) {
      const r = z * 0.6;
      shadow(() => circ(0, 0, r, 'rgba(20,14,8,.4)'), 0.6, 0.8);
      circ(0, 0, r, '#9a948a', INK, 0.12);
      circ(0, 0, r * 0.62, '#4e4842', INK, 0.08);
      /* eingestürzter Abschnitt: Mauer unterbrochen, Trümmer davor */
      g.save();
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, P(r + 0.2), 0.35, 1.15);
      g.closePath();
      g.fillStyle = '#4e4842';
      g.fill();
      g.restore();
      for (let k = 0; k < 7; k++) {
        const a = 0.4 + k * 0.12,
          d = r + 0.4 + (k % 3) * 0.35;
        circ(Math.cos(a) * d, Math.sin(a) * d, 0.3 + (k % 2) * 0.12, k % 2 ? '#a49c8c' : '#8c8476', INK, 0.06);
      }
      for (let k = 0; k < 10; k++) {
        const a = (k * 2 * Math.PI) / 10 + 1.4;
        if (a % (2 * Math.PI) > 0.3 && a % (2 * Math.PI) < 1.2) continue;
        rect(Math.cos(a) * r, Math.sin(a) * r, 0.5, 0.5, '#bdb6a8', INK, 0.06);
      }
    },
    riesenbaum(z) {
      /* Wurzeln über den Boden, dann Krone in Stufen: dunkler Rand, Laubbüschel, Lichtflecken */
      g.lineCap = 'round';
      for (let k = 0; k < 11; k++) {
        const a = k * 0.571 + 0.2,
          d = z * (1.18 + (k % 3) * 0.1);
        g.strokeStyle = '#4a3420';
        g.lineWidth = P(0.55 - (k % 3) * 0.1);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(P(Math.cos(a + 0.2) * d * 0.7), P(Math.sin(a + 0.2) * d * 0.7), P(Math.cos(a) * d), P(Math.sin(a) * d));
        g.stroke();
      }
      shadow(() => circ(0, 0, z * 1.02, 'rgba(10,20,10,.5)'), 1.4, 1.9);
      const cols = BI.tr[1].map(c => c.replace('.95', '1')),
        dark = 'rgba(14,30,14,.55)';
      for (let k = 0; k < 12; k++) {
        const a = (k * 2 * Math.PI) / 12,
          d = z * 0.7;
        circ(Math.cos(a) * d, Math.sin(a) * d, z * 0.36, cols[k % cols.length], dark, 0.12);
      }
      circ(0, 0, z * 0.78, cols[0]);
      for (let k = 0; k < 36; k++) {
        const a = k * 2.39996,
          d = z * 0.82 * Math.sqrt((k + 0.5) / 36),
          x = Math.cos(a) * d,
          y = Math.sin(a) * d;
        circ(x + 0.25, y + 0.3, z * 0.13, dark);
        circ(x, y, z * 0.13, cols[(k * 7) % cols.length]);
        circ(x - z * 0.04, y - z * 0.04, z * 0.055, BI.tr[2]);
      }
      circ(-z * 0.3, -z * 0.32, z * 0.3, 'rgba(255,255,210,.1)');
    },
    koloss(z) {
      const L = z * 2.1,
        W = z * 0.5;
      shadow(() => rect(0, 0, L, W, 'rgba(20,14,8,.38)'), 0.6, 0.8);
      /* Rumpf, Beine, Arm, Kopf mit Helm – in Stücke zerbrochen */
      rect(-L * 0.08, 0, L * 0.46, W, '#b8b0a0', INK, 0.1);
      rect(-L * 0.38, -W * 0.22, L * 0.24, W * 0.36, '#aaa292', INK, 0.08);
      rect(-L * 0.38, W * 0.22, L * 0.22, W * 0.36, '#aaa292', INK, 0.08);
      rect(L * 0.06, -W * 0.78, L * 0.3, W * 0.28, '#aaa292', INK, 0.08);
      circ(L * 0.27, 0.2, W * 0.5, '#c4bcac', INK, 0.1);
      poly([[L * 0.27 - W * 0.35, -W * 0.3], [L * 0.27 + W * 0.45, -W * 0.05], [L * 0.27 - W * 0.35, 0.2]], '#9a9284', INK, 0.06);
      circ(L * 0.44, W * 0.5, 0.5, '#a49c8c', INK, 0.06);
      circ(L * 0.4, -W * 0.6, 0.35, '#a49c8c', INK, 0.06);
      g.strokeStyle = 'rgba(40,30,20,.6)';
      g.lineWidth = P(0.08);
      g.beginPath();
      g.moveTo(P(-L * 0.05), P(-W / 2));
      g.lineTo(P(-L * 0.02), P(W / 2));
      g.moveTo(P(L * 0.08), P(-W / 2));
      g.lineTo(P(L * 0.05), P(0));
      g.stroke();
    },
    muehle(z) {
      /* Windmühle: runder Steinturm mit Galerie und Kappe; die Flügel dreht 39-gfx-life im Wind */
      shadow(() => circ(0, 0, z * 0.46, 'rgba(20,14,8,.4)'), 0.7, 0.9);
      circ(0, 0, z * 0.52, 'rgba(110,84,50,.5)');
      circ(0, 0, z * 0.46, '#d6ccb4', INK, 0.1);
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5;
        rect(Math.cos(a) * z * 0.4, Math.sin(a) * z * 0.4, z * 0.06, z * 0.06, '#b8ab90');
      }
      circ(0, 0, z * 0.32, '#a8504a', INK, 0.08);
      poly([[-z * 0.32, 0], [0, -z * 0.12], [z * 0.32, 0], [0, z * 0.12]], '#8e3a34');
      g.strokeStyle = 'rgba(30,22,14,.7)';
      g.lineWidth = P(0.06);
      g.beginPath();
      g.moveTo(P(-z * 0.32), 0);
      g.lineTo(P(z * 0.32), 0);
      g.stroke();
      rect(z * 0.38, z * 0.1, z * 0.16, z * 0.12, '#5a3e22', INK, 0.05);
    },
    friedhof(z) {
      /* Friedhofsmauer, Grabsteinreihen, kleine Kapelle */
      const w = z * 1.8,
        h = z * 1.3;
      rect(0, 0, w, h, 'rgba(70,84,52,.55)', '#7a7468', 0.5);
      rect(w * 0.32, -h * 0.18, z * 0.45, z * 0.6, '#9a948a', INK, 0.08);
      rect(w * 0.32, -h * 0.18, z * 0.45, z * 0.3, '#5a4a40', null);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 6; c++) {
          if (c > 3 && r < 2) continue;
          const x = -w / 2 + 1.1 + c * (w * 0.6 / 5),
            y = -h / 2 + 1.1 + r * ((h - 2.2) / 3);
          shadow(() => rect(x, y, 0.55, 0.32, 'rgba(20,14,8,.4)'), 0.15, 0.25);
          rect(x, y, 0.55, 0.32, (r + c) % 3 ? '#b3ac9e' : '#9a948a', INK, 0.05);
        }
      g.strokeStyle = 'rgba(40,30,20,.75)';
      g.lineWidth = P(0.09);
      g.beginPath();
      g.moveTo(P(w * 0.32), P(-h * 0.18 - z * 0.42));
      g.lineTo(P(w * 0.32), P(-h * 0.18 - z * 0.12));
      g.moveTo(P(w * 0.32 - 0.25), P(-h * 0.18 - z * 0.32));
      g.lineTo(P(w * 0.32 + 0.25), P(-h * 0.18 - z * 0.32));
      g.stroke();
      circ(-w * 0.1, h * 0.36, z * 0.2, 'rgba(30,40,24,.9)');
    },
    kristall(z) {
      /* Kristallfelsen: Bündel schräger Prismen, helle Facette oben links */
      shadow(() => circ(0, 0, z * 0.7, 'rgba(20,14,40,.35)'), 0.6, 0.8);
      const C = [['#b8a4ec', '#e6dcff', '#7a64b4'], ['#8ec8ec', '#dcf2ff', '#4a8ab4']];
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4,
          d = z * (0.12 + (k % 4) * 0.14),
          x = Math.cos(a) * d,
          y = Math.sin(a) * d,
          L = z * (0.42 - (k % 3) * 0.08),
          c = C[k % 2];
        g.save();
        g.translate(P(x), P(y));
        g.rotate(a + 0.6);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5], [-L * 0.32, L * 0.35], [-L * 0.32, -L * 0.6]], c[0], INK, 0.07);
        poly([[0, -L], [-L * 0.32, -L * 0.6], [-L * 0.32, L * 0.35], [0, L * 0.5]], c[1]);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5]], c[2]);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5], [-L * 0.32, L * 0.35], [-L * 0.32, -L * 0.6]], null, INK, 0.07);
        g.restore();
      }
      circ(-z * 0.15, -z * 0.2, z * 0.25, 'rgba(220,240,255,.18)');
    },
    drachenschaedel(z) {
      /* Drachenschädel (Draufsicht): langer Kiefer, Augenhöhlen, Hörner nach hinten, verstreute Rippen */
      const B1 = '#e6dcc4',
        B2 = '#c8bca0';
      shadow(() => poly([[-z, -z * 0.3], [z * 0.6, -z * 0.55], [z * 1.05, 0], [z * 0.6, z * 0.55], [-z, z * 0.3]], 'rgba(20,14,8,.4)'), 0.7, 0.9);
      poly([[z * 0.35, -z * 0.45], [z * 1.15, -z * 0.95], [z * 0.95, -z * 0.35]], B2, INK, 0.08);
      poly([[z * 0.35, z * 0.45], [z * 1.15, z * 0.95], [z * 0.95, z * 0.35]], B2, INK, 0.08);
      poly([[-z, -z * 0.22], [-z * 0.2, -z * 0.36], [z * 0.6, -z * 0.55], [z * 0.95, 0], [z * 0.6, z * 0.55], [-z * 0.2, z * 0.36], [-z, z * 0.22]], B1, INK, 0.1);
      poly([[-z * 0.95, -z * 0.12], [-z * 0.3, -z * 0.18], [-z * 0.3, z * 0.18], [-z * 0.95, z * 0.12]], B2);
      for (const sg of [-1, 1]) {
        circ(z * 0.28, sg * z * 0.26, z * 0.14, '#2a2018', INK, 0.06);
        circ(-z * 0.78, sg * z * 0.08, z * 0.05, '#2a2018');
        for (let k = 0; k < 6; k++) circ(-z * 0.9 + k * z * 0.14, sg * z * 0.25, z * 0.045, '#f4eedc', INK, 0.04);
      }
      g.strokeStyle = B2;
      g.lineWidth = P(0.32);
      g.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.arc(P(z * 1.5 + k * z * 0.28), 0, P(z * 0.5), -1.1, 1.1);
        g.stroke();
      }
    },
    schrein(z) {
      /* Schrein: steinerner Sockel, geschwungenes Dach mit First, zwei Laternen */
      shadow(() => rect(0, 0, z * 0.9, z * 0.9, 'rgba(20,14,8,.4)'), 0.5, 0.7);
      rect(0, 0, z * 1.05, z * 1.05, '#9a948a', INK, 0.08);
      poly([[-z * 0.45, -z * 0.45], [0, -z * 0.36], [z * 0.45, -z * 0.45], [z * 0.36, 0], [z * 0.45, z * 0.45], [0, z * 0.36], [-z * 0.45, z * 0.45], [-z * 0.36, 0]], '#5a3a30', INK, 0.08);
      g.strokeStyle = '#d9a63c';
      g.lineWidth = P(0.09);
      g.beginPath();
      g.moveTo(P(-z * 0.4), P(-z * 0.4));
      g.lineTo(P(z * 0.4), P(z * 0.4));
      g.moveTo(P(z * 0.4), P(-z * 0.4));
      g.lineTo(P(-z * 0.4), P(z * 0.4));
      g.stroke();
      for (const sg of [-1, 1]) {
        circ(sg * z * 0.38, z * 0.82, z * 0.12, '#8c8476', INK, 0.06);
        circ(sg * z * 0.38, z * 0.82, z * 0.05, '#ffd66a');
      }
    },
    portal(z) {
      /* Portal: zwei Pfeiler mit Bogen (Draufsicht schräg), im Durchgang flimmerndes Licht */
      shadow(() => rect(0, 0, z * 1.3, z * 0.4, 'rgba(20,14,8,.4)'), 0.6, 0.9);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, P(z * 0.7));
      gr.addColorStop(0, 'rgba(190,150,255,.85)');
      gr.addColorStop(0.5, 'rgba(120,90,220,.45)');
      gr.addColorStop(1, 'rgba(80,50,180,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(0, 0, P(z * 0.62), P(z * 0.3), 0, 0, 7);
      g.fill();
      for (const sg of [-1, 1]) {
        rect(sg * z * 0.62, 0, z * 0.26, z * 0.42, '#8c8476', INK, 0.1);
        rect(sg * z * 0.62, 0, z * 0.14, z * 0.26, '#b3ac9e');
      }
      rect(0, -z * 0.05, z * 1.5, z * 0.16, '#a49c8c', INK, 0.1);
      for (let k = -2; k <= 2; k++) circ(k * z * 0.24, -z * 0.05, z * 0.04, '#c9a7ff');
      for (let k = 0; k < 6; k++) circ(Math.cos(k * 1.9) * z * 0.9, z * 0.35 + Math.sin(k * 2.3) * z * 0.15, z * 0.07, '#9a948a', INK, 0.05);
    },
    wrack(z) {
      /* gekentertes Schiff: Rumpf mit Spanten, gebrochener Mast, Planken im Umkreis */
      const L = z * 2,
        W = z * 0.62;
      shadow(() => poly([[-L / 2, 0], [-L * 0.3, -W / 2], [L * 0.35, -W / 2], [L / 2, 0], [L * 0.35, W / 2], [-L * 0.3, W / 2]], 'rgba(20,14,8,.4)'), 0.6, 0.9);
      poly([[-L / 2, 0], [-L * 0.3, -W / 2], [L * 0.35, -W / 2], [L / 2, 0], [L * 0.35, W / 2], [-L * 0.3, W / 2]], '#6e4a2c', INK, 0.12);
      poly([[-L * 0.42, 0], [-L * 0.26, -W * 0.34], [L * 0.32, -W * 0.34], [L * 0.42, 0], [L * 0.32, W * 0.34], [-L * 0.26, W * 0.34]], '#3e2a1a');
      g.strokeStyle = '#8a6440';
      g.lineWidth = P(0.22);
      for (let k = -3; k <= 3; k++) {
        g.beginPath();
        g.moveTo(P(k * L * 0.1), P(-W * 0.36));
        g.lineTo(P(k * L * 0.1), P(W * 0.36));
        g.stroke();
      }
      g.strokeStyle = '#5a3e22';
      g.lineWidth = P(0.3);
      g.beginPath();
      g.moveTo(P(L * 0.05), 0);
      g.lineTo(P(L * 0.55), P(W * 1.1));
      g.stroke();
      for (let k = 0; k < 5; k++) rect(-L * 0.55 + k * L * 0.25, W * (k % 2 ? 0.9 : -0.85), z * 0.5, z * 0.1, '#8a6440', INK, 0.05);
    },
    brunnen(z) {
      /* Brunnen: runde Steinfassung, Wasser, Dach auf zwei Pfosten, Pflaster ringsum */
      circ(0, 0, z * 0.95, 'rgba(150,140,120,.55)');
      for (let k = 0; k < 14; k++) {
        const a = (k * 2 * Math.PI) / 14;
        rect(Math.cos(a) * z * 0.8, Math.sin(a) * z * 0.8, z * 0.18, z * 0.18, '#b3ac9e', 'rgba(60,50,40,.6)', 0.04);
      }
      shadow(() => circ(0, 0, z * 0.5, 'rgba(20,14,8,.4)'), 0.4, 0.5);
      circ(0, 0, z * 0.5, '#9a948a', INK, 0.1);
      circ(0, 0, z * 0.34, '#2c4a5a', INK, 0.06);
      circ(-z * 0.08, -z * 0.08, z * 0.1, 'rgba(200,230,240,.5)');
      rect(0, 0, z * 1.1, z * 0.2, '#8e4430', INK, 0.08);
      for (const sg of [-1, 1]) circ(sg * z * 0.55, 0, z * 0.08, '#5a3e22', INK, 0.05);
    },
    statue(z) {
      /* stehende Statue von oben: Sockel, Schultern, Kopf, erhobenes Schwert; langer Schatten */
      shadow(() => poly([[-z * 0.3, -z * 0.3], [z * 0.3, -z * 0.3], [z * 1.9, z * 2.4], [z * 1.5, z * 2.6]], 'rgba(20,14,8,.38)'), 0, 0);
      rect(0, 0, z * 0.9, z * 0.9, '#8c8476', INK, 0.1);
      rect(0, 0, z * 0.7, z * 0.7, '#a49c8c', INK, 0.06);
      g.beginPath();
      g.ellipse(0, P(z * 0.04), P(z * 0.36), P(z * 0.18), 0, 0, 7);
      g.fillStyle = '#c4bcac';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = P(0.07);
      g.stroke();
      circ(0, 0, z * 0.13, '#d6cfc0', INK, 0.06);
      rect(z * 0.3, -z * 0.35, z * 0.07, z * 0.55, '#d6cfc0', INK, 0.04);
      rect(z * 0.3, -z * 0.1, z * 0.22, z * 0.06, '#c4bcac', INK, 0.03);
    },
    pyramide(z) {
      const s = z * 1.6;
      shadow(() => rect(0, 0, s, s, 'rgba(20,14,8,.38)'), 1, 1.3);
      const C = ['#9a8a64', '#a99a72', '#b8aa80', '#c7ba90', '#d6caa0'];
      for (let k = 0; k < 5; k++) {
        const q = s * (1 - k * 0.19);
        rect(0, 0, q, q, C[k], INK, 0.08);
        /* Licht oben links, Schatten unten rechts auf jeder Stufe */
        poly([[q / 2, -q / 2], [q / 2, q / 2], [-q / 2, q / 2], [-q / 2 + 0.35, q / 2 - 0.35], [q / 2 - 0.35, q / 2 - 0.35], [q / 2 - 0.35, -q / 2 + 0.35]], 'rgba(40,30,16,.25)');
      }
      /* Treppe nach Süden und Tempelchen auf der Spitze */
      rect(0, s * 0.28, s * 0.14, s * 0.44, '#cfc29a', INK, 0.06);
      for (let k = 1; k < 8; k++) {
        g.strokeStyle = 'rgba(60,46,24,.6)';
        g.lineWidth = P(0.05);
        g.beginPath();
        g.moveTo(P(-s * 0.07), P(s * 0.06 + k * s * 0.055));
        g.lineTo(P(s * 0.07), P(s * 0.06 + k * s * 0.055));
        g.stroke();
      }
      rect(0, 0, s * 0.14, s * 0.14, '#8e4430', INK, 0.08);
      /* Ranken am Rand */
      for (let k = 0; k < 10; k++) circ(-s / 2 + (k * s) / 9, s / 2 - 0.2 + (k % 2) * 0.3, 0.45, 'rgba(70,104,52,.85)');
    }
  };
  for (const [k, x, y, z, rot, mf] of R.marks || []) {
    if (!DRAW[k]) continue;
    g.save();
    g.translate(P(x), P(y));
    g.rotate(((rot || 0) * Math.PI) / 180);
    if (mf) g.scale(-1, 1);
    DRAW[k](z);
    g.restore();
  }
}
/* Geländedetails, feine Ebene: Grasbüschel und Blumen in der Ebene, Schilf im Sumpf, Schaum am Ufer und Wellen im
   tiefen Wasser, Ackerfurchen und Garben, Gärten und Zäune im Dorf, Säulenstümpfe in Ruinen, verkohlte Stümpfe
   und Glut in der Asche, Unterholz im Wald. Alles aus festen Zufallswerten je Ort – jede Karte sieht immer gleich aus. */
function paintDetail(g, R, PX) {
  const J = (a, b) => hsh((a * 17) | 0, (b * 29) | 0),
    T = (x, y) => (R.dep[ci(x, y)] > 0.15 ? -1 : R.ter[ci(x, y)]),
    dot = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x * PX, y * PX, r * PX, 0, 7);
      g.fill();
    },
    H = (x, y) => {
      x = Math.max(0, Math.min(GW - 1.001, x - 0.5));
      y = Math.max(0, Math.min(GH - 1.001, y - 0.5));
      const xi = x | 0,
        yi = y | 0,
        fx = x - xi,
        fy = y - yi,
        k = yi * GW + xi,
        A = R.hgt;
      const h0 = (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GW] * (1 - fx) + A[k + GW + 1] * fx) * fy;
      return h0 + (fbm(x * 0.55 + 5, y * 0.55 + 2) - 0.5) * 0.14 * Math.min(1, h0 * 2.2);
    },
    /* die acht Richtungen von near(), einmal ausgerechnet */
    NEAR8 = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.cos((k * Math.PI) / 4) * 2.6, Math.sin((k * Math.PI) / 4) * 2.6]),
    /* H(x, y) > 0.45, aber ohne das Rauschen zu rechnen, wo es nichts entscheidet: Es verschiebt die Höhe um höchstens
       ±0,07 – nur im schmalen Band um die Schwelle wird wirklich gerechnet (gleiches Ergebnis, viel weniger Arbeit) */
    Hgt = (x, y) => {
      const x1 = Math.max(0, Math.min(GW - 1.001, x - 0.5)),
        y1 = Math.max(0, Math.min(GH - 1.001, y - 0.5)),
        xi = x1 | 0,
        yi = y1 | 0,
        fx = x1 - xi,
        fy = y1 - yi,
        k = yi * GW + xi,
        A = R.hgt,
        h0 = (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GW] * (1 - fx) + A[k + GW + 1] * fx) * fy;
      if (h0 < 0.379) return false;
      if (h0 > 0.521) return true;
      return H(x, y) > 0.45;
    },
    /* liegt ein Geländestück (Wald, Wasser, Hügel, Hecke, Dorf …) in der Nähe? */
    near = (x, y) => {
      for (let k = 0; k < 8; k++) {
        const px = x + NEAR8[k][0],
          py = y + NEAR8[k][1];
        if (px < 0 || py < 0 || px >= GW || py >= GH) continue;
        const q = ci(px, py);
        if (R.ter[q] !== TC.plain || R.dep[q] > 0.1 || Hgt(px, py)) return true;
      }
      return false;
    },
    line = (x1, y1, x2, y2, c, w) => {
      g.strokeStyle = c;
      g.lineWidth = w * PX;
      g.beginPath();
      g.moveTo(x1 * PX, y1 * PX);
      g.lineTo(x2 * PX, y2 * PX);
      g.stroke();
    };
  g.lineCap = 'round';
  for (let y = 0.4; y < GH; y += 0.8) if (!paintRowOut(y))
    for (let x = 0.4; x < GW; x += 0.8) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y) - 0.5) * 0.7,
        jy = y + (J(y + 3, x) - 0.5) * 0.7,
        r = J(x + 11, y + 7),
        i = ci(jx, jy),
        d = R.dep[i],
        t = R.ter[i] === TC.swamp ? TC.swamp : T(jx, jy);
      if (d > 0.1 && t !== TC.swamp) {
        /* Wasser: Schaum am Ufer, Kräuselwellen im Tiefen */
        if (R.ice[i]) {
          if (r < 0.06) line(jx - 0.6, jy, jx + 0.5, jy + 0.3, 'rgba(255,255,255,.5)', 0.07);
        } else if (d < 0.3 && r < 0.45) dot(jx, jy, 0.16 + r * 0.2, 'rgba(236,244,244,.32)');
        else if (d > 0.7 && r < 0.07) {
          g.strokeStyle = 'rgba(210,232,240,.3)';
          g.lineWidth = 0.09 * PX;
          g.beginPath();
          g.arc(jx * PX, jy * PX, 0.6 * PX, 3.6, 5.8);
          g.stroke();
        }
        continue;
      }
      if (t === TC.plain) {
        const nb = near(jx, jy),
          hh = H(jx, jy);
        /* Hänge und Kuppen zeichnet paintHillArt */
        if (hh > 0.18) continue;
        if (r < (nb ? 0.22 : 0.03)) {
          const c = r < 0.15 ? BIO[R.bio || 'gras'].tu[0] : BIO[R.bio || 'gras'].tu[1];
          line(jx, jy, jx - 0.22, jy - 0.5, c, 0.16);
          line(jx, jy, jx + 0.05, jy - 0.58, c, 0.16);
          line(jx, jy, jx + 0.26, jy - 0.46, c, 0.16);
        } else if (r > 1 - (BIO[R.bio || 'gras'].fr || [0.02, 0.004])[nb ? 0 : 1] && BIO[R.bio || 'gras'].fl.length) {
          const F = BIO[R.bio || 'gras'].fl;
          dot(jx, jy, 0.2, F[(J(x, y + 1) * F.length) | 0]);
        }
        else if (r > 0.96 && r < (nb ? 0.975 : 0.965)) dot(jx, jy, 0.2, 'rgba(120,112,100,.6)');
      } else if (t === TC.forest) {
        if (r < 0.35) dot(jx, jy, 0.3 + r * 0.4, 'rgba(18,36,16,.35)');
        else if (r > 0.8) dot(jx, jy, 0.2, 'rgba(160,190,110,.18)');
      } else if (t === TC.swamp) {
        if (r < 0.22) {
          for (let k = 0; k < 4; k++) {
            const ox = (k - 1.5) * 0.18;
            line(jx + ox, jy, jx + ox * 1.6, jy - 0.7 - J(k, x) * 0.3, 'rgba(66,78,36,.9)', 0.16);
          }
          dot(jx + 0.05, jy - 0.85, 0.16, 'rgba(110,80,40,.95)');
        } else if (r > 0.9) {
          g.fillStyle = 'rgba(70,100,104,.45)';
          g.beginPath();
          g.ellipse(jx * PX, jy * PX, 0.7 * PX, 0.4 * PX, 0, 0, 7);
          g.fill();
        }
      } else if (t === TC.field) {
        if (r > 0.985) {
          dot(jx, jy, 0.32, '#c8a24a');
          dot(jx, jy, 0.14, '#8a6a28');
        }
      } else if (t === TC.ash) {
        if (r < 0.1) {
          dot(jx, jy, 0.34, '#2a2420');
          dot(jx, jy, 0.16, '#4a3e34');
        } else if (r > 0.97) dot(jx, jy, 0.12, 'rgba(240,120,40,.85)');
      } else if (t === TC.lava) {
        if (r < 0.12) dot(jx, jy, 0.18, 'rgba(255,214,106,.8)');
      } else if (t === TC.ruins) {
        if (r < 0.05) {
          dot(jx + 0.12, jy + 0.15, 0.48, 'rgba(30,26,22,.4)');
          dot(jx, jy, 0.45, '#b3ac9e');
          dot(jx - 0.1, jy - 0.1, 0.22, '#cfc8ba');
        }
      } else if (t === TC.village) {
        if (r < 0.04) {
          /* Gartenbeet mit Zaun */
          g.fillStyle = 'rgba(92,70,40,.55)';
          g.fillRect((jx - 0.9) * PX, (jy - 0.6) * PX, 1.8 * PX, 1.2 * PX);
          for (let k = 0; k < 3; k++) line(jx - 0.8, jy - 0.35 + k * 0.35, jx + 0.8, jy - 0.35 + k * 0.35, 'rgba(90,130,60,.8)', 0.12);
          g.strokeStyle = 'rgba(70,50,30,.8)';
          g.lineWidth = 0.08 * PX;
          g.strokeRect((jx - 1) * PX, (jy - 0.7) * PX, 2 * PX, 1.4 * PX);
        } else if (r > 0.99) {
          dot(jx, jy, 0.42, '#6c6a66');
          dot(jx, jy, 0.24, '#2c4a5a');
        }
      }
    }
  /* Ackerfurchen: dunkle Linien längs der Streifen */
  for (let y = 0.25; y < GH; y += 0.5) if (!paintRowOut(y))
    for (let x = 0.25; x < GW; x += 0.5) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.field) continue;
      if (Math.abs(Math.sin(x * 2.1 + y * 0.5)) < 0.12) dot(x, y, 0.14, 'rgba(110,84,30,.55)');
    }
  /* Dorf: Dachfirst und Schornstein auf den Häusern (gleiche Lagen wie in paintDeco) */
  for (let y = 1.6; y < GH; y += 4) if (!paintRowOut(y))
    for (let x = 1.6; x < GW; x += 4) {
      if (paintOut(x, y)) continue;
      const Jd = (a, b) => hsh((a * 7) | 0, (b * 13) | 0),
        jx = x + (Jd(x, y) - 0.5) * 1.4,
        jy = y + (Jd(y, x) - 0.5) * 1.4;
      if (T(jx, jy) !== TC.village || Jd(x + 5, y) < 0.22) continue;
      const w = 2 + Jd(x, y + 1) * 0.8;
      g.save();
      g.translate(jx * PX, jy * PX);
      g.rotate((Jd(x + 3, y + 3) - 0.5) * 0.5);
      g.strokeStyle = 'rgba(40,20,10,.75)';
      g.lineWidth = 0.1 * PX;
      g.beginPath();
      g.moveTo((-w / 2) * PX, 0);
      g.lineTo((w / 2) * PX, 0);
      g.stroke();
      g.fillStyle = '#5a4a40';
      g.fillRect(w * 0.18 * PX, -0.55 * PX, 0.34 * PX, 0.34 * PX);
      g.restore();
    }
}
/* Dorfplan aus dem Gelände: Häuser (gleiche Lagen wie bisher, auch für Fahnen/Rauch in 39-gfx-life), zusammenhängende
   Dorfflächen mit Platz in der Mitte; ab einer gewissen Größe gibt es dort einen Markt. Ergebnis landet in R.town. */
function townPlan(R) {
  const J = (a, b) => hsh((a * 7) | 0, (b * 13) | 0),
    isV = i => R.ter[i] === TC.village && R.dep[i] <= 0.15,
    seen = new Uint8Array(GW * GH),
    plazas = [],
    houses = [];
  for (let i = 0; i < GW * GH; i++) {
    if (seen[i] || !isV(i)) continue;
    const q = [i];
    seen[i] = 1;
    let n = 0,
      sx = 0,
      sy = 0;
    while (q.length) {
      const k = q.pop(),
        x = k % GW,
        y = (k / GW) | 0;
      n++;
      sx += x + 0.5;
      sy += y + 0.5;
      [k - 1, k + 1, k - GW, k + GW].forEach(m => {
        if (m >= 0 && m < GW * GH && !seen[m] && isV(m) && Math.abs((m % GW) - x) <= 1) {
          seen[m] = 1;
          q.push(m);
        }
      });
    }
    if (n >= 20) plazas.push({ x: sx / n, y: sy / n, r: Math.min(6, 1.4 + Math.sqrt(n) * 0.2), n, market: n >= 45 });
  }
  for (let y = 1.6; y < GH; y += 4)
    for (let x = 1.6; x < GW; x += 4) {
      const jx = x + (J(x, y) - 0.5) * 1.4,
        jy = y + (J(y, x) - 0.5) * 1.4,
        i = ci(jx, jy);
      if (!isV(i) || J(x + 5, y) < 0.22) continue;
      /* Häuser nicht mitten auf den Platz stellen */
      if (plazas.some(p => Math.hypot(p.x - jx, p.y - jy) < p.r + 0.6)) continue;
      houses.push([jx, jy, x, y]);
    }
  return { plazas, houses };
}
/* Gassen von jedem Haus zum nächsten Platz, Platz als festgetretene Fläche mit Pflasterrand */
function townStreets(g, town, PX, bio) {
  const dirt = bio === 'winter' ? 'rgba(170,176,180,.75)' : bio === 'wueste' ? 'rgba(186,150,100,.7)' : 'rgba(150,120,80,.62)';
  g.lineCap = 'round';
  town.houses.forEach(([x, y]) => {
    const p = town.plazas.reduce((b, q) => (!b || Math.hypot(q.x - x, q.y - y) < Math.hypot(b.x - x, b.y - y) ? q : b), null);
    if (!p || Math.hypot(p.x - x, p.y - y) > 18) return;
    g.strokeStyle = dirt;
    g.lineWidth = 0.9 * PX;
    g.beginPath();
    g.moveTo(x * PX, y * PX);
    g.quadraticCurveTo(((x + p.x) / 2 + (y - p.y) * 0.12) * PX, ((y + p.y) / 2 - (x - p.x) * 0.12) * PX, p.x * PX, p.y * PX);
    g.stroke();
  });
  town.plazas.forEach(p => {
    g.fillStyle = dirt;
    g.beginPath();
    g.arc(p.x * PX, p.y * PX, p.r * PX, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(120,110,96,.7)';
    g.lineWidth = 0.18 * PX;
    g.setLineDash([0.35 * PX, 0.25 * PX]);
    g.beginPath();
    g.arc(p.x * PX, p.y * PX, p.r * PX, 0, 7);
    g.stroke();
    g.setLineDash([]);
  });
}
/* Markt: Stände mit gestreiften Markisen und Waren, dazu Karren, Fässer, Kisten, Säcke; kleine Plätze bekommen ein Marktkreuz */
function townMarket(g, town, PX) {
  const AW = [
      ['#c0392b', '#f2e6cc'],
      ['#2c5aa0', '#f2e6cc'],
      ['#3a7a3a', '#f2e6cc'],
      ['#d9a63c', '#7a3a22']
    ],
    GOOD = ['#c0392b', '#e0a030', '#6a9a3a', '#d8c49a', '#8a4a8a'],
    H = (a, b) => hsh((a * 11) | 0, (b * 17) | 0),
    ink = 'rgba(30,20,12,.8)';
  town.plazas.forEach(p => {
    if (!p.market) {
      /* Marktkreuz / Dorflinde */
      g.fillStyle = 'rgba(30,20,12,.4)';
      g.beginPath();
      g.arc((p.x + 0.3) * PX, (p.y + 0.4) * PX, 0.9 * PX, 0, 7);
      g.fill();
      g.fillStyle = '#4c7a3a';
      g.beginPath();
      g.arc(p.x * PX, p.y * PX, 0.9 * PX, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(160,200,110,.6)';
      g.beginPath();
      g.arc((p.x - 0.25) * PX, (p.y - 0.25) * PX, 0.4 * PX, 0, 7);
      g.fill();
      return;
    }
    const n = Math.min(9, 3 + ((p.n / 50) | 0));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + H(p.x, p.y),
        x = p.x + Math.cos(a) * p.r * 0.68,
        y = p.y + Math.sin(a) * p.r * 0.68,
        c = AW[(k + ((p.x | 0) % 4)) % 4];
      g.save();
      g.translate(x * PX, y * PX);
      g.rotate(a + Math.PI / 2);
      const w = 2.1 * PX,
        h = 1.25 * PX;
      g.fillStyle = 'rgba(30,20,12,.4)';
      g.fillRect(-w / 2 + 1, -h / 2 + 1.5, w, h);
      for (let s = 0; s < 5; s++) {
        g.fillStyle = c[s % 2];
        g.fillRect(-w / 2 + (s * w) / 5, -h / 2, w / 5 + 0.5, h);
      }
      g.strokeStyle = ink;
      g.lineWidth = 0.06 * PX;
      g.strokeRect(-w / 2, -h / 2, w, h);
      /* Auslage vor dem Stand */
      for (let s = 0; s < 4; s++) {
        g.fillStyle = GOOD[(k + s) % GOOD.length];
        g.beginPath();
        g.arc(-w / 2 + ((s + 0.5) * w) / 4, h / 2 + 0.22 * PX, 0.17 * PX, 0, 7);
        g.fill();
      }
      g.restore();
    }
    /* Karren, Fässer, Kisten, Säcke in der Mitte */
    const cx = p.x,
      cy = p.y;
    g.save();
    g.translate(cx * PX, cy * PX);
    g.rotate(H(cx, cy + 1) * 3);
    g.fillStyle = '#7a5530';
    g.fillRect(-0.7 * PX, -0.4 * PX, 1.4 * PX, 0.8 * PX);
    g.strokeStyle = ink;
    g.lineWidth = 0.06 * PX;
    g.strokeRect(-0.7 * PX, -0.4 * PX, 1.4 * PX, 0.8 * PX);
    g.fillStyle = '#d8c49a';
    g.fillRect(-0.55 * PX, -0.28 * PX, 1.1 * PX, 0.56 * PX);
    g.fillStyle = '#3b2a18';
    g.fillRect(-0.3 * PX, -0.55 * PX, 0.6 * PX, 0.15 * PX);
    g.fillRect(-0.3 * PX, 0.4 * PX, 0.6 * PX, 0.15 * PX);
    g.strokeStyle = '#5a3e22';
    g.lineWidth = 0.1 * PX;
    g.beginPath();
    g.moveTo(0.7 * PX, -0.2 * PX);
    g.lineTo(1.6 * PX, -0.3 * PX);
    g.moveTo(0.7 * PX, 0.2 * PX);
    g.lineTo(1.6 * PX, 0.3 * PX);
    g.stroke();
    g.restore();
    [
      [0.9, 1.1, 'b'],
      [1.3, 0.8, 'b'],
      [-1.1, 0.9, 'k'],
      [-1.4, 0.4, 's'],
      [-0.9, -1.1, 'k'],
      [1.1, -1, 's']
    ].forEach(([ox, oy, k]) => {
      const x = (cx + ox) * PX,
        y = (cy + oy) * PX;
      g.fillStyle = 'rgba(30,20,12,.35)';
      g.beginPath();
      g.arc(x + 0.25 * PX, y + 0.3 * PX, 0.3 * PX, 0, 7);
      g.fill();
      if (k === 'b') {
        g.fillStyle = '#7a5530';
        g.beginPath();
        g.arc(x, y, 0.3 * PX, 0, 7);
        g.fill();
        g.strokeStyle = '#3b2a18';
        g.lineWidth = 0.05 * PX;
        g.beginPath();
        g.arc(x, y, 0.18 * PX, 0, 7);
        g.stroke();
      } else if (k === 'k') {
        g.fillStyle = '#a07a48';
        g.fillRect(x - 0.28 * PX, y - 0.28 * PX, 0.56 * PX, 0.56 * PX);
        g.strokeStyle = ink;
        g.lineWidth = 0.05 * PX;
        g.strokeRect(x - 0.28 * PX, y - 0.28 * PX, 0.56 * PX, 0.56 * PX);
      } else {
        g.fillStyle = '#d6c8a4';
        g.beginPath();
        g.ellipse(x, y, 0.3 * PX, 0.22 * PX, 0.4, 0, 7);
        g.fill();
      }
    });
  });
}
/* Geländedetails: Steine im Geröll, Mauerreste in Ruinen, Häuser im Dorf, Büsche an Hecken */
function paintDeco(g, R, PX) {
  const T = (x, y) => (R.dep[ci(x, y)] > 0.15 ? -1 : R.ter[ci(x, y)]),
    J = (a, b) => hsh((a * 7) | 0, (b * 13) | 0);
  for (let y = 0.8; y < GH; y += 1.5) if (!paintRowOut(y))
    for (let x = 0.8; x < GW; x += 1.5) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y) - 0.5) * 1.2,
        jy = y + (J(y, x) - 0.5) * 1.2;
      if (T(jx, jy) !== TC.rubble || J(x + 3, y) < 0.35) continue;
      const r = (0.3 + J(x, y + 5) * 0.4) * PX;
      g.fillStyle = 'rgba(40,34,28,.45)';
      g.beginPath();
      g.arc(jx * PX + 1, jy * PX + 1.2, r, 0, 7);
      g.fill();
      g.fillStyle = J(x + 1, y) > 0.5 ? '#a49c8c' : '#8c8476';
      g.beginPath();
      g.arc(jx * PX, jy * PX, r, 0, 7);
      g.fill();
    }
  for (let y = 1.5; y < GH; y += 3.4) if (!paintRowOut(y))
    for (let x = 1.5; x < GW; x += 3.4) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.ruins || J(x, y) < 0.3) continue;
      const L = (1.6 + J(y, x) * 2.4) * PX,
        th = 0.7 * PX,
        v = J(x + 2, y + 2) > 0.5;
      g.save();
      g.translate(x * PX, y * PX);
      g.rotate((J(x, y + 9) - 0.5) * 0.3);
      g.fillStyle = 'rgba(30,26,22,.4)';
      g.fillRect(1, 1.5, v ? th : L, v ? L : th);
      g.fillStyle = '#9a948a';
      g.fillRect(0, 0, v ? th : L, v ? L : th);
      g.fillStyle = '#bdb6a8';
      g.fillRect(0, 0, v ? th : L, v ? th * 0.4 : th * 0.4);
      g.restore();
    }
  /* Dorf: erst Gassen und Platz, dann Häuser (Dach je Biom, Ziegelreihen, Anbau), dann Markt auf dem Platz */
  const town = townPlan(R);
  R.town = town;
  townStreets(g, town, PX, R.bio);
  const bio = R.bio || 'gras',
    snow = bio === 'winter',
    flat = bio === 'wueste',
    thatch = bio === 'heide' || bio === 'herbst';
  town.houses.forEach(([jx, jy, x, y]) => {
    const w = (2 + J(x, y + 1) * 0.8) * PX,
      hh = (1.5 + J(x + 1, y) * 0.5) * PX,
      rf = flat ? ['#d2b688', '#c0a274'] : thatch ? ['#c4a462', '#a88a4c'] : J(x + 7, y) > 0.35 ? ['#9a4a36', '#b85c40'] : ['#6c6a66', '#8a8682'],
      ann = J(x + 9, y) > 0.62;
    g.save();
    g.translate(jx * PX, jy * PX);
    g.rotate((J(x + 3, y + 3) - 0.5) * 0.5);
    const roof = (cx, cy, rw, rh) => {
      g.fillStyle = 'rgba(30,20,12,.45)';
      g.fillRect(cx - rw / 2 + 0.375 * PX, cy - rh / 2 + 0.5 * PX, rw, rh);
      g.fillStyle = rf[0];
      g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh / 2);
      g.fillStyle = rf[1];
      g.fillRect(cx - rw / 2, cy, rw, rh / 2);
      if (flat) {
        /* Flachdach mit Brüstung */
        g.fillStyle = rf[1];
        g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh);
        g.strokeStyle = '#e4cc9c';
        g.lineWidth = 0.18 * PX;
        g.strokeRect(cx - rw / 2 + 0.12 * PX, cy - rh / 2 + 0.12 * PX, rw - 0.24 * PX, rh - 0.24 * PX);
      } else {
        /* Ziegelreihen oder Strohstriche parallel zum First */
        g.strokeStyle = thatch ? 'rgba(90,66,30,.45)' : 'rgba(40,16,8,.3)';
        g.lineWidth = 0.05 * PX;
        for (let k = 1; k < 4; k++) {
          const o = (rh / 2) * (k / 4);
          g.beginPath();
          g.moveTo(cx - rw / 2, cy - o);
          g.lineTo(cx + rw / 2, cy - o);
          g.moveTo(cx - rw / 2, cy + o);
          g.lineTo(cx + rw / 2, cy + o);
          g.stroke();
        }
        if (snow) {
          g.fillStyle = 'rgba(246,250,252,.88)';
          g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh * 0.42);
          g.fillStyle = 'rgba(226,234,240,.8)';
          g.fillRect(cx - rw / 2, cy + rh * 0.08, rw, rh * 0.36);
        }
        g.strokeStyle = 'rgba(255,240,210,.45)';
        g.lineWidth = 0.1 * PX;
        g.beginPath();
        g.moveTo(cx - rw / 2, cy);
        g.lineTo(cx + rw / 2, cy);
        g.stroke();
      }
      g.strokeStyle = 'rgba(40,20,10,.7)';
      g.lineWidth = 0.25 * PX;
      g.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
    };
    if (ann) {
      /* Anbau quer am Ende */
      g.save();
      g.translate(w * 0.38, hh * 0.55);
      g.rotate(Math.PI / 2);
      roof(0, 0, hh * 0.9, w * 0.42);
      g.restore();
    }
    roof(0, 0, w, hh);
    g.restore();
  });
  townMarket(g, town, PX);
  for (let y = 0.5; y < GH; y += 1.1) if (!paintRowOut(y))
    for (let x = 0.5; x < GW; x += 1.1) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.hedge) continue;
      const r = (0.55 + J(x, y) * 0.25) * PX;
      g.fillStyle = 'rgba(16,34,14,.5)';
      g.beginPath();
      g.arc(x * PX + 0.8, y * PX + 1, r, 0, 7);
      g.fill();
      g.fillStyle = J(x + 2, y) > 0.5 ? '#3e6a32' : '#4c7a3a';
      g.beginPath();
      g.arc(x * PX, y * PX, r, 0, 7);
      g.fill();
    }
}
function fortSVG(R) {
  return R.forts
    .map(
      ([x, y]) =>
        `<g class="fort"><circle cx="${x}" cy="${y}" r="4.5" fill="#6f523322" stroke="#5b3d22" stroke-width=".9" stroke-dasharray="1.1 .6"/><use href="#ic-fort" x="${x - 1.8}" y="${y - 1.8}" width="3.6" height="3.6"/></g>`
    )
    .join('');
}
let batR = { k: '', R: null };
function frameR(fr) {
  const k = fr.mi + '|' + S.fid;
  if (batR.k !== k) batR = { k, R: bake(S.bmap, S.wx === 'frost', S.bmods.slice(0, fr.mi)) };
  return batR.R;
}
/* Feldzeichen über dem Regiment: Breite in Schritt; Abstand = halbe Höhe des gedrehten Regiments auf dem Bildschirm.
   Fahnenstock über der Mitte (x 30 %), Fuß samt Zahl und Lebensbalken (gap px) über der Oberkante.
   Oben am Rand des Feldes kein Platz: dann unter das Regiment. */
const FZ = {
  bw: 5.5,
  gap: 20,
  w: o => Math.min(3 * o.w, FZ.bw),
  half: (o, deg) => {
    const a = (deg * Math.PI) / 180;
    return Math.abs((o.w / 2) * Math.sin(a)) + Math.abs((o.d / 2) * Math.cos(a));
  },
  tf(o, deg) {
    const w = FZ.w(o),
      h = w * 1.4,
      /* gedrehte Aufstell-Ansicht (42-deploy-rot.js): oben auf dem Schirm ist rechts in der Karte */
      rot = typeof dpRot === 'function' && dpRot(),
      hy = FZ.half(o, rot ? deg - 90 : deg) + 0.4,
      up = rot ? GWD - o.x - hy - h - 2 > 0 : o.y - hy - h - 2 > 0,
      dy = ((up ? -hy : hy) / h) * 100;
    /* --latr: gedrehte Aufstell-Ansicht seitlicher Karten (42-deploy-rot.js, style.css) */
    return `translate(-50%,-50%) rotate(calc(${-deg}deg + var(--latr, 0deg))) translate(0,${dy.toFixed(1)}%) scale(var(--camk,1)) translate(30%,${up ? `calc(-50% - ${FZ.gap}px)` : '50%'})`;
  }
};
const hitU = (u, x, y) => {
  const F = uForm(u),
    pad = isSingle(u.t) ? 0.6 : 0.3;
  return Math.abs(u.pos.x - x) <= F.w / 2 + pad && Math.abs(u.pos.y - y) <= F.d / 2 + pad;
};
function placeAt(u, x, y) {
  if (latBuild()) return withFrame(S.map, () => placeAt(u, x, y));
  if (!u) return;
  if (isK(u)) {
    S.msg = 'Das Lager steht fest – es gehört zur Landschaft.';
    return;
  }
  const P = U[u.t],
    F = uForm(u);
  x = Math.max(F.w / 2, Math.min(GW - F.w / 2, x));
  y = Math.max(zoneY(u.t) + F.d / 2, Math.min(GH - 0.3 - F.d / 2, y));
  if (!spotRect(baked(S.map), P.cls, x, y, F.w, F.d)) {
    S.msg = `Zu nah am Wasser oder zu tief für ${P.n} (Wattiefe ${fmt(CL[P.cls].wd)}).`;
    return;
  }
  if (
    fielded().some(
      o => o !== u && rectHit({ x, y, w: F.w, d: F.d }, { x: o.pos.x, y: o.pos.y, ...uForm(o) }, 0.2)
    )
  ) {
    S.msg = 'Zu dicht an einer anderen Einheit.';
    return;
  }
  if (!u.pos && !isK(u) && onboard().length >= cap()) {
    S.msg = `Feld voll: höchstens ${cap()} Einheiten in Runde ${S.round}.`;
    return;
  }
  u.pos = { x: +x.toFixed(1), y: +y.toFixed(1) };
  S.selU = [];
  S.msg = '';
}
const prevFoes = () =>
  S.prev && S.enemy && hasRecon() ? S.enemy.filter(u => fullView() || u.pos.y >= 27) : [];
/* Plan-Vorschau beim Aufstellen: je Regiment ein Pfeil (Angriff, Bogen = Flanke, Balken = halten, kurz = langsam nach,
   gestrichelt = schießen) und das Zeichen seiner Aufgabe. Koordinaten im Aufstellungsrahmen. */
function planSVG() {
  if (S.step !== 'deploy' || !STRAT[S.form] || !genOnField()) return '';
  const P = planPreview(S.form, fielded());
  if (!P.length) return '';
  const cx = P.reduce((a, p) => a + p.u.pos.x, 0) / P.length,
    /* seitliche Karte: der Rahmen ist gedreht – Schrift zurückdrehen, damit sie lesbar bleibt */
    lat = isLat(S.map);
  return (
    '<g class="plan">' +
    /* Beschriftung abwechselnd in zwei Zeilen, damit sich benachbarte Regimenter nicht überschreiben */
    P.sort((a, b) => a.u.pos.x - b.u.pos.x).map(({ u, k }, i) => {
      const F = uForm(u),
        x = u.pos.x,
        y = u.pos.y - F.d / 2 - 1.2,
        [g, a] = TASKG[k] || ['', ''],
        dir = x < cx ? -1 : 1,
        head = (hx, hy) => `<path d="M${hx - 1.6} ${hy + 2.2}L${hx} ${hy}L${hx + 1.6} ${hy + 2.2}" class="pla"/>`;
      let d = '';
      if (a === 'a') d = `<path d="M${x} ${y}V${y - 15}" class="pla"/>${head(x, y - 15)}`;
      else if (a === 's') d = `<path d="M${x} ${y}V${y - 7}" class="pla"/>${head(x, y - 7)}`;
      else if (a === 'r') d = `<path d="M${x} ${y}V${y - 20}" class="pla dot"/>${head(x, y - 20)}`;
      else if (a === 'f') d = `<path d="M${x} ${y}q${dir * 13} ${-7} ${dir * 9} ${-22}" class="pla"/><circle cx="${x + dir * 9}" cy="${y - 22}" r="1.3" class="plh"/>`;
      else if (a === 'h') d = `<path d="M${x - F.w / 2} ${y - 1}H${x + F.w / 2}" class="pla bar"/>`;
      /* seitlich endet die Schrift vor dem Regiment, sonst überdeckt sie dessen Stärkezahl */
      const ty = u.pos.y + F.d / 2 + (lat ? 3.2 : 4.2 + (i % 2) * 3.4);
      return `${d}<text x="${x}" y="${ty}" class="plt" text-anchor="${lat ? 'end' : 'middle'}"${lat ? ` transform="rotate(-90 ${x} ${ty})"` : ''}>${g} ${TASKN[k] || ''}</text>`;
    }).join('') +
    '</g>'
  );
}
function tapBoard(x, y) {
  if (latBuild()) return withFrame(S.map, () => tapBoard(x, y));
  if (S.phase !== 'build') return;
  const o = fielded().find(u => hitU(u, x, y));
  if (o) {
    /* Aufstellen mit Überblick (42-deploy.js): Feld voll + Reserve-Einheit gewählt = austauschen */
    if (S.step === 'deploy' && typeof dpUnitTap === 'function' && dpUnitTap(o)) return;
    tapUnit(o.uid);
    return;
  }
  const e = prevFoes().find(u => hitU(u, x, y));
  if (e) {
    S.selE = S.selE === e.uid ? null : e.uid;
    S.selU = [];
    S.selS = [];
    S.msg = '';
    return;
  }
  /* Aufstellen mit Überblick (42-deploy.js): Tipp rastet an der nächsten passenden Stelle ein, statt abzuweisen */
  if (S.step === 'deploy' && typeof dpGround === 'function') return dpGround(x, y);
  /* Aufklärer dürfen ins Vorfeld (bis zur gepunkteten Linie), alle anderen nur in den Streifen */
  const one = S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null;
  if (y < (one ? zoneY(one.t) : ZY)) {
    S.msg =
      (isLat(S.map)
        ? 'Nur der Streifen links der gestrichelten Linie gehört dir'
        : 'Nur der Streifen unter der gestrichelten Linie gehört dir') +
      (y >= ZY - SCOUT_Y ? ' – ins Vorfeld dürfen nur Aufklärer.' : '.');
    return;
  }
  if (S.selU.length !== 1 || S.selS.length) {
    S.msg = 'Wähle zuerst genau eine Einheit.';
    return;
  }
  placeAt(gu(S.selU[0]), x, y);
}
const inRect = (el, e) => {
  const r = el.getBoundingClientRect();
  return (
    r.height > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  );
};
{
  const bd = $('board');
  let drag = null;
  /* up = Bildpunkte, um die der Punkt über dem Finger liegt (gezogene Einheit bleibt sichtbar, siehe LIFT) */
  const wpos = (e, up) => {
    /* bdFrac (42-deploy-rot.js): beim Aufstellen seitlicher Karten ist die Anzeige gedreht */
    const b = bd.getBoundingClientRect(),
      [fu, fv] = bdFrac(b, e.clientX, e.clientY - (up || 0)),
      px = fu * GW,
      py = fv * GH;
    /* mit Kamera (37-gfx-cam): Bildschirmpunkt in Spielkoordinaten umrechnen */
    return camOn() ? camWorld(px, py) : [px, py];
  };
  /* Aufbauphase bei seitlicher Aufstellung: Punkt im gedrehten Rahmen (wie die Positionen) */
  const wposB = (e, up) => latIn(...wpos(e, up));
  /* beim Ziehen mit dem Finger schwebt die Einheit ein Stück über der Fingerkuppe, sonst verdeckt der Finger die Stelle */
  const LIFT = e => (e.pointerType === 'touch' ? 38 : 0);
  /* Antippen in der Schlacht: nächstes sichtbares Regiment auswählen (Details in der Seitenleiste).
     Erst beim Loslassen, damit Verschieben der Kamera nichts auswählt. */
  const battleTap = e => {
    const [x, y] = wpos(e),
      F = S.frames[S.fi],
      vis = new Set(F.v0 || []);
    let best = null,
      bd2 = 1e9;
    for (const u of F.us) {
      if (u.hp <= 0 || (u.side && !vis.has(u.id)) || U[u.t].king) continue;
      const d = Math.hypot(u.x - x, u.y - y) - Math.max(u.r || 0, (u.w || 0) / 2);
      if (d < bd2) [best, bd2] = [u, d];
    }
    if (best && bd2 < 3) {
      S.selB = S.selB === best.id ? null : best.id;
      render();
    }
  };
  const inBattle = () => (S.phase === 'battle' || S.phase === 'result') && S.frames && S.frames[S.fi];
  if (bd.addEventListener) {
    bd.addEventListener('pointerdown', e => {
      if (inBattle()) return;
      if (S.phase !== 'build') return;
      const [x, y] = wposB(e),
        /* das Lager lässt sich antippen, aber nicht ziehen */
        u = fielded().find(o => !isK(o) && hitU(o, x, y));
      drag = { x, y, u, mv: false };
      if (typeof dkDrag === 'function') dkDrag(null);
      if (u && bd.setPointerCapture) bd.setPointerCapture(e.pointerId);
    });
    bd.addEventListener('pointermove', e => {
      if (!drag || !drag.u) return;
      let [x, y] = wposB(e);
      if (!drag.mv && Math.hypot(x - drag.x, y - drag.y) < 1.5) return;
      drag.mv = true;
      [x, y] = wposB(e, LIFT(e));
      const el = TK.get('p' + drag.u.uid);
      if (el) {
        el.style.transition = 'none';
        const [dx, dy] = latOn() ? toDisp(x, y) : [x, y];
        el.style.left = (dx / GWD) * 100 + '%';
        el.style.top = (dy / GHD) * 100 + '%';
        /* die Figuren gehen mit dem Finger mit, nicht erst nach dem Loslassen (42-deploy-klar.js) */
        if (typeof dkDrag === 'function') dkDrag(drag.u, dx, dy);
      }
    });
    bd.addEventListener('pointerup', e => {
      if (inBattle()) return battleTap(e);
      if (!drag) return;
      const d = drag;
      drag = null;
      const [x, y] = wposB(e, d.u && d.mv ? LIFT(e) : 0);
      if (d.u && d.mv && !isK(d.u) && inRect($('fbar'), e)) {
        /* vom Feld zurück in den Pool ziehen */
        d.u.pos = null;
        S.selU = [];
        S.msg = `${U[d.u.t].n} zurück in die Reserve.`;
      } else if (d.u && d.mv) {
        S.selE = null;
        S.selS = [];
        (S.step === 'deploy' && typeof dpDrop === 'function' ? dpDrop : placeAt)(d.u, x, y);
      } else tapBoard(x, y);
      render();
    });
    bd.addEventListener('pointercancel', () => {
      drag = null;
      render();
    });
  }
}
/* Ändert das Spielfeld seine Größe (Drehen des Geräts, Fenster, Karte groß/klein), stehen die in Bildpunkten gesetzten
   Feldzeichen der Schlacht falsch – dann neu setzen. */
if (typeof ResizeObserver !== 'undefined' && layer && layer.nodeType === 1)
  new ResizeObserver(() => {
    LSZ.w = layer.clientWidth || 0; /* im Beobachter ist die Seite schon vermessen – Lesen kostet hier nichts */
    LSZ.h = layer.clientHeight || 0;
    if (typeof S !== 'undefined' && S && (S.phase === 'battle' || S.phase === 'result') && S.frames && S.frames[S.fi]) boardRender(false);
  }).observe(layer);
/* SVG-Ebenen über dem Feld (Nebel, Sichtkegel, Zonen, Planpfeile in #ovl; Geschosse und Ringe in #fx) rechnen in
   Feldkoordinaten. index.html setzt sie auf 120 × 150 – auf großen Karten (170 × 212) lag dadurch alles gestaucht und
   verschoben. Hier an die Kartengröße anpassen (nur bei Änderung). */
function ovlDims() {
  const vb = `0 0 ${GWD} ${GHD}`;
  for (const id of ['ovl', 'fx']) {
    const e = $(id);
    if (e && e.getAttribute && e.getAttribute('viewBox') !== vb) e.setAttribute('viewBox', vb);
  }
}
function boardRender(B) {
  if (LATF.on) return withDisp(() => boardRender(B));
  ovlDims();
  const fr = !B && S.frames ? S.frames[S.fi] : null,
    R = fr ? frameR(fr) : baked(S.map, S.wx === 'frost');
  paint(
    R,
    fr ? 'b' + S.fid + '|' + fr.mi : 'm' + S.map.i + 'v' + (S.map.v || 0) + (S.map.flip ? 'r' : '') + '|' + S.map.mods.length + S.wx
  );
  let o = fortSVG(R);
  const su = B && S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null,
    se = B && S.selE && S.enemy ? S.enemy.find(u => u.uid === S.selE) : null;
  /* ohne Schlachtbilder (Mehrspieler: Aussetzen, Warten) wie beim Aufstellen zeichnen */
  if (B || !fr) {
    /* seitliche Aufstellung: Zonen, Auswahl und Positionen im gedrehten Rahmen bauen, dann aufs Feld zurückdrehen */
    const lat = isLat(S.map);
    let ob = '',
      L = [];
    const mkB = () => {
    ob += `<rect x="0" y="${ZY}" width="${GW}" height="${GH - ZY}" class="zn"/><line x1="0" y1="${ZY}" x2="${GW}" y2="${ZY}" class="znl"/><line x1="0" y1="${ZC}" x2="${GW}" y2="${ZC}" class="znc"/><text x="${GW - 1.5}" y="${ZY + 3.6}" class="znt" text-anchor="end">Aufstellung</text><text x="${GW - 1.5}" y="${ZC + 3.6}" class="znt" text-anchor="end">Lager</text><line x1="0" y1="${ZY - SCOUT_Y}" x2="${GW}" y2="${ZY - SCOUT_Y}" class="znc"/><text x="${GW - 1.5}" y="${ZY - SCOUT_Y + 3.6}" class="znt" text-anchor="end">Aufklärer</text>${planSVG()}<line x1="0" y1="${GH - ZY}" x2="${GW}" y2="${GH - ZY}" class="znl e"/>`;
    if (!fullView())
      ob += `<rect x="0" y="0" width="${GW}" height="${hasRecon() && S.prev ? 27 : GH / 2}" class="fogb"/>`;
    const sel = su && su.pos ? su : se;
    if (sel) {
      const P = U[sel.t],
        { x, y } = sel.pos,
        rg = P.rng ? P.rng * 10 : P.line ? P.line * 10 : 0,
        r = urad(sel);
      ob +=
        `<circle cx="${x}" cy="${y}" r="${(P.vis || 2) * 10}" class="cvis"/>` +
        (rg ? `<circle cx="${x}" cy="${y}" r="${rg + r}" class="crng"/>` : '') +
        (P.heal || P.king ? `<circle cx="${x}" cy="${y}" r="${(P.hr || 2) * 10 + r}" class="cheal"/>` : '');
    }
    const fo = u => {
        const F = uForm(u),
          sg = isSingle(u.t) || isK(u);
        return { w: sg ? 0 : F.w, d: F.d, f: F.f, rk: F.rk, fm: F.fm, n: sg ? 0 : curTroops(u), sg: sg ? 1 : 0 };
      };
    L = fielded().map(u => ({
        k: 'p' + u.uid,
        ob: '',
        ch: u.ch ? u.ch.c : '',
        t: u.t,
        side: 0,
        st: u.s,
        el: u.ench || u.el,
        x: u.pos.x,
        y: u.pos.y,
        r: urad(u),
        sel: S.selU.includes(u.uid),
        ...fo(u),
        ...magOf(u),
        /* Ausrüstung für die Anzeige (0.15) */
        ebc: eqCol(u, 'b'),
        ewc: eqCol(u, 'w'),
        erm: eqMat(u),
        tac: u.ch ? eqCol(u.ch, 't') : '',
        chp: u.ch ? 100 : -1,
        fa: -Math.PI / 2
      }));
    prevFoes().forEach(u =>
      L.push({
        k: 'e' + u.uid,
        t: u.t,
        nld: u.lead ? 1 : 0,
        ch: u.ch ? u.ch.c : '',
        side: 1,
        st: u.s,
        el: u.ench || u.el,
        x: u.pos.x,
        y: u.pos.y,
        r: urad(u),
        ghost: S.selE !== u.uid,
        sel: S.selE === u.uid,
        ...fo(u),
        fa: Math.PI / 2
      })
    );
    };
    if (lat) withFrame(S.map, mkB);
    else mkB();
    o += lat ? `<g transform="matrix(0 1 -1 0 ${GWD} 0)">${ob}</g>` : ob;
    const list = lat
      ? L.map(u => {
          const [x, y] = toDisp(u.x, u.y);
          return { ...u, x, y, fa: (u.fa || 0) + Math.PI / 2 };
        })
      : L;
    o += auraRings(list);
    drawLayer(list);
    lastFi = -1;
  } else {
    const fv = new Set(fr.v0);
    o += fogSVG(fr); /* Nebel mit Sichtkegeln; gleitet zwischen den Schritten (41-sicht.js) */
    const vis = fr.us.filter(u => u.side === 0 || fv.has(u.id));
    o += auraRings(vis.map(u => ({ ...u, w: u.sg ? 0 : u.w })));
    drawLayer(
      vis.map(u => ({
        k: 'b' + u.id,
        t: u.t,
        nld: u.nld || 0,
        ch: u.ch,
        fl: u.fl,
        side: u.side,
        st: u.st,
        el: u.el,
        x: u.x,
        y: u.y,
        r: u.sg ? CL[U[u.t].cls].r : u.r,
        hp: u.hp,
        max: u.max,
        hpb: 1,
        tkk: u.side === 0 ? u.tkk : '',
        w: u.sg ? 0 : u.w,
        d: u.d,
        fa: u.fa,
        f: u.f,
        rk: u.rk,
        fm: u.fm,
        n: u.n,
        sg: u.sg,
        en: u.en,
        bn: u.bn,
        cg: u.cg,
        rl: u.rl,
        ebc: u.ebc,
        ewc: u.ewc,
        erm: u.erm,
        tac: u.tac,
        chp: u.chp,
        sx: u.sx,
        mt: u.mt,
        sel: S.selB === u.id
      }))
    );
    if (S.fi !== lastFi) {
      if (S.fi === lastFi + 1) fx(fr);
      lastFi = S.fi;
    }
  }
  $('ovl').innerHTML = o;
  fogRun(!!(fr && !B)); /* Nebel zeigen oder ausblenden (41-sicht.js) */
}

/* Zustands-Symbole am Feldzeichen: brennt, erstarrt, festgehalten */
const TSX = { b: '🔥', z: '❄', r: '⛓' };
/* Magie einer Aufstellungs-Einheit für die Anzeige (wie in den Schlacht-Frames: en, bn, au) */
const magOf = u => {
  const C = u.ch ? chFx(u.ch) : {},
    en = u.ench || enchOf(u) || '';
  return {
    en,
    bn: u.ban || '',
    au: U[u.t].aura || C.aura || eqHas(u, 'ba')|| u.ban ? 1 : 0
  };
};
/* Aura-Ringe: Umkreis 12 um Regimenter mit Aura oder Banner (gestrichelt, in Elementfarbe) */
const auraRings = list =>
  list
    .filter(o => o.au)
    .map(
      o =>
        `<circle cx="${o.x}" cy="${o.y}" r="${12 + (o.w ? Math.max(o.w, o.d) / 2 : o.r)}" class="aring" style="stroke:${o.bn ? EL[o.bn[0]].c : '#f2c64c'}"/>`
    )
    .join('');
