/* Autobattler · Heeresbuch – Ansicht (Florens, 11.12., 16:30). Daten: 33-heeresbuch.js. Doc: claude/heeresbuch.md
   Drei Seiten: Charaktere (Gesinnung, Werte, Merkmale, Treue, Beziehungen, Erfolge, Vernichtete je Einheitentyp,
   Verlauf; dazu die Ehrenhalle der Gefallenen und Gegangenen), Regimenter (nach Vernichtungen) und Heer (Gesinnung
   des Heeres, Summen, Vernichtete je Volk und Einheitentyp, Bilanz gegen jedes Volk, Rekorde, Verlauf).
   Zu sehen im Menü „Übersicht“ (Abschnitt Heeresbuch, #hbD) und als Fenster aus dem Armeelager (Knopf „Heeresbuch“).
   Jede Karte ist ein <details>: zugeklappt Kopf und Kurzbilanz, aufgeklappt alles – Handy zuerst (360 px).
   Aktionen: hbOpen (Fenster, v = Seite), hbTab (Seite wechseln), hbZu. Stil: css/stil/12-heeresbuch.css.
   Neue Zahl: Feld in HBLEER (33-heeresbuch.js) und eine Zeile in HBZEILEN. */

const HBV = { tab: 'ch', on: false };
const HBTABS = [
  ['ch', 'Charaktere'],
  ['reg', 'Regimenter'],
  ['heer', 'Heer']
];
/* Kennzahlen eines Eintrags: [Name, Wert(E), Erklärung] – in dieser Reihenfolge als Kacheln */
const HBZEILEN = [
  ['Schlachten', E => E.s],
  ['Siege', E => `${E.w}${E.s ? ` <small>${Math.round((100 * E.w) / E.s)} %</small>` : ''}`],
  ['Regimenter vernichtet', E => E.kl],
  ['Krieger erschlagen', E => E.km],
  ['Schaden ausgeteilt', E => E.dd],
  ['Schaden erlitten', E => E.dt],
  ['Helden gefällt', E => E.chk, 'feindliche Helden, deren Leibwache dieses Regiment durchbrach'],
  ['Eigene Krieger verloren', E => E.vk],
  ['Fluchten', E => E.fl],
  ['Aufgerieben', E => E.vt, 'so oft wurde das eigene Regiment in einer Schlacht vernichtet (vor der nächsten ist es wieder voll)']
];
const hbZ = n => (typeof n === 'number' ? Math.round(n).toLocaleString('de-DE') : n),
  hbVolkN = f => (f === 'we' ? 'Wesen' : FAC[f] ? FAC[f].n : 'Wildnis'),
  hbQuote = E => (E.s ? Math.round((100 * E.w) / E.s) : 0);
