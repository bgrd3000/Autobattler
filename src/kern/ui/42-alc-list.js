/* Autobattler · Alchemie-Reiter: die Steine liegen auf einem Regal über der Fassung (Florens, 2.12.; 10.12.: „die Steine
   oben liegen auf einem regal … Jetzt möglich erscheint oben durch die rohstoffsteine mit einem kleinen Pfeil drauf, wenn
   man drei hat“)
   alcChipsHTML: je Gruppe (Werkstoffe · Element-Steine · zum Veredeln) ein Regalbrett; darauf die Stapel nach Rohstoff
   und Güte (beste zuerst) – Bild, darunter der Name, oben rechts die Anzahl. Ein Tipp legt einen Stein in die Fassung.
   Liegen drei gleiche da, die sich veredeln lassen, sitzt auf dem Stein ein kleiner Pfeil (▲): er legt die drei in die
   Fassung (alcSet), veredelt wird dort mit dem Knopf. Die frühere Liste „Jetzt möglich“ ist damit entfallen.
   Benutzt von enchPanel (42-panels-listen.js); fehlt das Modul, bleibt dort die einfache Reihe. Aktion: alcSet. */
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
    used = new Set();
  return AL_GRP.map(([name, test]) => {
    const L = rest.filter(g => !used.has(g) && test(g.st));
    L.forEach(g => used.add(g));
    return L.length ? `<div class="echg"><h5>${name}</h5><div class="echips">${L.map(g => alcChipHTML(g, sel)).join('')}</div></div>` : '';
  }).join('');
}
/* ein Stapel auf dem Regal; mit Pfeil, wenn drei gleiche zum Veredeln da sind */
function alcChipHTML(g, sel) {
  const st = g.st,
    nm = alcNm(st),
    drei = g.idx.length >= REFN && refinable(st) && canRefine3([st, st, st]),
    pfeil = drei
      ? `<button class="echup" data-a="alcSet" data-v="${g.idx.slice(0, REFN).join(',')}" title="Veredeln: ${REFN}× ${esc(nm)} → ${esc(alcNm(refineOut(st)))}" aria-label="Veredeln: ${REFN}× ${esc(nm)}">▲</button>`
      : '';
  return `<span class="echw"><button class="echip" data-a="alcPick" data-v="${g.idx[0]}" title="${esc(nm)}"${alcAllow(sel, st) ? '' : ' disabled'}><span class="estone">${gemSVG(st)}</span><span class="echn">${nm}</span>${g.idx.length > 1 ? `<b class="ecn">×${g.idx.length}</b>` : ''}</button>${pfeil}</span>`;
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
  }
});
