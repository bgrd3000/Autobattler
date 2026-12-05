/* Autobattler · Schwierigkeit (Spieloption, Florens 5.12., Ideenliste Prio 4 – MC: „Zwei Regler“,
   Start: „Schwächere KI zu Beginn“ + „Bessere Steine/Gegenstände“; Gegner: „KI-Druck früher/stärker“ + „KI baut klüger“;
   Bestenliste: „Faktor auf den Score“).
   Zwei Regler in den Spieloptionen (S.cfg.st, S.cfg.ge), frei kombinierbar. Nur Einzelspiel; der Mehrspieler bleibt Normal.
   - Start „Leicht“: KI-Heere in den ersten Schlachten mit weniger LP (über EVB, nur Regimenter der KI, u.kip),
     dazu zum Start ein Gegenstand und gute Rohstoffe.
   - Gegner „Stark“/„Sehr stark“: Der Druck aus 33-ai-endlos.js (AIX) setzt früher ein und wächst schneller;
     die KI bekommt ihre Charaktere früher und in besserer Güte (aiChars rechnet mit einer späteren Runde).
   - Score: jede Schlacht × Faktor beider Regler; die Bestenliste zeigt die Stufe (Feld df, server.js).
   Lädt nach 44-scores.js (battleScore) und 47-setup.js (SETROWS). Alle Werte in DIFF. */
const DIFF = {
  st: [
    { n: 'Normal', d: 'Wie bisher.', f: 1 },
    {
      n: 'Leicht',
      d: 'KI-Heere in den ersten drei Schlachten mit 30/20/10 % weniger LP; zum Start ein Gegenstand (Güte 4) und zwei Rohstoffe (Güte 3).',
      f: 0.7,
      kiHp: [-30, -20, -10] /* % LP der KI in Schlacht 1, 2, 3 */,
      gift: { rel: 4, raw: 2, rawQ: 3 }
    }
  ],
  ge: [
    { n: 'Normal', d: 'Die Feinde werden ab Schlacht 8 stärker.', f: 1 },
    { n: 'Stark', d: 'Druck ab Schlacht 6 (+5 % LP je Schlacht, +1 Angriff alle 3); KI-Charaktere eine Runde früher und besser.', f: 1.3, press: { from: 6, hp: 5, atkEvery: 3 }, chr: 1 },
    { n: 'Sehr stark', d: 'Druck ab Schlacht 4 (+6 % LP je Schlacht, +1 Angriff alle 3); KI-Charaktere zwei Runden früher und besser.', f: 1.6, press: { from: 4, hp: 6, atkEvery: 3 }, chr: 2 }
  ]
};
const DIFFOPT = { st: [0, 1], ge: [0, 1, 2] },
  /* gewählte Stufe (0 im Mehrspieler und bei unbekannten Werten) */
  diffLv = k => (S && !S.mp && S.cfg && DIFFOPT[k].includes(S.cfg[k]) ? S.cfg[k] : 0),
  diffF = () => DIFF.st[diffLv('st')].f * DIFF.ge[diffLv('ge')].f,
  /* Kennung für die Bestenliste: „01“ = Start Normal, Gegner Stark; nichts bei Normal/Normal */
  diffTag = () => (diffLv('st') || diffLv('ge') ? `${diffLv('st')}${diffLv('ge')}` : ''),
  /* Text zu einer Kennung: „Leichter Start · Gegner stark“ */
  diffTxt = df => {
    const m = /^([01])([012])$/.exec(df || '');
    if (!m) return '';
    return [+m[1] ? 'Leichter Start' : '', +m[2] ? `Gegner ${DIFF.ge[+m[2]].n.toLowerCase()}` : ''].filter(Boolean).join(' · ');
  };

/* ── Start „Leicht“ ── */
/* schwächere KI in den ersten Schlachten (nur Regimenter, die die KI aufgestellt hat) */
EVB.push((u, b) => {
  if (!u.kip) return;
  const L = DIFF.st[diffLv('st')].kiHp,
    p = L && S.round >= 1 ? L[S.round - 1] : 0;
  if (p) evBuf(b, { hpP: p });
});
/* Startgeschenk nach der Volkswahl, einmal je Feldzug */
{
  setFac = huelle('setFac', setFac, function (weiter, f) {
    const r = weiter(f),
      G = DIFF.st[diffLv('st')].gift;
    if (G && S.fac === f && !S.diffGift) {
      S.diffGift = 1;
      const rel = evRel('', G.rel);
      if (rel) S.stash.push({ type: 'rel', r: rel, q: G.rel });
      if (G.raw) evGain(G.raw, null, G.rawQ);
    }
    return r;
  });
}

/* ── Gegner „Stark“ / „Sehr stark“ ── */
{
  /* Druck mit den Werten der Stufe rechnen (AIX nur für diesen Aufruf ändern) */
  aiPress = huelle('aiPress', aiPress, function (weiter, r) {
    const P = DIFF.ge[diffLv('ge')].press;
    if (!P) return weiter(r);
    const alt = {};
    for (const k in P) (alt[k] = AIX[k]), (AIX[k] = P[k]);
    try {
      return weiter(r);
    } finally {
      Object.assign(AIX, alt);
    }
  });
  /* Charaktere der KI: als wäre es schon die chr-te Runde später (General früher, mehr und bessere Charaktere) */
  aiChars = huelle('aiChars', aiChars, function (weiter, ai, r) {
    /* ai.noDiff: Heer ohne Bonus (Spieler-Ersatz in tools/endlos.js) */
    return weiter(ai, r + (ai && ai.noDiff ? 0 : DIFF.ge[diffLv('ge')].chr || 0));
  });
}

/* ── Score ── */
{
  battleScore = huelle('battleScore', battleScore, function (weiter, r) {
    return Math.round(weiter(r) * diffF());
  });
}

/* ── Spieloptionen: zwei Zeilen ── */
SETROWS.push((c, row, chips) => {
  const st = DIFFOPT.st.includes(c.st) ? c.st : 0,
    ge = DIFFOPT.ge.includes(c.ge) ? c.ge : 0,
    f = DIFF.st[st].f * DIFF.ge[ge].f;
  return (
    row('Start', chips('suSt', DIFFOPT.st, v => v === st, v => DIFF.st[v].n)) +
    `<p class="note">${DIFF.st[st].d}</p>` +
    row('Gegner', chips('suGe', DIFFOPT.ge, v => v === ge, v => DIFF.ge[v].n)) +
    `<p class="note">${DIFF.ge[ge].d}${f !== 1 ? ` Score ×${String(Math.round(f * 100) / 100).replace('.', ',')}.` : ''}</p>`
  );
});
SETSUM.push(c => diffTxt(`${DIFFOPT.st.includes(c.st) ? c.st : 0}${DIFFOPT.ge.includes(c.ge) ? c.ge : 0}`));
regAct({
  suSt: v => {
    SETUP.c.st = +v;
    startRender();
  },
  suGe: v => {
    SETUP.c.ge = +v;
    startRender();
  }
});