/* Kacheln mit Kennzahlen; ohne Wert 0 bleiben Nullen stehen, damit die Raster gleich aussehen */
function hbKacheln(E, nur) {
  return `<div class="hbkz">${HBZEILEN.filter(([n]) => !nur || nur.includes(n))
    .map(([n, f, d]) => `<div${d ? ` title="${esc(d)}"` : ''}><b>${hbZ(f(E))}</b><span>${n}</span></div>`)
    .join('')}</div>`;
}
/* Vernichtete je Einheitentyp: Symbol, Name, Zahl, Balken (die ersten max, Rest zusammengefasst) */
function hbKtHTML(kt, max = 8) {
  const L = hbKtListe(kt);
  if (!L.length) return '<p class="hbleer">Noch kein feindliches Regiment vernichtet.</p>';
  const top = L[0][1],
    rest = L.slice(max).reduce((s, [, n]) => s + n, 0);
  return `<ul class="hbkt">${L.slice(0, max)
    .map(
      ([t, n]) =>
        `<li><span class="ti">${tokSVG(t, 1)}</span><span class="hbktn"><b>${uname(t)}</b><small>${hbVolkN(U[t].cre ? 'we' : U[t].fac)}</small><i style="width:${Math.max(6, (100 * n) / top)}%"></i></span><b class="hbktz">${n}×</b></li>`
    )
    .join('')}${rest ? `<li class="hbrest">… dazu ${rest} ${rest === 1 ? 'weiteres Regiment' : 'weitere Regimenter'} aus ${L.length - max === 1 ? 'einem anderen Einheitentyp' : `${L.length - max} anderen Einheitentypen`}</li>` : ''}</ul>`;
}
/* Verlauf: letzte Schlachten, neueste oben */
function hbLogHTML(L, max = 8, wer) {
  if (!L || !L.length) return '';
  return `<ol class="hblog">${L.slice(-max)
    .reverse()
    .map(
      z =>
        `<li class="${z.w ? 'w' : 'l'}"><b>${z.w ? 'Sieg' : 'Niederlage'}</b> <span>Schlacht ${z.r}${z.m ? ` · ${esc(z.m)}` : ''}${z.f ? ` · ${prVolk('gegen', z.f)}` : ''}</span><small>${
          z.stab
            ? 'führte vom Lager aus'
            : [z.u && wer !== 'u' && U[z.u] ? prU('mit', z.u, 'd', 1) : '', z.kl ? `${z.kl} Regiment${z.kl > 1 ? 'er' : ''} vernichtet` : '', z.km ? `${z.km} Krieger erschlagen` : '', z.chk ? 'feindlichen Helden gefällt' : '', z.chf ? 'verwundet' : '', z.vt ? `${z.vt} eigene Regimenter verloren` : '']
                .filter(Boolean)
                .join(' · ') || 'ohne Vernichtung'
        }</small></li>`
    )
    .join('')}</ol>`;
}
/* Gesinnung als Skala −10 … +10 mit Marke; a = Achse aus GESA, v = Wert */
function hbSkala(links, rechts, v, min, max, stufe, haltung) {
  const p = ((v - min) / (max - min)) * 100;
  return `<div class="hbsk"><span class="hbskl">${links}</span><span class="hbskb"><i style="left:${p}%"></i>${haltung ? `<em class="${haltung > 0 ? 'p' : 'm'}${Math.abs(haltung) > 1 ? ' st' : ''}" style="left:${haltung > 0 ? 75 + 12 * (Math.abs(haltung) - 1) : 25 - 12 * (Math.abs(haltung) - 1)}%" title="Haltung"></em>` : ''}</span><span class="hbskr">${rechts}</span>${stufe ? `<small>${stufe}</small>` : ''}</div>`;
}
/* Haltung eines Charakters zu den Gesinnungen des Heeres (GESH) und zu Gnade/Härte (GEFM); einig/uneins mit dem Heer */
function hbHaltung(c) {
  const Z = [];
  const H = typeof GESH !== 'undefined' ? GESH[c] : null;
  if (H && typeof GESA !== 'undefined')
    for (const a in H) {
      const h = H[a],
        A = GESA[a],
        pol = A[h > 0 ? 'p' : 'm'].n[0],
        v = gesV(a),
        bez = !v || Math.abs(v) < GESQ.lv1 ? '' : Math.sign(v) === Math.sign(h) ? 'einig' : 'uneins';
      Z.push(`<li><span>${Math.abs(h) > 1 ? 'Ganz und gar' : 'Eher'} <b>${pol}</b> <small>(${A.n})</small></span>${bez ? `<em class="${bez}">${bez === 'einig' ? 'einig mit dem Heer' : 'uneins mit dem Heer'}</em>` : ''}</li>`);
    }
  const G = typeof GEFM !== 'undefined' && GEFM[c];
  if (G && G.h) Z.push(`<li><span>Hält von <b>${G.h > 0 ? 'Gnade' : 'Härte'}</b>${Math.abs(G.h) > 1 ? ' – unbeirrbar' : ''}</span></li>`);
  return Z.length ? `<ul class="hbhal">${Z.join('')}</ul>` : '<p class="hbleer">Ohne feste Haltung – folgt dem Heer, wohin es geht.</p>';
}
/* Werte des Charakters: Leibwache (champOf), Wirkung aufs Regiment, Merkmale, Erfahrung */
function hbWerte(ch) {
  const H = typeof champOf === 'function' ? champOf(ch) : null,
    C = CHR[ch.c],
    mk = (ch.mk || []).filter(k => typeof MERK !== 'undefined' && MERK[k]),
    nx = typeof MKQ !== 'undefined' && typeof mkRank === 'function' ? MKQ.rank[mkRank(ch)] : null;
  return `<div class="hbw">${
    H && !C.free
      ? `<div class="hbkz klein"><div><b>${H.hp}</b><span>LP</span></div><div><b>${H.atk}</b><span>Angriff</span></div><div><b>${H.arm}</b><span>Rüstung</span></div><div><b>${ch.q || 0}</b><span>Güte</span></div>${typeof mkCan === 'function' && mkCan(ch) ? `<div><b>${ch.xp || 0}${nx ? `<small>/${nx}</small>` : ''}</b><span>Erfahrung</span></div>` : ''}</div>`
      : ''
  }${chTxt(ch) ? `<p><b>Wirkung:</b> ${chTxt(ch)}</p>` : ''}${mk.length ? `<p><b>Merkmale:</b> ${mk.map(k => `${MERK[k].n} <small>(${MERK[k].d})</small>`).join(', ')}</p>` : ''}${
    typeof eqList === 'function' && eqList(ch).length
      ? `<p><b>Ausrüstung:</b> ${eqList(ch)
          .map(([, r, q]) => (RELI[r] ? `${RELI[r].n}${q > 1 ? ` <small>${'◆'.repeat(q)}</small>` : ''}` : ''))
          .filter(Boolean)
          .join(', ')}</p>`
      : ''
  }</div>`;
}
/* Treue und Beziehungen benannter Charaktere */
function hbBande(c) {
  const Z = [];
  if (typeof GEFM !== 'undefined' && GEFM[c] && typeof gefT === 'function') {
    const t = gefT(c),
      lv = typeof gefLv === 'function' ? gefLv(c) : '';
    Z.push(`<p><b>Treue:</b> ${t > 0 ? '+' : ''}${t}${lv ? ` – ${lv}` : ''}</p>`);
  }
  if (typeof bezVon === 'function' && typeof HERO !== 'undefined' && HERO[c]) {
    const B = bezVon(c);
    if (B.length)
      Z.push(
        `<p><b>Beziehungen:</b> ${B.map(x => `${x.art === 'freund' ? 'Freundschaft' : 'Rivalität'} ${CHR[x.o] ? prCh('mit', x.o, 'd') : esc(x.o)}${x.wo === 'feind' ? ' <small>(beim nächsten Gegner)</small>' : ''}`).join(', ')}</p>`
      );
  }
  return Z.join('');
}
const hbNameCh = c => (typeof HERO !== 'undefined' && HERO[c] ? HERO[c].n : CHR[c].n),
  hbRangCh = c => {
    const C = CHR[c],
      kl = typeof klName === 'function' ? klName(c) : '';
    return [...new Set([C.free ? 'Feldhauptmann' : RKN[C.rk], kl, typeof HERO !== 'undefined' && HERO[c] && HERO[c].ti ? HERO[c].ti : ''].filter(Boolean))].join(' · ');
  };
