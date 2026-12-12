/* Autobattler · Magie: eigener Reiter neben der Alchemie (Florens, 12.12., 00:07: „Ich hätte gerne, dass Magie ein eigener
   Reiter ist, neben schmieden/Alchemie. Dabei werden aus arkanum Wesen oder Schriftrollen. Tränke bleiben bei Alchemie.
   Dafür mehr Wesen und sprüche. Hier zählt die Exakte Kombi der Steine. Auch fehlschlag möglich. Viele viele kombis“;
   00:08: „Gegenstände, die nur Magier anlegen können“). Karten 00:12: Magier = Charaktere der Klasse Magier und
   Regimenter mit Rolle Magier; Fehlschlag verpufft; Talismane aus Knochen. Doc claude/magie-reiter.md.

   Arkan (Güte = Plätze, wie ein Werkstoff der Schmiede) + 1–5 Element-Steine. Zwei Arten:
   · Schreiben → Spruchrolle. Kern = häufigster Stein (bei Gleichstand der seltenere), Beiwirkung = zweithäufigster,
     Größe = Zahl der Steine. Gegensätze (MAGIE.gegen) im selben Spruch → Fehlschlag. Feste Kombis = Meistersprüche (MEISTER),
     sie gehen vor und dürfen Gegensätze enthalten.
   · Rufen → Bannstein. Ein Grundstein ruft das Stufe-1-Wesen seines Elements, sonst gelten die Wesen-Rezepte
     (WESENREZ, WESENGLEICH in 15-alchemy.js). Ohne Rezept: Fehlruf.
   Jede Steinfolge hat genau ein Ergebnis; die Güte der Steine bestimmt nur die Stärke. Ein Fehlschlag verbraucht alles.
   Der Kreis merkt sich, was schon versucht wurde (S.mgFund) – nur eigene Funde, kein Rezeptbuch.
   Gegenstände heißen mg…: mg<s|r><Güte Arkan>_<Stein><Güte>… (wie fx… der Schmiede; RELIDEF in 17-forge.js).
   Wirkung in der Schlacht: 21-magie-wirken.js. Reiter: 42-magie.js.
   Neuer Kern oder neue Beiwirkung: Zeile in MKERN. Neuer Meisterspruch: Zeile in MEISTER (+ Wirkung in MZB, 21-magie-wirken.js). */

const MAGIE = {
  /* Gegensätze: beide im selben Spruch → Fehlschlag (außer Meistersprüche) */
  gegen: ['ld', 'yx', 'cv', 'fi'],
  slots: 5,
  /* Sprüche je Schlacht nach Güte des Arkans (Florens, 12.12.: „Sprüche mehrfach pro Schlacht“): Güte 1 zweimal,
     je zwei Güte einmal mehr, höchstens fünfmal. Pause dazwischen: cd s, große Sprüche je Stein mehr cdGr s länger */
  wurf: wq => Math.min(5, 2 + Math.floor(wq / 2)),
  cd: 6,
  cdGr: 1.5,
  /* pf: Faktor der Strategie Arkaner Sturm (22-strat-volk-3.js) */
  pause: M => (MAGIE.cd + MAGIE.cdGr * (Math.min(5, M.gr || 3) - 1)) * (M.pf || 1),
  start: 3,
  reich: 32,
  /* Umkreis je Zahl der Steine (1 = ein Ziel) */
  radius: [0, 4, 6, 8, 11],
  /* Stärke: v = sch × (1 + Basis der Steine) × … ; Pfeil (ein Stein) trifft härter, reine Sprüche (alle gleich) stärker */
  sch: 4,
  pfeil: 1.6,
  rein: 1.25,
  bei: 0.5,
  max: 70,
  /* Bannstein: das Wesen erscheint nach ruf Sekunden neben dem Magier */
  ruf: 4,
  /* Spiegelheer: Anteil der LP der Spiegelbilder */
  spiegel: 0.4
};
const MGART = { s: 'Spruchrolle', r: 'Bannstein' };

