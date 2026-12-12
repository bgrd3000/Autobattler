/* Autobattler · KI-Gegner (AIN: Namen der KI-Heere, zufällig gezogen, nie doppelt in einem Feldzug) */
const AIN = [
  'Aschenbanner',
  'Graue Legion',
  'Haus Vellmar',
  'Kupferhorde',
  'Die Ungekrönten',
  'Schwarzer Pass',
  'Orden der Glut',
  'Eiserne Wacht',
  'Rabenschar',
  'Bund von Hallstein',
  'Sturmfalken',
  'Haus Dornegg',
  'Die Verschworenen',
  'Söhne des Winters',
  'Brennende Klinge',
  'Grenzwacht von Morn',
  'Silberne Kohorte',
  'Die Letzten von Askar',
  'Blutmondbanner',
  'Haus Ravensted',
  'Wolfsrudel vom Kar',
  'Kompanie vom Krähenfels',
  'Söldner von Tarvenn',
  'Hüter des Passes',
  'Ascheklingen'
];
/* ── Heeresplanung nach Rollen ──────────────────────────────────────────────────────────────
   Wie eine echte Armee: eine Linie als Kern, Schützen dahinter, Reiterei für die Flanken,
   dazu wenige Spezialisten. Jedes Volk setzt eigene Schwerpunkte. */
const ROLEG = {
  line: 'linie',
  stoss: 'linie',
  wall: 'linie',
  pike: 'linie',
  shoot: 'fern',
  skir: 'fern',
  siege: 'fern',
  cav: 'reiter',
  jaeger: 'reiter',
  flieger: 'reiter',
  mon: 'spezial',
  heil: 'spezial'
};
const roleG = t => ROLEG[kindOf({ t })] || 'linie';
const AIMIX = volkTeil('kimix');
/* neue Völker bringen ihre Mischung selbst mit (19-volk-*.js) */
for (const f in VOLK) if (VOLK[f].ai) AIMIX[f] = VOLK[f].ai;
/* wie dringend fehlt eine Rolle? (>0: fehlt, <0: zu viel) – gemessen am geplanten Feldheer */
function roleNeed(fac, us, c) {
  const mix = AIMIX[facOf(fac)] || AIMIX.ba,
    n = Math.max(c, 1),
    have = {};
  us.filter(u => !isK(u)).forEach(u => (have[roleG(u.t)] = (have[roleG(u.t)] || 0) + 1));
  const need = {};
  for (const g in mix) need[g] = mix[g] - (have[g] || 0) / n;
  return need;
}
/* Rohstoffe, die der KI noch für ihren General fehlen (nur für die zahlende KI von Belang) */
const aiGenMiss = ai => {
  const gc = Object.keys(CHR).find(c => CHR[c].fac === ai.fac && realGen(c));
  return !gc || (ai.chr || []).some(ch => realGen(ch.c)) || ai.units.some(u => u.ch && realGen(u.ch.c))
    ? []
    : CHR[gc].need.filter(k => !ai.stash.some(st => st.k === k));
};
/* Wie viele Rezepte eines Volkes einen Rohstoff brauchen (Draft der KI: wenig gebrauchte Steine nur mit Partner) */
const recUse = (f, k) => Object.entries(RECF[facOf(f)] || {}).filter(([r, t]) => U[t] && r.includes(k)).length;
/* Zusatzwerte für den Draft der KI aus späteren Modulen: f(ai, it) → Punkte (z. B. Nebensteine, 32-ai-neben.js) */
const AIWERT = [];
const aiScore = (ai, it) => {
  const need = cap() - (ai.units.length + ai.stash.length / 2) > 0;
  /* Rohstoff ohne Partner im Lager: nach seinem Bedarf in den Rezepten des Volkes werten (3 Rezepte = neutral) */
  let use = 0;
  if (it.type === 'st' && !RES[it.k].el && !ai.stash.some(o => o.type === 'st' && fromStones(it, o, ai.fac).t))
    use = Math.max(-1.5, Math.min(1, (recUse(ai.fac, it.k) - 3) * 0.4));
  /* Draft nach Rollen: Steine, die eine fehlende Rolle möglich machen, sind mehr wert */
  let rb = 0;
  if (it.type === 'st') {
    const nd = roleNeed(ai.fac, ai.units, cap());
    for (const o of ai.stash) {
      const r = fromStones(it, o, ai.fac);
      if (r.t) rb = Math.max(rb, nd[roleG(r.t)] * 3);
    }
  }
  return (
    itemVal(it, ai.col, ai.stash, ai.fac) +
    rb +
    (it.type === 'st' && ai.plan === it.k ? 1 : 0) +
    (AIPAY.on && it.type === 'st' && aiGenMiss(ai).includes(it.k) ? 3 : 0) +
    (need ? (it.type === 'st' ? 1.5 : -1) : 0) +
    use +
    AIWERT.reduce((a, f) => a + f(ai, it), 0) +
    Math.random() * 0.6
  );
};
function aiTake(ai, it) {
  ai.rp.push(it);
  if (it.type === 'st') {
    for (let i = 0; i < (it.n || 1); i++) ai.stash.push({ type: 'st', k: it.k, q: it.q || 1 });
    ai.col[it.k] = (ai.col[it.k] || 0) + (it.n || 1);
    ai.plan = RK.filter(k => k !== 'e' && k !== 'h').sort((a, b) => (ai.col[b] || 0) - (ai.col[a] || 0))[0];
    return;
  }
  if (it.type === 'rel') ai.rels.push(it.r);
}
/* Schalter (Versuch, aus): Die KI bezahlt Charaktere wie der Spieler mit Rohstoffen (Anwerben: die geforderten zwei,
   jede Stufe einer mehr) statt sie nach Runde geschenkt zu bekommen. Der Zeitplan (ab wann, welche Stufe) bleibt. */