/* Karte eines Charakters; ch = lebender Charakter (oder null), E = Statistik, wo = Ort im Heer */
function hbCharKarte(ch, E, wo, offen) {
  const c = ch ? ch.c : E.c,
    lore = typeof HERO !== 'undefined' && HERO[c] && HERO[c].lore;
  E = E || { ...HBLEER(), log: [], reg: {} };
  const regs = Object.entries(E.reg || {})
    .filter(([t]) => U[t])
    .sort((a, b) => b[1] - a[1]);
  return `<details class="hbk hbch"${offen ? ' open' : ''}><summary><span class="ti">${chSVG(c, 0, ch ? ch.id : undefined)}</span><span class="hbkn"><b>${esc(hbNameCh(c))}</b><small>${hbRangCh(c)}${ch && typeof mkTag === 'function' ? mkTag(ch) : ''}</small><small class="hbwo">${wo}</small></span><span class="hbkb"><b>${E.kl}</b><small>vernichtet</small></span></summary><div class="hbkin">${
    lore ? `<p class="hblore">${esc(lore)}</p>` : ''
  }<h4>Erfolge</h4>${hbKacheln(E, ['Schlachten', 'Siege', 'Regimenter vernichtet', 'Krieger erschlagen', 'Helden gefällt', 'Schaden ausgeteilt'])}${E.chf ? `<p class="hbnote">${E.chf}× verwundet aus der Schlacht getragen.</p>` : ''}<h4>Vernichtete Einheiten</h4>${hbKtHTML(E.kt)}${
    ch ? `<h4>Werte</h4>${hbWerte(ch)}` : ''
  }<h4>Gesinnung</h4>${hbHaltung(c)}${ch ? hbBande(c) : ''}${regs.length ? `<p><b>Kämpfte mit:</b> ${regs.map(([t, n]) => `${uname(t)} <small>(${n}×)</small>`).join(', ')}</p>` : ''}${
    E.log && E.log.length ? `<h4>Verlauf</h4>${hbLogHTML(E.log, 8)}` : ''
  }</div></details>`;
}
function hbSeiteCh() {
  hbWeg();
  const C = (S && S.hbC) || {},
    wo = ch => {
      const u = typeof chHost === 'function' ? chHost(ch) : (S.units || []).find(x => x.ch === ch);
      return u ? prU('bei', u.t, 'd', 1) : CHR[ch.c].gen ? 'im Stab, führt vom Lager aus' : 'im Lager, ohne Regiment';
    },
    L = allCh()
      .filter(ch => ch && CHR[ch.c])
      .map(ch => ({ ch, E: C[ch.id] }))
      .sort((a, b) => ((b.E && b.E.kl) || 0) - ((a.E && a.E.kl) || 0) || CHR[b.ch.c].rk - CHR[a.ch.c].rk),
    weg = Object.values(C).filter(E => E.weg != null && CHR[E.c]);
  return `${L.length ? L.map(({ ch, E }, i) => hbCharKarte(ch, E, wo(ch), i === 0 && HBV.on)).join('') : '<p class="hbleer">Noch keine Charaktere im Heer. Anwerben kannst du sie im Reiter Truppen.</p>'}${
    weg.length
      ? `<h3 class="hbh">Ehrenhalle</h3><p class="hbnote">Wer gefallen ist oder das Heer verlassen hat – ihre Taten bleiben.</p>${weg.map(E => hbCharKarte(null, E, `nicht mehr im Heer seit Schlacht ${E.weg}`)).join('')}`
      : ''
  }`;
}
function hbSeiteReg() {
  const R = (S && S.hbU) || {},
    da = (S.units || []).filter(u => U[u.t] && !U[u.t].king),
    karte = (t, E, u) => {
      E = E || { ...HBLEER(), log: [] };
      return `<details class="hbk"><summary><span class="ti">${tokSVG(t, 0, u ? u.s : 1, u ? u.ench || u.el : '')}</span><span class="hbkn"><b>${uname(t)}</b><small>${u && u.gn ? `„${esc(u.gn)}“` : u && u.tat ? `„${esc(u.tat.n)}“` : u ? `Stufe ${U[t].tier}` : `zuletzt in Schlacht ${E.log.length ? E.log[E.log.length - 1].r : '?'}`}${u && u.ch ? ` · ${esc(CHR[u.ch.c].n)}` : ''}</small></span><span class="hbkb"><b>${E.kl}</b><small>vernichtet</small></span></summary><div class="hbkin">${hbKacheln(E)}<h4>Vernichtete Einheiten</h4>${hbKtHTML(E.kt)}${
        E.log.length ? `<h4>Verlauf</h4>${hbLogHTML(E.log, 6, 'u')}` : ''
      }</div></details>`;
    },
    L = da.map(u => ({ u, E: R[u.uid] })).sort((a, b) => ((b.E && b.E.kl) || 0) - ((a.E && a.E.kl) || 0) || ((b.E && b.E.km) || 0) - ((a.E && a.E.km) || 0)),
    ids = new Set(da.map(u => String(u.uid))),
    weg = Object.entries(R).filter(([id, E]) => !ids.has(String(id)) && U[E.t] && E.s);
  return `${L.length ? L.map(({ u, E }) => karte(u.t, E, u)).join('') : '<p class="hbleer">Noch keine Regimenter.</p>'}${
    weg.length ? `<h3 class="hbh">Nicht mehr im Heer</h3>${weg.map(([, E]) => karte(E.t, E, null)).join('')}` : ''
  }`;
}
function hbSeiteHeer() {
  const A = (S && S.hb) || { ...HBLEER(), vs: {}, rek: {}, log: [] },
    ges =
      typeof GESA !== 'undefined'
        ? Object.keys(GESA)
            .map(a => hbSkala(GESA[a].m.n[0], GESA[a].p.n[0], gesV(a), GESQ.min, GESQ.max, gesName(a) ? `${gesName(a)}: ${gesWirk(a)}` : ''))
            .join('')
        : '',
    ruf = typeof rufV === 'function' ? hbSkala('Gnadenlos', 'Ehrenhaft', rufV(), RUFQ.min, RUFQ.max, rufLv() ? `${rufName()}: ${RUFL[rufLv()].d}` : '') : '',
    KV = hbKtVolk(A.kt),
    kvMax = Math.max(1, ...Object.values(KV)),
    vs = Object.entries(A.vs || {}).sort((a, b) => b[1].s - a[1].s),
    REK = [
      ['kl', 'Meiste Vernichtungen des Heeres in einer Schlacht'],
      ['ukl', 'Meiste Vernichtungen eines Regiments in einer Schlacht'],
      ['ukm', 'Meiste erschlagene Krieger eines Regiments in einer Schlacht'],
      ['ckl', 'Meiste Vernichtungen eines Charakters in einer Schlacht']
    ].filter(([k]) => A.rek && A.rek[k]),
    titel = typeof chronTitle === 'function' && A.s ? chronTitle() : '';
  return `<div class="hbheer">${typeof armeeBildHTML === 'function' && S.fac ? armeeBildHTML(S.fac, 'voll') : ''}<p class="hbtitel">${titel ? `<b>${esc(titel)}</b><br>` : ''}${S.fac && FAC[S.fac] ? FAC[S.fac].n : ''} · ${A.s} Schlacht${A.s === 1 ? '' : 'en'}, ${A.w} Sieg${A.w === 1 ? '' : 'e'}${A.s ? ` (${hbQuote(A)} %)` : ''}</p>${hbKacheln(A)}${
    ges || ruf ? `<h4>Gesinnung des Heeres</h4><div class="hbges">${ruf}${ges}</div>` : ''
  }<h4>Vernichtet nach Volk</h4>${
    Object.keys(KV).length
      ? `<ul class="hbvolk">${Object.entries(KV)
          .sort((a, b) => b[1] - a[1])
          .map(([f, n]) => `<li><span>${hbVolkN(f)}</span><i style="width:${Math.max(4, (100 * n) / kvMax)}%"></i><b>${n}</b></li>`)
          .join('')}</ul>`
      : '<p class="hbleer">Noch nichts.</p>'
  }<h4>Vernichtet nach Einheitentyp</h4>${hbKtHTML(A.kt, 12)}${
    vs.length
      ? `<h4>Bilanz gegen die Völker</h4><table class="hbvs"><tr><th>Volk</th><th>Schl.</th><th>Siege</th><th>Vern.</th></tr>${vs.map(([f, V]) => `<tr><td>${hbVolkN(f)}</td><td>${V.s}</td><td>${V.w}</td><td>${V.kl}</td></tr>`).join('')}</table>`
      : ''
  }${REK.length ? `<h4>Rekorde</h4><ul class="hbrek">${REK.map(([k, n]) => `<li><b>${A.rek[k].v}</b> <span>${n}<small>${A.rek[k].wer !== 'Heer' ? `${esc(A.rek[k].wer)} · ` : ''}Schlacht ${A.rek[k].r}${A.rek[k].m ? ` · ${esc(A.rek[k].m)}` : ''}</small></span></li>`).join('')}</ul>` : ''}${
    A.log.length ? `<h4>Verlauf</h4>${hbLogHTML(A.log, 12)}` : ''
  }</div>`;
}
/* ganzes Heeresbuch: Reiter und eine Seite */
function hbHTML() {
  if (!S || !S.fac) return '<p class="hbleer">Starte einen Feldzug, dann schreibt das Heeresbuch mit.</p>';
  const seite = { ch: hbSeiteCh, reg: hbSeiteReg, heer: hbSeiteHeer }[HBV.tab] || hbSeiteCh;
  return `<div class="hb"><div class="hbtabs">${HBTABS.map(([k, n]) => `<button class="${HBV.tab === k ? 'on' : ''}" data-a="hbTab" data-v="${k}">${n}</button>`).join('')}</div>${seite()}</div>`;
}
/* Fenster über dem Spiel (aus dem Armeelager) */
function hbFenster() {
  let m = document.getElementById('hbM');
  if (!m) {
    m = document.createElement('div');
    m.id = 'hbM';
    m.className = 'hbM';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-label', 'Heeresbuch');
    document.body.append(m);
    m.addEventListener('click', e => {
      if (e.target === m) ACT.hbZu();
    });
  }
  return m;
}
function hbZeigen() {
  if (typeof document === 'undefined') return;
  const tafel = document.getElementById('hbB'),
    d = document.getElementById('hbD');
  if (tafel && d && d.open) tafel.innerHTML = hbHTML();
  if (!HBV.on) return;
  const m = hbFenster(),
    y = m.querySelector('.hbbox') ? m.querySelector('.hbbox').scrollTop : 0;
  m.innerHTML = `<div class="hbbox"><div class="hbhd"><b>Heeresbuch</b><button class="btn sm" data-a="hbZu">Schließen ✕</button></div>${hbHTML()}</div>`;
  m.classList.add('on');
  m.querySelector('.hbbox').scrollTop = y;
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') {
  regAct({
    hbOpen: v => {
      HBV.on = true;
      if (v && HBTABS.some(([k]) => k === v)) HBV.tab = v;
      hbZeigen();
    },
    hbTab: v => {
      HBV.tab = v;
      hbZeigen();
    },
    hbZu: () => {
      HBV.on = false;
      const m = document.getElementById('hbM');
      if (m) m.classList.remove('on');
    }
  });
  /* Menü „Übersicht“: Abschnitt Heeresbuch (füllt sich beim Öffnen) */
  hookOn('menu', () => {
    const d = document.getElementById('hbD');
    if (!d) return;
    if (!d.dataset.hb) {
      d.dataset.hb = '1';
      d.addEventListener('toggle', () => d.open && hbZeigen());
    }
    hbZeigen();
  });
  /* Knopf im Armeelager */
  if (typeof campPanel === 'function')
    campPanel = huelle('campPanel', campPanel, function (weiter, ...a) {
      return weiter(...a).replace('<h3>Armeelager</h3>', '<h3 class="hbh3">Armeelager<button class="btn sm hbknopf" data-a="hbOpen">📜 Heeresbuch</button></h3>');
    });
}
