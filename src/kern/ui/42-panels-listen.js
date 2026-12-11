/* Autobattler · Teil von 42-panels.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
/* Gegner im Draft: alle Heere mit Volk, Bilanz, Schwerpunkt – ab dem zweiten Pack eine Einschätzung,
   was sie aus ihren bisher gezogenen Steinen bauen könnten (nur aus dem, was sie gezogen haben, nicht aus ihrem Lager) */
function foeGuess(a) {
  const R = RECF[a.fac] || {},
    col = a.col || {},
    cand = Object.entries(R)
      .filter(([k]) => [...new Set(k)].every(c => (col[c] || 0) >= [...k].filter(x => x === c).length))
      .map(([k, t]) => ({ t, v: (U[t].val || 1) + (a.plan && k.includes(a.plan) ? 1.5 : 0) + [...k].reduce((s, c) => s + Math.min(3, col[c] || 0) * 0.2, 0) }))
      .sort((x, y) => y.v - x.v),
    seen = new Set(),
    now = cand.filter(x => !seen.has(x.t) && seen.add(x.t)).slice(0, 4).map(x => x.t),
    later = Object.keys(U)
      .filter(t => U[t].fac === a.fac && U[t].tier === 2 && U[t].par && U[t].par.every(p => cand.some(c => c.t === p)))
      .slice(0, 2),
    roles = {};
  now.forEach(t => (roles[roleG(t)] = (roles[roleG(t)] || 0) + 1));
  const lean = Object.entries(roles).sort((x, y) => y[1] - x[1])[0],
    LN = { linie: 'starke Linie', fern: 'viel Fernkampf', reiter: 'Reiterei', spezial: 'Spezialisten' },
    rare = ESR.reduce((s, k) => s + (col[k] || 0), 0),
    el = ESK.reduce((s, k) => s + (col[k] || 0), 0);
  return { now, later, lean: lean && lean[1] >= 2 ? LN[lean[0]] : '', rare, el };
}
function foesHTML() {
  const early = S.dr.p < 1 && S.round <= 1,
    rows = S.ai
      .map(a => {
        const t = S.tab[a.n] || { w: 0, l: 0 },
          next = S.opp && a.n === S.opp.n,
          known = a.col && Object.keys(a.col).length,
          g = known ? foeGuess(a) : null;
        return `<div class="foe${next ? ' next' : ''}"><div class="foeh"><b>${esc(a.n)}</b> <span class="tag">${a.fac ? FAC[a.fac].n : '?'}</span>${next ? ' <span class="tag nx">nächster Gegner</span>' : ''}<span class="foer">${t.w}:${t.l}</span></div>${
          known
            ? `<p>Sammelt ${a.plan ? '<b>' + RES[a.plan].n + '</b>' : 'noch ohne Schwerpunkt'}${g.el || g.rare ? ` · Element-Steine: ${g.el}${g.rare ? `, davon <b>${g.rare} selten</b>` : ''}` : ''}</p>` +
              (early
                ? '<p class="note">Einschätzung nach dem ersten Pack.</p>'
                : `<p>Könnte bauen: ${g.now.length ? g.now.map(x => '<b>' + U[x].n + '</b>').join(', ') : 'noch nichts Klares'}${g.later.length ? ` · später: ${g.later.map(x => U[x].n).join(', ')}` : ''}${g.lean ? ` · Tendenz: ${g.lean}` : ''}</p>`) +
              (next && a.rp && a.rp.length ? `<p class="note">Diese Runde genommen: ${a.rp.map(itName).join(', ')}</p>` : '')
            : '<p class="note">Ein Mensch – was er zieht, siehst du nur an den Packs, die zu dir kommen.</p>'
        }</div>`;
      })
      .join('');
  return `<details class="radar foes"${early ? '' : ' open'}><summary>Gegner im Überblick</summary><p class="note">Nach deinem Pick gibst du dieses Pack <b>${prName('an', giveTo(), 'a')}</b> und bekommst das nächste <b>${prName('von', getFrom())}</b> (Pack 1 links, Pack 2 rechts).</p>${rows}</details>`;
}
/* Rangliste aller fünf Heere zwischen den Schlachten */
function rankHTML() {
  const L = rankOrder();
  const du = S.mp
    ? (S.mpLog || [])
        .map(
          l =>
            `<p class="note">Andere Schlacht: ${esc(mpSeatN(l.a))} ${esc(prName('gegen', mpSeatN(l.b)))} – ${{ win: `${esc(mpSeatN(l.a))} siegt`, loss: `${esc(mpSeatN(l.b))} siegt` }[l.out]}.</p>`
        )
        .join('')
    : (S.duels || [])
        .map(
          d =>
            `<p class="note">Andere Schlacht: ${d.a} gegen ${d.b} – ${{ win: `${d.a} siegt`, loss: `${d.b} siegt` }[d.out]}.</p>`
        )
        .join('') + (S.duelRest ? `<p class="note">${S.duelRest} hat ausgesetzt.</p>` : '');
  return `<h3 class="sbh">Rangliste</h3><table class="rept rank"><tr><th>#</th><th>Heer</th><th>S</th><th>N</th><th>Pkt</th></tr>${L.map(
    (x, i) =>
      `<tr${x.n ? '' : ' class="me"'}><td>${i + 1}</td><td>${x.n || `<b>${esc(S.army || 'Du')}</b>`} <small>${x.f ? FAC[x.f].n : ''}</small></td><td>${x.t.w}</td><td>${x.t.l}</td><td><b>${rankPts(x.t)}</b></td></tr>`
  ).join(
    ''
  )}</table>${du}<p class="note">Sieg 3 Punkte. ${endless() ? `Der Feldzug endet mit deiner ${lives()}. Niederlage (noch ${livesLeft()} Leben).${aiPressNow() ? ` Die Feinde werden stärker: ${pressTxt(aiPressNow())}.` : ''}` : `Wer nach ${NB()} Schlachten vorn liegt, gewinnt den Feldzug.`}</p>`;
}

