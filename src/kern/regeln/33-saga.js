/* Autobattler · Sagen: Ereignisketten über mehrere Feldzüge (Florens, 11.12., 17:43: „ereignisse, die längere
   geschichten erzählen. Über mehrere runs hinweg“). Doc: claude/hauptstory.md
   Eine Sage ist eine Folge von Kapiteln (Ereigniskarten in EVT). Wo sie steht und was das Heer darin entschieden hat,
   merkt sich das Spiel im Browser (localStorage SAGAQ.key, wie das Vermächtnis) – auch über das Ende eines Feldzugs
   hinaus. Nur Einzelspiel, ohne Tutorial. Ohne dauerhaften Speicher (Testlauf, Prüfstand) ruhen die Sagen, außer ein
   Test setzt SAGAQ.mem = {}.

   Ablauf:
   - Zu Beginn einer Runde (ab SAGAQ.ab, frühestens SAGAQ.gap Runden nach dem letzten Sagen-Kapitel) prüft das Spiel,
     ob ein Kapitel fällig ist. Wenn ja, kommt es sicher – an Stelle der gewöhnlichen Ziehung (evRound umhüllt; eine
     fällige Folge, ein Kapitel der großen Geschichte oder das Vermächtnis gehen vor, das Kapitel wartet dann).
   - Ein „Abschnitt“ ist, was in einem Feldzug erzählt wird: er beginnt mit einem Kapitel mit neu: 1 (Vorgabe für das
     erste Kapitel) und läuft bis vor das nächste solche Kapitel. Je Feldzug höchstens ein Abschnitt jeder Sage.
     Nebenketten: jedes Kapitel neu: 1 → ein Kapitel je Feldzug. Hauptstory: ein Akt je Feldzug.
   - Endet ein Feldzug mitten im Abschnitt, beginnt der nächste Feldzug diesen Abschnitt von vorn (M.vers zählt mit) –
     außer die Sage hat verpasst(seg): dann geht die Geschichte ohne das Heer weiter (die Funktion entscheidet den
     Abschnitt, ruft sagaWeiter und gibt den Text fürs Sagenbuch zurück).
   - Entscheidungsschlacht: sagaFinale(k, sieg, niederlage) im go() eines Kapitels – der Ausgang der Schlacht dieser
     Runde ruft eine der beiden Funktionen auf (sie geben einen Text zurück und rufen selbst sagaWeiter/sagaEnde).

   Neue Sage = Eintrag in SAGA:
     n      Name                 ok?()   darf beginnen (z. B. erst nach einer anderen Sage: sagaZu('x'))
     haupt? 1 = Hauptstory (geht vor)       verpasst?(seg)   siehe oben        fin?(st) → { sieg, niederlage } nach dem Laden
     kap    [{ id: Karte in EVT, neu?: 1 Abschnitt beginnt, ab?: frühestens in Runde, need?: () → bool }]
   Kapitel-Karte: sagaKarte({ n, t, o }) – kommt nie über die gewöhnliche Ziehung. In go(): sagaWeiter(k[, Sprung]),
   sagaEnde(k, Text), sagaF(k, Merker[, Wert]) setzen/lesen, sagaLog(k, Text) fürs Sagenbuch. */

const SAGAQ = { key: 'kampagne.saga', on: 1, ab: 2, gap: 2, mem: null, n: 0 };
const SAGA = {};
/* ── Speicher ── */
const sagaStore = {
    load() {
      if (SAGAQ.mem) return SAGAQ.mem;
      try {
        return typeof localStorage === 'undefined' ? null : JSON.parse(localStorage.getItem(SAGAQ.key) || '{}') || {};
      } catch (e) {
        return {};
      }
    },
    save(D) {
      if (SAGAQ.mem) return void (SAGAQ.mem = D);
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(SAGAQ.key, JSON.stringify(D));
      } catch (e) {
        /* privates Fenster o. Ä.: die Sage vergisst */
      }
    }
  },
  sagaDauer = () => !!SAGAQ.mem || typeof localStorage !== 'undefined',
  sagaOn = () => !!(SAGAQ.on && sagaDauer() && S && !S.mp && S.fac && !(typeof TUT !== 'undefined' && TUT.on));
/* Zustand einer Sage: { st: Kapitel, seg: Beginn des Abschnitts, f: Merker, ende, vers: Versuche des Abschnitts,
   log: [{ t, z: Feldzug }] }; D.z zählt die Feldzüge mit Sagen */
