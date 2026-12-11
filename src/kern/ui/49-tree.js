/* Autobattler · Einheitenbaum: Stufe 1 → 2 → 3 je Volk, im Menü und aus Draft/Bauen aufrufbar.
   Knoten: Name, eigene Fähigkeiten, nötige Steine; Lesezeichen markieren den Bauweg (zu bauen / baubar / im Heer).
   Rein lesend aus U (Einheiten), RECF (Rezepte) und dem Lager; eigener Zustand TREE, eigener Klick-Handler.
   Jeder Knoten zeigt die nötigen Steine: gefüllt = im Lager, hohl = fehlt, gold umrandet = steckt in einem Regiment des Heeres. */
const TREE = { f: '', sel: '', w: 0, lv: 1 };
/* Lesezeichen (Einheitentypen) – je Feldzug in S.marks; ohne Spiel nur für diese Sitzung */
const marks = () => (S ? (S.marks = S.marks || []) : (TREE.mk = TREE.mk || []));
/* Wie viele Regimenter des Typs beim Merken schon im Heer standen: das Lesezeichen gilt dann einem weiteren */
const markBase = () => (S ? (S.markBase = S.markBase || {}) : (TREE.mb = TREE.mb || {}));
const armyCount = t => (S && S.units ? S.units.filter(u => u.t === t).length : 0);
/* Zähler je Lesezeichen: wie viele Regimenter dieser Sorte vorgemerkt sind (Florens, 3.12.; ohne Eintrag 1) */
const MARKMAX = 9;
const markCnt = () => (S ? (S.markN = S.markN || {}) : (TREE.mn = TREE.mn || {}));
const markN = t => (marks().includes(t) ? Math.max(1, markCnt()[t] || 1) : 0);
/* Lesezeichen einer Sorte auf n setzen: 0 entfernt es, das erste merkt sich den Bestand im Heer */
function markSet(t, n) {
  const L = marks(),
    i = L.indexOf(t);
  n = Math.max(0, Math.min(MARKMAX, n));
  if (!n) {
    if (i >= 0) L.splice(i, 1);
    delete markBase()[t];
    delete markCnt()[t];
    return;
  }
  if (i < 0) {
    L.push(t);
    markBase()[t] = armyCount(t);
  }
  markCnt()[t] = n;
}
/* Lesezeichen-Band als Zeichnung (kein Emoji – sieht auf jedem Gerät gleich aus) */
const bmSVG = () => '<svg class="bmi" viewBox="0 0 10 14" aria-hidden="true"><path d="M1 0h8v14l-4-3.6-4 3.6z"/></svg>';
const TRH = 80; /* Zeilenhöhe eines Knotens */
/* Nötige Steine einer Einheit als Liste von Rohstoff-Kürzeln (Kombinationen: alle Steine beider Eltern) */
function treeNeed(t) {
  const T = U[t];
  if (T.par) return T.par.flatMap(treeNeed);
  if (T.cre) {
    const E = [...T.el].map(e => e.toUpperCase());
    if (E.length > 1) return E;
    const c = Object.keys(CREC)
      .find(k => CREC[k] === t)
      .slice(1);
    return c === '1' ? [E[0], 't', 't'] : c === '2' ? [E[0], 'k', 'k'] : [E[0], E[0], E[0]];
  }
  const k = Object.keys(RECF[T.fac] || {}).find(r => RECF[T.fac][r] === t);
  return k ? [...k] : [];
}
/* Bestand des eigenen Volkes: Regimenter je Typ und Steine je Rohstoff (Zähler, werden beim Planen verbraucht) */
function treeStock(f) {
  const A = {},
    L = {},
    mine = S && S.fac === f;
  if (mine) {
    (S.units || []).forEach(u => (A[u.t] = (A[u.t] || 0) + 1));
    (S.stash || []).forEach(st => st.type === 'st' && (L[st.k] = (L[st.k] || 0) + 1));
  }
  return { A, L, mine };
}
/* Bauplan einer Einheit, Eltern zuerst: [{t, s, miss}] mit s = 'army' (steht im Heer) | 'ready' (jetzt baubar) | 'todo'.
   Ein Regiment im Heer deckt seinen ganzen Teilbaum; Steine werden nur einmal vergeben. */
