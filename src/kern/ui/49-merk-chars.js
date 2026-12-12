/* Autobattler · Charaktere auf der Armeeliste (Florens, 12.12.: „Charaktere möglich auf der Merkliste“).
   Wie die Lesezeichen der Einheiten (49-tree.js), aber für Charaktere des eigenen Volkes: Unter dem Einheitenbaum steht
   die Liste der Charaktere mit Rezept und Knopf „Auf die Armeeliste“. Gemerkte Charaktere
   · stehen im Überblick der Armeeliste (marksHTML) mit den fehlenden Steinen,
   · markieren diese Steine im Draft (markNeeds),
   · sind in „Jetzt möglich“ als vorgemerkt hervorgehoben (bpChars, Klasse bm).
   Angeworben (im Heer) ist das Lesezeichen erfüllt; es bleibt stehen, bis man es entfernt.
   Speicher: S.markC (Liste der Charakter-Schlüssel), je Feldzug wie S.marks. */
const mcList = () => (S ? (S.markC = S.markC || []) : []);
const mcHat = c => mcList().includes(c);
function mcSet(c, an) {
  const L = mcList(),
    i = L.indexOf(c);
  if (an && i < 0 && CHR[c]) L.push(c);
  if (!an && i >= 0) L.splice(i, 1);
}
/* Charaktere eines Volkes, die man anwerben kann (ohne Feldhauptmann) */
const mcVolk = f => Object.keys(CHR).filter(c => CHR[c].fac === f && !CHR[c].free && (CHR[c].need || []).length);
/* fehlende Steine eines Charakters: {Rohstoff: Anzahl} (Element-Steine zählen nicht, wie chAuto) */
function mcFehlt(c) {
  const L = {};
  for (const st of S.stash || []) if (st.type === 'st' && RES[st.k] && !RES[st.k].el) L[st.k] = (L[st.k] || 0) + 1;
  const miss = {};
  for (const k of CHR[c].need) {
    if (L[k] > 0) L[k]--;
    else miss[k] = (miss[k] || 0) + 1;
  }
  return miss;
}
const mcImHeer = c => allCh().some(ch => ch.c === c);
/* Karte im Überblick: wie eine Einheiten-Karte (.mk) */
function mcKarte(c) {
  const C = CHR[c],
    da = mcImHeer(c),
    ms = Object.entries(mcFehlt(c));
  return `<span class="mk mkc${da ? ' ok' : !ms.length ? ' go' : ''}"><span class="mkh"><b>${bmSVG()} ${C.n}</b> <small>${RKN[C.rk]}</small><em class="mkp">${da ? 'im Heer ✓' : ms.length ? 'Charakter' : 'bereit'}</em></span>${
    da
      ? ''
      : ms.length
        ? `<span class="mkm">fehlt: ${ms.map(([k, n]) => `<span class="mkr"><i style="--c:${RES[k].c}"></i>${n > 1 ? n + '× ' : ''}${RES[k].n}</span>`).join('')}</span>`
        : `<span class="mkn">➜ als Nächstes: <u>${C.n}</u> anwerben</span>`
  }</span>`;
}
/* Liste unter dem Einheitenbaum (nur eigenes Volk im Feldzug) */
function mcBaum(f) {
  if (!S || S.fac !== f) return '';
  const L = mcVolk(f);
  if (!L.length) return '';
  return `<div class="tchars"><h4>Charaktere</h4>${L.map(c => {
    const C = CHR[c],
      an = mcHat(c);
    return `<div class="tchr${an ? ' bm' : ''}"><span class="ti">${chSVG(c)}</span><span class="tchn"><b>${C.n}</b> <small>${RKN[C.rk]}</small><small>Rezept: ${C.need.map(k => RES[k].n).join(' + ')}</small></span><button class="btn bmbtn${an ? ' on' : ''}" data-tcm="${c}">${bmSVG()} ${an ? 'Gemerkt ✓' : 'Merken'}</button></div>`;
  }).join('')}</div>`;
}

{
  /* Überblick: Einheiten-Karten, danach die Charaktere */
  marksHTML = huelle('marksHTML', marksHTML, function (weiter) {
    const h = weiter();
    if (!S || !S.fac) return h;
    const L = mcList().filter(c => CHR[c] && CHR[c].fac === S.fac);
    if (!L.length) return h;
    const leer = /class="mk0"/.test(h);
    return (leer ? '' : h) + L.map(mcKarte).join('');
  });
  /* Draft: fehlende Steine der gemerkten Charaktere mit markieren */
  markNeeds = huelle('markNeeds', markNeeds, function (weiter) {
    const L = weiter();
    if (!S || !S.fac) return L;
    for (const c of mcList()) if (CHR[c] && CHR[c].fac === S.fac && !mcImHeer(c)) L.push({ t: c, miss: mcFehlt(c) });
    return L;
  });
  /* „Jetzt möglich“: vorgemerkte Charaktere hervorheben (wie Einheiten auf dem Bauweg) */
  bpChars = huelle('bpChars', bpChars, function (weiter) {
    return weiter().map(h => {
      const m = /data-v="([^"|]+)\|auto"/.exec(h);
      return m && mcHat(m[1]) ? h.replace('class="opt bopt bchr', 'class="opt bopt bchr bm') : h;
    });
  });
  /* Einheitenbaum: Liste der Charaktere anhängen (ersetzt eine schon stehende). 49-tree.js ruft treeRender teils über
     den Namen (Hülle greift), teils über früh gemerkte Verweise (toggle, menu) – dafür eigene Anmeldungen unten */
  const mcAnhaengen = () => {
    const box = typeof document !== 'undefined' && $('tree');
    if (!box || !box.querySelector || !$('treeD') || !$('treeD').open) return;
    const alt = box.querySelector('.tchars');
    if (alt) alt.remove();
    box.insertAdjacentHTML('beforeend', mcBaum(TREE.f));
  };
  treeRender = huelle('treeRender', treeRender, function (weiter) {
    weiter();
    mcAnhaengen();
  });
  hookOn('menu', mcAnhaengen);
  if (typeof document !== 'undefined' && typeof SERVER === 'undefined' && $('treeD') && $('treeD').addEventListener)
    $('treeD').addEventListener('toggle', mcAnhaengen);
  if (typeof document !== 'undefined' && typeof SERVER === 'undefined' && $('tree') && $('tree').addEventListener)
    $('tree').addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-tcm]');
      if (!b) return;
      mcSet(b.dataset.tcm, !mcHat(b.dataset.tcm));
      const sy = window.scrollY;
      if (S && S.fac) render();
      treeRender();
      window.scrollTo(0, sy);
    });
}
