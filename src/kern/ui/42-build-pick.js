/* Autobattler · Bauen mit Rohstoff-Symbolen und Güte-Wahl (Florens, 2.12.)
   Im Bau-Eintrag stehen die Zutaten als Symbole (Bild des Steins, Name, Güte in der Farbe ihrer Stufe).
   Liegt ein Rohstoff in mehreren Güteklassen im Lager, trägt sein Symbol ein ⇅: Tipp darauf wechselt zur
   nächstniedrigeren vorhandenen Güte (am Ende wieder zur besten). Vorschau und Bau rechnen mit der Wahl.
   Die Wahl gilt je Einheitentyp und nur für die Anzeige (BP.pick) – am Spielstand ändert sie nichts.
   Benutzt von buildOpts (42-panels.js): bpEntry(t, i, j, mark) baut den Eintrag; Aktion bpq wechselt die Güte.
   Charaktere stehen ebenfalls in der Liste (bpChars): anwerben wie Einheiten, bezahlt wird mit den besten Steinen.
   Kompakt (Florens, 10.12.: „die Kacheln der zu bauenden Einheiten [sind] riesig, weil sie alle werte sofort zeigen“):
   eine Kachel zeigt nur Bild, Name, Zutaten und die Güte als kleine Marke; ⓘ klappt Rolle, Werte und Güte-Leiste
   auf (bpAuf, gemerkt in BP.auf je Eintrag). Auch Kombinieren (42-panels.js) nutzt bpZeile/bpMehr. */
const BP = { pick: {}, auf: new Set() };
/* Heer-Regel des Volkes (heerSperre, 19-volk.js; z. B. Ritterstand der Orks): ein Vorschlag, den sie sperrt, bleibt in der
   Liste, ist aber ausgegraut und nennt den Grund (Antippen meldet ihn wie bisher, 31-actions.js). weg = Regimenter, die
   dabei aufgehen (Kombinieren). Liefert { cls, note } wie bewOpt (42-bewaehrt.js). */
const bpHeer = (t, weg = []) => {
  const hs = typeof heerSperre === 'function' ? heerSperre(S.fac, S.units, [...S.units.filter(u => !weg.includes(u)), { t }]) : '';
  return hs ? { cls: ' hslock', note: `<em class="hsl">⚔ ${hs}</em>` } : { cls: '', note: '' };
};
/* ── kompakte Kachel ── */
const bpAuf = key => BP.auf.has(key),
  /* ⓘ: eigener Knopf in der Kachel – der Tipp darauf baut nicht (Klick-Ziel ist das nächste data-a) */
  bpInfo = key =>
    `<i class="bpi${bpAuf(key) ? ' on' : ''}" role="button" tabindex="0" data-a="bpAuf" data-v="${esc(key)}" title="${bpAuf(key) ? 'Werte ausblenden' : 'Werte zeigen'}" aria-label="${bpAuf(key) ? 'Werte ausblenden' : 'Werte zeigen'}" aria-expanded="${bpAuf(key)}">${bpAuf(key) ? '▴' : 'ⓘ'}</i>`,
  /* Güte als kleine Marke in der Farbe ihrer Stufe (qTier, 43-rules.js); die Wirkung steht im Tooltip */
  bpGq = q => (q > 0 && typeof qTier === 'function' ? `<i class="bpg t${qTier(q)}" title="Güte ${q}: ${typeof qFx === 'function' ? qFx(q) : ''}">G${q}</i>` : ''),
  /* untere Zeile der Kachel: Zutaten, Güte, ⓘ */
  bpZeile = (key, zutaten, q) => `<em class="bpz">${zutaten}${bpGq(q)}${bpInfo(key)}</em>`,
  /* aufgeklappt: die volle Vorschau wie bisher */
  bpMehr = (key, html) => (bpAuf(key) ? `<em class="pv">→ ${html}</em>` : ''),
  bpOffen = key => (bpAuf(key) ? ' bpo' : '');
/* Lager-Stellen eines Rohstoffs, beste Güte zuerst */
const bpIdx = k =>
  S.stash
    .map((st, i) => [st, i])
    .filter(([st]) => st.type === 'st' && st.k === k)
    .sort((a, b) => stQ(b[0]) - stQ(a[0]))
    .map(([, i]) => i);
