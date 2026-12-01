/* Autobattler · Ereignisse zwischen den Schlachten (Florens, 1.12.; für 0.20)
   Zu Beginn einer Runde (ab Runde 2, nur Einzelspiel) zieht der Feldzug mit EVQ.p ein Ereignis: eine Karte mit zwei
   oder drei Wahlmöglichkeiten. Was passt, hängt vom Ausgang der letzten Schlacht ab (EVT[..].when).
   Wirkungen „für die nächste Schlacht“ stehen am Regiment (u.ev = { atk, ld, hpP }) – auch an den Regimentern des
   nächsten Gegners – und gelten nur in der nächsten Schlacht (bu wird umhüllt, nach der Schlacht gelöscht).
   Neues Ereignis: Eintrag in EVT mit
     n     Titel, t  (E) → Text, when  'win' | 'loss' | 'any', ok? (E) → darf es kommen,
     prep? (E) → Werte für diese Karte festlegen (in E; E wird gespeichert),
     o     Liste der Wahlmöglichkeiten { n, d: (E) → Text, ok?: (E) → wählbar, go: (E) → Meldung }. */

const EVQ = { p: 0.45, ai: 0.5 };

/* ── Helfer ── */
const evStone = k => S.stash.map((s, i) => [s, i]).filter(([s]) => s.type === 'st' && s.k === k),
  /* einen Stein der Sorte k abgeben (den schlechtesten) */
  evPay = k => {
    const L = evStone(k).sort((a, b) => stQ(a[0]) - stQ(b[0]));
    if (!L.length) return false;
    S.stash.splice(L[0][1], 1);
    return true;
  },
  /* n Rohstoffe abgeben: die häufigste Sorte zuerst, jeweils der schlechteste */
  evPayAny = n => {
    for (let i = 0; i < n; i++) {
      const raw = S.stash.map((s, j) => [s, j]).filter(([s]) => s.type === 'st' && RES[s.k] && !RES[s.k].el);
      if (!raw.length) return false;
      const cnt = {};
      raw.forEach(([s]) => (cnt[s.k] = (cnt[s.k] || 0) + 1));
      raw.sort((a, b) => cnt[b[0].k] - cnt[a[0].k] || stQ(a[0]) - stQ(b[0]));
      S.stash.splice(raw[0][1], 1);
    }
    return true;
  },
  evRawN = () => S.stash.filter(s => s.type === 'st' && RES[s.k] && !RES[s.k].el).length,
  evGain = n => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const k = typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)];
      S.stash.push({ type: 'st', k, q: 1 });
      L.push(RES[k].n);
    }
    return L.join(' und ');
  },
  evRegs = () => S.units.filter(u => !U[u.t].king),
  evVal = u => (U[u.t].val || 1) * (u.s || 1),
  /* Wirkung für die nächste Schlacht an ein Regiment heften */
  evAdd = (u, k, v) => {
    u.ev = u.ev || {};
    u.ev[k] = (u.ev[k] || 0) + v;
  },
  evFoe = () => (S.opp && S.opp.units ? S.opp.units.filter(u => U[u.t] && !U[u.t].king) : []),
  /* einfachstes Regiment eines Volks (Stufe 1, kein Sonderfall) – für Miliz und Überläufer */
  evBasic = f =>
    Object.keys(U)
      .filter(t => U[t].fac === f && (U[t].tier || 1) === 1 && !U[t].rare && !U[t].king && !U[t].cre && !U[t].free && U[t].hp)
      .sort((a, b) => (U[a].val || 0) - (U[b].val || 0))[0] || '',
  /* ein gewöhnlicher Gegenstand für ein Regiment (Waffe, Rüstung, Banner) */
  evRel = () => {
    const L = Object.keys(RELI).filter(r => ['w', 'r', 'b'].includes(slotOf(r)) && !RELI[r].leg && !RELI[r].alc && RS[r]);
    return L.length ? L[rnd(L.length)] : '';
  };

