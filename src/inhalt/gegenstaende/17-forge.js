/* Autobattler · Schmiede: Alchemie mit Werkstoff und bis zu 5 Plätzen (Florens, 1.12.; Doc claude/alchemie-5-plaetze.md)
   · Ein Werkstoff (Kristall, Stein, Silber, Arkan, Kräuter) bestimmt die Form; seine Güte = Zahl der offenen Plätze (1–5).
   · Grundsteine (Feuer, Wasser, Erde, Luft, Dunkelheit) geben Werte, seltene Steine (Licht … Blut) Fähigkeiten.
   · Wert je Stein nach Güte (FORGE.qb, höchstens Güte 5): einfache Steine schwach, gute deutlich stärker. Seltene Steine
     geben zusätzlich Basis auf den Hauptwert der Form (FORGE.qr) – sie sind immer besser als Grundsteine gleicher Güte
     (Florens, 3.12., 20:34: „seltene Steine müssen besser sein als wilde Verknüpfungen"). Gesamtgüte G = Summe der Steine
     (je höchstens 5, seltene doppelt), Aufschlag × (1 + G/FORGE.gdiv). Der Werkstoff gibt 1 Basis auf den Hauptwert seiner Form.
   · Güte 6: zusätzliche Sonderfähigkeit des Steins bzw. der Form (zählt nicht weiter zur Güte).
   · Steinpaare: zwei verschiedene Grundsteine geben eine Fähigkeit zur Wahl (17-paare.js; Wahl in der Kennung ~<0–2>).
   · Artefakte nur über feste Rezepte (17-secret.js, kein Zufall mehr – Florens, 9.12., „40 Geheimrezepte + 9 neue");
     Elementarwesen über feste Wesen-Rezepte: Arkan + genau die Steine des Rezepts, alle ab Güte FORGE.wesenQ
     (Florens, 9.12., „Feste Wesen-Rezepte"). Doc claude/schmiede-rezepte.md.
   Gegenstände heißen fx…; ihre Einträge in RELI/RS entstehen bei Bedarf (forgeDef) und tragen exakte Werte (R.fx),
   die 17-gear.js ohne Gütefaktor übernimmt. Kennung: fx<Werkstoff><Güte>_<Stein><Güte>…[~<Paar-Wahl>][!<Artefakt>] */

const FORGE = {
  /* Werkstoff → Form: Platz, Hauptwert, Güte-6-Fähigkeit der Form.
     fn: Name nach Güte des Werkstoffs (1–6) mit Geschlecht für nameMod – der Gegenstand heißt nicht nach dem Werkstoff
     (Florens, 4.12.: „Keine Feldsteinharnische"). Waffen und Rüstungen tragen ganze Regimenter: Mehrzahl. */
  /* aus den Gegenstandsgruppen (gruppen.js): schmiede-Block je Werkstoff, dazu der Platz (sl) */
  form: Object.fromEntries(Object.keys(GRUPPEN).filter(p => GRUPPEN[p].werkstoff).map(p => [GRUPPEN[p].werkstoff, { sl: p, ...GRUPPEN[p].schmiede }])),
  /* Grundsteine: Wert je Basis (atk/hp in Anteilen des Regiments, sonst Punkte) und Güte-6-Fähigkeit */
  base: steinTeil('schmiede', 'el', s => !s.selten),
  /* Seltene Steine: Fähigkeit je Stufe 1–5 (Güte des Steins, gleiche addieren sich bis 5) und Güte-6-Sonderfähigkeit.
     Stufe 3 ≈ zwei Picks (Messung 1.12., Lauf 4: Leben und Tod im Ziel, die übrigen danach gestärkt bzw. ersetzt) */
  rare: steinTeil('schmiede', 'el', s => s.selten),
  /* Trank: Art nach dem stärksten Grundstein; v je Basis und Obergrenze */
  potion: steinTeil('trank', 'el'),
  /* Talisman (Aura im Umkreis von 12): Punkte je Basis */
  aura: { atk: 1, hp: 1, arm: 1, ini: 1, ld: 1 },
  slots: 5,
  qmax: 5,
  /* Basis je Stein nach Güte 1–5 (3.12., vorher 1 + 0,5 je Stufe): Grundsteine, seltene Steine (Hauptwert der Form) */
  qb: [0.5, 1, 1.8, 2.5, 3.3],
  qr: [1, 1.5, 2.1, 2.8, 3.6],
  gdiv: 30,
  /* Elementarwesen aus der Schmiede: Arkan + genau die Steine eines Wesen-Rezepts (WESENREZ, 15-alchemy.js), alle ab dieser Güte
     (11.12. von 3 auf 2 – Florens: „Beides“, claude/wesen-einfach.md) */
  wesenQ: 2
};
/* Wert einer Basis je Größe (für den Werkstoff, Talisman-Aura und Trank) */
const FGU = { atk: 0.35, hp: 0.32, arm: 2.6, ini: 1.7, ld: 4, heal: 1 };
const FORMK = Object.keys(FORGE.form),
  isRareEl = e => !!FORGE.rare[e],
  /* Basis eines Steins nach seiner Güte, Gesamtgüte, Aufschlag */
  fgB = q => FORGE.qb[Math.min(FORGE.qmax, Math.max(1, q)) - 1],
  fgBR = q => FORGE.qr[Math.min(FORGE.qmax, Math.max(1, q)) - 1],
  fgG = els => els.reduce((s, [e, q]) => s + Math.min(FORGE.qmax, isRareEl(e) ? 2 * q : q), 0),
  fgM = G => 1 + G / FORGE.gdiv,
  /* Seltenheit (Anzeige, rarOf) nach Gesamtgüte: 1–5 Gewöhnlich … 20–25 Legendär */
  fgRarQ = G => (G >= 20 ? 6 : G >= 15 ? 5 : G >= 10 ? 4 : G >= 6 ? 3 : 2);