/* Marken für Magie und Auren: Farbe des Elements (bei Kombinationen beide Farben) */
const elBg = e =>
  !e
    ? '#e6b04a'
    : e.length > 1
      ? `linear-gradient(90deg,${[...e].map((c, i) => `${(EL[c] || EL.f).c} ${(i * 100) / e.length}% ${((i + 1) * 100) / e.length}%`).join(',')})`
      : (EL[e] || EL.f).c;
const tagsHTML = tags => tags.map(x => `<span class="mtag" style="--eb:${elBg(x.e)}">${x.t}</span>`).join('');
/* Reiter „Alchemie“ (für alle Völker gleich): 1–3 Element-Steine wählen und kombinieren.
   Was entsteht – Wesen, Charakter oder Gegenstand –, zeigt sich erst danach. */
function enchPanel() {
  /* Element-Steine und (seit 0.15) Kristall, Knochen, Kräuter, Silber, Stein; andere Rohstoffe nur, wenn drei gleiche
     zum Veredeln da sind (0.18, 19-refine.js) */
  const okA = st => alcOk(st) || refinable(st),
    el = S.stash.map((s, i) => ({ s, i })).filter(x => okA(x.s));
  S.alc = (S.alc || []).filter(i => okA(S.stash[i]));
  const n = S.alc.length,
    stone = st => `<span class="estone">${gemSVG(typeof st === 'string' ? { k: st } : st)}</span>`,
    /* drei runde Fassungen in der Form der Element-Steine – was herauskommt, verrät das Spiel nicht */
    cap = alcCap(S.alc.map(i => S.stash[i])),
    slots = [...Array(cap).keys()]
      .map(j => {
        const i = S.alc[j],
          st = i != null && S.stash[i];
        return st
          ? `<button class="eslot on" data-a="alcPick" data-v="${i}" title="herausnehmen"><span class="esock">${stone(st)}</span><small>${alcNm(st)}</small></button>`
          : `<span class="eslot"><span class="esock"></span><small>leer</small></span>`;
      })
      .join(''),
    chips = el
      .filter(x => !S.alc.includes(x.i))
      .map(
        x =>
          `<button class="echip" data-a="alcPick" data-v="${x.i}"${(typeof alcAllow === 'function' ? !alcAllow(S.alc.map(i => S.stash[i]), x.s) : n >= cap && !(isForm(x.s) && !S.alc.some(i => isForm(S.stash[i])))) ? ' disabled' : ''}>${stone(x.s)}${alcNm(x.s)}</button>`
      )
      .join('');
  /* Kombinieren nur mit Element-Steinen/Ausrüstungs-Rohstoffen; Veredeln bei drei gleichen Steinen */
  const sel = S.alc.map(i => S.stash[i]),
    refOk = canRefine3(sel),
    fw = sel.some(isForm) && sel.some(isElSt) /* Werkstoff mit Element-Steinen: Schmiede */,
    elOnly = n > 0 && sel.every(isElSt) /* Element-Steine allein: nur veredeln, sonst Werkstoff nötig */,
    /* Verbinden nur: ein Werkstoff + mindestens ein Element-Stein (Florens, 4.12.); drei gleiche werden immer veredelt */
    cmbOk = n > 0 && !refOk && forgeOk(sel);
  /* Knopf zum Herstellen: steht in der Schmiede über der Werkbank (Florens, 10.12., abends: „der schmieden knopf kommt
     auch ins obere feld“), ohne Werkbank (Modul fehlt) wie früher darunter */
  const knopf = n ? `<div class="cbt">${refOk ? `<button class="btn pri" data-a="${typeof alcGo === 'function' ? 'alcGo' : 'alcRefine'}" data-wk="schleif">Veredeln → ${alcNm(refineOut(sel[0]))}</button>` : `<button class="btn pri" data-a="${typeof alcGo === 'function' ? 'alcGo' : 'alcCombine'}"${typeof alcKind === 'function' ? ` data-wk="${alcKind(sel)}"` : ''}${cmbOk ? '' : ' disabled'}>${typeof alcVerb === 'function' ? alcVerb(sel) : fw ? 'Schmieden' : 'Kombinieren'}</button>`}</div>` : '';
  const its = S.units
    .filter(u => eqList(u).length)
    .map(
      u =>
        `<div class="offc"><div class="offh"><span class="mdot" style="--eb:${RELI[eqList(u)[0][1]].c}"></span><div><strong>${U[u.t].n} ${sternTxt(u.s)}</strong><p>${elTxt(u)}</p></div></div></div>`
    )
    .join('');
  return (
    `<h3>Schmiede und Alchemie</h3><details class="alchelp"><summary>So geht’s</summary><p class="note">Schmieden: ein Werkstoff (Kristall → Waffe, Stein → Rüstung, Silber → Banner, Knochen → Talisman, Kräuter → Trank) und so viele Element-Steine, wie seine Güte Plätze öffnet (bis 5). Grundsteine geben Werte, seltene Fähigkeiten. Mit Glück entsteht ein Artefakt. Arkan gehört in den Reiter Magie.</p></details>` +
    (el.length || S.alcOut
      ? /* die Steine liegen über der Fassung, damit man Lager und Schmiede zugleich sieht (Florens, 10.12.) */
        `${chips ? (typeof alcChipsHTML === 'function' ? `<div class="echoben">${alcChipsHTML(el, sel)}</div>` : `<div class="echips">${chips}</div>`) : ''}${alcSchmiedeHTML(typeof forgeMountHTML === 'function' ? forgeMountHTML(S.alc, sel) : `<div class="eslots">${slots}</div>`, knopf)}${forgeHint(sel)}${elOnly && !refOk ? '<p class="note">Element-Steine brauchen einen Werkstoff (Kristall, Stein, Silber, Knochen, Kräuter). Drei gleiche lassen sich veredeln.</p>' : ''}${alcOutHTML()}`
      : '<p class="note">Keine Element-Steine im Lager – sie kommen im Draft; seltene (goldener Rand beim Kauf) etwa einmal je vier bis fünf Drafts.</p>') +
    `<h3>Ausgerüstet</h3>` +
    (its || '<p class="note">Noch kein Regiment trägt einen Gegenstand aus der Alchemie.</p>')
  );
}
/* Fassung samt Knopf: der Knopf kommt vor die Werkbank (.fmbank) in die Fassung, sonst darunter */
function alcSchmiedeHTML(mount, knopf) {
  if (!knopf) return mount;
  const bank = '<div class="fmbank">';
  return mount.includes(bank) ? mount.replace(bank, knopf.replace('class="cbt"', 'class="cbt fmknopf"') + bank) : mount + knopf;
}
/* Ergebnis der letzten Kombination: verwendete Steine → Wesen, Charakter oder Gegenstand mit seinen Werten – auf einer
   Schiefertafel (Florens, 10.12.: „die werte erscheinen auf einer Tafel“; Stil .stafel) */
