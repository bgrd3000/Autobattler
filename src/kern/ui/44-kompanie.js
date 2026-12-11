/* Autobattler · Oberfläche der Kompanie (Regeln: kern/regeln/33-kompanie.js, Doc claude/kompanie.md):
   - Hauptquartier (kompHQHTML): Talente ausbauen, Meilensteine, Zahlen der Kompanie; auf der Volkswahl und am Ende.
   - Abrechnung am Ende des Feldzugs (vor Chronik und Bestenliste, Hülle um lbOver).
   - Gesperrte Völker zeigt die Volkswahl (42-panels.js, facZu). Regeltext über REAKX. */
function kompPips(r, n) {
  return `<span class="kpip">${'●'.repeat(r)}${'○'.repeat(n - r)}</span>`;
}
function kompTalHTML(k, K) {
  const T = KTAL[k],
    r = Math.min(T.w.length, K.tal[k] || 0),
    c = KOMPQ.kosten[r],
    jetzt = r ? T.d(T.w[r - 1]) : 'Noch nicht ausgebaut.',
    dann = r < T.w.length ? `<small class="knext">Rang ${r + 1}: ${T.d(T.w[r])}</small>` : '';
  const knopf =
    r < T.w.length
      ? `<button class="btn kkauf" data-a="kompKauf" data-v="${k}"${K.xp < c ? ' disabled' : ''}>Ausbauen · ${c}</button>`
      : '<span class="kvoll">voll</span>';
  return `<li class="ktal${r ? ' an' : ''}"><div><b>${T.n}</b> ${kompPips(r, T.w.length)}<small>${jetzt}</small>${dann}</div>${knopf}</li>`;
}
function kompHQHTML(offen) {
  if (!kompOn()) return '';
  const K = kompLoad(),
    auf = offen || S.kompHQ;
  const kopf = `<button class="btn khq-k" data-a="kompHQ">🏰 Die Kompanie · Stufe ${kompStufe(K)} · <b>${K.xp}</b> Kriegserfahrung${auf ? ' ▴' : ' ▾'}</button>`;
  if (!auf) return `<div class="komp">${kopf}</div>`;
  const zw = Object.keys(KZWEIG)
      .map(
        z =>
          `<section class="kzw"><h4>${KZWEIG[z].ic} ${KZWEIG[z].n}</h4><ul>${Object.keys(KTAL)
            .filter(k => KTAL[k].z === z)
            .map(k => kompTalHTML(k, K))
            .join('')}</ul></section>`
      )
      .join(''),
    ms = Object.keys(KMEIL)
      .map(k => {
        const M = KMEIL[k];
        return `<li class="${K.ms[k] ? 'ok' : ''}">${K.ms[k] ? '✓' : '🔒'} <b>${M.n}</b> – ${M.d}<small>${kompFreiTxt(M)}</small></li>`;
      })
      .join('');
  const reset = S.kompResetQ
    ? `<button class="btn kreset ja" data-a="kompReset" data-v="1">Wirklich auflösen? Alles geht verloren.</button>`
    : `<button class="btn kreset" data-a="kompReset">Kompanie auflösen</button>`;
  return `<div class="komp on">${kopf}<p class="note">Kriegserfahrung bringt jede Schlacht, jeder Sieg, jede Trophäe und jede Schlacht über deinen Rekord hinaus. Ausbauen kostet ${KOMPQ.kosten.join(' / ')} je Rang. Feldzüge: ${K.runs} · Rekord: ${K.best} Schlachten · Siege: ${K.siege}.</p><div class="kzws">${zw}</div><h4>Meilensteine</h4><ul class="kms">${ms}</ul>${reset}</div>`;
}
/* Abrechnung am Ende des Feldzugs */
function kompOverHTML() {
  if (!kompOn() || !S.kompBank) return '';
  const sum = {};
  (S.kompE || []).forEach(e => (sum[e.g] = (sum[e.g] || 0) + e.n));
  const K = kompLoad(),
    st = kompStufe(K),
    neu = (S.kompNeu || []).filter(k => KMEIL[k]);
  return `<div class="kab"><h3 class="sbh">Die Kompanie</h3><ul>${Object.keys(sum)
    .map(g => `<li>${g}<b>+${sum[g]}</b></li>`)
    .join('')}<li class="kges">Kriegserfahrung<b>+${kompSumme()}</b></li></ul>${st > (S.kompVor || st) ? `<p class="kauf">Die Kompanie steigt auf Stufe ${st}.</p>` : ''}${neu
    .map(k => `<p class="kauf">Meilenstein „${KMEIL[k].n}“ – freigeschaltet: ${kompFreiTxt(KMEIL[k])}</p>`)
    .join('')}${kompHQHTML()}</div>`;
}
/* Volkswahl: Hauptquartier über der Liste; gesperrte Völker zeigen ihren Meilenstein */
function kompFacHTML() {
  return kompHQHTML();
}
function kompFacZu(f) {
  return facZu(f) ? `<small class="kzu">🔒 ${facZu(f)}</small>` : '';
}
{
  lbOver = huelle('lbOver', lbOver, function (weiter, ...a) {
    return kompOverHTML() + weiter.apply(this, a);
  });
  regAct({
    kompHQ: () => {
      S.kompHQ = !S.kompHQ;
      S.kompResetQ = 0;
    },
    kompKauf: v => (S.msg = kompKauf(v) || S.msg),
    kompReset: v => {
      if (!v) return (S.kompResetQ = 1);
      kompReset();
      S.kompResetQ = 0;
      S.msg = 'Die Kompanie ist aufgelöst. Die nächste beginnt von vorn.';
    }
  });
  REAKX.push(
    () =>
      `<b>Die Kompanie:</b> Dein Heer ist eine Söldnerkompanie, die zwischen den Feldzügen weiterlebt (in diesem Browser). Jede Schlacht, jeder Sieg, jede Trophäe und jede Schlacht über deinen Rekord hinaus bringt Kriegserfahrung. Im Hauptquartier (Volkswahl und Ende des Feldzugs) baust du damit Talente aus: Drill, Nachschub, Kommando und Ruf. Meilensteine schalten weitere Völker und Wanderer frei. Ab Schlacht ${AIX.from} werden die Feinde mit jeder Schlacht stärker – am Anfang hält eine junge Kompanie nicht lange durch.`
  );
}