/* Kennung lesen: fxk3_F2I1Z3~1!102 → { w: 'k', wq: 3, els: [['f',2],['i',1],['z',3]], pw: 1, art: 102 } */
function fgParse(id) {
  const m = /^fx([a-z])(\d)_((?:[A-Z]\d)+)(?:~(\d))?(?:!(\d+))?$/.exec(id);
  if (!m || !FORGE.form[m[1]]) return null;
  const els = (m[3].match(/[A-Z]\d/g) || []).map(s => [RES[s[0]] && RES[s[0]].el, +s[1]]);
  if (els.some(([e]) => !e) || els.length > Math.min(FORGE.slots, +m[2])) return null;
  return { w: m[1], wq: +m[2], els, pw: m[4] != null ? +m[4] : 0, art: m[5] != null ? +m[5] : -1 };
}
/* Kennung bauen: Werkstoff + Element-Steine (sortiert), optional Artefakt und Wahl der Paar-Fähigkeit (0 steht nicht da) */
function fgKey(w, wq, stones, art, pw) {
  const s = stones
    .map(st => st.k + Math.min(6, stQ(st)))
    .sort()
    .join('');
  return `fx${w}${Math.min(9, wq)}_${s}${pw > 0 ? '~' + pw : ''}${art != null && art >= 0 ? '!' + art : ''}`;
}