const AIPAY = { on: false };
/* Rohstoffe aus dem Lager der KI nehmen: need = geforderte Sorten, extra = beliebige weitere (billigste zuerst).
   Liefert die Güte-Punkte der Steine oder -1, wenn es nicht reicht (dann bleibt das Lager unberührt). */
function aiPay(ai, need, extra) {
  const free = i => ai.stash[i].type === 'st' && !RES[ai.stash[i].k].el && !ai.stash[i].nb,
    idx = [];
  for (const k of need) {
    const i = ai.stash.findIndex((st, i) => free(i) && st.k === k && !idx.includes(i));
    if (i < 0) return -1;
    idx.push(i);
  }
  const rest = ai.stash
    .map((st, i) => i)
    .filter(i => free(i) && !idx.includes(i))
    .sort((a, b) => RES[ai.stash[a].k].v - RES[ai.stash[b].k].v);
  if (rest.length < extra) return -1;
  idx.push(...rest.slice(0, extra));
  const q = idx.reduce((a, i) => a + stQ(ai.stash[i]) - 1, 0);
  ai.stash = ai.stash.filter((_, i) => !idx.includes(i));
  return q;
}
/* Charaktere der KI: General ab Runde 3, dazu je 3 Runden ein weiterer; alle mit Stufe CHLV (keine Stufen mehr),
   geschenkt mit einer Güte, die mit der Runde steigt (wie gute Steine beim Spieler) */
