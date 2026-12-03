/* Autobattler · Feldzugskarte (Florens, 3.12., 08:14: „Karte auf einer Seite, andere Seite zeigt die Schlachten, mit
   Belohnung, und einem Strich, der zu einem Kreuz auf der Karte führt, wo die Schlacht stattfindet“; Multiple-Choice:
   feste Weltkarte, bisheriger Weg mit Siegen/Niederlagen, ersetzt das Kartenwahl-Fenster). Doc: claude/feldzugkarte.md
   - WELT: ein festes Land im Hochformat (0…70 × 0…100) mit den acht Landschaften aus 20-biome.js – Winterland im Norden,
     Herbstland und Heide darunter, Grünland in der Mitte, Blütenland und Steppe, Wüste, Aschenland im Süden; dazu Meer.
     Die Gebiete entstehen aus Kernpunkten (nächster Kern mit etwas Rauschen), gemalt als Pixel-Raster wie das Spiel.
   - fzPos(i): fester Ort jedes Schlachtfelds MAPS[i] in seiner Landschaft (aus der Nummer gewürfelt, bleibt immer gleich).
   - Weg: S.fzk = [{ i, out, r }] je geschlagener Schlacht (Haken 'battle'); gestrichelt, ⚔ Sieg / ✕ Niederlage.
   - routeModal (42-panels.js) wird ersetzt: links die Karte, rechts die Schlachtfelder der Wahl als Karten (Schilder aus
     ROUTETAGS, also auch die Beute je Schlachtfeld, sobald es sie gibt). Ein Strich führt von jeder Karte zu ihrem Kreuz
     auf der Landkarte (fzLines, nach jedem Zeichnen und bei Größenänderung). Kreuz und Karte wählen beide das Feld.
   Neue Landschaft: Kern in WELT.seed, Farbe in WELT.col, Zeichen in WELT.deco. */

