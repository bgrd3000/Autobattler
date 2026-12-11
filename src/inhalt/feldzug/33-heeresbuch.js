/* Autobattler · Heeresbuch: Erfolge und Statistiken des eigenen Heeres (Florens, 11.12., 16:30: „ich würde gerne die
   Charaktere der Armee, ihre Gesinnung und ihre werte, sowie eine history ihrer erfolge sehen können. z.b. Welche und
   wie viele Einheiten sie vernichtet haben. einfach viele statistiken.“). Doc: claude/heeresbuch.md
   Nur Buchführung, keine Wirkung auf das Spiel. Nach jeder Schlacht (Haken 'battle', einmal je Runde) wird der
   Schlachtbericht r.rep ausgewertet (21-simulation.js; je Regiment kt = vernichtete Regimenter je Einheitentyp,
   km = erschlagene Krieger, chk = feindliche Helden gefällt, chf = eigener Held gefallen, dazu dd/dt/kl/fl/n0/n):
     S.hb       das ganze Heer (HBLEER + Rekorde, Bilanz gegen jedes Volk, Verlauf je Schlacht)
     S.hbC[id]  je Charakter (Kennung ch.id) – bleibt erhalten, wenn er das Heer verlässt oder fällt (Ehrenhalle)
     S.hbU[uid] je Regiment
   Ein Charakter zählt die Schlacht seines Regiments; Generäle ohne Regiment (Stab) zählen Schlacht und Sieg.
   Neue Zahl: Feld in HBLEER, in hbZaehl füllen, in der Ansicht (44-heeresbuch-ansicht.js) in HBZEILEN eintragen. */

const HBQ = { log: 40, logHeer: 60 };
/* Zähler je Eintrag: s Schlachten, w Siege, kl vernichtete Regimenter, km erschlagene Krieger, dd/dt Schaden
   ausgeteilt/erlitten, fl Fluchten, chk feindliche Helden gefällt, chf eigener Held gefallen, vt vernichtet worden,
   vk eigene Krieger verloren, kt vernichtete Regimenter je Einheitentyp */
const HBLEER = () => ({ s: 0, w: 0, kl: 0, km: 0, dd: 0, dt: 0, fl: 0, chk: 0, chf: 0, vt: 0, vk: 0, kt: {} });
const hbAll = () => (S.hb = S.hb || { ...HBLEER(), vs: {}, rek: {}, log: [] }),
  hbC = () => (S.hbC = S.hbC || {}),
  hbU = () => (S.hbU = S.hbU || {});
