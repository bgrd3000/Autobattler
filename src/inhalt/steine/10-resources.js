/* Autobattler · Rohstoffe, Güteklassen, Elemente */
/* RES, RK, ESK, ESR kommen aus den Stein-Paketen (10-stein-register.js; steine-rohstoffe.js, steine-elemente.js) */
const GRN = steinTeil('guete'),
  FAMN = steinTeil('familie'),
  /* veredelte Element-Steine (19-refine.js): Namen für Güte 2 und 3 */
  ELQN = steinTeil('veredelt');
const stQ = st => st.q || 1,
  /* selten = seltener Element-Stein oder edler Rohstoff (Güte 4+) – einheitlich markiert (Draft, Lager, Alchemie) */
  isRare = st => !!(st && RES[st.k] && (ESR.includes(st.k) || (!RES[st.k].el && stQ(st) > 3))),
  stName = st =>
    RES[st.k].el
      ? stQ(st) > 1 && ELQN[st.k]
        ? ELQN[st.k][Math.min(stQ(st), 3) - 2]
        : RES[st.k].n + '-Stein'
      : stQ(st) <= GRN[st.k].length
        ? GRN[st.k][stQ(st) - 1]
        : FAMN[st.k] + ' ' + stQ(st);
const EL = {
    f: { n: 'Feuer', c: '#ff7a2f' },
    i: { n: 'Wasser', c: '#5ab4ff' },
    b: { n: 'Luft', c: '#dff3ff' },
    r: { n: 'Erde', c: '#c08a4f' },
    d: { n: 'Dunkelheit', c: '#8a6bb8' }
  },
  EK = Object.keys(EL);
/* seltene Elemente: nur für die Alchemie, nicht für Mischwesen (EK bleibt bei den fünf Grundelementen) */
['L', 'Z', 'Y', 'X', 'G', 'T', 'V', 'C', 'A'].forEach(k => (EL[RES[k].el] = { n: RES[k].n, c: RES[k].c }));
const MXD = {
    fi: 'Dampf',
    fb: 'Glutwind',
    fr: 'Magma',
    fd: 'Höllenglut',
    ib: 'Sturm',
    ir: 'Schlamm',
    id: 'Moor',
    br: 'Staub',
    bd: 'Nachtwind',
    rd: 'Gruft'
  },
  MK = Object.keys(MXD);
MK.forEach(k => (EL[k] = { n: MXD[k], c: EL[k[0]].c, c2: EL[k[1]].c }));
const mix = (a, b) => {
  if (!a) return b || '';
  if (!b || a === b || a.includes(b)) return a;
  if (a.length > 1) return a;
  if (b.length > 1) return b;
  return [a, b].sort((x, y) => EK.indexOf(x) - EK.indexOf(y)).join('');
};