function treePlan(t, A, L) {
  if (A[t] > 0) return A[t]--, [{ t, s: 'army' }];
  if (U[t].par) {
    const ch = U[t].par.map(p => treePlan(p, A, L)),
      /* Stufe 2: der Nebenstein (19-nebenstein.js) gehört zum Kombinieren */
      nb = kombiNeben(t) ? U[t].neben : '',
      miss = {};
    if (nb && L[nb] > 0) L[nb]--;
    else if (nb) miss[nb] = 1;
    return [...ch.flat(), { t, s: ch.every(c => c[c.length - 1].s === 'army') && !miss[nb] ? 'ready' : 'todo', miss }];
  }
  const miss = {};
  treeNeed(t).forEach(k => (L[k] > 0 ? L[k]-- : (miss[k] = (miss[k] || 0) + 1)));
  return [{ t, s: Object.keys(miss).length ? 'todo' : 'ready', miss }];
}
/* Steine eines Knotens: [{k, s}] mit s = 'army' | 'have' | 'miss' (nur eigenes Volk, sonst ohne Abgleich) */
function treeStones(t) {
  const { A, L, mine } = treeStock(U[t].fac);
  const walk = x =>
    A[x] > 0
      ? (A[x]--, treeNeed(x).map(k => ({ k, s: 'army' })))
      : U[x].par
        ? [...U[x].par.flatMap(walk), ...(kombiNeben(x) ? [{ k: U[x].neben, s: mine && L[U[x].neben] > 0 && L[U[x].neben]-- ? 'have' : mine ? 'miss' : '' }] : [])]
        : treeNeed(x).map(k => ({ k, s: mine && L[k] > 0 && L[k]-- ? 'have' : mine ? 'miss' : '' }));
  return walk(t);
}
/* Eigene Fähigkeiten einer Einheit (ohne Grundarten wie Fernkampf, Reiterei, Disziplin, Kombi-Bonus, Nebenstein) */
const TRSKIP = /^(Kombi-Bonus|Fernkampf|Schuss|Disziplin|Plänkler|Reiterei|Nebenstein)/;
/* Im Knoten ist wenig Platz: von „Rolle Schützen“ bleibt nur „Schützen“ (das Wort „Rolle“ steht in der Einheitenkarte) */
const treeAb = t =>
  abilList(U[t])
    .map(([n]) => n)
    .filter(n => !TRSKIP.test(n))
    .map(n => n.replace(/^Rolle /, '').replace('Magier/Unterstützer', 'Magier'));
/* Lesezeichen des eigenen Volkes → Bauplan je Lesezeichen und Status je Einheitentyp im Baum */
function treeMarks(f) {
  const { A, L, mine } = treeStock(f);
  if (!mine) return { plans: [], st: {} };
  const MB = markBase(),
    plans = marks()
      .filter(t => U[t] && U[t].fac === f)
      .map(t => {
        /* schon vorhandene Regimenter zählen nicht für dieses Lesezeichen (weniger geworden: Basis mitziehen) */
        const base = (MB[t] = Math.min(MB[t] || 0, A[t] || 0)),
          n = markN(t),
          a = { ...A, [t]: (A[t] || 0) - base },
          l = { ...L },
          /* je vorgemerktem Regiment ein Plan; Heer und Steine werden dabei nur einmal vergeben */
          each = Array.from({ length: n }, () => treePlan(t, a, l)),
          got = each.filter(p => p[p.length - 1].s === 'army').length;
        return { t, base, n, got, ok: got === n, steps: each.flat() };
      }),
    rank = { ready: 3, todo: 2, army: 1 },
    st = {};
  plans.forEach(p => p.steps.forEach(x => (!st[x.t] || rank[x.s] > rank[st[x.t]]) && (st[x.t] = x.s)));
  Object.keys(A).forEach(t => st[t] || (st[t] = 'army'));
  return { plans, st };
}
/* Kurzüberblick der Lesezeichen (Draft und Bauen): Fortschritt, fehlende Steine, nächster Schritt */
/* Lesezeichen-Überblick (Draft und Truppen): je gemerkter Einheit eine Karte – Name und Fortschritt oben,
   darunter was fehlt (Rohstoffe als Marken) und der nächste Schritt (Florens, 3.12.: „wieder klarer“).
   Ohne Lesezeichen ein Hinweis, wie man eins setzt. */
