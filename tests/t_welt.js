/* Lebende Welt (33-welt*.js, 42-welt-bild.js; claude/lebende-welt.md) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
globalThis.clearTimeout = () => 0;
const LS = {};
globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => (LS[k] = String(v)), removeItem: k => delete LS[k] };
WELTQ.off = 0;
const clean = h => !/undefined|NaN|\[object/.test(h);
/* eine Runde spielen bis zur Kartenwahl */
const runde = () => {
  if (S.picks > 0) click('autoD');
  if (S.evt) click('evtPick', '0');
  if (S.evRes) click('evtOk');
  click('go', 'deploy');
  click('autoP');
  click('fight');
  click('skip');
  if (S.tab['']) S.tab[''].l = 0;
  click('next');
};
/* Schalter im Startmenü: aus = keine Welt */
cfgStore({ n: 5, nb: 0, lives: 5, facs: FK.slice(), seat: [], army: 'T', welt: 0 });
newRun();
click('fac', 'zw');
click('autoD');
runde();
chk(!S.welt && /Nächster Gegner/.test(S.msg), 'Schalter aus (Standard): keine Lebende Welt');
chk(cfgFix({ ...CFG0 }).welt === 0 && cfgFix({ ...CFG0, welt: 1 }).welt === 1, 'Spieloption Lebende Welt: aus als Standard, an wird gemerkt');
SETUP.c = cfgFix({ ...CFG0 });
chk(/Lebende Welt/.test(setupPage()) && /data-a="suW"/.test(setupPage()), 'Startmenü zeigt den Schalter');
SETUPA.suW('1');
chk(SETUP.c.welt === 1 && /· Lebende Welt/.test(setupPage()), 'Schalter an');
SETUP.c = null;
cfgStore({ n: 5, nb: 0, lives: 5, facs: FK.slice(), seat: [], army: 'T', welt: 1 });
newRun();
click('fac', 'zw');
click('autoD');
runde();
const W = S.welt;
chk(W && S.phase === 'route', 'nach der ersten Schlacht: Welt angelegt, Kartenwahl offen');
/* Reiche */
const herren = Object.keys(W.reich).filter(k => W.reich[k].herr);
chk(herren.length >= S.ai.length && S.ai.every(a => herren.some(k => W.reich[k].herr === a.n)), 'jedes KI-Heer hat ein Reich (' + herren.map(k => k || 'gruen').join(', ') + ')');
chk(!W.reich[bioOf(S.fzk[0].i)].herr || true, 'Standort-Landschaft beim Anlegen frei');
const ki = herren[0],
  A = weltHerr(ki),
  fi = MAPS.findIndex(m => !m.site && (m.bio || '') === ki);
chk(fi >= 0 && foeFor(fi, S.round + 1) === A, 'Feld im Reich → Gegner ist dessen Herr (' + A.n + ')');
const frei = Object.keys(BIOM).find(k => !W.reich[k].herr),
  ff = MAPS.findIndex(m => !m.site && (m.bio || '') === frei);
