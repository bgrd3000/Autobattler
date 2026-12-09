/* Autobattler · Bilanz nach der Schlacht (Florens, 9.12.: „Klareres Ergebnis nach Schlachten. Was habe ich verloren
   oder gewonnen? Welche Einheit hat die Armee evtl. verlassen etc.")
   Vor dem Kampf wird das Heer festgehalten (Regimenter, Charaktere, Lager, Leben), nach „Weiter" – wenn Belohnungen,
   Folgen, Treue und Beute verrechnet sind – verglichen. Die Bilanz steht oben in der Kartenwahl.
   Rein vergleichend: Die Module, die etwas ändern, müssen nichts melden. Steht nur im Einzelspiel. */

/* Zustand des eigenen Heeres als einfache Liste (wird mit dem Spielstand gespeichert) */
function bilBild() {
  const L = { u: {}, c: {}, l: {}, leben: typeof livesLeft === 'function' ? livesLeft() : 0 };
  for (const u of S.units || []) if (U[u.t]) L.u[u.uid] = { t: u.t, s: u.s || 1, el: u.el || '' };
  for (const ch of typeof allCh === 'function' ? allCh() : []) if (ch && CHR[ch.c]) L.c[ch.id] = ch.c;
  for (const st of S.stash || []) {
    const n = bilDing(st);
    if (n) L.l[n] = (L.l[n] || 0) + 1;
  }
  return L;
}
/* Name eines Lager-Dings für die Bilanz */
function bilDing(st) {
  if (!st) return '';
  if (st.type === 'rel') return RELI[st.r] ? RELI[st.r].n : '';
  if (st.type === 'st' && RES[st.k]) return RES[st.k].n + (stQ(st) > 1 ? ' ' + '◆'.repeat(stQ(st)) : '');
  return '';
}
/* Unterschied zweier Bilder: Zeilen [Art, Text] – Art 'plus' oder 'minus' */
function bilDiff(A, B) {
  const Z = [];
  for (const id in A.u) {
    const a = A.u[id],
      b = B.u[id];
    if (!b) Z.push(['minus', `${uSatz(a.t, 'hat')} das Heer verlassen`]);
    else if (b.t !== a.t) Z.push(['plus', `${uSubj(a.t)} ${uPl(a.t) ? 'wurden' : 'wurde'} zu ${uFall(b.t, 'd', 0)}`]);
    else if (b.s > a.s) Z.push(['plus', `${uSatz(b.t, 'ist')} jetzt ${'★'.repeat(b.s)}`]);
    else if (b.s < a.s) Z.push(['minus', `${uSatz(b.t, 'ist')} nur noch ${'★'.repeat(b.s)}`]);
  }
  for (const id in B.u) if (!A.u[id]) Z.push(['plus', `${uSatz(B.u[id].t, 'schließt')} sich an`]);
  for (const id in A.c) if (!B.c[id]) Z.push(['minus', `${CHR[A.c[id]].n} ist fort`]);
  for (const id in B.c) if (!A.c[id]) Z.push(['plus', `${CHR[B.c[id]].n} schließt sich an`]);
  const ks = new Set([...Object.keys(A.l), ...Object.keys(B.l)]),
    plus = [],
    minus = [];
  for (const k of ks) {
    const d = (B.l[k] || 0) - (A.l[k] || 0);
    if (d > 0) plus.push(`${d > 1 ? d + '× ' : ''}${k}`);
    if (d < 0) minus.push(`${-d > 1 ? -d + '× ' : ''}${k}`);
  }
  if (plus.length) Z.push(['plus', `Ins Lager: ${plus.join(', ')}`]);
  if (minus.length) Z.push(['minus', `Aus dem Lager: ${minus.join(', ')}`]);
  if (B.leben < A.leben) Z.push(['minus', `Ein Leben verloren – noch ${B.leben}`]);
  return Z;
}
/* vor jedem Kampf im Einzelspiel festhalten */
fight = huelle('fight', fight, function (weiter, ...a) {
  if (S && !S.mp && S.phase === 'build') {
    S.bil0 = bilBild();
    S.bil = null;
  }
  return weiter(...a);
});
/* nach „Weiter": vergleichen, sobald die Kartenwahl steht */
next = huelle('next', next, function (weiter, ...a) {
  const r = weiter(...a);
  if (S && !S.mp && S.bil0) S.bil = { out: S.bil0.out || (S.res && S.res.out), z: bilDiff(S.bil0, bilBild()) };
  if (S && S.bil0 && S.res) S.bil0.out = S.res.out;
  return r;
});
/* Nach Kartenwahl und Ereignissen (neue Runde, Draft): Bilanz neu rechnen – mit allem, was seit der Schlacht kam –
   und im Draft oben zeigen, bis der erste Stein genommen ist */
hookOn('render', () => {
  if (!S || S.mp || !S.bil0 || S.phase !== 'build') return;
  S.bil = { out: S.bil0.out, z: bilDiff(S.bil0, bilBild()), draft: 1 };
  S.bil0 = null;
});
hookOn('render', () => {
  if (!S || !S.bil || !S.bil.draft || typeof document === 'undefined' || !$('status')) return;
  if (S.phase !== 'build' || S.step !== 'draft') return void (S.bil = null);
  if (S.dr && S.dr.p + S.dr.pk > 0) return void (S.bil = null);
  $('status').innerHTML = bilHTML() + $('status').innerHTML;
});
/* Kasten oben in der Kartenwahl */
function bilHTML() {
  if (!S || !S.bil) return '';
  const Z = S.bil.z,
    kopf = S.bil.out === 'win' ? 'Sieg' : 'Niederlage';
  return `<div class="bilanz"><h3>Bilanz der Schlacht · ${kopf}</h3>${
    Z.length
      ? `<ul>${Z.map(([k, t]) => `<li class="${k}">${k === 'plus' ? '+' : '−'} ${t}</li>`).join('')}</ul>`
      : '<p>Nichts gewonnen, nichts verloren – das Heer zieht unverändert weiter.</p>'
  }</div>`;
}
routeModal = huelle('routeModal', routeModal, function (weiter, ...a) {
  const h = weiter(...a),
    b = bilHTML();
  return b ? h.replace(/(<\/div>)/, `$1${b}`) : h;
});