function marksHTML() {
  if (!S || !S.fac) return '';
  const { plans } = treeMarks(S.fac);
  if (!plans.length) return '<span class="mk0">' + bmSVG() + ' Armeeliste leer – im Einheitenbaum eine Einheit auf die Armeeliste setzen, dann steht hier, was fehlt.</span>';
  return plans
    .map(({ t, base, n, got, ok, steps }) => {
      const miss = {};
      steps.forEach(x => Object.entries(x.miss || {}).forEach(([k, n]) => (miss[k] = (miss[k] || 0) + n)));
      const done = steps.filter(x => x.s === 'army').length,
        nx = steps.find(x => x.s === 'ready'),
        ms = Object.entries(miss);
      return `<span class="mk${ok ? ' ok' : nx ? ' go' : ''}"><span class="mkh"><b>${bmSVG()} ${n > 1 ? n + '× ' : ''}${U[t].n}</b>${base && !ok ? ` <small>(${base} im Heer, noch ${n > 1 ? n : 'eins'})</small>` : ''}<em class="mkp">${ok ? (n > 1 ? 'stehen im Heer ✓' : 'steht im Heer ✓') : n > 1 ? `${got}/${n} im Heer` : `${done}/${steps.length}`}</em></span>${
        ok
          ? ''
          : `${ms.length ? `<span class="mkm">fehlt: ${ms.map(([k, n]) => `<span class="mkr"><i style="--c:${RES[k].c}"></i>${n > 1 ? n + '× ' : ''}${RES[k].n}</span>`).join('')}</span>` : ''}${nx ? `<span class="mkn">➜ als Nächstes: <u>${U[nx.t].n}</u> ${U[nx.t].par ? 'kombinieren' : 'bauen'}</span>` : ''}`
      }</span>`;
    })
    .join('');
}
const treeDots = t =>
  `<span class="tdots">${treeStones(t)
    .map(o => `<span class="dot ${o.s}" style="--c:${RES[o.k].c}" title="${RES[o.k].n}"></span>`)
    .join('')}</span>`;
/* Kurzform für die Erklärung: „Eisen 1/2 · Pferde 1/1“ */
function treeStoneTxt(t) {
  /* seltene Einheit selbst: kein Rezept, entsteht nur mit Glück beim Bauen aus guten Steinen (18-rare.js) */
  if (U[t].rare && !RCV[t]) return 'Seltene Einheit: entsteht nur mit Glück beim Bauen aus Steinen höherer Güte.';
  const L = treeStones(t),
    g = {};
  L.forEach(o => ((g[o.k] = g[o.k] || { n: 0, ok: 0 }), g[o.k].n++, o.s !== 'miss' && g[o.k].ok++));
  const mine = L.some(o => o.s);
  return (
    'Nötige Steine: ' +
    Object.entries(g)
      .map(([k, v]) => (mine ? `${RES[k].n} ${v.ok}/${v.n}` : `${v.n}× ${RES[k].n}`))
      .join(' · ') +
    (mine && L.every(o => o.s !== 'miss') ? ' – alles da' : '') +
    (L.some(o => o.s === 'army') ? ' (Teile stecken schon in Regimentern deines Heeres)' : '')
  );
}
/* Seltene Einheiten und ihre Stränge (19-rare-combo.js) im Baum (Florens, 7.12.: „Aufnehmen."):
   sichtbar, sobald man die seltene Einheit besitzt oder einmal besessen hat (S.rkn, wächst mit, geht nie zurück). */