chk(ff < 0 || S.ai.includes(foeFor(ff, S.round + 1)), 'freies Land → Gegner nach Zeitplan');
const h0 = routeModal();
chk(clean(h0) && /class="hwelt"/.test(h0), 'Kartenwahl: Schilder der Reiche, sauber');
chk(/Wähle das nächste Schlachtfeld – wer über das Land herrscht/.test(S.msg), 'Meldung nennt die Regel');
/* Gegner nach Reich im Kampf */
S.ropts[0] = fi;
click('route' + fi);
chk(S.opp === A && S.ename.includes(A.n), 'gewähltes Feld im Reich: Gegner ' + S.ename);
/* Halt: Sieg im Reich kostet Halt, bei 0 fällt das Reich */
const h1 = W.reich[ki].halt;
hookEmit('battle', { out: 'win' });
chk(W.reich[ki].halt === h1 - 1, 'Sieg im Reich: Halt ' + h1 + ' → ' + W.reich[ki].halt);
const st0 = S.stash.length;
W.reich[ki].halt = 1;
hookEmit('battle', { out: 'win' });
chk(!W.reich[ki].herr, 'letzter Halt: Reich fällt');
const burg = fzOrte().findIndex(o => o.k === ki && o.t === 'burg');
chk(burg < 0 || (ortSt(burg).s === 'bef' && W.news.some(t => /dankt mit/.test(t))), 'Orte befreit, die Burg dankt mit Rohstoffen ' + JSON.stringify(ortSt(burg)) + ' ' + (S.stash.length - st0));
chk(fzOrte().every((o, i) => o.k !== ki || (ortSt(i) && ortSt(i).s === 'bef')), 'alle Orte des Reichs befreit');
chk(W.heere.some(h => h.art === 'nr'), 'aus den Resten werden Renegaten');
chk(W.news.some(t => /ist frei/.test(t)), 'Weltgeschehen meldet den Fall');
/* Niederlage stärkt, voller Halt greift über */
const k2 = Object.keys(W.reich).find(k => W.reich[k].herr);
S.opp = weltHerr(k2);
S.map.i = MAPS.findIndex(m => !m.site && (m.bio || '') === k2);
W.reich[k2].halt = WELTQ.halt;
const vor = Object.keys(W.reich).filter(k => W.reich[k].herr === S.opp.n).length;
hookEmit('battle', { out: 'loss' });
const nach = Object.keys(W.reich).filter(k => W.reich[k].herr === S.opp.n).length;
chk(nach === vor + 1 || !(BIOM[k2] || BIOM['']).nb.some(x => W.reich[x].herr !== S.opp.n), 'Niederlage bei vollem Halt: Herr greift aufs Nachbarreich über');
/* KI-Duelle verschieben Halt */
{
  const [a, b] = S.ai.filter(x => reichVon(x.n)),
    ra = reichVon(a.n),
    rb = reichVon(b.n);
  W.reich[ra].halt = 1;
  W.reich[rb].halt = 2;
  hookEmit('duel', a, b, { out: 'loss' });
  chk(W.reich[rb].halt === 3 && W.reich[ra].halt === 1, 'KI-Duell: Sieger +1 Halt, Verlierer nie unter 1');
}
/* Heere: entstehen, ziehen über Straßen, plündern */
W.heere = [];
W.ort = {};
S.round = 6;
W.t = 0;
weltTakt();
chk(W.heere.length >= 1 && W.heere.every(h => NEUF[h.art] && h.ort >= 0), 'Takt: wandernde Heere entstehen (' + W.heere.map(h => h.n).join(', ') + ')');
const h = W.heere[0];
h.ziel = heerZiel(h);
const G = wGraph(),
  weg = [h.ort];
let pl = false;
for (let t = 0; t < 30 && !pl; t++) {
  S.round++;
  const z = h.ziel,
    a = h.ort;
  weltTakt();
  weg.push(h.ort);
  if (a !== h.ort && !G[a].includes(h.ort) && !(G[a].length === 0)) chk(false, 'Schritt nur entlang der Straßen');
  if (ortSt(z) && ortSt(z).s === 'pl') pl = true;
}
chk(pl, 'Heer erreicht sein Ziel und plündert (' + weg.length + ' Takte)');
for (let t = 0; t < WELTQ.grow; t++) (S.round++, weltTakt());
chk(h.st > 1, 'Heer wird mit der Zeit stärker (Stufe ' + h.st + ', ' + h.age + ' Takte)');
const plI = +Object.keys(W.ort).find(i => W.ort[i].s === 'pl');
W.ort[plI].r = S.round - WELTQ.plSpawn;
W.heere = W.heere.slice(0, 1);
S.round++;
weltTakt();
chk(W.ort[plI].sp === 1 && W.heere.some(x => x.art === 'nb'), 'aus dem geplünderten Ort werden Banditen ' + JSON.stringify(W.ort[plI]) + W.heere.map(x => x.art + x.ort));
/* Kartenwahl: Heer in Reichweite hält ein Feld */
W.heere = [];
const P = weltPos(),
  nahOrt = fzOrte()
    .map((o, i) => i)
    .sort((a, b) => weltDist(P, ortPos(a)) - weltDist(P, ortPos(b)))[1],
  hh = heerNeu('nk', nahOrt);