/* Kern je Element: ziel 'feind' oder 'eigen', dmg Schaden je Stärke, Namen je Größe (1–5 Steine) mit Geschlecht,
   fx = Wirkung auf ein Ziel (21-magie-wirken.js MGFX), t = Text der Wirkung (v = Stärke) */
const MKERN = {
  f: { ziel: 'feind', dmg: 1, fx: 'brand', t: v => `sie brennen 3 Züge (${Math.max(1, Math.round(v / 3))} je Zug)`,
    namen: [['Feuerpfeil', 'm'], ['Flammenstoß', 'm'], ['Flammenring', 'm'], ['Feuersbrunst', 'f'], ['Feuerwalze', 'f']] },
  i: { ziel: 'feind', dmg: 0.7, fx: 'frost', t: () => 'sie erstarren 2 s',
    namen: [['Frostdorn', 'm'], ['Eishauch', 'm'], ['Frostring', 'm'], ['Wintersturm', 'm'], ['Ewiges Eis', 'n']] },
  b: { ziel: 'feind', dmg: 0.6, fx: 'weit', t: () => 'der Wind trägt den Spruch weiter (Umkreis +40 %)',
    namen: [['Windklinge', 'f'], ['Böe', 'f'], ['Wirbel', 'm'], ['Orkan', 'm'], ['Himmelssturm', 'm']] },
  r: { ziel: 'feind', dmg: 0.8, fx: 'fessel', t: () => 'sie können 3 s nicht laufen',
    namen: [['Steinsplitter', 'm'], ['Erdstoß', 'm'], ['Felsenring', 'm'], ['Erdbeben', 'n'], ['Bergsturz', 'm']] },
  d: { ziel: 'feind', dmg: 0.5, fx: 'furcht', t: () => 'sie müssen eine Mutprobe bestehen',
    namen: [['Schattenpfeil', 'm'], ['Schattenschlag', 'm'], ['Schattenring', 'm'], ['Finsternis', 'f'], ['Ewige Nacht', 'f']] },
  l: { ziel: 'feind', dmg: 0.7, fx: 'blend', t: () => 'sie machen 4 s lang 30 % weniger Schaden',
    namen: [['Lichtstrahl', 'm'], ['Blendlicht', 'n'], ['Strahlenkranz', 'm'], ['Sonnensturm', 'm'], ['Zweite Sonne', 'f']] },
  z: { ziel: 'feind', dmg: 1, fx: 'kette', t: () => 'der Blitz springt auf zwei weitere Feinde über',
    namen: [['Blitzschlag', 'm'], ['Donnerschlag', 'm'], ['Blitzkranz', 'm'], ['Gewitter', 'n'], ['Himmelszorn', 'm']] },
  y: { ziel: 'eigen', dmg: 0, fx: 'heil', t: v => `sie heilen um ${mgHeil(v)} % ihrer LP`,
    namen: [['Heilhauch', 'm'], ['Heilende Hände', 'f'], ['Segenskreis', 'm'], ['Frühlingssturm', 'm'], ['Quell des Lebens', 'm']] },
  x: { ziel: 'feind', dmg: 0, fx: 'fluch', t: v => `sie verlieren 6 s lang jeden Zug ${Math.max(1, Math.round(v / 4))} LP`,
    namen: [['Todeshauch', 'm'], ['Siechtum', 'n'], ['Totentanz', 'm'], ['Seuchensturm', 'm'], ['Großes Sterben', 'n']] },
  g: { ziel: 'feind', dmg: 0, fx: 'spuk', t: v => `sie müssen eine Mutprobe bestehen, um ${1 + Math.round(v / 10)} erschwert`,
    namen: [['Geisterruf', 'm'], ['Schreckgespenst', 'n'], ['Geisterreigen', 'm'], ['Geistersturm', 'm'], ['Geisterheer', 'n']] },
  t: { ziel: 'feind', dmg: 0.9, fx: 'sog', t: () => 'sie stecken 2 s fest',
    namen: [['Tiefensog', 'm'], ['Untiefe', 'f'], ['Strudel', 'm'], ['Mahlstrom', 'm'], ['Schlund', 'm']] },
  v: { ziel: 'feind', dmg: 0.3, fx: 'bann', t: () => 'sie verlieren alle Fähigkeiten aus Gegenständen und Steinen und machen 6 s lang 25 % weniger Schaden',
    namen: [['Bannwort', 'n'], ['Bannspruch', 'm'], ['Bannkreis', 'm'], ['Weltenbann', 'm'], ['Großes Nichts', 'n']] },
  c: { ziel: 'eigen', dmg: 0, fx: 'eile', t: () => 'sie sind 6 s lang 30 % schneller',
    namen: [['Eilwort', 'n'], ['Flinke Füße', 'f'], ['Stundenglas', 'n'], ['Zeitsturm', 'm'], ['Zeitenwende', 'f']] },
  a: { ziel: 'eigen', dmg: 0, fx: 'rausch', t: v => `sie bekommen 8 s lang +${Math.max(1, Math.round(v / 5))} Angriff; der Zauberer zahlt 5 % seiner LP`,
    namen: [['Blutwort', 'n'], ['Blutdurst', 'm'], ['Blutzirkel', 'm'], ['Blutwut', 'f'], ['Blutmond', 'm']] }
};
/* Heilung in Prozent aus der Stärke */
const mgHeil = v => Math.min(45, Math.round(v * 0.8));