function treeRareKnown() {
  if (!S) return new Set();
  S.rkn = S.rkn || [];
  const kurz = t => (RCV[t] ? RCV[t].r : t);
  for (const u of S.units || []) if (U[u.t] && U[u.t].rare && !S.rkn.includes(kurz(u.t))) S.rkn.push(kurz(u.t));
  return new Set(S.rkn);
}
const treeSeen = (t, kn) => !U[t].rare || kn.has(RCV[t] ? RCV[t].r : t);
/* Reihenfolge je Spalte so wählen, dass sich wenige Linien kreuzen: von Stufe 3 rückwärts */
function treeCols(f) {
  const kn = treeRareKnown(),
    own = n => Object.keys(U).filter(t => U[t].fac === f && U[t].tier === n && !U[t].cre && !U[t].king && treeSeen(t, kn));
  const t3 = own(3),
    t2 = [],
    t1 = [];
  const add = (arr, t) => arr.includes(t) || arr.push(t);
  t3.forEach(t => U[t].par.forEach(p => add(t2, p)));
  own(2).forEach(t => add(t2, t));
  t2.forEach(t => U[t].par.forEach(p => add(t1, p)));
  const used = t1.length;
  own(1).forEach(t => add(t1, t));
  return { cols: [t1, t2, t3], used };
}
/* y-Lagen: Stufe 1 untereinander, darüber Mittelwert der Eltern, Überlappung nach unten schieben */
function treeLayout(f) {
  const { cols, used } = treeCols(f),
    y = {};
  cols[0].forEach((t, i) => (y[t] = i * TRH + (i >= used ? 26 : 0)));
  for (const c of [1, 2]) {
    let last = -TRH;
    for (const t of cols[c]) {
      const ps = U[t].par.map(p => y[p]);
      y[t] = Math.max(last + TRH, ps.reduce((a, b) => a + b, 0) / ps.length);
      last = y[t];
    }
  }
  return { cols, used, y };
}
/* Vorfahren und Nachkommen der gewählten Einheit */
function treeLine(t) {
  const on = new Set([t]);
  const up = x => (U[x].par || []).forEach(p => (on.add(p), up(p)));
  const kn = treeRareKnown(),
    down = x =>
    Object.keys(U).forEach(c => U[c].par && treeSeen(c, kn) && U[c].par.includes(x) && !on.has(c) && (on.add(c), down(c)));
  up(t);
  down(t);
  return on;
}
const TRBADGE = { army: '✓ im Heer', ready: 'baubar' };
const treeNode = (t, x, y, w, on, st, inl) => {
  const mk = markN(t),
    ab = treeAb(t),
    cls = `tnode${inl ? ' inl' : ''}${TREE.sel === t ? ' sel' : on && !on.has(t) ? ' dim' : ''}${mk ? ' mk' : ''}${st[t] ? ' s-' + st[t] : ''}`;
  return `<button class="${cls}" data-tu="${t}"${inl ? '' : ` style="left:${x}px;top:${y}px;width:${w}px"`}><span class="ti">${tokSVG(t, 0, 1, '')}</span><span class="tt"><span class="tn">${mk ? bmSVG() + (mk > 1 ? `<b class="tnc">${mk}×</b> ` : ' ') : ''}${U[t].n}</span>${ab.length ? `<span class="tab">${ab.join(' · ')}</span>` : ''}${treeDots(t)}</span>${TRBADGE[st[t]] ? `<span class="tbg">${TRBADGE[st[t]]}</span>` : ''}${RES[kombiStein(t)] ? `<span class="tel" title="braucht ${kombiSteinTxt(t)}">${gemSVG({ type: 'st', k: kombiStein(t), q: 1 })}</span>` : ''}</button>`;
};
function treeMain(f, W) {
  const { cols, used, y } = treeLayout(f),
    gap = W < 420 ? 18 : 34,
    w = Math.floor((W - 2 * gap) / 3),
    X = [0, w + gap, 2 * (w + gap)],
    on = TREE.sel && U[TREE.sel] && !U[TREE.sel].cre ? treeLine(TREE.sel) : null,
    { plans, st } = treeMarks(f),
    path = new Set(plans.flatMap(p => p.steps.map(x => x.t))),
    H = Math.max(...Object.values(y)) + TRH;
  let lines = '',
    nodes = '';
  cols.forEach((col, c) =>
    col.forEach(t => {
      nodes += treeNode(t, X[c], y[t], w, on, st);
      if (!c) return;
      for (const p of U[t].par) {
        const x0 = X[c - 1] + w,
          y0 = y[p] + 36,
          x1 = X[c],
          y1 = y[t] + 36,
          m = (x0 + x1) / 2,
          hi = on && on.has(p) && on.has(t),
          pm = !on && path.has(p) && path.has(t);
        lines += `<path d="M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}" class="${hi ? 'hi' : on ? 'lo' : pm ? 'pm' : ''}"/>`;
      }
    })
  );
  const sep =
    used < cols[0].length
      ? `<div class="tsep" style="top:${used * TRH}px;width:${w}px">ohne Kombination</div>`
      : '';
  return `<div class="thead"><span style="width:${w}px">Stufe 1 · Steine</span><span style="width:${w}px">Stufe 2</span><span style="width:${w}px">Stufe 3</span></div><div class="tmap" style="height:${H}px"><svg width="${W}" height="${H}">${lines}</svg>${nodes}${sep}</div>`;
}
/* Werte einer Einheit für den Baum: Stufe 1 = Grundwerte + Fähigkeiten (Namen), Stufe 2 = Grundwerte + Fähigkeiten ausführlich */
function treeStats(t, lv) {
  const B = U[t],
    c = CL[B.cls],
    sg = isSingle(t),
    cell = (k, v) => `<span><small>${k}</small><b>${String(v).replace('.', ',')}</b></span>`,
    fm = FM[fmOf(t)],
    vals =
      (sg ? cell('Einzelkämpfer', '1') : cell('Mann', B.tr)) +
      cell('LP', B.hp) +
      cell('Angr.', B.atk) +
      cell('Rüst.', B.arm) +
      cell('Init.', B.ini) +
      cell('Tempo', B.spd) +
      cell(B.rng ? 'Fernk.' : B.line ? 'Schuss' : 'Kampf', B.rng ? B.rng * 10 : B.line ? B.line * 10 : 'Nah') +
      (fm ? cell('Formation', fm.n) : '') +
      cell('Wert', B.val || 1),
    L = abilList(B);
  const ab =
    lv === 2
      ? `${[B.dx, B.d].filter(Boolean).length ? `<p class="abd">${[B.dx, B.d].filter(Boolean).join(' ')}</p>` : ''}${L.map(([n, x]) => `<p><b>${n}</b>${x ? ' – ' + x : ''}</p>`).join('') || '<p>—</p>'}${fm && fmOf(t) !== 'line' ? `<p><b>${fm.n}</b> – ${fm.d}</p>` : ''}<p class="note">${c.n} · Größe ${fmt(c.r)} · Sicht ${(B.vis || 2) * 10} · Wattiefe ${c.wd > 9 ? 'unbegrenzt' : fmt(c.wd)} · Wald ×${fmt(c.fo)} · Sumpf ×${fmt(c.sw)}</p>`
      : `<div class="abl kurz">${L.map(([n]) => `<b>${n}</b>`).join('') || '<span>—</span>'}</div>`;
  return `<div class="statb tstat">${vals}</div>${ab}`;
}
/* Erklärung zur gewählten Einheit: Werte (zwei Stufen), Rezept bzw. Eltern, was daraus wird, Lesezeichen */
function treeInfo(f) {
  const t = TREE.sel,
    T = U[t];
  if (!T || T.fac !== f)
    return '';
  const rec = Object.entries(RECF[f] || {})
    .filter(([, v]) => v === t)
    .map(([k]) => [...k].map(c => RES[c].n).join(' + '));
  const kn = treeRareKnown(),
    kids = Object.keys(U).filter(c => U[c].par && treeSeen(c, kn) && U[c].par.includes(t));
  const from = T.par
    ? 'Aus ' + T.par.map(p => U[p].n).join(' + ')
    : T.cre
      ? 'Elementarwesen (' + [...T.el].map(e => RES[e.toUpperCase()].n).join(' + ') + ')'
      : rec.length
        ? 'Rezept: ' + rec.join(' oder ')
        : '';
  const to = kids.length
    ? ' · Wird zu: ' + kids.map(c => `${U[c].n} (${prU('mit', U[c].par.find(p => p !== t))})`).join(', ')
    : '';
  const mk = markN(t),
    lv = TREE.lv;
  return `<div class="tinf"><div class="tinh"><span class="ti">${tokSVG(t, 0, 1, '')}</span><div><strong>${T.n}</strong> <span class="tag">Stufe ${T.tier}</span><p>${from}${to}</p><p>${treeStoneTxt(t)}</p>${typeof bpNeed === 'function' && S && S.fac === f ? bpNeed(t) : RES[kombiStein(t)] ? `<em class="bpn">braucht ${kombiSteinTxt(t)}</em>` : ''}</div>${
    mk
      ? `<span class="bmcnt" role="group" aria-label="Armeeliste: ${mk} vorgemerkt"><button class="btn" data-tc="${t}:${mk - 1}" aria-label="eins weniger">−</button><span class="bmn">${bmSVG()} <b>${mk}×</b> auf der Liste</span><button class="btn" data-tc="${t}:${mk + 1}"${mk >= MARKMAX ? ' disabled' : ''} aria-label="eins mehr">+</button></span>`
      : `<button class="btn bmbtn" data-tb="${t}">${bmSVG()} ${S && S.fac === f && armyCount(t) ? 'Noch eins auf die Armeeliste' : 'Auf die Armeeliste'}</button>`
  }</div><div class="tlv"><button class="btn sm${lv === 1 ? ' on' : ''}" data-tl="1">Kurz</button><button class="btn sm${lv === 2 ? ' on' : ''}" data-tl="2">Ausführlich</button><button class="btn sm${lv === 0 ? ' on' : ''}" data-tl="0">Zu</button></div>${lv ? treeStats(t, lv) : ''}</div>`;
}
/* Einheitentypen, die auf dem Weg zu einem Lesezeichen noch gebaut werden müssen (für die Bau-Optionen) */
const markPath = () =>
  new Set(
    S && S.fac
      ? treeMarks(S.fac).plans.flatMap(p => p.steps.filter(x => x.s !== 'army').map(x => x.t))
      : []
  );
