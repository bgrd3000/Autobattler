/* Autobattler · Volk „Das Sonnenreich“ (sr) – Florens, 9.12., Auftrag C (claude/auftraege-9.12.md): die 8. Armee.
   Florens: Echsen; Thema „Echsen-Legion klingt gut. Lässt sich das in eine Fantasy-Armee übersetzen? Ohne die Namen?“
   Entwurf und Entscheidungen: claude/echsen-entwurf.md, Bau: claude/sonnenreich.md
   Kaltblütige Echsen eines Sonnenreichs, die Krieg führen wie ein Uhrwerk: Glieder, Schilde, Wurfspeere, Geschütze.
   Schwache, aber schnelle Reiterei auf Läufer-Echsen, wenige Bestien.
   VOLKSREGEL „Ordnung der Glieder“ (Florens: Speersalve und Schildkröte, Gliederwechsel, Kaltblüter)
   · Speersalve: Regimenter mit Wurfspeeren (salve) werfen einmal, sobald ein Feind auf SRQ.salR Schritt heran ist:
     Schaden (SRQ.salF des Angriffs), das Ziel hat SRQ.salT s lang −SRQ.salA Rüstung.
   · Schildkröte: Fußvolk (Linie, Speere, Schwere, Karree) unter Beschuss und nicht im Nahkampf schließt die Schilde –
     halber Fernkampfschaden, Tempo × SRQ.turtleSp. Der Panzerwall und die Schuppenmauer stehen immer so (turtle).
   · Gliederwechsel: Fällt ein Fußregiment im Nahkampf unter SRQ.gw seiner LP und steht ein frisches (ab SRQ.gwFrisch)
     dahinter (bis SRQ.gwR Schritt), tauschen sie die Plätze. Das müde erholt sich hinten (SRQ.gwHeal LP alle 2 s bis
     SRQ.gwBack) und kämpft dann wieder. Einmal je Regiment und Schlacht.
   · Kaltblüter: Hitze (Wüste, Dschungel, Aschenland, klarer Sommer) +1 Initiative, Tempo × 1,1; Kälte und Nässe (Winter,
     Regen, Frost, Winter-Jahreszeit) −1 Initiative, Tempo × 0,85. Zeichendeuter, Sonnenwächter und der Hornkönig
     wärmen (warm): im Umkreis von SRQ.warmR kein Tempo-Abzug durch Kälte.
   KI (in der Schlacht sichtbar): Gleichschritt – die Glieder warten in den ersten SRQ.gleichT s aufeinander, bis kein
   Fußregiment mehr als SRQ.gleich Schritt vor dem hintersten steht (außer ein Feind ist auf SRQ.gleichFeind heran);
   erholende Regimenter bleiben hinten. */
{
  const SRQ = {
    salR: 6, salF: 0.6, salA: 1, salT: 6,
    turtleSp: 0.6,
    gw: 0.4, gwFrisch: 0.8, gwR: 12, gwHeal: 0.03, gwBack: 0.65,
    warmR: 10,
    heiss: { ini: 1, sp: 1.1 }, kalt: { ini: -1, sp: 0.85 },
    gleich: 4, gleichFeind: 12, gleichT: 25
  };
  const isSr = o => !!U[o.t] && U[o.t].fac === 'sr' && !U[o.t].king;
  const SRFUSS = ['linie', 'speere', 'schwer', 'karree'];
  const fuss = o => SRFUSS.includes(ROLE[o.t]);
  /* Klima der Schlacht: 1 heiß, −1 kalt, 0 mild */
  const klima = () => {
    const bio = RX() ? CTX.R.bio : '',
      wx = typeof S !== 'undefined' && S ? S.wx : '',
      jz = typeof jzNow === 'function' ? jzNow() : -1;
    const h = ['wueste', 'dschungel', 'asche'].includes(bio) || (jz === 1 && wx === 'klar'),
      k = bio === 'winter' || wx === 'regen' || wx === 'frost' || jz === 3;
    return h && !k ? 1 : k && !h ? -1 : 0;
  };
  /* unter Beschuss: ein Fernkämpfer hat das Regiment in Reichweite */
  const beschossen = (u, us) => us.some(o => o.hp > 0 && o.side !== u.side && !o.flee && (UB(o).rng || 0) > 1.5 && dist(o, u) <= UB(o).rng * 10 + 4);

  /* Texte der Volks-Fähigkeiten, wenn ein Merkmal sie einem Charakter gibt (chTxt) */
  TRC.salve = () => 'Speersalve: wirft einmal Wurfspeere, wenn der Feind heran ist';
  TRC.warm = () => 'Glutschalen: wärmt die Kaltblüter in der Nähe';
  regVolk('sr', {
    n: 'Sonnenreich',
    gn: 'des Sonnenreichs',
    d: 'Kaltblütige Echsen, die in Gliedern kämpfen: Wurfspeere vor dem Zusammenprall, Schilde gegen Pfeile, frische Reihen für müde. In der Hitze schnell, in der Kälte träge.',
    q: SRQ,
    dis: 1,
    units: {
      sSP: { n: 'Schuppenspeere', r: 'eh', role: 'speere', hp: 34, atk: 3, arm: 2, ini: 4, val: 3, spd: 4.4, cls: 'foot', tr: 40, rk: 4, meta: ['camp'], pike: 2, salve: 1, wp: 'spear', ic: 'spear+sun', dx: 'Junge Echsen mit langem Speer und zwei Wurfspeeren am Schild' },
      sSS: { n: 'Schildschuppen', r: 'el', role: 'linie', hp: 36, atk: 4, arm: 3, ini: 4, val: 3, spd: 4.4, cls: 'foot', tr: 36, rk: 4, meta: ['drill'], salve: 1, wp: 'sword', ic: 'b:pavise|sword', dx: 'Der Kern jedes Glieds: großer Schild, kurze Klinge, zwei Wurfspeere' },
      sSL: { n: 'Schleuderer', r: 'lt', role: 'plaenkler', hp: 16, atk: 3, arm: 0, ini: 6, val: 2, spd: 6, cls: 'foot', tr: 30, rk: 3, meta: ['hunt'], skir: 1, rng: 1.8, wp: 'jav', ic: 'r:rock', dx: 'Flinke Echsen mit Steinschleudern, die vor der Linie schwärmen' },
      sDW: { n: 'Dornwerfer', r: 'hn', role: 'schuetzen', hp: 20, atk: 4, arm: 1, ini: 3, val: 3, spd: 4, cls: 'foot', tr: 24, rk: 3, meta: ['hunt'], rng: 2.6, wp: 'xbow', ic: 'xbow+sun', dx: 'Armbrüste, die eiserne Dornen durch Schild und Schuppe treiben' },
      sLA: { n: 'Läufer', r: 'lo', role: 'leicht', hp: 24, atk: 3, arm: 1, ini: 7, val: 3, spd: 8.5, cls: 'cav', tr: 16, rk: 2, meta: ['recon'], hunt: 1, wp: 'jav', mnt: 'raptor', ic: 'm:raptor|spear', dx: 'Späher auf schnellen Läufer-Echsen' },
      sAS: { n: 'Altschuppen', r: 'et', role: 'schwer', hp: 40, atk: 5, arm: 4, ini: 3, val: 4, spd: 3.6, cls: 'heavy', tr: 24, rk: 4, meta: ['drill'], steady: 1, wp: 'spear', ic: 'b:helm|spear', dx: 'Die Ältesten mit grauen Schuppen stehen im letzten Glied – und weichen nie' },
      sBB: { n: 'Bolzenbock', r: 'hc', role: 'artillerie', hp: 20, atk: 5, arm: 0, ini: 2, val: 3, spd: 2.4, cls: 'siege', tr: 4, rk: 1, meta: ['siege'], rng: 4.4, ic: 'ballista', dx: 'Ein gespanntes Geschütz, das Bolzen so lang wie ein Speer verschießt' },
      sZD: { n: 'Zeichendeuter', r: 'ku', role: 'magier', hp: 18, atk: 1, arm: 0, ini: 3, val: 3, spd: 4, cls: 'foot', tr: 10, rk: 3, meta: ['weather'], heal: 2, warm: 1, wp: 'staff', ic: 'b:sun|staff', dx: 'Liest Himmel und Wind – und hält mit Glutschalen die Kaltblüter warm' },
      sHE: { n: 'Hornechse', r: 'co', role: 'monster', hp: 40, atk: 6, arm: 3, ini: 3, val: 4, spd: 5.5, cls: 'beast', tr: 6, rk: 2, meta: ['scent'], impact: 1, charge: 1, bk: 'horn', wp: '', ic: 'hornbeast', dx: 'Eine gepanzerte Echse mit drei Hörnern, groß wie ein Ochsengespann' },
      /* Stufe 2 */
      sPW: { n: 'Panzerwall', par: ['sSP', 'sSS'], role: 'karree', hp: 56, turtle: 1, wp: 'spear', icon: 'wall', ic: 'x:pavise', dx: 'Schilde oben, vorn und an den Seiten – ein Glied wie eine Schildkröte' },
      sPS: { n: 'Pfahlspeere', par: ['sSP', 'sDW'], role: 'speere', hp: 44, pike: 3, salve: 1, wp: 'spear', icon: 'shspear', ic: 'x:spear', dx: 'Speere hinter eingerammten Pfählen – Reiter laufen sich auf' },
      sKS: { n: 'Kernschuppen', par: ['sSS', 'sAS'], role: 'linie', hp: 50, salve: 1, steady: 1, wp: 'sword', icon: 'shield', ic: 'b:pavise|helm', dx: 'Das Elite-Glied: Veteranen mit Schild und Wurfspeer' },
      sSV: { n: 'Salvenreihe', par: ['sDW', 'sSS'], role: 'schuetzen', hp: 38, rng: 2.6, salve: 1, haste: 0.15, wp: 'xbow', icon: 'bolts', ic: 't:xbow', dx: 'Armbrust und Wurfspeer im Wechsel – die Reihe schießt, bis der Feind da ist, und wirft dann' },
      sSW: { n: 'Steinwerfer', par: ['sBB', 'sSL'], role: 'artillerie', splash: 1, rng: 4.6, cls: 'siege', tr: 4, ic: 'engine+rock', dx: 'Ein Wurfarm, der Felsbrocken in dichte Blöcke schleudert' },
      sRR: { n: 'Raptorenrudel', par: ['sLA', 'sHE'], role: 'leicht', hp: 40, hunt: 2, cls: 'beast', bk: 'raptor', tr: 10, wp: '', icon: 'claws', ic: 't:claws', dx: 'Ein Rudel ungezähmter Läufer, das Fliehende jagt' },
      sPR: { n: 'Panzerreiter', par: ['sLA', 'sAS'], role: 'reiter', hp: 52, charge: 1, impact: 1, mnt: 'raptorH', wp: 'spear', icon: 'lance', ic: 'm:raptor|pole', dx: 'Schwere Echsen in Schuppenpanzern auf gepanzerten Läufern' },
      sSO: { n: 'Sonnenwächter', par: ['sZD', 'sAS'], role: 'schwer', warm: 1, holy: 1, cls: 'heavy', wp: 'pole', icon: 'sun', ic: 'b:sun|pole', dx: 'Tempelwachen mit Glutbecken an den Stangen – in ihrer Nähe ist es immer Mittag' },
      /* Stufe 3: brauchen beim Kombinieren einen Element-Stein (needEl, 19-volk.js) */
      sES: { n: 'Die Erste Schuppe', par: ['sKS', 'sPW'], role: 'linie', needEl: 'R', unbr: 1, salve: 1, steady: 1, wp: 'sword', icon: 'xcrown', ic: 'k:pavise', dx: 'Die Garde des Sonnenthrons. Kein Glied der Ersten Schuppe ist je gewichen' },
      sSM: { n: 'Die Schuppenmauer', par: ['sPW', 'sPS'], role: 'karree', needEl: 'R', turtle: 1, steady: 1, push: 1, wp: 'spear', icon: 'wall', ic: 'k:pavise+spear', dx: 'Eine wandernde Mauer aus Schilden und Speeren, die jeden Angreifer zurückwirft' },
      sGG: { n: 'Das Große Geschütz', par: ['sSW', 'sSV'], role: 'artillerie', needEl: 'F', splash: 1, stun: 1, rng: 5, cls: 'siege', tr: 4, icon: 'ballista', ic: 'k:ballista', dx: 'Ein Wurfgeschütz so groß wie ein Turm; wo es einschlägt, steht keiner mehr' },
      sHK: { n: 'Der Hornkönig', par: ['sSO', 'sRR'], role: 'monster', needEl: 'F', fear: 1, warm: 1, impact: 1, cls: 'beast', bk: 'horn', big: 1.4, tr: 4, wp: '', icon: 'xcrown', ic: 'k:hornbeast', dx: 'Der Priesterkönig auf einer riesigen Hornechse, unter einem Sonnenschirm aus Gold' }
    },
    crit: { sAS: { crit: 0.15, drop: 'steady' } },
    rare: {
      sFE: { k: 'fa', role: 'leicht', beiname: 'auf Feuerechsen', n: 'Feuerechsenreiter', base: 'sLA', src: ['sLA', 'sHE', 'sZD'], x: { burn: 1 }, ab: ['Feuerspucker', 'Treffer setzen in Brand'], ic: 'm:raptor|flame', dx: 'Läufer, deren Reittiere Glut aus dem Maul spucken' },
      sGS: { k: 'fa', role: 'plaenkler', beiname: 'aus dem Sand', n: 'Sandschleicher', base: 'sSL', src: ['sSL', 'sDW', 'sLA'], x: { blink: 1 }, ab: ['Aus dem Sand', 'taucht alle 7 s neben dem schwächsten Gegner auf'], ic: 'dagger+sun', dx: 'Echsen, die sich im Sand eingraben und hinter den Linien auftauchen' },
      sTB: { k: 'we', role: 'monster', beiname: 'des Tempels', n: 'Tempelbulle', base: 'sHE', src: ['sHE', 'sAS', 'sSP'], st: { atk: 2 }, ab: ['Goldhorn', '+2 Angriff'], ic: 'hornbeast+sun', dx: 'Eine heilige Hornechse mit vergoldeten Hörnern' },
      sSG: { k: 'we', role: 'artillerie', beiname: 'des Sonnenspiegels', n: 'Sonnenspiegel', base: 'sBB', src: ['sBB', 'sZD', 'sDW'], hpF: 1.3, ab: ['Brennglas', '+30 % LP'], ic: 'engine+sun', dx: 'Ein Geschütz mit einem Spiegel aus poliertem Gold, der das Licht bündelt' },
      sOR: { k: 'sl', role: 'magier', beiname: 'des Orakels', n: 'Sonnenorakel', base: 'sZD', src: ['sZD', 'sSS', 'sSL'], xs: ['a'], ab: ['Prophezeiung', 'trägt zusätzlich ein ✦ Artefakt'], ic: 'eye+sun', dx: 'Eine uralte Seherin, die das Ende jeder Schlacht schon kennt' },
      sFL: { k: 'ne', role: 'flieger', beiname: 'auf Flugechsen', n: 'Flugechsenreiter', base: 'ePG', src: ['sLA', 'sSL', 'sDW'], ab: ['Neu im Heer', 'Flieger – sonst fliegt keine Echse'], ic: 'm:falcon|sun', dx: 'Leichte Echsen auf ledrigen Flugechsen' }
    },
    chars: {
      sGF: { fac: 'sr', n: 'Gliedführer', rk: 1, need: ['t', 'l'], ic: 'ic-SI', fx: { arm: 1 } },
      sFC: { fac: 'sr', n: 'Feldscherin', rk: 2, need: ['u', 'l'], ic: 'u-vial', fx: { heal: 2 } },
      sBO: { fac: 'sr', n: 'Bolzenmeister', rk: 2, need: ['h', 'k'], ic: 'u-ballista', fx: { atk: 1, vis: 1 } },
      sRA: { fac: 'sr', n: 'Läuferführer', rk: 2, need: ['o', 't'], ic: 'u-wolf', fx: { atk: 1, spd: 0.5 } },
      sEP: { fac: 'sr', n: 'Erster Speer', rk: 3, gen: 1, need: ['s', 'k'], ic: 'ic-GE', fx: { aura: 1 } },
      sFH: { fac: 'sr', n: 'Feldmeister', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} }
    },
    heroes: {
      hSR1: { hf: 'sr', base: 'sGF', rk: 1, n: 'Vessk Schildnarbe', ti: 'Gliedführer der Ersten Schuppe', fx: { arm: 2, tr: { steady: 1 } }, art: ['xSR1', 'Narbenschild', { arm: 2, ini: 1 }, null, 'SI', '#8a6a3a'], lore: 'Sein Schild trägt dreiundvierzig Kerben. Jede ist ein Glied, das hinter ihm nicht gebrochen ist.' },
      hSR2: { hf: 'sr', base: 'sFC', rk: 2, n: 'Mutter Ishka', ti: 'Glutpriesterin', fx: { heal: 3, tr: { mend: 2 } }, art: ['xSR2', 'Glutschale', { hp: 8 }, null, 'KL', '#d08a2a'], lore: 'Sie trägt die Sonne in einer Schale. Wer friert, kommt zu ihr – und wer stirbt, auch.' },
      hSR3: { hf: 'sr', base: 'sEP', rk: 3, gen: 1, n: 'Kaltar Goldschuppe', ti: 'Feldherr des Sonnenthrons', fx: { aura: 2, tr: { banner: 1 } }, art: ['xSR3', 'Sonnenstandarte', { atk: 2, hp: 6 }, null, 'GE', '#e0b040'], lore: 'Er hat nie eine Schlacht verloren, die er selbst geplant hat. Die anderen erwähnt er nicht.' }
    },
    cpxOwn: { hSR1: { cl: '#6a5a3a' }, hSR2: { sex: 'w', cl: '#8a4a20' }, hSR3: { cl: '#8a6a20' } },
    nem: ['Tzess', 'Varrok', 'Ixil', 'Shakkar'],
    ai: { linie: 0.5, fern: 0.25, reiter: 0.1, spezial: 0.15 },
    cpx: { sk: '#7a9a5a', hr: '#4a6a3a', mt: '#8a7a50', cl: '#8a3a2a', fur: '#6a5a3a', ac: '#e0b040', ey: '#e8c040' },
    cpxParts(p) {
      p.head = 'headLizard';
      p.hair = null;
      p.beard = null;
      if (p.hat !== 'crown' && p.hat !== 'helmGreat') p.hat = null;
      p.top = null;
    },
    fsh: 'M24 2L44 12V30C44 38 36 44 24 47 12 44 4 38 4 30V12Z',
    flag: 'M7 6H37V30L22 38 7 30Z',
    campSym:
      '<circle fill="currentColor" cx="12" cy="9" r="4.6"/><path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 1.2V2.8M12 15.2V16.8M4.2 9H5.8M18.2 9H19.8M6.4 3.4L7.6 4.6M16.4 13.4L17.6 14.6M6.4 14.6L7.6 13.4M16.4 4.6L17.6 3.4"/><path fill="currentColor" d="M3 23L6 18H18L21 23Z"/>',
    /* Lager auf dem Feld (41-board.js; Florens, 10.12.: „noch detailreicher“): Legionslager mit Wall und Toren, Zeltreihen,
       Stufentempel mit Sonnenscheibe, Feuerbecken an den Ecken, Raptorenpferch, Schildstapel, Speerständer, Wasserkrüge */
    camp: ({ T, zelt, staender, fass, kiste }) => {
      const becken = (x, y) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#6a4a2a" ${T}/><circle cx="${x}" cy="${y}" r=".85" fill="#ff9a2a" class="cfire"/><circle cx="${x}" cy="${y}" r=".38" fill="#ffe08a"/>`;
      let o = `<rect x="4" y="5" width="32" height="30" rx="1.5" fill="#6a5a3a" opacity=".9" stroke="#000" stroke-width=".4"/><rect x="6.4" y="7.4" width="27.2" height="25.2" fill="#b89a62" stroke="#000" stroke-width=".4"/>`;
      o += `<rect x="18" y="4.6" width="4" height="3" fill="#b89a62"/><rect x="18" y="32.4" width="4" height="3" fill="#b89a62"/><path d="M20 7.4V32.6M6.4 20H33.6" stroke="#a08550" stroke-width="1.4"/>`;
      for (const y of [10.6, 15]) for (const x of [9.4, 13.6, 26.4, 30.6]) o += zelt(x, y, 3.2, 2.6, '#c8a058', '#a88040');
      for (const y of [25, 29.4]) for (const x of [9.4, 13.6]) o += zelt(x, y, 3.2, 2.6, '#c8a058', '#a88040');
      o += `<rect x="15.2" y="15.2" width="9.6" height="9.6" fill="#c8b07a" ${T}/><rect x="16.6" y="16.6" width="6.8" height="6.8" fill="#d8c48a" ${T}/><rect x="18" y="18" width="4" height="4" fill="#e8d8a0" ${T}/>`;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        o += `<path d="M${20 + Math.cos(a) * 1.6} ${20 + Math.sin(a) * 1.6}L${20 + Math.cos(a) * 2.6} ${20 + Math.sin(a) * 2.6}" stroke="#e0a020" stroke-width=".6"/>`;
      }
      o += `<circle cx="20" cy="20" r="1.4" fill="#f0b830" ${T}/>`;
      o += becken(8.2, 9.2) + becken(31.8, 9.2) + becken(8.2, 30.8) + becken(31.8, 30.8);
      o += `<rect x="24" y="24.2" width="8.4" height="7.2" fill="#9a8050" stroke="#5a3a1a" stroke-width=".45" stroke-dasharray=".8 .5"/>`;
      for (const [x, y, d] of [[26.4, 26.6, 20], [29.8, 28.8, -30]]) o += `<ellipse transform="rotate(${d} ${x} ${y})" cx="${x}" cy="${y}" rx="1.6" ry=".8" fill="#7a9a4a" ${T}/><path transform="rotate(${d} ${x} ${y})" d="M${x - 1.5} ${y}l-1.4 .4" stroke="#7a9a4a" stroke-width=".5"/>`;
      for (const [x, y] of [[16, 27.6], [17.4, 28.4], [16.4, 29.4]]) o += `<circle cx="${x}" cy="${y}" r=".9" fill="#a87838" ${T}/><circle cx="${x}" cy="${y}" r=".35" fill="#e8c04a"/>`;
      o += staender(20, 30.6, 3, '#d8d0c0') + fass(22.6, 27.4, 0.7, '#b86a3a') + fass(23.6, 28.6, 0.7, '#b86a3a');
      return o;
    },
    icons: {
      raptor: (F, K) => `<path ${F} d="M3 21L6.6 14.6C5.4 12.4 6 9.6 8.4 8.4L13 6.4 15.6 2.6 21.4 3.6 19 5.4 21 6.4 16.4 7.4 15.4 10.6C15 13.6 13 15.8 10.4 16.4L11.6 21.4 9.6 21.4 8.6 17.4 7.2 18Z"/><circle ${K} cx="17.6" cy="4.4" r=".8"/>`,
      hornbeast: (F, K) => `<path ${F} d="M4 15C4 10.6 7.4 7.6 12 7.6S20 10.6 20 15 17 21.4 12 21.4 4 19.4 4 15Z"/><path ${F} d="M5.4 9.4C5.4 5.6 8.4 3 12 3S18.6 5.6 18.6 9.4L16.4 8.4C15.6 6.6 14 5.6 12 5.6S8.4 6.6 7.6 8.4Z"/><path ${F} d="M8.6 9L6.4 1.4 10 8ZM15.4 9L17.6 1.4 14 8ZM12 12L11 7.6H13Z"/><circle ${K} cx="9" cy="13" r="1"/><circle ${K} cx="15" cy="13" r="1"/>`
    },
    gfx: {
      pal: { sk: '#7a9a5a', hr: '#4a6a3a', mt: '#8a7a50', fur: '#6a5a3a', wood: '#6a4a2a', horse: '#6a8a4a' },
      folk: { sc: 1, sw: 1, sd: 0.55 },
      /* Rücken: langer Schwanz unter dem Umhang */
      back(g, r, s, P) {
        g.lineCap = 'round';
        g.strokeStyle = '#1a2214';
        g.lineWidth = r * 0.26;
        g.beginPath();
        g.moveTo(0, 0.3 * r);
        g.quadraticCurveTo(-0.3 * r, 0.9 * r, 0.05 * r, 1.45 * r);
        g.stroke();
        g.strokeStyle = gfMix(P.sk, 0.85);
        g.lineWidth = r * 0.18;
        g.stroke();
        return false;
      },
      /* Kopf von oben: breite Echsenschnauze nach vorn, Kamm, gelbe Augen; Schwere mit Bronzehelm */
      head(g, r, fc, side, P, heavy) {
        const y = -0.02 * r;
        gfEll(g, 0, y - 0.36 * r, 0.2 * r, 0.32 * r, P.sk);
        gfEll(g, 0, y, 0.33 * r, 0.32 * r, heavy ? '#a07a3a' : P.sk);
        if (heavy) gfPoly(g, [[-0.05 * r, y - 0.3 * r], [0.05 * r, y - 0.3 * r], [0.04 * r, y + 0.3 * r], [-0.04 * r, y + 0.3 * r]], '#c03a2a');
        else for (const k of [0.05, 0.18, 0.31]) gfEll(g, 0, y + (k - 0.12) * r, 0.05 * r, 0.06 * r, P.hr, 0, 0);
        for (const k of [-1, 1]) gfEll(g, k * 0.15 * r, y - 0.2 * r, 0.06 * r, 0.05 * r, '#e8c040', 0, 0);
        return true;
      },
      paint(g, r, s, f) {
        const u = U[s.u] || {};
        if (s.b === 'beast' && u.bk === 'horn') {
          const m = u.big || 1;
          g.scale(m, m);
          srHorn(g, r, s, f, /könig/i.test(u.n || ''));
          return true;
        }
        if (s.b === 'beast' && u.bk === 'raptor') return srPack(g, r, s, f), true;
        if (s.b === 'cav') {
          g.scale(GF_RIDE.m, GF_RIDE.m);
          srRaptor(g, r, s, f, u.mnt === 'raptorH');
          g.translate(0, 0.05 * r);
          g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
          gfMan(g, r, { ...s, heavy: s.heavy }, f === 1 || f === 2 ? 0 : f);
          return true;
        }
        return false;
      }
    },
    battle: {
      setup(us, side) {
        const own = us.filter(o => o.side === side && isSr(o));
        if (!own.length) return;
        const k = klima(),
          K = k > 0 ? SRQ.heiss : k < 0 ? SRQ.kalt : null;
        own.forEach(o => {
          /* eigene Werte je Regiment, damit die Schildkröte nur dieses Regiment schützt */
          if (fuss(o)) {
            o.B = o.B || Object.assign({}, U[o.t]);
            o.srRh = !!o.B.rhalf;
          }
          if (K) {
            o.ini = Math.max(1, o.ini + K.ini);
            o.srSp = K.sp;
          }
        });
        if (K) CTX.ev.push(vbEv(k > 0 ? 'srHeiss' : 'srKalt', own[0]));
      },
      fx(u, us, ev) {
        /* Wurfspeer-Treffer klingt ab (alle Regimenter) */
        if (u.svA && CTX.t >= u.svA) {
          u.arm += u.svN || 0;
          u.svA = 0;
          u.svN = 0;
        }
        if (!isSr(u)) return;
        const T = UB(u);
        /* Speersalve: einmal, sobald ein Feind nah ist */
        if (T.salve && !u.svD && !u.flee) {
          const o = us
            .filter(x => x.hp > 0 && x.side !== u.side && !UB(x).king && gapAB(x, u) <= SRQ.salR)
            .sort((a, b) => gapAB(a, u) - gapAB(b, u))[0];
          if (o) {
            u.svD = 1;
            const v = Math.max(1, Math.round(u.atk * SRQ.salF));
            hurt(o, v, us, u);
            if (o.hp > 0 && !o.svA) {
              o.svN = Math.min(SRQ.salA, o.arm || 0);
              o.arm -= o.svN;
              o.svA = CTX.t + SRQ.salT;
            }
            ev.push(vbEv('srS', u, { b: [o.x, o.y], tid: o.id, tn: o.t, v }));
          }
        }
        /* Schildkröte */
        if (u.B && fuss(u)) {
          const t = !!T.turtle || (!u.pin && beschossen(u, us));
          u.B.rhalf = t || u.srRh;
          if (t && !u.srT && !T.turtle) ev.push(vbEv('srT', u));
          u.srT = t;
        }
        /* Wärme der Zeichendeuter und Sonnenwächter */
        if (T.warm) us.forEach(o => o.hp > 0 && o.side === u.side && isSr(o) && dist(o, u) <= SRQ.warmR && (o.srW = CTX.t + 2.5));
        /* Gliederwechsel */
        if (u.pin && !u.svW && fuss(u) && u.hp < u.max * SRQ.gw) {
          const fw = vbFwd(u.side),
            o = us
              .filter(x => x !== u && x.hp >= x.max * SRQ.gwFrisch && x.side === u.side && isSr(x) && fuss(x) && !x.pin && !x.flee && !x.srR && (x.y - u.y) * fw < 0 && dist(x, u) <= SRQ.gwR)
              .sort((a, b) => dist(a, u) - dist(b, u))[0];
          if (o) {
            [u.x, o.x] = [o.x, u.x];
            [u.y, o.y] = [o.y, u.y];
            u.svW = 1;
            u.srR = 1;
            u.pin = null;
            ev.push(vbEv('srG', o, { b: [u.x, u.y], tid: u.id, tn: u.t }));
          }
        }
        /* erholt sich hinten */
        if (u.srR) {
          if (u.hp >= u.max * SRQ.gwBack || u.flee) u.srR = 0;
          else if (!u.pin) vbHeal(u, u.max * SRQ.gwHeal, ev);
        }
      },
      speed(u, f) {
        let k = u.srSp || 1;
        if (k < 1 && u.srW > CTX.t) k = 1;
        if (u.srT) k *= SRQ.turtleSp;
        return f * k;
      },
      goal(A, g) {
        const { u, foesA } = A;
        u.vk = '';
        if (u.flee) return g;
        const near = r => foesA.some(o => !UB(o).king && gapAB(o, u) < r);
        /* erholendes Glied bleibt hinten, solange kein Feind heran ist */
        if (u.srR && !near(4)) return (u.vk = 'srRuht'), A.still(), null;
        /* Gleichschritt der Glieder zu Beginn */
        if (fuss(u) && !u.pin && CTX.t < SRQ.gleichT && !near(SRQ.gleichFeind)) {
          const fw = vbFwd(u.side),
            L = CTX.us.filter(o => o.hp > 0 && o.side === u.side && isSr(o) && fuss(o) && !o.flee && !o.srR);
          if (L.length > 1) {
            const hinten = Math.min(...L.map(o => o.y * fw));
            if (u.y * fw - hinten > SRQ.gleich) return (u.vk = 'srGleich'), A.still(), null;
          }
        }
        return g;
      }
    },
    abil: {
      salve: ['Speersalve', `wirft einmal Wurfspeere, sobald ein Feind nur noch ${SRQ.salR} Schritt entfernt ist: ${Math.round(SRQ.salF * 100)} % Angriff, Ziel ${SRQ.salT} s lang −${SRQ.salA} Rüstung`],
      turtle: ['Schildkröte', 'hält die Schilde immer geschlossen: halber Fernkampfschaden, langsamer'],
      warm: ['Glutschalen', `wärmt die Kaltblüter bis ${SRQ.warmR} Schritt: kein Tempo-Abzug durch Kälte`]
    },
    tasks: {
      srGleich: ['═', 'h', 'Wartet auf das Glied'],
      srRuht: ['✚', 'h', 'Erholt sich hinter dem Glied']
    },
    txt: {
      srHeiss: e => `${e.side ? 'Gegner' : 'Du'}: Die Sonne wärmt das Sonnenreich – flinker und schneller.`,
      srKalt: e => `${e.side ? 'Gegner' : 'Du'}: Kälte macht das Sonnenreich träge.`,
      srS: (e, who, n, tn) => `${who}: ${uNSatz(n, 'wirft')} Wurfspeere ${prUN('auf', tn, 'a', 1)} (${e.v}).`,
      srT: (e, who, n) => `${who}: ${uNSatz(n, 'schließt')} die Schilde.`,
      srG: (e, who, n, tn) => `${who}: Gliederwechsel – ${uNSatz(n, 'rückt')} ${prUN('für', tn, 'a', 1)} vor.`
    },
    vfx: {
      srS: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 2.4, '#c8a058'),
      srT: e => typeof fxRing === 'function' && fxRing(e.a[0], e.a[1], 3.2, '#e0b040'),
      srG: e => typeof fxRing === 'function' && fxRing(e.a[0], e.a[1], 4, '#e0b040')
    },
    events: {
      sr_kaelte: {
        n: 'Kalte Nächte',
        when: 'any',
        need: X => S.fac === 'sr' && (X.bio === 'winter' || (typeof jzNow === 'function' && jzNow() === 3)),
        w: 4,
        why: () => 'Kälte',
        t: () => 'Der Reif liegt auf den Zelten. Die Echsen liegen starr und wollen nicht aufstehen.',
        o: [
          { n: 'Glutschalen entzünden', d: () => '2 Holz: alle Regimenter fliehen in der nächsten Schlacht nicht.', ok: () => evStone('h').length > 1, go: () => (evPay('h'), evPay('h'), ew.calm(evRegs()), 'Rauch und Wärme. Das Lager erwacht.') },
          { n: 'Ausharren', d: () => ewD.big(evRegs(), 'ini', -2, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ini', -2), 'Steife Glieder, langsame Schritte.') }
        ]
      },
      sr_sonnenfest: {
        n: 'Das Sonnenfest',
        when: 'any',
        need: X => S.fac === 'sr' && ['wueste', 'dschungel', 'asche', 'steppe'].includes(X.bio),
        w: 3,
        why: X => bioName(X.bio),
        t: () => 'Die Sonne steht im Zenit. Die Zeichendeuter rufen zum Fest des Lichts.',
        o: [
          { n: 'Feiern', d: () => ewD.big(evRegs(), 'atk', 1, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'atk', 1), 'Gesänge bis in die Nacht.') },
          { n: 'Ein Gelege bewachen', d: () => 'Ein Regiment Läufer in die Reserve.', go: () => `${evNeuSatz('sLA', 'schlüpft')} – und ist schon groß.` }
        ]
      },
      sr_drill: {
        n: 'Der Drill',
        when: 'any',
        need: () => S.fac === 'sr',
        w: 3,
        why: () => 'Sonnenreich',
        t: () => 'Der Erste Speer lässt die Glieder üben: Wechseln, Schließen, Werfen. Bis es sitzt.',
        o: [
          { n: 'Üben bis zur Nacht', d: () => `${ewD.big(ewTop(evRegs(), 2), 'arm', 1, 'Deine zwei besten Regimenter')}; alle anderen beginnen müde (−10 % LP).`, go: () => (ew.big(ewTop(evRegs(), 2), 'arm', 1), ew.wnd(evRegs().filter(u => !ewTop(evRegs(), 2).includes(u)), 10), 'Die Glieder bewegen sich wie eines.') },
          { n: 'Schonen', d: () => 'Nichts geschieht.', go: () => 'Morgen wieder.' }
        ]
      },
      sr_haeutung: {
        n: 'Häutung',
        when: 'any',
        need: () => S.fac === 'sr',
        w: 3,
        why: () => 'Sonnenreich',
        t: () => 'Die Alten häuten sich. Für zwei Tage ist ihre neue Schuppe weich – danach härter als je zuvor.',
        o: [
          { n: 'Warten', d: () => `${ewD.big(ewTop(evRegs(), 1), 'arm', 2, 'Dein bestes Regiment')}.`, go: () => (ew.big(ewTop(evRegs(), 1), 'arm', 2), 'Die neue Schuppe glänzt.') },
          { n: 'Die alte Haut verkaufen', d: () => '2 Leder (Güte 2).', go: () => `Händler zahlen gut: ${evGain(2, 'l', 2)}.` }
        ]
      }
    },
    rules:
      '<b>Sonnenreich:</b> Kaltblütige Echsen, die in Gliedern kämpfen. <b>Speersalve:</b> Linie, Speere und Salvenreihe werfen einmal Wurfspeere, sobald ein Feind auf 6 Schritt heran ist – 60 % Angriff, das Ziel hat 6 s lang −1 Rüstung. <b>Schildkröte:</b> Fußvolk unter Beschuss, das nicht im Nahkampf steht, schließt die Schilde: halber Fernkampfschaden, aber langsamer. <b>Gliederwechsel:</b> Fällt ein Fußregiment im Nahkampf unter 40 % LP und steht ein frisches dahinter, tauschen sie die Plätze; das müde erholt sich hinten. <b>Kaltblüter:</b> In Hitze (Wüste, Dschungel, Aschenland, klarer Sommer) +1 Initiative und schneller, in Kälte und Nässe (Winter, Regen, Frost) −1 Initiative und langsamer; Zeichendeuter, Sonnenwächter und der Hornkönig wärmen die Nachbarn.'
  });

  /* ── Zeichnungen ── */
  /* Läufer-Echse von oben: schlanker Leib, langer Schwanz, kräftige Hinterbeine, Kopf nach vorn; schwer mit Panzerplatten */
  function srRaptor(g, r, s, fr, heavy) {
    const c = heavy ? '#5a6a40' : '#7a9a4a',
      run = fr === 1 ? 1 : fr === 2 ? -1 : 0;
    gfStick(g, 0, 0.5 * r, -run * 0.25 * r, 1.9 * r, r * 0.24, gfMix(c, 0.85));
    for (const k of [-1, 1]) gfStick(g, k * 0.32 * r, 0.25 * r, k * 0.55 * r, (0.65 + k * run * 0.25) * r, r * 0.2, gfMix(c, 0.75));
    gfEll(g, 0, 0, 0.42 * r, 0.8 * r, c);
    gfStick(g, 0, -0.55 * r, 0, -1.15 * r, r * 0.2, c);
    gfEll(g, 0, -1.3 * r, 0.2 * r, 0.32 * r, gfMix(c, 1.08));
    for (const k of [-1, 1]) gfEll(g, k * 0.1 * r, -1.35 * r, 0.05 * r, 0.05 * r, '#e8c040', 0, 0);
    if (heavy) for (const y of [-0.35, 0, 0.35]) gfEll(g, 0, y * r, 0.36 * r, 0.12 * r, '#a07a3a', 0, 0.8);
    gfEll(g, 0, 0.05 * r, 0.36 * r, 0.3 * r, GF_SIDE[s.side].cl, 0, 1.2);
  }
  /* Hornechse von oben: breiter gepanzerter Leib, Nackenschild, drei Hörner; der König mit goldenem Schirm */
  function srHorn(g, r, s, fr, koenig) {
    const c = '#6a7a4a',
      walk = fr === 1 ? 1 : fr === 2 ? -1 : 0;
    gfStick(g, 0, 0.7 * r, walk * 0.2 * r, 1.6 * r, r * 0.3, gfMix(c, 0.85));
    for (const [x, y, k] of [[-1, -0.4, 1], [1, -0.4, -1], [-1, 0.5, -1], [1, 0.5, 1]]) gfStick(g, x * 0.45 * r, y * r, x * 0.9 * r, (y + k * walk * 0.18) * r, r * 0.2, gfMix(c, 0.75));
    gfEll(g, 0, 0.1 * r, 0.75 * r, 0.95 * r, c);
    for (const [x, y] of [[-0.3, 0.3], [0.3, 0.3], [0, 0.65], [0, -0.05]]) gfEll(g, x * r, y * r, 0.14 * r, 0.12 * r, gfMix(c, 0.8), 0, 0);
    gfEll(g, 0, -0.9 * r, 0.8 * r, 0.32 * r, gfMix(c, 1.12), 0, 1.2);
    gfEll(g, 0, -1.15 * r, 0.32 * r, 0.32 * r, gfMix(c, 1.05));
    for (const k of [-1, 1]) gfPoly(g, [[k * 0.18 * r, -1.25 * r], [k * 0.3 * r, -1.3 * r], [k * 0.28 * r, -1.95 * r]], '#e8e0c8', 1);
    gfPoly(g, [[-0.07 * r, -1.4 * r], [0.07 * r, -1.4 * r], [0, -1.75 * r]], '#e8e0c8', 1);
    gfEll(g, 0, 0.1 * r, 0.45 * r, 0.28 * r, GF_SIDE[s.side].cl, 0, 1.2);
    if (koenig) {
      gfEll(g, 0, 0.1 * r, 0.7 * r, 0.7 * r, 'rgba(224,176,64,.55)', 0, 1);
      gfEll(g, 0, 0.1 * r, 0.12 * r, 0.12 * r, '#e0b040', 0, 1);
    }
  }
  /* Raptorenrudel: drei kleine Läufer */
  function srPack(g, r, s, fr) {
    for (const [x, y, a] of [[-0.6, 0.3, -0.2], [0.55, 0.1, 0.25], [0, -0.45, 0]]) {
      g.save();
      g.translate(x * r, y * r);
      g.rotate(a);
      g.scale(0.55, 0.55);
      srRaptor(g, r, s, fr, false);
      g.restore();
    }
  }
}