function aiChars(ai, r) {
  const us = ai.units,
    pay = AIPAY.on;
  ai.chr = ai.chr || [];
  us.forEach(u => {
    if (u.ch) ai.chr.push(u.ch);
    u.ch = null;
  });
  const want = r >= 3 ? 1 : 0,
    gq = Math.min(6, r >> 1),
    mine = Object.keys(CHR).filter(c => CHR[c].fac === ai.fac),
    gc = mine.find(c => realGen(c)),
    oth = mine.filter(c => !CHR[c].gen);
  let g = ai.chr.find(ch => realGen(ch.c));
  if (want && !g) {
    const q = pay ? aiPay(ai, CHR[gc].need, 0) : gq;
    if (q >= 0) ai.chr.push((g = { id: S.uid++, c: gc, lv: CHLV, q }));
  }
  /* Feldhauptmann: bis ein General angeworben ist, führt er kostenlos (wie beim Spieler) */
  if (g) ai.chr = ai.chr.filter(ch => !CHR[ch.c].free);
  else ensureGen(ai.chr, [], ai.fac, () => S.uid++);
  for (let n = 0; n < 4 && ai.chr.filter(ch => !CHR[ch.c].gen).length < Math.floor(r / 3); n++) {
    const c = pay ? oth.find(c => ai.chr.every(ch => ch.c !== c) && CHR[c].need.every(k => ai.stash.some(st => st.k === k))) : oth[rnd(oth.length)];
    if (!c) break;
    const q = pay ? aiPay(ai, CHR[c].need, 0) : gq;
    if (q < 0) break;
    ai.chr.push({ id: S.uid++, c, lv: CHLV, q });
  }
}
/* Rohstoffe der KI: übrig gebliebene Dreiergruppen (gleiche Sorte und Güte) veredeln – läuft in aiBuild nach Bauen und
   Schmiede, damit kein Regiment fehlt; der bessere Stein geht in die nächste Runde. Bis Draft 9 bringt der Draft höchstens
   Güte 3 – Güte 4–6 entsteht bis dahin nur so (Florens, 10.12.: „Ja, KI veredelt auch“, claude/draft-guete.md) */
