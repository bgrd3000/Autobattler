/* Autobattler · Feldzugskarte (Florens, 3.12., 08:14: „Karte auf einer Seite, andere Seite zeigt die Schlachten, mit
   Belohnung, und einem Strich, der zu einem Kreuz auf der Karte führt, wo die Schlacht stattfindet“; Multiple-Choice:
   feste Weltkarte, bisheriger Weg mit Siegen/Niederlagen, ersetzt das Kartenwahl-Fenster. 08:38: „Die Karte sollte ein
   Ausschnitt der Weltkarte sein. Dann aber viel viel detailreicher!“). Doc: claude/feldzugkarte.md
   - Die Welt selbst (Land, Flüsse, Orte, gemaltes Bild) steht in 42-weltkarte.js.
   - fzPos(i): fester Ort jedes Schlachtfelds MAPS[i] in seiner Landschaft (aus der Nummer gewürfelt, nie im Wasser).
   - fzView: Ausschnitt um Standort, Kreuze und die letzten Schlachten (Hochformat, mindestens FZQ.min breit). Das Bild
     darunter malt 42-kartenbild.js (fein und bewegt, Florens 09:07); Namen, Weg, Kreuze liegen als SVG darüber.
   - Weg: S.fzk = [{ i, out, r }] je geschlagener Schlacht (Haken 'battle'); gestrichelt, Sieg/Niederlage als Punkte.
   - routeModal (42-panels.js) wird ersetzt: links die Karte, rechts die Schlachtfelder der Wahl als Karten (Schilder aus
     ROUTETAGS, also auch die Beute je Schlachtfeld). Ein Strich führt von jeder Karte zu ihrem Kreuz (fzLines, nach jedem
     Zeichnen und bei Größenänderung). Kreuz und Karte wählen beide das Feld.
   - Ohne gemaltes Bild (Tests, solange es im Leerlauf entsteht) zeigt die Karte das grobe Raster aus fzLand. */

/* gap: Mindestabstand der Kreuze untereinander und zum Standort (Weltmaß); min: kleinste Breite des Ausschnitts;
   pad: Rand um die gezeigten Punkte; back: so viele frühere Schlachten bleiben im Ausschnitt */
