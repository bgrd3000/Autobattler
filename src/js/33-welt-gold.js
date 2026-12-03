/* Autobattler · Lebende Welt, Paket C – Gold, Söldner, Bestechung, Höhlen (Doc: claude/lebende-welt.md, Baustein 6;
   Florens, 3.12., Multiple-Choice: „Neue Währung Gold“).
   GOLD (S.gold, in der Kopfzeile): jeder Sieg bringt GOLDQ.win + GOLDQ.rnd je Schlacht, ein Heer der Karte GOLDQ.neu je
   Stufe dazu, eine Höhle GOLDQ.hoehle; befreite Orte danken mit Gold (GOLDQ.dank, 33-welt-orte.js).
   AUSGABEN:
   - Markt (Ereignis): in befreiten Orten nahe dem Heer und im Land befreundeter Völker – Rohstoffe kaufen und verkaufen.
   - Handel mit einem Heer der Karte (Ereignis, nicht bei Monstern): Banditen und Renegaten lassen sich als Söldner
     anwerben (ein Regiment für GOLDQ.sold.n Schlachten, Güte nach Stufe; das Heer löst sich auf); Banditen und
     Raubritter lassen sich bestechen und ziehen weit weg.
   - Wegzoll der Raubritter: auch in Gold.
   HÖHLEN: ab Schlacht GOLDQ.hFrom liegt manchmal eine Monsterhöhle in der Wildnis (Winter, Heide, Asche, Herbst) – sie zieht
   nicht, wächst aber; wer sie ausräumt, bekommt GOLDQ.hoehle Gold. */
const GOLDQ = {
  win: 12,
  rnd: 2,
  neu: 15,
  hoehle: 60,
  hFrom: 4,
  hP: 0.3,
  dank: { dorf: 10, burg: 25 },
  kauf: 18,
  verkauf: 7,
  sold: { base: 30, st: 12, n: 3 },
  brib: { base: 20, st: 10 },
  zoll: 15,
  markt: 8 /* Weltmaß: so nah muss ein befreiter Ort sein */
};
const gold = () => (S && S.gold) || 0,
  /* Gold geben (oder nehmen); gibt den Betrag zurück */
  goldAdd = n => {
    if (!S) return 0;
    S.gold = Math.max(0, gold() + n);
    return n;
  },
  goldTxt = n => `${n} Gold`;
HEADX.push(() => (weltGet() ? `<span>Gold <b>${gold()}</b></span>` : ''));
hookOn('newRun', () => {
  S.gold = 0;
});
hookOn('battle', r => {
  if (!weltGet() || !r || r.out !== 'win' || !S.opp) return;
  let g = GOLDQ.win + GOLDQ.rnd * S.round;
  if (S.opp.neu) g += GOLDQ.neu * (S.opp.wst || 1) + (S.opp.whoehle ? GOLDQ.hoehle : 0);
  goldAdd(g);
  weltNews(`💰 Beute: ${goldTxt(g)}${S.opp.whoehle ? ' (der Hort der Höhle)' : ''}.`);
});
/* Markt: befreiter Ort in der Nähe oder befreundetes Land */
const marktOrt = () => {
  const W = S.welt;
  if (!W) return null;
  const P = weltPos(),
    i = ortNahe(P, (o, j) => W.ort[j] && W.ort[j].s === 'bef' && weltDist(P, [o.x, o.y]) <= GOLDQ.markt);
  if (i >= 0) return ortN(i);
  const A = S.map && weltHerr(bioOf(S.map.i));
  return A && typeof vrLv === 'function' && vrLv(A.fac) >= 1 ? `${fzReich(bioOf(S.map.i))} (Händler von ${A.n})` : null;
};
EVT.weltMarkt = {
  n: 'Markt',
  when: 'any',
  w: 6,
  ok: () => !!weltGet() && !!marktOrt() && (gold() >= GOLDQ.kauf || evRawN() > 0),
  t: () => `Markttag in ${marktOrt() || 'der Nähe'}. Händler bieten Rohstoffe an und kaufen, was das Heer entbehren kann. Du hast ${goldTxt(gold())}.`,
  o: [
    {
      n: 'Kaufen',
      d: () => `2 Rohstoffe für ${goldTxt(2 * GOLDQ.kauf)}.`,
      ok: () => gold() >= 2 * GOLDQ.kauf,
      go: () => {
        goldAdd(-2 * GOLDQ.kauf);
        const got = [];
        for (let j = 0; j < 2; j++) {
          const k = RK[rnd(RK.length)];
          S.stash.push({ type: 'st', k });
          S.col[k] = (S.col[k] || 0) + 1;
          got.push(RES[k].n);
        }
        return `Gekauft: ${got.join(' und ')}.`;
      }
    },
    {
      n: 'Verkaufen',
      d: () => `2 Rohstoffe für ${goldTxt(2 * GOLDQ.verkauf)}.`,
      ok: () => evRawN() >= 2,
      go: () => (evPayAny(2), goldAdd(2 * GOLDQ.verkauf), `Verkauft – ${goldTxt(2 * GOLDQ.verkauf)} mehr in der Kasse.`)
    },
    { n: 'Weiterziehen', d: () => 'Nichts tun.', go: () => 'Das Heer zieht weiter.' }
  ]
};
/* Handel mit einem Heer der Karte */
const soldPreis = h => GOLDQ.sold.base + GOLDQ.sold.st * h.st,
  bribPreis = h => GOLDQ.brib.base + GOLDQ.brib.st * h.st,
  handelHeer = () => (S.welt ? S.welt.heere.find(h => h.art !== 'nm' && heerReich(h) && (typeof weltSicht !== 'function' || heerSicht(h))) : null) || null;