/* Meistersprüche: feste Kombis (essKey der Element-Steine) mit eigenem Namen und eigener Wirkung.
   kz = Wirkung eines früheren Kräuter-Zaubers (KZS/ZB, 17-kraeuter.js, 21-zauber.js) – Stärke wie dort;
   sonst eigene Wirkung in MZB (21-magie-wirken.js) mit Text d(v). Florens' Ideen (11.12.): Umkehr, Bluteid, Wurzelgriff,
   Vergessen, Totenglocke. */
const MEISTER = {
  /* die zwölf Zauber, die bis 11.12. aus Kräutern kamen */
  ll: { kz: 'licht' },
  bzz: { kz: 'blitz' },
  xx: { kz: 'tod' },
  bgg: { kz: 'geist' },
  iit: { kz: 'tiefe' },
  vv: { kz: 'leere' },
  ffb: { kz: 'sturmfeuer' },
  frr: { kz: 'lava' },
  ffd: { kz: 'hoellenfeuer' },
  iib: { kz: 'eissturm' },
  brr: { kz: 'steinhagel' },
  fdd: { kz: 'fire', n: 'Schattenfeuer' },
  /* neue */
  rry: { n: 'Wurzelgriff', v: 1, d: () => 'Wurzeln brechen um das erste Ziel in 32 Schritt aus dem Boden und halten 4 s lang alles im Umkreis von 10 fest – Freund und Feind' },
  bvc: { n: 'Umkehr', v: 1, d: () => 'das feindliche Regiment, das dem Zauberer am nächsten steht, tauscht den Platz mit dem fernsten Regiment seines eigenen Heeres' },
  gv: { n: 'Vergessen', v: 1, d: v => `das stärkste feindliche Regiment in 40 Schritt vergisst, wofür es kämpft, und steht ${Math.min(8, 3 + Math.round(v / 10))} s still` },
  xca: { n: 'Totenglocke', v: 1, d: v => `ein eigenes Regiment in 15 Schritt ist dem Tod geweiht: ${Math.min(20, 8 + Math.round(v / 3))} s lang doppelter Angriff, danach fällt es` },
  yaa: { n: 'Bluteid', v: 1, d: () => 'das Regiment des Zauberers und das am schwersten verwundete eigene in 20 Schritt teilen sich 15 s lang jeden Schaden' },
  /* Abschnitt 3 (12.12.) */
  ilgg: { n: 'Spiegelheer', v: 1, d: v => `Spiegelbilder der drei nächsten feindlichen Regimenter in 40 Schritt kämpfen ${mgSpiegelS(v)} s lang für dich, mit ${Math.round(MAGIE.spiegel * 100)} % ihrer LP` },
  xxgg: { n: 'Ruf der Toten', v: 1, d: v => `alle Gefallenen in 60 Schritt, Freund wie Feind, stehen kurz auf und schlagen einmal auf den nächsten Feind in 15 Schritt (je ${mgTotS(v)} Schaden)` }
};
const mgSpiegelS = v => Math.min(15, 8 + Math.round(v / 10)),
  mgTotS = v => Math.min(30, Math.round(v * 0.6));