const FZQ = { gap: 5, min: 24, pad: 5, back: 2 };
const FZDECO = { winter: 'berg', herbst: 'baum', heide: 'schilf', '': 'baum', bluete: 'blume', steppe: 'gras', wueste: 'duene', asche: 'vulkan' };
/* Ersatzkarte ohne Canvas: grobes Raster, je Zeile gleichfarbige Zellen zusammengefasst, einmal gerechnet */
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
  for (const k in FZDECO) {
    const [sx, sy] = WELT.seed[k][0];
    for (let j = 0; j < 9; j++) {
      const x = sx + (fzHash(k.length, j, 1) - 0.5) * 22,
        y = sy + (fzHash(k.length, j, 2) - 0.5) * 14;
      if (x < 2 || x > WELT.w - 2 || y < 2 || y > WELT.h - 2 || fzBio(x, y) !== k) continue;
      D.push(fzDeco(FZDECO[k], x, y));
    }
    T.push(`<text x="${sx}" y="${sy + (k === 'winter' ? 5 : 6.5)}" class="fzn">${fzReich(k)}</text>`);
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
    const B = fzBioM(x, y);
    if (x > 4 && x < WELT.w - 4 && y > 4 && y < WELT.h - 4 && B.k === k && (B.m > 0.8 || t > 18) && !fzWasser(x, y, 0.6)) {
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
      x = Math.min(WELT.w - 4, Math.max(4, x + Math.cos(a) * FZQ.gap * 0.7));
      y = Math.min(WELT.h - 4, Math.max(4, y + Math.sin(a) * FZQ.gap * 0.7));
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
/* Ausschnitt: alle wichtigen Punkte, Hochformat wie die Welt, innerhalb der Welt */
function fzView(P) {
  const xs = P.map(p => p[0]),
    ys = P.map(p => p[1]);
  let x0 = Math.min(...xs) - FZQ.pad,
    x1 = Math.max(...xs) + FZQ.pad,
    y0 = Math.min(...ys) - FZQ.pad,
    y1 = Math.max(...ys) + FZQ.pad;
  const ar = WELT.h / WELT.w;
  let w = Math.max(FZQ.min, x1 - x0, (y1 - y0) / ar);
  w = Math.min(w, WELT.w);
  const h = w * ar,
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    x = Math.min(WELT.w - w, Math.max(0, cx - w / 2)),
    y = Math.min(WELT.h - h, Math.max(0, cy - h / 2));
  return { x, y, w, h };
}
const f1 = v => v.toFixed(2);
/* Name eines Landes auf der Karte (WELT.reich), sonst der Landschaft */
/* Haken: FZLAYER – weitere SVG-Ebenen über dem Bild (z. B. Heere, 42-welt-bild.js), Aufruf mit { V, s, tr, f1, fs };
   FZREGSUB – zweite Zeile unter dem Namen eines Reichs (Herr, Halt) */
const FZLAYER = [],
  FZREGSUB = [],
  /* FZHIDE – Ortsnamen an diesem Weltpunkt nicht zeigen (Nebel) */
  FZHIDE = [];
const fzReich = k => (WELT.reich && WELT.reich[k]) || bioName(k);
/* Kreuze, die im gewählten Ausschnitt einander (oder den Standort) berühren würden, sanft auseinanderschieben */
function fzApart(P, cur, d, V) {
  for (let it = 0; it < 30; it++) {
    let moved = false;
    for (let a = 0; a < P.length; a++) {
      const O = [...P.filter((_, b) => b !== a), ...(cur ? [cur] : [])];
      for (const q of O) {
        const dx = P[a][0] - q[0],
          dy = P[a][1] - q[1],
          L = Math.hypot(dx, dy) || 0.01;
        if (L < d) {
          const k = (d - L) / 2 + 0.05;
          P[a][0] = Math.min(V.x + V.w - d / 2, Math.max(V.x + d / 2, P[a][0] + (dx / L) * k));
          P[a][1] = Math.min(V.y + V.h - d / 2, Math.max(V.y + d / 2, P[a][1] + (dy / L) * k + (L < 0.02 ? k : 0)));
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return P;
}
/* Landkarte als SVG: Ausschnitt mit Bild, Namen, Weg, Standort, Kreuzen (nummeriert) */
function fzMapSVG(opts, spots) {
  const W = S.fzk || [],
    pts = W.map(w => fzPos(w.i)),
    cur = S.map ? fzPos(S.map.i) : null,
    V = fzView([...(cur ? [cur] : []), ...spots, ...pts.slice(-FZQ.back)].concat(cur || spots.length ? [] : [[35, 50]])),
    s = V.w / WELT.w /* Zeichen gleich groß, egal wie nah */,
    spread = fzApart(spots, cur, 2 * 3.6 * s * 1.15, V) /* verschiebt spots selbst */,
    /* Reihenfolge von oben nach unten wie die Karten rechts – so kreuzen sich die Striche nicht */
    ord = spots.map((p, j) => j).sort((a, b) => spots[a][1] - spots[b][1]),
    sorted = (opts.splice(0, opts.length, ...ord.map(j => opts[j])), spots.splice(0, spots.length, ...ord.map(j => spots[j]))),
    fs = V.w * 0.042,
    /* mit Canvas: das Kartenbild malt 42-kartenbild.js darunter (fein, bewegt); sonst grobes Raster im SVG */
    url = typeof kbOk === 'function' && kbOk(),
    land = url ? '' : fzLand(),
    inV = (x, y, m = 0) => x > V.x - m && x < V.x + V.w + m && y > V.y - m && y < V.y + V.h + m,
    /* Namen nicht unter Kreuzen, Standort und Rand */
    busy = [...spots, ...(cur ? [cur] : [])],
    lw = t => t.length * fs * 0.55,
    free = (x, y, t) => x - lw(t) / 2 > V.x + 0.5 && x + lw(t) / 2 < V.x + V.w - 0.5 && y > V.y + fs && y < V.y + V.h - 0.5 && !busy.some(p => Math.abs(p[0] - x) < lw(t) / 2 + 1.6 * s * 2 && Math.abs(p[1] - y) < 2.2 * s * 2 + fs),
    RB = [] /* Plätze der Landschaftsnamen */,
    orte = () =>
      url
      ? fzOrte()
          .filter(o => !FZHIDE.some(f => f(o.x, o.y)) && free(o.x, o.y + fs * 1.5, o.n) && !RB.some(b => Math.abs(b[0] - o.x) < b[2] + lw(o.n) / 2 && o.y + fs * 1.5 - b[1] > -fs * 1.6 && o.y + fs * 1.5 - b[1] < fs * 1.6 + (b[3] || 0)))
          .map(o => `<text x="${f1(o.x)}" y="${f1(o.y + fs * 1.5)}" class="fzort${o.t === 'burg' ? ' b' : ''}" style="font-size:${f1(fs)}px">${o.n}</text>`)
          .join('')
      : '',
    reg = url
      ? Object.keys(FZDECO)
          .map(k => {
            /* Name der Landschaft: an ihrem Kern, sonst am Rand des Ausschnitts, wo sie liegt */
            let [x, y] = WELT.seed[k][0];
            if (!inV(x, y, -V.w * 0.1)) {
              let best = null;
              for (let gy = 0.2; gy < 1; gy += 0.2)
                for (let gx = 0.25; gx < 1; gx += 0.25) {
                  const px = V.x + V.w * gx,
                    py = V.y + V.h * gy;
                  if (fzBio(px, py) === k && (!best || Math.hypot(px - x, py - y) < Math.hypot(best[0] - x, best[1] - y))) best = [px, py];
                }
              if (!best) return '';
              [x, y] = best;
            }
            /* ganz im Bild */
            const hw = fzReich(k).length * fs * 0.95 * 0.5;
            x = Math.min(V.x + V.w - hw - 0.5, Math.max(V.x + hw + 0.5, x));
            /* nicht unter einem Kreuz oder dem Standort: etwas darüber oder darunter */
            const sub = FZREGSUB.map(f => f(k)).filter(Boolean).join(' · '),
              hh = sub ? fs * 1.25 : 0 /* zweite Zeile */,
              ok = yy =>
                !busy.some(p => Math.abs(p[0] - x) < hw + 1.6 * s * 2 && p[1] - yy > -(2.2 * s * 2 + fs + hh) && p[1] - yy < 2.2 * s * 2 + fs) &&
                !RB.some(b => Math.abs(b[0] - x) < b[2] + hw && yy - b[1] > -(fs * 1.6 + hh) && yy - b[1] < fs * 1.6 + (b[3] || 0));
            const yy = [y, y + fs * 2.2, y - fs * 2.2, y + fs * 4, y - fs * 4, y + fs * 6].find(ok);
            if (yy == null) return '';
            y = yy;
            RB.push([x, y, hw, hh]);
            return `<text x="${f1(x)}" y="${f1(y)}" class="fzreg" style="font-size:${f1(fs * 1.35)}px">${fzReich(k)}</text>${sub ? `<text x="${f1(x)}" y="${f1(y + fs * 1.25)}" class="fzreg2" style="font-size:${f1(fs * 0.9)}px">${sub}</text>` : ''}`;
          })
          .join('')
      : '',
    path = pts.length > 1 ? `<polyline points="${pts.map(p => p.map(f1).join(',')).join(' ')}" class="fzweg" vector-effect="non-scaling-stroke"/>` : '',
    tr = (x, y) => `translate(${f1(x)} ${f1(y)}) scale(${f1(s)})`,
    marks = W.map((w, j) => {
      const [x, y] = pts[j];
      return w.out === 'win'
        ? `<g class="fzw" transform="${tr(x, y)}"><title>Schlacht ${w.r}: Sieg</title><circle r="1.5"/><path d="M-0.8 -0.8L0.8 0.8M0.8 -0.8L-0.8 0.8"/></g>`
        : `<g class="fzl" transform="${tr(x, y)}"><title>Schlacht ${w.r}: Niederlage</title><circle r="1.3"/><path d="M-0.6 -0.6L0.6 0.6M0.6 -0.6L-0.6 0.6"/></g>`;
    }).join(''),
    here = cur ? `<g class="fzhier" transform="${tr(cur[0], cur[1])}"><title>Hier steht dein Heer</title><path d="M0 0V-6" /><path d="M0 -6L4 -4.8L0 -3.6Z" class="fzfahne"/></g>` : '',
    X = opts
      .map((i, j) => {
        const [x, y] = spots[j],
          sp = S.rspec && S.rspec.i === i ? ' spec' : '';
        return `<g class="fzx${sp}" data-a="route${i}" data-fz="${j}" transform="${tr(x, y)}"><title>${MAPS[i].n}</title><circle r="3.6" class="fzhit"/><path d="M-2 -2L2 2M2 -2L-2 2"/><text x="2.6" y="-1.8">${j + 1}</text></g>`;
      })
      .join(''),
    /* gepunktete Marschwege vom Standort zu den Kreuzen */
    go = cur ? spots.map(p => `<line x1="${f1(cur[0])}" y1="${f1(cur[1])}" x2="${f1(p[0])}" y2="${f1(p[1])}" class="fzgo" vector-effect="non-scaling-stroke"/>`).join('') : '',
    vb = `${f1(V.x)} ${f1(V.y)} ${f1(V.w)} ${f1(V.h)}`;
  return {
    map: `<div class="fzkarte">${url ? `<canvas class="fzcv" data-v="${vb}" data-cur="${cur ? cur.map(f1).join(',') : ''}" aria-hidden="true"></canvas>` : ''}<svg class="fzmap${url ? ' over' : ''}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Feldzugskarte">${land}${url ? '' : `<rect x="0" y="0" width="${WELT.w}" height="${WELT.h}" class="fzpap"/>`}${reg}${orte()}${FZLAYER.map(f => f({ V, s, tr, f1, fs })).join('')}${path}${go}${marks}${here}${X}</svg></div>`
  };
}
/* Kartenwahl: Karte links, Schlachtfelder rechts */
routeModal = function () {
  const me = rankOrder().findIndex(x => x.n === '') + 1,
    L = (S.ropts || []).slice() /* Kopie: fzMapSVG ordnet sie nach der Lage auf der Karte */,
    spots = fzSpots(L, S.map ? S.map.i : null),
    M = fzMapSVG(L, spots),
    cards = L.map(
      (i, j) =>
        `<button class="scard fzc${S.rspec && S.rspec.i === i ? ' spec' : ''}" data-a="route${i}" data-fz="${j}" title="${MAPS[i].d || ''}"><span class="sh"><span class="fznr">${j + 1}</span><b>${MAPS[i].n}</b></span><span class="sv">${mapSum(MAPS[i])}</span>${typeof routeTag === 'function' ? routeTag(i) : ''}</button>`
    ).join('');
  return `<div class="smin fzwrap"><div class="reph"><h2>Nächstes Schlachtfeld</h2><button class="btn sm" data-a="rmap" title="Fenster schließen">✕</button></div><p class="note">${S.msg || ''}</p><div class="fzbox${S.fzGross ? ' gross' : ''}"><div class="fzleft">${M.map.replace('<div class="fzkarte">', `<div class="fzkarte"><button class="fzgr" data-a="fzGross" title="${S.fzGross ? 'Karte verkleinern' : 'Karte groß zeigen'}" aria-label="${S.fzGross ? 'Karte verkleinern' : 'Karte groß zeigen'}">${S.fzGross ? '✕' : '⤢'}</button>`)}<div class="fzunter"><p class="fzleg"><span class="fzk1">⚑</span> dein Heer<br><span class="fzk2">✕</span> zur Wahl<br><span class="fzk3">●</span> Sieg<br><span class="fzk4">●</span> Niederlage</p></div></div><div class="fzright">${cards}</div><svg class="fzlines" aria-hidden="true"></svg></div><details class="rfoe"><summary>Rangliste – du bist auf Platz ${me}</summary>${rankHTML()}</details></div>`;
};
/* Striche von den Karten zu den Kreuzen (nach dem Zeichnen, wenn es ein Layout gibt) */
function fzLines() {
  if (typeof document === 'undefined' || !document.querySelector) return;
  const box = document.querySelector('#routeM .fzbox');
  if (!box || !box.getBoundingClientRect) return;
  const ov = box.querySelector('.fzlines'),
    B = box.getBoundingClientRect();
  if (!ov || !B.width) return;
  const P = [],
    mp = box.querySelector('.fzmap'),
    MR = mp && mp.getBoundingClientRect ? mp.getBoundingClientRect() : null,
    /* senkrechte Bahn in der Lücke zwischen Karte und Liste: die Striche laufen nicht über Legende und Übersicht */
    gapX = MR ? MR.right - B.left + 5 : 0,
    /* schmaler Schirm: Karte oben, Liste darunter – die Striche laufen links in einer Bahn neben der Liste hoch */
    c0 = box.querySelector('.fzc'),
    stack = !!(MR && c0 && c0.getBoundingClientRect().top >= MR.bottom - 2);
  if (box.classList && box.classList.contains('gross')) {
    if (ov) ov.innerHTML = '';
    /* groß: einmal zum eigenen Heer scrollen */
    const L = box.querySelector('.fzleft'),
      h = box.querySelector('.fzhier');
    if (L && h && h.getBoundingClientRect && !L.dataset.sc) {
      const r = h.getBoundingClientRect(),
        q = L.getBoundingClientRect();
      L.scrollLeft += r.left - q.left - q.width / 2;
      L.scrollTop += r.top - q.top - q.height / 2;
      L.dataset.sc = 1;
    }
    return;
  }
  box.querySelectorAll('.fzc').forEach((c, n) => {
    const j = c.dataset.fz,
      x = box.querySelector(`.fzx[data-fz="${j}"] .fzhit`);
    if (!x) return;
    const a = c.getBoundingClientRect(),
      b = x.getBoundingClientRect(),
      x1 = a.left - B.left,
      y1 = a.top - B.top + Math.min(22, a.height / 2),
      x2 = b.left - B.left + b.width / 2,
      y2 = b.top - B.top + b.height / 2,
      /* Eintritt in die Karte auf Höhe des Kreuzes, aber höchstens bis zu ihrem Rand */
      ye = MR ? Math.min(MR.bottom - B.top - 6, Math.max(MR.top - B.top + 6, y2)) : y2,
      gx = Math.max(gapX, 0) + n * 4,
      r = Math.min(8, Math.abs(y1 - ye) / 2);
    const lx = 3 + n * 4 /* Bahn im linken Rand */,
      d = !MR
      ? `M${x1} ${y1}L${x2} ${y2}`
      : stack
      ? `M${x1.toFixed(1)} ${y1.toFixed(1)}H${lx}V${y2.toFixed(1)}H${x2.toFixed(1)}`
      : `M${x1.toFixed(1)} ${y1.toFixed(1)}H${(gx + r).toFixed(1)}Q${gx.toFixed(1)} ${y1.toFixed(1)} ${gx.toFixed(1)} ${(y1 + Math.sign(ye - y1) * r).toFixed(1)}V${(ye - Math.sign(ye - y1) * r).toFixed(1)}Q${gx.toFixed(1)} ${ye.toFixed(1)} ${(gx - r).toFixed(1)} ${ye.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    P.push(`<path d="${d}" data-fz="${j}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3"/>`);
  });
  ov.setAttribute('viewBox', `0 0 ${B.width.toFixed(1)} ${B.height.toFixed(1)}`);
  ov.innerHTML = P.join('');
}
hookOn('render', () => {
  if (S && S.phase === 'route' && typeof requestAnimationFrame === 'function') requestAnimationFrame(fzLines);
  if (S && S.phase === 'route' && typeof kbStart === 'function') kbStart();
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
/* zu kleine Karte (Florens, 3.12., 13:03): Knopf ⤢ zeigt die Karte bildschirmgroß; Kreuze wählen dort wie sonst */
regAct({
  fzGross: () => {
    S.fzGross = !S.fzGross;
  }
});
hookOn('round', () => {
  if (S) S.fzGross = false;
});
