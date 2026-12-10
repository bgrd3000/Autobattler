/* Autobattler · Fassung der Schmiede (Florens, 1.12.): Der ERSTE Stein bestimmt, was entsteht – und die Fassung zeigt es.
     leer        → eine einzelne Fassung wartet auf den ersten Stein
     Werkstoff   → Schmieden: Der Werkstoff sitzt groß in der Fassung und schaltet so viele kleine Plätze für
                   Element-Steine frei, wie seine Güte hergibt (forgeSlots, 17-forge.js). Mehr gehen nicht hinein.
                   Weitere Werkstoffe passen nicht dazu (Florens, 4.12.: Verbinden lässt sich nur ein Werkstoff mit
                   mindestens einem Element-Stein – keine einfache Ausrüstung aus Werkstoffen mehr).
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
    /* weitere Werkstoffe passen nicht (nur zum Veredeln, siehe more) */
    return false;
  }
  if (m === 'element') return isElSt(st) && sel.length < ALCMAX;
  return more;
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
  if (m === 'leer' && forgeFertigHTML()) return forgeFertigHTML();
  if (m === 'leer')
    return `<div class="fmount leer"><div class="fmh">Setze den ersten Stein ein</div><div class="fmr">${fmSock(null, 0, 'main', 'erster Stein')}</div><p class="fmn"><b>Werkstoff</b> (Kristall, Stein, Silber, Arkan): schmieden – <b>Kräuter</b>: brauen. Die Güte öffnet Plätze für Element-Steine. <b>Drei gleiche Steine</b>: veredeln.</p></div>`;
  /* zwei oder drei gleiche Steine: Veredeln – drei Plätze, nur derselbe Stein passt */
  if (n > 1 && alcSame(sel) && refinable(sel[0]) || m === 'roh')
    return `<div class="fmount roh"><div class="fmh">Veredeln · nur ${alcNm(sel[0])} passt noch (${n}/${REFN})</div><div class="fmr">${sel.map((st, j) => fmSock(st, idx[j], 'sub', '')).join('')}${rest(REFN - n, 'sub', 'gleicher')}</div></div>`;
  if (m === 'schmiede') {
    const w = sel[0],
      k = forgeSlots(w),
      F = FORGE.form[w.k],
      el = sel.slice(1);
    return `<div class="fmount schmiede"><div class="fmh">${F.sl === 'c' ? '⚗' : '⚒'} ${SLN[F.sl]} · ${F.sl === 'c' ? 'Kessel' : 'Fassung'} für ${k} ${k === 1 ? 'Element-Stein' : 'Element-Steine'} (${el.length}/${k})</div><div class="fmr">${fmSock(w, idx[0], 'main', '')}<i class="fmbar" aria-hidden="true"></i><div class="fms">${el.map((st, j) => fmSock(st, idx[j + 1], 'sub', '')).join('')}${rest(k - el.length, 'sub', 'Element')}</div></div></div>`;
  }
  return `<div class="fmount element"><div class="fmh">Nur Element-Steine passen noch (${n}/${ALCMAX})</div><div class="fmr">${sel.map((st, j) => fmSock(st, idx[j], 'sub', '')).join('')}${rest(ALCMAX - n, 'sub', 'Element')}</div><p class="fmn">Zum Schmieden nimm den Stein heraus und setze zuerst einen <b>Werkstoff</b> ein.</p></div>`;
}
/* Nach dem Schmieden (Florens, 10.12.: „beim schmieden sollte der neue gegenstand nach dem schmieden im feld stehen, wo
   vorher der grundstein drinlag“): Das Stück – Gegenstand, Wesen oder Charakter – steht im großen Platz des Grundsteins,
   bis der nächste Stein eingesetzt wird (alcPick/alcSet löschen S.alcOut). Rechts daneben stehen seine Werte auf einer
   Tafel (Florens, 10.12., abends: „erscheint jetzt der Gegenstand doppelt … Ich hätte gerne die Werte rechts neben dem
   Gegenstand“) – die Karte unter der Fassung (alcOutHTML) entfällt dann. Veredelte Steine nicht: die liegen wieder bei
   den Steinen über der Fassung, ihr Ergebnis bleibt in der Karte. '' = nichts. */
function forgeFertigHTML() {
  const O = S.alcOut,
    T = O && O.type !== 'st' && !(S.alc || []).length && typeof alcOutTeile === 'function' ? alcOutTeile(O) : null;
  if (!T) return '';
  const wort = O.st && O.st[0] && O.st[0].k === 'u' ? 'Gebraut' : 'Geschmiedet';
  return `<div class="fmount leer fertig"><div class="fmh">${wort}</div><div class="fmr"><span class="eslot on main" title="${esc(T.nm)}"><span class="esock"><span class="estone">${T.ic}</span></span></span><div class="fmwerte stafel">${O.isNew ? '<span class="enew">Neu im Rezeptbuch</span>' : ''}<strong>${T.nm}</strong><small>${T.kd}</small>${T.body}</div></div><p class="fmn">Setze einen Stein ein, um weiterzumachen.</p></div>`;
}
/* Fassung samt Werkstatt-Bild (42-forge-fx.js): Klasse wk-… färbt sie (Schmiede warm, Braustube grün, Schleifbank kühl) */
function forgeMountHTML(idx, sel) {
  const h = forgeMountCore(idx, sel);
  if (typeof forgeDeco !== 'function') return h;
  return h
    .replace('class="fmount ', `class="fmount wk-${alcKind(sel) || 'kalt'}${FFX.on ? ` busy" style="--sc:${FFX.c || '#ffd27a'}` : ''} `)
    .replace(/<\/div>$/, forgeDeco(sel) + forgeFxHTML() + '</div>');
}
