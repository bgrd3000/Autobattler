/* Autobattler · Fassung der Schmiede (Florens, 1.12.): Der ERSTE Stein bestimmt, was entsteht – und die Fassung zeigt es.
     leer        → eine einzelne Fassung wartet auf den ersten Stein
     Werkstoff   → Schmieden: Der Werkstoff sitzt groß in der Fassung und schaltet so viele kleine Plätze für
                   Element-Steine frei, wie seine Güte hergibt (forgeSlots, 17-forge.js). Mehr gehen nicht hinein.
                   Statt Element-Steinen dürfen auch weitere Werkstoffe dazu (einfache Ausrüstung nach Rezept,
                   zusammen höchstens ALCMAX) – dann aber keine Element-Steine mehr.
     Element     → Über der Fassung steht, dass nur weitere Element-Steine hineinpassen (bis ALCMAX). Nach den
                   Regeln ergeben Element-Steine allein nichts außer Veredeln (drei gleiche) – das steht dabei.
     Rohstoff    → Veredeln: nur dieselben Steine noch einmal (REFN gleiche).
   Drei gleiche Steine werden wie bisher veredelt – auch drei gleiche Werkstoffe oder Element-Steine.
   alcMode / alcAllow sind die Regel (auch von alcPick in 31-actions.js benutzt), forgeMountHTML zeichnet die Fassung
   (aus enchPanel in 42-panels.js). Fehlt dieses Modul, gilt dort das alte Verhalten (einfache Reihe von Fassungen). */
const alcMode = sel => (!sel.length ? 'leer' : isForm(sel[0]) ? 'schmiede' : isElSt(sel[0]) ? 'element' : 'roh');
/* alle bisher gleich (Weg zum Veredeln)? */
const alcSame = sel => sel.length > 0 && sel.every(s => sameSt(s, sel[0]));
/* darf der Stein st zu den schon eingesetzten (sel, Reihenfolge wie eingesetzt) dazu? */
function alcAllow(sel, st) {
  if (!alcOk(st) && !refinable(st)) return false;
  const m = alcMode(sel),
    f = sel[0],
    /* dritter gleicher Stein zum Veredeln */
    more = alcSame(sel) && sameSt(st, f) && refinable(f) && sel.length < REFN;
  if (m === 'leer') return true;
  if (m === 'schmiede') {
    const rest = sel.slice(1);
    if (more) return true;
    /* Element-Steine, solange nur Element-Steine dabei sind und die Fassung Plätze hat */
    if (isElSt(st)) return rest.every(isElSt) && rest.length < forgeSlots(f);
    /* weitere Werkstoffe (einfache Ausrüstung nach Rezept), solange kein Element-Stein dabei ist */
    return isGearRes(st) && !rest.some(isElSt) && sel.length < ALCMAX;
  }
  if (m === 'element') return isElSt(st) && sel.length < ALCMAX;
  return more;
}
/* Lässt sich aus den eingesetzten Steinen etwas herstellen (Knopf „Herstellen“)? Eine Regel für die Fassung
   (enchPanel) und für die Vorschläge „Jetzt möglich“ (alcPossible) – was vorgeschlagen wird, muss auch gehen
   (Florens, 4.12.: „Es werden bei Alchemie Rezepte vorgeschlagen, die nicht funktionieren“).
   Nicht herstellbar: drei gleiche (die werden veredelt), Element-Steine ohne Werkstoff, und Element-Steine zusammen
   mit mehr als einem Werkstoff oder mehr Steinen, als die Fassung des Werkstoffs Plätze hat. */