/* Werte einer Schlacht (o = Eintrag aus r.rep) auf einen Eintrag E zählen */
function hbZaehl(E, o, win) {
  E.s++;
  if (win) E.w++;
  return o ? hbZahlen(E, o) : E;
}
/* nur die Zahlen der Schlacht, ohne Schlacht/Sieg (Summe über alle Regimenter) */
function hbZahlen(E, o) {
  E.kl += o.kl || 0;
  E.km += o.km || 0;
  E.dd += o.dd || 0;
  E.dt += o.dt || 0;
  E.fl += o.fl || 0;
  E.chk += o.chk || 0;
  E.chf += o.chf || 0;
  E.vt += o.alive ? 0 : 1;
  E.vk += Math.max(0, (o.n0 || 0) - (o.n || 0));
  for (const t in o.kt || {}) E.kt[t] = (E.kt[t] || 0) + o.kt[t];
  return E;
}
/* Zeile im Verlauf eines Eintrags */
const hbZeile = (r, o, win, extra) => ({
  r: S.round || 0,
  m: (S.map && S.map.n) || '',
  f: (S.opp && S.opp.fac) || '',
  w: win ? 1 : 0,
  kl: (o && o.kl) || 0,
  km: (o && o.km) || 0,
  ...(extra || {})
});
const hbPush = (L, z, max) => {
  L.push(z);
  if (L.length > max) L.splice(0, L.length - max);
};
/* Rekord: höchster Wert einer Zahl in einer Schlacht, mit Regiment/Charakter und Ort */
function hbRekord(k, v, wer) {
  const R = hbAll().rek;
  if (v > 0 && (!R[k] || v > R[k].v)) R[k] = { v, wer, r: S.round || 0, m: (S.map && S.map.n) || '' };
}
function hbNachSchlacht(r) {
  const win = r.out === 'win',
    A = hbAll(),
    mine = (r.rep || []).filter(o => o.side === 0),
    sum = HBLEER();
  /* das ganze Heer */
  mine.forEach(o => hbZahlen(sum, o));
  for (const k of ['kl', 'km', 'dd', 'dt', 'fl', 'chk', 'chf', 'vt', 'vk']) A[k] += sum[k];
  A.s++;
  if (win) A.w++;
  for (const t in sum.kt) A.kt[t] = (A.kt[t] || 0) + sum.kt[t];
  const f = (S.opp && S.opp.fac) || '?',
    V = (A.vs[f] = A.vs[f] || { s: 0, w: 0, kl: 0 });
  V.s++;
  V.kl += sum.kl;
  if (win) V.w++;
  hbPush(A.log, hbZeile(r, sum, win, { vt: sum.vt, vk: sum.vk, d: Math.round(r.dur || 0) }), HBQ.logHeer);
  hbRekord('kl', sum.kl, 'Heer');
  /* Regimenter und ihre Charaktere */
  const seen = new Set();
  mine.forEach(o => {
    if (o.id == null) return;
    const u = (S.units || []).find(x => x.uid === o.id);
    const t = u ? u.t : o.t,
      E = (hbU()[o.id] = hbU()[o.id] || { t, seit: S.round || 0, ...HBLEER(), log: [] });
    E.t = t;
    hbZaehl(E, o, win);
    hbPush(E.log, hbZeile(r, o, win), HBQ.log);
    hbRekord('ukl', o.kl || 0, uname(t));
    hbRekord('ukm', o.km || 0, uname(t));
    const ch = u && u.ch;
    if (!ch || !CHR[ch.c]) return;
    seen.add(ch.id);
    const C = (hbC()[ch.id] = hbC()[ch.id] || { c: ch.c, seit: S.round || 0, ...HBLEER(), log: [], reg: {} });
    hbZaehl(C, o, win);
    C.reg[t] = (C.reg[t] || 0) + 1;
    hbPush(C.log, hbZeile(r, o, win, { u: t, chf: o.chf || 0, chk: o.chk || 0 }), HBQ.log);
    hbRekord('ckl', o.kl || 0, CHR[ch.c].n);
  });
  /* Generäle im Stab führen vom Lager aus */
  (S.chr || [])
    .filter(ch => ch && CHR[ch.c] && CHR[ch.c].gen && !seen.has(ch.id))
    .forEach(ch => {
      const C = (hbC()[ch.id] = hbC()[ch.id] || { c: ch.c, seit: S.round || 0, ...HBLEER(), log: [], reg: {} });
      hbZaehl(C, null, win);
      hbPush(C.log, hbZeile(r, null, win, { stab: 1 }), HBQ.log);
    });
  hbWeg();
}
/* Wer nicht mehr im Heer ist, bekommt die Runde, in der er zuletzt gesehen wurde (Ehrenhalle) */
function hbWeg() {
  if (!S || !S.hbC || typeof allCh !== 'function') return;
  const da = new Set(allCh().map(ch => ch.id));
  for (const id in S.hbC) {
    const C = S.hbC[id];
    if (da.has(+id) || da.has(id)) delete C.weg;
    else if (C.weg == null) C.weg = S.round || 0;
  }
}
/* Werte eines Charakters bzw. Regiments für die Ansicht (leer, wenn er noch nicht gekämpft hat) */
const hbChar = ch => (ch && S && S.hbC && S.hbC[ch.id]) || null,
  hbReg = u => (u && S && S.hbU && S.hbU[u.uid]) || null,
  /* Vernichtete je Einheitentyp, absteigend: [[Typ, Zahl], …] */
  hbKtListe = kt =>
    Object.entries(kt || {})
      .filter(([t, n]) => U[t] && n > 0)
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(b[0])),
  /* Vernichtete je Volk: { Volk: Zahl } */
  hbKtVolk = kt => {
    const V = {};
    for (const [t, n] of hbKtListe(kt)) {
      const f = U[t].cre ? 'we' : U[t].fac || '?';
      V[f] = (V[f] || 0) + n;
    }
    return V;
  };
hookOn('battle', r => {
  if (!S || !S.fac || !r || !r.rep || S.hbR === S.round) return;
  S.hbR = S.round;
  hbNachSchlacht(r);
});