/* Fehlende Steine aller gemerkten Einheiten des eigenen Volkes: [{t, miss: {k: n}}] (markiert passende Steine im Pack) */
function markNeeds() {
  if (!S || !S.fac) return [];
  return treeMarks(S.fac).plans.map(({ t, steps }) => {
    const miss = {};
    steps.forEach(x => Object.entries(x.miss || {}).forEach(([k, n]) => (miss[k] = (miss[k] || 0) + n)));
    return { t, miss };
  });
}
function treeRender() {
  const box = $('tree');
  if (!box || !$('treeD').open) return;
  const f = TREE.f || (S && S.fac) || FK[0],
    W = Math.max(270, box.clientWidth || 320);
  TREE.f = f;
  TREE.w = W;
  box.innerHTML =
    `<div class="ttabs">${FK.map(k => `<button class="btn${k === f ? ' on' : ''}" data-tf="${k}">${FAC[k].n}</button>`).join('')}</div>` +
    (S && S.fac === f
      ? `<p class="tleg"><span class="dot have" style="--c:var(--ink)"></span> im Lager <span class="dot miss" style="--c:var(--ink)"></span> fehlt <span class="dot army" style="--c:var(--ink)"></span> steckt in einem Regiment · <span class="tlg s-todo">zu bauen</span> <span class="tlg s-ready">baubar</span> <span class="tlg s-army">im Heer</span></p><div class="marks tmarks">${marksHTML()}</div>`
      : '') +
    `<div id="tinfo">${treeInfo(f)}</div>` +
    treeMain(f, W);
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  $('treeD').addEventListener('toggle', treeRender);
  /* Einheitenbaum direkt aus Draft und Bauen öffnen */
  regAct({
    treeOpen: () => {
      document.body.classList.add('menuOn');
      $('treeD').open = true;
      TREE.f = S.fac || TREE.f;
      hookEmit('menu');
      setTimeout(() => $('treeD').scrollIntoView({ block: 'start' }), 30);
    }
  });
  hookOn('menu', treeRender);
  /* Lesezeichen-Überblick auch beim Bauen (nach dem Draft) */
  hookOn('render', () => {
    const m = $('marks2');
    if (!m || !m.parentNode) return;
    const off = !S || !S.fac || S.step === 'draft'; /* im Draft steht beides schon oben */
    m.parentNode.style.display = off ? 'none' : '';
    if (!off) m.innerHTML = marksHTML();
  });
  $('tree').addEventListener('click', e => {
    const b = e.target.closest('[data-tf],[data-tu],[data-tb],[data-tc],[data-tl]');
    if (!b) return;
    if (b.dataset.tb || b.dataset.tc) {
      /* Merken (1) oder Zähler −/+ („Typ:Anzahl“, 0 entfernt das Lesezeichen) */
      const [t, n] = b.dataset.tc ? b.dataset.tc.split(':') : [b.dataset.tb, 1];
      markSet(t, +n);
      if (S && S.fac) render();
    } else if (b.dataset.tl) TREE.lv = +b.dataset.tl;
    else if (b.dataset.tf) {
      TREE.f = b.dataset.tf;
      TREE.sel = '';
    } else TREE.sel = TREE.sel === b.dataset.tu ? '' : b.dataset.tu;
    const sy = window.scrollY;
    treeRender();
    window.scrollTo(0, sy);
  });
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(() => {
      const w = $('tree').clientWidth;
      if (w && Math.abs(w - TREE.w) > 4) treeRender();
    }).observe($('tree'));
}
