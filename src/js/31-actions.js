/* Autobattler · Spieleraktionen: Bauen, Kombinieren, Verzaubern, Charaktere, Strategie, Aufstellen */
function pickB(i) {
  if (S.phase !== 'build' || S.picks <= 0 || !S.booster[i]) return;
  S.dinf = -1;
  if (S.mp) return mpPick(i);
  const it = S.booster[i];
  take(S.booster.splice(i, 1)[0]);
  S.pend = -1;
  S.msg = `Genommen: ${itName(it)}.`;
  advance();
}
function tapStash(i) {
  if (S.phase !== 'build' || !S.stash[i]) return;
  if (S.pend >= 0) {
    const t = S.stash[i],
      it = S.booster[S.pend];
    S.stash.splice(i, 1);
    S.booster[S.pend] = t;
    take(it);
    S.pend = -1;
    S.selS = [];
    S.msg = 'Getauscht.';
    advance();
    return;
  }
  const max = S.btab === 'off' && S.step === 'build' ? 4 : 2,
    key = stKey(S.stash[i]),
    grp = S.stash.map((s, j) => (stKey(s) === key ? j : -1)).filter(j => j >= 0),
    sel = grp.filter(j => S.selS.includes(j)),
    free = grp.filter(j => !S.selS.includes(j));
  if (sel.length && (!free.length || S.selS.length >= max)) S.selS = S.selS.filter(j => !grp.includes(j));
  else toggle(S.selS, free[0], max);
  S.msg = '';
}
/* Ausrüstung (0.15): Gegenstand auf seinen Platz legen; der bisherige kommt ins Lager zurück.
   o = Regiment oder Charakter, i = Index im Lager. Gibt false zurück, wenn der Platz nicht passt. */
