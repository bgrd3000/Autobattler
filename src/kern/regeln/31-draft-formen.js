/* Autobattler · Test „Draft-Form“ (Florens, 11.12., Karte im Hauptthread): zwei andere Arten zu draften, nur im
   Einzelspiel. Doc: claude/draft-formen.md. Schalter in den Spieloptionen (42-draft-formen.js) oder ?draft=roch /
   ?draft=pile / ?draft=0 in der Adresse; gemerkt in localStorage (DRF.mem).
   · Rochester ('roch'): ein offenes Pack liegt für alle sichtbar in der Mitte. Alle Heere wählen reihum, wer es
     geöffnet hat zuerst; nach der Runde dreht die Richtung (Schlange: 0 1 2 3 4 4 3 2 1 0). Jedes Pack hat
     DRF.roch.je Steine je Heer, es gibt DRF.roch.packs Packs – zusammen so viele Picks wie im normalen Draft.
   · Stapel ('pile', Winston-Art): DRF.pile.n Stapel liegen offen aus, dahinter ein verdeckter Vorrat. Wer dran ist,
     nimmt einen ganzen Stapel; jeder Stapel davor, den er liegen lässt, wächst um einen Stein aus dem Vorrat. Lässt er
     alle liegen, wachsen alle, und er zieht einen verdeckten Stein. Der genommene Stapel beginnt neu mit einem Stein.
     Der Vorrat hat so viele Steine wie alle Packs eines normalen Drafts; der Draft endet, wenn Vorrat und Stapel leer sind.
   Die Form gilt für einen ganzen Draft (S.dr.f, beim Öffnen gesetzt). Ist der Schalter aus, läuft alles wie vorher
   (die Hüllen reichen nur durch, kein zusätzlicher Zufall). */
const DRF = {
  art: '',
  arten: ['', 'roch', 'pile'],
  mem: 'kampagne.draftform',
  roch: { packs: DRS, je: 2 },
  /* KI im Stapel-Draft: nimmt einen Stapel, wenn er mindestens ki × so viel wert ist wie ein durchschnittlicher Stein
     der ausliegenden Stapel; ist der Vorrat leer, nimmt sie den besten */
  pile: { n: 3, ki: 1.8 }
};
/* aktive Form für einen neuen Draft: nur im Einzelspiel */
const drfArt = () => (TESTORT && typeof S !== 'undefined' && S && !S.mp && DRF.arten.includes(DRF.art) ? DRF.art : ''),
  drfAn = () => !!(typeof S !== 'undefined' && S && S.dr && S.dr.f);
function drfSet(a, merken = true) {
  DRF.art = DRF.arten.includes(a) ? a : '';
  if (merken)
    try {
      localStorage.setItem(DRF.mem, DRF.art);
    } catch (e) {
      /* privater Modus */
    }
}
/* beim Laden: Adresse vor gemerktem Wert */
(function drfLaden() {
  try {
    const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('draft') : null;
    if (q != null) drfSet(q === '0' ? '' : q);
    else DRF.art = DRF.arten.includes(localStorage.getItem(DRF.mem)) ? localStorage.getItem(DRF.mem) : '';
  } catch (e) {
    DRF.art = '';
  }
})();

/* ── gemeinsam ── */
/* Platz s nimmt einen Stein: 0 = du (take), sonst das KI-Heer */
function drfNimm(s, it) {
  if (s) aiTake(S.ai[s - 1], it);
  else take(it);
}
/* Tischprotokoll: wer hat was genommen (sichtbar für alle) */
const drfLog = (s, L, wie) => {
  S.dr.log.push({ s, it: L.slice(), wie: wie || '' });
  if (S.dr.log.length > 40) S.dr.log.shift();
};
function drfEnde() {
  S.picks = 0;
  S.booster = [];
  return draftDone();
}