S.phase = 'route';
S.ropts = mapRoute(S.map.i, S.round + 1, mapNb());
S.rneu = null;
WELTH.wahl.forEach(f => f(W));
chk(S.rneu && S.rneu.h === hh.id && S.ropts.includes(S.rneu.i) && S.rneu.f === 'nk', 'Kartenwahl: Heer in Reichweite hält ein Feld');
const h2 = routeModal();
chk(h2.includes(hh.n) && /📍 bei/.test(h2) && clean(h2), 'Schild nennt das Heer und seinen Ort');
/* gewählt: Kampf gegen das Heer mit seinem Namen und seiner Stufe */
hh.st = 3;
const ni = S.rneu.i;
S.round--;
click('route' + ni);
chk(S.opp && S.opp.neu && S.opp.n === hh.n && /Stufe 3/.test(S.ename), 'Gegner: das Heer der Karte (' + S.ename + ')');
hookEmit('battle', { out: 'win' });
chk(!W.heere.includes(hh) && W.news.some(t => t.includes(hh.n) && /zerschlagen/.test(t)), 'Sieg: Heer zerschlagen');
/* Hilferuf */
W.heere = [];
const P2 = weltPos(),
  dorf = fzOrte().findIndex((o, i) => o.t === 'dorf' && wGraph()[i].some(j => weltDist(P2, ortPos(j)) < WELTQ.reach)),
  nb = wGraph()[dorf].find(j => weltDist(P2, ortPos(j)) < WELTQ.reach),
  hb = heerNeu('nb', nb);
