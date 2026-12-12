/* Autobattler · Fünf neue benannte Helden, alle Wanderer (Florens 5.12., Ideenliste Prio 14 – 10:01 „Neue Helden“,
   10:53/11:42 „Der Iltis, ein Zwergen-Ranger“, „Raffax ist ein Wanderer“; MC 6.12.: Leopold Wanderer, „Es sind
   Wanderer“, Gurkolf „kleine Eigenheit“). Wanderer dienen jedem Volk (hf '*'), je einmal im Feldzug; gefunden werden
   sie wie die übrigen Helden (33-heroes.js: Draft-Pack, Anwerben, nach Siegen, besondere Orte).
   Octave, das Wunderkind (12.12.): Daten hier, Fähigkeiten in 33-held-wunderkind.js.
   HELDW  – die Helden (Aufbau wie HERO in 33-heroes.js), HELDW_PIX – ihre Porträts (CPX_HERO, 40-chrpix.js)
   GURK   – Gurkolfs Eigenheit in der Schlacht: alle GURK.cd Sekunden hat er mit GURK.p eine eigene Idee – meist ein
            zufälliger Zauber (Glück), manchmal steht sein Regiment verwirrt still (Pech).
   NAMEN_FEST – alle Namen, die Florens vorgegeben hat (10:05: „Alle meine reingegebenen Namen so behandeln“): sie
            gehören festen Personen und kommen in keiner Zufallsliste vor (Test t_helden_wanderer). */
