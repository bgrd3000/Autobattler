/* Autobattler · Ruf bei den Völkern (Florens, 3.12., 05:08 – Vorschlag 5 der zweiten Runde). Doc: claude/reaktionen-2.md
   Jedes Volk merkt sich, wie du seine Heere behandelst (S.vr[Volk], VRQ.min … VRQ.max):
   - Jeder Sieg über ein Heer dieses Volks: −1, vernichtend (kein Regiment überlebt): −2.
   - Nach einem Sieg bitten manchmal die Besiegten um freien Abzug (Karte „Die Besiegten“): ziehen lassen +2,
     entwaffnen ±0 (Beute), niedermachen −2.
   - Stufen (VRL): Blutfeind (≤ VRQ.feind) – seine Heere kämpfen gegen dich mit +1 Angriff, +1 Mut (Todfeind ≤ VRQ.tod:
     dazu +10 % LP). Freundlich (≥ VRQ.freund) – seine Heere zögern (−1 Mut), und Gesandte bieten Söldner oder Gaben an
     (Karte „Gesandte der …“). Verbündet (≥ VRQ.bund, über die Gesandten): Zu Beginn jeder Runde schickt das Volk ein
     Hilfsregiment für eine Schlacht. Fällt der Ruf unter VRQ.freund, endet das Bündnis.
   - Der feindliche General spricht davon (ECHO), Stufenwechsel stehen in der Rundenmeldung und in der Chronik. */

const VRQ = { min: -6, max: 6, win: -1, crush: -2, feind: -3, tod: -5, freund: 3, bund: 5 };
const VRL = {
  '-2': { n: 'Todfeind', d: 'seine Heere: +1 Angriff, +1 Mut, +10 % LP gegen dich' },
  '-1': { n: 'Blutfeind', d: 'seine Heere: +1 Angriff, +1 Mut gegen dich' },
  0: { n: 'Gleichgültig', d: '' },
  1: { n: 'Freundlich', d: 'seine Heere zögern (−1 Mut); Gesandte kommen' },
  2: { n: 'Verbündet', d: 'jede Runde ein Hilfsregiment; seine Heere zögern' }
};
const vrV = f => ((S && S.vr) || {})[f] || 0,
  vrLv = f => {
    const v = vrV(f);
    if (S && S.vrBund === f) return 2;
    return v <= VRQ.tod ? -2 : v <= VRQ.feind ? -1 : v >= VRQ.freund ? 1 : 0;
  },
  vrFN = f => (FAC[f] ? FAC[f].n : f),
  /* Ruf bei Volk f ändern; schreibt ins Protokoll der Ereignis-Wahl und merkt Stufenwechsel */
  vrAdd = (f, d, why) => {
    if (!S || mpOff('vruf') || !f || !d || f === S.fac) return '';
    const L0 = vrLv(f),
      v = Math.max(VRQ.min, Math.min(VRQ.max, vrV(f) + d));
    (S.vr = S.vr || {})[f] = v;
    if (S.vrBund === f && v < VRQ.freund) {
      S.vrBund = '';
      S.vrMsg = `${S.vrMsg || ''} <b>Das Bündnis ${prVolk('mit', f)} ist zerbrochen.</b>`;
      if (typeof chronAdd === 'function') chronAdd('volk', `Das Bündnis ${prVolk('mit', f)} zerbrach.`);
    }
    const L = vrLv(f),
      t = `${vrFN(f)}: Ruf ${d > 0 ? '+' : ''}${d}${why ? ` (${why})` : ''} → <b>${VRL[L].n}</b>`;
    ewLog('volk', t);
    if (L !== L0 && L) {
      S.vrMsg = `${S.vrMsg || ''} Ruf ${prVolk('bei', f)}: <b>${VRL[L].n}</b> – ${VRL[L].d}.`;
      if (typeof chronAdd === 'function') chronAdd('volk', `${vrFN(f)}: ${VRL[L].n}.`);
    }
    return t;
  };