/* Bild, Name, Art und Text des Ergebnisses O (S.alcOut); null, wenn es nicht mehr da ist. Auch für die Fassung
   (forgeMountCore, 42-forge-ui.js: das Stück steht nach dem Schmieden im Platz des Grundsteins) */
function alcOutTeile(O) {
  if (!O) return null;
  let ic = '',
    nm = '',
    kd = '',
    body = '';
  if (O.type === 'u') {
    const u = S.units.find(x => x.uid === O.uid);
    if (!u) return null;
    ic = tokSVG(u.t, 0, u.s, u.ench || u.el);
    nm = U[u.t].n;
    kd = rarTag(O.q) + ' Elementarwesen · steht jetzt in deinem Heer';
    body = statBlock(u, true) + abilH(U[u.t], u);
  } else if (O.type === 'ch') {
    const ch = allCh().find(x => x.id === O.cid);
    if (!ch) return null;
    ic = chSVG(ch.c, 0, ch.id);
    nm = CHR[ch.c].n;
    kd = rarTag(O.q) + ' Charakter · im Reiter „Armeelager“ einem Regiment zuweisen';
    body = `<p>${chTxt(ch)}</p>`;
  } else if (O.type === 'st') {
    const st = { type: 'st', k: O.k, q: O.q };
    ic = gemSVG(st);
    nm = alcNm(st);
    kd = `veredelt · Güte ${O.q} · liegt im Lager`;
    body = `<p>${refineTxt(st)}</p>`;
  } else {
    const R = RELI[O.r];
    if (!R) return null;
    ic = relSVG(R.ic, R.c, O.r, O.q);
    nm = R.n;
    kd = `${rarTag(O.q)} ${SLI[slotOf(O.r)]} ${SLN[slotOf(O.r)]} · im Reiter „Armeelager“ anlegen`;
    body = `<p>${relDescQ(O.r, O.q)}</p>`;
  }
  return { ic, nm, kd, body };
}
function alcOutHTML() {
  const O = S.alcOut,
    T = alcOutTeile(O);
  /* steht das Stück schon samt Werten in der Fassung (forgeFertigHTML, 42-forge-ui.js), nicht noch einmal zeigen */
  if (!T || (typeof forgeFertigHTML === 'function' && forgeFertigHTML())) return '';
  const { ic, nm, kd, body } = T,
    src = O.st.map(k => `<span class="estone sm">${gemSVG(typeof k === 'string' ? { k } : k)}</span>`).join('<i>+</i>');
  return `<div class="eout stafel"><div class="eosrc">${src}<i>→</i></div><div class="eoh"><span class="ti">${ic}</span><div><strong>${nm}</strong><small>${kd}</small></div></div>${body}</div>`;
}