/* Werte, Fähigkeiten, Name eines geschmiedeten Gegenstands */
function fgCalc(P) {
  const F = FORGE.form[P.w],
    G = fgG(P.els),
    sec = typeof isSecretArt === 'function' && isSecretArt(P) /* Geheimrezept (17-secret.js) */,
    M = fgM(G) * (sec ? SECF : 1),
    B = {}; /* Basis je Grundstein */
  let BR = 0; /* Basis der seltenen Steine auf den Hauptwert */
  for (const [e, q] of P.els) if (FORGE.base[e]) B[e] = (B[e] || 0) + fgB(q);
  else BR += fgBR(q);
  /* Werte je Basis; Werkstoff (1 Basis) und seltene Steine gehen auf den Hauptwert der Form (FGU = Wert einer Basis) */
  const val = { atk: 0, hp: 0, arm: 0, ini: 0, ld: 0, heal: 0, spd: 0 };
  for (const e in B) for (const k in FORGE.base[e].v) val[k] += FORGE.base[e].v[k] * B[e];
  val[F.main] += FGU[F.main] * (1 + BR);
  for (const k in val) val[k] *= M;
  const basis = (Object.values(B).reduce((a, b) => a + b, 0) + 1 + BR) * M;
  /* Fähigkeiten: seltene Steine nach Stufe, Güte 6 dazu die Sonderfähigkeit */
  const tr = {},
    lv = {};
  for (const [e, q] of P.els) if (isRareEl(e)) lv[e] = Math.min(FORGE.qmax, (lv[e] || 0) + Math.min(FORGE.qmax, q));
  /* Artefakt: jede Fähigkeit eine Stufe höher (höchstens 5) */
  for (const e in lv) Object.assign(tr, FORGE.rare[e].lv(Math.min(FORGE.qmax, lv[e] + (sec ? 1 : 0))));
  /* Steinpaar: die gewählte Fähigkeit (17-paare.js) */
  const paar = typeof paarTr === 'function' ? paarTr(P.w, P.els, P.pw) : null;
  if (paar) Object.assign(tr, paar.tr);
  for (const [e, q] of P.els) if (q >= 6) Object.assign(tr, (FORGE.rare[e] || FORGE.base[e]).g6);
  if (P.wq >= 6) Object.assign(tr, F.g6);
  if (sec) Object.assign(tr, sec.tr);
  /* Name: Grundname nach Form und Güte des Werkstoffs (F.fn), Beiwort und Beiname aus den zwei stärksten Steinen;
     Artefakte eigener Name */
  const top = [...P.els]
      .sort((a, b) => b[1] - a[1] || isRareEl(b[0]) - isRareEl(a[0]))
      .map(([e]) => e)
      .filter((e, i, A) => A.indexOf(e) === i)
      .slice(0, 2),
    [base, g] = F.fn[Math.min(F.fn.length, Math.max(1, P.wq)) - 1],
    n = sec ? sec.n : nameMod(base, g, top);
  return { F, G, val, tr, n, top, basis, paar };
}
/* Eintrag in RELI/RS anlegen (einmal je Kennung) */
function forgeDef(id) {
  if (Object.prototype.hasOwnProperty.call(RELI, id)) return id;
  const P = fgParse(id);
  if (!P) return null;
  const C = fgCalc(P),
    F = C.F,
    v = C.val,
    dom = C.top.find(e => FORGE.base[e]) || C.top[0],
    R = {
      n: C.n,
      sl: F.sl,
      ic: F.ic,
      c: (EL[dom] && EL[dom].c) || '#c9b27a',
      tr: F.sl === 'c' ? {} : C.tr,
      alc: 1,
      fx: { G: C.G, atkP: v.atk, hpP: v.hp, arm: v.arm, ini: v.ini, ld: v.ld, spdP: v.spd, art: P.art >= 0, top: C.top, paar: C.paar && C.paar.n } /* top: stärkste Steine, fürs Bild (40-forgeicons.js) */
    };
  /* Talisman: Aura in Punkten (je Basis FORGE.aura) */
  if (F.sl === 't')
    R.fx.aura = {
      atk: (v.atk / FGU.atk) * FORGE.aura.atk,
      arm: (v.arm / FGU.arm) * FORGE.aura.arm,
      ld: (v.ld / FGU.ld) * FORGE.aura.ld,
      ini: (v.ini / FGU.ini) * FORGE.aura.ini,
      heal: (v.hp / FGU.hp) * FORGE.aura.hp
    };
  if (F.sl === 't' && P.wq >= 6) for (const k in R.fx.aura) R.fx.aura[k] *= 2;
  if (F.sl === 't' && typeof isSecretArt === 'function' && isSecretArt(P)) for (const k in R.fx.aura) R.fx.aura[k] *= SECAURA;
  /* Trank oder Zauber: Art nach den Steinen (17-kraeuter.js), Stärke nach der Basis aller Steine */
  if (F.sl === 'c') {
    /* Zauber aus seltenen Steinen und Paaren von Grundsteinen, sonst der Trank des Grundsteins (17-kraeuter.js) */
    const Pt = FORGE.potion[C.top.find(e => FORGE.potion[e]) || 'i'];
    const x = P.wq >= 6 ? 2 : 1;
    R.use = typeof kzWahl === 'function' ? kzWahl(P, C.basis) : { k: Pt.k, v: Math.min(Pt.max * x, Math.round(Pt.v * C.basis * x)) };
    /* Würfe je Schlacht nach Güte des Werkstoffs */
    R.use.x = typeof KZ !== 'undefined' ? KZ.wurf(P.wq) : 1;
  }
  RELI[id] = R;
  RS[id] = {};
  return id;
}
/* Kennungen fx… entstehen beim ersten Zugriff (gespeicherte Spielstände, Mehrspieler, Kampf) */
{
  const lazy = (obj, mk) =>
    Object.setPrototypeOf(
      obj,
      new Proxy(
        {},
        {
          /* andere Schlüssel wie bei einem gewöhnlichen Objekt (hasOwnProperty, toString …) */
          get: (t, k) => (typeof k === 'string' && k.startsWith('fx') ? (forgeDef(k) ? mk(k) : undefined) : Reflect.get(Object.prototype, k)),
          has: (t, k) => (typeof k === 'string' && k.startsWith('fx') ? !!forgeDef(k) : k in Object.prototype)
        }
      )
    );
  lazy(RELI, k => RELI[k]);
  lazy(RS, k => RS[k]);
}