EWK.volk = 'Ruf bei den Völkern';

/* nach der Schlacht: Sieg kostet Ruf beim Volk des Gegners */
hookOn('battle', r => {
  if (!S || mpOff('vruf') || !S.fac || !r || !S.opp || !S.opp.fac || S.vrR === S.round) return;
  S.vrR = S.round;
  if (r.out !== 'win') return;
  const foe = (r.rep || []).filter(o => o.side === 1 && !o.sg),
    crush = foe.length && foe.every(o => !o.alive);
  vrAdd(S.opp.fac, crush ? VRQ.crush : VRQ.win, crush ? 'niemand verschont' : 'Niederlage');
  S.vrLastFac = S.opp.fac;
  S.vrCrush = !!crush;
});
/* Runde: Meldungen, Hilfsregiment des Verbündeten */
hookOn('round', () => {
  if (!S || mpOff('vruf') || !S.fac) return;
  const t = [S.vrMsg || ''];
  S.vrMsg = '';
  if (S.vrBund && S.round > 1) {
    const u = evBasic(S.vrBund);
    if (u && typeof EW !== 'undefined') {
      EW.merc.go(u);
      t.push(`Eure Verbündeten (${vrFN(S.vrBund)}) schicken ${evTN(u)} für die nächste Schlacht (Reserve – aufstellen!).`);
    }
  }
  if (S.opp && S.opp.fac && vrLv(S.opp.fac) && S.opp.fac !== S.vrBund) t.push(`Das nächste Heer (${vrFN(S.opp.fac)}) sieht in euch: <b>${VRL[vrLv(S.opp.fac)].n}</b>.`);
  const m = t.filter(x => x && x.trim()).join(' ');
  if (m) {
    S.msg0 = (S.msg0 || '') + ' ' + m;
    S.msg = (S.msg || '') + ' ' + m;
  }
});
hookOn('newRun', () => {
  S.vr = {};
  S.vrBund = '';
  S.vrMsg = '';
  S.vrLastFac = '';
  S.vrCrush = false;
});
/* in der Schlacht: Rache der Blutfeinde, Zögern der Freunde */
EVB.push((u, b, side) => {
  if (side !== 1 || !S || S.mp || !S.opp || !S.opp.fac) return;
  if (!(S.opp.units || []).includes(u) && !(S.opp.army || []).includes(u)) return;
  const L = vrLv(S.opp.fac);
  if (L < 0) evBuf(b, { atk: 1, ld: 1, hpP: L <= -2 ? 10 : 0 });
  if (L > 0) evBuf(b, { ld: -1 });
});
/* der General spricht davon */
if (typeof ECHO !== 'undefined')
  ECHO.push(ai => {
    const L = vrLv(ai.fac);
    if (L <= -2) return 'Jedes Lagerfeuer meines Volkes erzählt, was ihr uns angetan habt. Heute zahlt ihr.';
    if (L === -1) return 'Mein Volk vergisst seine Toten nicht. Ich bin gekommen, um sie zu rächen.';
    if (L >= 1) return 'Mein Volk spricht gut von euch. Ich nicht.';
    return '';
  });