/* Güten, die ein Platz gerade annehmen kann (die Stelle des anderen Platzes ist vergeben) */
const bpQs = (k, used) => [...new Set(bpIdx(k).filter(i => i !== used).map(i => stQ(S.stash[i])))];
/* Wahl in Lager-Stellen übersetzen: [i, j]; passt die gemerkte Güte nicht mehr, gilt die beste */
function bpResolve(t, ka, kb) {
  const want = BP.pick[t] || [],
    take = (k, q, used) => {
      const L = bpIdx(k).filter(i => i !== used),
        hit = L.find(i => stQ(S.stash[i]) === q);
      return hit === undefined ? L[0] : hit;
    },
    i = take(ka, want[0], -1),
    j = take(kb, want[1], i);
  return [i, j];
}
/* Symbol einer Zutat: slot 0/1 wählbar (wenn es mehrere Güten gibt), slot -1 fest (dritter Stein) */
function bpSym(t, st, slot, multi) {
  const q = stQ(st),
    c = typeof invQC === 'function' ? invQC(q) : '#c9973a',
    ink = typeof invInk === 'function' ? invInk(c) : '#14181c',
    body = `${gemSVG(st)}<b>${stName(st)}</b><u style="background:${c};color:${ink}">${q}</u>`;
  return multi
    ? `<button type="button" class="bpb multi" data-a="bpq" data-v="${t}|${slot}" title="${esc(stNameQ(st))} – tippen wechselt die Güte" aria-label="${esc(stNameQ(st))}, Güte wechseln">${body}<i>⇅</i></button>`
    : `<span class="bpb" title="${esc(stNameQ(st))}">${body}</span>`;
}
/* „+ Symbol“ bleibt beim Umbruch zusammen */
const bpPlus = h => `<span class="bpw"><i class="bpp">+</i>${h}</span>`;
/* ein Bau-Eintrag; i0/j0 = bestes Paar aus buildOpts (liefert die beiden Rohstoffe) */
function bpEntry(t, i0, j0, mark) {
  const ka = S.stash[i0].k,
    kb = S.stash[j0].k;
  let [i, j] = bpResolve(t, ka, kb),
    ex = sumExtra(S.stash, i, j);
  if (i === undefined || j === undefined || ex === -2) {
    [i, j] = [i0, j0];
    ex = sumExtra(S.stash, i, j);
  }
  const q = qOf(S.stash[i], S.stash[j]),
    multi = [bpQs(ka, j).length > 1, bpQs(kb, i).length > 1];
  const key = 'b:' + t,
    hs = bpHeer(t);
  return `<div class="opt bopt${mark ? ' bm' : ''}${hs.cls}${bpOffen(key)}" data-ro="${roleOf({ t })}" role="button" tabindex="0" data-a="pkb" data-v="${i},${j}"${hs.cls ? ' aria-disabled="true"' : ''}>${oiT(t)}<span>${U[t].cre ? 'Beschwören' : 'Bauen'}: ${U[t].n} ${hs.note}${bpZeile(key, `<em class="bps">${bpSym(t, S.stash[i], 0, multi[0])}${bpPlus(bpSym(t, S.stash[j], 1, multi[1]))}${ex >= 0 ? bpPlus(bpSym(t, S.stash[ex], -1)) : ''}</em>`, q)}${bpMehr(key, prevBuild(t, q))}</span></div>`;
}
/* Stein, den eine Kombination verbraucht – Element-Stein (needEl, Stufe 3) oder Nebenstein (neben, Stufe 2,
   19-nebenstein.js) – deutlich im Eintrag: Symbol, Name und ob er im Lager liegt (Florens, 2.12.). Ohne Stein leer. */
const bpNeedKey = k => (RES[kombiStein(k)] ? kombiStein(k) : ''),
  bpNeedHas = k => !bpNeedKey(k) || S.stash.some(s => s && s.type === 'st' && s.k === bpNeedKey(k));
