/* Autobattler · Erfahrung der Charaktere: Aufstieg und Merkmale (Florens, 3.12.2026, Multiple-Choice „Merkmal wählen“).
   Charaktere sammeln Erfahrung (ch.xp): je Schlacht, in der ihr Regiment auf dem Feld stand (General: immer),
   MKQ.xpB Punkte, bei einem Sieg MKQ.xpW mehr. Bei MKQ.rank Punkten steigen sie einen Rang auf und wählen eines von
   drei Merkmalen (ch.mkOff = Angebot, ch.mk = gewählte). Die Werte kommen weiter aus der Güte (CHLV bleibt);
   Merkmale wirken zusätzlich über chFx (Regiment bzw. Umkreis) oder auf den Feldzug (Werber, Plünderer).
   Die KI-Heere sammeln ebenso Erfahrung und wählen sofort. Der Feldhauptmann (frei) steigt nicht auf. Nur Einzelspiel.
   Neues Merkmal: Eintrag in MERK ({ n, d, fx | eco, rk: Mindestrang des Charakters, ok(ch): nur wenn … }). */
const MKQ = { xpB: 1, xpW: 1, rank: [3, 7, 12, 18], rekW: 20 },
  MKRN = ['', 'I', 'II', 'III', 'IV'],
  MERK = {
    wille: { n: 'Eiserner Wille', d: 'Regiment +1 Mut', fx: { ld: 1 } },
    klinge: { n: 'Klingenmeister', d: 'Regiment +1 Angriff', fx: { atk: 1 } },
    schild: { n: 'Schildwall', d: 'Regiment +1 Rüstung', fx: { arm: 1 } },
    narben: { n: 'Narbenträger', d: 'Regiment +8 % LP', fx: { hpP: 8 } },
    vorhut: { n: 'Vorhut', d: 'Regiment +1 Initiative', fx: { ini: 1 } },
    feldscher: { n: 'Feldscher', d: 'heilt Verbündete (1)', fx: { heal: 1 } },
    lenker: { n: 'Schlachtenlenker', d: '+1 Angriff für Verbündete im Umkreis', fx: { aura: 1 }, rk: 2 },
    schutz: { n: 'Schutzherr', d: '+1 Rüstung für Verbündete im Umkreis', fx: { rward: 1 }, rk: 2 },
    fels: { n: 'Fels in der Brandung', d: '+1 Standhaftigkeit für Verbündete im Umkreis', fx: { ald: 1 }, rk: 2 },
    funke: { n: 'Funkenschläger', d: 'Zauberblitz +1 Schaden', fx: { bolt: 1 }, ok: ch => !!CHR[ch.c].fx.bolt },
    werber: { n: 'Werber', d: `+${MKQ.rekW} Rekruten je Runde`, eco: 'rek', ok: () => typeof rekOn === 'function' && rekOn() },
    pluenderer: { n: 'Plünderer', d: 'nach jedem Sieg 1 Rohstoff (Güte 2)', eco: 'roh' }
  };
FXN.ld = v => `+${v} Mut`;
const mkOn = () => !!S && !S.mp,
  /* Rang aus Erfahrung (0–4) */
  mkRank = ch => MKQ.rank.filter(x => (ch.xp || 0) >= x).length,
  mkCan = ch => !!CHR[ch.c] && !CHR[ch.c].free,
  /* drei Merkmale zur Wahl: passende, noch nicht gewählte, zufällig */
  mkRoll = ch => {
    const L = Object.keys(MERK).filter(k => !(ch.mk || []).includes(k) && (MERK[k].rk || 0) <= CHR[ch.c].rk && (!MERK[k].ok || MERK[k].ok(ch)));
    return L.sort(() => Math.random() - 0.5).slice(0, 3);
  },
  /* Anzahl Charaktere eines Heeres mit Merkmal k */
  mkCount = (chs, k) => chs.filter(ch => (ch.mk || []).includes(k)).length;
/* Erfahrung gutschreiben; bei Aufstieg Angebot (Spieler) bzw. sofortige Wahl (KI). Rückgabe: aufgestiegen? */
function mkGain(ch, n, ai) {
  if (!mkCan(ch)) return false;
  const r0 = mkRank(ch);
  ch.xp = (ch.xp || 0) + n;
  ch.mk = ch.mk || [];
  if (mkRank(ch) <= r0) return false;
  mkOffer(ch, ai);
  return true;
}
/* offene Ränge abarbeiten: KI wählt sofort, der Spieler bekommt (wenn keines offen ist) ein Angebot */
function mkOffer(ch, ai) {
  while (ch.mk.length < mkRank(ch) && !ch.mkOff) {
    const o = mkRoll(ch);
    if (!o.length) return;
    if (ai) ch.mk.push(o[0]);
    else ch.mkOff = o;
  }
}
/* Charaktere eines Heeres, die in der Schlacht dabei waren: am Regiment auf dem Feld, der General immer */
const mkInBattle = (units, chr, army) => {
  const on = army ? new Set(army) : null;
  return [...units.filter(u => u.ch && (on ? on.has(u) : u.pos)).map(u => u.ch), ...(chr || []).filter(ch => CHR[ch.c] && CHR[ch.c].gen)];
};
function mkAfter(chs, win, ai) {
  const up = [];
  for (const ch of chs) if (mkGain(ch, MKQ.xpB + (win ? MKQ.xpW : 0), ai)) up.push(ch);
  return up;
}