/* Karten */
Object.assign(EVT, {
  vrBesiegt: {
    n: 'Die Besiegten',
    when: 'win',
    w: 3,
    /* nur wenn jemand überlebt hat */
    ok: () => !!(S.vrLastFac && FAC[S.vrLastFac] && S.vrLastFac !== S.fac && !S.vrCrush),
    prep: E => (E.f = S.vrLastFac),
    why: () => `Sieg ${prVolk('über', S.vrLastFac, 'a')}`,
    t: E => `Die Überlebenden des geschlagenen Heeres (${vrFN(E.f)}) werfen die Waffen fort und bitten um freien Abzug.`,
    o: [
      { n: 'Ziehen lassen', d: E => `${vrFN(E.f)}: Ruf +2. Ruf deines Heeres +1.`, go: E => (vrAdd(E.f, 2, 'Gnade'), typeof rufAdd === 'function' && rufAdd(1, 'Gnade'), 'Sie ziehen ab. Man wird es zu Hause erzählen.') },
      { n: 'Entwaffnen', d: () => '2 Rohstoffe aus ihren Waffen.', go: () => `Ihr schmelzt ihre Waffen ein: ${evGain(2)}.` },
      { n: 'Niedermachen', d: E => `${vrFN(E.f)}: Ruf −2. Ruf deines Heeres −1. Der nächste Gegner hört davon: ${ewD.big(evFoe(), 'ld', -1, 'alle seine Regimenter')}.`, go: E => (vrAdd(E.f, -2, 'Gemetzel'), typeof rufAdd === 'function' && rufAdd(-1, 'Gemetzel'), evFoe().length && ew.big(evFoe(), 'ld', -1), 'Niemand kehrt heim.') }
    ]
  },
  vrGesandt: {
    n: 'Gesandte',
    when: 'any',
    w: 6,
    need: () => FK.some(f => f !== S.fac && vrV(f) >= VRQ.freund && S.vrBund !== f),
    prep: E => {
      const L = FK.filter(f => f !== S.fac && vrV(f) >= VRQ.freund && S.vrBund !== f);
      /* ohne freundliches Volk (nur in Tests, need verhindert das sonst): irgendein fremdes */
      E.f = L.length ? L[rnd(L.length)] : FK.find(f => f !== S.fac);
      /* why läuft in evDraw vor prep: hier setzen */
      E.why = `${vrFN(E.f)}: ${VRL[vrLv(E.f)].n}`;
    },
    t: E => `Gesandte (${vrFN(E.f)}) erscheinen im Lager. Man habe gehört, ihr wüsstet Gnade zu üben.`,
    o: [
      { n: 'Söldner annehmen', d: E => ewD.merc(evBasic(E.f)), ok: E => !!evBasic(E.f), go: E => (ew.merc(evBasic(E.f)), 'Sie marschieren eine Schlacht mit euch.') },
      { n: 'Gaben annehmen', d: () => '3 Rohstoffe.', go: () => `Die Gesandten lassen da: ${evGain(3)}.` },
      {
        n: 'Ein Bündnis schließen',
        d: E => `Nur bei Ruf +${VRQ.bund} (jetzt ${vrV(E.f) > 0 ? '+' : ''}${vrV(E.f)}). Jede Runde schicken sie ein Regiment für eine Schlacht; ihre Heere zögern weiter. Ein Bündnis besteht nur mit einem Volk.`,
        ok: E => vrV(E.f) >= VRQ.bund,
        go: E => {
          S.vrBund = E.f;
          ewLog('volk', `Bündnis ${prVolk('mit', E.f)}: jede Runde ein Hilfsregiment`);
          if (typeof chronAdd === 'function') chronAdd('volk', `Das Heer schloss ein Bündnis ${prVolk('mit', E.f)}.`);
          return 'Ihr tauscht Banner. Das Bündnis steht.';
        }
      }
    ]
  }
});
REAKX.push(
  () =>
    `<b>Ruf bei den Völkern:</b> Jedes Volk merkt sich, wie du seine Heere behandelst. Siege kosten Ruf (vernichtende doppelt), Gnade nach der Schlacht bringt welchen. <b>Blutfeinde</b> (ab ${VRQ.feind}) kämpfen gegen dich mit +1 Angriff und +1 Mut, <b>Todfeinde</b> (ab ${VRQ.tod}) dazu mit +10 % LP. <b>Freundliche</b> Völker (ab +${VRQ.freund}) zögern in der Schlacht (−1 Mut) und schicken Gesandte mit Söldnern oder Gaben; ab +${VRQ.bund} kannst du ein <b>Bündnis</b> schließen – dann schickt das Volk jede Runde ein Hilfsregiment.`
);