/* ── Die Karten ── */
const EVT = {
  seuche: {
    n: 'Seuche im Lager',
    when: 'any',
    ok: () => evRegs().length > 0,
    prep: E => (E.u = evRegs()[rnd(evRegs().length)].uid),
    t: E => `Fieber geht um. Die ${U[(S.units.find(u => u.uid === E.u) || {}).t || 'KNG'].n} liegen krank in den Zelten.`,
    o: [
      { n: 'Heilen', d: () => 'Gib 1 Kräuter ab.', ok: () => evStone('u').length > 0, go: () => (evPay('u'), 'Die Kräuter wirken, alle sind wieder auf den Beinen.') },
      {
        n: 'Abwarten',
        d: () => 'Das Regiment kämpft in der nächsten Schlacht mit 20 % weniger LP.',
        go: E => {
          const u = S.units.find(x => x.uid === E.u);
          if (u) evAdd(u, 'hpP', -20);
          return `${u ? U[u.t].n : 'Das Regiment'}: −20 % LP in der nächsten Schlacht.`;
        }
      }
    ]
  },
  deserteure: {
    n: 'Deserteure',
    when: 'loss',
    ok: () => evRegs().length > 3,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(a) - evVal(b))[0].uid),
    t: E => `Nach der Niederlage murren die ${U[(S.units.find(u => u.uid === E.u) || {}).t || 'KNG'].n}. Ohne Sold ziehen sie heim.`,
    o: [
      { n: 'Sold zahlen', d: () => 'Gib 1 Silber ab.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), 'Der Sold ist gezahlt, sie bleiben.') },
      {
        n: 'Ziehen lassen',
        d: () => 'Das Regiment verlässt das Heer (sein Charakter und seine Ausrüstung bleiben).',
        go: E => {
          const u = S.units.find(x => x.uid === E.u);
          if (!u) return '';
          if (u.ch) S.chr.push(u.ch);
          Object.values(u.eq || {}).forEach(e => e && e.r && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
          S.units = S.units.filter(x => x !== u);
          return `Die ${U[u.t].n} sind fort.`;
        }
      }
    ]
  },
  fest: {
    n: 'Siegesfest',
    when: 'win',
    t: () => 'Das Heer feiert den Sieg. Die Fässer sind fast leer.',
    o: [
      { n: 'Weiterfeiern', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evRegs().forEach(u => evAdd(u, 'ld', 1)), 'Mit hoch erhobenen Köpfen ziehen sie weiter: +1 Mut.') },
      { n: 'Beute verteilen', d: () => 'Zwei zufällige Rohstoffe.', go: () => `Aus der Beute: ${evGain(2)}.` }
    ]
  },
  omen: {
    n: 'Ein Omen',
    when: 'any',
    ok: () => evRegs().length > 0,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(b) - evVal(a))[0].uid),
    t: () => 'Ein Komet steht über dem Lager. Die Seherin deutet ihn.',
    o: [
      {
        n: 'Segen erbitten',
        d: E => `${U[(S.units.find(u => u.uid === E.u) || {}).t || 'KNG'].n}: +1 Angriff in der nächsten Schlacht.`,
        go: E => {
          const u = S.units.find(x => x.uid === E.u);
          if (u) evAdd(u, 'atk', 1);
          return 'Der Segen liegt auf ihnen: +1 Angriff.';
        }
      },
      {
        n: 'Den Splitter suchen',
        d: () => 'Ein Element-Stein (Güte 2).',
        go: () => {
          const k = ESK[rnd(ESK.length)];
          S.stash.push({ type: 'st', k, q: 2 });
          return `Im Krater liegt ${stName({ type: 'st', k, q: 2 })}.`;
        }
      }
    ]
  },
  fluechtlinge: {
    n: 'Flüchtlinge',
    when: 'any',
    ok: () => !!evBasic(S.fac),
    t: () => 'Bauern aus einem verbrannten Dorf bitten um Schutz.',
    o: [
      {
        n: 'Aufnehmen',
        d: () => `Ein Regiment ${U[evBasic(S.fac)].n} kommt in die Reserve.`,
        go: () => {
          const t = evBasic(S.fac);
          S.units.push(mk(t));
          return `${U[t].n} stehen jetzt in deiner Reserve.`;
        }
      },
      { n: 'Weiterschicken', d: () => 'Sie lassen dir zum Dank einen Rohstoff da.', go: () => `Zum Dank: ${evGain(1)}.` }
    ]
  },
  grab: {
    n: 'Ehrengrab',
    when: 'loss',
    t: () => 'Die Gefallenen liegen noch auf dem Feld.',
    o: [
      { n: 'Bestatten', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evRegs().forEach(u => evAdd(u, 'ld', 1)), 'Die Toten sind geehrt: +1 Mut.') },
      {
        n: 'Plündern',
        d: () => 'Ein Gegenstand, aber alle Regimenter −1 Mut in der nächsten Schlacht.',
        ok: () => !!evRel(),
        go: () => {
          const r = evRel();
          S.stash.push({ type: 'rel', r, q: 2 });
          evRegs().forEach(u => evAdd(u, 'ld', -1));
          return `Gefunden: ${RELI[r].n}. Die Truppe murrt: −1 Mut.`;
        }
      }
    ]
  },
  bote: {
    n: 'Fremder Bote',
    when: 'any',
    ok: () => evFoe().length > 0,
    t: () => `Ein Bote des nächsten Gegners (${S.opp ? S.opp.n : 'Feind'}) fordert Tribut.`,
    o: [
      {
        n: 'Zahlen',
        d: () => 'Gib 2 Rohstoffe ab. Der Gegner zieht siegessicher heran: −1 Mut für alle seine Regimenter.',
        ok: () => evRawN() >= 2,
        go: () => (evPayAny(2), evFoe().forEach(u => evAdd(u, 'ld', -1)), 'Der Tribut ist gezahlt. Der Gegner wird nachlässig: −1 Mut.')
      },
      { n: 'Ablehnen', d: () => 'Der Gegner kommt mit Wut: +1 Angriff für alle seine Regimenter.', go: () => (evFoe().forEach(u => evAdd(u, 'atk', 1)), 'Der Bote reitet zornig davon. Der Gegner kommt mit Wut: +1 Angriff.') }
    ]
  },
  duell: {
    n: 'Duell der Champions',
    when: 'any',
    ok: () => evFoe().length > 0 && S.units.some(u => u.ch && !CHR[u.ch.c].free),
    prep: E => {
      const L = S.units.filter(u => u.ch && !CHR[u.ch.c].free);
      E.u = L.sort((a, b) => champOf(b.ch).atk - champOf(a.ch).atk)[0].uid;
    },
    t: E => {
      const u = S.units.find(x => x.uid === E.u);
      return `Der Gegner fordert einen Zweikampf vor der Schlacht. ${u ? CHR[u.ch.c].n : 'Dein Held'} könnte antreten.`;
    },
    o: [
      {
        n: 'Antreten',
        d: () => 'Sieg (je nach Stärke deines Helden): Gegner −1 Mut. Niederlage: sein Regiment −15 % LP.',
        go: E => {
          const u = S.units.find(x => x.uid === E.u);
          if (!u || !u.ch) return '';
          const H = champOf(u.ch),
            p = Math.max(0.25, Math.min(0.8, 0.35 + H.atk * 0.03));
          if (Math.random() < p) {
            evFoe().forEach(f => evAdd(f, 'ld', -1));
            return `${CHR[u.ch.c].n} siegt! Der Gegner verliert den Mut: −1 Mut.`;
          }
          evAdd(u, 'hpP', -15);
          return `${CHR[u.ch.c].n} unterliegt. Die ${U[u.t].n} kämpfen mit −15 % LP.`;
        }
      },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Ihr lasst den Herold stehen.' }
    ]
  },
  haendler: {
    n: 'Wanderhändler',
    when: 'any',
    ok: () => evRawN() >= 2,
    prep: E => {
      const have = {};
      S.stash.forEach(s => s.type === 'st' && RES[s.k] && !RES[s.k].el && (have[s.k] = (have[s.k] || 0) + 1));
      const miss = RK.filter(k => !have[k]);
      E.k = miss.length ? miss[rnd(miss.length)] : RK[rnd(RK.length)];
      E.r = evRel();
    },
    t: () => 'Ein Händler mit schwer beladenem Maultier kreuzt euren Weg.',
    o: [
      {
        n: 'Tauschen',
        d: E => `2 Rohstoffe (die häufigsten) gegen 1 ${RES[E.k].n} der Güte 2.`,
        ok: () => evRawN() >= 2,
        go: E => (evPayAny(2), S.stash.push({ type: 'st', k: E.k, q: 2 }), `Getauscht: ${stName({ type: 'st', k: E.k, q: 2 })}.`)
      },
      {
        n: 'Kaufen',
        d: E => (E.r ? `${RELI[E.r].n} für 3 Rohstoffe.` : 'Nichts mehr da.'),
        ok: E => !!E.r && evRawN() >= 3,
        go: E => (evPayAny(3), S.stash.push({ type: 'rel', r: E.r, q: 2 }), `Gekauft: ${RELI[E.r].n}. Anlegen im Reiter „Ausrüsten“.`)
      },
      { n: 'Weiterziehen', d: () => 'Nichts geschieht.', go: () => 'Der Händler zieht weiter.' }
    ]
  },
  schmied: {
    n: 'Wanderschmied',
    when: 'any',
    ok: () => !!evSmithT(),
    t: () => 'Ein Schmied bietet an, eine Klinge oder Rüstung nachzuschmieden.',
    o: [
      {
        n: 'Nachschmieden',
        d: () => {
          const T = evSmithT();
          return T ? `${RELI[T.e.r].n} (${T.w}) wird um eine Güte besser. Kosten: 1 Eisen.` : '';
        },
        ok: () => !!evSmithT() && evStone('e').length > 0,
        go: () => {
          const T = evSmithT();
          evPay('e');
          T.e.q = (T.e.q || 2) + 1;
          return `${RELI[T.e.r].n} ist jetzt Güte ${T.e.q}.`;
        }
      },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Der Schmied zieht weiter.' }
    ]
  },
  gefangene: {
    n: 'Gefangene',
    when: 'win',
    ok: () => !!(S.evLast && S.evLast.fac),
    t: E => `Nach dem Sieg sitzen Gefangene aus dem Heer der ${FAC[E.f] ? FAC[E.f].n : 'Feinde'} im Lager.`,
    prep: E => (E.f = S.evLast.fac),
    o: [
      { n: 'Freilassen', d: () => 'Großmut stärkt die eigenen Reihen: alle +1 Mut in der nächsten Schlacht.', go: () => (evRegs().forEach(u => evAdd(u, 'ld', 1)), 'Die Gefangenen ziehen ab. Deine Truppe ist stolz: +1 Mut.') },
      { n: 'Lösegeld', d: () => 'Zwei Rohstoffe.', go: () => `Lösegeld: ${evGain(2)}.` },
      {
        n: 'Anwerben',
        d: E => (evBasic(E.f) ? `Ein Regiment ${U[evBasic(E.f)].n} (fremdes Volk) läuft zu dir über.` : ''),
        ok: E => !!evBasic(E.f),
        go: E => {
          const t = evBasic(E.f);
          S.units.push(mk(t));
          return `${U[t].n} kämpfen jetzt für dich (Reserve).`;
        }
      }
    ]
  }
};
/* bestes Stück für den Schmied: angelegte Waffe oder Rüstung mit Güte unter 6 */
function evSmithT() {
  let best = null;
  S.units.forEach(u =>
    Object.entries(u.eq || {}).forEach(([w, e]) => {
      if (e && e.r && ['w', 'r'].includes(w) && (e.q || 2) < 6 && (!best || (e.q || 2) < (best.e.q || 2))) best = { e, w: U[u.t].n };
    })
  );
  return best;
}

