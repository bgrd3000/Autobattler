/* Autobattler · Ruhm und Erzfeind (Florens, 2.12.)
   RUHMREICHE REGIMENTER: Jedes Regiment, das in einer gewonnenen Schlacht auf dem Feld stand und nicht vernichtet
   wurde, zählt einen Sieg (u.vw). Ab GLQ.vet Siegen sind es Veteranen (+1 Mut), ab GLQ.fame bekommen sie einen Namen
   („Die Eisernen von <Schlachtfeld>“, u.gn) und +1 Angriff dazu. NARBEN: Verliert ein Regiment in einer verlorenen
   Schlacht mindestens die Hälfte seiner Männer, trägt es mit GLQ.scar eine Narbe davon (u.sc): je Narbe −5 % LP,
   ab zwei Narben aber +1 Mut (gezeichnet, aber zäh).
   ERZFEIND: Schlägt dich ein KI-Heer, wird sein Anführer dein Erzfeind (S.nem) – mit Namen und Beinamen. Jeder weitere
   Sieg über dich macht ihn stärker (Stufe 1–5: +10 % LP je Stufe, +1 Angriff je zwei Stufen, +1 Mut ab Stufe 2 für sein
   ganzes Heer – nur in Schlachten gegen dich). Besiegst du ihn, fällt er; seine Waffe ist deine Trophäe, und der nächste, der dich schlägt, wird
   der neue Erzfeind. Nur Einzelspiel. */
const GLQ = { vet: 3, fame: 5, scar: 0.35, nemMax: 5 };
const GLADJ = ['Eisernen', 'Unbeugsamen', 'Roten', 'Grauen', 'Schwarzen', 'Letzten', 'Treuen', 'Wilden', 'Stillen', 'Verschworenen'];
/* Namen der Erzfeinde je Volk, dazu Beinamen */
const NEMN = volkTeil('erzfeindnamen');
for (const f in VOLK) if (VOLK[f].nem) NEMN[f] = VOLK[f].nem;
const NEMB = ['Bluthand', 'Felsbrecher' /* „Schädelspalter“ gehört Raffax (feste Namen, 33-helden-wanderer.js) */, 'Knochenbrecher', 'Eisenherz', 'Aschenfaust', 'Nachtklinge', 'Witwenmacher', 'der Unbezwungene'];

/* ── Ruhm und Narben ── */
const glTroops = u => (typeof curTroops === 'function' ? curTroops(u) : 0) || (U[u.t] && U[u.t].n) || 1,
  glLv = u => ((u.vw || 0) >= GLQ.fame ? 2 : (u.vw || 0) >= GLQ.vet ? 1 : 0);
function glAfter(r) {
  const win = r.out === 'win',
    dead = {};
  (r.casU || []).forEach(([s, id, d]) => s === 0 && (dead[id] = d));
  const news = [];
  S.units.forEach(u => {
    if (U[u.t].king || !(u.uid in dead)) return;
    const lost = dead[u.uid] / Math.max(1, glTroops(u));
    if (win && lost < 1) {
      const lv0 = glLv(u);
      u.vw = (u.vw || 0) + 1;
      if (glLv(u) > lv0) {
        if (glLv(u) === 2) u.gn = `Die ${GLADJ[rnd(GLADJ.length)]} ${kartVon(S.map)}`;
        news.push(glLv(u) === 2 ? `${uSatz(u.t, 'heißt')} jetzt „${u.gn}“` : `${uSatz(u.t, 'zählt')} jetzt zu den Veteranen`);
      }
    }
    if (!win && lost >= 0.5 && Math.random() < GLQ.scar) {
      u.sc = (u.sc || 0) + 1;
      news.push(`${uSatz(u.t, 'trägt')} eine Narbe davon`);
    }
  });
  if (news.length) S.glNews = news.join('; ') + '.';
}
EVB.push((u, b) => {
  if (!S || !S.units || !S.units.includes(u)) return;
  const lv = glLv(u),
    sc = u.sc || 0;
  evBuf(b, { ld: (lv >= 1 ? 1 : 0) + (sc >= 2 ? 1 : 0), atk: lv >= 2 ? 1 : 0, hpP: -5 * sc });
});
UNITTAGS.push(u => {
  const t = [];
  if (glLv(u) === 2) t.push(`★ „${u.gn}“ (${u.vw} Siege)`);
  else if (glLv(u) === 1) t.push(`Veteranen (${u.vw} Siege)`);
  if (u.sc) t.push(`${u.sc} ${u.sc > 1 ? 'Narben' : 'Narbe'}`);
  return t.length ? ` <span class="tag gltag">${t.join(' · ')}</span>` : '';
});