function aiVeredeln(ai) {
  for (let again = true; again; ) {
    again = false;
    const raw = ai.stash.filter(o => o && o.type === 'st' && !isElSt(o));
    for (const st of raw.sort((a, b) => stQ(b) - stQ(a))) {
      const g = raw.filter(o => o.k === st.k && stQ(o) === stQ(st)).slice(0, 3);
      if (g.length === 3 && canRefine3(g)) {
        ai.stash = ai.stash.filter(o => !g.includes(o));
        ai.stash.push(refineOut(g[0]));
        again = true;
        break;
      }
    }
  }
}
function aiBuild(ai, r) {
  const c = cap(),
    us = ai.units,
    sv0 = st => RES[st.k].v + (RES[st.k].el ? 1.5 : 0);
  ai.stash.sort((a, b) => sv0(a) - sv0(b));
  /* bezahlt die KI ihre Charaktere, kommen sie vor den Einheiten dran – sonst sind die Rohstoffe schon verbaut */
  if (AIPAY.on) aiChars(ai, r);
  for (let go = true; go && us.length < aiKeep(ai, c); ) {
    go = false;
    let best = null;
    /* nach Rollen bauen: Wert der Einheit, deutlich höher, wenn ihre Rolle im Heer noch fehlt */
    const nd = roleNeed(ai.fac, us, c);
    for (let i = 0; i < ai.stash.length; i++)
      for (let j = i + 1; j < ai.stash.length; j++) {
        const r0 = fromStones(ai.stash[i], ai.stash[j], ai.fac),
          ex = r0.t ? sumExtra(ai.stash, i, j, ai.fac) : -1;
        if (!r0.t || ex === -2) continue;
        /* aufgehobene Steine (nb: Nebenstein für eine Kombination, 32-ai-neben.js) baut die KI nicht ein */
        if (ai.stash[i].nb || ai.stash[j].nb || (ex >= 0 && ai.stash[ex].nb)) continue;
        if (heerSperre(ai.fac, us, [...us, { t: r0.t }])) continue;
        const v = U[r0.t].val * (1 + Math.max(-0.5, Math.min(1.5, nd[roleG(r0.t)] * 4)));
        if (!best || v > best.v) best = { i, j, r0, ex, v };
      }
    if (best) {
      const { i, j, r0, ex } = best;
      const q = qOf(ai.stash[i], ai.stash[j]);
      ai.stash = ai.stash.filter((_, k) => k !== i && k !== j && k !== ex);
      us.push(mk(rareOf(r0.t, q, us) || r0.t, r0.el, q));
      go = true;
    }
  }
  if (!AIPAY.on) aiChars(ai, r);
  /* Magie vor der Schmiede: Arkan + Element-Steine für Magier ohne Zauber-Gegenstand (18-magie-ki.js) */
  if (typeof aiMagie === 'function') aiMagie(ai, us, r);
  /* Schmiede zuerst: Werkstoff + Element-Steine für freie Plätze der stärksten Regimenter (17-forge.js) */
  aiForge(ai, us, r);
  /* Alchemie: Element-Steine in Dreier- (sonst Zweier-)Gruppen kombinieren; Gegenstände bekommt die stärkste Einheit ohne */
  /* Element-Steine: nur noch veredeln (drei gleiche); sonst bleiben sie für die Schmiede im Lager (Florens, 1.12.:
     Wesen und Charaktere entstehen nur noch als Artefakt der Schmiede) */
  for (let again = true; again; ) {
    again = false;
    const el = ai.stash.filter(isElSt);
    /* Veredeln kostet Gesamtgüte (drei Güte 1 = 3, ein Güte 2 = 2) – nur, wenn mehr Steine da sind als eine Schmiede fasst */
    if (el.length <= FORGE.slots) break;
    for (const st of el) {
      const g = el.filter(o => o.k === st.k && stQ(o) === stQ(st)).slice(0, 3);
      if (g.length === 3 && canRefine3(g)) {
        ai.stash = ai.stash.filter(o => !g.includes(o));
        ai.stash.push(refineOut(g[0]));
        again = true;
        break;
      }
    }
  }
  aiVeredeln(ai);
  /* Ausrüstung entsteht nur noch in der Schmiede (aiForge): Werkstoff + Element-Steine (Florens, 4.12.) */
  /* Heer-Regel des Volkes (19-volk.js): eine Kombination, die sie verletzt, lässt die KI aus */
  const regelOk = (a, b) => !heerSperre(ai.fac, us, [...us.filter(u => u !== a && u !== b), { t: comboOf(a, b) }]);
  const pass = (test, fn) => {
    for (let again = true; again; ) {
      again = false;
      outer: for (let i = 0; i < us.length; i++)
        for (let j = i + 1; j < us.length; j++)
          if (test(us[i], us[j]) && regelOk(us[i], us[j])) {
            fn(us[i], us[j]);
            rareKombi(us[i], us);
            us.splice(j, 1);
            again = true;
            break outer;
          }
    }
  };
  /* Verschmelzen gibt es nicht mehr; Sterne kommen aus Erfahrung (31-erfahrung.js) – kombiniert wird nur mit ★ wie beim Spieler */
  if (r >= 3)
    pass(
      (a, b) => bewPair(a, b) && comboOf(a, b) && U[a.t].tier === 1 && volkNeedOk(comboOf(a, b), ai.stash) && Math.random() < aiComboP(ai, Math.min(0.7, 0.12 * r)),
      (a, b) => {
        /* Stufe 2: Nebenstein aus dem Lager (19-nebenstein.js) */
        volkNeedPay(comboOf(a, b), ai.stash);
        combine(a, b);
      }
    );
  if (r >= 5)
    pass(
      (a, b) => bewPair(a, b) && comboOf(a, b) && U[a.t].tier === 2 && volkNeedOk(comboOf(a, b), ai.stash) && Math.random() < aiComboP(ai, Math.min(0.6, 0.07 * r)),
      (a, b) => {
        const st = volkNeedPay(comboOf(a, b), ai.stash);
        combine(a, b);
        a.q = s3Guete(a.q, st);
      }
    );
  const sv = u => {
    const q = stats(u);
    return q.hp + q.atk * 4 + q.arm * 3;
  };
  /* Aufstellung nach Plan: zuerst je Rolle die besten bis zum Soll, dann die stärksten übrigen */
  us.sort((a, b) => sv(b) - sv(a));
  {
    const mix = AIMIX[facOf(ai.fac)] || AIMIX.ba,
      pick = [],
      rest = us.slice();
    for (const g of ['linie', 'fern', 'reiter', 'spezial']) {
      const soll = Math.round(mix[g] * c);
      rest
        .filter(u => roleG(u.t) === g)
        .slice(0, soll)
        .forEach(u => pick.push(u));
    }
    const sel = pick.slice(0, c),
      fill = us.filter(u => !sel.includes(u));
    us.splice(0, us.length, ...sel, ...fill);
  }
  if (!us.length) us.push(mk(UBASE.find(x => x[0] === ai.fac && x[3] && U[x[1]])[1], ''));
  us.forEach(u => {
    if (!u.ord) {
      const x = Math.random();
      u.ord = isRanged(u.t) ? 'auto' : x < 0.75 ? 'auto' : x < 0.87 ? 'raid' : 'hunt';
    }
  });
  {
    const nf = Math.min(us.length, c),
      nG = nf >= 6 ? 2 : nf >= 3 ? 1 : 0,
      cand = us.slice(0, nf).filter(u => !isRanged(u.t) && u.ord !== 'raid' && U[u.t].cls !== 'cav');
    let g = us.slice(0, nf).filter(u => u.ord === 'guard').length;
    cand.sort((a, b) => stats(b).hp - stats(a).hp);
    for (const u of cand) {
      if (g >= nG) break;
      if (u.ord !== 'guard') {
        u.ord = 'guard';
        g++;
      }
    }
  }
  ai.units = us.slice(0, aiKeep(ai, c)); /* 33-ai-endlos.js */
  ai.king.kr = r;
  ai.army = [...ai.units.slice(0, c), ai.king];
  {
    const lead = ai.army.filter(canLead),
      cs = ai.chr.slice().sort((a, b) => CHR[b.c].rk - CHR[a.c].rk);
    ai.chr = [];
    cs.forEach((ch, i) => {
      const u = lead[i];
      if (!u) return ai.chr.push(ch);
      u.ch = ch;
      if (isRanged(u.t) || u.ord === 'guard') return;
      const rk = CHR[ch.c].rk,
        pool = ['auto', 'auto', 'counter', 'retreat', 'hill', ...(rk >= 2 ? ['flank', 'flank'] : [])];
      u.ord = U[u.t].cls === 'cav' && rk >= 2 ? 'flank' : pool[rnd(pool.length)];
    });
  }
  (ai.rels || []).splice(0).forEach(rl => {
    if (!aiEquip(ai.army, ai.chr, { type: 'rel', r: rl, q: 2 })) ai.rels.push(rl);
  });
  place(ai.army, 1, S.map);
  ai.form = '';
  const lv = genLv(ai.army, ai.chr || []);
  if (lv) {
    /* eine der Strategien, die am besten zum Heer passen */
    const ks = stratBest(ai.army.filter(u => !isK(u)));
    ai.form = ks[rnd(ks.length)] || 'linie';
  }
  /* Die KI stellt immer als Schlachtreihe auf (Florens, 30.11.); die Strategie bestimmt nur das Vorgehen in der
     Schlacht (claude/schlachtlinie.md, Punkt 2) */
  ai.army.forEach(u => {
    if (!isK(u)) u.pos = u.pos || { x: 0, y: 0 };
  });
  formPos(ai.army, 1, S.map, 'linie');
  aiVorfeld(ai.army, 1, S.map); /* Aufklärer ins Vorfeld (32-ai-vorfeld.js) */
  ai.army.forEach(u => (u.ord = 'auto'));
  aiPressMark(ai); /* Druck im Endlos-Feldzug (33-ai-endlos.js) */
}

