/* Autobattler · Alchemie-Reiter: Steine sortiert und gestapelt, dazu „Jetzt möglich“ (Florens, 2.12.)
   1. alcChipsHTML: Die Steine unter der Fassung stehen in Gruppen (Werkstoffe · Element-Steine · zum Veredeln),
      darin nach Rohstoff und Güte (beste zuerst); gleiche Steine bilden einen Stapel mit Zähler. Ein Tipp legt
      einen Stein des Stapels in die Fassung.
   2. alcPossibleHTML: was mit dem Lager gerade geht – Veredeln (drei gleiche), Schmieden/Brauen je Werkstoff,
      einfache Ausrüstung aus Rohstoffen (Rezepte aus GALC) – nur was sich danach auch herstellen lässt (alcCanMix,
      42-forge-ui.js). Ein Tipp legt die Zutaten in die Fassung; hergestellt
      wird dort wie bisher. Schon entdeckte Rezepte (Rezeptbuch, 49-alcbook.js) stehen mit Namen da, unentdeckte
      nur mit ihren Zutaten – das Spiel verrät weiterhin nicht, was herauskommt.
   Benutzt von enchPanel (42-panels.js); fehlt das Modul, bleibt dort die einfache Reihe. Aktion: alcSet. */
const AL_GRP = [
  ['Werkstoffe', st => isForm(st)],
  ['Element-Steine', st => isElSt(st)],
  ['Zum Veredeln', () => true]
];
/* Stapel aus [{s, i}]: gleiche Steine (Rohstoff + Güte) zusammen, sortiert nach Lager-Reihenfolge des Rohstoffs, dann Güte */
function alcStacks(el) {
  const order = Object.keys(RES),
    M = new Map();
  for (const x of el) {
    const k = stKey(x.s);
    if (!M.has(k)) M.set(k, { st: x.s, idx: [] });
    M.get(k).idx.push(x.i);
  }
  return [...M.values()].sort((a, b) => order.indexOf(a.st.k) - order.indexOf(b.st.k) || stQ(b.st) - stQ(a.st));
}
function alcChipsHTML(el, sel) {
  const inM = new Set(S.alc || []),
    rest = alcStacks(el.filter(x => !inM.has(x.i))),
    used = new Set(),
    stone = st => `<span class="estone">${gemSVG(st)}</span>`;
  return AL_GRP.map(([name, test]) => {
    const L = rest.filter(g => !used.has(g) && test(g.st));
    L.forEach(g => used.add(g));
    return L.length
      ? `<div class="echg"><h5>${name}</h5><div class="echips">${L.map(
          g =>
            `<button class="echip" data-a="alcPick" data-v="${g.idx[0]}"${alcAllow(sel, g.st) ? '' : ' disabled'}>${stone(g.st)}${alcNm(g.st)}${g.idx.length > 1 ? `<b class="ecn">×${g.idx.length}</b>` : ''}</button>`
        ).join('')}</div></div>`
      : '';
  }).join('');
}
/* Lager-Stellen für die Zeichen eines GALC-Rezepts (Element-Buchstabe oder Rohstoff-Zeichen), jede Stelle nur einmal */
function alcFind(key) {
  const took = [];
  for (const c of key) {
    const i = S.stash.findIndex(
      (st, n) => !took.includes(n) && st.type === 'st' && alcOk(st) && (EL[c] ? RES[st.k].el === c : !RES[st.k].el && grSym(st) === c)
    );
    if (i < 0) return null;
    took.push(i);
  }
  return took;
}
function alcPossible() {
  const el = S.stash.map((s, i) => ({ s, i })).filter(x => x.s.type === 'st' && (alcOk(x.s) || refinable(x.s))),
    stacks = alcStacks(el),
    nEl = el.filter(x => isElSt(x.s)).length,
    out = [];
  /* Veredeln: drei gleiche */
  for (const g of stacks)
    if (g.idx.length >= 3 && refinable(g.st) && canRefine3([g.st, g.st, g.st]))
      out.push({ k: 'v', idx: g.idx.slice(0, 3), t: `Veredeln: 3× ${alcNm(g.st)}`, d: `→ ${alcNm(refineOut(g.st))}`, st: [g.st, g.st, g.st] });
  /* Schmieden / Brauen: je Werkstoff-Stapel, wenn Element-Steine da sind */
  if (nEl)
    for (const g of stacks)
      if (isForm(g.st)) {
        const F = FORGE.form[g.st.k],
          n = Math.min(forgeSlots(g.st), nEl);
        out.push({
          k: 'f',
          idx: [g.idx[0]],
          t: `${F.sl === 'c' ? 'Brauen' : 'Schmieden'}: ${SLN[F.sl]} aus ${alcNm(g.st)}`,
          d: `bis ${n} ${n === 1 ? 'Element-Stein' : 'Element-Steine'} dazu – jeder gibt seine Wirkung`,
          st: [g.st]
        });
      }
  /* einfache Ausrüstung: Rezepte aus Rohstoffen */
  const known = typeof alcbGet === 'function' ? new Set(alcbGet()) : new Set();
  for (const key of Object.keys(GALC)) {
    const idx = alcFind(key);
    if (!idx) continue;
    const st = idx.map(i => S.stash[i]);
    /* nur vorschlagen, was die Fassung auch herstellt: Rezepte mit Element-Steinen und mehreren Werkstoffen gehen
       seit der Schmiede nicht mehr (alcCanMix); ein Werkstoff mit Element-Steinen steht oben unter „Schmieden“ */
    if (forgeOk(st) || !alcCanMix(st)) continue;
    const kn = known.has('g' + key);
    out.push({
      k: 'r',
      idx,
      t: kn ? `Rezept: ${RELI[gearDef(key)].n}` : 'Rezept: noch unentdeckt',
      d: kn ? relDescQ(gearDef(key), 3) : 'Probier es aus – das Rezeptbuch merkt es sich.',
      st,
      kn
    });
  }
  return out;
}
function alcPossibleHTML() {
  const P = alcPossible();
  if (!P.length) return '';
  const show = S.alcAll ? P : P.slice(0, 5),
    stone = st => `<span class="estone">${gemSVG(st)}</span>`;
  return `<div class="alcp"><h4>Jetzt möglich <small>${P.length}</small></h4>${show
    .map(
      p =>
        `<button class="alcpo ${p.k}${p.kn === false ? ' unk' : ''}" data-a="alcSet" data-v="${p.idx.join(',')}"><span class="alcps">${p.st.map(stone).join('')}</span><span class="alcpt"><strong>${p.t}</strong><small>${p.d}</small></span></button>`
    )
    .join('')}${P.length > show.length ? `<button class="fch more" data-a="alcAllT">… ${P.length - show.length} weitere zeigen</button>` : ''}</div>`;
}
regAct({
  /* Zutaten eines Eintrags in die Fassung legen */
  alcSet: v => {
    if (S.phase !== 'build') return;
    S.alc = String(v)
      .split(',')
      .map(Number)
      .filter(i => S.stash[i] && S.stash[i].type === 'st');
    S.alcOut = null;
    S.msg = '';
  },
  alcAllT: () => {
    S.alcAll = true;
  }
});
