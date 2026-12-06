/* Autobattler · Heldenaufträge (Florens, 2.12.): Ein benannter Held oder der General im Heer stellt manchmal eine
   Aufgabe (Ereignis-Karte „Ein Auftrag“). Angenommen, läuft sie QQ.len Schlachten (S.quests). Erfüllt: Belohnung
   (das Artefakt des Helden wird um eine Güte besser, sonst ein Gegenstand; dazu ein seltener Stein). Verfehlt: alle −1
   Mut in der nächsten Schlacht. Arten (QT): Siege in Folge, Sieg mit kleinem Heer, Sieg gegen ein bestimmtes Volk, Sieg
   in einer bestimmten Landschaft, Sieg mit dem Regiment des Helden auf dem Feld. Nur Einzelspiel. */
const QQ = { len: 4, max: 2 };
const QT = {
  streak: { d: () => 'Gewinnt zwei Schlachten in Folge.', ok: (Q, r) => r.out === 'win' && (S.evStreak || 0) >= 2 },
  small: { d: () => 'Gewinnt eine Schlacht mit höchstens vier Regimentern auf dem Feld.', ok: (Q, r) => r.out === 'win' && S.units.filter(u => !U[u.t].king && u.pos).length <= 4 },
  fac: { d: Q => `Besiegt ein Heer ${FAC[Q.f] ? volkFall(Q.f, 'g') : '?'}.`, ok: (Q, r) => r.out === 'win' && S.opp && S.opp.fac === Q.f },
  bio: { d: Q => `Gewinnt eine Schlacht ${prBio('in', Q.b, 'd')}.`, ok: (Q, r) => r.out === 'win' && bioOf(S.map.i) === Q.b },
  own: { d: Q => `Gewinnt eine Schlacht, in der ${CHR[Q.c] ? CHR[Q.c].n : 'der Held'} mit dem eigenen Regiment auf dem Feld steht.`, ok: (Q, r) => r.out === 'win' && S.units.some(u => u.pos && u.ch && u.ch.c === Q.c) }
};
/* Wer stellt Aufträge: benannte Helden, sonst der General */
const qGivers = () => (typeof allCh === 'function' ? allCh() : []).filter(ch => CHR[ch.c] && (CHR[ch.c].hero || (CHR[ch.c].gen && !CHR[ch.c].free))),
  qActive = () => (S.quests || []).filter(Q => !Q.done),
  qMake = c => {
    const ks = Object.keys(QT),
      k = ks[rnd(ks.length)],
      Q = { k, c, until: S.round + QQ.len };
    if (k === 'fac') {
      const F = [...new Set((S.ai || []).map(a => a.fac))];
      Q.f = F[rnd(F.length)];
    }
    if (k === 'bio') {
      const here = bioOf(S.map.i),
        L = [here, ...BIOM[here || ''].nb];
      Q.b = L[rnd(L.length)];
    }
    return Q;
  },
  qText = Q => QT[Q.k].d(Q),
  qLeft = Q => Math.max(0, Q.until - S.round);
/* Belohnung: Artefakt des Gebers +1 Güte (sonst ein Gegenstand Güte 4), dazu ein seltener Stein */
function qReward(Q) {
  const ch = (typeof allCh === 'function' ? allCh() : []).find(x => x.c === Q.c),
    e = ch && ch.eq && ch.eq.a;
  let t;
  if (e && e.r && (e.q || 2) < 6) {
    e.q = (e.q || 2) + 1;
    t = `${RELI[e.r].n} ist jetzt Güte ${e.q}`;
  } else {
    const r = evRel('', 4);
    t = r ? `${evGiveRel(r, 4)} (Güte 4)` : '';
  }
  const k = ESR[rnd(ESR.length)];
  S.stash.push({ type: 'st', k, q: 2 });
  return `${t ? t + ', ' : ''}${stName({ type: 'st', k, q: 2 })}`;
}
hookOn('battle', r => {
  if (!S || mpOff('quests') || !S.fac || !r || S.qR === S.round) return;
  S.qR = S.round;
  const msg = [];
  for (const Q of qActive()) {
    const giver = CHR[Q.c] ? CHR[Q.c].n : 'Auftrag';
    if (QT[Q.k].ok(Q, r)) {
      Q.done = 'ok';
      msg.push(`<b>Auftrag erfüllt (${giver}):</b> ${qReward(Q)}.`);
    } else if (S.round >= Q.until) {
      Q.done = 'fail';
      S.qFail = (S.qFail || 0) + 1;
      msg.push(`<b>Auftrag verfehlt (${giver}).</b> Die Enttäuschung lähmt das Heer: alle Regimenter −2 Angriff in der nächsten Schlacht.`);
    }
  }
  S.qMsg = msg.join(' ');
});
/* Malus nach verfehltem Auftrag: erst in der neuen Runde anheften (die Wirkungen der letzten Schlacht sind dann gelöscht) */
hookOn('round', () => {
  if (!S || mpOff('quests') || !S.fac) return;
  if (S.qFail) {
    evAll(evRegs(), 'atk', -2 * S.qFail);
    S.qFail = 0;
  }
  const t = [S.qMsg, ...qActive().map(Q => `Auftrag ${CHR[Q.c] ? prCh('von', Q.c) : 'von ?'}: ${qText(Q)} (noch ${qLeft(Q)} ${qLeft(Q) === 1 ? 'Schlacht' : 'Schlachten'}).`)]
    .filter(Boolean)
    .join(' ');
  S.qMsg = '';
  if (t) {
    S.msg0 = (S.msg0 || '') + ' ' + t;
    S.msg = (S.msg || '') + ' ' + t;
  }
});
hookOn('newRun', () => {
  S.quests = [];
  S.qMsg = '';
  S.qFail = 0;
});
/* die Ereignis-Karte, mit der ein Auftrag kommt */
Object.assign(EVT, {
  auftrag: {
    n: 'Ein Auftrag',
    when: 'any',
    w: 6,
    need: () => qGivers().some(ch => !(S.quests || []).some(Q => Q.c === ch.c && !Q.done)) && qActive().length < QQ.max,
    ok: () => qGivers().length > 0,
    why: () => 'Held im Heer',
    prep: E => {
      const L = qGivers().filter(ch => !(S.quests || []).some(Q => Q.c === ch.c && !Q.done)),
        ch = L[rnd(L.length)];
      E.q = qMake(ch.c);
      E.why = CHR[ch.c].n;
    },
    t: E => `${CHR[E.q.c].n} tritt vor: „${qText(E.q)}“ Zeit: ${QQ.len} Schlachten. Als Lohn winken ein Stück Ruhm für sein Artefakt und ein seltener Stein.`,
    o: [
      { n: 'Annehmen', d: () => 'Gelingt es: Belohnung. Verfehlt: alle −2 Angriff in einer Schlacht.', go: E => ((S.quests = S.quests || []).push(E.q), `Der Auftrag gilt: ${qText(E.q)}`) },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Ein andermal.' }
    ]
  }
});
const qRules = ul =>
  ul([
    `<b>Heldenaufträge:</b> Ein benannter Held oder der General stellt manchmal eine Aufgabe – zwei Siege in Folge, ein Sieg mit kleinem Heer, gegen ein bestimmtes Volk, in einer bestimmten Landschaft oder mit seinem Regiment auf dem Feld. Ihr habt ${QQ.len} Schlachten Zeit (höchstens ${QQ.max} Aufträge zugleich). Gelingt es, wird sein Artefakt um eine Güte besser und ihr bekommt einen seltenen Stein; sonst lähmt die Enttäuschung das Heer (−2 Angriff in einer Schlacht).`
  ]);
