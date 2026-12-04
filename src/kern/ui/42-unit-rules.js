/* Autobattler · Regeln, die Ausrüstung und Charakter einem Regiment geben (Florens, 2.12.)
   Grundsatz: Gegenstände verändern die Werte des Regiments direkt (LP, Angriff, Rüstung, Initiative stehen schon
   in stats()) und haben deshalb keinen eigenen Regeltext. Was sich nicht in diesen Werten zeigt – Auren, Fähigkeiten,
   Tränke, Standhaftigkeit, Tempo –, wird den Regeln der Einheit angefügt.
     gearRule(sl, r, q)   Text eines Gegenstands ohne die direkten Werte ('' = nur Werte)
     gearRules(o)         [[Name, Text]] aller Gegenstände eines Regiments oder Charakters, die eine Regel geben
     chRules(ch)          [[Name, Text]] eines Charakters: was er über die Werte hinaus bewirkt
     unitRules(u)         alles zusammen für ein Regiment: Ausrüstung, Charakter, dessen Ausrüstung
   Benutzt von abilH (42-panels.js, alle Einheitenkarten) und vom Armeelager (42-armeelager.js). */
const UR_DIRECT = ['atk', 'hp', 'arm', 'ini']; /* stehen in den Werten des Regiments */
function gearRule(sl, r, q) {
  const R = RELI[r];
  if (!R) return '';
  /* Trank/Zauber und Talisman sind selbst die Regel (einmalige Wirkung bzw. Aura) */
  if (R.use || sl === 't' || sl === 'c') return relDescQ(r, q);
  const s = [],
    pt = v => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(v * 100))} %`;
  let tr;
  if (R.fx) {
    if (R.fx.ld) s.push(`+${Math.round(R.fx.ld)} Standhaftigkeit`);
    if (R.fx.spdP) s.push(`${pt(R.fx.spdP)} Tempo`);
    tr = R.tr || {};
    for (const [t, v] of Object.entries(tr))
      if (typeof FGP === 'undefined' || !FGP.includes(t))
        s.push(typeof FGTX !== 'undefined' && FGTX[t] ? FGTX[t](v, tr) : TRC[t] ? TRC[t](v) : '');
  } else {
    const st = {},
      f = rqF(q);
    for (const k in RS[r] || {}) if (!UR_DIRECT.includes(k)) st[k] = Math.round(RS[r][k] * f);
    if (stTxt(st)) s.push(stTxt(st));
    tr = trQ(R.tr, q);
    for (const [t, v] of Object.entries(tr)) s.push(TRC[t] ? TRC[t](v) : '');
    /* alte Gegenstände ohne Werte: ihre Beschreibung ist die Regel */
    if (!s.filter(Boolean).length && !Object.keys(RS[r] || {}).length && R.d) s.push(R.d);
  }
  return s.filter(Boolean).join(' · ');
}
const gearRules = o =>
  eqList(o)
    .map(([sl, r, q]) => [SLI[sl] + ' ' + RELI[r].n, gearRule(sl, r, q)])
    .filter(([, t]) => t);
/* Charakter: Wirkungen, die nicht in LP/Angriff/Rüstung/Initiative des Regiments stehen */
const UR_CHDIRECT = ['atk', 'arm', 'hpP', 'hpF', 'ini'];
function chRules(ch) {
  if (!ch || !CHR[ch.c]) return [];
  const C = CHR[ch.c],
    fx = Object.entries(chFx(ch))
      .filter(([k]) => FXN[k] && !UR_CHDIRECT.includes(k))
      .map(([k, v]) => FXN[k](v)),
    L = [];
  if (fx.length) L.push(['♛ ' + C.n, fx.join(' · ')]);
  L.push([
    C.free ? '♛ ' + C.n : `♛ ${RKN[C.rk]}`,
    `+${C.free ? 1 : chRk(ch.c)} auf Disziplin und Standhaftigkeit · Befehlsradius ${(CMDR[C.rk] || 15) + 5 * (chLv(ch) - 1)}`
  ]);
  return L;
}
function unitRules(u) {
  return [...gearRules(u), ...(u.ch ? [...chRules(u.ch), ...gearRules(u.ch)] : [])];
}
/* Werte des Regiments ohne Ausrüstung und Charakter (zum Hervorheben dessen, was sie dazugeben) */
function bareStats(u) {
  const v = { ...u, b: { ...u.b }, eq: {}, rel: '', ch: null };
  return stats(v);
}