/* ── Rochester ── */
/* Reihenfolge eines Packs: vom Öffner an einmal herum, dann zurück */
const rochOrd = o => {
  const n = SEATS(),
    hin = Array.from({ length: n }, (_, i) => (o + i) % n),
    L = [];
  for (let r = 0; r < DRF.roch.je; r++) L.push(...(r % 2 ? hin.slice().reverse() : hin));
  return L;
};
function rochOeffnen() {
  const n = SEATS(),
    o = S.dr.p % n,
    /* zwei Packs halber Größe statt einem großen: im großen wiederholt sich keine Sorte, dafür gibt es nicht genug */
    P = [];
  for (let r = 0; r < DRF.roch.je; r++) P.push(...mkPack(n));
  S.dr.packs = [Object.assign(P, { o })];
  S.dr.ord = rochOrd(o);
  S.dr.pk = 0;
  S.booster = S.dr.packs[0];
  S.dr.vor = null;
}
/* KI-Heere wählen, bis du dran bist; leeres Pack → nächstes; nach dem letzten Pack Ende */
function rochWeiter() {
  for (let g = 0; g < 400; g++) {
    const P = S.dr.packs[0];
    if (!P.length || S.dr.pk >= S.dr.ord.length) {
      S.dr.p++;
      if (S.dr.p >= DRF.roch.packs) return drfEnde();
      rochOeffnen();
      continue;
    }
    const s = S.dr.ord[S.dr.pk];
    if (!s) {
      S.booster = P;
      S.dr.vor = P.slice();
      return;
    }
    const n0 = S.ai[s - 1].rp.length;
    aiPick(S.ai[s - 1], P);
    drfLog(s, S.ai[s - 1].rp.slice(n0));
    S.dr.pk++;
  }
}
function rochStart() {
  S.dr = { f: 'roch', p: 0, pk: 0, packs: [], ord: [], log: [] };
  rochOeffnen();
  /* vor der Volkswahl (Runde 1) haben die KI-Heere noch kein Volk – sie wählen erst nach setFac */
  if (S.fac) rochWeiter();
}
/* dein Pick ist gemacht (pickB oder Tausch mit dem Lager): ins Protokoll, dann die anderen */
function rochNach() {
  S.picks = Math.max(0, S.picks - 1);
  const P = S.dr.packs[0],
    /* Vergleich über den Inhalt: nach dem Laden eines Spielstands sind es neue Objekte */
    rest = P.map(x => JSON.stringify(x)),
    weg = (S.dr.vor || []).filter(x => {
      const j = rest.indexOf(JSON.stringify(x));
      if (j < 0) return true;
      rest.splice(j, 1);
      return false;
    });
  drfLog(0, weg);
  S.dr.pk++;
  rochWeiter();
}

