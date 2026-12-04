/* Autobattler · Veredeln (0.18)
   In der Alchemie werden drei gleiche Steine (gleiche Sorte, gleiche Güte) zu einem Stein, der eine Güte besser ist.
   · Rohstoffe: bis zur höchsten benannten Güte ihrer Sorte – seit 0.18 haben alle Rohstoffe Namen bis Güte 6 (GRN).
     Beispiel: 3× Eisen (2) → Stahl (3). In einer Einheit zählt die Güte wie bisher (◆).
   · Element-Steine (auch seltene): Güte 1 → 2 → 3 mit eigenen Namen (ELQN in 10-resources.js), z. B. Feuer → Glutstein
     → Flammenherz. In der Alchemie zählt jede Güte über 1 einen Punkt mehr (alcVal in 17-gear.js) – das Ergebnis wird
     stärker. Drei gleiche Steine werden immer veredelt, nie kombiniert. Rezepte auf „fff“ usw. bleiben erreichbar:
     mit gemischter Güte (Feuer + Feuer + Glutstein) oder mit drei Steinen der höchsten Güte.
   Ersetzt die frühere Veredelung im Bauen-Reiter (2 Steine → Summe der Güte, bis 9). */
const REFN = 3 /* so viele gleiche Steine braucht eine Veredelung */,
  ELQMAX = 3 /* höchste Güte eines Element-Steins */;
const stQMax = k => (RES[k].el ? ELQMAX : (GRN[k] || []).length || 3),
  sameSt = (a, b) => a && b && a.type === 'st' && b.type === 'st' && a.k === b.k && stQ(a) === stQ(b);
/* darf in die Alchemie-Fassungen: Element-Steine und Ausrüstungs-Rohstoffe immer, andere Rohstoffe nur zum Veredeln */
const alcOk = st => !!st && st.type === 'st' && (!!RES[st.k].el || isGearRes(st)),
  refinable = (st, stash = S.stash) =>
    !!st && st.type === 'st' && stQ(st) < stQMax(st.k) && stash.filter(x => sameSt(x, st)).length >= REFN;
const canRefine3 = stones =>
  stones.length === REFN && stones.every(s => sameSt(s, stones[0])) && stQ(stones[0]) < stQMax(stones[0].k);
const refineOut = st => ({ type: 'st', k: st.k, q: stQ(st) + 1 });
/* Name in der Alchemie: Element (einfach) bzw. veredelter Name, Rohstoffe mit Güte-Namen */
const alcNm = st => (RES[st.k].el ? (stQ(st) > 1 ? stName(st) : RES[st.k].n) : stNameQ(st));
/* Wirkung des veredelten Steins in einem Satz (Ergebniskarte) */
const refineTxt = st =>
  RES[st.k].el
    ? `Zählt in der Alchemie ${alcVal(st)} statt ${alcVal({ k: st.k, q: stQ(st) - 1 })} für die Güte des Ergebnisses – gleiche Rezepte, stärkeres Ergebnis.`
    : `Güte ${stQ(st)}: macht Einheiten (◆) und Ausrüstung besser.`;
/* Aktion: drei gleiche Steine aus den Fassungen veredeln */
function alcRefine() {
  const idx = (S.alc || []).filter(i => S.stash[i]),
    stones = idx.map(i => S.stash[i]);
  if (S.phase !== 'build' || idx.length !== (S.alc || []).length || !canRefine3(stones)) return;
  const out = refineOut(stones[0]),
    used = stones.map(st => ({ k: st.k, q: st.q }));
  idx.sort((a, b) => b - a).forEach(i => S.stash.splice(i, 1));
  S.stash.push(out);
  S.alc = [];
  S.selS = [];
  S.alcOut = { st: used, type: 'st', k: out.k, q: out.q };
  S.msg = `Veredelt: <b>${alcNm(out)}</b> (Güte ${out.q}).`;
}
regAct({ alcRefine });