/* KI legt einen Gegenstand auf den passenden Platz: Regiment (stärkstes ohne diesen Platz) oder Charakter */
function aiEquip(us, chr, it) {
  if (!it || !RELI[it.r]) return false;
  const sl = slotOf(it.r);
  /* seltene Regimenter mit Zusatzplatz (z. B. ✦ Artefakt) zuerst */
  const xu = us.find(x => !isK(x) && !SLU.includes(sl) && slotsOf(x).includes(sl) && !eqOf(x)[sl]);
  if (xu) {
    eqOf(xu)[sl] = { r: it.r, q: it.q || 2 };
    return true;
  }
  if (SLC.includes(sl)) {
    const cs = [...(chr || []), ...us.filter(u => u.ch).map(u => u.ch)].filter(c => !CHR[c.c].free && !eqOf(c)[sl]);
    if (!cs.length) return false;
    eqOf(cs[0])[sl] = { r: it.r, q: it.q || 2 };
    return true;
  }
  const u = us.filter(x => !isK(x) && !eqOf(x)[sl]).sort((a, b) => U[b.t].val * b.s - U[a.t].val * a.s)[0];
  if (!u) return false;
  eqOf(u)[sl] = { r: it.r, q: it.q || 2 };
  return true;
}

/* KI schmiedet (17-forge.js): Werkstoff mit den meisten Plätzen zuerst, dazu die besten Element-Steine (seltene zuerst,
   dann nach Güte). Ziel: freier Platz beim stärksten Regiment (Waffe, Rüstung, Banner) bzw. bei einem Charakter (Talisman,
   Trank); sonst ersetzt sie einen deutlich schwächeren geschmiedeten Gegenstand. Vor Runde AIFG.wait wartet sie, bis
   genug Steine für alle Plätze da sind – so entstehen weniger, aber größere Gegenstände. */