/* ── Stapel (Winston) ── */
const pileZiehe = () => S.dr.deck.pop();
function pileStart() {
  const D = [];
  /* gleich viele Steine wie ein normaler Draft: SEATS × DRP Packs zu DRS */
  for (let i = 0; i < SEATS() * DRP; i++) D.push(...mkPack(DRS));
  S.dr = { f: 'pile', p: 0, pk: 0, packs: [], deck: D, st: [], zug: 0, log: [], n: {} };
  for (let i = 0; i < DRF.pile.n; i++) S.dr.st.push(D.length ? [pileZiehe()] : []);
  S.booster = [];
  /* solange der Draft läuft, zählt S.picks als „noch offen“ (Knöpfe, Schritte, Rest automatisch) */
  S.picks = 1;
  if (S.fac) pileWeiter();
}
const pileLeer = () => !S.dr.deck.length && S.dr.st.every(x => !x.length);
/* Platz s nimmt Stapel i (die Stapel davor wachsen) oder, mit i = -1, lässt alle liegen und zieht verdeckt */
function pileZug(s, i) {
  const ST = S.dr.st,
    bis = i < 0 ? ST.length : i;
  for (let j = 0; j < bis; j++) if (S.dr.deck.length) ST[j].push(pileZiehe());
  let L;
  if (i < 0) L = S.dr.deck.length ? [pileZiehe()] : [];
  else {
    L = ST[i];
    ST[i] = S.dr.deck.length ? [pileZiehe()] : [];
  }
  L.forEach(it => drfNimm(s, it));
  S.dr.n[s] = (S.dr.n[s] || 0) + L.length;
  drfLog(s, L, i < 0 ? 'blind' : 'st' + (i + 1));
  S.dr.pk++;
}
/* Wahl eines Heeres (KI oder „Rest automatisch“): Stapel der Reihe nach ansehen, den ersten nehmen, der genug wert ist */
function pileWahl(wert) {
  const ST = S.dr.st,
    alle = ST.flat(),
    m = alle.length ? alle.reduce((a, it) => a + Math.max(0, wert(it)), 0) / alle.length : 0,
    v = ST.map(x => x.reduce((a, it) => a + Math.max(0, wert(it)), 0));
  if (!S.dr.deck.length) {
    /* Vorrat leer: liegen lassen bringt nichts mehr – den besten Stapel */
    let bi = -1;
    v.forEach((x, i) => ST[i].length && (bi < 0 || x > v[bi]) && (bi = i));
    return bi;
  }
  for (let i = 0; i < ST.length; i++) if (ST[i].length && v[i] >= DRF.pile.ki * m) return i;
  return -1;
}
/* KI-Heere ziehen, bis du dran bist oder alles leer ist */
function pileWeiter() {
  const n = SEATS();
  for (let g = 0; g < 2000; g++) {
    if (pileLeer()) return drfEnde();
    if (!S.dr.zug) return;
    const ai = S.ai[S.dr.zug - 1];
    pileZug(S.dr.zug, pileWahl(it => aiScore(ai, it)));
    S.dr.zug = (S.dr.zug + 1) % n;
  }
}
/* dein Zug: Stapel i nehmen (i = -1: alle liegen lassen, verdeckt ziehen) */
function pileNimm(i) {
  if (!S.dr || S.dr.f !== 'pile' || S.dr.zug || S.phase !== 'build' || S.picks <= 0) return;
  if (i >= 0 && !(S.dr.st[i] && S.dr.st[i].length)) return;
  if (i < 0 && !S.dr.deck.length) return;
  const L = i < 0 ? [] : S.dr.st[i].slice();
  S.pend = -1;
  pileZug(0, i);
  const neu = i < 0 ? S.dr.log[S.dr.log.length - 1].it : L;
  S.msg = neu.length
    ? `Genommen: ${neu.map(itName).join(', ')}${i < 0 ? ' (verdeckt gezogen)' : ''}.`
    : 'Nichts mehr im Vorrat.';
  S.dr.zug = 1 % SEATS();
  pileWeiter();
}
/* „Rest automatisch“ für dich: wie die KI, mit deinem Wert der Steine */
function pileAuto() {
  for (let g = 0; g < 500 && drfAn() && S.dr.f === 'pile' && S.picks > 0; g++) {
    const need = cap() - (bench().length + onboard().length + S.stash.filter(x => x.type === 'st').length / 2) > 0;
    pileNimm(pileWahl(it => itemVal(it, S.col, S.stash, S.fac) + (need ? (it.type === 'st' ? 1.5 : -1) : 0)));
  }
}

/* ── Hüllen: ohne Form (S.dr.f leer) reichen sie nur durch ── */
openPacks = huelle('openPacks', openPacks, function (weiter, ...a) {
  /* Runden ohne Draft öffnen auch (S.picks = 0) – dort bleibt alles beim Alten */
  const f = S.picks > 0 ? drfArt() : '';
  if (f === 'roch') return rochStart();
  if (f === 'pile') return pileStart();
  if (S.dr) delete S.dr.f;
  return weiter(...a);
});
advance = huelle('advance', advance, function (weiter, ...a) {
  if (drfAn() && S.dr.f === 'roch') return rochNach();
  if (drfAn() && S.dr.f === 'pile') return;
  return weiter(...a);
});
autoDraft = huelle('autoDraft', autoDraft, function (weiter, ...a) {
  if (drfAn() && S.dr.f === 'pile') return pileAuto();
  return weiter(...a);
});
