/* Autobattler · Erfahrung der Charaktere: Aufstieg und Merkmale (Florens, 3.12.2026, Multiple-Choice „Merkmal wählen“).
   Charaktere sammeln Erfahrung (ch.xp): je Schlacht, in der ihr Regiment auf dem Feld stand (General: immer),
   MKQ.xpB Punkte, bei einem Sieg MKQ.xpW mehr. Bei MKQ.rank Punkten steigen sie einen Rang auf und wählen eines von
   drei Merkmalen (ch.mkOff = Angebot, ch.mk = gewählte). Die Werte kommen weiter aus der Güte (CHLV bleibt);
   Merkmale wirken zusätzlich über chFx (Regiment bzw. Umkreis) oder auf den Feldzug (Werber, Plünderer).
   Die KI-Heere sammeln ebenso Erfahrung und wählen sofort. Der Feldhauptmann (frei) steigt nicht auf. Nur Einzelspiel.
   Neues Merkmal: Eintrag in MERK ({ n, d, fx | eco, rk: Mindestrang des Charakters, ok(ch): nur wenn … }). */
const MKQ = { xpB: 1, xpW: 1, rank: [3, 7, 12, 18], rekW: 20, volk: 0.5 },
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
    pluenderer: { n: 'Plünderer', d: 'nach jedem Sieg 1 Rohstoff (Güte 2)', eco: 'roh' },
    /* ── Merkmale je Volk (nur Charaktere dieses Volkes; eines davon kommt oft ins Angebot) ── */
    ba_blut: { fac: 'ba', n: 'Blutrausch', d: 'Regiment: Hetzjagd +2 gegen Verwundete', fx: { tr: { hunt: 2 } } },
    ba_sippe: { fac: 'ba', n: 'Sippenruf', d: 'nach jedem Sieg +15 Rekruten', eco: 'winRek', v: 15, ok: () => typeof rekOn === 'function' && rekOn() },
    de_klinge: { fac: 'de', n: 'Schattenklinge', d: 'Regiment: 10 % Krit', fx: { tr: { crit: 0.1 } } },
    de_jagd: { fac: 'de', n: 'Sklavenjäger', d: 'nach jedem Sieg 10 % der gefallenen Gegner als Rekruten', eco: 'preyRek', v: 0.1, ok: () => typeof rekOn === 'function' && rekOn() },
    zw_groll: { fac: 'zw', n: 'Ahnengroll', d: 'Regiment: standfest, +1 Mut', fx: { tr: { steady: 1 }, ld: 1 } },
    zw_rune: { fac: 'zw', n: 'Runenschmied', d: 'nach jedem Sieg 1 Eisen oder Stein (Güte 3)', eco: 'winRaw', v: ['e', 't'] },
    or_waaagh: { fac: 'or', n: 'Kriegsgebrüll', d: 'Regiment: Grauen – Getroffene müssen eine Mutprobe bestehen', fx: { tr: { dread: 1 } } },
    or_beute: { fac: 'or', n: 'Beutemacher', d: 'nach jedem Sieg 1 Gegenstand (Güte 2, jedes 3. Mal)', eco: 'winRel', v: 1 / 3 },
    he_licht: { fac: 'he', n: 'Lichtgesegnet', d: 'Regiment: Gleißen – feindlicher Fernkampf −2 Angriff', fx: { tr: { glare: 1 } } },
    he_schild: { fac: 'he', n: 'Sonnenschild', d: 'Regiment: der erste Treffer verpufft', fx: { tr: { shield: 1 } } },
    gr_tot: { fac: 'gr', n: 'Totenhüter', d: 'nach jeder Schlacht kehren 10 % der eigenen Gefallenen als Rekruten zurück', eco: 'ownRek', v: 0.1, ok: () => typeof rekOn === 'function' && rekOn() },
    gr_wurzel: { fac: 'gr', n: 'Wurzelgriff', d: 'Regiment: Treffer fesseln das Ziel 2 s', fx: { tr: { root: 1 } } },
    mb_fieber: { fac: 'mb', n: 'Fieberfürst', d: 'Regiment: Seuche 1', fx: { tr: { plague: 1 } } },
    mb_brut: { fac: 'mb', n: 'Brutmutter', d: '+15 Rekruten je Runde', eco: 'roundRek', v: 15, ok: () => typeof rekOn === 'function' && rekOn() },
    /* Feldzug-Merkmale ohne Rekruten (Florens, 3.12., 09:43): je Volk eines, das immer geht */
    ba_troph: { fac: 'ba', n: 'Trophäenjäger', d: 'nach jedem Sieg 1 Knochen oder Leder (Güte 3)', eco: 'winRaw', v: ['c', 'l'] },
    de_schatten: { fac: 'de', n: 'Schattenhändlerin', d: 'nach jedem Sieg 1 Dunkelheit-Grundstein (Güte 2)', eco: 'winEl', v: 'D' },
    he_stern: { fac: 'he', n: 'Sternenkundig', d: 'nach jedem Sieg wird der beste Kristall oder Arkan im Lager eine Güte besser', eco: 'raise', v: ['k', 'a'] },
    gr_moder: { fac: 'gr', n: 'Moderschoß', d: 'nach jedem Sieg 1 Erde-Grundstein (Güte 2)', eco: 'winEl', v: 'R' },
    mb_laich: { fac: 'mb', n: 'Laichpfuhl', d: 'nach jedem Sieg 1 Wasser-Grundstein (Güte 2)', eco: 'winEl', v: 'I' }
  };