const sagaAlle = () => sagaStore.load() || {},
  sagaM = k => {
    const D = sagaAlle();
    return (D.s && D.s[k]) || { st: 0, seg: 0, f: {}, vers: 0, log: [] };
  },
  sagaPut = (k, M) => {
    const D = sagaAlle();
    (D.s = D.s || {})[k] = M;
    sagaStore.save(D);
    return M;
  },
  sagaMod = (k, fn) => {
    const M = sagaM(k);
    fn(M);
    return sagaPut(k, M);
  },
  sagaZu = k => !!sagaM(k).ende,
  sagaF = (k, f, v) => (v === undefined ? sagaM(k).f[f] : (sagaMod(k, M => (M.f[f] = v)), v)),
  sagaLog = (k, t) => (sagaMod(k, M => (M.log = [...(M.log || []), { t: String(t).replace(/<[^>]+>/g, ''), z: sagaAlle().z || 0 }].slice(-24))), t),
  /* weiter zum nächsten (oder zum Kapitel mit Index zu) */
  sagaWeiter = (k, zu) =>
    sagaMod(k, M => {
      M.st = zu == null ? M.st + 1 : zu;
      if (M.st >= SAGA[k].kap.length) M.ende = 1;
    }),
  sagaEnde = (k, t) => {
    sagaMod(k, M => (M.ende = 1));
    if (t) {
      sagaLog(k, t);
      if (typeof chronAdd === 'function') chronAdd('evt', `${SAGA[k].n}: ${t}`);
    }
  },
  /* Gesinnung (33-gesinnung.js) mit der Sage als Grund */
  sagaG = (k, a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, SAGA[k].n) : ''),
  sagaKap = k => SAGA[k].kap[sagaM(k).st],
  /* Kapitel i beginnt einen Abschnitt? (das erste immer) */
  sagaNeu = (k, i) => i === 0 || !!SAGA[k].kap[i].neu,
  /* zu welcher Sage gehört die Karte id? → [k, i] */
  sagaVon = id => {
    for (const k in SAGA) {
      const i = SAGA[k].kap.findIndex(c => c.id === id);
      if (i >= 0) return [k, i];
    }
    return null;
  };
/* Kapitel-Karte: nie über die gewöhnliche Ziehung */
const sagaKarte = K => Object.assign({ when: 'any', need: () => false }, K);

/* ── fälliges Kapitel ── */
/* S.sagaL: in diesem Feldzug gezeigte Abschnitte { k: Index, mit dem der Abschnitt begann }, S.sagaR: Runde des letzten Kapitels */
function sagaFaellig() {
  if (!sagaOn() || S.round < SAGAQ.ab) return null;
  sagaAufraeumen();
  const L = S.sagaL || {},
    K = Object.keys(SAGA).sort((a, b) => (SAGA[b].haupt || 0) - (SAGA[a].haupt || 0));
  for (const k of K) {
    const G = SAGA[k],
      M = sagaM(k);
    if (M.ende || !G.kap[M.st]) continue;
    /* Abstand zum letzten Sagen-Kapitel: je Sage einstellbar (G.gap), sonst SAGAQ.gap */
    if (S.round - (S.sagaR || -9) < (G.gap || SAGAQ.gap)) continue;
    if (M.st === 0 && G.ok && !G.ok()) continue;
    const C = G.kap[M.st],
      neu = sagaNeu(k, M.st);
    /* neuer Abschnitt nur, wenn diese Sage in diesem Feldzug noch keinen hatte; Fortsetzung nur im laufenden */
    if (neu ? k in L : !(k in L)) continue;
    if (C.ab && S.round < C.ab) continue;
    try {
      if (C.need && !C.need()) continue;
    } catch (e) {
      continue;
    }
    return { k, i: M.st, C };
  }
  return null;
}
function sagaRunde() {
  if (S.evt) return false;
  const F = sagaFaellig();
  if (!F) return false;
  const G = SAGA[F.k],
    T = EVT[F.C.id];
  if (!T) return false;
  const E = { id: F.C.id, why: `${G.haupt ? 'Hauptstory' : 'Sage'} · ${G.n}${sagaM(F.k).vers > 1 && sagaNeu(F.k, F.i) ? ` · Versuch ${sagaM(F.k).vers}` : ''}` };
  if (T.prep) T.prep(E, evCtx());
  S.evt = E;
  return true;
}
/* vor der gewöhnlichen Ziehung (die würfelt sonst zuerst und hat dann vielleicht schon Werte vorbereitet) */
{
  evRound = huelle('evRound', evRound, function (weiter) {
    if (S && !S.mp && S.fac && S.round >= 2 && !S.evt && sagaRunde()) return;
    return weiter.apply(this, arguments);
  });
}
/* Wahl in einem Kapitel: Abschnitt dieses Feldzugs merken */
hookOn('evtPick', P => {
  const v = P && sagaVon(P.id);
  if (!v || !S) return;
  const [k, i] = v;
  S.sagaR = S.round;
  S.sagaL = S.sagaL || {};
  if (!(k in S.sagaL)) {
    S.sagaL[k] = i;
    sagaMod(k, M => {
      M.seg = i;
      M.vers = (M.vers || 0) + 1;
    });
  }
});
/* neuer Feldzug: eigene Kennung (S.sagaId, wird mit dem Spielstand gespeichert). newRun läuft auch beim Laden der
   Seite vor dem Wiederherstellen eines Spielstands – darum wird hier nichts an den Sagen geändert. */