/* ── Anschlüsse ── */
/* Wirkung der Merkmale auf das Regiment und den Umkreis */
{
  const chFx0 = chFx;
  chFx = function (ch) {
    const F = chFx0(ch);
    for (const k of ch.mk || []) for (const [x, v] of Object.entries((MERK[k] && MERK[k].fx) || {})) F[x] = typeof v === 'number' ? (F[x] || 0) + v : v;
    return F;
  };
}
hookOn('battle', r => {
  if (!mkOn() || !r || S.mkR === S.round) return;
  S.mkR = S.round;
  const win = r.out === 'win',
    up = mkAfter(mkInBattle(S.units, S.chr), win, false);
  if (S.opp) mkAfter(mkInBattle(S.opp.units || [], S.opp.chr, S.opp.army), r.out === 'loss', true);
  /* Plünderer: je Charakter mit dem Merkmal ein Rohstoff nach dem Sieg */
  const pl = win ? mkCount(allCh(), 'pluenderer') : 0,
    got = pl ? evGain(pl, null, 2) : '';
  S.mkMsg = [up.length ? `<b>Aufstieg:</b> ${up.map(ch => `${CHR[ch.c].n} (Rang ${MKRN[mkRank(ch)]})`).join(', ')} – Merkmal im Armeelager wählen.` : '', got ? `Plünderer: ${got}.` : ''].filter(Boolean).join(' ');
});
hookOn('duel', (a, b, z) => {
  if (!mkOn()) return;
  mkAfter(mkInBattle(a.units || [], a.chr, a.army), z.out === 'win', true);
  mkAfter(mkInBattle(b.units || [], b.chr, b.army), z.out === 'loss', true);
});
hookOn('round', () => {
  if (!mkOn() || !S.fac) return;
  /* Werber: Rekruten je Runde (nur mit der Spieloption Rekruten); auch für die KI */
  if (S.round > 1 && typeof rekOn === 'function' && rekOn())
    for (const h of [S, ...(S.ai || [])]) {
      const chs = h === S ? allCh() : [...(h.chr || []), ...(h.units || []).filter(u => u.ch).map(u => u.ch)],
        n = mkCount(chs, 'werber');
      if (n) h.rek = (h.rek || 0) + n * MKQ.rekW;
    }
  if (S.mkMsg) {
    S.msg0 = (S.msg0 || '') + ' ' + S.mkMsg;
    S.msg = (S.msg || '') + ' ' + S.mkMsg;
    S.mkMsg = '';
  }
});
regAct({
  /* Merkmal wählen: v = „Charakter-ID:Merkmal“ */
  mkPick: v => {
    const [id, k] = String(v).split(':'),
      ch = allCh().find(c => String(c.id) === id);
    if (!ch || !ch.mkOff || !ch.mkOff.includes(k)) return;
    ch.mk = [...(ch.mk || []), k];
    ch.mkOff = null;
    mkOffer(ch, false);
    S.msg = `${CHR[ch.c].n} ist jetzt ${MERK[k].n}.`;
  }
});
/* ── Anzeige ── */
/* Rang am Charakter: „ · Rang II“ */
const mkTag = ch => (mkCan(ch) && mkRank(ch) ? ` · Rang ${MKRN[mkRank(ch)]}` : ''),
  /* Merkmale und Erfahrung in einer Zeile */
  mkLine = ch => {
    if (!mkCan(ch)) return '';
    const nx = MKQ.rank[mkRank(ch)],
      m = (ch.mk || []).map(k => MERK[k].n).join(', ');
    return `<small class="mkln">${m ? m + ' · ' : ''}Erfahrung ${ch.xp || 0}${nx ? `/${nx}` : ''}</small>`;
  },
  /* Aufstiege oben im Armeelager: drei Merkmale zur Wahl */
  mkPanel = () =>
    allCh()
      .filter(ch => ch.mkOff && ch.mkOff.length)
      .map(
        ch =>
          `<div class="mkup"><p><b>⬆ ${CHR[ch.c].n} steigt auf – Rang ${MKRN[(ch.mk || []).length + 1]}.</b> Wähle ein Merkmal:</p><div class="mkch">${ch.mkOff
            .map(k => `<button class="btn sm" data-a="mkPick" data-v="${ch.id}:${k}"><b>${MERK[k].n}</b><small>${MERK[k].d}</small></button>`)
            .join('')}</div></div>`
      )
      .join('');
const mkRules = ul =>
  ul([
    `<b>Erfahrung:</b> Charaktere sammeln Erfahrung – ${MKQ.xpB} Punkt je Schlacht, in der ihr Regiment auf dem Feld stand (der General immer), ${MKQ.xpW} mehr bei einem Sieg. Bei ${MKQ.rank.join(', ')} Punkten steigen sie einen Rang auf und wählen eines von drei Merkmalen (im Armeelager). Der Feldhauptmann steigt nicht auf. Die KI-Heere sammeln ebenso Erfahrung.`,
    `<b>Merkmale:</b> ${Object.values(MERK)
      .map(m => `${m.n} (${m.d}${m.rk ? ', ab Held' : ''})`)
      .join('; ')}.`
  ]);