/* Werte eines Gegenstands bei seiner Güte (wie stats() sie rechnet) */
/* Ausrüsten: links die Träger (Regimenter, Charaktere), rechts die Gegenstände im Lager.
   Ziehen und ablegen – oder Gegenstand antippen, dann den Träger. */

/* Werteblock einer Einheit (wie ein Profil im Tabletop): verbesserte Werte grün, gesunkene rot.
   Vergleich mit derselben Einheit frisch gebaut (1 Stern, Güte 0, ohne Charakter und Gegenstände). */
function statBlock(u, compact) {
  const T = U[u.t],
    s = stats(u),
    b = stats({ uid: -1, t: u.t, s: 1, b: zero(), f: 0, el: '', q: 0 }),
    C = u.ch ? chFx(u.ch) : {},
    sg = isSingle(u.t) || isK(u),
    dis = T.dis ? Math.min(10, T.dis + (u.ch ? chRk(u.ch.c) : 0)) : 0,
    cell = (k, v, b0) =>
      `<span${v > b0 ? ' class="up"' : v < b0 ? ' class="dn"' : ''}><small>${k}</small><b>${String(v).replace('.', ',')}</b></span>`,
    rows = [
      sg ? '' : cell('Mann', curTroops(u), T.tr),
      cell('LP', s.hp, b.hp),
      sg
        ? ''
        : cell('LP/Mann', Math.round((s.hp / troopsOf(u)) * 10) / 10, Math.round((b.hp / T.tr) * 10) / 10),
      cell('Angr.', s.atk, b.atk),
      cell('Rüst.', s.arm, b.arm),
      cell('Init.', s.ini, b.ini),
      s.heal ? cell('Heilung', s.heal, b.heal || 0) : '',
      isK(u) ? '' : cell('Tempo', Math.round((T.spd + (C.spd || 0)) * 10) / 10, T.spd),
      T.rng || T.line ? cell('Reichw.', (T.rng || T.line) * 10, (T.rng || T.line) * 10) : '',
      compact
        ? ''
        : cell(
            'Sicht',
            Math.min(95, Math.round(((T.vis || 2) + (C.vis || 0)) * 18)),
            Math.min(95, Math.round((T.vis || 2) * 18))
          ),
      dis && !compact ? cell('Diszipl.', dis, T.dis) : ''
    ];
  return `<div class="sblk${compact ? ' c' : ''}">${rows.join('')}</div>`;
}
