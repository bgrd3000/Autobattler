/* Autobattler · Erklärung der neuen Völker (Florens, 2.12.: „Die Mechaniken der neuen Völker müssen erklärt werden“)
   Je Volk eine gegliederte Erklärung: Kern in einem Satz, Abschnitte mit kurzen Punkten, Tipps und die Zeichen der
   Volks-KI am Feldzeichen. Zahlen kommen aus den Stellschrauben des Volkes (VOLK[f].q), der Stein für Stufe 3 aus den
   Einheiten (needEl) und die Zeichen aus VOLK[f].tasks – so bleibt der Text richtig, wenn sich Werte ändern.
   Gezeigt wird sie bei der Volkswahl (ⓘ), in den Regeln (Völker) und über den Knopf „Volk“ während des Feldzugs
   (volkHelpOpen). Ein künftiges Volk trägt hier seinen Eintrag in VHELP ein. */
const VHELP = volkTeil('hilfe');
const pctT = x => `${String(Math.round(x * 1000) / 10).replace('.', ',')} %`;
/* Stufe-3-Einheiten mit Stein (needEl) */
const volkNeedList = f =>
  Object.keys(U)
    .filter(c => U[c].fac === f && U[c].needEl && RES[U[c].needEl] && !U[c].rsec)
    .map(c => `${U[c].n}: ${RES[U[c].needEl].n}-Stein`);
/* Stufe-2-Kombinationen mit Nebenstein (19-nebenstein.js) */
const volkNebenList = f => nebenListe(f).map(([c, k]) => `${U[c].n}: ${RES[k].n}`);
/* ganze Erklärung als HTML; kurz = nur Kern und Abschnitte (Volkswahl) */
function volkHelpHTML(f, kurz) {
  const V = VOLK[f];
  if (!V || !VHELP[f]) return '';
  const H = VHELP[f](V.q || {}),
    st = volkNeedList(f),
    nb = volkNebenList(f),
    tk = Object.values(V.tasks || {});
  const ul = L => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`;
  return (
    `<div class="vhelp"><p class="vkern">${H.kern}</p>` +
    H.teile.map(([h, L]) => `<h4>${h}</h4>${ul(L)}`).join('') +
    (nb.length ? `<h4>Stufe 2 braucht einen Nebenstein</h4>${ul(['ein Rohstoff, den das Volk sonst wenig nutzt; er wird beim Kombinieren verbraucht', ...nb])}` : '') +
    (st.length ? `<h4>Stufe 3 braucht einen Stein</h4>${ul(['beim Kombinieren wird er aus dem Lager verbraucht', ...st])}` : '') +
    (kurz
      ? ''
      : (tk.length
          ? `<h4>Zeichen am Feldzeichen (eigenes Heer)</h4><ul class="vzei">${tk.map(([s, , t]) => `<li><b>${s}</b> ${t}</li>`).join('')}</ul>`
          : '') + `<h4>Tipps</h4>${ul(H.tipps)}`) +
    '</div>'
  );
}
/* Fenster während des Feldzugs (Knopf „Volk“) */
function volkHelpOpen() {
  if (typeof document === 'undefined' || !S || !VHELP[S.fac]) return;
  let m = document.getElementById('vhelpM');
  if (!m) {
    m = document.createElement('div');
    m.id = 'vhelpM';
    m.className = 'vhelpM';
    document.body.append(m);
    m.addEventListener('click', e => {
      if (e.target === m || e.target.closest('[data-vh="x"]')) m.classList.remove('on');
    });
  }
  m.innerHTML = `<div class="vhbox"><div class="vhhd"><b>${FAC[S.fac].n}</b><button class="btn sm" data-vh="x">Schließen ✕</button></div>${volkHelpHTML(S.fac)}</div>`;
  m.classList.add('on');
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') {
  regAct({ vhelp: () => volkHelpOpen() });
  /* Menü: Abschnitt „Dein Volk“ nur bei Völkern mit Erklärung */
  hookOn('menu', () => {
    const d = document.getElementById('vhD');
    if (!d) return;
    d.hidden = !(S && VHELP[S.fac]);
    if (!d.hidden) document.getElementById('vhB').innerHTML = volkHelpHTML(S.fac);
  });
  /* in den ersten beiden Schlachten ein Knopf in der Statuszeile */
  hookOn('render', () => {
    const st = document.getElementById('status');
    if (!st || !S || !VHELP[S.fac] || S.phase !== 'build' || (S.round || 0) > 1 || st.querySelector('.vhbtn')) return;
    st.insertAdjacentHTML('beforeend', `<button class="btn sm vhbtn" data-a="vhelp">ⓘ So kämpft ${FAC[S.fac].n}</button>`);
  });
}
