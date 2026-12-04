/* Autobattler · Übermut und Erschöpfung (Florens, 2.12., 23:02 – Vorschlag 8). Doc: claude/reaktionen.md
   ÜBERMUT: Ab MARQ.cocky Siegen in Folge (S.evStreak, 33-events.js) wird das Heer übermütig: +1 Angriff, −1 Rüstung
   (ab MARQ.cocky2 Siegen +2/−2) – es stürmt vor und vernachlässigt die Deckung. Eine Niederlage beendet ihn.
   ERSCHÖPFUNG: Jede Schlacht ohne Rast zählt (S.mar). Ab MARQ.tired Schlachten: je weitere Schlacht −MARQ.hp % LP
   (höchstens MARQ.cap), ab MARQ.tired2 dazu −1 Initiative. Rast: die Karte „Rast einlegen“ (kommt bevorzugt, wenn das
   Heer müde ist), einige ruhige Ereignis-Wahlen (MARR) und eine Niederlage (das Heer sammelt sich, −MARQ.lossRest).
   Neue ruhige Wahl: Eintrag in MARR ('karte:Wahl' → Schlachten Rast). */

const MARQ = { cocky: 3, cocky2: 5, tired: 4, tired2: 6, hp: 6, cap: 30, lossRest: 2 };
const MARR = {
  'drill:Ruhen': 2,
  'fest:Weiterfeiern': 2,
  'gletscher:Ruhen lassen': 1,
  'quelle:Trinken': 1,
  'anselm:Verbände anlegen': 1,
  'barde:Zuhören': 1
};
const marCocky = () => {
    const s = (S && S.evStreak) || 0;
    return s >= MARQ.cocky2 ? 2 : s >= MARQ.cocky ? 1 : 0;
  },
  marTired = () => Math.max(0, ((S && S.mar) || 0) - MARQ.tired + 1),
  /* Wirkung der Erschöpfung: { hpP, ini } */
  marFx = () => {
    const k = marTired();
    return k ? { hpP: -Math.min(MARQ.cap, MARQ.hp * k), ini: (S.mar || 0) >= MARQ.tired2 ? -1 : 0 } : null;
  },
  marRest = (n, why) => {
    const m0 = S.mar || 0;
    S.mar = Math.max(0, m0 - n);
    if (S.mar !== m0) ewLog('heer', `Rast${why ? ` (${why})` : ''}: Erschöpfung ${m0} → ${S.mar}`);
  },
  /* kurz für Kopfzeile und Liste */
  marTxt = () => {
    const c = marCocky(),
      F = marFx(),
      L = [];
    if (c) L.push(`Übermut: +${c} Angriff, −${c} Rüstung`);
    if (F) L.push(`Erschöpft (${S.mar} Schlachten ohne Rast): ${F.hpP} % LP${F.ini ? ', −1 Initiative' : ''}`);
    return L.join(' · ');
  };
hookOn('battle', r => {
  if (!S || mpOff('marsch') || !S.fac || !r || S.marR === S.round) return;
  S.marR = S.round;
  const c0 = marCocky();
  S.mar = (S.mar || 0) + 1;
  if (r.out !== 'win') {
    S.mar = Math.max(0, S.mar - MARQ.lossRest);
    if (S.marC) S.marNews = 'Die Niederlage hat den Übermut gedämpft.';
  }
  S.marC = c0;
});
hookOn('round', () => {
  if (!S || mpOff('marsch') || !S.fac || S.round < 2) return;
  const c = marCocky(),
    T = [];
  if (S.marNews) T.push(S.marNews);
  S.marNews = '';
  if (c && c > (S.marC0 || 0)) {
    T.push(`<b>Übermut:</b> ${S.evStreak} Siege in Folge – das Heer stürmt vor (+${c} Angriff, −${c} Rüstung).`);
    if (typeof chronAdd === 'function') chronAdd('marsch', `Nach ${S.evStreak} Siegen in Folge packte das Heer der Übermut.`);
  }
  S.marC0 = c;
  if (marTired() && (S.mar || 0) === MARQ.tired) T.push(`<b>Erschöpfung:</b> ${S.mar} Schlachten ohne Rast – das Heer wird müde (${marFx().hpP} % LP). Gönnt ihm eine Rast.`);
  if (T.length) S.msg = (S.msg || '') + ' ' + T.join(' ');
});
hookOn('newRun', () => {
  S.mar = 0;
  S.marC = S.marC0 = 0;
  S.marNews = '';
});
hookOn('evtPick', P => {
  const n = MARR[`${P.id}:${P.n}`];
  if (n) marRest(n, 'ruhige Tage');
});
EVB.push((u, b, side) => {
  if (!S || mpOff('marsch') || side !== 0 || !S.units || !S.units.includes(u) || U[u.t].king) return;
  const c = marCocky(),
    F = marFx();
  if (c) evBuf(b, { atk: c, arm: -c });
  if (F) evBuf(b, F);
});
/* müde: die Rast-Karte kommt bevorzugt */
EVWF.push((id, T, X, w) => (id === 'rast' && marTired() ? w * 3 : undefined));
Object.assign(EVT, {
  rast: {
    n: 'Rast einlegen?',
    when: 'any',
    need: () => (S.mar || 0) >= MARQ.tired - 1,
    why: () => `${S.mar} Schlachten ohne Rast`,
    t: () => `Seit ${S.mar} Schlachten ist das Heer auf dem Marsch. Die Männer schlafen im Stehen, die Pferde lahmen.`,
    o: [
      { n: 'Drei Tage Rast', d: () => `Erschöpfung weg. Der Feind nutzt die Zeit: ${ewD.terr('fort', 'foe')}.`, go: () => (marRest(99, 'drei Tage'), ew.terr('fort', 'foe'), 'Das Heer schläft. Der Feind gräbt sich ein.') },
      { n: 'Gewaltmarsch', d: () => `Ihr überrascht den Feind: ${ewD.big(evRegs(), 'ini', 3, 'Alle Regimenter')} – aber die Erschöpfung bleibt und wächst.`, go: () => (ew.big(evRegs(), 'ini', 3), 'Weiter, weiter! Der Feind erwartet euch noch nicht.') },
      { n: 'Eine Nacht Ruhe', d: () => 'Erschöpfung −2.', go: () => (marRest(2, 'eine Nacht'), 'Eine Nacht am Feuer.') }
    ]
  }
});
/* Kopfzeile: „ · Übermut“ / „ · Erschöpft“ (roundTxt in 30-state.js ruft marTag) */
function marTag() {
  return S && !mpOff('marsch') && S.fac ? (marCocky() ? ' · Übermut' : '') + (marTired() ? ' · Erschöpft' : '') : '';
}
const marRules = () =>
  `<b>Übermut:</b> Ab ${MARQ.cocky} Siegen in Folge stürmt dein Heer übermütig vor: +1 Angriff, −1 Rüstung (ab ${MARQ.cocky2} Siegen +2/−2). Eine Niederlage beendet ihn. <b>Erschöpfung:</b> Jede Schlacht ohne Rast zählt; ab der ${MARQ.tired}. Schlacht verlieren deine Regimenter je weitere Schlacht ${MARQ.hp} % LP (höchstens ${MARQ.cap} %), ab der ${MARQ.tired2}. dazu 1 Initiative. Rast bringen die Karte „Rast einlegen?“, ruhige Ereignis-Wahlen (Ruhen, Feiern, Zuhören …) und Niederlagen (das Heer sammelt sich). In der Kopfzeile steht „Übermut“ oder „Erschöpft“.`;