/* ── Erzfeind ── */
const nemAI = () => (S.nem && S.ai ? S.ai.find(a => a.n === S.nem.ai) : null),
  nemIsOpp = () => !!(S.nem && S.opp && S.opp.n === S.nem.ai),
  nemName = () => (S.nem ? `${S.nem.n}` : '');
function nemAfter(r) {
  const win = r.out === 'win';
  if (!S.opp) return;
  if (nemIsOpp() && win) {
    const q = Math.min(6, 2 + S.nem.lv),
      w = evRel('w', q);
    if (w) S.stash.push({ type: 'rel', r: w, q });
    S.nemDone = [...(S.nemDone || []), S.nem.n];
    S.glNemMsg = `Dein Erzfeind ${S.nem.n} ist gefallen!${w ? ` Seine Waffe ist deine Trophäe: ${RELI[w].n} (Güte ${q}).` : ''}`;
    S.nem = null;
    return;
  }
  if (win) return;
  if (nemIsOpp()) {
    S.nem.lv = Math.min(GLQ.nemMax, S.nem.lv + 1);
    S.glNemMsg = `${S.nem.n} hat dich erneut geschlagen – dein Erzfeind wird stärker (Stufe ${S.nem.lv}).`;
  } else if (!S.nem) {
    const L = NEMN[S.opp.fac] || NEMN.or,
      /* der General des Heeres behält seinen Namen (33-foe-rede.js) */
      n = S.opp.gn || `${L[rnd(L.length)]} ${NEMB[rnd(NEMB.length)]}`;
    S.nem = { ai: S.opp.n, fac: S.opp.fac, n, lv: 1 };
    S.glNemMsg = `${n}, Anführer ${prName('von', S.opp.n)}, hat dich geschlagen. Er ist jetzt dein Erzfeind.`;
  }
}
/* Stärke des Erzfeinds: nur in Schlachten gegen dich, nicht gegen andere KI-Heere (Florens, 10.12., Multiple-Choice
   „Bonus nur gegen dich“ – vorher gewann KI-Heer 1, dein erster Gegner und darum oft Erzfeind, 66 % aller Schlachten).
   Schlachten der KI-Heere untereinander laufen über duelOne (33-campaign.js); währenddessen ruht der Bonus. */
