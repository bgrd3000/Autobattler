/* Autobattler · Regimenter bekommen Namen aus ihren Taten (Florens, 2.12., 23:02 – Vorschlag 3). Doc: claude/reaktionen.md
   Neben dem Ruhm nach Zahl der Siege (33-glory.js) zählt jetzt die einzelne Tat in einer Schlacht (Bericht r.rep, je
   Regiment: id, kl = vernichtete Regimenter, klT = Zeitpunkt der ersten Vernichtung, fl = Fluchten, alive):
   - Bluttäufer: Das Regiment vernichtet in einer gewonnenen Schlacht als erstes ein feindliches Regiment → +1 Angriff.
   - Die Letzten von <Ort>: Es flieht nie und lebt am Ende, obwohl mindestens die Hälfte der anderen eigenen
     Regimenter geflohen ist → +2 Mut.
   - Die Schlächter von <Ort>: Es vernichtet in einer Schlacht TATQ.slay feindliche Regimenter → +1 Angriff, verbreitet Furcht.
   Jedes Regiment trägt höchstens einen Tat-Namen (u.tat = { k, n }); höchstens TATQ.per neue Namen je Schlacht.
   - Schande: Flieht ein Regiment in einer verlorenen Schlacht, trägt es Schande (u.sham) → −2 Mut. Getilgt, sobald es
     in einer Schlacht nicht flieht und überlebt oder ein feindliches Regiment vernichtet.
   Neue Tat: Eintrag in TAT (test(o, ctx) → wahr, wenn verdient). */

const TATQ = { per: 2, slay: 3, shame: -2 };
const TAT = {
  /* Reihenfolge = Vorrang */
  slay: {
    n: M => `Die Schlächter ${kartVon(M)}`,
    d: '+1 Angriff, verbreitet Furcht',
    fx: { atk: 1 },
    fear: true,
    test: o => o.kl >= TATQ.slay
  },
  last: {
    n: M => `Die Letzten ${kartVon(M)}`,
    d: '+2 Mut',
    fx: { ld: 2 },
    test: (o, c) => o.alive && !o.fl && c.fledShare >= 0.5
  },
  blut: {
    n: () => 'Die Bluttäufer',
    d: '+1 Angriff',
    fx: { atk: 1 },
    test: (o, c) => c.win && o.id === c.first
  }
};
const tatOf = u => (u && u.tat && TAT[u.tat.k] ? TAT[u.tat.k] : null);
function tatAfter(r) {
  const win = r.out === 'win',
    M = S.map || null,
    mine = (r.rep || []).filter(o => o.side === 0 && !o.sg && o.id != null),
    firstO = mine.filter(o => o.klT >= 0).sort((a, b) => a.klT - b.klT)[0],
    news = [];
  let given = 0;
  mine.forEach(o => {
    const u = S.units.find(x => x.uid === o.id);
    if (!u || U[u.t].king || u.tmp) return;
    const others = mine.filter(x => x !== o),
      c = { win, first: firstO ? firstO.id : null, fledShare: others.length ? others.filter(x => x.fl > 0).length / others.length : 0 };
    /* Schande: tragen oder tilgen */
    if (u.sham && ((o.alive && !o.fl) || o.kl > 0)) {
      delete u.sham;
      news.push(`${uSatz(u.t, 'hat')} die Schande getilgt`);
      if (typeof chronAdd === 'function') chronAdd('tat', `${uSubj(u.t)} ${uPl(u.t) ? 'tilgten' : 'tilgte'} die Schande ${kartBei(M)}.`);
    } else if (!win && o.fl > 0 && !u.sham) {
      u.sham = S.round;
      news.push(`${uSatz(u.t, 'ist')} geflohen und ${uV(u.t, 'trägt')} Schande (${TATQ.shame} Mut)`);
      if (typeof chronAdd === 'function') chronAdd('tat', `${uSubj(u.t)} ${uPl(u.t) ? 'flohen' : 'floh'} ${kartBei(M)} – Schande über ${sprEs(uGen(u.t), 'a')}.`);
    }
    if (u.tat || given >= TATQ.per) return;
    for (const k in TAT) {
      if (!TAT[k].test(o, c)) continue;
      u.tat = { k, n: TAT[k].n(M), r: S.round };
      given++;
      news.push(`${uSatz(u.t, 'heißt')} jetzt „${u.tat.n}“ (${TAT[k].d})`);
      if (typeof chronAdd === 'function') chronAdd('tat', `${gross(uFall(u.t, 'n', 1))} ${uPl(u.t) ? 'wurden' : 'wurde'} ${kartBei(M)} zu „${u.tat.n}“.`);
      break;
    }
  });
  if (news.length) S.tatNews = news.join('; ') + '.';
}
hookOn('battle', r => {
  if (!S || mpOff('taten') || !S.fac || !r || S.tatR === S.round) return;
  S.tatR = S.round;
  tatAfter(r);
});
hookOn('round', () => {
  if (!S || mpOff('taten') || !S.fac || !S.tatNews) return;
  S.msg0 = (S.msg0 || '') + ' ' + S.tatNews;
  S.msg = (S.msg || '') + ' ' + S.tatNews;
  S.tatNews = '';
});
EVB.push((u, b, side) => {
  if (!S || !S.units || side !== 0 || !S.units.includes(u)) return;
  const T = tatOf(u);
  if (T) {
    evBuf(b, T.fx);
    if (T.fear) b.fear = true;
  }
  if (u.sham) evBuf(b, { ld: TATQ.shame });
});
UNITTAGS.push(u => {
  const T = tatOf(u),
    L = [];
  if (T) L.push(`„${u.tat.n}“ (${T.d})`);
  if (u && u.sham) L.push(`Schande (${TATQ.shame} Mut)`);
  return L.length ? ` <span class="tag gltag tattag">${L.join(' · ')}</span>` : '';
});
const tatRules = () =>
  `<b>Taten:</b> Regimenter bekommen Namen für das, was sie in einer Schlacht tun: <b>Die Bluttäufer</b> vernichten in einem Sieg als Erste ein feindliches Regiment (+1 Angriff); <b>Die Letzten von …</b> halten stand und überleben, obwohl die Hälfte der anderen flieht (+2 Mut); <b>Die Schlächter von …</b> vernichten ${TATQ.slay} Regimenter in einer Schlacht (+1 Angriff, Furcht). Jedes Regiment trägt höchstens einen solchen Namen. Wer in einer verlorenen Schlacht flieht, trägt <b>Schande</b> (${TATQ.shame} Mut), bis er in einer Schlacht standhält und überlebt oder ein feindliches Regiment vernichtet.`;