/* ── Schmieden ────────────────────────────────────────────────────────────────────────────────────── */
const isForm = st => !!(st && st.type === 'st' && FORGE.form[st.k]);
const isElSt = st => !!(st && st.type === 'st' && RES[st.k] && RES[st.k].el);
/* passt die Auswahl? genau ein Werkstoff und 1 bis (Güte des Werkstoffs) Element-Steine */
function forgeOk(stones) {
  const w = stones.filter(isForm),
    e = stones.filter(isElSt);
  return w.length === 1 && e.length >= 1 && e.length + w.length === stones.length && e.length <= forgeSlots(w[0]);
}
const forgeSlots = w => Math.min(FORGE.slots, Math.max(1, stQ(w)));
/* Wesen-Rezept (WESENREZ, 15-alchemy.js): Arkan + genau diese 2–3 Element-Steine, alle ab Güte FORGE.wesenQ → Schlüssel, sonst null.
   Dazu die einfache Beschwörung (WESENGLEICH): Arkan + zwei gleiche Grundsteine, jede Güte ab WESENGLEICH.minQ.
   Elementarwesen gibt es nur noch so (Florens, 9.12., „Feste Wesen-Rezepte"; vorher als Zufall eines Artefakts) */
function forgeWesen(w, es) {
  if (!w || w.k !== 'a' || es.length < 2 || es.length > 3) return null;
  const k = essKey(es.map(st => RES[st.k].el).join('')),
    t = k.length === es.length ? wesenVon(k) : null;
  if (!t) return null;
  const minQ = wesenMinQ(k);
  return { k, ok: es.every(st => stQ(st) >= minQ), t, minQ };
}
/* Was beim Schmieden entsteht – ohne etwas zu verbrauchen (Vorschau in der Fassung, 42-forge-wahl.js; und forgeMake).
   pw = Wahl der Paar-Fähigkeit. → { wesen } | { id, q, rez, rezSchwach, paar } */