const HELDW = {
  wPL: { hf: '*', rk: 2, n: 'Pierre Le Grand', ti: 'Duellist, Halbling unter Barbaren', ic: 'ic-HE', fx: { atk: 2, ini: 2, tr: { crit: 0.25 } }, art: ['xPL', 'Degen des Großen', { atk: 2, ini: 2 }, null, 'LI', '#e8c27a'], lore: 'Er ist halb so groß wie seine Gegner und doppelt so schnell. Wer über seinen Namen lacht, lacht nicht lange.' },
  wLR: { hf: '*', rk: 2, n: 'Leopold Ranke', ti: 'Lichtmagier', ic: 'ic-MA', fx: { bolt: 2, tr: { holy: 1, glare: 1 } }, art: ['xLR', 'Bannsiegel', { hp: 6, ini: 1 }, null, 'MA', '#fff3b0'], lore: 'Man sagt, er habe allein einen großen Dämon gebannt. Er selbst sagt dazu nur: „Man sagt viel.“' },
  wRS: { hf: '*', rk: 2, n: 'Raffax Schädelspalter', ti: 'wandernder Zwerg', ic: 'ic-HE', fx: { atk: 3, tr: { crush: 1 } }, art: ['xRS', 'Schädelspalter', { atk: 4 }, null, 'LI', '#c06040'], lore: 'Sein Name ist kein Spitzname. Er ist eine Berufsbezeichnung.' },
  wGU: { hf: '*', rk: 2, n: 'Gurkolf', ti: 'Goblin-Schamane mit eigenen Ideen', ic: 'ic-MA', fx: { bolt: 2, ini: 1 }, art: ['xGU', 'Pilzstab', { ini: 2, hp: 4 }, null, 'MA', '#8ac040'], lore: 'Er hat zu jedem Problem eine Lösung. Leider selten die, um die man ihn gebeten hat.' },
  /* Océane (Florens 6.12., 08:44: „Eine Orkin, bekannt als ‚der Panzer‘. Unaufhaltsam.“; Auswahl: Wanderer; flieht nie,
     bricht durch Linien, schwere Rüstung, Gelände hält sie nicht auf). Orks sind in Florens' Welt feudale Ritter. */
  wOC: { hf: '*', rk: 2, n: 'Océane', ti: 'Orkin, „der Panzer“', ic: 'ic-HE', fx: { arm: 3, atk: 1, tr: { unbr: 1, steady: 1, push: 1, impact: 1, tread: 1 } }, art: ['xOC', 'Bollwerk', { arm: 3, hp: 6 }, null, 'AR', '#7a8a6a'], lore: 'Man nennt sie „der Panzer“. Nicht wegen der Rüstung – sondern weil noch nie etwas sie aufgehalten hat.' },
  wIL: { hf: '*', rk: 2, n: 'Der Iltis', ti: 'Zwergen-Ranger', ic: 'u-hood', fx: { atk: 1, ini: 2, vis: 2, tr: { hunt: 1 } }, art: ['xIL', 'Mantel aus Iltisfell', { ini: 2, hp: 4 }, null, 'GE', '#8a6a4a'], lore: 'Niemand hat ihn je kommen sehen. Er ist einfach da – meist hinter dem Feind.' },
  /* Octave (Florens 12.12., 12:41: „ein neuer Wanderer, Octave, das Wunderkind“; Porträt aus Midjourney): junger Magier.
     Schaut jeden Zauber ab, den er in der Schlacht sieht, und lernt doppelt so schnell (33-held-wunderkind.js). */
  wOT: { hf: '*', rk: 2, n: 'Octave', ti: 'das Wunderkind', ic: 'ic-MA', fx: { bolt: 1, ini: 1, tr: { mimic: 1 } }, art: ['xOT', 'Lehrlingsstab', { ini: 2, hp: 4 }, null, 'MA', '#4ac070'], lore: 'Er hat jeden Zauber, den er je gesehen hat, beim ersten Versuch nachgemacht. Den Hut seines Lehrmeisters trägt er, bis er hineinwächst.' }
};
/* Fähigkeiten der Artefakte (HART, 33-held-art.js) – nie die eigene des Helden, Krit nur auf Waffen */
const HELDW_ART = {
  xPL: { dodge: 0.2 } /* Degen des Großen: der Kleine weicht aus */,
  xLR: { imm: 1 } /* Bannsiegel: kein Fluch haftet */,
  xRS: { stun: 1 } /* Schädelspalter: wer getroffen wird, taumelt */,
  xGU: { echo: 0.2 } /* Pilzstab: manchmal gleich noch einmal */,
  xIL: { rhalf: 1 } /* Mantel aus Iltisfell: Geschosse finden ihn schlecht */,
  xOC: { rhalf: 1 } /* Bollwerk: Pfeile prallen ab */,
  xOT: { jump: 0.3 } /* Lehrlingsstab: Funken springen über */
};
const HELDW_PIX = {
  wPL: { hat: null, hr: '#6a4a2a', gear: 'sword', cl: '#8a3a2a', x: ['scarf'] },
  wLR: { hat: 'hood', cl: '#f0e8c8', hr: '#e8e0c8', gear: 'staff', x: ['stars'] },
  wRS: { hat: 'helmZw', beard: 'beardDwarf', hr: '#a04a20', gear: 'axe', cl: '#5a4a3a' },
  wGU: { sk: '#7a9a4a', hat: null, hair: null, gear: 'staff', cl: '#4a3a2a', x: ['tusks'] },
  wOC: { sk: '#7a9a5a', hat: 'helmGreat', hr: '#2a2a20', gear: 'hammer', cl: '#5a6a4a', x: ['tusks', 'scar'] },
  wIL: { hat: 'furHood', fur: '#6a4a30', beard: 'beardDwarf', hr: '#5a3a20', gear: 'spyglass', cl: '#3a4a2a' },
  wOT: { hat: 'hood', hr: '#1a1a1e', sk: '#b07850', gear: 'staff', cl: '#4a4e52', orb: '#4ac070' }
};
const NAMEN_FEST = [
  'Malte', 'René', 'Mathis', 'Philipp', 'Kevin', 'Silvia', 'Marcus', 'Frederick', 'Florens', 'Quarto', 'Berthold', 'Georg', 'Nils',
  'Plagenpapst', 'Pierre', 'Leopold', 'Ranke', 'Raffax', 'Schädelspalter', 'Gurkolf', 'Iltis', 'Océane', 'Oceane', 'Octave'
];