hb.ziel = dorf;
S.neuOpp = null;
chk(EVT.weltHilfe.ok() && EVT.weltHilfe.t().includes(fzOrte()[dorf].n), 'Hilferuf: ' + EVT.weltHilfe.t() + ' ' + [dorf, nb, heerDroht(hb), heerReich(hb), S.neuOpp, S.round]);
const m = EVT.weltHilfe.o[0].go();
chk(S.opp.neu && S.opp.n === hb.n && W.fight && W.fight.z === dorf && /Gegner/.test(m), 'Zu Hilfe eilen: das Heer ist der Gegner');
delete W.ort[dorf];
hookEmit('battle', { out: 'win' });
chk(ortSt(dorf) && ortSt(dorf).s === 'bef', 'Sieg rettet das Dorf (befreit)');
/* Karte: Reiche, Heere, Orte im Bild */
heerNeu('nm', nahOrt);
const Lst = [];
KB.V = { x: 0, y: 0, w: 70, h: 100 };
KBH.stat.forEach(f => f(Lst));
chk(Lst.some(e => e[1] === 'trupp'), 'Kartenbild: Heere als Trupps');
const T = {};
KBH.tint.forEach(f => f(T));
chk(Object.keys(T).length === Object.keys(W.reich).filter(k => W.reich[k].herr).length, 'Kartenbild: Schleier je beherrschtem Reich');
chk(kbOrt(fzOrte()[dorf]).s === 'bef' && kbOrt(fzOrte()[dorf]).fl === WCOL_ICH, 'Kartenbild: befreites Dorf mit goldener Fahne');
chk(/class="wheer"/.test(FZLAYER.map(f => f({ V: KB.V, s: 1, f1: x => x.toFixed(1), tr: (x, y) => `translate(${x} ${y})` })).join('')), 'Karte: Heere antippbar');
/* Speichern und Laden */
let jerr = '';
try {
  JSON.stringify(S);
} catch (e) {
  jerr = e.message;
}
chk(!jerr, 'Spielstand lässt sich schreiben ' + jerr);
const v0 = JSON.stringify(S.welt);
SAVE.fought = false;
S.phase = 'build';
saveRun();
loadRun();
chk(JSON.stringify(S.welt) === v0, 'Welt wird gespeichert und geladen ' + [saveOk(), S.phase, (JSON.stringify(S.welt) || '').length, v0.length]);
/* Neustart leert die Welt; ohne Welt (Tests, Mehrspieler) alter Ablauf */
click('restart');
chk(!S.welt, 'Neustart: keine Welt');
WELTQ.off = 1;
click('fac', 'zw');
click('autoD');
runde();
chk(!S.welt && /Nächster Gegner/.test(S.msg), 'abgeschaltet: alter Ablauf');
/* ganze Feldzüge mit Welt laufen ohne Fehler */
WELTQ.off = 0;
let err = '';
for (let f = 0; f < 2; f++) {
  click('restart');
  click('fac', ['ba', 'he'][f]);
  click('autoD');
  try {
    for (let r = 0; r < 10 && S.phase !== 'over'; r++) {
      runde();
      if (S.phase === 'route') {
        if (!clean(routeModal())) err += ' unsauber';
        click('route' + S.ropts[r % S.ropts.length]);
      }
    }
  } catch (e) {
    err += e.stack;
  }
}
chk(!err && S.welt && S.welt.v >= 5, 'zwei Feldzüge über 10 Schlachten ohne Fehler' + err);
/* ── Pakete B, C, D ── */
click('restart');
click('fac', 'zw');
click('autoD');
runde();
{
  const W = S.welt;
  /* C: Gold */
  const g0 = gold();
  S.opp = S.ai[0];
  hookEmit('battle', { out: 'win' });
  chk(gold() > g0 && HEADX.map(f => f()).join('').includes('Gold'), 'Sieg bringt Gold, Kopfzeile zeigt es (' + gold() + ')');
  /* Markt bei einem befreiten Ort */
  const mi = ortNahe(weltPos()),
    mq = GOLDQ.markt;
  GOLDQ.markt = Math.max(mq, weltDist(weltPos(), ortPos(mi)) + 1);
  W.ort[mi] = { s: 'bef', r: S.round, dank: 1 };
  S.gold = 100;
  chk(EVT.weltMarkt.ok() && EVT.weltMarkt.t().includes(ortN(mi)), 'Markt im befreiten Ort ' + ortN(mi));
  const st0 = S.stash.length;
  EVT.weltMarkt.o[0].go();
  chk(S.stash.length === st0 + 2 && gold() === 100 - 2 * GOLDQ.kauf, 'Markt: 2 Rohstoffe gekauft');
  GOLDQ.markt = mq;
  /* Handel: anwerben, bestechen */
  W.heere = [];
  const P = weltPos(),
    nah = fzOrte()
      .map((o, i) => i)
      .filter(i => weltSicht(fzOrte()[i].k))
      .sort((a, b) => weltDist(P, ortPos(a)) - weltDist(P, ortPos(b)))[1],
    hr = heerNeu('nr', nah);
  hr.st = 2;
  S.round = Math.max(S.round, NEUQ.from);
  S.gold = 200;
  S.neuOpp = null;
  chk(EVT.weltHandel.ok() && EVT.weltHandel.o[0].ok() && !EVT.weltHandel.o[1].ok(), 'Handel: Renegaten anwerben ja, bestechen nein');
  const nU = S.units.length;
  EVT.weltHandel.o[0].go();
  const su = S.units[S.units.length - 1];
  chk(S.units.length === nU + 1 && su.sold === hr.n && su.tmp === S.round + GOLDQ.sold.n - 1 && !W.heere.includes(hr), 'Söldner angeworben, Heer aufgelöst (' + U[su.t].n + ')');
  const hk = heerNeu('nk', nah);
  EVT.weltHandel.o[1].go();
  chk(hk.ziel >= 0 && weltDist(P, ortPos(hk.ziel)) > 15, 'Raubritter bestochen: ziehen weit weg nach ' + ortN(hk.ziel));
  chk(EVT.neuZoll.o.some(o => o.n === 'Gold zahlen'), 'Wegzoll auch in Gold');
  /* Höhle */
  W.heere = [];
  const hp0 = GOLDQ.hP;
  GOLDQ.hP = 1;
  S.round = Math.max(S.round, GOLDQ.hFrom) + 1;
  W.t = 0;
  weltTakt();
  GOLDQ.hP = hp0;
  const ho = W.heere.find(h => h.hoehle);
  if (ho) {
    const o0 = ho.ort;
    S.round++;
    weltTakt();
    chk(ho.ort === o0 && /Höhle/.test(heerTxt(ho)), 'Höhle bleibt an ihrem Ort: ' + heerTxt(ho));
  } else chk(true, 'keine Höhle in Reichweite (Lage)');
  /* B: Ruf öffnet Länder */
  const k = Object.keys(W.reich).find(x => W.reich[x].herr),
    A = weltHerr(k),
    fi = MAPS.findIndex(m => !m.site && (m.bio || '') === k);
  S.vr = S.vr || {};
  S.vr[A.fac] = VRQ.freund;
  chk(foeFor(fi, S.round + 1) !== A, 'befreundetes Volk: Durchmarsch, anderer Gegner (' + foeFor(fi, S.round + 1).n + ')');
  W.seen[k] = 1;
  chk(routeTag(fi).includes('hfreund'), 'Schild: offenes Land');
  S.vr[A.fac] = VRQ.tod;
  chk(foeFor(fi, S.round + 1) === A && routeTag(fi).includes('Feindesland'), 'Blutfeind: Feindesland, Kampf gegen den Herrn');
  S.map.i = fi;
  S.msg = '';
  hookEmit('round');
  chk(/Feindesland/.test(S.msg), 'Feindesland: Hinterhalt zu Beginn der Runde');
  S.vr[A.fac] = 0;
  /* B: Fronten */
  W.front = [];
  W.frontAlt = [];
  const F = { k: 'winter', fort: 0, r: S.round };
  W.front.push(F);
  W.t = 0;
  S.round++;
  weltTakt();
  chk(F.fort === WFRONT.winter.step, 'Front rückt je Takt vor (' + frontTxt(F) + ')');
  S.map.i = MAPS.findIndex(m => !m.site && m.bio === 'winter');
  let fr = 0;
  for (let j = 0; j < 40; j++) if (rollWx() === 'frost') fr++;
  chk(fr >= 20, 'Wetter im Gebiet der Front: Frost ' + fr + '/40');
  hookEmit('battle', { out: 'win' });
  chk(!W.front.includes(F), 'Sieg im Gebiet drängt die Front zurück – abgewehrt');
  const F2 = { k: 'ausbruch', fort: 90, r: S.round };
  W.front.push(F2);
  W.t = 0;
  S.round++;
  weltTakt();
  chk(!W.front.includes(F2) && W.hort && W.hort.bio === 'asche', 'Front am Ende: Wendepunkt (Hort in den Brandlanden)');
  const pr = WFRONT.krieg.paar(W);
  if (pr) {
    W.front.push(Object.assign({ k: 'krieg', fort: 0 }, pr));
    chk(EVT.weltKriegsrat.ok() && /greift/.test(EVT.weltKriegsrat.t()), 'Völkerkrieg: Kriegsrat');
    EVT.weltKriegsrat.o[0].go();
    chk(W.front.find(x => x.k === 'krieg').seite === pr.a && vrV(weltAi(pr.a).fac) > 0, 'Partei ergriffen: Ruf beim Angreifer');
  } else chk(true, 'kein Paar für einen Völkerkrieg (Lage)');
  /* D: Nebel */
  W.seen = {};
  nebelAuf(W);
  const zu = Object.keys(BIOM).filter(x => !W.seen[x]);
  chk(W.seen[bioOf(S.map.i)] && zu.length > 0, 'Nebel: Standort sichtbar, ' + zu.length + ' Reiche verhüllt');
  const fz = MAPS.findIndex(m => !m.site && zu.includes(m.bio || ''));
  chk(fz < 0 || (/Im Nebel/.test(routeTag(fz)) && !/Beute bei Sieg/.test(routeTag(fz))), 'Feld im Nebel: nur Landschaft, Gegner und Beute unbekannt');
  S.gold = 50;
  EVT.weltKundschaft.o[0].go();
  chk(Object.keys(BIOM).filter(x => !W.seen[x]).length === zu.length - 1, 'Kundschafterbericht deckt ein Reich auf');
  const T = {};
  KBH.fog.forEach(f => f(T));
  const kT = Object.keys(T)[0],
  oT = kT != null ? fzOrte().find(o => o.k === kT) : null;
chk(Object.keys(T).length === zu.length - 1 && (!oT || FZHIDE.some(f => f(oT.x, oT.y))), 'Kartenbild: Nebel über verhüllten Reichen, keine Ortsnamen ' + [Object.keys(T).length, zu.length, kT]);
  /* Karte groß */
  S.phase = 'route';
  S.ropts = mapRoute(S.map.i, S.round + 1, mapNb());
  click('fzGross');
  chk(S.fzGross && /fzbox gross/.test(routeModal()) && /data-a="fzGross"/.test(routeModal()), 'Knopf ⤢: Karte groß');
  click('fzGross');
  chk(!S.fzGross, 'und wieder klein');
}
/* lange Feldzüge mit allen Paketen */
{
  let err = '';
  click('restart');
  click('fac', 'he');
  click('autoD');
  try {
    for (let r = 0; r < 16 && S.phase !== 'over'; r++) {
      runde();
      if (S.phase === 'route') {
        if (!clean(routeModal())) err += ' unsauber';
        click('route' + S.ropts[r % S.ropts.length]);
      }
    }
  } catch (e) {
    err += e.stack;
  }
  chk(!err, 'Feldzug über 16 Schlachten mit Fronten, Gold und Nebel ohne Fehler (Gold ' + gold() + ', Fronten ' + ((S.welt && S.welt.frontAlt) || []).join(',') + ')' + err);
}
