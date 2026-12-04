/* Autobattler · Rezeptbuch der Alchemie (0.17)
   Das Buch füllt sich mit jedem Versuch: alcCombine meldet das Ergebnis über den Hook 'alc', gemerkt wird je Gerät
   (localStorage, Schlüssel ALCB_K) nur der Schlüssel der Mischung. Gezeigt wird Entdecktes mit Zutaten und Wirkung,
   Unentdecktes nur als Zähler je Abschnitt. Mischungen ohne Rezept stehen unter „Ohne Rezept“.
   Schlüssel: 'e' + Rezept eines Wesens/Charakters (ALC, seit 1.12. nur als Artefakt der Schmiede) oder 'g' + Ausrüstungs-Mischung mit Rohstoffen (GALC). */
const ALCB_K = 'kampagne.alcbook';
const alcbGet = () => ls.get(ALCB_K, []);
function alcbAdd(id) {
  const L = alcbGet();
  if (!id || L.includes(id)) return false;
  L.push(id);
  ls.set(ALCB_K, L.slice(-600));
  return true;
}
/* Schlüssel einer Mischung aus den verwendeten Steinen */
function alcbKey(stones) {
  if (stones.some(isGearRes)) return 'g' + gearKey(stones.map(st => (RES[st.k].el ? RES[st.k].el : grSym(st))).join(''));
  return 'e' + essKey(stones.map(st => RES[st.k].el || '').join(''));
}
/* Zutaten als Text: Elemente, Rohstoffe, edle Rohstoffe */
const alcbIng = id =>
  [...id.slice(1)]
    .map(c => (EL[c] ? EL[c].n : GRD.indexOf(c) >= 5 ? 'edel: ' + RES[grRes(c)].n : RES[grRes(c)].n))
    .join(' + ');
/* Eintrag zu einem Schlüssel: Name, Abschnitt, Wirkung, ob es ein Rezept ist */
function alcbEntry(id) {
  const k = id.slice(1);
  if (id[0] === 'g') {
    const r = gearDef(k);
    return { id, n: RELI[r].n, sec: GALC[k] ? SLN[slotOf(r)] : 'Ohne Rezept', d: relDescQ(r, 3), rec: !!GALC[k] };
  }
  const R = alcResult(k);
  if (!R) return null;
  if (R.type === 'u') {
    const T = U[R.t];
    return { id, n: T.n, sec: 'Wesen', d: `${T.hp} LP · Angriff ${T.atk} · Rüstung ${T.arm}`, rec: true };
  }
  if (R.type === 'ch') {
    const C = CHR[R.c],
      sp = C.fx && C.fx.spell && SPL[C.fx.spell];
    return { id, n: C.n, sec: 'Charakter', d: sp ? `Zauber ${sp.n}: ${typeof sp.d === 'function' ? sp.d(CHLV) : sp.d}` : '', rec: true };
  }
  const rec = !!(ALC[k] && ALC[k].it);
  return { id, n: RELI[R.r].n, sec: rec ? SLN[slotOf(R.r)] : 'Ohne Rezept', d: relDescQ(R.r, 3), rec };
}
/* Wie viele Rezepte es je Abschnitt gibt (für die Zähler) */
function alcbTotals() {
  const T = {};
  const add = s => (T[s] = (T[s] || 0) + 1);
  for (const k in ALC) if (ALC[k].u || ALC[k].ch) add(ALC[k].u ? 'Wesen' : 'Charakter'); /* Gegenstände nur noch aus der Schmiede */
  /* Ausrüstung aus Werkstoffen ohne Element-Stein gibt es nicht mehr (Florens, 4.12.) – keine Zähler dafür */
  return T;
}
function alcbHTML() {
  /* nur Wesen und Charaktere: alte Einträge (Ausrüstung aus Werkstoffen, Element-Alchemie) stehen nicht mehr im Buch */
  const E = alcbGet().map(alcbEntry).filter(e => e && (e.sec === 'Wesen' || e.sec === 'Charakter')),
    T = alcbTotals(),
    secs = ['Wesen', 'Charakter', ...Object.values(SLN)].filter((s, i, a) => T[s] && a.indexOf(s) === i),
    found = E.filter(e => e.rec).length,
    total = Object.values(T).reduce((a, b) => a + b, 0),
    row = e => `<div class="abr"><b>${esc(e.n)}</b><span>${esc(alcbIng(e.id))}</span><small>${esc(e.d)}</small></div>`,
    blk = s => {
      const L = E.filter(e => e.sec === s).sort((a, b) => a.n.localeCompare(b.n, 'de')),
        miss = (T[s] || 0) - L.length;
      return `<div class="abs"><h4>${s} <small>${L.length}/${T[s]}</small></h4>${L.map(row).join('')}${miss > 0 ? `<p class="note">??? – noch ${miss} unentdeckt</p>` : ''}</div>`;
    },
    plain = E.filter(e => !e.rec).sort((a, b) => a.n.localeCompare(b.n, 'de'));
  return (
    `<p class="note">Entdeckt: <b>${found} von ${total}</b> Rezepten. Das Buch merkt sich auf diesem Gerät, was du in der Alchemie herstellst. Wirkungen bei Güte 3.</p>` +
    secs.map(blk).join('') +
    (plain.length ? `<div class="abs"><h4>Ohne Rezept <small>${plain.length}</small></h4>${plain.map(row).join('')}</div>` : '')
  );
}
function alcbRender() {
  const box = $('alcb');
  if (box && $('alcbD').open) box.innerHTML = alcbHTML();
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  /* jede Kombination landet im Buch; neu Entdecktes wird im Ergebnis vermerkt */
  hookOn('alc', o => {
    /* Schmiede (17-forge.js): nur Wesen und Charaktere als Artefakt kommen ins Buch, unter ihrem Rezept */
    const R = o.o && o.o.R,
      fk = R && forgeOk(o.stones) && Object.keys(ALC).find(k => (R.type === 'u' && ALC[k].u && CREC[ALC[k].u] === R.t) || (R.type === 'ch' && ALC[k].ch === R.c)),
      id = forgeOk(o.stones) ? (fk ? 'e' + fk : null) : alcbKey(o.stones);
    o.isNew = alcbAdd(id);
  });
  $('alcbD').addEventListener('toggle', alcbRender);
  regAct({
    alcBook: () => {
      document.body.classList.add('menuOn');
      $('alcbD').open = true;
      hookEmit('menu');
      setTimeout(() => $('alcbD').scrollIntoView({ block: 'start' }), 30);
    }
  });
  hookOn('menu', alcbRender);
}