/* ── Gurkolfs eigene Ideen ── */
const GURK = { c: 'wGU', cd: 7, p: 0.6, glueck: 0.7, r: 30, v: 5, wirr: 2 };
const GURKZ = [
  /* Feuerball: Schaden im Umkreis 5 um den nächsten Feind */
  { z: 'sturmfeuer', nm: 'Gurkolfs Feuerball', fl: 5, v: 1 },
  /* Blitz: ein Ziel, mehr Schaden */
  { z: 'blitz', nm: 'Gurkolfs Blitz', fl: 0, v: 1.4 },
  /* Pilzwolke: die Getroffenen stehen 2 s still */
  { z: 'geist', nm: 'Gurkolfs Pilzwolke', fl: 6, v: 0.4, frz: 2 }
];
{
  turnFx = huelle('turnFx', turnFx, function (weiter, u, us, ev) {
    weiter(u, us, ev);
    if (u.ch !== GURK.c || u.hp <= 0 || !CTX || (u.gkT || 0) > CTX.t) return;
    /* Ideen nur, wenn ein Feind in Reichweite ist */
    const tg = us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, u) <= GURK.r).sort((a, b) => dist(a, u) - dist(b, u))[0];
    if (!tg) return;
    u.gkT = CTX.t + GURK.cd;
    if (Math.random() >= GURK.p) return;
    if (Math.random() < GURK.glueck) {
      const Z = GURKZ[Math.floor(Math.random() * GURKZ.length)],
        hl = Z.fl ? us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, tg) <= Z.fl) : [tg],
        v = Math.round(GURK.v * Z.v);
      hl.forEach(o => {
        hurt(o, v, us, u);
        if (Z.frz && o.hp > 0) o.frz = CTX.t + Z.frz;
      });
      ev.push({ k: 'zaub', a: [tg.x, tg.y], b: [tg.x, tg.y], id: u.id, tid: tg.id, side: u.side, n: u.t, nm: Z.nm, z: Z.z, v, area: hl.map(o => [o.x, o.y, v]) });
    } else {
      /* Pech: die Idee geht schief, das Regiment steht verwirrt */
      u.frz = CTX.t + GURK.wirr;
      ev.push({ k: 'gurk', a: [u.x, u.y], b: [u.x, u.y], id: u.id, tid: u.id, side: u.side, n: u.t });
    }
  });
}
VTXT.gurk = (e, who, n) => `${who}: Gurkolf hat eine eigene Idee – ${uNSatz(n, 'steht').replace(/^D/, 'd')} verwirrt da.`;

/* ── Océane: unaufhaltsam ── Fähigkeiten tr (wirken im Kampf wie angeborene, 21-moral.js): unbr flieht nie (keine
   Mutprobe, also auch keine Furcht), steady lässt sich nicht wegstoßen, push wirft Getroffene zurück, impact trifft beim
   Sturmangriff auch die Nachbarn, tread: Gelände (Wald, Sumpf, Furt, Hecke, Trümmer) bremst nicht. */
Object.assign(TRC, {
  unbr: () => 'Unerschütterlich: flieht nie, kennt keine Furcht',
  push: () => 'Durchbruch: wirft Getroffene zurück',
  impact: () => 'Wucht: der Sturmangriff trifft auch die Nachbarn',
  tread: () => 'Unaufhaltsam: Gelände bremst nicht'
});
{
  spFT = huelle('spFT', spFT, function (weiter, u) {
    /* spFT wird auch ohne Regiment gefragt (Tabellen, Tests) – dann gibt es keine Fähigkeiten */
    const B = u ? UB(u) : null;
    return B && B.tread ? 1 : weiter(u);
  });
}