const AIFG = { wait: 5, up: 2 };
function aiForge(ai, us, r) {
  const regs = us.filter(u => !isK(u)).sort((a, b) => U[b.t].val * b.s - U[a.t].val * a.s),
    chs = [...(ai.chr || []), ...us.filter(u => u.ch).map(u => u.ch)].filter(c => !CHR[c.c].free),
    gOf = e => (e && RELI[e.r] && RELI[e.r].fx ? RELI[e.r].fx.G : 0),
    stV = st => Math.min(5, stQ(st)) * (RES[st.k].el && !ESK.includes(st.k) ? 2 : 1);
  for (let guard = 0; guard < 12; guard++) {
    const el = ai.stash.filter(isElSt).sort((a, b) => stV(b) - stV(a));
    if (!el.length) return;
    const ws = ai.stash.filter(st => isForm(st) && !st.nb).sort((a, b) => forgeSlots(b) - forgeSlots(a) || stQ(b) - stQ(a));
    let pick = null;
    for (const w of ws) {
      const sl = FORGE.form[w.k].sl,
        hold = SLU.includes(sl) ? regs : chs;
      const free = hold.find(x => !eqOf(x)[sl]);
      const n = Math.min(el.length, forgeSlots(w)),
        G = el.slice(0, n).reduce((a, st) => a + stV(st), 0);
      /* früh: warten, bis alle Plätze gefüllt werden können */
      if (r !== undefined && r < AIFG.wait && n < forgeSlots(w)) continue;
      if (free) {
        pick = { w, n, x: free, sl };
        break;
      }
      const weak = hold.filter(x => eqOf(x)[sl] && gOf(eqOf(x)[sl]) && G >= gOf(eqOf(x)[sl]) + AIFG.up).sort((a, b) => gOf(eqOf(a)[sl]) - gOf(eqOf(b)[sl]))[0];
      if (weak) {
        pick = { w, n, x: weak, sl };
        break;
      }
    }
    if (!pick) return;
    const use = [pick.w, ...el.slice(0, pick.n)];
    ai.stash = ai.stash.filter(st => !use.includes(st));
    const loot = [];
    /* Paar-Fähigkeit: die KI wählt zufällig eine der drei (17-paare.js) */
    forgeMake(use, loot, us, ai.chr, rnd(3));
    for (const it of loot) {
      if (it.type !== 'rel') continue;
      if (slotOf(it.r) === pick.sl) eqOf(pick.x)[pick.sl] = { r: it.r, q: it.q || 2 };
      else aiEquip(us, ai.chr, it);
    }
  }
}
