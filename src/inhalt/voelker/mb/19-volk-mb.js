/* Autobattler · Volk „Die Moorbrut“ (mb) – Florens, 2.12.: claude/voelker-twist.md, Bau claude/voelker-hain-moor.md
   Ratten, die nie aus dem Moor gekommen sind. Kein Pulver, keine Maschinen: Moorfieber, Gift, Netze und gezähmte
   Sumpfbestien – Kröten, Egel, Riesenmolche.
   VOLKSREGEL „Moor und Fieber“
   · Morast: Vor der Schlacht wird ein Streifen vor dem eigenen Heer zu Sumpf (Gelände-Art 'M', 20-world.js).
   · Sumpfgänger: Sumpf und Wasser bremsen die Moorbrut nicht; darin sind ihre Regimenter getarnt (erst auf 15 Schritt
     zu sehen) und erholen sich (2 % LP alle 2 s).
   · Moorfieber: Nahkampftreffer der Moorbrut machen krank – Angriff −1, bis −2. Alle 8 s springt das Fieber von einem
     kranken Regiment auf ein Nachbarregiment derselben Seite (bis 8 Schritt). Der Seuchenpriester steckt doppelt an.
   · Masse: +1 bei Mutproben je eigenem Regiment im Umkreis von 15 (höchstens +3), dafür Standhaftigkeit −2.
   · Austrocknen: in Wüste und Aschenland zu Beginn −10 % LP.
   KI (in der Schlacht sichtbar): Die Linie wartet hinter dem Morast, bis der Feind hineinwatet, und fällt dann über die
   im Sumpf Steckenden her (höchstens 30 s). Horden und leichte Truppen umfassen gebundene Feinde und greifen von der
   Flanke an. Verwundete Ratten (unter 40 %) huschen ins Moor, erholen sich und kommen zurück. */
{
  const isMb = o => !!U[o.t] && U[o.t].fac === 'mb' && !U[o.t].king;
  const wet = o => !!RX() && (inSwamp(o) || dR(CTX.R, o.x, o.y) > 0.05);
  const wetCell = i => (CTX.R.ter[i] === TC.swamp && CTX.R.dep[i] < 0.15) || (CTX.R.dep[i] > 0.05 && CTX.R.dep[i] < 0.5 && !CTX.R.ice[i]);
  const MBQ = { heal: 0.02, spread: 8, max: 2, num: 15, numMax: 3, ld: 2, dry: 0.9, wait: 30, low: 0.4, back: 0.6,
    /* Krötenthron: Rattenflut alle sumT s (zuerst nach sum0 s), höchstens sumN zugleich, je sumM Ratten mit sumH der LP */
    sum0: 6, sumT: 12, sumN: 3, sumM: 50, sumH: 0.5,
    /* Moorhydra: Biss je weiterem Kopf mit biteF des Angriffs, Reichweite biteR; Nachwachsen regen (Anteil LP) außerhalb des Nahkampfs */
    biteF: 0.6, biteR: 2.5, regen: 0.04 };
  const priest = o => o.ch && (o.ch === 'rPP' || (typeof HERO !== 'undefined' && HERO[o.ch] && HERO[o.ch].base === 'rPP'));
  /* Fieber: k Stufen dazu (höchstens MBQ.max), je Stufe −1 Angriff; Ergebnis = neue Stufen */
  const fever = (t, k) => {
    const n = Math.min(MBQ.max, (t.mf || 0) + k) - (t.mf || 0);
    if (n <= 0) return 0;
    t.mf = (t.mf || 0) + n;
    t.atk = Math.max(1, t.atk - n);
    return n;
  };

  /* Moorhydra: Köpfe nach den LP (mindestens einer); jeder weitere Kopf beißt ein anderes Ziel in Reichweite.
     Nicht im Nahkampf wachsen die Köpfe nach (MBQ.regen der LP alle 2 s). */
  const heads = u => Math.max(1, Math.ceil((UB(u).heads * u.hp) / u.max));
  function hydraBite(u, us, ev) {
    const H = heads(u);
    if (u.hdN != null && H < u.hdN) ev.push(vbEv('hyK', u, { v: H }));
    if (u.hdN != null && H > u.hdN) ev.push(vbEv('hyN', u, { v: H }));
    u.hdN = H;
    if (!u.pin && u.hp < u.max) vbHeal(u, u.max * MBQ.regen, ev);
    const F = us
      .filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && gapAB(o, u) <= MBQ.biteR)
      .sort((a, b) => gapAB(a, u) - gapAB(b, u))
      .slice(0, H - 1);
    for (const o of F) {
      const v = Math.max(1, Math.round(u.atk * MBQ.biteF - (o.arm || 0) * 0.5));
      hurt(o, v, us, u);
      if (o.hp > 0) Object.assign(o, { plT: CTX.t + 5, plV: UB(u).plague || 1, plS: u });
      ev.push(vbEv('hyB', u, { b: [o.x, o.y], tid: o.id, tn: o.t, v }));
    }
  }
  /* Krötenthron: ruft eine Rattenflut neben sich (eine halbe Horde Moorratten, beschworen: zählt nicht als Verlust) */
  function ratFlood(u, us, ev) {
    u.sumT = (u.sumT == null ? MBQ.sumT - MBQ.sum0 : u.sumT) + 2;
    if (u.sumT < MBQ.sumT) return;
    const t = UB(u).summon;
    if (!U[t] || us.filter(o => o.hp > 0 && o.sumBy === u.id).length >= MBQ.sumN) return;
    u.sumT = 0;
    const fa = u.fa || 0,
      R = u.r + 4,
      x = Math.max(3, Math.min(GW - 3, u.x + Math.cos(fa) * R)),
      y = Math.max(3, Math.min(GH - 3, u.y + Math.sin(fa) * R)),
      o = bu({ t, s: 1, b: zero(), f: 0, el: '', q: 0, pos: { x, y } }, u.side),
      hp = Math.max(1, Math.round(o.max * MBQ.sumH));
    Object.assign(o, mkForm(t, MBQ.sumM, hp, u.side), { hp, max: hp, src: undefined, sp: 1, sumBy: u.id, ord: 'auto', fa, ca: Math.cos(fa), sa: Math.sin(fa) });
    o.n1 = Math.ceil(o.hp / o.hpp);
    o.lx = o.x;
    us.push(o);
    ev.push(vbEv('ratF', u, { b: [x, y], tid: o.id, tn: t }));
  }

  regVolk('mb', {
    n: 'Moorbrut',
    gn: 'der Moorbrut',
    d: 'Ratten aus dem Moor: viele, feige, ansteckend. Sumpf bremst sie nicht – sie legen vor der Schlacht welchen an.',
    /* Stellschrauben der Volksregel (für Messungen) */
    q: MBQ,
    dis: 0,
    units: {
      rMR: { n: 'Moorratten', r: 'el', role: 'horde', hp: 40, atk: 3, arm: 0, ini: 5, val: 2, spd: 5.2, cls: 'foot', horde: 100, rk: 5, meta: ['loot'], swarm: 1, wp: 'sword', ic: 'r:rat', dx: 'Ein wimmelnder Haufen Ratten mit rostigen Klingen' },
      rSS: { n: 'Schilfspeere', r: 'hn', role: 'speere', hp: 32, atk: 3, arm: 1, ini: 4, val: 3, spd: 4.4, cls: 'foot', tr: 44, rk: 4, meta: ['camp'], pike: 2, wp: 'spear', ic: 'spear+reed', dx: 'Lange Schilfrohre mit Knochenspitzen, im Moor geschnitten' },
      rBR: { n: 'Blasrohrratten', r: 'hu', role: 'plaenkler', hp: 15, atk: 3, arm: 0, ini: 6, val: 2, spd: 6, cls: 'foot', tr: 30, rk: 3, meta: ['hunt'], skir: 1, rng: 1.8, vis: 3, plague: 1, wp: 'jav', ic: 'rat+drop', dx: 'Flinke Ratten mit Blasrohren und Giftpfeilen' },
      rNW: { n: 'Netzwerfer', r: 'ln', role: 'schuetzen', hp: 18, atk: 1, arm: 0, ini: 4, val: 3, spd: 4.4, cls: 'foot', tr: 24, rk: 3, meta: ['hunt'], rng: 1.6, root: 1, wp: 'jav', ic: 'net', dx: 'Werfen beschwerte Netze, die Reiter und Läufer festhalten' },
      rKR: { n: 'Krötenreiter', r: 'lu', role: 'leicht', hp: 26, atk: 4, arm: 1, ini: 6, val: 3, spd: 8, cls: 'cav', tr: 16, rk: 2, meta: ['recon'], hunt: 1, wp: 'spear', mnt: 'toad', ic: 'm:toad|spear', dx: 'Späher auf springenden Riesenkröten' },
      rES: { n: 'Egelschwarm', r: 'cu', role: 'leicht', hp: 24, atk: 4, arm: 0, ini: 6, val: 3, spd: 7, cls: 'beast', tr: 12, rk: 2, meta: ['scent'], ls: 1, wp: '', bk: 'leech', ic: 'leech', dx: 'Blutegel so lang wie ein Arm, die sich an alles hängen' },
      rSM: { n: 'Seuchenmönche', r: 'nu', role: 'linie', hp: 32, atk: 5, arm: 0, ini: 5, val: 3, spd: 5, cls: 'foot', tr: 36, rk: 4, meta: ['morale'], berserk: 1, wp: 'hammer', ic: 'flail+rat', dx: 'Kranke Eiferer mit Dreschflegeln, die das Fieber als Gabe sehen' },
      rSB: { n: 'Schlammbrecher', r: 'lt', role: 'schwer', hp: 37, atk: 5, arm: 3, ini: 3, val: 4, spd: 3.8, cls: 'heavy', tr: 24, rk: 4, meta: ['drill'], rhalf: 1, wp: 'hammer', ic: 'hammer+rat', dx: 'Große Ratten in Panzern aus getrocknetem Schlamm' },
      rRK: { n: 'Riesenkröte', r: 'll', role: 'monster', hp: 38, atk: 6, arm: 2, ini: 4, val: 4, spd: 6, cls: 'beast', tr: 6, rk: 2, meta: ['scent'], pull: 1, wp: '', bk: 'toad', ic: 'toad', dx: 'Kröten so groß wie ein Ochse; die Zunge holt sich, was sie will' },
      rSE: { n: 'Sumpfseher', r: 'uk', role: 'magier', hp: 18, atk: 1, arm: 0, ini: 3, val: 3, spd: 4, cls: 'foot', tr: 10, rk: 3, meta: ['weather'], heal: 3, wp: 'staff', ic: 'b:drop|staff', dx: 'Alte Ratten, die aus Moorwasser lesen und Wunden mit Schlamm schließen' },
      rFM: { n: 'Faulgasmörser', r: 'ck', role: 'artillerie', hp: 20, atk: 4, arm: 0, ini: 1, val: 3, spd: 2.4, cls: 'siege', tr: 4, rk: 1, meta: ['siege'], rng: 4, splash: 1, sym: 'u-sling', ic: 'engine+drop', dx: 'Wirft Blasen aus Faulgas, die im Ziel platzen' },
      rMO: { n: 'Molchreiter', r: 'co', role: 'reiter', hp: 32, atk: 6, arm: 2, ini: 4, val: 4, spd: 6.5, cls: 'cav', tr: 14, rk: 2, meta: ['morale'], charge: 1, wp: 'spear', mnt: 'newt', ic: 'm:newt|spear', dx: 'Schwere Ratten auf Riesenmolchen, die durch jeden Sumpf pflügen' },
      /* Stufe 2 */
      rSF: { n: 'Seuchenflut', par: ['rMR', 'rSM'], role: 'horde', hp: 56, plague: 1, horde: 100, icon: 'cauldron', wp: 'hammer', ic: 'r:rat+drop', dx: 'Moorratten und Mönche, ein fiebernder Schwarm' },
      rKK: { n: 'Krötenkavallerie', par: ['rKR', 'rRK'], role: 'reiter', hp: 54, impact: 1, charge: 1, mnt: 'toad', wp: 'spear', icon: 'lance', ic: 'm:toad|pole', dx: 'Gepanzerte Ratten auf Riesenkröten, die sich mitten in den Feind werfen' },
      rFK: { n: 'Fängerkolonne', par: ['rNW', 'rSS'], role: 'speere', hp: 42, root: 1, wp: 'spear', icon: 'shspear', ic: 'x:net,spear', dx: 'Netze vorn, Speere dahinter – was hängenbleibt, wird aufgespießt' },
      rBP: { n: 'Blutegelpriester', par: ['rES', 'rSE'], role: 'magier', mend: 3, cls: 'foot', wp: 'staff', icon: 'vial', ic: 'b:leech|hood', dx: 'Priester, die mit Egeln das böse Blut ziehen – meist aus anderen' },
      rGT: { n: 'Gastaucher', par: ['rSB', 'rFM'], role: 'schwer', splash: 1, rng: 0, cls: 'heavy', tr: 22, wp: 'hammer', icon: 'cauldron', ic: 'b:cauldron|hammer', dx: 'Schlammbrecher mit Faulgas-Blasen auf dem Rücken' },
      rGS: { n: 'Giftschwarm', par: ['rBR', 'rES'], role: 'plaenkler', plague: 2, cls: 'foot', bd: 'inf', wp: 'jav', icon: 'vial', ic: 't:leech', dx: 'Blasrohre mit Egelgift – wer getroffen ist, blutet weiter' },
      rSR: { n: 'Schlammreiter', par: ['rMO', 'rSB'], role: 'reiter', shield: 1, mnt: 'newt', wp: 'hammer', icon: 'wall', ic: 'm:newt|shield', dx: 'Molchreiter in Schlammpanzern' },
      rFG: { n: 'Faulglaswerfer', par: ['rFM', 'rSE'], role: 'artillerie', plague: 2, cls: 'siege', tr: 4, sym: 'u-sling', icon: 'vial', ic: 'engine+vial', dx: 'Schleudern mit Glaskugeln voller Moorfieber' },
      rMN: { n: 'Moorwächter', par: ['rSM', 'rSS'], role: 'linie', warcry: 1, wp: 'spear', icon: 'shspear', ic: 'x:spear,reed', dx: 'Mönche mit Schilfspeeren, die das Moor bewachen' },
      /* Stufe 2 ohne Weg zu Stufe 3 (Florens, 4.12.: „Es fehlen Einheiten, die nicht auf Stufe 3 erweitert werden können“) */
      rFB: { n: 'Fieberboten', par: ['rBR', 'rSM'], role: 'plaenkler', skir: 1, plague: 2, deathB: 6, cls: 'foot', bd: 'inf', wp: 'jav', icon: 'vial', ic: 'rat+skull', dx: 'Kranke Läufer, die das Fieber zum Feind tragen – und im Tod an ihn weitergeben' },
      rSK: { n: 'Speikröte', par: ['rRK', 'rFM'], role: 'schuetzen', hp: 34, atk: 4, arm: 1, rng: 2.6, plague: 1, cls: 'beast', tr: 4, bk: 'toad', wp: '', icon: 'vial', ic: 'toad+drop', dx: 'Eine aufgeblähte Kröte, die ätzenden Schleim weit über die eigene Linie speit' },
      rNR: { n: 'Netzreiter', par: ['rKR', 'rNW'], role: 'leicht', hp: 34, root: 1, hunt: 1, rng: 1.6, mnt: 'toad', wp: 'jav', icon: 'bolts', ic: 'm:toad|net', dx: 'Krötenreiter, die ihre Netze im Sprung werfen und Fliehende einfangen' },
      /* Stufe 3: die beiden Bestien brauchen beim Kombinieren einen Erde-Stein (needEl, 19-volk.js; Erde statt Tiefe, Florens 2.12.) */
      /* Krötenthron: der Plagenpapst ruft alle MBQ.sumT s eine Rattenflut (höchstens MBQ.sumN zugleich), Florens 4.12. */
      rKT: { n: 'Der Krötenthron', par: ['rKK', 'rSR'], role: 'monster', needEl: 'R', fear: 1, aura: 1, summon: 'rMR', cls: 'beast', tr: 4, bk: 'toad', big: 1.35, wp: '', icon: 'xcrown', ic: 'k:toad', dx: 'Eine uralte Kröte mit dem Thron des Plagenpapstes auf dem Rücken. Der Papst läutet – und aus dem Moor kommen die Ratten' },
      /* Moorhydra: ein einziges riesiges Tier (Koloss), mehrere Köpfe beißen je ein eigenes Ziel, Köpfe wachsen nach
         (Florens, 4.12.: „Die Hydra soll ein echtes großes Monster sein“) */
      rMH: { n: 'Die Moorhydra', par: ['rGT', 'rBP'], role: 'monster', needEl: 'R', hp: 190, atk: 8, arm: 3, heads: 5, fear: 1, plague: 2, cls: 'giant', bd: 'giant', tr: 1, bk: 'hydra', wp: '', icon: 'dragon', ic: 't:newt', dx: 'Ein Riesenmolch mit fünf Köpfen, so groß wie ein Haus. Jeder Kopf beißt für sich – und was abgeschlagen wird, wächst nach' },
      rGA: { n: 'Der Große Ausbruch', par: ['rSF', 'rGS'], role: 'horde', plague: 3, horde: 120, cls: 'foot', rng: 0, wp: 'hammer', icon: 'cauldron', ic: 'k:rat', dx: 'Wenn die Brut ausbricht, wird das ganze Land krank' },
      rFW: { n: 'Die Faulwolke', par: ['rFG', 'rMN'], role: 'artillerie', splash: 1, plague: 2, cls: 'siege', tr: 4, sym: 'u-sling', icon: 'cauldron', ic: 'cloud+skull', dx: 'Eine Batterie, die eine grüne Wolke über das Feld legt' }
    },
    crit: { rSB: { crit: 0.2, drop: 'rhalf' } },
    rare: {
      rSL: { k: 'fa', role: 'plaenkler', beiname: 'aus dem Schilf', n: 'Schilfschleicher', base: 'rBR', src: ['rBR', 'rNW', 'rES'], x: { blink: 1 }, ab: ['Aus dem Schilf', 'taucht alle 7 s neben dem schwächsten Gegner auf'], ic: 'reed+dagger', dx: 'Meuchler, die im Schilf verschwinden und hinter den Linien wieder auftauchen' },
      rAR: { k: 'fa', role: 'leicht', beiname: 'auf Aalen', n: 'Aalreiter', base: 'rKR', src: ['rKR', 'rMO', 'rES'], x: { haste: 0.3, mnt: 'newt' }, ab: ['Glitschig', 'greift 30 % schneller an'], ic: 'm:newt|wave', dx: 'Reiter auf Riesenaalen, schneller als das Auge' },
      rMS: { k: 'we', role: 'monster', beiname: 'der Moorschlange', n: 'Moorschlange', base: 'rRK', src: ['rRK', 'rES'], st: { atk: 2 }, x: { bk: 'newt' }, ab: ['Würgegriff', '+2 Angriff'], ic: 'serpent+drop', dx: 'Eine Schlange aus dem tiefsten Moor, dick wie ein Baum' },
      rSG: { k: 'we', role: 'artillerie', beiname: 'der Seuchenglocke', n: 'Seuchenglocke', base: 'rFM', src: ['rFM', 'rSE', 'rSM', 'rMR', 'rSB'], hpF: 1.3, ab: ['Glockenturm', '+30 % LP'], ic: 'engine+skull', dx: 'Eine schwarze Glocke auf Rädern; wer sie hört, fiebert' },
      rSH: { k: 'sl', role: 'magier', beiname: 'des Sumpflichts', n: 'Sumpflicht-Hexe', base: 'rSE', src: ['rSE', 'rSM', 'rBR'], xs: ['a'], ab: ['Irrlicht', 'trägt zusätzlich ein ✦ Artefakt'], ic: 'lantern+drop', dx: 'Sie führt Wanderer mit einem Licht in den Sumpf – und behält, was sie tragen' },
      rKN: { k: 'ne', role: 'flieger', beiname: 'auf Kranichen', n: 'Kranichreiter', base: 'ePG', src: ['rKR', 'rNW', 'rSS'], ab: ['Neu im Heer', 'Flieger – sonst fliegt keine Ratte'], ic: 'm:falcon|reed', dx: 'Leichte Ratten auf Moorkranichen' }
    },
    chars: {
      rSC: { fac: 'mb', n: 'Schlammhauptmann', rk: 1, need: ['l', 't'], ic: 'ic-SI', fx: { arm: 1 } },
      rPP: { fac: 'mb', n: 'Seuchenpriester', rk: 2, need: ['c', 'u'], ic: 'u-vial', fx: { atk: 1, tr: { plague: 1 } } },
      rKB: { fac: 'mb', n: 'Krötenbändiger', rk: 2, need: ['o', 'k'], ic: 'u-wolf', fx: { atk: 2, hpP: 10 } },
      rEM: { fac: 'mb', n: 'Egelmeisterin', rk: 2, need: ['u', 'a'], ic: 'ic-KL', fx: { heal: 2, ls: true } },
      rMF: { fac: 'mb', n: 'Moorfürst', rk: 3, gen: 1, need: ['k', 'u'], ic: 'ic-GE', fx: { aura: 1 } },
      rFH: { fac: 'mb', n: 'Schlammvogt', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} }
    },
    heroes: {
      hMB1: { hf: 'mb', base: 'rSC', rk: 1, n: 'Skritch Nassfell', ti: 'Kapitän der Schilfboote', fx: { arm: 2, tr: { blink: 1 } }, art: ['xMB1', 'Nassfellmantel', { arm: 2, ini: 1 }, null, 'SI', '#5a6a4a'], lore: 'Er war schon überall, wo es nass ist. Und überall hat er etwas mitgenommen.' },
      hMB2: { hf: 'mb', base: 'rEM', rk: 2, n: 'Mutter Egel', ti: 'Blutsaugerin vom Faulsee', fx: { heal: 3, tr: { ls: 1 } }, art: ['xMB2', 'Egelglas', { hp: 8 }, null, 'KL', '#7a2a3a'], lore: 'Sie heilt jeden. Was es kostet, sagt sie danach.' },
      hMB3: { hf: 'mb', base: 'rMF', rk: 3, gen: 1, n: 'Der Plagenpapst', ti: 'Hirte der Ratten', fx: { aura: 2, tr: { dread: 1 } }, art: ['xMB3', 'Pestmitra', { atk: 2, hp: 6 }, null, 'GE', '#8a7a50'], lore: 'Er predigt die Seuche wie ein Gebet. Wo seine Glocke läutet, kommen die Ratten aus dem Moor.' } /* Florens, 4.12., 23:03: „Der Plagenpapst für die Ratten“ – ersetzt den Rattenkönig */
    },
    cpxOwn: { hMB1: { cl: '#4a5a3a' }, hMB2: { sex: 'w', cl: '#6a2030' }, hMB3: { cl: '#5a4a2a' } },
    nem: ['Skritt', 'Quiek', 'Nagzahn', 'Brakk'],
    ai: { linie: 0.45, fern: 0.25, reiter: 0.15, spezial: 0.15 },
    cpx: { sk: '#9a8a78', hr: '#5a4a3c', mt: '#6a6a58', cl: '#4a5634', fur: '#6a5a48', ac: '#a8c060', ey: '#e8d040' },
    cpxParts(p, role) {
      p.head = 'headRat';
      p.hair = null;
      p.beard = null;
      if (p.hat !== 'hood' && p.hat !== 'crown') p.hat = null;
      p.top = null;
      if (p.body === 'bodyLands') p.body = 'bodyFur';
    },
    fsh: 'M24 2C36 2 44 10 44 22 44 34 36 46 24 46 12 46 4 34 4 22 4 10 12 2 24 2Z',
    flag: 'M7 7H37V27C33 31 31 35 32 40 27 36 25 31 22 27 19 31 17 36 12 40 13 35 11 31 7 27Z',
    campSym:
      '<path fill="currentColor" d="M2 14.6L8.6 10.6C10.6 8.6 13.8 7.8 16.8 8.8 20 10 21.8 12.8 21.4 15.8 21 18.8 18.2 20.6 14.8 20.4L9 18.4Z"/><circle fill="currentColor" cx="15.6" cy="7.4" r="3.2"/><path stroke="currentColor" stroke-width="1.2" stroke-linecap="round" d="M14.8 20.4C17 22.4 20 23 22.6 21.4M4 23V15M6.6 23V13"/>',
    camp: () =>
      `<ellipse cx="20" cy="21" rx="15" ry="12" fill="#3e4a2e" opacity=".85"/><ellipse cx="20" cy="21" rx="10" ry="7" fill="#2e4a44" stroke="#000" stroke-width=".4"/>` +
      [[8, 12], [12, 9], [30, 10], [33, 14], [7, 30], [34, 30]]
        .map(([x, y]) => `<path d="M${x} ${y + 4}V${y - 3}M${x + 1.4} ${y + 4}V${y - 1}" stroke="#6a7a3a" stroke-width=".8"/><rect x="${x - 0.6}" y="${y - 4.6}" width="1.2" height="2.6" rx=".6" fill="#5a3a22"/>`)
        .join('') +
      `<path d="M14 22C14 17 17 15 20 15S26 17 26 22Z" fill="#5a4a34" stroke="#000" stroke-width=".4"/><path d="M15.4 22V18M18 22V16.4M20.6 22V16.2M23.2 22V17.4" stroke="#2e2418" stroke-width=".5"/>` +
      `<circle cx="11" cy="20" r="2" fill="#6a8a3a" stroke="#000" stroke-width=".3"/><circle cx="29" cy="23" r="2.4" fill="#6a8a3a" stroke="#000" stroke-width=".3"/><circle cx="10.4" cy="19.4" r=".5" fill="#e8d040"/><circle cx="28.4" cy="22.2" r=".5" fill="#e8d040"/>`,
    icons: {
      toad: (F, K, S, KS) => `<path ${F} d="M12 5C16.6 5 19.6 8.4 19.6 12.6 19.6 16.8 16.4 19.6 12 19.6S4.4 16.8 4.4 12.6C4.4 8.4 7.4 5 12 5Z"/><circle ${F} cx="8.4" cy="5.6" r="2.4"/><circle ${F} cx="15.6" cy="5.6" r="2.4"/><circle ${K} cx="8.4" cy="5.4" r="1"/><circle ${K} cx="15.6" cy="5.4" r="1"/><path ${F} d="M5 15L1.2 19.4 3.6 19.6 2.4 22 6.6 18ZM19 15L22.8 19.4 20.4 19.6 21.6 22 17.4 18ZM5.4 9.4L1.6 7 2.2 10.4ZM18.6 9.4L22.4 7 21.8 10.4Z"/><path ${KS(1)} d="M8 14.4C10.4 16 13.6 16 16 14.4"/>`,
      rat: (F, K, S) => `<path ${F} d="M1.6 12.4L9 8.4C11 6.4 14.4 5.6 17.4 6.6 20.6 7.8 22.4 10.6 22 13.6 21.6 16.6 18.8 18.6 15.4 18.4L9.6 16.4Z"/><circle ${F} cx="16" cy="5.4" r="3.4"/><circle ${K} cx="16" cy="5.4" r="1.6"/><circle ${K} cx="11.4" cy="10.8" r="1"/><path ${S(0.8)} d="M2.4 12.4L.2 10.4M2.4 12.8L0 13.4M2.6 13.2L.8 15.6"/>`,
      leech: (F, K, S) => `<path ${S(3.2)} d="M4 19.6C2.6 14.6 6 11 9.6 12.4 13 13.8 15.4 10.4 13.8 7 12.6 4.6 15 2.4 17.6 3.8 20.2 5.2 20.8 8.4 19.4 10.4"/><circle ${F} cx="19.6" cy="10.6" r="2.4"/><circle ${K} cx="19.6" cy="10.6" r="1"/>`,
      net: (F, K, S) => `<circle ${S(1.6)} cx="12" cy="12" r="9.6"/><path ${S(1)} d="M7 3.6V20.4M12 2.4V21.6M17 3.6V20.4M3.6 7H20.4M2.4 12H21.6M3.6 17H20.4"/>`,
      reed: (F, K, S) => `<path ${S(1.4)} d="M7 23V9M12 23V5M17 23V10M3.6 23C5 19 6.6 16.2 9 14.4M20.4 23C19 19 17.6 16.6 15 15"/><rect ${F} x="5.8" y="3" width="2.4" height="7.4" rx="1.2"/><rect ${F} x="10.8" y=".6" width="2.4" height="7.4" rx="1.2"/><rect ${F} x="15.8" y="4.2" width="2.4" height="7.4" rx="1.2"/>`,
      newt: (F, K) => `<path ${F} d="M12 1.6C13.6 1.6 14.6 3 14.4 4.8L14 9.4C14.2 12.6 14 15.6 13 18 12.4 19.8 13 21.6 15.4 22.6 12.4 23 10.8 21.2 11 18.6L10 9.4 9.6 4.8C9.4 3 10.4 1.6 12 1.6Z"/><path ${F} d="M10 7L6.2 5.4 5.4 7.6 9.8 9ZM14 7L17.8 5.4 18.6 7.6 14.2 9ZM10.4 13.6L6.4 15.8 7.2 17.6 11 15.4ZM13.6 13.6L17.6 15.8 16.8 17.6 13 15.4Z"/><circle ${K} cx="10.8" cy="3.4" r=".7"/><circle ${K} cx="13.2" cy="3.4" r=".7"/>`
    },
    gfx: {
      pal: { sk: '#9a8a78', hr: '#5a4a3c', mt: '#6a6a58', fur: '#6a5a48', wood: '#5a4a30', horse: '#5a6a3a' },
      folk: { sc: 0.9, sw: 0.8, sd: 0.5 },
      /* Rücken: Lumpenumhang und der lange nackte Schwanz */
      back(g, r, s, P, S) {
        g.lineCap = 'round';
        g.strokeStyle = '#111';
        g.lineWidth = r * 0.16;
        g.beginPath();
        g.moveTo(0, 0.4 * r);
        g.quadraticCurveTo(0.5 * r, 0.9 * r, 0.1 * r, 1.35 * r);
        g.stroke();
        g.strokeStyle = '#c8a090';
        g.lineWidth = r * 0.09;
        g.stroke();
        gfPoly(g, [[-0.5 * r, 0.1 * r], [0.5 * r, 0.1 * r], [0.42 * r, 0.55 * r], [0.2 * r, 0.45 * r], [0, 0.66 * r], [-0.24 * r, 0.46 * r], [-0.44 * r, 0.6 * r]], gfMix(P.fur, 0.75));
        return true;
      },
      /* Kopf: Rattenschnauze nach vorn, runde Ohren, gelbe Augen; Schwere mit Schlammhelm */
      head(g, r, fc, side, P, heavy) {
        const y = -0.02 * r;
        gfEll(g, 0, y - 0.42 * r, 0.14 * r, 0.3 * r, P.sk);
        gfEll(g, 0, y - 0.7 * r, 0.06 * r, 0.05 * r, '#d88a8a', 0, 0);
        for (const k of [-1, 1]) {
          gfEll(g, k * 0.32 * r, y + 0.05 * r, 0.16 * r, 0.16 * r, '#c89a8a');
          g.strokeStyle = 'rgba(20,16,12,.7)';
          g.lineWidth = r * 0.025;
          g.beginPath();
          g.moveTo(k * 0.08 * r, y - 0.62 * r);
          g.lineTo(k * 0.34 * r, y - 0.72 * r);
          g.stroke();
        }
        gfEll(g, 0, y, 0.32 * r, 0.34 * r, heavy ? '#5a4a34' : P.sk);
        for (const k of [-1, 1]) gfEll(g, k * 0.12 * r, y - 0.22 * r, 0.05 * r, 0.05 * r, '#e8d040', 0, 0);
        return true;
      },
      paint(g, r, s, f) {
        const u = U[s.u] || {};
        if (u.bk === 'hydra') return mbHydra(g, r, s, f), true;
        if (s.b === 'beast' && (u.bk === 'toad' || u.bk === 'newt')) {
          const m = u.big || 1;
          g.scale(m, m);
          (u.bk === 'toad' ? mbToad : mbNewt)(g, r, s, f, false, u.bk === 'hydra' ? 3 : 1);
          if (u.bk === 'toad' && /thron/i.test(u.n || '')) mbThrone(g, r, s);
          return true;
        }
        if (s.b === 'beast' && u.bk === 'leech') return mbLeech(g, r, s, f), true;
        if (s.b === 'cav') {
          const mt = u.mnt === 'newt' ? mbNewt : mbToad;
          g.scale(GF_RIDE.m, GF_RIDE.m);
          mt(g, r, s, f, true, 1);
          g.translate(0, u.mnt === 'newt' ? 0.1 * r : 0.05 * r);
          g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
          gfMan(g, r, { ...s, heavy: s.heavy }, f === 1 || f === 2 ? 0 : f);
          return true;
        }
        return false;
      }
    },
    battle: {
      setup(us, side) {
        const own = us.filter(o => o.side === side && !UB(o).king);
        if (!own.length) return;
        own.forEach(o => {
          if (!isMb(o)) return;
          if (o.ld > 0) o.ld = Math.max(2, o.ld - MBQ.ld);
          if (RX() && ['wueste', 'asche'].includes(CTX.R.bio)) {
            o.hp = Math.max(1, Math.round(o.hp * MBQ.dry));
            updForm(o);
          }
        });
        if (!RX()) return;
        /* Morast vor dem eigenen Heer */
        const fwd = vbFwd(side),
          fy = side ? Math.max(...own.map(o => o.y + (o.d || 0) / 2)) : Math.min(...own.map(o => o.y - (o.d || 0) / 2)),
          y = fy + fwd * 9,
          x0 = Math.max(4, Math.min(...own.map(o => o.x)) - 4),
          x1 = Math.min(GW - 4, Math.max(...own.map(o => o.x)) + 4);
        let n = 0;
        for (let x = x0; x <= x1 + 0.1; x += 6) if (addMod({ k: 'M', x, y: y + (n++ % 2 ? 0.8 : -0.8), r: 4.4 })) CTX.ff.clear();
        CTX.mbM = CTX.mbM || {};
        CTX.mbM[side] = { y, x0, x1, fwd };
        CTX.ev.push({ k: 'moor0', a: [(x0 + x1) / 2, y], b: [(x0 + x1) / 2, y], side, n: own[0].t, tn: own[0].t });
      },
      fx(u, us, ev) {
        /* Moorfieber springt über (alle Regimenter mit Fieber, gleich welches Volk) */
        if (u.mf > 0 && !isMb(u) && (u.mfT = (u.mfT || 0) + 2) >= MBQ.spread) {
          u.mfT = 0;
          const n = us
            .filter(o => o.hp > 0 && o !== u && o.side === u.side && !UB(o).king && !isMb(o) && (o.mf || 0) < MBQ.max && gapAB(o, u) <= 8)
            .sort((a, b) => gapAB(a, u) - gapAB(b, u))[0];
          if (n && fever(n, 1)) ev.push(vbEv('mfj', u, { b: [n.x, n.y], tid: n.id, tn: n.t }));
        }
        if (!isMb(u)) return;
        const T = UB(u);
        if (T.heads) hydraBite(u, us, ev);
        if (T.summon) ratFlood(u, us, ev);
        /* Sumpfgänger: im Wasser getarnt und erholt */
        if (wet(u)) {
          if (u.sh0 === undefined) u.sh0 = u.shade;
          u.shade = true;
          if (u.hp < u.max) vbHeal(u, Math.max(1, u.max * MBQ.heal), ev);
        } else if (u.sh0 !== undefined) {
          u.shade = u.sh0;
          u.sh0 = undefined;
        }
      },
      /* Masse: Mut aus der Menge */
      mor(o, us) {
        if (!isMb(o)) return 0;
        const n = (us || CTX.us).filter(a => a !== o && a.hp > 0 && a.side === o.side && !UB(a).king && !a.flee && gapAB(a, o) <= MBQ.num).length;
        return Math.min(MBQ.numMax, n);
      },
      hit(u, t, us, ranged, ev) {
        if (ranged || t.hp <= 0 || isMb(t) || UB(t).king) return;
        const k = fever(t, priest(u) ? 2 : 1);
        if (k && t.mf <= MBQ.max) ev && ev.mf == null && (ev.mf = t.mf);
      },
      speed(u, f) {
        return wet(u) ? Math.max(f, inForest(u) ? CL[u.cls].fo : 1) : f;
      },
      goal(A, g) {
        const { u, foesA } = A;
        u.vk = '';
        if (u.pin || u.flee) return g;
        const role = ROLE[u.t],
          T = UB(u),
          near = r => foesA.some(o => !UB(o).king && gapAB(o, u) < r);
        /* feige Ratten: verwundet ins Moor, erholen, zurück */
        if (!T.unbr && !T.berserk && u.hp < u.max * MBQ.low && !near(5)) u.mbR = 1;
        if (u.mbR && u.hp >= u.max * MBQ.back) u.mbR = 0;
        if (u.mbR) {
          if (wet(u)) return (u.vk = 'moor'), A.still(), null;
          const p = vbFind(u, 35, wetCell);
          if (p) return (u.vk = 'moor'), p;
          u.mbR = 0;
        }
        /* Hinterhalt: hinter dem Morast warten, bis der Feind hineinwatet – dann über ihn her */
        const M = CTX.mbM && CTX.mbM[u.side];
        if (M && ['linie', 'horde', 'speere', 'schwer', 'monster'].includes(role)) {
          const inM = foesA.filter(o => !UB(o).king && inSwamp(o) && dist(o, u) < 35);
          if (inM.length) return (u.vk = 'sprung'), inM.sort((a, b) => dist(a, u) - dist(b, u))[0];
          const came = foesA.some(o => !UB(o).king && (M.fwd < 0 ? o.y >= M.y - 6 : o.y <= M.y + 6));
          if (!came && CTX.t < MBQ.wait && !CTX.ag[u.side]) {
            const hy = M.y - M.fwd * 5;
            if ((M.fwd < 0 ? u.y >= hy - 1 : u.y <= hy + 1)) return (u.vk = 'lauer'), A.still(), null;
            return (u.vk = 'lauer'), { x: u.x, y: hy };
          }
        }
        /* umfassen: gebundene Feinde von der Flanke oder von hinten angreifen */
        if ((role === 'horde' || role === 'leicht') && g && g.id != null && g.side !== u.side && g.pin && dist(u, g) > g.r + u.r + 3) {
          const R = g.r + u.r + 1,
            P = [g.fa + Math.PI / 2, g.fa - Math.PI / 2, g.fa + Math.PI].map(a => ({ x: g.x + Math.cos(a) * R, y: g.y + Math.sin(a) * R }));
          const p = P.filter(q => q.x > 2 && q.x < GW - 2 && q.y > 2 && q.y < GH - 2).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
          if (p) return (u.vk = 'umfasst'), p;
        }
        u.vk = '';
        return g;
      }
    },
    abil: {
      summon: ['Rattenflut', `ruft alle ${MBQ.sumT} s eine halbe Horde Moorratten neben sich (höchstens ${MBQ.sumN} zugleich)`],
      heads: ['Fünf Köpfe', `jeder Kopf über den ersten beißt ein eigenes Ziel in der Nähe (${Math.round(MBQ.biteF * 100)} % Angriff, giftig); mit den LP gehen Köpfe verloren`],
      deathB: ['Fieberleichen', 'fallen sie, trifft es alle Feinde ganz nah (6 Schaden)']
    },
    tasks: {
      lauer: ['…', 'h', 'Lauert hinter dem Morast'],
      sprung: ['»', 'a', 'Fällt über die Watenden her'],
      umfasst: ['↷', 'f', 'Umfasst von der Flanke'],
      moor: ['✚', 'h', 'Erholt sich im Moor']
    },
    txt: {
      moor0: e => `${e.side ? 'Gegner' : 'Du'}: Vor der Moorbrut wird der Boden zu Morast.`,
      mfj: (e, who, n, tn) => `${who}: Das Moorfieber springt ${prUN('von', n, 'd', 1)} ${prUN('auf', tn, 'a', 1)} über.`,
      ratF: (e, who, n) => `${who}: ${uNSatz(n, 'ruft')} eine Rattenflut aus dem Moor.`,
      hyB: (e, who, n, tn) => `${who}: Ein Kopf ${prUN('von', n, 'd', 1)} beißt ${uNameFall(tn, 'a', 1)} (${e.v}).`,
      hyK: (e, who, n) => `${who}: ${uNSatz(n, 'verliert')} einen Kopf – noch ${e.v}.`,
      hyN: (e, who, n) => `${who}: ${gross(uNameFall(n, 'd', 1))} wächst ein Kopf nach – jetzt ${e.v}.`
    },
    vfx: {
      moor0: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 10, '#6a8a3a'),
      mfj: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 3.5, '#a8c060'),
      ratF: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 6, '#8a7a5a'),
      hyB: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 2.2, '#7a9a4a'),
      hyN: e => typeof fxRing === 'function' && fxRing(e.a[0], e.a[1], 5, '#a8c060')
    },
    events: {
      mb_hochwasser: {
        n: 'Hochwasser',
        when: 'any',
        need: X => S.fac === 'mb' && (X.bio === 'heide' || X.has('swamp')),
        w: 3,
        why: () => 'Moor am Schlachtfeld',
        t: () => 'Es hat drei Tage geregnet. Das Moor steigt, und die Ratten tanzen.',
        o: [
          { n: 'Baden', d: () => `Das Wasser steigt mit euch: ${ewD.terr('swamp', 'me')} – euer Moor.`, go: () => (ew.terr('swamp', 'me'), 'Frisches Moorwasser.') },
          { n: 'Tauchen', d: () => 'Ein Tiefe-Stein liegt am Grund.', go: () => `Aus dem Schlamm: ${evGain(1, 'T')}.` }
        ]
      },
      mb_seuche: {
        n: 'Fieber im Lager',
        when: 'any',
        need: () => S.fac === 'mb',
        w: 3,
        why: () => 'Moorbrut',
        t: () => 'Das Fieber geht im eigenen Lager um. Die Starken überleben, die Schwachen … werden mehr.',
        o: [
          { n: 'Ausbrennen', d: () => 'Alle Regimenter beginnen angeschlagen (−15 % LP), dafür ein Regiment Moorratten aus den Genesenen.', go: () => (ew.wnd(evRegs(), 15), `${evNeuSatz('rMR', 'stößt')} dazu.`) },
          { n: 'Die Priester rufen', d: () => `1 Kräuter: ${ewD.calm(evRegs(), 'alle Regimenter')}.`, ok: () => evStone('u').length > 0, go: () => (evPay('u'), ew.calm(evRegs()), 'Gebete und Kräuter.') }
        ]
      },
      mb_moorleiche: {
        n: 'Moorleiche',
        when: 'any',
        need: X => S.fac === 'mb' && X.has('swamp'),
        w: 3,
        why: () => 'Sumpf',
        t: () => 'Im Torf liegt ein Krieger aus alter Zeit, das Gesicht noch erhalten.',
        o: [
          { n: 'Ausgraben', d: () => '2 Knochen (Güte 2).', go: () => `Was übrig ist: ${evGain(2, 'c', 2)}.` },
          { n: 'Liegen lassen', d: () => `Der Tote ist ein gutes Zeichen – er kannte verborgene Orte. ${ewD.route('site')}.`, go: () => (ew.route('site'), 'Er hat das Moor bewacht. Jetzt tut ihr es.') }
        ]
      },
      mb_kroete1: {
        n: 'Die schlafende Kröte',
        when: 'any',
        need: () => S.fac === 'mb' && !evF('kroete'),
        w: 3,
        why: () => 'Moorbrut',
        t: () => 'Im Moor schläft eine Kröte, so groß wie ein Hügel. Auf ihrem Rücken wächst Schilf.',
        o: [
          { n: 'Füttern', d: () => '2 Leder abgeben – vielleicht folgt sie euch.', ok: () => evStone('l').length > 1, go: () => (evPay('l'), evPay('l'), evSetF('kroete', 'satt'), 'Die Kröte schluckt und blinzelt. Einmal.') },
          { n: 'Weiterziehen', d: () => 'Nichts geschieht.', go: () => (evSetF('kroete', 'weg'), 'Lieber nicht wecken.') }
        ]
      },
      mb_kroete2: {
        n: 'Der Krötenthron',
        when: 'any',
        w: 20,
        need: () => S.fac === 'mb' && evAfter('kroete', 'satt'),
        why: () => 'Die schlafende Kröte',
        t: () => 'Die Riesenkröte ist euch gefolgt. Sie sitzt vor dem Zelt des Fürsten und wartet auf mehr.',
        o: [
          { n: 'Satteln', d: () => 'Eine Riesenkröte in die Reserve.', go: () => (evSetF('kroete', 'fertig'), `${evNewU('rRK')} – sie gehört jetzt euch.`) },
          { n: 'Krötenreiter ausbilden', d: () => 'Zwei Regimenter Krötenreiter in die Reserve.', go: () => (evSetF('kroete', 'fertig'), evNewU('rKR'), `${evNeuSatz('rKR', 'lernt')} auf ihr zu reiten.`) }
        ]
      },
      mb_duerre: {
        n: 'Dürre',
        when: 'any',
        need: X => S.fac === 'mb' && ['steppe', 'wueste', 'asche'].includes(X.bio),
        w: 4,
        why: X => bioName(X.bio),
        t: () => 'Kein Tümpel weit und breit. Den Ratten springt die Haut.',
        o: [
          { n: 'Wasser kaufen', d: () => '1 Hanf und 1 Leder: nichts passiert.', ok: () => evStone('n').length > 0 && evStone('l').length > 0, go: () => (evPay('n'), evPay('l'), 'Schläuche voller Wasser. Es reicht.') },
          { n: 'Durchhalten', d: () => ewD.wnd(evRegs(), 20, 'Alle Regimenter'), go: () => (ew.wnd(evRegs(), 20), 'Trockene Kehlen.') }
        ]
      }
    },
    rules:
      '<b>Moorbrut:</b> Vor der Schlacht wird ein Streifen vor dem eigenen Heer zu Morast (Sumpf). Sumpf und Wasser bremsen die Moorbrut nicht; darin sind ihre Regimenter getarnt (erst auf 15 Schritt zu sehen) und erholen sich (2 % LP alle 2 s). <b>Moorfieber:</b> Nahkampftreffer der Moorbrut machen krank – Angriff −1, bis −2; alle 8 s springt das Fieber auf ein Nachbarregiment derselben Seite über (bis 8 Schritt). Der Seuchenpriester steckt doppelt an. <b>Masse:</b> +1 bei Mutproben je eigenem Regiment im Umkreis von 15 (höchstens +3), dafür Standhaftigkeit −2. In Wüste und Aschenland trocknet die Brut aus (−10 % LP zu Beginn). Der Krötenthron und die Moorhydra (Stufe 3) brauchen beim Kombinieren einen Erde-Stein. <b>Krötenthron:</b> Der Plagenpapst ruft alle 12 s eine Rattenflut aus dem Moor (eine halbe Horde Moorratten, höchstens drei zugleich). <b>Moorhydra:</b> ein einziges riesiges Tier mit fünf Köpfen – jeder Kopf über den ersten beißt ein eigenes Ziel in der Nähe und vergiftet es; mit den LP gehen Köpfe verloren, außerhalb des Nahkampfs wachsen sie nach. <b>Endstufen:</b> Fieberboten, Speikröte und Netzreiter kombinieren nicht weiter. <i>In der Schlacht:</i> die Linie wartet hinter dem Morast, bis der Feind hineinwatet, Horden umfassen gebundene Feinde, verwundete Ratten erholen sich im Moor und kommen zurück.'
  });

  /* ── Zeichnungen ── */
  /* Kröte von oben: breiter Leib, gespreizte Beine, Augenbuckel; beritten mit Sattel */
  function mbToad(g, r, s, fr, ride) {
    const c = '#6a7a3a',
      hop = fr === 1 ? 0.12 : fr === 2 ? -0.08 : 0;
    for (const k of [-1, 1]) {
      gfPoly(g, [[k * 0.55 * r, 0.35 * r], [k * 1.15 * r, (0.55 + hop) * r], [k * 1.05 * r, (0.95 + hop) * r], [k * 0.45 * r, 0.7 * r]], gfMix(c, 0.8));
      gfEll(g, k * 0.75 * r, -0.45 * r, 0.16 * r, 0.24 * r, gfMix(c, 0.8), k * 0.5, 1.2);
    }
    gfEll(g, 0, 0.1 * r, 0.85 * r, 0.8 * r, c);
    for (const [x, y] of [[-0.4, 0.2], [0.35, 0.45], [0.1, -0.1], [-0.15, 0.55], [0.5, 0]]) gfEll(g, x * r, y * r, 0.09 * r, 0.08 * r, gfMix(c, 0.7), 0, 0);
    gfEll(g, 0, -0.62 * r, 0.62 * r, 0.32 * r, gfMix(c, 1.08));
    for (const k of [-1, 1]) {
      gfEll(g, k * 0.36 * r, -0.72 * r, 0.16 * r, 0.16 * r, gfMix(c, 1.15));
      gfEll(g, k * 0.38 * r, -0.76 * r, 0.07 * r, 0.07 * r, '#e8d040', 0, 0);
    }
    gfEll(g, 0, 0.12 * r, 0.55 * r, ride ? 0.38 * r : 0.22 * r, GF_SIDE[s.side].cl, 0, 1.2);
  }
  /* Riesenmolch von oben: langer flacher Leib, Schwanz, vier Beine; Hydra mit drei Köpfen */
  function mbNewt(g, r, s, fr, ride, heads) {
    const c = '#4a5a40',
      walk = fr === 1 ? 1 : fr === 2 ? -1 : 0;
    gfStick(g, 0, 0.6 * r, walk * 0.3 * r, 1.6 * r, r * 0.28, gfMix(c, 0.9));
    for (const [x, y, k] of [[-1, -0.5, 1], [1, -0.5, -1], [-1, 0.45, -1], [1, 0.45, 1]])
      gfStick(g, x * 0.3 * r, y * r, x * 0.78 * r, (y + 0.15 + k * walk * 0.2) * r, r * 0.13, gfMix(c, 0.8));
    gfEll(g, 0, 0, 0.42 * r, 1.05 * r, c);
    for (const y of [-0.5, -0.1, 0.3, 0.7]) gfEll(g, 0, y * r, 0.08 * r, 0.06 * r, '#d8a040', 0, 0);
    gfEll(g, 0, 0.05 * r, 0.4 * r, ride ? 0.36 * r : 0.2 * r, GF_SIDE[s.side].cl, 0, 1.2);
    const hs = heads > 1 ? [-0.5, 0, 0.5] : [0];
    for (const a of hs) {
      const hx = Math.sin(a) * 0.55 * r,
        hy = -1.05 * r - Math.cos(a) * 0.3 * r;
      if (heads > 1) gfStick(g, 0, -0.8 * r, hx, hy, r * 0.18, c);
      gfEll(g, hx, hy, 0.28 * r, 0.24 * r, gfMix(c, 1.08));
      for (const k of [-1, 1]) gfEll(g, hx + k * 0.14 * r, hy - 0.06 * r, 0.05 * r, 0.05 * r, '#e8d040', 0, 0);
    }
  }
  /* Egelschwarm: mehrere dunkle Würmer, die sich winden */
  function mbLeech(g, r, s, fr) {
    const w = fr === 1 ? 0.25 : fr === 2 ? -0.25 : 0;
    for (const [x, y, a] of [[-0.45, 0.2, 0.3], [0.35, -0.1, -0.4], [0, 0.55, 0.1], [0.1, -0.6, 0.8]]) {
      g.save();
      g.translate(x * r, y * r);
      g.rotate(a + w);
      g.lineCap = 'round';
      g.strokeStyle = '#111';
      g.lineWidth = r * 0.3;
      g.beginPath();
      g.moveTo(-0.5 * r, 0.2 * r);
      g.quadraticCurveTo(0, -0.35 * r, 0.5 * r, 0.1 * r);
      g.stroke();
      g.strokeStyle = '#3a2a2a';
      g.lineWidth = r * 0.22;
      g.stroke();
      gfEll(g, 0.5 * r, 0.1 * r, 0.1 * r, 0.1 * r, '#6a2a2a', 0, 1);
      g.restore();
    }
    gfEll(g, 0, 0, 0.3 * r, 0.12 * r, GF_SIDE[s.side].cl, 0, 1);
  }
  /* Moorhydra von oben: massiger Molchleib mit Rückenkamm, dickem Schwanz und fünf Hälsen im Fächer nach vorn */
  function mbHydra(g, r, s, fr) {
    const c = '#3e5238',
      walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
      bite = fr === 3 ? -0.18 : fr === 4 ? 0.12 : 0;
    gfStick(g, 0, 0.55 * r, walk * 0.25 * r, 1.25 * r, r * 0.34, gfMix(c, 0.85));
    for (const [x, y, k] of [[-1, -0.3, 1], [1, -0.3, -1], [-1, 0.45, -1], [1, 0.45, 1]])
      gfStick(g, x * 0.3 * r, y * r, x * 0.72 * r, (y + 0.12 + k * walk * 0.16) * r, r * 0.16, gfMix(c, 0.75));
    gfEll(g, 0, 0.05 * r, 0.52 * r, 0.75 * r, c);
    for (const y of [-0.35, -0.05, 0.25, 0.55]) gfEll(g, 0, y * r, 0.09 * r, 0.07 * r, '#d8a040', 0, 0);
    gfEll(g, 0, 0.1 * r, 0.32 * r, 0.2 * r, GF_SIDE[s.side].cl, 0, 1.2);
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.42,
        L = (i === 2 ? 1.02 : 0.9) + bite * (i % 2 ? -1 : 1),
        hx = Math.sin(a) * L * r,
        hy = -0.55 * r - Math.cos(a) * L * r;
      gfStick(g, Math.sin(a) * 0.25 * r, -0.5 * r, hx, hy, r * 0.13, gfMix(c, 1.04));
      gfEll(g, hx, hy, 0.15 * r, 0.13 * r, gfMix(c, 1.12));
      for (const k of [-1, 1]) gfEll(g, hx + k * 0.07 * r, hy - 0.04 * r, 0.03 * r, 0.03 * r, '#e8d040', 0, 0);
    }
  }
  /* Thron auf dem Rücken der großen Kröte */
  function mbThrone(g, r, s) {
    gfPoly(g, [[-0.35 * r, 0.45 * r], [0.35 * r, 0.45 * r], [0.3 * r, -0.05 * r], [-0.3 * r, -0.05 * r]], '#5a4a2a');
    gfPoly(g, [[-0.3 * r, -0.05 * r], [0.3 * r, -0.05 * r], [0.22 * r, -0.35 * r], [0, -0.25 * r], [-0.22 * r, -0.35 * r]], '#c9a24a', 1.2);
    gfEll(g, 0, 0.2 * r, 0.2 * r, 0.16 * r, GF_SIDE[s.side].cl, 0, 1);
  }
}
