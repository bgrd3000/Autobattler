/* Autobattler · Bauen mit Rohstoff-Symbolen und Güte-Wahl (Florens, 2.12.)
   Im Bau-Eintrag stehen die Zutaten als Symbole (Bild des Steins, Name, Güte in der Farbe ihrer Stufe).
   Liegt ein Rohstoff in mehreren Güteklassen im Lager, trägt sein Symbol ein ⇅: Tipp darauf wechselt zur
   nächstniedrigeren vorhandenen Güte (am Ende wieder zur besten). Vorschau und Bau rechnen mit der Wahl.
   Die Wahl gilt je Einheitentyp und nur für die Anzeige (BP.pick) – am Spielstand ändert sie nichts.
   Benutzt von buildOpts (42-panels.js): bpEntry(t, i, j, mark) baut den Eintrag; Aktion bpq wechselt die Güte.
   Charaktere stehen ebenfalls in der Liste (bpChars): anwerben wie Einheiten, bezahlt wird mit den besten Steinen. */
const BP = { pick: {} };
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
  return `<div class="opt bopt${mark ? ' bm' : ''}" data-ro="${roleOf({ t })}" role="button" tabindex="0" data-a="pkb" data-v="${i},${j}">${oiT(t)}<span>${U[t].cre ? 'Beschwören' : 'Bauen'}: ${U[t].n} <em class="bps">${bpSym(t, S.stash[i], 0, multi[0])}${bpPlus(bpSym(t, S.stash[j], 1, multi[1]))}${ex >= 0 ? bpPlus(bpSym(t, S.stash[ex], -1)) : ''}</em><em class="pv">→ ${prevBuild(t, q)}</em></span></div>`;
}
/* Seltener Element-Stein, den eine Kombination verbraucht (needEl, 19-volk.js) – deutlich im Eintrag:
   Symbol, Name und ob er im Lager liegt (Florens, 2.12.). Ohne needEl leer. */
const bpNeedKey = k => (U[k] && U[k].needEl && RES[U[k].needEl] ? U[k].needEl : ''),
  bpNeedHas = k => !bpNeedKey(k) || S.stash.some(s => s && s.type === 'st' && s.k === bpNeedKey(k));
function bpNeed(k, short) {
  const e = bpNeedKey(k);
  if (!e) return '';
  const st = S.stash.find(s => s && s.type === 'st' && s.k === e) || { type: 'st', k: e, q: 1 },
    ok = bpNeedHas(k);
  return `<em class="bpn ${ok ? 'ok' : 'miss'}${short ? ' sh' : ''}" title="Braucht einen ${esc(RES[e].n)}-Stein aus dem Lager (wird verbraucht)">${gemSVG(st)}<b>${short ? '' : 'braucht '}${RES[e].n}-Stein</b><u>${ok ? '✓ im Lager' : '✕ fehlt'}</u></em>`;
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
      return `<div class="opt bopt bchr" data-ro="chr" role="button" tabindex="0" data-a="recruit" data-v="${c}|auto"><span class="oi">${chSVG(c)}</span><span>Anwerben: ${C.n} <span class="tag">${RKN[C.rk]}</span> <em class="bps">${auto.map((i, n) => (n ? bpPlus(bpSym(c, S.stash[i], -1)) : bpSym(c, S.stash[i], -1))).join('')}</em><em class="pv">→ ${C.gen ? 'General' : 'Charakter'} · Befehlsradius ${(CMDR[C.rk] || 15) + 5 * (CHLV - 1)} · ${gw && chHost(genJetzt()) ? 'führt das Regiment des alten Generals weiter' : 'zuweisen im Armeelager'}${bpChQ(aq)}</em>${gw ? `<em class="pv genw">⚑ ${gw}</em>` : ''}</span></div>`;
    })
    .filter(Boolean);
}
regAct({ bpq: bpCycle });