function equipSlot(o, i) {
  const it = S.stash[i];
  if (!o || !it || it.type !== 'rel' || !RELI[it.r]) return false;
  if (!isChr(o) && isK(o)) return false;
  const sl = slotOf(it.r),
    who = isChr(o) ? CHR[o.c].n : U[o.t].n;
  if (!slotsOf(o).includes(sl)) {
    S.msg = isChr(o)
      ? CHR[o.c].free
        ? `${who} trägt keine Ausrüstung – erst ein angeworbener General hat Plätze.`
        : `${SLN[sl]} tragen nur Regimenter – Charaktere tragen Talisman, Artefakt und Trank/Zauber.`
      : `${SLN[sl]} tragen nur Charaktere – Regimenter tragen Banner, Rüstung und Waffe.`;
    return false;
  }
  const E = eqOf(o),
    old = E[sl];
  if (old && RELI[old.r]) S.stash.push({ type: 'rel', r: old.r, q: old.q });
  E[sl] = { r: it.r, q: it.q || 2 };
  S.stash.splice(S.stash.indexOf(it), 1);
  S.selS = [];
  S.msg = `${who} trägt jetzt: ${RELI[it.r].n} (${SLN[sl]}).`;
  return true;
}
const equipTo = (u, i) => equipSlot(u, i);
/* Gegenstand ablegen: zurück ins Lager (ein Platz oder alle) */
function unequip(o, sl) {
  if (!o) return;
  const E = eqOf(o),
    L = sl ? [sl] : Object.keys(E);
  let n = '';
  for (const k of L)
    if (E[k] && RELI[E[k].r]) {
      S.stash.push({ type: 'rel', r: E[k].r, q: E[k].q });
      n = RELI[E[k].r].n;
      delete E[k];
    }
  if (n) S.msg = `${n} liegt wieder im Lager.`;
}
/* Gegenstand von einem Träger direkt zu einem anderen (Ausrüsten-Reiter) */
function moveRel(from, sl, to) {
  if (!from || !to || from === to) return;
  const E = eqOf(from)[sl];
  if (!E) return;
  if (!slotsOf(to).includes(sl)) {
    S.msg = `${SLN[sl]} passt dort nicht.`;
    return;
  }
  unequip(from, sl);
  equipSlot(to, S.stash.length - 1);
}
function equipA() {
  equipSlot(gu(S.selU[0]), S.selS[0]);
}
function tapUnit(id) {
  if (S.phase !== 'build' || !gu(id)) return;
  S.selE = null;
  if (S.selC) {
    attach(gch(S.selC), gu(id));
    return;
  }
  if (S.step === 'deploy' && S.selS.length === 1 && S.stash[S.selS[0]] && S.stash[S.selS[0]].type === 'rel') {
    equipTo(gu(id), S.selS[0]);
    return;
  }
  if (S.step === 'deploy') {
    S.selS = [];
    S.selU = S.selU[0] === id && S.selU.length === 1 ? [] : [id];
  } else toggle(S.selU, id, 2);
  S.msg = '';
  const u = gu(id);
  if (S.selU.length === 1 && !S.selS.length && u && !u.pos)
    S.msg = 'Tippe auf den Aufstellungsstreifen unten – oder ziehe die Einheit dorthin.';
}
function build() {
  const [i, j] = S.selS;
  if (S.stash[i].type !== 'st' || S.stash[j].type !== 'st') return;
  const r0 = fromStones(S.stash[i], S.stash[j]);
  if (!r0.t) return;
  const ex = sumExtra(S.stash, i, j);
  if (ex === -2) {
    S.msg = `${U[r0.t].n} braucht einen dritten Stein: noch 1× ${RES[sumExtraKey(S.stash[i], S.stash[j])].n}.`;
    S.selS = [];
    return;
  }
  if (bench().length >= BMAX) {
    S.msg = 'Reserve voll – erst Einheiten aufstellen oder entlassen.';
    S.selS = [];
    return;
  }
  const q = qOf(S.stash[i], S.stash[j]);
  S.stash = S.stash.filter((_, k) => k !== i && k !== j && k !== ex);
  /* Steine hoher Güte: Chance auf eine seltene Einheit (18-rare.js) */
  const rt = rareOf(r0.t, q, S.units),
    nu = mk(rt || r0.t, r0.el, q);
  S.units.push(nu);
  S.selS = [];
  if (rt) {
    S.selU = [nu.uid];
    /* Glückwunsch-Fenster (rareModal in 42-panels.js) */
    S.rareNew = { uid: nu.uid, base: r0.t };
    S.msg = `<span class="rmsg">✦ <b>Seltene Einheit!</b> Statt ${U[r0.t].n}: <b>${U[rt].n}</b></span>`;
  } else S.msg = `${U[r0.t].n} ${U[r0.t].cre ? 'beschworen' : 'gebaut'}.`;
}
function goStep(st) {
  if (S.phase !== 'build') return;
  if (st === 'draft') {
    if (S.picks <= 0) return;
    S.step = 'draft';
    S.selU = [];
    S.selS = [];
    return;
  }
  if (S.picks > 0) {
    S.msg = 'Erst den Draft abschließen – oder „Rest automatisch“.';
    return;
  }
  S.step = st;
  S.selU = [];
  S.selS = [];
  S.selE = null;
  /* Gelände beim Wechsel neu zeichnen – manche Browser verwerfen ein verdecktes Canvas */
  paintKey = '';
  S.msg =
    st === 'deploy'
      ? 'Tippe eine Einheit in der Leiste, dann eine Stelle im hellen Streifen – oder ziehe sie hinein.'
      : '';
}
const leadRank = u => (u.ch ? (CHR[u.ch.c].gen ? 2 : 1) : 0);
function autoPlace() {
  const K = S.units.find(isK),
    on = onboard(),
    add = bench()
      .filter(u => !isK(u))
      /* Regimenter mit General oder Offizier zuerst – Boni und Führung gelten nur auf dem Feld */
      .sort((a, b) => leadRank(b) - leadRank(a) || U[b.t].val * b.s - U[a.t].val * a.s)
      .slice(0, Math.max(0, cap() - on.length)),
    all = [K, ...on, ...add];
  place(all, 0, S.map);
  S.msg = `${on.length + add.length} Einheiten aufgestellt.`;
}
function allRes() {
  S.units.forEach(u => {
    if (!isK(u)) u.pos = null;
  });
  S.selU = [];
  S.msg = 'Alle Einheiten in der Reserve.';
}
function feedA() {
  const u = gu(S.selU[0]),
    st = S.stash[S.selS[0]];
  if (!canFeed(u) || st.type !== 'st' || !canEat(st)) return;
  const a = stats(u),
    d0 = u.b.dark || 0;
  feed(u, st);
  const b = stats(u),
    ch = ['hp', 'atk', 'arm', 'ini'].filter(p => a[p] !== b[p]).map(p => `${FN[p]} ${a[p]} → <b>${b[p]}</b>`);
  if ((u.b.dark || 0) > d0) ch.push('<b>Furcht und Tarnung</b>');
  S.stash.splice(S.selS[0], 1);
  S.selS = [];
  S.msg = `${uname(u.t, u.el)} ${RES[st.k].el ? 'hat gegessen' : 'wurde gefüttert'} (${RES[st.k].n}): ${
    ch.join(' · ') || 'keine Wertänderung'
  } · Fütterlimit ${u.f}/${3 * u.s}`;
}
function mergeA() {
  const [a, b] = S.selU.map(gu);
  merge(a, b, S.chr);
  S.units = S.units.filter(u => u !== b);
  S.selU = [a.uid];
  S.msg = `${uname(a.t, a.el)} ist jetzt ${'★'.repeat(a.s)}.`;
}
function combineA() {
  const [a, b] = S.selU.map(gu),
    k = comboOf(a, b);
  if (!k) return;
  combine(a, b, S.chr);
  S.units = S.units.filter(u => u !== b);
  S.selU = [a.uid];
  S.msg = `Kombiniert: ${uname(a.t, a.el)} ${'★'.repeat(a.s)} (Stufe ${U[a.t].tier}).`;
}
function reserve() {
  const u = gu(S.selU[0]);
  if (!isK(u) && bench().length < BMAX) u.pos = null;
  S.selU = [];
}
function dismiss() {
  const u = gu(S.selU[0]);
  if (!u || isK(u)) return;
  if (u.ch) S.chr.push(u.ch);
  S.units = S.units.filter(x => x !== u);
  S.selU = [];
  S.msg = `${U[u.t].n} entlassen.`;
}
/* Charaktere: anwerben (2–4 Rohstoffe), befördern, anschließen, lösen, ausrüsten */
function chCheck(c, idx) {
  const C = CHR[c],
    st = idx.map(i => S.stash[i]);
  if (!C || st.length < 2 || st.length > 4 || st.some(s => !s || s.type !== 'st' || RES[s.k].el)) return null;
  const ks = st.map(s => s.k);
  for (const n of C.need) {
    const j = ks.indexOf(n);
    if (j < 0) return null;
    ks.splice(j, 1);
  }
  const lv = st.length - 1;
  return {
    lv,
    q: Math.min(10, st.reduce((a, s) => a + stQ(s), 0) - st.length)
  };
}
const allCh = () => [...S.chr, ...S.units.filter(u => u.ch).map(u => u.ch)],
  chHost = ch => S.units.find(u => u.ch === ch),
  gch = id => allCh().find(ch => ch.id === id);