FXN.ld = v => `+${v} Mut`;
const mkOn = () => !!S && !S.mp,
  /* Rang aus Erfahrung (0–4) */
  mkRank = ch => MKQ.rank.filter(x => (ch.xp || 0) >= x).length,
  mkCan = ch => !!CHR[ch.c] && !CHR[ch.c].free,
  /* drei Merkmale zur Wahl: passende, noch nicht gewählte, zufällig */
  mkRoll = ch => {
    const L = Object.keys(MERK).filter(
        k => !(ch.mk || []).includes(k) && (MERK[k].rk || 0) <= CHR[ch.c].rk && (!MERK[k].fac || MERK[k].fac === CHR[ch.c].fac) && (!MERK[k].ok || MERK[k].ok(ch))
      ),
      sh = A => A.sort(() => Math.random() - 0.5),
      vk = sh(L.filter(k => MERK[k].fac)),
      gk = sh(L.filter(k => !MERK[k].fac));
    /* in der Hälfte der Angebote steht ein Merkmal des eigenen Volkes vorn */
    return (vk.length && Math.random() < MKQ.volk ? [vk[0], ...sh([...vk.slice(1), ...gk])] : sh([...vk, ...gk])).slice(0, 3);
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
    for (const k of ch.mk || [])
      for (const [x, v] of Object.entries((MERK[k] && MERK[k].fx) || {}))
        F[x] = typeof v === 'number' ? (F[x] || 0) + v : v && typeof v === 'object' ? { ...(F[x] || {}), ...v } : v;
    return F;
  };
}
/* alle Charaktere eines Heeres (Spieler: Stab und Regimenter) */
const mkChs = h => (h === S ? allCh() : [...(h.chr || []), ...(h.units || []).filter(u => u.ch).map(u => u.ch)]);
/* Feldzug-Merkmale nach einer Schlacht: h = Heer, win, own/foe = eigene bzw. feindliche Gefallene. Rückgabe: Texte */
function mkEco(h, win, own, foe) {
  const chs = mkChs(h),
    rk = typeof rekOn === 'function' && rekOn(),
    T = [],
    stone = (k, q) => (h === S ? (S.stash.push({ type: 'st', k, q }), stName({ type: 'st', k, q })) : (h.stash && h.stash.push({ type: 'st', k, q }), ''));
  for (const ch of chs)
    for (const k of ch.mk || []) {
      const M = MERK[k];
      if (!M || !M.eco) continue;
      if (M.eco === 'ownRek' && rk) {
        const n = Math.round(own * M.v);
        if (n) (h.rek = (h.rek || 0) + n), T.push(`${M.n}: +${n} Rekruten`);
      }
      if (!win) continue;
      if (M.eco === 'roh') T.push(`${M.n}: ${stone(rollRK(), 2)}`);
      else if (M.eco === 'winRaw') T.push(`${M.n}: ${stone(M.v[rnd(M.v.length)], 3)}`);
      else if (M.eco === 'winEl') T.push(`${M.n}: ${stone(M.v, 2)}`);
      else if (M.eco === 'raise') {
        /* bester Stein der Sorten im Lager eine Güte besser (Rohstoffe höchstens 6) */
        const L = (h === S ? S.stash : h.stash || []).filter(st => st.type === 'st' && M.v.includes(st.k) && stQ(st) < 6).sort((a, b) => stQ(b) - stQ(a));
        if (L.length) {
          L[0].q = stQ(L[0]) + 1;
          if (h === S) T.push(`${M.n}: ${stName(L[0])}`);
        }
      }
      else if (M.eco === 'winRek' && rk) (h.rek = (h.rek || 0) + M.v), T.push(`${M.n}: +${M.v} Rekruten`);
      else if (M.eco === 'preyRek' && rk) {
        const n = Math.round(foe * M.v);
        if (n) (h.rek = (h.rek || 0) + n), T.push(`${M.n}: +${n} Rekruten`);
      } else if (M.eco === 'winRel' && Math.random() < M.v) {
        const r = evRel('', 2);
        if (r && h === S) S.stash.push({ type: 'rel', r, q: 2 }), T.push(`${M.n}: ${RELI[r].n}`);
        else if (r) (h.rels = h.rels || []).push(r);
      }
    }
  return T.filter(t => !/: $/.test(t));
}
/* Gefallene je Seite aus casU */
const mkDead = cas => {
  const d = [0, 0];
  (cas || []).forEach(([s, , n]) => (d[s] += n));
  return d;
};
hookOn('battle', r => {
  if (!mkOn() || !r || S.mkR === S.round) return;
  S.mkR = S.round;
  const win = r.out === 'win',
    D = mkDead(r.casU),
    up = mkAfter(mkInBattle(S.units, S.chr), win, false);
  if (S.opp) {
    mkAfter(mkInBattle(S.opp.units || [], S.opp.chr, S.opp.army), r.out === 'loss', true);
    mkEco(S.opp, r.out === 'loss', D[1], D[0]);
  }
  const eco = mkEco(S, win, D[0], D[1]);
  S.mkMsg = [up.length ? `<b>Aufstieg:</b> ${up.map(ch => `${CHR[ch.c].n} (Rang ${MKRN[mkRank(ch)]})`).join(', ')} – Merkmal im Armeelager wählen.` : '', eco.length ? eco.join(' · ') + '.' : ''].filter(Boolean).join(' ');
});
hookOn('duel', (a, b, z) => {
  if (!mkOn()) return;
  const D = mkDead(z.cas);
  mkAfter(mkInBattle(a.units || [], a.chr, a.army), z.out === 'win', true);
  mkAfter(mkInBattle(b.units || [], b.chr, b.army), z.out === 'loss', true);
  mkEco(a, z.out === 'win', D[0], D[1]);
  mkEco(b, z.out === 'loss', D[1], D[0]);
});
hookOn('round', () => {
  if (!mkOn() || !S.fac) return;
  /* Werber und Brutmutter: Rekruten je Runde (nur mit der Spieloption Rekruten); auch für die KI */
  if (S.round > 1 && typeof rekOn === 'function' && rekOn())
    for (const h of [S, ...(S.ai || [])]) {
      const chs = mkChs(h),
        n = mkCount(chs, 'werber') * MKQ.rekW + chs.reduce((a, ch) => a + (ch.mk || []).filter(k => MERK[k] && MERK[k].eco === 'roundRek').reduce((x, k) => x + MERK[k].v, 0), 0);
      if (n) h.rek = (h.rek || 0) + n;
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
/* Merkmale mit Rekruten nur nennen, wenn es die Spieloption gibt (33-rekruten.js kann zurückgehalten sein) */
const mkRekShow = m => typeof REKO !== 'undefined' || !/rek/i.test(m.eco || '');
const mkRules = ul =>
  ul([
    `<b>Erfahrung:</b> Charaktere sammeln Erfahrung – ${MKQ.xpB} Punkt je Schlacht, in der ihr Regiment auf dem Feld stand (der General immer), ${MKQ.xpW} mehr bei einem Sieg. Bei ${MKQ.rank.join(', ')} Punkten steigen sie einen Rang auf und wählen eines von drei Merkmalen (im Armeelager). Der Feldhauptmann steigt nicht auf. Die KI-Heere sammeln ebenso Erfahrung.`,
    `<b>Merkmale:</b> ${Object.values(MERK)
      .filter(m => !m.fac && mkRekShow(m))
      .map(m => `${m.n} (${m.d}${m.rk ? ', ab Held' : ''})`)
      .join('; ')}.`,
    `<b>Merkmale der Völker</b> (nur für Charaktere dieses Volkes; in jedem zweiten Angebot steht eines vorn): ${FK.filter(f => Object.values(MERK).some(m => m.fac === f))
      .map(f => `${FAC[f].n}: ${Object.values(MERK).filter(m => m.fac === f).filter(mkRekShow).map(m => `${m.n} (${m.d})`).join(', ')}`)
      .join('; ')}.${typeof REKO !== 'undefined' ? ' Merkmale mit Rekruten gibt es nur mit der Spieloption Rekruten.' : ''}`
  ]);
