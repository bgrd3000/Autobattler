/* Autobattler · Schmiede: Vorschau und Wahl der Paar-Fähigkeit in der Fassung (Florens, 9.12., Auftrag A: „der Spieler wählt
   beim Schmieden eine davon, Vorschau vor dem Verbrauch"; Doc claude/schmiede-rezepte.md).
   Unter dem Knopf „Schmieden": was entstehen wird (forgePlan, 17-forge.js) – Wesen, Rezept-Artefakt oder Gegenstand mit
   Werten und Fähigkeiten; bei einem Steinpaar drei Knöpfe zur Wahl (S.alcPw = { k: Paar, i: Wahl }, gilt für dieses Paar).
   Hülle um forgeHint; Aktion alcPaar. */

function forgeWahlHTML(sel) {
  if (!sel || !sel.length || !forgeOk(sel)) return '';
  const pw = forgeWahlIdx(sel),
    P = forgePlan(sel, pw);
  if (!P) return '';
  if (P.wesen) {
    const t = P.wesen.t;
    return `<div class="fgw stafel"><p class="note">✦ <b>Wesen-Rezept:</b> ${esc(U[t] ? U[t].n : '')} schließt sich deinem Heer an.</p></div>`;
  }
  const R = RELI[P.id],
    kopf = P.rez >= 0 ? `✦✦ <b>Artefakt-Rezept:</b> ${esc(R.n)}` : `<b>${esc(R.n)}</b>`,
    knoepfe = P.paar
      ? `<div class="fgwk" role="group" aria-label="Fähigkeit des Steinpaars">${PAAR[P.paar.k]
          .map((o, i) => `<button class="btn${i === pw ? ' on' : ''}" data-a="alcPaar" data-v="${i}" aria-pressed="${i === pw}">${esc(o.n)}</button>`)
          .join('')}</div>`
      : '',
    paarTxt = P.paar ? `<p class="note">${esc(paarName(P.paar.k))}: wähle eine Fähigkeit.</p>` : '',
    warn = [
      P.rezSchwach >= 0 ? `Die Mischung ist ein Artefakt-Rezept (${esc(SECRET[P.rezSchwach].n)}) – jeder Stein braucht mindestens Güte ${SECQ}.` : '',
      P.wesenSchwach && !P.wesenSchwach.ok ? `Die Mischung ist ein Wesen-Rezept – jeder Stein braucht mindestens Güte ${P.wesenSchwach.minQ}.` : ''
    ]
      .filter(Boolean)
      .map(t => `<p class="note">${t}</p>`)
      .join('');
  return `<div class="fgw stafel">${paarTxt}${knoepfe}<p class="note">Entsteht: ${kopf} – ${esc(relDescQ(P.id, P.q))}</p>${warn}</div>`;
}
/* Wahl der Paar-Fähigkeit merken (für das Paar der aktuellen Steine) */
function alcPaar(v) {
  const sel = (S.alc || []).map(i => S.stash[i]).filter(Boolean),
    w = sel.find(isForm),
    p = w ? paarVon(w.k, sel.filter(isElSt).map(st => [RES[st.k].el, Math.min(6, stQ(st))])) : null;
  if (p) S.alcPw = { k: p.k, i: Math.max(0, Math.min(PAAR[p.k].length - 1, +v || 0)) };
}
regAct({ alcPaar });
forgeHint = huelle('forgeHint', forgeHint, function (weiter, sel) {
  return weiter(sel) + forgeWahlHTML(sel);
});
