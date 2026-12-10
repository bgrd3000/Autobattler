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
/* Hilfen der Lagerzeichner (unten gesetzt) – auch für die Lager der Völker mit eigenem Paket (VOLK[f].camp(K)) */
let CAMPK = null;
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
  /* Kleinteile fürs Lager (Florens, 10.12.: „die Lager der einzelnen Völker noch detailreicher gestalten“) – Draufsicht */
  const fass = (x, y, s = 1, c = '#8a5a30') =>
      `<circle cx="${x}" cy="${y}" r="${1.25 * s}" fill="${c}" ${T}/><circle cx="${x}" cy="${y}" r="${0.85 * s}" fill="none" stroke="#3a2614" stroke-width=".25"/><circle cx="${x}" cy="${y}" r="${0.3 * s}" fill="#3a2614"/>`,
    kiste = (x, y, w = 2.6, h = 2.2, c = '#a07a48') =>
      `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${c}" ${T}/><path d="M${x - w / 2} ${y - h / 2}L${x + w / 2} ${y + h / 2}M${x + w / 2} ${y - h / 2}L${x - w / 2} ${y + h / 2}" stroke="#5a3a1a" stroke-width=".25"/>`,
    pfahl = (x, y, r = 0.8, c = '#6b4a2a') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${T}/><circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="#c8a878"/>`,
    /* Firstzelt mit Spannseilen und Heringen; d = Drehung in Grad */
    zelt = (x, y, w, h, c, sh, d = 0, tr = '#000') =>
      `<g transform="rotate(${d} ${x} ${y})"><path d="M${x - w / 2 - 1.2} ${y - h / 2 - 0.8}L${x - w / 2} ${y - h / 2}M${x + w / 2 + 1.2} ${y - h / 2 - 0.8}L${x + w / 2} ${y - h / 2}M${x - w / 2 - 1.2} ${y + h / 2 + 0.8}L${x - w / 2} ${y + h / 2}M${x + w / 2 + 1.2} ${y + h / 2 + 0.8}L${x + w / 2} ${y + h / 2}" stroke="#d8c8a0" stroke-width=".22"/>` +
      ridge(x, y, w, h, c, sh, tr) +
      `</g>`,
    kessel = (x, y, c = '#6aa040') => fire(x, y, 1.15) + `<circle cx="${x}" cy="${y}" r="1.5" fill="#222" ${T}/><circle cx="${x}" cy="${y}" r="1.05" fill="${c}"/><circle cx="${x - 0.3}" cy="${y - 0.3}" r=".3" fill="#fff" opacity=".5"/>`,
    staender = (x, y, n = 4, c = '#c8c8c8', d = 0) => {
      let o = `<g transform="rotate(${d} ${x} ${y})"><rect x="${x - n * 0.7}" y="${y - 0.35}" width="${n * 1.4}" height=".7" fill="#5a3a1a" ${T}/>`;
      for (let k = 0; k < n; k++) o += `<path d="M${x - n * 0.7 + 0.7 + k * 1.4} ${y}l0 -2.4" stroke="#5a3a1a" stroke-width=".35"/><path d="M${x - n * 0.7 + 0.7 + k * 1.4} ${y - 2.4}l-.45 .9h.9Z" fill="${c}" stroke="#000" stroke-width=".15"/>`;
      return o + '</g>';
    },
    fahne = (x, y, c, s = 1) =>
      `<path d="M${x} ${y}V${y - 3.4 * s}" stroke="#3b2a18" stroke-width=".45"/><path d="M${x} ${y - 3.4 * s}h${2.4 * s}l-.7 .8 .7 .8H${x}Z" fill="${c}" stroke="#000" stroke-width=".25"/>`,
    rauch = (x, y, s = 1) =>
      `<g opacity=".38"><circle cx="${x + 0.8 * s}" cy="${y - 1.4 * s}" r="${1.1 * s}" fill="#d8d4cc"/><circle cx="${x + 1.9 * s}" cy="${y - 2.8 * s}" r="${1.4 * s}" fill="#d8d4cc"/><circle cx="${x + 3.4 * s}" cy="${y - 3.8 * s}" r="${1.6 * s}" fill="#e8e4dc"/></g>`,
    fell = (x, y, s = 1, c = '#8a6a48', d = 0) =>
      `<path transform="rotate(${d} ${x} ${y})" d="M${x - 2 * s} ${y - 1.2 * s}l1 .4 1-.9 1 .9 1-.4 .3 1.1-.7 .6.8 1.1-1.2.3-.4 1-1.6.1-.4-1-1.2-.3.8-1.1-.7-.6Z" fill="${c}" ${T}/>`,
    stein = (x, y, r = 1, c = '#8d8a80') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.78}" fill="${c}" ${T}/><ellipse cx="${x - r * 0.25}" cy="${y - r * 0.25}" rx="${r * 0.4}" ry="${r * 0.28}" fill="#fff" opacity=".22"/>`;
  /* je Volk ein Zeichner aus seinem Paket (Teil feldlager); er bekommt die Hilfen dieser Funktion */
  const K = { L, T, ring, fire, yurt, ridge, striped, poly, pagoda, fass, kiste, pfahl, zelt, kessel, staender, fahne, rauch, fell, stein };
  CAMPK = K;
  return Object.fromEntries(Object.entries(volkTeil('feldlager')).map(([f, fn]) => [f, () => fn(K)]));
})();
function campObjSVG(fac, side) {
  const f = CAMPO[fac] ? fac : 'ba',
    fl = armF(side).fl /* Armee-Farbe, 40-armeefarbe.js */,
    /* Lager der neuen Völker (19-volk-*.js) */
    body = !CAMPO[fac] && VOLK[fac] && VOLK[fac].camp ? () => VOLK[fac].camp(CAMPK) : CAMPO[f];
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