/* gap: Mindestabstand der Kreuze untereinander und zum Standort (Kartenmaß) */
const FZQ = { gap: 8 };
const WELT = {
  w: 70,
  h: 100,
  cell: 1.75 /* Rasterweite des gemalten Landes */,
  /* Kerne der Gebiete [x, y]; mehrere Kerne je Gebiet erlaubt. '~' = Meer */
  seed: {
    winter: [[24, 7], [48, 9]],
    herbst: [[17, 27]],
    heide: [[51, 27]],
    '': [[34, 45]],
    bluete: [[12, 60]],
    steppe: [[47, 59]],
    wueste: [[44, 77]],
    asche: [[54, 93]],
    '~': [[-6, 86], [-4, 100], [20, 104], [76, 4], [74, 40], [-6, 40]]
  },
  col: {
    winter: '#d9e1e4',
    herbst: '#b98a4e',
    heide: '#6c7a58',
    '': '#7d9c58',
    bluete: '#a9b866',
    steppe: '#c3ae68',
    wueste: '#dcc28a',
    asche: '#5b4a45',
    '~': '#3b5868'
  },
  /* Zeichen je Landschaft (fzDeco) */
  deco: { winter: 'berg', herbst: 'baum', heide: 'schilf', '': 'baum', bluete: 'blume', steppe: 'gras', wueste: 'duene', asche: 'vulkan' }
};
/* kleine feste Zufallszahl aus Zahlen (immer gleich) */
const fzHash = (...a) => {
  let h = 2166136261;
  for (const v of a) {
    h ^= Math.round(v * 1000) | 0;
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
};
/* Gebiet an einer Stelle: nächster Kern, Abstand leicht verrauscht (krumme Grenzen) */
function fzBio(x, y) {
  let best = '~',
    bd = 1e9;
  const n = (fzHash(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 7;
  for (const k in WELT.seed)
    for (const [sx, sy] of WELT.seed[k]) {
      const d = Math.hypot(x - sx, y - sy) + (k === '~' ? 2 : 0) + n * (k === '~' ? 0.6 : 0.35);
      if (d < bd) (bd = d), (best = k);
    }
  return best;
}
/* Raster-Malerei, einmal gerechnet: je Zeile gleichfarbige Zellen zusammengefasst */
let FZSVG = '';
function fzLand() {
  if (FZSVG) return FZSVG;
  const c = WELT.cell,
    R = [],
    B = [];
  const at = (x, y) => fzBio(x + c / 2, y + c / 2);
  for (let y = 0; y < WELT.h; y += c) {
    let x0 = 0,
      k0 = at(0, y);
    for (let x = c; x <= WELT.w; x += c) {
      const k = x < WELT.w ? at(x, y) : null;
      if (k !== k0) {
        R.push(`<rect x="${x0.toFixed(2)}" y="${y.toFixed(2)}" width="${(x - x0 + 0.05).toFixed(2)}" height="${(c + 0.05).toFixed(2)}" fill="${WELT.col[k0]}"/>`);
        x0 = x;
        k0 = k;
      }
    }
    /* Küste und Grenzen: dunkle Zelle, wo das Gebiet nach rechts oder unten wechselt */
    for (let x = 0; x < WELT.w; x += c) {
      const k = at(x, y),
        r = x + c < WELT.w ? at(x + c, y) : k,
        d = y + c < WELT.h ? at(x, y + c) : k;
      if (k !== r || k !== d) B.push(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${c * 0.5}" height="${c * 0.5}" fill="${k === '~' || r === '~' || d === '~' ? '#e8dcb8' : '#2a2219'}" opacity="${k === '~' || r === '~' || d === '~' ? 0.55 : 0.35}"/>`);
    }
  }
  /* Zeichen und Namen der Landschaften */
  const D = [],
    T = [];
  for (const k in WELT.deco) {
    const [sx, sy] = WELT.seed[k][0];
    for (let j = 0; j < 9; j++) {
      const x = sx + (fzHash(k.length, j, 1) - 0.5) * 22,
        y = sy + (fzHash(k.length, j, 2) - 0.5) * 14;
      if (x < 2 || x > WELT.w - 2 || y < 2 || y > WELT.h - 2 || fzBio(x, y) !== k) continue;
      D.push(fzDeco(WELT.deco[k], x, y));
    }
    T.push(`<text x="${sx}" y="${sy + (k === 'winter' ? 5 : 6.5)}" class="fzn">${bioName(k)}</text>`);
  }
  return (FZSVG = `<g class="fzland" shape-rendering="crispEdges">${R.join('')}${B.join('')}</g><g class="fzdeco">${D.join('')}</g><g>${T.join('')}</g>`);
}
function fzDeco(t, x, y) {
  const P = (d, f, s) => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width=".35"` : ''}/>`;
  const m = (dx, dy) => `${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`;
  if (t === 'berg') return P(`M${m(-2.4, 1.2)}L${m(0, -2.2)}L${m(2.4, 1.2)}Z`, '#8c979c', '#4a5357') + P(`M${m(-0.8, -0.7)}L${m(0, -2.2)}L${m(0.8, -0.7)}Z`, '#fff');
  if (t === 'baum') return P(`M${m(0, 1.6)}L${m(0, 0)}`, 0, '#3b2a18') + `<circle cx="${x}" cy="${y - 0.6}" r="1.3" fill="#3f5a2a" stroke="#24331a" stroke-width=".3"/>`;
  if (t === 'schilf') return P(`M${m(-0.8, 1)}L${m(-0.6, -1)}M${m(0, 1)}L${m(0.1, -1.5)}M${m(0.8, 1)}L${m(0.7, -0.9)}`, 0, '#2f3a24');
  if (t === 'blume') return `<circle cx="${x}" cy="${y}" r=".6" fill="#e7a0b8"/><circle cx="${x + 1.4}" cy="${y + 0.6}" r=".5" fill="#f2e08a"/><circle cx="${x - 1.2}" cy="${y + 0.8}" r=".5" fill="#e7a0b8"/>`;
  if (t === 'gras') return P(`M${m(-1, 0.8)}L${m(-0.7, -0.4)}M${m(0, 0.8)}L${m(0, -0.8)}M${m(1, 0.8)}L${m(0.7, -0.4)}`, 0, '#7a6a34');
  if (t === 'duene') return P(`M${m(-2.2, 0.6)}Q${m(-1.1, -0.8)} ${m(0, 0.6)}Q${m(1.1, -0.8)} ${m(2.2, 0.6)}`, 0, '#a68a52');
  if (t === 'vulkan') return P(`M${m(-2.4, 1.4)}L${m(-0.6, -1.6)}L${m(0.6, -1.6)}L${m(2.4, 1.4)}Z`, '#3a2d2a', '#1d1615') + `<circle cx="${x}" cy="${y - 1.9}" r=".7" fill="#e0602a"/>`;
  return '';
}
/* fester Ort eines Schlachtfelds in seiner Landschaft */
const FZPOS = {};
function fzPos(i) {
  if (FZPOS[i]) return FZPOS[i];
  const k = BIOM[bioOf(i)] ? bioOf(i) : '',
    S0 = WELT.seed[k],
    [sx, sy] = S0[Math.floor(fzHash(i, 7) * S0.length)];
  let p = [sx, sy];
  for (let t = 0; t < 24; t++) {
    const a = fzHash(i, t, 3) * Math.PI * 2,
      r = 2 + fzHash(i, t, 4) * (6 + t * 0.4),
      x = sx + Math.cos(a) * r,
      y = sy + Math.sin(a) * r * 1.1;
    if (x > 4 && x < WELT.w - 4 && y > 4 && y < WELT.h - 4 && fzBio(x, y) === k) {
      p = [x, y];
      break;
    }
  }
  return (FZPOS[i] = p);
}
/* Orte der Wahl: nicht übereinander und nicht auf dem eigenen Standort */
function fzSpots(L, cur) {
  const out = [],
    taken = cur != null ? [fzPos(cur)] : [];
  for (const i of L) {
    let [x, y] = fzPos(i);
    for (let t = 0; t < 12 && taken.some(q => Math.hypot(q[0] - x, q[1] - y) < FZQ.gap); t++) {
      const a = fzHash(i, t, 9) * Math.PI * 2;
      x = Math.min(WELT.w - 5, Math.max(5, x + Math.cos(a) * 5));
      y = Math.min(WELT.h - 5, Math.max(5, y + Math.sin(a) * 5));
    }
    taken.push([x, y]);
    out.push([x, y]);
  }
  return out;
}
/* Weg des Heeres */
hookOn('battle', r => {
  if (!S || !S.map || !r || S.fzkR === S.round) return;
  S.fzkR = S.round;
  (S.fzk = S.fzk || []).push({ i: S.map.i, out: r.out, r: S.round });
});
hookOn('newRun', () => {
  S.fzk = [];
  S.fzkR = 0;
});
/* Landkarte als SVG: Weg, Standort, Kreuze der Wahl (nummeriert) */
function fzMapSVG(opts, spots) {
  const W = S.fzk || [],
    pts = W.map(w => fzPos(w.i)),
    cur = S.map ? fzPos(S.map.i) : null,
    path = pts.length > 1 ? `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" class="fzweg"/>` : '',
    marks = W.map((w, j) => {
      const [x, y] = pts[j];
      return w.out === 'win'
        ? `<g class="fzw" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>Schlacht ${w.r}: Sieg</title><circle r="1.5"/><path d="M-0.8 -0.8L0.8 0.8M0.8 -0.8L-0.8 0.8"/></g>`
        : `<g class="fzl" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>Schlacht ${w.r}: Niederlage</title><circle r="1.3"/><path d="M-0.6 -0.6L0.6 0.6M0.6 -0.6L-0.6 0.6"/></g>`;
    }).join(''),
    here = cur
      ? `<g class="fzhier" transform="translate(${cur[0].toFixed(1)} ${cur[1].toFixed(1)})"><title>Hier steht dein Heer</title><path d="M0 0V-6" /><path d="M0 -6L4 -4.8L0 -3.6Z" class="fzfahne"/></g>`
      : '',
    X = opts
      .map((i, j) => {
        const [x, y] = spots[j],
          sp = S.rspec && S.rspec.i === i ? ' spec' : '';
        return `<g class="fzx${sp}" data-a="route${i}" data-fz="${j}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>${MAPS[i].n}</title><circle r="3.6" class="fzhit"/><path d="M-2 -2L2 2M2 -2L-2 2"/><text x="2.6" y="-1.8">${j + 1}</text></g>`;
      })
      .join(''),
    /* gepunktete Marschwege vom Standort zu den Kreuzen */
    go = cur ? spots.map(p => `<line x1="${cur[0].toFixed(1)}" y1="${cur[1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" class="fzgo"/>`).join('') : '';
  return `<svg class="fzmap" viewBox="0 0 ${WELT.w} ${WELT.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Feldzugskarte">${fzLand()}<rect x="0" y="0" width="${WELT.w}" height="${WELT.h}" class="fzpap"/>${path}${go}${marks}${here}${X}</svg>`;
}
/* Kartenwahl: Karte links, Schlachtfelder rechts */
routeModal = function () {
  const me = rankOrder().findIndex(x => x.n === '') + 1,
    L = S.ropts || [],
    spots = fzSpots(L, S.map ? S.map.i : null),
    cards = L.map(
      (i, j) =>
        `<button class="scard fzc${S.rspec && S.rspec.i === i ? ' spec' : ''}" data-a="route${i}" data-fz="${j}"><span class="sh"><span class="fznr">${j + 1}</span><b>${MAPS[i].n}</b></span><span class="sv">${mapSum(MAPS[i])}</span>${typeof routeTag === 'function' ? routeTag(i) : ''}</button>`
    ).join('');
  return `<div class="smin fzwrap"><div class="reph"><h2>Nächstes Schlachtfeld</h2><button class="btn sm" data-a="rmap" title="Fenster schließen">✕</button></div><p class="note">${S.msg || ''}</p><div class="fzbox"><div class="fzleft">${fzMapSVG(L, spots)}<p class="fzleg"><span class="fzk1">⚑</span> dein Heer · <span class="fzk2">✕</span> zur Wahl · <span class="fzk3">●</span> Sieg · <span class="fzk4">●</span> Niederlage</p></div><div class="fzright">${cards}</div><svg class="fzlines" aria-hidden="true"></svg></div><details class="rfoe"><summary>Rangliste – du bist auf Platz ${me}</summary>${rankHTML()}</details></div>`;
};
/* Striche von den Karten zu den Kreuzen (nach dem Zeichnen, wenn es ein Layout gibt) */
function fzLines() {
  if (typeof document === 'undefined' || !document.querySelector) return;
  const box = document.querySelector('#routeM .fzbox');
  if (!box || !box.getBoundingClientRect) return;
  const ov = box.querySelector('.fzlines'),
    B = box.getBoundingClientRect();
  if (!ov || !B.width) return;
  const P = [];
  box.querySelectorAll('.fzc').forEach(c => {
    const j = c.dataset.fz,
      x = box.querySelector(`.fzx[data-fz="${j}"] .fzhit`);
    if (!x) return;
    const a = c.getBoundingClientRect(),
      b = x.getBoundingClientRect(),
      x1 = a.left - B.left,
      y1 = a.top - B.top + Math.min(22, a.height / 2),
      x2 = b.left - B.left + b.width / 2,
      y2 = b.top - B.top + b.height / 2,
      mx = (x1 + x2) / 2;
    P.push(`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" data-fz="${j}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3"/>`);
  });
  ov.setAttribute('viewBox', `0 0 ${B.width.toFixed(1)} ${B.height.toFixed(1)}`);
  ov.innerHTML = P.join('');
}
hookOn('render', () => {
  if (S && S.phase === 'route' && typeof requestAnimationFrame === 'function') requestAnimationFrame(fzLines);
});
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('resize', () => S && S.phase === 'route' && fzLines());
  /* Karte und Kreuz gemeinsam hervorheben */
  const hl = (e, on) => {
    const t = e.target && e.target.closest ? e.target.closest('#routeM [data-fz]') : null;
    if (!t) return;
    document.querySelectorAll(`#routeM [data-fz="${t.dataset.fz}"]`).forEach(x => x.classList.toggle('fzon', on));
  };
  document.addEventListener('pointerover', e => hl(e, true));
  document.addEventListener('pointerout', e => hl(e, false));
}