function soldWerben(h) {
  const W = S.welt,
    t = wPick(NEUF[h.art].w),
    u = mk(t);
  u.s = Math.min(3, 1 + Math.floor(h.st / 2));
  u.tmp = S.round + GOLDQ.sold.n - 1; /* bleibt GOLDQ.sold.n Schlachten (33-ev-wirkung.js entfernt es danach) */
  u.sold = h.n;
  S.units.push(u);
  W.heere = W.heere.filter(x => x !== h);
  return u;
}
function bribAbzug(h) {
  const P = weltPos();
  let best = -1,
    bd = 0;
  fzOrte().forEach((o, i) => {
    const d = weltDist(P, [o.x, o.y]);
    if (o.t === 'dorf' && d > bd && d < 45) (bd = d), (best = i);
  });
  h.ziel = best;
  h.rast = 0;
  return best;
}
EVT.weltHandel = {
  n: 'Ein Geschäft',
  when: 'any',
  w: 5,
  ok: () => !!weltGet() && !S.neuOpp && S.round >= NEUQ.from && !!handelHeer(),
  t: () => {
    const h = handelHeer();
    return h ? `${heerTxt(h)} lagern bei ${ortN(h.ort)}. Ihr Anführer schickt einen Unterhändler: Für Gold ließe sich reden. Du hast ${goldTxt(gold())}.` : 'Ein Unterhändler kommt ins Lager.';
  },
  o: [
    {
      n: 'Anwerben',
      d: () => {
        const h = handelHeer();
        return h && h.art !== 'nk' ? `Ein Regiment von ${h.n} kämpft ${GOLDQ.sold.n} Schlachten für dich (Reserve – aufstellen!). Kosten ${goldTxt(soldPreis(h))}. Das Heer löst sich auf.` : 'Raubritter dienen niemandem.';
      },
      ok: () => {
        const h = handelHeer();
        return !!h && h.art !== 'nk' && gold() >= soldPreis(h);
      },
      go: () => {
        const h = handelHeer();
        if (!h) return 'Der Unterhändler ist fort.';
        goldAdd(-soldPreis(h));
        const u = soldWerben(h);
        return `${U[u.t].n} (${h.n}) stehen jetzt in deinem Sold – ${GOLDQ.sold.n} Schlachten lang.`;
      }
    },
    {
      n: 'Bestechen',
      d: () => {
        const h = handelHeer();
        return h && h.art !== 'nr' ? `Für ${goldTxt(bribPreis(h))} ziehen ${h.n} weit fort.` : 'Renegaten lassen sich nicht wegschicken – nur anwerben.';
      },
      ok: () => {
        const h = handelHeer();
        return !!h && h.art !== 'nr' && gold() >= bribPreis(h);
      },
      go: () => {
        const h = handelHeer();
        if (!h) return 'Der Unterhändler ist fort.';
        goldAdd(-bribPreis(h));
        const z = bribAbzug(h);
        return `${h.n} nehmen das Gold und ziehen ab${z >= 0 ? ` – Richtung ${ortN(z)}` : ''}.`;
      }
    },
    { n: 'Ablehnen', d: () => 'Kein Geschäft.', go: () => 'Der Unterhändler spuckt aus und reitet davon.' }
  ]
};
/* Wegzoll der Raubritter auch in Gold (im Feindesland doppelt, 33-welt-ruf.js) */
const zollPreis = () => GOLDQ.zoll * (typeof wRufFeind === 'function' && wRufFeind() ? 2 : 1);
if (EVT.neuZoll)
  EVT.neuZoll.o.push({
    n: 'Gold zahlen',
    d: () => `Gib ${goldTxt(zollPreis())} ab.`,
    ok: () => !!weltGet() && gold() >= zollPreis(),
    go: () => (goldAdd(-zollPreis()), 'Der Zoll ist in Gold gezahlt. Die Ritter lassen euch passieren.')
  });
/* Höhlen: manchmal eine in der Wildnis */
WELTH.takt.push(W => {
  if (S.round < GOLDQ.hFrom || W.heere.some(h => h.hoehle) || Math.random() >= GOLDQ.hP) return;
  const P = weltPos(),
    L = fzOrte()
      .map((o, i) => i)
      .filter(i => {
        const o = fzOrte()[i],
          d = weltDist(P, [o.x, o.y]);
        return ['winter', 'heide', 'asche', 'herbst'].includes(o.k) && d > 5 && d < WELTQ.reach && !W.heere.some(h => h.ort === i);
      });
  if (!L.length) return;
  const h = heerNeu('nm', L[rnd(L.length)], true);
  if (!h) return;
  h.hoehle = 1;
  h.st = 2;
  h.ziel = -1;
  weltNews(`🕳 Bei ${ortN(h.ort)} haust etwas in einer Höhle: ${h.n}. Ein Hort wartet.`);
});