/* Name eines Meisterspruchs */
const mgMeisterN = k => MEISTER[k].n || (MEISTER[k].kz && KZS[MEISTER[k].kz] ? KZS[MEISTER[k].kz].n : k);

/* ── Kombi lesen ────────────────────────────────────────────────────────────────────────────────── */
/* Element-Steine → [[e, q], …] (Güte höchstens 6) */
const mgEls = es => es.map(st => [RES[st.k].el, Math.min(6, stQ(st))]);
/* Schlüssel einer Kombi ohne Güte (Reihenfolge egal) */
const mgKey = els => essKey(els.map(([e]) => e).join(''));
/* Gegensatz in der Kombi? → das Paar, sonst '' */
const mgGegen = key => MAGIE.gegen.find(p => key.includes(p[0]) && key.includes(p[1])) || '';
/* Kern, Beiwirkung, Größe, rein: häufigster Stein, bei Gleichstand der seltenere, dann Reihenfolge ELS */
function mgTeile(key) {
  const n = {};
  for (const e of key) n[e] = (n[e] || 0) + 1;
  const ord = Object.keys(n).sort((a, b) => n[b] - n[a] || isRareEl(b) - isRareEl(a) || ELS.indexOf(a) - ELS.indexOf(b));
  return { kern: ord[0], bei: ord[1] || '', gr: key.length, rein: ord.length === 1 && key.length > 1 };
}
/* Wesen zu einer Ruf-Kombi (CREC-Einheit) oder null: ein Grundstein → sein Wesen der Stufe 1, ein seltener Stein →
   sein Wesen (Stufe 2, seit 12.12.: Lichthirsch, Gewitterkrähe …), sonst die Wesen-Rezepte */
const mgWesen = key => (key.length === 1 ? (EK.includes(key) ? CREC[key + '1'] : CREC[key + '2']) || null : wesenVon(key) || null);

/* ── Ergebnis ──────────────────────────────────────────────────────────────────────────────────── */
/* Was eine Kombi ergibt – ohne Güte: { ok, art: 'meister' | 'spruch' | 'wesen', … } oder { ok: false, warum } */
function mgWas(mode, key) {
  if (!key) return null;
  if (mode === 'r') {
    const t = mgWesen(key);
    return t ? { ok: true, art: 'wesen', t } : { ok: false, warum: 'Kein Wesen antwortet auf diese Steine.' };
  }
  if (MEISTER[key]) return { ok: true, art: 'meister', k: key };
  const g = mgGegen(key);
  if (g) return { ok: false, warum: `${EL[g[0]].n} und ${EL[g[1]].n} stoßen sich ab.` };
  return { ok: true, art: 'spruch', ...mgTeile(key) };
}
/* Stärke aus der Güte der Steine (Basis wie in der Schmiede) und des Arkans */
const mgBasis = els => 1 + els.reduce((s, [, q]) => s + fgB(q), 0);
function mgStaerke(W, els, wq) {
  const x = wq >= 6 ? 2 : 1,
    b = mgBasis(els);
  if (W.art === 'meister') {
    const M = MEISTER[W.k],
      K = M.kz && KZS[M.kz];
    /* Schattenfeuer: wie früher der Trank der Dunkelheit (6 je Basis, höchstens 60) */
    if (M.kz === 'fire') return Math.min(60 * x, Math.round(6 * b * x));
    if (K) return kzRund(M.kz, Math.max(K.r || 1, Math.min(K.cap || Infinity, K.max * x, K.v * b * x)));
    return Math.round(MAGIE.sch * b * x);
  }
  /* Wesen: Güte ◆ 1–3 nach der mittleren Güte der Steine (wie Einheiten-Güte, 30-state.js qStr) */
  if (W.art === 'wesen') return Math.min(3, Math.max(1, Math.round(els.reduce((s, [, q]) => s + q, 0) / els.length) - 1));
  return Math.round(Math.min(MAGIE.max * x, MAGIE.sch * b * x * (W.rein ? MAGIE.rein : 1)));
}