/* ── Ablauf ── */
function evDraw(out) {
  const L = Object.keys(EVT).filter(k => {
    const E = EVT[k];
    return (E.when === 'any' || E.when === out) && (!E.ok || E.ok({})) && !(S.evSeen || []).slice(-3).includes(k);
  });
  if (!L.length) return null;
  const id = L[rnd(L.length)],
    E = { id };
  if (EVT[id].prep) EVT[id].prep(E);
  return E;
}
/* nach der Schlacht: Ausgang merken, Wirkungen „für die nächste Schlacht“ löschen */
hookOn('battle', r => {
  if (!S || S.mp || !S.fac || !r) return;
  S.evLast = { out: r.out === 'win' ? 'win' : 'loss', fac: S.opp ? S.opp.fac : '' };
  [...S.units, ...evFoe()].forEach(u => delete u.ev);
});
/* neue Runde: vielleicht ein Ereignis; die KI-Heere bekommen zum Ausgleich ab und zu einen Rohstoff */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || S.round < 2 || S.evt) return;
  if (Math.random() >= EVQ.p) return;
  const E = evDraw(S.evLast ? S.evLast.out : 'any');
  if (!E) return;
  S.evt = E;
  (S.ai || []).forEach(ai => {
    if (Math.random() < EVQ.ai) ai.stash.push({ type: 'st', k: typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)], q: 1 });
  });
});
hookOn('newRun', () => {
  S.evt = null;
  S.evLast = null;
  S.evSeen = [];
});
regAct({
  evtPick: v => {
    const E = S.evt;
    if (!E || !EVT[E.id]) return;
    const o = EVT[E.id].o[+v];
    if (!o || (o.ok && !o.ok(E))) return;
    const m = o.go(E);
    S.evSeen = [...(S.evSeen || []), E.id].slice(-6);
    S.evt = null;
    S.msg = `<b>${EVT[E.id].n}:</b> ${m}`;
  }
});