function forgePlan(stones, pw) {
  const w = stones.find(isForm),
    es = stones.filter(isElSt);
  if (!w || !es.length) return null;
  const ws = forgeWesen(w, es);
  if (ws && ws.ok) return { wesen: ws };
  const els = es.map(st => [RES[st.k].el, Math.min(6, stQ(st))]),
    G = fgG(els),
    /* Rezept-Artefakt (17-secret.js): gelingt immer, wenn alle Steine die Mindestgüte haben */
    rz = typeof secretCheck === 'function' ? secretCheck(w, es) : null,
    art = rz && rz.ok ? SECA + rz.i : -1,
    pr = typeof paarVon === 'function' ? paarVon(w.k, els) : null,
    id = forgeDef(fgKey(w.k, stQ(w), es, art, pr ? pw | 0 : 0));
  return { id, G, q: Math.min(6, art >= 0 ? 6 : fgRarQ(G)), rez: rz && rz.ok ? rz.i : -1, rezSchwach: rz && !rz.ok ? rz.i : -1, paar: pr, wesenSchwach: ws };
}
function forgeMake(stones, stash, units, chr, pw) {
  const P = forgePlan(stones, pw);
  if (!P) return null;
  /* Elementarwesen */
  if (P.wesen && units && chr) {
    const o = wesenMake(P.wesen.t, units, Math.min(6, 2 + Math.round(stones.filter(isElSt).reduce((a, st) => a + stQ(st), 0) / 3)));
    if (o) return Object.assign(o, { art: true, d: '✦ Wesen-Rezept · ' + o.d });
  }
  if (!P.id) return null;
  const rz = P.rez >= 0 ? P.rez : P.rezSchwach;
  stash.push({ type: 'rel', r: P.id, q: P.q });
  return {
    R: { type: 'rel', r: P.id },
    n: RELI[P.id].n,
    d: `${P.rez >= 0 ? '✦✦ Artefakt · ' : ''}${SLN[slotOf(P.id)]} · Güte ${P.G} · ${relDescQ(P.id, P.q)}${
      P.rezSchwach >= 0 ? ` · Die Steine glühen auf – das Rezept stimmt, aber jeder Stein braucht mindestens Güte ${SECQ}.` : ''
    }${P.wesenSchwach && !P.wesenSchwach.ok ? ` · Ein Wesen regt sich – das Rezept stimmt, aber jeder Stein braucht mindestens Güte ${P.wesenSchwach.minQ}.` : ''}`,
    q: P.q,
    art: P.rez >= 0,
    secret: rz >= 0 ? { i: rz, hit: P.rez >= 0 } : null
  };
}
/* Beschreibung mit exakten Werten (relDescQ ruft dies für fx-Gegenstände) */
function forgeDesc(id) {
  const R = RELI[id],
    X = R.fx,
    pt = v => `+${Math.round(v * 100)} %`,
    num = v => `+${Math.round(v * 10) / 10}`;
  if (R.use) return USEN[R.use.k](R.use.v) + (typeof kzWurfTxt === 'function' ? kzWurfTxt(R.use.x || 1) : '');
  const s = [];
  if (R.sl === 't') {
    const A = X.aura;
    for (const [k, n] of [['atk', 'Angriff'], ['arm', 'Rüstung'], ['ld', 'Standhaftigkeit'], ['ini', 'Initiative'], ['heal', 'Heilung je Zug']])
      if (Math.round(A[k])) s.push(`${num(Math.round(A[k]))} ${n}`);
    const t = Object.entries(R.tr || {})
      .filter(([k]) => !FGP.includes(k))
      .map(([k, v]) => (FGTX[k] ? FGTX[k](v, R.tr) : TRC[k] ? TRC[k](v) : ''))
      .filter(Boolean);
    /* Fähigkeiten seltener Steine wirken auf das Regiment des Trägers (chFx, 14-chars.js) */
    return 'Aura im Umkreis von 12: ' + (s.join(', ') || '–') + (t.length ? ' · Regiment des Trägers: ' + t.join(' · ') : '');
  }
  if (X.atkP) s.push(`${pt(X.atkP)} Angriff`);
  if (X.hpP) s.push(`${pt(X.hpP)} LP`);
  if (X.arm) s.push(`${num(X.arm)} Rüstung`);
  if (X.ini) s.push(`${num(X.ini)} Initiative`);
  if (X.ld) s.push(`${num(X.ld)} Standhaftigkeit`);
  if (X.spdP) s.push(`${pt(X.spdP)} Tempo`);
  const T = R.tr || {};
  for (const [t, v] of Object.entries(T)) if (!FGP.includes(t)) s.push(FGTX[t] ? FGTX[t](v, T) : TRC[t] ? TRC[t](v) : '');
  return s.filter(Boolean).join(' · ');
}
/* Zusatzwerte einzelner Fähigkeiten (nur Schmiede) und ihre Texte */
const FGP = ['chF', 'crD', 'dcd', 'dM', 'dP', 'drN', 'lsF'],
  FGTX = {
    chain: (v, T) => `Blitzkette: Treffer springen auf zwei weitere Gegner (${Math.round((T.chF || 0.6) * 100)} % Schaden)`,
    dread: (v, T) => `Grauen: Getroffene müssen eine Mutprobe bestehen${T.dM ? `, um ${T.dM} erschwert` : ''}${T.dP ? `; Getroffene machen 4 s lang ${Math.round(T.dP * 100)} % weniger Schaden` : ''} (höchstens alle ${String(T.dcd || 3).replace('.', ',')} s)`,
    drain: (v, T) => `Leerenschlund: jeder Treffer stiehlt dem Ziel 1 Angriff (höchstens ${T.drN || 3} je Ziel)`,
    crush: (v, T) => `Tiefendruck: Gegner im Umkreis verlieren ${v} Rüstung${T.crD ? ` und nehmen jeden Zug ${T.crD} Schaden` : ''}`,
    ls: (v, T) => `Lebensraub: heilt sich um ${Math.round((T.lsF || 1 / 3) * 100)} % des Schadens`
  };
TRC.guard = v => `Lichtschild: ${Math.round(v * 100)} % weniger Schaden`;

/* Zahl der Fassungen in der Alchemie: mit Werkstoff 1 + seine Plätze, sonst ALCMAX (15-alchemy.js) */
function alcCap(sel) {
  const w = (sel || []).find(isForm);
  return w ? 1 + forgeSlots(w) : ALCMAX;
}
/* Hinweis unter den Fassungen, solange ein Werkstoff gewählt ist – nur, wenn noch etwas fehlt. Plätze und Güte zeigt die
   Fassung selbst (Überschrift, Gütebalken in 42-forge-volk.js; Florens, 10.12.: „etwas kompakter“) */
function forgeHint(sel) {
  const w = sel.find(isForm);
  if (!w || forgeOk(sel)) return '';
  const n = sel.filter(isElSt).length,
    fehlt = sel.some(st => !isForm(st) && !isElSt(st)) || sel.filter(isForm).length > 1 ? 'Nur ein Werkstoff und Element-Steine passen zusammen.' : n ? '' : 'Setze Element-Steine dazu.';
  return fehlt ? `<p class="note">${fehlt}</p>` : '';
}