hookOn('newRun', () => {
  S.sagaL = {};
  S.sagaR = -9;
  S.sagaFin = null;
  /* ohne Math.random: der Zufall der Schlachten bleibt unberührt (Prüfstand) */
  S.sagaId = `${Date.now().toString(36)}-${++SAGAQ.n}`;
});
/* erstes Sagen-Kapitel eines Feldzugs: was ein früherer Feldzug offen ließ, abschließen. Ein angefangener Abschnitt
   beginnt von vorn – oder geht ohne das Heer weiter (verpasst). */
function sagaAufraeumen() {
  const D = sagaAlle();
  if (!S.sagaId || D.lid === S.sagaId) return;
  D.lid = S.sagaId;
  D.z = (D.z || 0) + 1;
  const offen = [];
  for (const k in D.s || {}) {
    const M = D.s[k];
    if (SAGA[k] && !M.ende && M.st !== M.seg && !sagaNeu(k, M.st)) {
      if (SAGA[k].verpasst) offen.push(k);
      else M.st = M.seg;
    }
  }
  sagaStore.save(D);
  offen.forEach(k => {
    const t = SAGA[k].verpasst(sagaM(k).seg);
    if (t) sagaLog(k, t);
  });
}
/* erledigter Abschnitt: der nächste Versuch zählt neu */
const sagaAbschnittFertig = k => sagaMod(k, M => (M.vers = 0));

/* ── Entscheidungsschlacht ── */
const sagaFinale = (k, sieg, niederlage) => {
  S.sagaFin = { k, r: S.round };
  SAGAFN[k] = { sieg, niederlage };
};
/* die Funktionen leben nur bis zur Schlacht (ein gespeicherter Spielstand verliert sie: dann gilt SAGA[k].fin) */
const SAGAFN = {};
hookOn('battle', r => {
  const F = S && S.sagaFin;
  if (!F || !r || F.r !== S.round || !SAGA[F.k]) return;
  S.sagaFin = null;
  const win = r.out === 'win',
    fn = SAGAFN[F.k] || (SAGA[F.k].fin && SAGA[F.k].fin(sagaM(F.k).st)) || {};
  delete SAGAFN[F.k];
  const f = win ? fn.sieg : fn.niederlage,
    t = f ? f() : '';
  if (win) sagaAbschnittFertig(F.k);
  if (t) {
    sagaLog(F.k, t);
    if (typeof chronAdd === 'function') chronAdd('evt', `${SAGA[F.k].n}: ${t}`);
    S.msg = `${S.msg || ''} <b>${SAGA[F.k].n}:</b> ${t}`;
  }
});

/* ── Schlachtfelder passend zur Geschichte (Florens, 11.12., 21:29: „Die Auswahl der Schlachtfelder muss zur Geschichte
   passen.“) ── Eine Sage kann je Kapitel einen Ort nennen: SAGA[k].ort(i) → { bio: [Landschaften], ziel: M => bool, n }.
   Steht das Kapitel i in der nächsten Schlacht an (Abschnitt läuft oder beginnt jetzt), kommen alle Felder der
   Kartenwahl aus diesen Landschaften (die Geschichte darf weiter springen als die Nachbarschaft), und vor einer
   Entscheidung ist das erste Feld der Ort selbst (eigener Schauplatz schau, sonst ziel), mit Schild. Nur die Hauptstory lenkt die Kartenwahl. */