/* ── Wirkung in der Schlacht: bu (21-combat) umhüllt ── */
{
  const bu0 = bu;
  bu = function (u, side, bn) {
    const b = bu0(u, side, bn),
      e = u && u.ev;
    if (!e) return b;
    if (e.atk) b.atk = Math.max(1, b.atk + e.atk);
    if (e.ld && b.ld) b.ld = Math.max(1, b.ld + e.ld);
    if (e.hpP) b.hp = b.max = Math.max(1, Math.round(b.hp * (1 + e.hpP / 100)));
    return b;
  };
}
/* Text für Karten und Listen: was ein Regiment in der nächsten Schlacht mitnimmt */
const evTag = u =>
  u && u.ev
    ? [u.ev.atk ? `${u.ev.atk > 0 ? '+' : ''}${u.ev.atk} Angriff` : '', u.ev.ld ? `${u.ev.ld > 0 ? '+' : ''}${u.ev.ld} Mut` : '', u.ev.hpP ? `${u.ev.hpP > 0 ? '+' : ''}${u.ev.hpP} % LP` : '']
        .filter(Boolean)
        .join(', ')
    : '';

/* ── Fenster (eigener Behälter #evtM, wird beim ersten Zeichnen angelegt) ── */
function evtModal() {
  const E = S.evt,
    T = E && EVT[E.id];
  if (!T) return '';
  const opts = T.o
    .map((o, i) => {
      const ok = !o.ok || o.ok(E);
      return `<button class="btn${i === 0 && ok ? ' pri' : ''} evo" data-a="evtPick" data-v="${i}"${ok ? '' : ' disabled'}><b>${o.n}</b><small>${o.d(E)}</small></button>`;
    })
    .join('');
  return `<div class="smin rwin evw"><p class="rkick">Ereignis</p><h2>${T.n}</h2><p class="evt">${T.t(E)}</p><div class="evos">${opts}</div></div>`;
}
const evtShow = () => !!(S && S.evt && S.phase === 'build' && !(typeof heroShow === 'function' && heroShow()));
hookOn('render', () => {
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  let M = document.getElementById('evtM');
  if (!M) {
    const ref = document.getElementById('heroM') || document.getElementById('rareM');
    if (!ref || !ref.parentNode || !document.createElement) return;
    M = document.createElement('div');
    M.id = 'evtM';
    M.className = 'rep';
    M.setAttribute('role', 'dialog');
    M.setAttribute('aria-label', 'Ereignis');
    ref.parentNode.insertBefore(M, ref);
  }
  const on = evtShow();
  M.innerHTML = on ? evtModal() : '';
  M.classList.toggle('on', on);
});

/* Regeltext (43-rules, über evRules) */
const evRules = ul =>
  ul([
    `<b>Ereignisse:</b> Zu Beginn einer Runde (ab der zweiten) kommt mit ${Math.round(EVQ.p * 100)} % ein Ereignis – eine Karte mit zwei oder drei Wahlmöglichkeiten. Welche kommen, hängt vom Ausgang der letzten Schlacht ab. Dieselbe Karte kommt nicht dreimal hintereinander.`,
    `Die Karten: ${Object.values(EVT)
      .map(E => E.n)
      .join(', ')}.`,
    `Wirkungen „in der nächsten Schlacht“ (Angriff, Mut, LP) gelten nur für die eine Schlacht – auch, wenn sie den Gegner treffen. Zum Ausgleich bekommen die KI-Heere ab und zu einen Rohstoff. Im Mehrspieler gibt es keine Ereignisse.`
  ]);