function alcCanMix(sel) {
  if (!sel.length || !sel.every(alcOk) || canRefine3(sel) || sel.every(isElSt)) return false;
  const fw = sel.some(isForm) && sel.some(isElSt); /* Werkstoff mit Element-Steinen: nur als Schmiedestück */
  return !fw || forgeOk(sel);
}
/* eine Fassung: gefüllt = Knopf zum Herausnehmen (v = Platz im Lager), leer = Platzhalter */
function fmSock(st, v, cls, empty) {
  const stone = s => `<span class="estone">${gemSVG(s)}</span>`;
  return st
    ? `<button class="eslot on ${cls}" data-a="alcPick" data-v="${v}" title="herausnehmen" style="--sc:${(RES[st.k] && RES[st.k].c) || '#ff9a3c'}"><span class="esock">${stone(st)}</span><small>${alcNm(st)}</small></button>`
    : `<span class="eslot ${cls}"><span class="esock"></span><small>${empty}</small></span>`;
}
/* die Fassung mit Überschrift je nach erstem Stein; idx = S.alc (Plätze im Lager), sel = die Steine dazu */
function forgeMountCore(idx, sel) {
  const m = alcMode(sel),
    n = sel.length,
    rest = (k, cls, txt) => [...Array(Math.max(0, k)).keys()].map(() => fmSock(null, 0, cls, txt)).join('');
  if (m === 'leer')
    return `<div class="fmount leer"><div class="fmh">Setze den ersten Stein ein</div><div class="fmr">${fmSock(null, 0, 'main', 'erster Stein')}</div><p class="fmn"><b>Werkstoff</b> (Kristall, Stein, Silber, Arkan): schmieden – <b>Kräuter</b>: brauen. Die Güte öffnet Plätze für Element-Steine. <b>Drei gleiche Steine</b>: veredeln.</p></div>`;
  /* zwei oder drei gleiche Steine: Veredeln – drei Plätze, nur derselbe Stein passt */
  if (n > 1 && alcSame(sel) && refinable(sel[0]) || m === 'roh')
    return `<div class="fmount roh"><div class="fmh">Veredeln · nur ${alcNm(sel[0])} passt noch (${n}/${REFN})</div><div class="fmr">${sel.map((st, j) => fmSock(st, idx[j], 'sub', '')).join('')}${rest(REFN - n, 'sub', 'gleicher')}</div></div>`;
  /* Werkstoff mit weiteren Werkstoffen (kein Element-Stein): einfache Ausrüstung nach Rezept */
  if (m === 'schmiede' && n > 1 && !sel.slice(1).some(isElSt))
    return `<div class="fmount roh"><div class="fmh">⚒ Einfache Ausrüstung · nur Werkstoffe passen noch (${n}/${ALCMAX})</div><div class="fmr">${sel.map((st, j) => fmSock(st, idx[j], 'sub', '')).join('')}${rest(ALCMAX - n, 'sub', 'Werkstoff')}</div></div>`;
  if (m === 'schmiede') {
    const w = sel[0],
      k = forgeSlots(w),
      F = FORGE.form[w.k],
      el = sel.slice(1);
    return `<div class="fmount schmiede"><div class="fmh">${F.sl === 'c' ? '⚗' : '⚒'} ${SLN[F.sl]} · ${F.sl === 'c' ? 'Kessel' : 'Fassung'} für ${k} ${k === 1 ? 'Element-Stein' : 'Element-Steine'} (${el.length}/${k})</div><div class="fmr">${fmSock(w, idx[0], 'main', '')}<i class="fmbar" aria-hidden="true"></i><div class="fms">${el.map((st, j) => fmSock(st, idx[j + 1], 'sub', '')).join('')}${rest(k - el.length, 'sub', 'Element')}</div></div></div>`;
  }
  return `<div class="fmount element"><div class="fmh">Nur Element-Steine passen noch (${n}/${ALCMAX})</div><div class="fmr">${sel.map((st, j) => fmSock(st, idx[j], 'sub', '')).join('')}${rest(ALCMAX - n, 'sub', 'Element')}</div><p class="fmn">Zum Schmieden nimm den Stein heraus und setze zuerst einen <b>Werkstoff</b> ein.</p></div>`;
}
/* Fassung samt Werkstatt-Bild (42-forge-fx.js): Klasse wk-… färbt sie (Schmiede warm, Braustube grün, Schleifbank kühl) */
function forgeMountHTML(idx, sel) {
  const h = forgeMountCore(idx, sel);
  if (typeof forgeDeco !== 'function') return h;
  return h
    .replace('class="fmount ', `class="fmount wk-${alcKind(sel) || 'kalt'}${FFX.on ? ' busy' : ''} `)
    .replace(/<\/div>$/, forgeDeco(sel) + forgeFxHTML() + '</div>');
}