/* Steine für einen Charakter automatisch wählen: die geforderten Rohstoffe in bester Güte, für höhere Stufen
   zusätzlich die häufigsten übrigen Rohstoffe in einfachster Güte. Ergebnis: Lager-Indizes oder null. */
function chAuto(c, lv) {
  const C = CHR[c],
    free = S.stash.map((s, i) => i).filter(i => S.stash[i].type === 'st' && !RES[S.stash[i].k].el),
    pick = [];
  for (const n of C.need) {
    const j = free
      .filter(i => S.stash[i].k === n && !pick.includes(i))
      .sort((a, b) => stQ(S.stash[b]) - stQ(S.stash[a]))[0];
    if (j == null) return null;
    pick.push(j);
  }
  const cnt = {};
  free.forEach(i => (cnt[S.stash[i].k] = (cnt[S.stash[i].k] || 0) + 1));
  const rest = free
    .filter(i => !pick.includes(i))
    .sort((a, b) => cnt[S.stash[b].k] - cnt[S.stash[a].k] || stQ(S.stash[a]) - stQ(S.stash[b]));
  while (pick.length < lv + 1) {
    if (!rest.length) return null;
    pick.push(rest.shift());
  }
  return pick;
}
function recruit(v) {
  const [c, lvS] = String(v).split('|');
  if (lvS) {
    const p = chAuto(c, +lvS);
    if (!p) return;
    S.selS = p;
  }
  const k = chCheck(c, S.selS);
  if (!k) return;
  const C = CHR[c];
  let rep = '';
  if (C.gen) {
    const old = allCh().find(ch => CHR[ch.c].gen);
    if (old) {
      const h = chHost(old);
      if (h) h.ch = null;
      S.chr = S.chr.filter(x => x !== old);
      rep = CHR[old.c].free
        ? ` Der ${CHR[old.c].n} tritt ab.`
        : ` Der bisherige ${CHR[old.c].n} (Stufe ${old.lv}) tritt ab.`;
    }
  }
  const ch = { id: S.uid++, c, lv: k.lv, q: k.q };
  S.chr.push(ch);
  S.stash = S.stash.filter((_, i) => !S.selS.includes(i));
  S.selS = [];
  S.msg = `${C.n} (Stufe ${k.lv}) angeworben.${rep} Zuweisen beim Aufstellen: Charakter antippen, dann ein Regiment auf dem Feld.`;
}
/* Stein für eine Beförderung: der häufigste freie Rohstoff, davon der schlechteste */
function promoPick() {
  const free = S.stash.map((s, i) => i).filter(i => S.stash[i].type === 'st' && !RES[S.stash[i].k].el),
    cnt = {};
  free.forEach(i => (cnt[S.stash[i].k] = (cnt[S.stash[i].k] || 0) + 1));
  return free.sort((a, b) => cnt[S.stash[b].k] - cnt[S.stash[a].k] || stQ(S.stash[a]) - stQ(S.stash[b]))[0];
}
function promote(id) {
  if (gch(id) && CHR[gch(id).c].free) return;
  /* ein Tipp genügt: ohne Auswahl wird der passende Stein selbst gewählt */
  if (S.selS.length !== 1) {
    const p = promoPick();
    if (p == null) {
      S.msg = 'Zum Befördern fehlt ein freier Rohstoff.';
      return;
    }
    S.selS = [p];
  }
  const ch = gch(id),
    st = S.stash[S.selS[0]];
  if (!ch || CHR[ch.c].free || S.selS.length !== 1 || !st || st.type !== 'st' || RES[st.k].el || ch.lv >= 3) return;
  ch.lv++;
  ch.q = Math.min(10, ch.q + stQ(st) - 1);
  S.stash.splice(S.selS[0], 1);
  S.selS = [];
  S.msg = `${CHR[ch.c].n} befördert: Stufe ${ch.lv}.`;
}
function chSel(id) {
  if (S.selS.length === 1 && S.stash[S.selS[0]] && S.stash[S.selS[0]].type === 'rel') return equipC(id);
  S.selC = S.selC === id ? null : id;
  S.selU = [];
  S.msg = S.selC
    ? 'Tippe ein Regiment auf dem Feld oder in der Leiste, dem sich der Charakter anschließen soll.'
    : '';
}
function attach(ch, u) {
  if (!ch || !canLead(u)) {
    S.msg = 'Charaktere schließen sich nur Regimentern an (nicht Lager oder Wesen).';
    return;
  }
  const h = chHost(ch);
  if (h) h.ch = null;
  S.chr = S.chr.filter(x => x !== ch);
  if (u.ch) S.chr.push(u.ch);
  u.ch = ch;
  S.selC = null;
  S.msg = `${CHR[ch.c].n} führt jetzt ${U[u.t].n}.`;
}
function detach(id) {
  const ch = gch(id),
    h = ch && chHost(ch);
  if (!h) return;
  h.ch = null;
  S.chr.push(ch);
  S.msg = `${CHR[ch.c].n} ist wieder im Stab.`;
}
function equipC(id) {
  if (S.selS.length === 1) equipSlot(gch(id), S.selS[0]);
}
function formPos(us, side, m, k) {
  if (isLat(m) && !LATF.on) return withFrame(m, () => formPos(us, side, m, k));
  const R = m ? baked(m) : null,
    K = us.find(u => U[u.t].king),
    rest = us.filter(u => !U[u.t].king),
    F = u => uForm(u),
    val = u => U[u.t].val * u.s,
    cav = rest.filter(u => !isRanged(u.t) && ['cav', 'fly', 'beast'].includes(U[u.t].cls)),
    rng = rest.filter(u => isRanged(u.t)),
    inf = rest.filter(u => !isRanged(u.t) && !cav.includes(u)),
    out = new Map();
  const row = (L, y, cx, g) => {
    const ws = L.map(u => F(u).w),
      tot = ws.reduce((a, b) => a + b, 0) + g * (L.length - 1);
    let x = cx - tot / 2;
    L.forEach((u, i) => {
      out.set(u, { x: x + ws[i] / 2, y: y });
      x += ws[i] + g;
    });
  };
  const rows = (L, y0, cx, maxW, g) => {
    let y = y0,
      cur = [],
      w = 0;
    const fl = () => {
      if (!cur.length) return;
      const d = Math.max(...cur.map(u => F(u).d));
      row(cur, y + d / 2, cx, g);
      y += d + 2.5;
      cur = [];
      w = 0;
    };
    for (const u of L) {
      const uw = F(u).w;
      if (cur.length && w + uw > maxW) fl();
      cur.push(u);
      w += uw + g;
    }
    fl();
    return y;
  };
  const y0 = ZY + 1.5;
  if (k === 'linie') {
    /* Schlachtreihe: Fußvolk vorn nebeneinander (das stärkste in der Mitte), Reiterei, Tiere und Flieger an den
       Flügeln derselben Reihe, Schützen und Geschütze dahinter. Wird die Front zu breit, steht der Rest als zweites
       Treffen hinter der ersten Reihe. */
    const midOut = L => L.sort((a, b) => val(b) - val(a)).reduce((r, u, i) => (i % 2 ? r.push(u) : r.unshift(u), r), []),
      wingW = cav.reduce((a, u) => a + F(u).w + 2, 0),
      y = rows(midOut(inf), y0, GW / 2, Math.max(GW * 0.5, GW - 6 - wingW), 1.5);
    /* Ränder der ersten Reihe: dort schließen die Flügel an */
    const yMin = Math.min(...inf.map(u => out.get(u).y)),
      first = inf.filter(u => Math.abs(out.get(u).y - yMin) < 0.01),
      xl0 = first.length ? Math.min(...first.map(u => out.get(u).x - F(u).w / 2)) : GW / 2 + 1,
      xr0 = first.length ? Math.max(...first.map(u => out.get(u).x + F(u).w / 2)) : GW / 2 - 1;
    let xl = xl0 - 2,
      xr = xr0 + 2;
    cav.sort((a, b) => val(b) - val(a)).forEach((u, i) => {
      const f = F(u),
        left = i % 2 === 0;
      out.set(u, { x: left ? xl - f.w / 2 : xr + f.w / 2, y: y0 + f.d / 2 });
      if (left) xl -= f.w + 2;
      else xr += f.w + 2;
    });
    rows(rng, Math.max(y, y0 + 4) + 1, GW / 2, GW - 6, 2);
  } else if (k === 'keil') {
    const L = [...inf, ...cav].sort((a, b) => val(b) - val(a));
    let y = y0,
      i = 0,
      n = 1;
    while (i < L.length) {
      const R1 = L.slice(i, i + n);
      const d = Math.max(...R1.map(u => F(u).d));
      row(R1, y + d / 2, GW / 2, 2);
      y += d + 2.5;
      i += n;
      n++;
    }
    rows(rng, y + 1, GW / 2, GW - 6, 2);
  } else if (k === 'hammer') {
    let y = rows(
      inf.sort((a, b) => val(b) - val(a)),
      y0 + 3,
      GW / 2,
      GW * 0.5,
      1.5
    );
    rows(rng, y + 1, GW / 2, GW * 0.5, 2);
    let yl = y0,
      yr = y0;
    cav.forEach((u, i) => {
      const f = F(u);
      if (i % 2 === 0) {
        out.set(u, { x: 4 + f.w / 2, y: yl + f.d / 2 });
        yl += f.d + 2.5;
      } else {
        out.set(u, { x: GW - 4 - f.w / 2, y: yr + f.d / 2 });
        yr += f.d + 2.5;
      }
    });
  } else if (k === 'igel') {
    const kc = K && K.pos ? { x: K.pos.x, y: side ? GH - K.pos.y : K.pos.y } : { x: GW / 2, y: GH - 12 },
      L = [...inf, ...cav, ...rng];
    let rr = 16;
    L.forEach((u, i) => {
      const n = Math.max(3, L.length),
        a = Math.PI + ((i + 0.5) / n) * Math.PI;
      out.set(u, { x: kc.x + Math.cos(a) * (rr + F(u).d), y: kc.y + Math.sin(a) * (rr + F(u).d) * 0.8 });
    });
  }
  const used = K && K.pos ? [{ x: K.pos.x, y: K.pos.y, ...F(K) }] : [],
    ok = (u, x, y) => {
      const f = F(u),
        yy = side ? GH - y : y;
      return (
        x >= f.w / 2 &&
        x <= GW - f.w / 2 &&
        y >= ZY + f.d / 2 &&
        y <= GH - 0.5 - f.d / 2 &&
        spotRect(R, U[u.t].cls, x, yy, f.w, f.d) &&
        !used.some(o => rectHit(o, { x, y: yy, w: f.w, d: f.d }, 0.4))
      );
    };
  const miss = [];
  for (const u of rest) {
    const p = out.get(u);
    let pos = null;
    if (p)
      for (let r = 0; r < 18 && !pos; r += 1.5)
        for (let s = 0; s < 12 && !pos; s++) {
          const a = (s / 12) * 6.283,
            x = p.x + Math.cos(a) * r,
            y = p.y + Math.sin(a) * r;
          if (ok(u, x, y)) pos = { x, y };
        }
    if (!pos) {
      miss.push(u);
      continue;
    }
    const yy = side ? GH - pos.y : pos.y;
    u.pos = { x: +pos.x.toFixed(1), y: +yy.toFixed(1) };
    used.push({ x: u.pos.x, y: u.pos.y, ...F(u) });
  }
  if (miss.length) {
    place(miss, side, m);
  }
  if (k === 'hammer') {
    inf.forEach(u => {
      if (!u.ord || u.ord === 'auto') u.ord = 'halt';
    });
    cav.forEach(u => {
      if (u.ord === 'halt' || u.ord === 'guard') u.ord = 'auto';
    });
  }
  if (k === 'igel') rest.forEach(u => (u.ord = 'guard'));
}
/* Strategie des Generals wählen: stellt passend auf */
function setForm(k) {
  if (!STRAT[k]) return;
  const K = S.units.find(isK),
    on = onboard(),
    add = bench()
      .filter(u => !isK(u))
      .sort((a, b) => U[b.t].val * b.s - U[a.t].val * a.s)
      .slice(0, Math.max(0, cap() - on.length)),
    all = [...on, ...add],
    gl = genOnField();
  if (!gl) {
    S.msg = `Strategien brauchen einen ${genName(S.fac)} (Fenster „Charaktere“ beim Bauen).`;
    return;
  }
  const fit = stratFit(k, all);
  if (!fit.ok) {
    S.msg = `${STRAT[k].n} passt nicht zu deinem Heer: ${fit.why}.`;
    return;
  }
  all.forEach(u => (u.pos = u.pos || { x: 0, y: 0 }));
  formPos([K, ...all], 0, S.map, STRAT[k].place);
  S.units.forEach(u => (u.ord = 'auto'));
  S.form = k;
  S.msg = `Strategie: ${STRAT[k].n} – ${STRAT[k].d}`;
}
function clear() {
  S.selC = null;
  S.selS = [];
  S.selU = [];
  S.selE = null;
  S.pend = -1;
  S.msg = '';
}
function prev() {
  S.prev = !S.prev;
  S.selE = null;
}