function bpNeed(k, short) {
  const e = bpNeedKey(k);
  if (!e) return '';
  /* der Stein, den das Kombinieren nimmt (der beste passende); seine Güte hebt die Güte (19-stufe3.js) */
  const st = volkNeedSt(k, S.stash) || S.stash.find(s => s && s.type === 'st' && s.k === e) || { type: 'st', k: e, q: 1 },
    ok = bpNeedHas(k),
    bn = ok ? s3BonusTxt(st) : '';
  const nb = kombiNeben(k),
    tt = nb ? `Braucht ${esc(RES[e].n)} als Nebenstein aus dem Lager (wird verbraucht, die Güte zählt nicht)` : `Braucht einen ${esc(RES[e].n)}-Stein aus dem Lager (wird verbraucht; die Einheit bekommt ${s3RegelTxt()})`;
  return `<em class="bpn ${ok ? 'ok' : 'miss'}${short ? ' sh' : ''}" title="${tt}">${gemSVG(st)}<b>${nb ? `${short ? '' : 'Nebenstein '}${RES[e].n}` : `${short ? '' : 'braucht '}${RES[e].n}-Stein`}</b><u>${ok ? '✓ im Lager' : '✕ fehlt'}${bn ? ` · ${bn}` : ''}</u></em>`;
}
/* Güte eines Platzes weiterschalten */
function bpCycle(v) {
  const [t, sl] = v.split('|'),
    slot = +sl,
    op = [...document.querySelectorAll('#opts .bopt')].find(e => e.querySelector(`[data-v="${t}|${slot}"]`));
  if (!op) return;
  const [i, j] = op.dataset.v.split(',').map(Number),
    mine = slot ? j : i,
    other = slot ? i : j,
    Q = bpQs(S.stash[mine].k, other),
    cur = stQ(S.stash[mine]),
    nx = Q[(Q.indexOf(cur) + 1) % Q.length],
    p = [stQ(S.stash[i]), stQ(S.stash[j])];
  p[slot] = nx;
  BP.pick[t] = p;
  S.msg = '';
}
/* Güte-Anzeige eines Charakters wie bei den Einheiten (Marke mit Zehnerleiste, qTier aus 43-rules.js); darunter,
   was die Güte bei Charakteren bewirkt: je Punkt CHQ.p mehr Wirkung auf das Regiment (Florens, 2.12.) */
const bpChQ = q =>
  q > 0 && typeof qTier === 'function'
    ? `<span class="gqm t${qTier(q)}"><b>Güte ${q}${q >= 10 ? ' · Höchstwert' : ''}</b><i class="gqb">${[...Array(10)].map((_, i) => `<u${i < q ? ' class="on"' : ''}></u>`).join('')}</i><em>Wirkung auf das Regiment +${Math.round(CHQ.p * q * 100)} %</em></span>`
    : '';
/* Charaktere in „Jetzt möglich“: nur, was sich gerade anwerben lässt (chAuto wählt die Steine) */
function bpChars() {
  if (typeof CHR === 'undefined' || typeof chAuto !== 'function') return [];
  return Object.entries(CHR)
    .filter(([, C]) => C.fac === S.fac && !C.free)
    .map(([c, C]) => {
      const auto = chAuto(c);
      if (!auto) return '';
      const aq = auto.reduce((a, i) => a + stQ(S.stash[i]), 0) - auto.length,
        gw = C.gen && typeof genVorher === 'function' ? genVorher() : ''; /* ein neuer General löst den alten ab – vorher sagen */
      const key = 'c:' + c;
      return `<div class="opt bopt bchr${bpOffen(key)}" data-ro="chr" role="button" tabindex="0" data-a="recruit" data-v="${c}|auto"><span class="oi">${chSVG(c)}</span><span>Anwerben: ${C.n} <span class="tag">${RKN[C.rk]}</span> ${bpZeile(key, `<em class="bps">${auto.map((i, n) => (n ? bpPlus(bpSym(c, S.stash[i], -1)) : bpSym(c, S.stash[i], -1))).join('')}</em>`, aq)}${bpMehr(key, `${C.gen ? 'General' : 'Charakter'} · Befehlsradius ${(CMDR[C.rk] || 15) + 5 * (CHLV - 1)} · ${gw && chHost(genJetzt()) ? 'führt das Regiment des alten Generals weiter' : 'zuweisen im Armeelager'}${bpChQ(aq)}`)}${gw ? `<em class="pv genw">⚑ ${gw}</em>` : ''}</span></div>`;
    })
    .filter(Boolean);
}
regAct({
  bpq: bpCycle,
  /* Werte einer Kachel auf- und zuklappen */
  bpAuf: v => {
    BP.auf.has(v) ? BP.auf.delete(v) : BP.auf.add(v);
    S.msg = '';
  }
});
