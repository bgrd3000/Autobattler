/* Autobattler · Volk „Der Welkende Hain“ (gr) – Florens, 2.12.: claude/voelker-twist.md, Bau claude/voelker-hain-moor.md
   Ein gestorbener Wald, dessen Hüter nicht gehen wollen. Moderkrieger mit Wurzeln statt Sehnen, Geisterdryaden,
   Krähen, Pilze und faule Baumriesen.
   VOLKSREGEL „Welken und Keimen“
   · Totholz: Zu Beginn wächst unter dem Heer ein Wäldchen aus totem Holz. Jedes Regiment, das fällt – eigenes oder
     feindliches –, lässt Totholz zurück; die Sporenschleudern säen es dazu dort, wo sie einschlagen. Totholz ist Wald
     (Deckung, Sicht 8), nur kahl und grau (Gelände-Art 'T', 20-world.js). Feuer brennt es nieder. Im Blütenland
     wächst nichts nach (nur das Wäldchen zu Beginn).
   · Im Totholz heilen die Regimenter des Hains 1,5 % LP alle 2 s und gehen ungebremst; Feinde darin legen Mutproben
     mit −1 ab.
   · Wurzelbindung: Alle sind untot (fliehen nie). Wer länger als 20 s weiter als 20 Schritt vom Totholz entfernt
     ist, verliert alle 2 s 4 % LP.
   KI (in der Schlacht sichtbar): Das Fußvolk rückt Feld für Feld vor – nicht weiter als 10 Schritt über den Rand des
   Totholzes, solange kein Feind nahe ist (höchstens 40 s, nicht bei Stillstand). Dryaden lauern im Totholz, bis
   Feinde auf 18 Schritt heran sind. Wer schwer verwundet ist, zieht sich ins Totholz zurück und wächst nach; wer zu
   lange draußen war, kehrt um. */
{
  /* ── Totholz ── */
  const isGr = o => !!U[o.t] && U[o.t].fac === 'gr' && !U[o.t].king;
  const inDead = o => {
    if (!RX() || !CTX.R.dead) return false;
    const i = ci(o.x, o.y);
    return CTX.R.dead[i] === 1 && CTX.R.ter[i] === 1;
  };
  /* Totholz-Flecken der Schlacht (Mitte, Halbmesser) – verbrannte Flecken fallen weg, wenn ihre Mitte Asche ist */
  const deadMods = () => (RX() && CTX.R.dead ? CTX.mods.filter(m => m.k === 'T' && CTX.R.dead[ci(m.x, m.y)]) : []);
  /* Abstand zum nächsten Totholz (0 = darin) */
  const deadDist = o => {
    if (inDead(o)) return 0;
    let d = 1e9;
    for (const m of deadMods()) d = Math.min(d, Math.max(0, Math.hypot(m.x - o.x, m.y - o.y) - m.r * 0.75));
    return d;
  };
  const GRQ = { cap: 28, heal: 0.015, away: 20, rad: 20, wither: 0.04, push: 10, hold: 40, lurk: 18, low: 0.35, ret: 12,
    /* Wald wächst im Kampf: Baumwesen pflanzen alle treeT s, wo sie stehen (Halbmesser treeR); anderes Fußvolk des Hains,
       das holdT s auf der Stelle steht, ebenso (Halbmesser holdR). Alles zählt gegen cap. */
    treeT: 6, treeR: 3.6, holdT: 10, holdR: 2.8 };
  /* pflanzen – nicht, wo schon Totholz steht, und höchstens GRQ.cap Flecken je Schlacht (jeder Fleck zeichnet das Gelände neu) */
  const plant = (x, y, r) =>
    !!RX() &&
    !(CTX.R.dead && CTX.R.dead[ci(x, y)] && CTX.R.ter[ci(x, y)] === 1) &&
    CTX.mods.filter(m => m.k === 'T').length < GRQ.cap &&
    addMod({ k: 'T', x, y, r });
  const grows = () => !!RX() && CTX.R.bio !== 'bluete';
  const gardener = o => o.ch && (o.ch === 'gGG' || (typeof HERO !== 'undefined' && HERO[o.ch] && HERO[o.ch].base === 'gGG'));

  regVolk('gr', {
    n: 'Welkender Hain',
    gn: 'des Welkenden Hains',
    d: 'Ein gestorbener Wald, dessen Hüter nicht gehen wollen. Wo sie kämpfen, wächst Totholz – darin heilen sie. Fliehen nie.',
    /* Stellschrauben der Volksregel (für Messungen) */
    q: GRQ,
    dis: -1,
    all: { unbr: 1 },
    units: {
      gMK: { n: 'Moderkrieger', r: 'el', role: 'linie', hp: 30, atk: 5, arm: 1, ini: 4, val: 3, spd: 4.3, cls: 'foot', tr: 40, rk: 4, meta: ['drill'], br: 1, wp: 'sword', ic: 'x:sword,root', dx: 'Gefallene Krieger, deren Sehnen zu Wurzeln geworden sind' },
      gWL: { n: 'Wurzelleichen', r: 'cu', role: 'horde', hp: 48, atk: 2, arm: 0, ini: 3, val: 2, spd: 3.8, cls: 'foot', horde: 90, rk: 5, meta: ['camp'], swarm: 1, wp: '', ic: 'r:root', dx: 'Leichen, die das Wurzelwerk aus der Erde zieht und weiterschleppt' },
      gTS: { n: 'Totholzspeere', r: 'eh', role: 'speere', hp: 38, atk: 3, arm: 2, ini: 3, val: 3, spd: 4, cls: 'foot', tr: 44, rk: 4, meta: ['camp'], pike: 2, wp: 'spear', ic: 'spear+thorn', dx: 'Speere aus geschältem Totholz, die Spitzen im Feuer gehärtet' },
      gGD: { n: 'Geisterdryaden', r: 'au', role: 'plaenkler', hp: 18, atk: 3, arm: 0, ini: 6, val: 3, spd: 6, cls: 'foot', tr: 24, rk: 3, meta: ['hunt'], skir: 1, rng: 1.6, vis: 3, stealth: 1, wp: 'jav', ic: 'ghost+leaf', dx: 'Geister der Bäume, die einst hier standen – im Totholz kaum zu sehen' },
      gDB: { n: 'Dornbogner', r: 'hn', role: 'schuetzen', hp: 16, atk: 2, arm: 0, ini: 3, val: 2, spd: 4, cls: 'foot', tr: 36, rk: 3, meta: ['hunt'], rng: 2.2, wp: 'bow', ic: 'bow+thorn', dx: 'Bogenschützen mit Pfeilen aus Schwarzdorn' },
      gKS: { n: 'Krähenschwarm', r: 'la', role: 'flieger', hp: 18, atk: 3, arm: 0, ini: 7, val: 3, spd: 9, cls: 'fly', fly: 1, tr: 16, rk: 2, meta: ['scent'], hunt: 2, wp: '', ic: 'crow', dx: 'Aaskrähen, die den Verwundeten die Augen aushacken' },
      gGH: { n: 'Geisterhirsche', r: 'co', role: 'leicht', hp: 24, atk: 5, arm: 0, ini: 7, val: 3, spd: 9, cls: 'beast', tr: 14, rk: 2, meta: ['recon'], hunt: 1, wp: '', bk: 'stag', ic: 'stag', dx: 'Bleiche Hirsche aus Nebel und Knochen, schneller als jeder Reiter' },
      gTJ: { n: 'Totenjäger', r: 'eo', role: 'reiter', hp: 32, atk: 7, arm: 2, ini: 4, val: 4, spd: 7, cls: 'cav', tr: 15, rk: 2, meta: ['morale'], charge: 1, wp: 'spear', mnt: 'stag', ic: 'm:stag|spear', dx: 'Jäger, die nach dem Tod nicht aufhören konnten – auf Hirschskeletten' },
      gFS: { n: 'Fauler Schrat', r: 'hh', role: 'monster', hp: 52, atk: 6, arm: 3, ini: 3, val: 4, spd: 5, cls: 'beast', bd: 'giant', tr: 6, rk: 2, meta: ['morale'], fear: 1, tree: 1, wp: '', ic: 'tree+skull', dx: 'Ein fauliger Baumriese, dem Pilze aus der Rinde wachsen' },
      gPH: { n: 'Pilzhexer', r: 'uk', role: 'magier', hp: 18, atk: 1, arm: 0, ini: 3, val: 3, spd: 4, cls: 'foot', tr: 10, rk: 3, meta: ['weather'], rng: 3, plague: 1, wp: 'staff', ic: 'b:mushroom|staff', dx: 'Hexer, die Sporenwolken aus Totenpilzen werfen' },
      gSS: { n: 'Sporenschleuder', r: 'nu', role: 'artillerie', hp: 20, atk: 3, arm: 0, ini: 1, val: 3, spd: 2.5, cls: 'siege', tr: 4, rk: 1, meta: ['siege'], rng: 4, splash: 1, sporeT: 1, sym: 'u-sling', ic: 'engine+mushroom', dx: 'Schleudern, die Pilzballen werfen – wo sie platzen, wächst Totholz' },
      gBW: { n: 'Borkenwache', r: 'ht', role: 'schwer', hp: 38, atk: 4, arm: 3, ini: 3, val: 4, spd: 3.6, cls: 'heavy', tr: 26, rk: 4, meta: ['camp'], rhalf: 1, wp: 'shield', ic: 'shield+root', dx: 'Tote in Rüstungen aus Borke, die Schilde aus Wurzelholz' },
      /* Baumwesen (Florens, 4.12.: „mehr Wald Elemente … absetzen in Spielstil und Aussehen“): langsam, zäh, wachsen nach
         und pflanzen Totholz, wo sie stehen (tree, siehe battle.fx) */
      gKN: { n: 'Knorrlinge', r: 'hl', role: 'schwer', hp: 36, atk: 4, arm: 2, ini: 2, val: 4, spd: 3, cls: 'heavy', tr: 18, rk: 3, meta: ['camp'], tree: 1, bd: 'giant', wp: '', ic: 'tree+root', dx: 'Knorrige Strünke, die sich auf ihren Wurzeln vorwärtsschieben' },
      gWE: { n: 'Wandelnde Eiche', r: 'hu', role: 'monster', hp: 42, atk: 6, arm: 3, ini: 2, val: 4, spd: 3.2, cls: 'beast', bd: 'giant', tr: 2, rk: 1, meta: ['morale'], fear: 1, tree: 1, rg: 1, wp: '', ic: 'tree+leaf', dx: 'Eine alte Eiche, die nicht sterben wollte. Moos auf der Borke, Pilze in den Wurzeln' },
      /* Stufe 2 */
      gDW: { n: 'Dornwall', par: ['gMK', 'gTS'], role: 'speere', pike: 3, icon: 'shspear', wp: 'spear', ic: 'pole+thorn', dx: 'Moderkrieger und Speere in einer Hecke aus Dornen' },
      gFJ: { n: 'Fahle Jagd', par: ['gGH', 'gTJ'], role: 'reiter', impact: 1, charge: 1, icon: 'skull', mnt: 'stag', wp: 'spear', ic: 'm:stag|skull', dx: 'Die Jagd der Toten: Hörner, die keiner bläst, und Hirsche ohne Fleisch' },
      gMH: { n: 'Moderhexen', par: ['gGD', 'gPH'], role: 'magier', mend: 3, icon: 'leafstaff', wp: 'staff', ic: 'b:mushroom|hood', dx: 'Dryaden und Pilzhexer, die Moder in neues Wachstum wenden' },
      gGB: { n: 'Galgenbaum', par: ['gFS', 'gWL'], role: 'monster', dread: 1, tree: 1, tr: 6, icon: 'skull', bd: 'giant', wp: '', ic: 'tree+chain', dx: 'Ein Baumriese, an dessen Ästen die Gehenkten noch zappeln' },
      gKW: { n: 'Krähenwolke', par: ['gKS', 'gDB'], role: 'flieger', snipe: 1, icon: 'eye', wp: '', ic: 't:crow', dx: 'Eine Wolke aus Krähen, die sich im Sturzflug auf die Anführer stürzt' },
      gWG: { n: 'Wurzelgarde', par: ['gBW', 'gMK'], role: 'schwer', hp: 54, ward: 1, tree: 1, icon: 'wall', wp: 'shield', ic: 'x:shield,root', dx: 'Die Garde des Hains, mit den Füßen im Boden verwurzelt' },
      gSN: { n: 'Sporennebel', par: ['gSS', 'gPH'], role: 'artillerie', plague: 2, cls: 'siege', tr: 4, sym: 'u-sling', icon: 'cauldron', ic: 'engine+leaf', dx: 'Schleudern mit Kesseln voller Sporen, die ganze Regimenter krank machen' },
      gDH: { n: 'Dornhatz', par: ['gGH', 'gDB'], role: 'leicht', hunt: 2, mnt: 'stag', wp: 'bow', icon: 'bolts', ic: 'm:stag|bow', dx: 'Dornbogner auf Geisterhirschen, die Fliehende jagen' },
      gWF: { n: 'Wurzelflut', par: ['gWL', 'gGD'], role: 'horde', swarm: 1, horde: 100, rng: 0, wp: '', icon: 'world', ic: 'x:root,ghost', dx: 'Wurzelleichen und Geister, eine Welle aus Erde und Moder' },
      gEW: { n: 'Eichenwacht', par: ['gKN', 'gBW'], role: 'schwer', hp: 64, tree: 1, rg: 1, ward: 1, bd: 'giant', wp: '', icon: 'wall', ic: 'x:shield,tree', dx: 'Knorrlinge, mit Borkenwachen verwachsen – eine Wand, die Wurzeln schlägt' },
      gHT: { n: 'Hainhüter', par: ['gWE', 'gFS'], role: 'monster', hp: 84, spd: 3.4, tree: 1, rg: 1, fear: 1, tr: 2, bd: 'giant', wp: '', icon: 'skull', ic: 't:tree', dx: 'Zwei Baumriesen, die der Hain zu einem Hüter verflochten hat' },
      /* Stufe 3: brauchen beim Kombinieren einen Dunkelheit- oder Wasser-Stein (needEl, 19-volk.js). Grundsteine statt
         Tod/Leben (Florens, 2.12., 19:30/20:20): die seltenen Steine kamen nur etwa einmal in 40 Drafts */
      gHH: { n: 'Der Gehängte Hain', par: ['gGB', 'gWG'], role: 'monster', needEl: 'D', fear: 1, tree: 1, rg: 2, tr: 6, bd: 'giant', wp: '', icon: 'skull', ic: 'k:tree', dx: 'Ein wandelnder Wald aus Galgen. Was er fängt, hängt er auf' },
      gWK: { n: 'Die Wiederkehr', par: ['gMH', 'gFJ'], role: 'reiter', needEl: 'I', revive: 1, mnt: 'stag', wp: 'staff', icon: 'moon', ic: 'k:stag', dx: 'Reiter, in deren Nähe die Gefallenen wieder aufstehen' },
      gFF: { n: 'Fäulnisflut', par: ['gWF', 'gSN'], role: 'horde', needEl: 'D', plague: 2, horde: 110, cls: 'foot', rng: 0, wp: '', icon: 'cauldron', ic: 'k:mushroom', dx: 'Eine Flut aus Leichen und Sporen. Wo sie geht, verfault das Gras' },
      gUR: { n: 'Der Uralte', par: ['gHT', 'gEW'], role: 'monster', needEl: 'D', spd: 3, tree: 1, rg: 2, dread: 1, cls: 'giant', tr: 1, bd: 'giant', wp: '', icon: 'world', ic: 'k:tree', dx: 'Der älteste Baum des Hains, ein Wald auf Wurzeln. Wo er steht, wächst der Wald mit' },
      gEJ: { n: 'Die Ewige Jagd', par: ['gDH', 'gKW'], role: 'flieger', needEl: 'I', hunt: 3, wp: '', icon: 'eye', ic: 'k:crow', dx: 'Krähen und Geisterhirsche über dem Feld – keiner entkommt' }
    },
    crit: { gMK: { crit: 0.2, drop: 'br' } },
    rare: {
      gPK: { k: 'fa', role: 'magier', beiname: 'der Pilzkönigin', n: 'Pilzkönigin', base: 'gPH', src: ['gPH', 'gSS', 'gWL', 'gFS'], x: { mend: 3 }, ab: ['Sporenteppich', 'heilt jeden 2. Zug Verbündete im Umkreis von 12 um 3 LP'], ic: 'x:mushroom,mushroom', dx: 'Eine Hexe, aus deren Schritten Pilzringe wachsen' },
      gKF: { k: 'fa', role: 'flieger', beiname: 'des Krähenfürsten', n: 'Krähenfürst', base: 'gKS', src: ['gKS', 'gDB', 'gGD'], x: { dread: 1 }, ab: ['Grauen', 'Getroffene müssen eine Mutprobe bestehen (höchstens alle 3 s)'], ic: 'crow+crown', dx: 'Der älteste Rabe des Hains und sein Gefolge' },
      gWH: { k: 'we', role: 'leicht', beiname: 'des Geisterhirschs', n: 'Weißer Geisterhirsch', base: 'gGH', src: ['gGH', 'gTJ'], st: { ini: 2 }, ab: ['Geisterlauf', '+2 Initiative'], ic: 'stag+star', dx: 'Wer den weißen Hirsch sieht, stirbt vor dem Winter' },
      gMR: { k: 'we', role: 'reiter', beiname: 'aus dem Moor', n: 'Moorleichen-Ritter', base: 'gTJ', src: ['gTJ', 'gMK', 'gBW'], hpF: 1.3, ab: ['Moorpanzer', '+30 % LP'], ic: 'm:stag|shield', dx: 'Ritter, die im Moor versanken und in Torf gepanzert zurückkamen' },
      gES: { k: 'sl', role: 'plaenkler', beiname: 'der Erntesichel', n: 'Erntesichel-Schwestern', base: 'gGD', src: ['gGD', 'gMK', 'gTS'], xs: ['a'], ab: ['Sichelweihe', 'trägt zusätzlich ein ✦ Artefakt'], ic: 'x:sickle,sickle', dx: 'Dryaden mit Sicheln, die die letzte Ernte einbringen' },
      gDK: { k: 'ne', role: 'karree', beiname: 'im Dornenkarree', n: 'Dornenkarree', base: 'hPI', src: ['gTS', 'gBW', 'gWL'], ab: ['Neu im Heer', 'Karree – sonst hat der Hain keines'], ic: 'r:thorn', dx: 'Ein Viereck aus Totholzpiken, von allen Seiten voller Dornen' }
    },
    chars: {
      gGG: { fac: 'gr', n: 'Grabgärtner', rk: 1, need: ['h', 'u'], ic: 'u-leafstaff', fx: { arm: 1 } },
      gSH: { fac: 'gr', n: 'Sporenhexe', rk: 2, need: ['u', 'k'], ic: 'ic-MA', fx: { bolt: 2 } },
      gKU: { fac: 'gr', n: 'Krähenruferin', rk: 2, need: ['l', 'a'], ic: 'u-eye', fx: { vis: 2, ini: 1 } },
      gDR: { fac: 'gr', n: 'Dornritter', rk: 2, need: ['c', 't'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
      gHK: { fac: 'gr', n: 'Herbstkönig', rk: 3, gen: 1, need: ['a', 'h'], ic: 'ic-GE', fx: { aura: 1 } },
      gFH: { fac: 'gr', n: 'Totenvogt', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} }
    },
    heroes: {
      hGR1: { hf: 'gr', base: 'gGG', rk: 1, n: 'Der Gehängte', ti: 'Galgenbaum mit Gedächtnis', fx: { arm: 2, tr: { rg: 2 } }, art: ['xGR1', 'Galgenstrick', { hp: 8, arm: 1 }, null, 'SI', '#8a7a5a'], lore: 'Er erinnert sich an jeden, der an ihm hing. An jeden.' },
      hGR2: { hf: 'gr', base: 'gSH', rk: 2, n: 'Ylra die Verwelkte', ti: 'einst Druidin des lebenden Hains', fx: { bolt: 3, tr: { plague: 2 } }, art: ['xGR2', 'Welker Mistelzweig', { hp: 6, ini: 2 }, null, 'MA', '#9ab070'], lore: 'Sie hat den Hain sterben sehen und ist geblieben.' },
      hGR3: { hf: 'gr', base: 'gHK', rk: 3, gen: 1, n: 'Rabenmutter Kra', ti: 'Herrin der Krähen', fx: { aura: 2, tr: { dread: 1 } }, art: ['xGR3', 'Federkrone der Raben', { atk: 2, ini: 2 }, null, 'GE', '#3a3a44'], lore: 'Tausend Augen über dem Feld, und alle gehören ihr.' }
    },
    cpxOwn: { hGR1: { skull: 1, cl: '#5a4a38' }, hGR2: { sex: 'w', hr: '#9ab070', cl: '#4a5a34', antler: 1 }, hGR3: { sex: 'w', hr: '#1a1a20', cl: '#2a2a34' } },
    nem: ['Morwen', 'Aldric', 'Vergil', 'Hagdorn'],
    ai: { linie: 0.45, fern: 0.2, reiter: 0.1, spezial: 0.25 },
    cpx: { sk: '#cfc8b0', hr: '#5a6a3a', mt: '#6e6658', cl: '#4a4434', fur: '#5a5040', ac: '#9ab070', ey: '#8fe07a' },
    cpxParts(p, role) {
      p.head = 'headSkull';
      p.hair = null;
      p.beard = null;
      if (p.hat !== 'hood' && p.hat !== 'crown') p.hat = null;
      if (role === 'general' || role === 'beast' || role === 'scout') p.top = 'antler';
      p.body = p.body === 'bodyRobe' ? 'bodyRobe' : 'bodyFur';
    },
    /* Wappen: zerrissene Plakette, Fahne mit Fransen wie welkes Laub */
    fsh: 'M24 1.6L33 6 42.4 4.6 41 14.4 46 24 41 33.6 42.4 43.4 33 42 24 46.4 15 42 5.6 43.4 7 33.6 2 24 7 14.4 5.6 4.6 15 6Z',
    flag: 'M7 7H37V30L33 36 30 31 26 37 22 31 18 37 14 31 11 36 7 30Z',
    campSym:
      '<path fill="currentColor" d="M11 23V13.4L7.2 10 4 10.6 6.2 8.2 3 5.6 6.8 6.4 8.8 3.2 9.6 7.4 11 9V1.6H13V8.6L14.8 6.6 15.2 2.8 16.8 5.8 20.6 4.2 18.2 7.6 20.8 9.4 16.6 9.4 13 12.8V23Z"/><circle cx="12" cy="17.4" r="2.6" fill="#0006"/>',
    camp: () =>
      `<circle cx="20" cy="21" r="10.5" fill="#4a4438" stroke="#000" stroke-width=".5"/>` +
      [[11, 12], [29, 12], [9, 29], [31, 29], [20, 7], [20, 34]]
        .map(([x, y]) => `<path d="M${x} ${y + 3}V${y - 2}M${x} ${y}L${x - 2.4} ${y - 2.4}M${x} ${y - 1}L${x + 2.2} ${y - 3}" stroke="#2e2822" stroke-width="1.6" stroke-linecap="round"/><path d="M${x} ${y + 3}V${y - 2}M${x} ${y}L${x - 2.4} ${y - 2.4}M${x} ${y - 1}L${x + 2.2} ${y - 3}" stroke="#7a6e5c" stroke-width=".8" stroke-linecap="round"/>`)
        .join('') +
      `<path d="M14 25C16 19 24 19 26 25Z" fill="#5a4a38" stroke="#000" stroke-width=".4"/><circle cx="20" cy="18" r="3" fill="#d8d0b8" stroke="#000" stroke-width=".4"/><circle cx="19" cy="17.6" r=".7" fill="#000"/><circle cx="21" cy="17.6" r=".7" fill="#000"/>` +
      [[15, 14], [25, 15], [17, 28], [24, 27]].map(([x, y]) => `<path d="M${x - 1.6} ${y}A1.6 1.4 0 0 1 ${x + 1.6} ${y}Z" fill="#b8a080" stroke="#000" stroke-width=".3"/>`).join(''),
    /* Bildsprache der Einheiten-Icons (40-icons.js): neue Motive */
    icons: {
      crow: (F, K) => `<path ${F} d="M1.6 9.4C5 8.2 8 8.8 10.2 10.6 11.2 8.4 13.2 7 15.6 7L18.6 5.4 18 7.6C19.8 8.4 20.8 10 20.6 11.8L22.6 12.8 20.2 13.2C19 16.2 16 17.8 12.4 17.6L9 21.2 9.4 17.2C6.6 15.8 4.2 12.8 1.6 9.4Z"/><circle ${K} cx="17.2" cy="9.4" r="1"/>`,
      stag: (F, K, S) => `<path ${S(1.6)} d="M10 9.6C8 7 7.6 4.6 8.4 1.8M8.6 6.4L5.4 4.8M8.2 4L6 1.6M14 9.6C16 7 16.4 4.6 15.6 1.8M15.4 6.4L18.6 4.8M15.8 4L18 1.6"/><path ${F} d="M9.4 9.4H14.6L15.6 15.6 12 22.6 8.4 15.6ZM9.6 10.4L5.4 9.2 9 12.4ZM14.4 10.4L18.6 9.2 15 12.4Z"/><circle ${K} cx="10.6" cy="13" r=".9"/><circle ${K} cx="13.4" cy="13" r=".9"/>`,
      mushroom: (F, K) => `<path ${F} d="M2.4 12.2C2.4 6.4 6.8 2.6 12 2.6S21.6 6.4 21.6 12.2Z"/><path ${F} d="M9.4 12.2H14.6L15.4 21.4C13.4 22.4 10.6 22.4 8.6 21.4Z"/><circle ${K} cx="8" cy="8.4" r="1.4"/><circle ${K} cx="14.6" cy="6.6" r="1.2"/><circle ${K} cx="16.8" cy="10" r="1"/>`,
      root: (F, K, S) => `<path ${S(1.9)} d="M12 1.6V9M12 9C9 11 6.4 11.4 3 10.6M12 9C15 11.6 17.4 12.6 21 12M12 9V14.4C10 17 7.4 18.2 4.4 18.4M12 14.4C14 17.4 15.4 19.6 15.6 22.6M7 10.8L6 14M16.8 12.2L18 15.6"/>`,
      thorn: (F, K, S) => `<path ${S(1.8)} d="M3.6 21L20.4 3"/><path ${F} d="M8 16.6L5 13.6 9.4 15.2ZM11.4 13L9.6 9.2 12.8 11.6ZM14.8 9.6L14.4 5.4 16.2 8.2ZM10 17.4L13.6 19.2 9 18.8ZM13.4 13.8L17.4 15 12.8 15.2ZM16.6 10.4L20.6 10.6 16.2 11.8Z"/>`,
      leaf: (F, K, S, KS) => `<path ${F} d="M12 22.4C6 18.6 3.6 12.4 5.4 6.2 7 3.4 9.6 1.8 12 1.6 14.4 1.8 17 3.4 18.6 6.2 20.4 12.4 18 18.6 12 22.4Z"/><path ${KS(1)} d="M12 21V5M12 10L8.6 7.6M12 13.4L15.6 10.6M12 16.6L8.4 14"/>`
    },
    /* ── Figuren (48-gfx-*): bleiche Knochen, Moos, Borke ── */
    gfx: {
      pal: { sk: '#cfc8b0', hr: '#5a7a34', mt: '#6e6658', fur: '#5a5040', wood: '#4e4234', horse: '#d8d0b8', moss: '#6a8a3a', leaf: '#9a7a2a' },
      folk: { sc: 1, sw: 0.8, sd: 0.44 },
      /* Rücken: Umhang aus Borke, darauf Moospolster und welkes Laub (Florens, 4.12.: Rinde und Moos) */
      back(g, r, s, P, S) {
        gfPoly(g, [[-0.56 * r, 0.08 * r], [0.56 * r, 0.08 * r], [0.5 * r, 0.62 * r], [0.3 * r, 0.5 * r], [0.16 * r, 0.82 * r], [0, 0.56 * r], [-0.18 * r, 0.86 * r], [-0.32 * r, 0.52 * r], [-0.5 * r, 0.66 * r]], gfMix(P.wood, 0.9));
        for (const x of [-0.3, 0.02, 0.32]) gfStick(g, x * r, 0.14 * r, (x + 0.04) * r, 0.6 * r, r * 0.04, gfMix(P.wood, 0.65));
        for (const [x, y, w] of [[-0.3, 0.22, 0.2], [0.18, 0.3, 0.24], [-0.05, 0.52, 0.16]]) gfEll(g, x * r, y * r, w * r, w * 0.7 * r, P.moss || P.hr, 0, 0.6);
        for (const [x, y] of [[0.38, 0.18], [-0.42, 0.44]]) gfEll(g, x * r, y * r, 0.09 * r, 0.05 * r, P.leaf || '#9a7a2a', 0, 0.5);
        return true;
      },
      /* Schultern: Wurzeln, die aus den Schultern wachsen */
      shoulders(g, r, s, P, S, F) {
        const x = (F.sw - 0.1) * r;
        for (const k of [-1, 1]) {
          gfStick(g, k * x * 0.7, -0.05 * r, k * (x + 0.22 * r), -0.32 * r, r * 0.08, P.wood);
          gfStick(g, k * x * 0.8, 0.05 * r, k * (x + 0.28 * r), 0.12 * r, r * 0.06, P.wood);
          /* Blattbüschel und Moos an den Astenden */
          gfEll(g, k * (x + 0.24 * r), -0.36 * r, 0.1 * r, 0.08 * r, P.moss || P.hr, 0, 0.6);
          gfEll(g, k * (x + 0.3 * r), 0.14 * r, 0.07 * r, 0.05 * r, P.leaf || '#9a7a2a', 0, 0.5);
        }
        return true;
      },
      /* Kopf: Schädel mit Moos, Schwere mit Geweih */
      head(g, r, fc, side, P, heavy) {
        const y = -0.02 * r,
          h = 0.38 * r;
        if (heavy)
          for (const k of [-1, 1]) {
            gfStick(g, k * 0.18 * r, y - 0.1 * r, k * 0.62 * r, y - 0.55 * r, r * 0.08, '#d8d0b8');
            gfStick(g, k * 0.45 * r, y - 0.38 * r, k * 0.36 * r, y - 0.72 * r, r * 0.06, '#d8d0b8');
          }
        gfEll(g, 0, y, h * 0.92, h, P.sk);
        /* Moosmütze auf dem Schädel, ein Pilz am Rand */
        gfEll(g, 0, y + 0.12 * r, h * 0.78, h * 0.62, P.moss || P.hr, 0.4, 0);
        gfEll(g, 0.1 * r, y + 0.2 * r, h * 0.3, h * 0.24, gfMix(P.moss || P.hr, 1.25), 0, 0);
        gfEll(g, -0.26 * r, y + 0.16 * r, 0.08 * r, 0.06 * r, '#c8a878', 0, 0.5);
        for (const k of [-1, 1]) gfEll(g, k * 0.14 * r, y - h * 0.62, 0.07 * r, 0.06 * r, '#1a1612', 0, 0);
        return true;
      },
      /* eigene Gestalten: Hirsche, Hirschreiter, Krähen, Baumriesen */
      paint(g, r, s, f) {
        const u = U[s.u] || {};
        if (s.b === 'beast' && u.bk === 'stag') return grStag(g, r, s, f, false), true;
        if (s.b === 'cav') {
          g.scale(GF_RIDE.m, GF_RIDE.m);
          g.translate(0, GF_RIDE.dy * r);
          grStag(g, r, s, f, true);
          g.translate(0, 0.28 * r);
          g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
          gfMan(g, r, { ...s, heavy: s.heavy }, f === 1 || f === 2 ? 0 : f);
          return true;
        }
        if (s.b === 'fly') return grCrow(g, r, s, f), true;
        if (s.b === 'giant') return grTree(g, r, s, f, /galgen|gehängt/i.test(u.n || ''), (u.tr || 6) >= 8), true;
        return false;
      }
    },
    /* ── Schlacht ── */
    battle: {
      setup(us, side) {
        const own = us.filter(o => o.side === side && !UB(o).king);
        if (!own.length || !RX()) return;
        /* selbst gepflanzte Haine (42-hain.js) ersetzen das Wäldchen */
        if (CTX.hain && CTX.hain[side]) return;
        const cx = own.reduce((a, o) => a + o.x, 0) / own.length,
          cy = own.reduce((a, o) => a + o.y, 0) / own.length;
        plant(cx, cy, 8);
        /* dazu zwei kleine Flecken vor den Flügeln, damit die Linie Halt hat */
        const xs = own.map(o => o.x),
          fy = side ? Math.max(...own.map(o => o.y)) : Math.min(...own.map(o => o.y));
        plant(Math.min(...xs) + 4, fy, 4);
        plant(Math.max(...xs) - 4, fy, 4);
        CTX.ev.push({ k: 'welk0', a: [cx, cy], b: [cx, cy], side, n: own[0].t, tn: own[0].t });
      },
      fx(u, us, ev) {
        if (!isGr(u)) return;
        if (inDead(u)) {
          u.away = 0;
          vbHeal(u, Math.max(1, u.max * GRQ.heal), ev);
        } else if (deadDist(u) > GRQ.rad) {
          u.away = (u.away || 0) + 2;
          if (u.away > GRQ.away) {
            hurt(u, Math.max(1, Math.round(u.max * GRQ.wither)), us, null);
            if (!u.wsT || CTX.t - u.wsT > 6) {
              u.wsT = CTX.t;
              ev.push(vbEv('wither', u));
            }
          }
        } else u.away = 0;
        /* Wald wächst: Baumwesen pflanzen, wo sie stehen; anderes Fußvolk, wenn es eine Weile hält */
        if (grows() && !inDead(u)) {
          const still = u.gx != null && Math.hypot(u.x - u.gx, u.y - u.gy) < 1.5;
          u.gx = u.x;
          u.gy = u.y;
          u.gw = still || UB(u).tree ? (u.gw || 0) + 2 : 0;
          const T = UB(u).tree ? GRQ.treeT : GRQ.holdT;
          if (u.gw >= T && (UB(u).tree || ['linie', 'horde', 'speere', 'schwer', 'karree'].includes(ROLE[u.t]))) {
            u.gw = 0;
            if (plant(u.x, u.y, UB(u).tree ? GRQ.treeR : GRQ.holdR)) ev.push(vbEv('wald', u));
          }
        }
        /* Grabgärtner: sein Regiment pflanzt alle 8 s Totholz, wo es steht */
        if (gardener(u) && grows() && (u.gg = (u.gg || 0) + 2) >= 8) {
          u.gg = 0;
          if (!inDead(u) && plant(u.x, u.y, 3)) ev.push(vbEv('welk', u));
        }
      },
      death(t, us) {
        if (UB(t).king || !grows() || UB(t).cre) return;
        /* Fleck etwas größer als das Regiment (Radius 5–5,3), sonst verschwindet er unter den Gefallenen */
        if (plant(t.x, t.y, 4.4 + ((CL[U[t.t].cls] || {}).r || 3) * 0.25)) CTX.ev.push(vbEv('welk', t));
      },
      /* Feinde im Totholz: −1 bei Mutproben */
      mor(o) {
        return !isGr(o) && inDead(o) ? -1 : 0;
      },
      hit(u, t, us, ranged) {
        if (!ranged || !UB(u).sporeT || !grows() || CTX.t < (u.spT || 0)) return;
        u.spT = CTX.t + 6;
        if (plant(t.x, t.y, 3)) CTX.ev.push(vbEv('welk', u, { b: [t.x, t.y] }));
      },
      /* im Totholz ungebremst */
      speed(u, f) {
        return inDead(u) ? Math.max(f, 1) : f;
      },
      /* KI: Feld für Feld, lauern, nachwachsen, heimkehren */
      goal(A, g) {
        const { u, foesA } = A;
        u.vk = '';
        if (u.pin || u.flee) return g;
        const role = ROLE[u.t],
          near = r => foesA.some(o => !UB(o).king && dist(o, u) < r);
        /* schwer verwundet: zurück ins Totholz, um nachzuwachsen */
        if (u.hp < u.max * GRQ.low && !inDead(u) && !near(6)) {
          const p = vbFind(u, 30, i => CTX.R.dead[i] === 1 && CTX.R.ter[i] === 1);
          if (p) return (u.vk = 'heal'), p;
        }
        /* Wurzelbindung: zu lange draußen – umkehren */
        if ((u.away || 0) >= GRQ.ret) {
          const p = vbFind(u, 60, i => CTX.R.dead[i] === 1 && CTX.R.ter[i] === 1);
          if (p) return (u.vk = 'home'), p;
        }
        /* Dryaden lauern im Totholz */
        if (role === 'plaenkler' && inDead(u) && !near(GRQ.lurk)) return (u.vk = 'lurk'), A.still(), null;
        /* Fußvolk: Feld für Feld – nicht weiter als GRQ.push über den Rand des Totholzes */
        const stall = CTX.t > STALL_T && CTX.t - (CTX.lastD || 0) > STALL_T;
        if (['linie', 'horde', 'speere', 'schwer', 'monster', 'karree'].includes(role) && CTX.t < GRQ.hold && !stall && !CTX.ag[u.side] && !near(22)) {
          const M = deadMods();
          if (M.length && deadDist(g) > GRQ.push) {
            const m = M.slice().sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0],
              d = Math.hypot(g.x - m.x, g.y - m.y) || 1,
              k = (m.r * 0.75 + GRQ.push) / d,
              p = { x: m.x + (g.x - m.x) * k, y: m.y + (g.y - m.y) * k };
            if (Math.hypot(p.x - u.x, p.y - u.y) < 2.5) return (u.vk = 'edge'), A.still(), null;
            return (u.vk = 'edge'), p;
          }
        }
        u.vk = '';
        return g;
      }
    },
    tasks: {
      edge: ['↟', 'h', 'Rückt Feld für Feld vor'],
      heal: ['✚', 'h', 'Wächst im Totholz nach'],
      home: ['↩', 'h', 'Kehrt ins Totholz zurück'],
      lurk: ['…', 'h', 'Lauert im Totholz']
    },
    abil: {
      sporeT: ['Totholzsaat', 'wo die Pilzballen platzen, wächst Totholz (höchstens alle 6 s)'],
      tree: ['Baumwesen', `schlägt Wurzeln: alle ${GRQ.treeT} s wächst Totholz, wo es steht`]
    },
    txt: {
      welk0: e => `${e.side ? 'Gegner' : 'Du'}: Unter dem Hain wächst Totholz.`,
      welk: (e, who, n) => `${who}: Totholz wächst ${prUN('bei', n, 'd', 1)}.`,
      wald: (e, who, n) => `${who}: ${uNSatz(n, 'schlägt')} Wurzeln – der Wald wächst mit.`,
      wither: (e, who, n) => `${who}: ${uNSatz(n, 'welkt')} fern vom Totholz.`
    },
    vfx: {
      welk: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 4, '#9a8f70'),
      wald: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 4, '#6a8a40'),
      welk0: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 9, '#9a8f70'),
      wither: e => typeof fxRing === 'function' && fxRing(e.b[0], e.b[1], 3, '#6a5a3a')
    },
    /* ── Ereignisse zwischen den Schlachten (33-events.js) ── */
    events: {
      gr_erinnern: {
        n: 'Die Verwelkte erinnert sich',
        when: 'any',
        need: () => S.fac === 'gr' && (S.units || []).some(u => u.ch && u.ch.c === 'hGR2'),
        w: 6,
        why: () => 'Ylra im Heer',
        t: () => 'Ylra die Verwelkte träumt vom lebenden Wald. Im Traum blühen die Bäume, und sie weint.',
        o: [
          { n: 'Sie erlösen', d: () => `Ylra geht ins Licht. Dafür: ein Leben-Stein und ${ewD.big(evRegs(), 'hpP', 25, 'alle Regimenter')}.`, go: () => { const u = S.units.find(x => x.ch && x.ch.c === 'hGR2'); if (u) u.ch = null; ew.big(evRegs(), 'hpP', 25); return `Ylra lächelt ein letztes Mal. ${evGain(1, 'Y')}.`; } },
          { n: 'Sie binden', d: () => 'Ylra bleibt und wird mächtiger: ihr Regiment +4 Angriff und verbreitet Furcht. Doch der Hain trauert – alle anderen −2 Initiative.', go: () => { const u = S.units.find(x => x.ch && x.ch.c === 'hGR2'); ew.big([u], 'atk', 4); ew.fear([u]); ew.big(evRegs().filter(x => x !== u), 'ini', -2); return 'Die Wurzeln halten sie fest.'; } }
        ]
      },
      gr_frost: {
        n: 'Erster Frost',
        when: 'any',
        need: X => S.fac === 'gr' && X.bio === 'winter',
        w: 3,
        why: () => 'Winterland',
        t: () => 'Raureif legt sich auf das Totholz. Das tote Holz wird hart wie Eisen.',
        o: [
          { n: 'Rinde härten', d: () => `${ewD.big(evRegs(), 'arm', 2, 'Alle Regimenter')}, und der Frost bleibt: ${ewD.wx('frost')}.`, go: () => (ew.big(evRegs(), 'arm', 2), ew.wx('frost'), 'Gefrorene Borke.') },
          { n: 'Ruhen lassen', d: () => `Der Hain schläft und wächst: ${ewD.terr('wood', 'me')}.`, go: () => (ew.terr('wood', 'me'), 'Der Hain schläft und wächst.') }
        ]
      },
      gr_hexenring: {
        n: 'Hexenring',
        when: 'any',
        need: X => S.fac === 'gr' && (X.has('forest') || X.has('swamp')),
        w: 3,
        why: () => 'Wald am Schlachtfeld',
        t: () => 'Über Nacht ist ein Ring aus grauen Pilzen um das Lager gewachsen.',
        o: [
          { n: 'Ernten', d: () => '2 Kräuter (Güte 2).', go: () => `Bittere Pilze: ${evGain(2, 'u', 2)}.` },
          { n: 'Wachsen lassen', d: () => `Ein Regiment Pilzhexer schließt sich an – oder ein Fluch (ein Regiment beginnt angeschlagen, −${EWQ.wnd} % LP).`, go: () => (pct(0.6) ? (evNewU('gPH'), 'Aus dem Ring treten Pilzhexer.') : (ew.wnd([evPickU(evRegs())]), 'Der Ring frisst an einem Regiment.')) }
        ]
      },
      gr_brand: {
        n: 'Waldbrand',
        when: 'any',
        need: () => S.fac === 'gr' && evFoe().some(u => U[u.t] && (U[u.t].burnF || U[u.t].burn)),
        w: 4,
        why: () => 'Feuer im feindlichen Heer',
        t: () => 'Späher melden: Der nächste Gegner führt Feuer mit sich. Die Krähen sind unruhig.',
        o: [
          { n: 'Rache schwören', d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}; die Asche fliegt mit euch: ${ewD.wx('nebel')}.`, go: () => (ew.big(evRegs(), 'atk', 3), ew.wx('nebel'), 'Für jeden verbrannten Ast.') },
          { n: 'Feuchte Rinde', d: () => `2 Hanf abgeben: ${ewD.big(evRegs(), 'arm', 2, 'alle Regimenter')}; ${ewD.wx('regen')} – nichts brennt.`, ok: () => evStone('n').length > 1, go: () => (evPay('n'), evPay('n'), ew.big(evRegs(), 'arm', 2), ew.wx('regen'), 'Nasses Moos auf der Borke.') }
        ]
      },
      gr_kraehen: {
        n: 'Krähenfraß',
        when: 'win',
        need: () => S.fac === 'gr',
        w: 3,
        why: () => 'Sieg des Hains',
        t: () => 'Die Krähen haben auf dem Schlachtfeld gefressen. Eine bringt etwas Glänzendes.',
        o: [
          { n: 'Annehmen', d: () => 'Ein zufälliger Stein (Güte 2).', go: () => `Im Schnabel: ${evGain(1, null, 2)}.` },
          { n: 'Die Krähen füttern', d: () => 'Krähenschwärme +4 Angriff und verbreiten Furcht in der nächsten Schlacht.', go: () => { const L = evRegs().filter(u => ['gKS', 'gKW', 'gEJ', 'gKF'].includes(u.t)); ew.big(L, 'atk', 4); ew.fear(L); return 'Satte Krähen hacken härter.'; } }
        ]
      }
    },
    rules:
      '<b>Welkender Hain:</b> <b>Haine pflanzen:</b> Beim Aufstellen setzt du deine Haine selbst (Knopf „Haine“, dann auf die Karte tippen) – bis ein Stück über die Mitte hinaus. Zwei Haine, dazu einer je Baumwesen-Regiment (höchstens fünf) und einer mit dem Grabgärtner. Setzt du keinen, wächst zu Beginn Totholz unter dem Heer, dazu vor beiden Flügeln. <b>Moder:</b> Jeder Totholz-Fleck, der nach der Schlacht noch steht, wird zu einem Moder (höchstens 12 im Lager). Beim Aufstellen kauft Moder einen Hain mehr (3) oder größere Haine (2) für diese Schlacht. Jedes Regiment, das fällt (eigenes oder feindliches), lässt Totholz zurück; Sporenschleudern säen es, wo sie einschlagen; der Grabgärtner pflanzt es, wo er steht. Totholz ist Wald (Deckung, Sicht 8), Feuer brennt es nieder, im Blütenland wächst nichts nach. <b>Der Wald wächst mit:</b> Baumwesen (Knorrlinge, Wandelnde Eiche, Fauler Schrat, Galgenbaum, Wurzelgarde, Eichenwacht, Hainhüter, Der Gehängte Hain, Der Uralte) schlagen alle 6 s Wurzeln, wo sie stehen; anderes Fußvolk des Hains, das 10 s auf der Stelle hält, ebenso. Baumwesen sind langsam, zäh und wachsen nach. Im Totholz heilen die Regimenter des Hains 1,5 % LP alle 2 s und gehen ungebremst; Feinde darin legen Mutproben mit −1 ab. Alle Regimenter des Hains fliehen nie – aber wer länger als 20 s weiter als 20 Schritt vom Totholz entfernt steht, welkt (−4 % LP alle 2 s). <b>Stufe 3</b> braucht beim Kombinieren einen Element-Stein: Der Gehängte Hain, Der Uralte und die Fäulnisflut einen Dunkelheit-Stein, Die Wiederkehr und Die Ewige Jagd einen Wasser-Stein. <i>In der Schlacht:</i> das Fußvolk rückt Feld für Feld vor, Dryaden lauern im Totholz, Verwundete ziehen sich zum Nachwachsen zurück.'
  });

  /* ── Zeichnungen ── */
  /* Hirsch von oben: bleicher Leib mit Rippen, langer Hals, Geweih; beritten mit Satteldecke */
  function grStag(g, r, s, fr, ride) {
    const c = '#d8d0b8',
      walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
      bw = 0.5,
      bl = 1.25;
    for (const [x, y, k] of [[-1, -0.62, 1], [1, -0.62, -1], [-1, 0.6, -1], [1, 0.6, 1]])
      gfEll(g, x * bw * 0.78 * r, (y * bl + k * walk * 0.24) * r, 0.1 * r, 0.24 * r, gfMix(c, 0.65), 0, 1.2);
    gfStick(g, 0, bl * 0.85 * r, 0, (bl + 0.25) * r, r * 0.12, gfMix(c, 0.8));
    gfEll(g, 0, 0, bw * r, bl * r, c);
    for (const y of [-0.45, -0.15, 0.15, 0.45]) gfStick(g, -bw * 0.75 * r, y * r, bw * 0.75 * r, y * r, r * 0.05, '#7a7060');
    /* Decke in Seitenfarbe (beritten: Sattel, sonst ein Tuch über dem Rücken – so ist die Seite zu erkennen) */
    gfEll(g, 0, -0.1 * r, bw * 0.85 * r, ride ? 0.4 * r : 0.22 * r, GF_SIDE[s.side].cl, 0, 1.2);
    const hy = -(bl + 0.55) * r;
    gfEll(g, 0, -(bl + 0.2) * r, 0.17 * r, 0.42 * r, c);
    for (const k of [-1, 1]) {
      gfStick(g, k * 0.08 * r, hy, k * 0.55 * r, hy - 0.4 * r, r * 0.07, '#e8e0c8');
      gfStick(g, k * 0.36 * r, hy - 0.26 * r, k * 0.3 * r, hy - 0.62 * r, r * 0.06, '#e8e0c8');
      gfStick(g, k * 0.48 * r, hy - 0.34 * r, k * 0.76 * r, hy - 0.42 * r, r * 0.05, '#e8e0c8');
    }
    gfEll(g, 0, hy, 0.18 * r, 0.27 * r, gfMix(c, 1.05));
    for (const k of [-1, 1]) gfEll(g, k * 0.08 * r, hy - 0.08 * r, 0.05 * r, 0.05 * r, '#8fe07a', 0, 0);
  }
  /* Krähe von oben: schwarze Schwingen im Schlag */
  function grCrow(g, r, s, fr) {
    const up = fr === 1 ? 0.7 : fr === 2 ? 1.15 : 1,
      c = '#26242a';
    for (const k of [-1, 1])
      gfPoly(g, [[k * 0.15 * r, -0.25 * r], [k * 1.5 * up * r, -0.35 * r], [k * 1.75 * up * r, 0.05 * r], [k * 1.1 * up * r, 0.15 * r], [k * 0.2 * r, 0.3 * r]], c);
    gfPoly(g, [[-0.25 * r, 0.5 * r], [0.25 * r, 0.5 * r], [0.35 * r, 1.05 * r], [0, 0.9 * r], [-0.35 * r, 1.05 * r]], gfMix(c, 1.2));
    gfEll(g, 0, 0.05 * r, 0.3 * r, 0.6 * r, gfMix(c, 1.1));
    gfEll(g, 0, -0.62 * r, 0.22 * r, 0.24 * r, gfMix(c, 1.15));
    gfPoly(g, [[-0.08 * r, -0.8 * r], [0.08 * r, -0.8 * r], [0, -1.08 * r]], '#8a8070', 1);
    gfEll(g, 0, 0.1 * r, 0.32 * r, 0.18 * r, GF_SIDE[s.side].cl, 0, 1);
  }
  /* Baumriese: Stamm, Astarme, Krone aus Zweigen mit Moos und welkem Laub, Pilze; Galgenbaum mit Stricken.
     stump: kleiner Knorrling (viele im Regiment) – kurze Äste, mehr Moos */
  function grTree(g, r, s, fr, gallows, stump) {
    if (stump) return grStump(g, r, s, fr);
    const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
      hit = fr === 3 ? -0.3 : fr === 4 ? 0.35 : 0,
      bark = '#4e4234';
    for (const k of [-1, 1]) gfEll(g, k * 0.45 * r, 0.25 * r - k * walk * 0.35 * r, 0.24 * r, 0.32 * r, gfMix(bark, 0.8), 0, 1.4);
    gfEll(g, 0, 0.05 * r, 0.85 * r, 0.62 * r, bark);
    gfEll(g, 0, 0.12 * r, 0.62 * r, 0.42 * r, GF_SIDE[s.side].cl, 0, 1);
    for (const k of [-1, 1]) {
      const ay = -0.2 * r + (k > 0 ? hit : -hit * 0.5) * r;
      gfStick(g, k * 0.6 * r, 0, k * 1.15 * r, ay - 0.55 * r, r * 0.22, bark);
      gfStick(g, k * 1.0 * r, ay - 0.4 * r, k * 1.45 * r, ay - 0.6 * r, r * 0.1, bark);
      gfStick(g, k * 1.05 * r, ay - 0.45 * r, k * 1.0 * r, ay - 0.95 * r, r * 0.09, bark);
      if (gallows) {
        gfStick(g, k * 1.35 * r, ay - 0.6 * r, k * 1.35 * r, ay - 0.15 * r, r * 0.03, '#b8a070');
        gfEll(g, k * 1.35 * r, ay - 0.05 * r, 0.14 * r, 0.14 * r, '#cfc8b0', 0, 1);
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.42;
      gfStick(g, 0, -0.3 * r, Math.cos(a) * 0.95 * r, -0.3 * r + Math.sin(a) * 0.95 * r, r * 0.07, gfMix(bark, 1.15));
    }
    gfEll(g, 0, -0.25 * r, 0.36 * r, 0.32 * r, gfMix(bark, 1.1));
    for (const k of [-1, 1]) gfEll(g, k * 0.12 * r, -0.36 * r, 0.06 * r, 0.06 * r, '#8fe07a', 0, 0);
    for (const [x, y] of [[-0.45, 0.25], [0.5, 0.35], [0.15, 0.5]]) {
      gfEll(g, x * r, y * r, 0.14 * r, 0.1 * r, '#b8a080', 0, 1);
    }
    /* Moospolster auf Schultern und Krone, Büschel aus welkem und grünem Laub an den Ästen */
    for (const [x, y, w, c] of [[-0.55, -0.05, 0.26, '#5a7a30'], [0.6, 0, 0.22, '#5a7a30'], [0, -0.55, 0.3, '#6a8a3a'], [-0.25, 0.4, 0.18, '#4e6a2a']])
      gfEll(g, x * r, y * r, w * r, w * 0.72 * r, c, 0, 0.8);
    if (!gallows)
      for (const k of [-1, 1])
        for (const [x, y, c] of [[1.15, -0.78, '#7a8a34'], [1.42, -0.62, '#9a7a2a'], [1.0, -1.0, '#6a8a3a']]) gfEll(g, k * x * r, y * r, 0.16 * r, 0.13 * r, c, 0, 0.8);
  }
  /* Knorrling: niedriger Strunk mit zwei Stummelästen, Wurzelfüßen, Moos und einem Pilz */
  function grStump(g, r, s, fr) {
    const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
      bark = '#54462e';
    for (const k of [-1, 0, 1]) gfStick(g, k * 0.3 * r, 0.3 * r, k * 0.6 * r, (0.62 + (k ? k * walk * 0.15 : 0)) * r, r * 0.12, gfMix(bark, 0.8));
    gfEll(g, 0, 0, 0.55 * r, 0.5 * r, bark);
    gfEll(g, 0, 0.08 * r, 0.36 * r, 0.24 * r, GF_SIDE[s.side].cl, 0, 1);
    for (const k of [-1, 1]) {
      gfStick(g, k * 0.38 * r, -0.12 * r, k * 0.75 * r, -0.45 * r, r * 0.1, bark);
      gfEll(g, k * 0.78 * r, -0.5 * r, 0.14 * r, 0.11 * r, k < 0 ? '#6a8a3a' : '#9a7a2a', 0, 0.6);
    }
    gfEll(g, 0, -0.2 * r, 0.34 * r, 0.24 * r, '#5a7a30', 0, 0.6);
    for (const k of [-1, 1]) gfEll(g, k * 0.1 * r, -0.08 * r, 0.045 * r, 0.045 * r, '#8fe07a', 0, 0);
    gfEll(g, 0.32 * r, 0.3 * r, 0.11 * r, 0.08 * r, '#c8a878', 0, 0.6);
  }
}