GLQ.duell = 0;
duelOne = huelle('duelOne', duelOne, function (weiter, ...a) {
  GLQ.duell++;
  try {
    return weiter(...a);
  } finally {
    GLQ.duell--;
  }
});
EVB.push((u, b) => {
  const A = nemAI();
  if (!A || !S.nem || GLQ.duell) return;
  if (!(A.units || []).includes(u) && !(A.army || []).includes(u) && !(u.nemOf === S.nem.ai)) return;
  const lv = S.nem.lv;
  evBuf(b, { hpP: 10 * lv, atk: lv >> 1, ld: lv >= 2 ? 1 : 0 });
});
/* nach jeder Schlacht: Ruhm, Narben, Erzfeind */
hookOn('battle', r => {
  if (!S || mpOff('glory') || !S.fac || !r || S.glR === S.round) return;
  S.glR = S.round;
  glAfter(r);
  /* Erzfeind: braucht die KI-Heere des Servers – im Mehrspieler (noch) aus */
  if (!S.mp) nemAfter(r);
});
/* neue Runde: Meldungen und Hinweis, wenn der Erzfeind der nächste Gegner ist */
hookOn('round', () => {
  if (!S || mpOff('glory') || !S.fac) return;
  const A = nemAI();
  if (A) (A.units || []).forEach(u => (u.nemOf = S.nem.ai));
  const t = [S.glNews, S.glNemMsg, nemIsOpp() ? `<b>⚔ Erzfeind:</b> ${S.nem.n} führt das nächste Heer (Stufe ${S.nem.lv}: +${10 * S.nem.lv} % LP${S.nem.lv >> 1 ? `, +${S.nem.lv >> 1} Angriff` : ''}${S.nem.lv >= 2 ? ', +1 Mut' : ''}).` : '']
    .filter(Boolean)
    .join(' ');
  S.glNews = S.glNemMsg = '';
  if (t) {
    S.msg0 = (S.msg0 || '') + ' ' + t;
    S.msg = (S.msg || '') + ' ' + t;
  }
});
hookOn('newRun', () => {
  S.nem = null;
  S.nemDone = [];
  S.glNews = S.glNemMsg = '';
});
/* Ereignis-Karte, wenn der Erzfeind der nächste Gegner ist */
Object.assign(EVT, {
  erzfeind: {
    n: 'Der Erzfeind naht',
    when: 'any',
    w: 8,
    need: () => nemIsOpp(),
    ok: () => !!S.nem,
    why: () => `Erzfeind ${nemName()}`,
    t: () => `Späher melden: ${S.nem.n} führt das Heer, das euch erwartet. Er hat geschworen, euch diesmal ganz zu vernichten.`,
    o: [
      { n: 'Den Schwur erwidern', d: () => ewD.calm(evRegs(), 'Alle Regimenter') + ', dazu +2 Angriff.', go: () => (ew.calm(evRegs()), ew.big(evRegs(), 'atk', 2), 'Ihr schwört zurück.') },
      { n: 'Kopfgeld aussetzen', d: () => `2 Silber: Verräter in seinen Reihen – ${ewD.out(2)}.`, ok: () => evStone('s').length >= 2, go: () => (evPay('s', 2), ew.out(2), 'Das Gold wirkt.') },
      { n: 'Seine Schwäche suchen', d: () => `Ihr kennt seine Gewohnheiten und wählt das Feld: ${ewD.terr('swamp', 'foe')}; ${ewD.terr('hill', 'me')}.`, go: () => (ew.terr('swamp', 'foe'), ew.terr('hill', 'me'), 'Ihr lockt ihn auf euer Gelände.') }
    ]
  }
});
const glRules = ul =>
  ul([
    `<b>Ruhmreiche Regimenter:</b> Jedes Regiment, das einen Sieg auf dem Feld übersteht, zählt ihn. Ab ${GLQ.vet} Siegen sind es <b>Veteranen</b> (+1 Mut), ab ${GLQ.fame} bekommen sie einen <b>Namen</b> („Die Eisernen von …“) und dazu +1 Angriff.`,
    `<b>Narben:</b> Verliert ein Regiment in einer verlorenen Schlacht die Hälfte seiner Männer, trägt es manchmal eine Narbe davon: je Narbe −5 % LP, ab zwei Narben aber +1 Mut.`,
    `<b>Erzfeind:</b> Wer dich schlägt, wird dein Erzfeind – mit Namen. Jeder weitere Sieg über dich macht ihn stärker (bis Stufe ${GLQ.nemMax}: +10 % LP je Stufe, +1 Angriff je zwei Stufen, +1 Mut ab Stufe 2 – nur in Schlachten gegen dich). Besiegst du ihn, ist seine Waffe deine Trophäe; der Nächste, der dich schlägt, wird der neue Erzfeind.`
  ]);