function sagaOrt(r) {
  if (!sagaOn()) return null;
  const k = Object.keys(SAGA).find(x => SAGA[x].haupt && SAGA[x].ort && !sagaZu(x));
  if (!k) return null;
  const G = SAGA[k],
    M = sagaM(k),
    C = G.kap[M.st],
    L = S.sagaL || {};
  if (!C) return null;
  const neu = sagaNeu(k, M.st);
  if (neu ? k in L || r < (C.ab || 0) : !(k in L)) return null;
  return G.ort(M.st) || null;
}
const SAGAORT = { pool: (r, nb) => MAPS.map((_, i) => i).filter(i => !MAPS[i].site && !!MAPS[i].big === lateBattle(r, nb)) };
{
  mapRoute = huelle('mapRoute', mapRoute, function (weiter, cur, r, nb) {
    let out = weiter(cur, r, nb);
    if (S.sagaZiel) S.sagaZiel = null;
    const O = sagaOrt(r);
    if (!O) return out;
    const bioIn = i => !O.bio || O.bio.includes(bioOf(i)),
      shuf = L => L.sort(() => Math.random() - 0.5),
      /* erst die richtige Größe, sonst jede */
      such = f => {
        const a = shuf(SAGAORT.pool(r, nb).filter(i => i !== cur && f(i)));
        return a.length ? a : shuf(MAPS.map((_, i) => i).filter(i => !MAPS[i].site && i !== cur && f(i)));
      },
      L = such(bioIn);
    const neu = [];
    for (const i of out) {
      const j = bioIn(i) && !neu.includes(i) ? i : L.find(x => !neu.includes(x) && !out.includes(x));
      neu.push(j ?? i);
    }
    out = neu;
    /* eigener Schauplatz der Geschichte (regSchauplatz) in passender Größe, sonst eine gewöhnliche Karte nach ziel */
    const sp = O.schau && typeof schauIndex === 'function' ? schauIndex(O.schau, lateBattle(r, nb)) : -1;
    if (sp >= 0 || O.ziel) {
      const z = sp >= 0 ? sp : out.find(i => O.ziel(MAPS[i])) ?? such(i => bioIn(i) && O.ziel(MAPS[i]))[0] ?? such(i => O.ziel(MAPS[i]))[0];
      if (z !== undefined) {
        const n = out.length;
        out = [z, ...out.filter(i => i !== z)].slice(0, n);
        S.sagaZiel = { i: z, n: O.n || '' };
      }
    }
    return out;
  });
}
ROUTETAGS.push(i => (S && S.sagaZiel && S.sagaZiel.i === i ? `<span class="hspec">★ <b>Hauptstory:</b> ${S.sagaZiel.n}</span>` : ''));

/* ── Sagenbuch (Regeln und Ende des Feldzugs) ── */
function sagaBuchHTML() {
  const K = Object.keys(SAGA).filter(k => sagaM(k).st > 0 || sagaM(k).ende || (sagaM(k).log || []).length);
  if (!K.length) return '';
  return `<div class="sagabuch">${K.map(k => {
    const M = sagaM(k),
      G = SAGA[k],
      stand = M.ende ? 'abgeschlossen' : `Kapitel ${Math.min(M.st + 1, G.kap.length)} von ${G.kap.length}`;
    return `<p><b>${G.haupt ? '★ ' : ''}${G.n}</b> <small>(${stand})</small>${(M.log || []).length ? `<br><small>${M.log.map(l => l.t).join(' ')}</small>` : ''}</p>`;
  }).join('')}</div>`;
}
/* alle Sagen vergessen (Spieloptionen) */
const sagaVergessen = () => sagaStore.save({ z: sagaAlle().z || 0 });
if (typeof regAct === 'function') regAct({ sagaReset: () => sagaVergessen() });
REAKX.push(
  () =>
    `<b>Sagen:</b> Manche Geschichten reichen über einen Feldzug hinaus. Jeder Feldzug erzählt höchstens einen Abschnitt jeder Sage; was dein Heer darin entscheidet, merkt sich das Spiel (in diesem Browser) und greift es im nächsten Feldzug wieder auf. Endet ein Feldzug mitten in einem Abschnitt, beginnt der nächste ihn von vorn. Es gibt ${Object.keys(SAGA).length} Sagen${Object.keys(SAGA).some(k => SAGA[k].haupt) ? ', eine davon ist die Hauptstory. Ihre Entscheidungsschlachten haben eigene Schlachtfelder, die nur dort vorkommen, und in der Kartenwahl steht dann ein ★' : ''}.${sagaBuchHTML() ? `<br><b>Sagenbuch:</b>${sagaBuchHTML()}<button class="btn" data-a="sagaReset">Alle Sagen vergessen und neu beginnen</button>` : ''}`
);
