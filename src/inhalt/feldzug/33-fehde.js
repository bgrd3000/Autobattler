/* Autobattler · Blutfehde (Florens, 3.12., 05:08 – Vorschlag 1 der zweiten Runde „Das Spiel reagiert“). Doc: claude/reaktionen-2.md
   Vernichtet ein feindliches Heer mit General (ai.gn) in einer Schlacht eines deiner Regimenter, schwört dein Heer
   Rache an diesem General (S.feh[gn] = { gn, ai, fall: Namen der Gefallenen, r }).
   - Ist er wieder dein Gegner: Meldung in der Runde, eigene Regimenter +FEHQ.atk Angriff und +FEHQ.ld Mut gegen ihn
     (+FEHQ.atkN mehr, wenn unter den Gefallenen ein Regiment mit Namen war – Tat oder Ruhm).
   - Besiegst du ihn: die Fehde ist gesühnt – Meldung, Chronik, FEHQ.loot Rohstoffe aus seinem Lager.
   - Führt sein Heer inzwischen ein anderer (der General schloss sich dir an), erlischt die Fehde.
   - Der General spricht in seiner Rede davon (Satz vorn in ECHO, 33-foe-echo.js).
   Dazu REAKX: Regeltexte der zweiten Runde (43-rules.js), die Module tragen sich ein. */

const REAKX = [];
const FEHQ = { atk: 1, atkN: 1, ld: 1, loot: 2, keep: 4 };
/* Name eines eigenen Regiments: Tat-Name, Ruhmes-Name oder Einheit */
const regName = u => (u ? (u.tat && u.tat.n) || u.gn || (U[u.t] ? U[u.t].n : 'Regiment') : 'Regiment'),
  /* ohne Artikel, für „eure …“, „die …“: „Die Bluttäufer“ → „Bluttäufer“ */
  regBare = n => String(n || '').replace(/^Die /, ''),
  regNamed = u => !!(u && ((u.tat && u.tat.n) || u.gn)),
  fehOf = gn => (gn && S.feh ? S.feh[gn] : null),
  fehNow = () => (S && !mpOff('fehde') && S.opp ? fehOf(S.opp.gn) : null),
  fehList = F => {
    const L = F.fall.map(x => x.n);
    return L.length > 1 ? `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]}` : L[0] || '';
  },
  fehAtk = F => FEHQ.atk + (F.fall.some(x => x.named) ? FEHQ.atkN : 0);

function fehAfter(r) {
  const ai = S.opp;
  if (!ai || !ai.gn) return;
  const F0 = fehOf(ai.gn),
    M = S.map || null;
  /* Sieg über ihn: Fehde gesühnt */
  if (F0 && r.out === 'win') {
    delete S.feh[ai.gn];
    const g = evGain(FEHQ.loot);
    S.fehMsg = `<b>Blutfehde gesühnt:</b> ${ai.gn} ist geschlagen – eure Gefallenen sind gerächt: ${fehList(F0)}. Aus seinem Lager: ${g}.`;
    if (typeof chronAdd === 'function') chronAdd('fehde', `${kartGross(kartBei(M))} rächte das Heer seine Gefallenen (${fehList(F0)}) ${prName('an', ai.gn, 'd')}.`);
    return;
  }
  /* vernichtete eigene Regimenter → Fehde */
  const dead = (r.rep || [])
    .filter(o => o.side === 0 && !o.sg && o.id != null && !o.alive)
    .map(o => S.units.find(u => u.uid === o.id))
    .filter(u => u && !u.tmp && U[u.t] && !U[u.t].king);
  if (!dead.length) return;
  const F = F0 || { gn: ai.gn, ai: ai.n, fall: [], r: S.round };
  dead.forEach(u => {
    if (!F.fall.some(x => x.uid === u.uid)) F.fall.push({ uid: u.uid, n: regBare(regName(u)), named: regNamed(u) });
  });
  F.fall = F.fall.slice(-FEHQ.keep);
  (S.feh = S.feh || {})[ai.gn] = F;
  if (!F0) {
    S.fehMsg = `<b>Blutfehde:</b> ${ai.gn} ließ eure Regimenter niedermachen: ${fehList(F)}. Euer Heer schwört Rache.`;
    if (typeof chronAdd === 'function') chronAdd('fehde', `${kartGross(kartBei(M))} fielen ${fehList(F)} – das Heer schwor Rache ${prName('an', ai.gn, 'd')}.`);
  }
}
hookOn('battle', r => {
  if (!S || mpOff('fehde') || !S.fac || !r || S.fehR === S.round) return;
  S.fehR = S.round;
  fehAfter(r);
});
hookOn('round', () => {
  if (!S || mpOff('fehde') || !S.fac) return;
  /* erloschene Fehden: kein Heer hat diesen General mehr */
  for (const gn in S.feh || {})
    if (!(S.ai || []).some(a => a.gn === gn)) {
      delete S.feh[gn];
      if (typeof chronAdd === 'function') chronAdd('fehde', `Die Fehde ${prName('mit', gn)} erlosch – er führt kein Heer mehr.`);
    }
  const F = fehNow(),
    t = [S.fehMsg, F ? `<b>⚔ Blutfehde:</b> ${typeof nemIsOpp === 'function' && nemIsOpp() ? '' : `${F.gn} führt das nächste Heer. `}Für die Gefallenen (${fehList(F)}): +${fehAtk(F)} Angriff, +${FEHQ.ld} Mut ${prName('gegen', F.gn)}.` : '']
      .filter(Boolean)
      .join(' ');
  S.fehMsg = '';
  if (t) {
    S.msg0 = (S.msg0 || '') + ' ' + t;
    S.msg = (S.msg || '') + ' ' + t;
  }
});
hookOn('newRun', () => {
  S.feh = {};
  S.fehMsg = '';
});
/* in der Schlacht gegen ihn: Rache */
EVB.push((u, b, side) => {
  if (side !== 0 || !S || !S.units || !S.units.includes(u)) return;
  const F = fehNow();
  if (F) evBuf(b, { atk: fehAtk(F), ld: FEHQ.ld });
});
/* er spricht davon (vorn: Vorrang vor den anderen Sätzen) */
if (typeof ECHO !== 'undefined')
  ECHO.unshift(ai => {
    const F = fehOf(ai.gn);
    return F ? `Ich erinnere mich an eure ${F.fall[F.fall.length - 1].n}. Sie sind schnell gefallen. Ihr werdet schneller fallen.` : '';
  });
REAKX.push(
  () =>
    `<b>Blutfehde:</b> Vernichtet ein feindlicher General eines deiner Regimenter, schwört dein Heer Rache. Triffst du ihn wieder, kämpfen deine Regimenter mit +${FEHQ.atk} Angriff und +${FEHQ.ld} Mut gegen ihn (+${FEHQ.atk + FEHQ.atkN} Angriff, wenn ein Regiment mit Namen fiel). Besiegst du ihn, ist die Fehde gesühnt und du erbeutest ${FEHQ.loot} Rohstoffe.`
);