/* Kennung lesen/bauen: mgs3_F2Z1 → { m: 's', wq: 3, els: [['f',2],['z',1]] } */
function mgParse(id) {
  const m = /^mg([sr])(\d)_((?:[A-Z]\d)+)$/.exec(id);
  if (!m) return null;
  const els = (m[3].match(/[A-Z]\d/g) || []).map(s => [RES[s[0]] && RES[s[0]].el, +s[1]]);
  if (!els.length || els.some(([e]) => !e) || els.length > Math.min(MAGIE.slots, +m[2])) return null;
  return { m: m[1], wq: +m[2], els };
}
const mgId = (mode, wq, es) =>
  `mg${mode}${Math.min(9, wq)}_${es
    .map(st => st.k + Math.min(6, stQ(st)))
    .sort()
    .join('')}`;

/* Name eines Spruchs: mit Beistein eigener Name je Kern, Beistein und Größe (MSPRUCH, 18-magie-namen.js),
   ohne Beistein der Name des Kerns nach Größe */
function mgName(W) {
  if (W.art === 'meister') return mgMeisterN(W.k);
  if (W.art === 'wesen') return `Bannstein: ${U[W.t].n}`;
  return (W.bei && mgSpruchN(W.kern, W.bei, W.gr)) || MKERN[W.kern].namen[Math.min(5, W.gr) - 1][0];
}

/* Eintrag in RELI/RS (einmal je Kennung; Fehlschläge haben keinen) */
function magDef(id) {
  if (Object.prototype.hasOwnProperty.call(RELI, id)) return id;
  const P = mgParse(id);
  if (!P) return null;
  const W = mgWas(P.m, mgKey(P.els));
  if (!W || !W.ok) return null;
  const v = mgStaerke(W, P.els, P.wq),
    farbe = W.art === 'wesen' ? (EL[U[W.t].el] || EL[U[W.t].el[0]] || { c: '#9a62d1' }).c : W.art === 'spruch' ? EL[W.kern].c : EL[mgKey(P.els)[0]].c;
  RELI[id] = {
    n: mgName(W),
    sl: 'm',
    ic: W.art === 'wesen' ? 'u-star' : 'KL',
    c: farbe,
    mag: Object.assign({ k: W.art === 'meister' ? W.k : W.art, v, x: W.art === 'wesen' ? (P.wq >= 6 ? 2 : 1) : MAGIE.wurf(P.wq), m: P.m, G: fgG(P.els) }, W)
  };
  RS[id] = {};
  return id;
}
RELIDEF.mg = magDef;

/* Text eines Magie-Gegenstands */
function magDesc(id) {
  const R = RELI[id],
    M = R && R.mag;
  if (!M) return '';
  const wie = M.x > 1 ? ` · ${M.x}-mal je Schlacht` : '';
  if (M.art === 'wesen') {
    const T = U[M.t];
    return `Bannstein · ${T.n} ${'◆'.repeat(M.v)} erscheint in jeder Schlacht nach ${MAGIE.ruf} s neben dem Magier und kämpft bis zu ihrem Ende${wie} · ${T.d || ''}`;
  }
  if (M.art === 'meister') {
    const Mm = MEISTER[M.k];
    return `✦ Meisterspruch · ${Mm.kz ? USEN[Mm.kz](M.v) : `${Mm.n}: ${Mm.d(M.v)}`}${wie}`;
  }
  const K = MKERN[M.kern],
    r = MAGIE.radius[Math.min(5, M.gr) - 1],
    ziel =
      K.ziel === 'eigen'
        ? M.gr === 1
          ? 'das am schwersten verwundete eigene Regiment in 32 Schritt'
          : `eigene im Umkreis von ${r} um den Zauberer`
        : M.gr === 1
          ? 'das erste Ziel in 32 Schritt'
          : `Feinde im Umkreis von ${r} um das erste Ziel in 32 Schritt`,
    schaden = K.dmg ? `: ${Math.round(M.v * K.dmg * (M.gr === 1 ? MAGIE.pfeil : 1))} Schaden, ` : ': ',
    bei = M.bei ? ` · ${EL[M.bei].n}: ${MKERN[M.bei].t(Math.round(M.v * MAGIE.bei))}${MKERN[M.bei].ziel !== K.ziel ? (MKERN[M.bei].ziel === 'eigen' ? ' (eigene beim Zauberer)' : ' (Feinde beim Zauberer)') : ''}` : '';
  return `Spruch · ${ziel}${schaden}${K.t(M.v)}${bei}${M.rein ? ' · rein: stärker' : ''}${wie}`;
}