/* Alchemie: 1–3 Element-Steine wählen und kombinieren – heraus kommt ein Wesen, ein Charakter oder ein Gegenstand */
function alcPick(v) {
  const i = +v,
    st = S.stash[i];
  if (!alcOk(st) && !refinable(st)) return;
  S.alc = (S.alc || []).filter(x => S.stash[x]);
  if (S.alc.includes(i)) S.alc = S.alc.filter(x => x !== i);
  else if (S.alc.length < ALCMAX) S.alc.push(i);
  S.alcOut = null; /* neues Rezept beginnt: altes Ergebnis ausblenden */
  S.msg = '';
}
/* Ergebnis anwenden (auch für die KI): legt Wesen ins Heer, Charakter in den Stab, Gegenstand ins Lager */
/* q = Güte der Mischung (alcQ: je mehr und seltener die Steine, desto höher, 2–6) */
function alcMake(key, units, chr, stash, q) {
  const R = alcResult(key),
    Q = q || 3,
    lv = Math.max(1, Q - 3); /* Wesen und Charaktere: ab Güte 5 stärker */
  if (!R) return null;
  if (R.type === 'u') {
    const u = mk(R.t, U[R.t].el || '', lv);
    units.push(u);
    return { R, n: U[R.t].n, d: 'Elementarwesen – steht jetzt in deinem Heer.', u, q: Q };
  }
  if (R.type === 'ch') {
    const ch = { id: S.uid++, c: R.c, lv: 1, q: lv };
    chr.push(ch);
    return { R, n: CHR[R.c].n, d: 'Charakter – schließt sich einem Regiment an (Fenster „Charaktere“).', ch, q: Q };
  }
  /* schlichter Talisman ohne Rezept: eine Güte niedriger */
  const QR = RELI[R.r].tal ? plainQ(Q) : Q;
  stash.push({ type: 'rel', r: R.r, q: QR });
  return { R, n: RELI[R.r].n, d: relDescQ(R.r, QR), q: QR };
}
function alcCombine() {
  const idx = (S.alc || []).filter(i => alcOk(S.stash[i]));
  if (!idx.length || idx.length !== S.alc.length || S.phase !== 'build') return;
  if (canRefine3(idx.map(i => S.stash[i]))) return alcRefine(); /* drei gleiche: immer veredeln */
  const stones = idx.map(i => S.stash[i]),
    gear = stones.some(isGearRes),
    key = stones.map(st => RES[st.k].el || '').join(''),
    used = stones.map(st => ({ k: st.k, q: st.q }));
  idx.sort((a, b) => b - a).forEach(i => S.stash.splice(i, 1));
  S.alc = [];
  S.selS = [];
  /* mit Rohstoff: Ausrüstung (17-gear.js), sonst die Element-Alchemie */
  const o = gear ? gearMake(stones, S.stash) : alcMake(key, S.units, S.chr, S.stash, alcQ(stones));
  /* Ergebnis im Alchemie-Reiter zeigen (enchPanel): verwendete Steine → was entstanden ist */
  /* Rezeptbuch (49-alcbook.js) merkt sich die Mischung und meldet, ob sie neu ist */
  const bk = { stones, o, isNew: false };
  if (o) hookEmit('alc', bk);
  S.alcOut = o ? { st: used, type: o.R.type, uid: o.u && o.u.uid, cid: o.ch && o.ch.id, r: o.R.r, q: o.q || 3, isNew: bk.isNew } : null;
  if (o) S.msg = `Alchemie: <b>${o.n}</b> – ${o.d}`;
}
/* Barbaren: Element-Stein direkt an ein Regiment verfüttern */
function feedApply(v) {
  const [i, uid] = String(v).split('|').map(Number);
  S.selS = [i];
  S.selU = [uid];
  feedA();
}