/* ── Wer trägt Magie ───────────────────────────────────────────────────────────────────────────── */
/* Magier: Charaktere der Klasse Magier (33-klassen.js) oder mit Zauber (bolt, spell), Regimenter mit Rolle Magier
   und alles, was aus ihnen kombiniert ist (mgErbt) */
function isMagier(o) {
  if (!o) return false;
  if (isChr(o)) {
    const C = CHR[o.c];
    return !!C && !C.free && ((typeof klOf === 'function' && klOf(o.c) === 'ma') || !!(C.fx && (C.fx.bolt || C.fx.spell)));
  }
  return !!(o.t && mgErbt(o.t));
}
/* Regiment mit Rolle Magier – oder aus einem Magier-Regiment kombiniert bzw. als seltene Form daraus entstanden
   (Florens, 12.12.: „Einheiten, die aus Magiern kombiniert werden, behalten den Zauber-Slot“): par und src rückwärts */
const MGERB = {};
function mgErbt(t) {
  if (t in MGERB) return MGERB[t];
  MGERB[t] = false; /* gegen Kreise */
  const T = U[t];
  return (MGERB[t] = !!T && (ROLE[t] === 'magier' || [...(T.par || []), ...(T.src || [])].some(p => U[p] && mgErbt(p))));
}
const magSlot = o => isMagier(o);

/* ── Wirken im Reiter ──────────────────────────────────────────────────────────────────────────── */
/* passt die Auswahl? genau ein Arkan und 1 bis (Güte des Arkans, höchstens 5) Element-Steine */
const isArkan = st => !!(st && st.type === 'st' && st.k === 'a');
const mgPlaetze = w => Math.min(MAGIE.slots, Math.max(1, stQ(w)));
function mgOk(stones) {
  const w = stones.filter(isArkan),
    e = stones.filter(isElSt);
  return w.length === 1 && e.length >= 1 && e.length + 1 === stones.length && e.length <= mgPlaetze(w[0]);
}
/* Schlüssel für das Gedächtnis des Kreises */
const mgFundK = (mode, key) => mode + ':' + key;
/* bekannt? → { ok, n } oder null */
function mgBekannt(mode, stones) {
  const es = stones.filter(isElSt);
  if (!es.length) return null;
  const k = mgFundK(mode, mgKey(mgEls(es)));
  return S.mgFund && k in S.mgFund ? S.mgFund[k] : null;
}
/* Wirken: verbraucht Arkan und Steine; → { ok, id, n, d } bzw. { ok: false, warum } */
/* fund: wo sich der Kreis die Mischung merkt (Spieler S.mgFund; die KI ihr eigenes) */
function mgMake(mode, stones, stash, fund) {
  if (!mgOk(stones)) return null;
  const w = stones.find(isArkan),
    es = stones.filter(isElSt),
    key = mgKey(mgEls(es)),
    W = mgWas(mode, key);
  if (!fund) fund = S.mgFund = S.mgFund || {};
  if (!W.ok) {
    fund[mgFundK(mode, key)] = { ok: false, n: W.warum };
    return { ok: false, warum: W.warum };
  }
  const id = magDef(mgId(mode, stQ(w), es)),
    q = Math.min(6, fgRarQ(RELI[id].mag.G) + (W.art === 'meister' ? 1 : 0));
  stash.push({ type: 'rel', r: id, q });
  fund[mgFundK(mode, key)] = { ok: true, n: RELI[id].n };
  return { ok: true, id, n: RELI[id].n, d: magDesc(id), q };
}
