/* Autobattler · Gesinnungen (Florens, 6.12., Ideenliste Prio 17: „Mehr Gesinnungen und entsprechende Entscheidungen“).
   Doc: claude/gesinnung.md
   Neben Gnade ↔ Härte (Ruf, 33-ruf.js) vier weitere Achsen (S.ges[Achse], GESQ.min … GESQ.max):
     eh  Ehre ↔ List          gi  Großzügigkeit ↔ Gier
     gl  Glaube ↔ Wissen      or  Ordnung ↔ Freiheit
   - Ereignis-Wahlen verschieben sie (GESW, Schlüssel 'karte:Wahl'); neue Karten (Paare, Gespräche, Story) rufen
     gesAdd(Achse, d, Grund) selbst.
   - Ab ±GESQ.lv1 gilt eine Stufe, ab ±GESQ.lv2 die starke (GESA[Achse].p/m) mit einer Wirkung in der Schlacht bzw.
     im Feldzug. Die Kopfzeile zeigt die Stufen (gesHead), der Rundentext Stufenwechsel, die Chronik ebenso.
   - Gefährten und Wanderer haben eine Haltung je Achse (GESH): Sie sagen etwas dazu; die Gefährten gewinnen oder
     verlieren Treue (S.gefT wie in 33-gef-meinung.js – wer zu tief fällt, verlässt das Heer).
   - Feindliche Generäle sprechen starke Gesinnungen an (ECHO).
      Haken 'gesAdd' ({ a, d }) nach jeder Änderung.
   Neue Wahl mit Gesinnung: Eintrag in GESW. Neue Achse: Eintrag in GESA, GESH, GESW. */

const GESQ = { min: -10, max: 10, lv1: 4, lv2: 8, say: 2 };
/* p = Pol +, m = Pol −: n Name der Stufe (1, 2), d Wirkung (1, 2) */
const GESA = {
  eh: {
    n: 'Ehre ↔ List',
    p: { n: ['Ehrbar', 'Ritterlich'], d: ['eigene Regimenter +1 Mut', 'eigene Regimenter +2 Mut'] },
    m: { n: ['Listig', 'Verschlagen'], d: ['eigene Regimenter +1 Initiative', 'eigene Regimenter +2 Initiative'] }
  },
  gi: {
    n: 'Großzügigkeit ↔ Gier',
    p: { n: ['Großzügig', 'Freigebig'], d: ['jede 3. Runde: Treue aller Gefährten +1', 'jede 2. Runde: Treue aller Gefährten +1'] },
    m: { n: ['Gierig', 'Raffgierig'], d: ['nach jedem Sieg 1 Rohstoff', 'nach jedem Sieg 2 Rohstoffe'] }
  },
  gl: {
    n: 'Glaube ↔ Wissen',
    p: { n: ['Gläubig', 'Fromm'], d: ['eigene Regimenter +5 % LP', 'eigene Regimenter +10 % LP'] },
    m: { n: ['Wissbegierig', 'Gelehrt'], d: ['Fernkämpfer +1 Angriff', 'Fernkämpfer +2 Angriff'] }
  },
  or: {
    n: 'Ordnung ↔ Freiheit',
    p: { n: ['Geordnet', 'Eisern'], d: ['Fußvolk +1 Rüstung', 'Fußvolk +1 Rüstung, +1 Mut'] },
    m: { n: ['Frei', 'Ungebunden'], d: ['Reiter und Flieger +1 Angriff', 'Reiter und Flieger +2 Angriff'] }
  }
};
/* Ereignis-Wahl → Gesinnung */
const GESW = {
  'duell:Antreten': { eh: 2 },
  'duell:Ablehnen': { eh: -1 },
  'nebel:Überfall wagen': { eh: -2 },
  'nebel:Späher aussenden': { eh: -1 },
  'volk_de:Ihn benutzen': { eh: -2 },
  'volk_de:Exempel statuieren': { or: 2 },
  'fol_bote:Seine Offiziere bestechen': { eh: -2, gi: 1 },
  'erzfeind:Den Schwur erwidern': { eh: 2 },
  'erzfeind:Kopfgeld aussetzen': { eh: -1 },
  'erzfeind:Seine Schwäche suchen': { eh: -2, gl: -1 },
  'gefKV:Eine Lücke in den Regeln suchen lassen': { eh: -1 },
  'pulverfass:Mine legen': { eh: -1 },
  'diebe:Falle stellen': { eh: -1 },
  'spTurnier:Turnier abhalten': { eh: 1 },
  'rache:Schwur annehmen': { eh: 1 },
  'fol_treue:Ihnen vertrauen': { eh: 1 },
  'fol_treue:Den Boten abfangen': { eh: -1 },
  'bote1:Ausrauben': { gi: -1 },
  'fest:Beute verteilen': { gi: 2 },
  'fest:Weiterfeiern': { or: -2 },
  'deserteure:Sold zahlen': { gi: 1 },
  'deserteure:Ziehen lassen': { or: -1 },
  'gefangene:Freilassen': { gi: 1 },
  'gefangene:Lösegeld': { gi: -2 },
  'ruhm:Tribut fordern': { gi: -2 },
  'grab:Plündern': { gi: -2 },
  'turm:Plündern': { gi: -1 },
  'markt:Feilschen': { gi: -1 },
  'dorf:Palisaden kaufen': { gi: 1 },
  'dorf:Requirieren': { gi: -2 },
  'muehle:Helfen': { gi: 2 },
  'muehle:Mehl requirieren': { gi: -1 },
  'rufBitte:Helfen': { gi: 2 },
  'rufBitte:Ihre Söhne nehmen': { gi: -1 },
  'rufFurcht:Alles nehmen': { gi: -2 },
  'rufFurcht:Schonen': { gi: 1 },
  'fol_aufstand:Den Tribut zurückgeben': { gi: 2 },
  'fol_aufstand:Niederschlagen': { or: 2 },
  'vrBesiegt:Entwaffnen': { gi: -1 },
  'verzweiflung:Doppelte Ration': { gi: 1 },
  'koloss:Gaben nehmen': { gi: -1 },
  'koloss:Gaben bringen': { gi: 1, gl: 1 },
  'fol_dank:Ihre Vorräte annehmen': { gi: -1 },
  'edel:Verkaufen': { gi: -1 },
  'sRezept:Das Buch verkaufen': { gi: -1 },
  'fremde:Gemeinsames Mahl': { gi: 1 },
  'fremde:Getrennt lagern': { or: 1 },
  'omen:Segen erbitten': { gl: 2 },
  'omen:Den Splitter suchen': { gl: -1 },
  'schrein:Beten': { gl: 2 },
  'schrein:Opfern': { gl: 1 },
  'pred1:Zuhören lassen': { gl: 2 },
  'pred1:Fortjagen': { gl: -1 },
  'pred2:Mitnehmen': { gl: 2 },
  'pred2:Ablehnen': { gl: -1 },
  'friedhof:Gräber weihen': { gl: 1 },
  'friedhof:Die Toten befragen': { gl: -2 },
  'notizbuch:Entziffern': { gl: -2 },
  'notizbuch:Ins Feuer werfen': { gl: 1 },
  'fluestern:Zuhören': { gl: -1 },
  'fluestern:In Blei schlagen': { gl: 1 },
  'sMeister:Das Geheimnis lernen': { gl: -2 },
  'banner:Weihen lassen': { gl: 2 },
  'volk_he:Den Zeichen folgen': { gl: 1 },
  'volk_he:Sternensplitter': { gl: -1 },
  'resonanz:Bündeln': { gl: -1 },
  'alchimist:Bezahlen': { gl: -1 },
  'zauberstreit:Ausfechten lassen': { gl: -1 },
  'hexe1:Handeln': { gl: -1 },
  'hexe1:Ablehnen': { gl: 1 },
  'mb_seuche:Die Priester rufen': { gl: 1 },
  'mb_seuche:Ausbrennen': { gl: -1 },
  'artefakt:Bannen': { gl: 1 },
  'artefakt:Nähren': { gl: -1 },
  'horde:Lass sie': { or: -2 },
  'horde:Zügeln': { or: 2 },
  'drill:Drillen': { or: 2 },
  'drill:Ruhen': { or: -1 },
  'volk_or:Prügelei': { or: -1 },
  'volk_zw:Groll eintragen': { or: 1 },
  'palisaden:Bauen': { or: 1 },
  'leichte:Losschicken': { or: -1 },
  'kaelen:Dazwischengehen': { or: 1 },
  'kaelen:Kaelen lassen': { or: -1 },
  'spManoever:Schildwall': { or: 1 },
  'spManoever:Sturmlauf': { or: -1 },
  'barde:Zuhören': { or: -1 },
  'barde:Fortschicken': { or: 1 },
  'neuZoll:Zahlen': { gi: 1 },
  'neuZoll:Verweigern': { or: -1 }
};
/* Haltung je Achse (+ Pol +, − Pol −; 2 = stark). Gefährten (GEFM) gewinnen/verlieren Treue, Wanderer sprechen nur. */
const GESH = {
  wMT: { eh: 1, or: -1 },
  wMH: { eh: 2 },
  wKV: { or: 2, eh: -1 },
  wBE: { gl: -2, eh: -1 },
  wPH: { gl: -1, or: 1 },
  wSI: { gi: 1, or: -1 },
  wMC: { gl: -1 },
  wFR: { gi: 1 },
  wFL: { gl: -1, or: -1 },
  wRE: { gi: -1, eh: -1 },
  wQU: { gi: 1 },
  wGE: { eh: 1 },
  wNI: { or: -1 },
  wPL: { eh: 2 },
  wLR: { gl: 2 },
  wRS: { eh: 1, or: 1 },
  wGU: { or: -2 },
  wIL: { eh: -1, or: -1 },
  wOC: { eh: 1, or: 1 }
};
/* Sätze je Achse und Pol: ja = Wahl in Richtung der Haltung, nein = dagegen */
const GESS = {
  eh: { p: { ja: 'So kämpft man mit erhobenem Haupt.', nein: 'Hinterlist. Das schmeckt mir nicht.' }, m: { ja: 'Klug. Wer offen kämpft, kämpft dumm.', nein: 'Ehre ist ein teurer Luxus.' } },
  gi: { p: { ja: 'Wer gibt, dem wird gegeben.', nein: 'Die Truhe ist voll, das Herz leer.' }, m: { ja: 'Ein voller Beutel kämpft besser.', nein: 'Verschenkt? Einfach so?' } },
  gl: { p: { ja: 'Die Götter sehen das.', nein: 'Das ist Frevel – das rächt sich.' }, m: { ja: 'Endlich jemand, der Fragen stellt.', nein: 'Aberglaube. Wir verlieren Zeit.' } },
  or: { p: { ja: 'Ordnung ist der halbe Sieg.', nein: 'Ohne Zucht kein Heer.' }, m: { ja: 'Lasst sie laufen – so kämpfen sie am besten.', nein: 'Noch mehr Regeln. Wunderbar.' } }
};

const gesV = a => ((S && S.ges) || {})[a] || 0,
  gesLv = (a, v = gesV(a)) => (v <= -GESQ.lv2 ? -2 : v <= -GESQ.lv1 ? -1 : v >= GESQ.lv2 ? 2 : v >= GESQ.lv1 ? 1 : 0),
  gesName = (a, L = gesLv(a)) => (L ? GESA[a][L > 0 ? 'p' : 'm'].n[Math.abs(L) - 1] : ''),
  gesWirk = (a, L = gesLv(a)) => (L ? GESA[a][L > 0 ? 'p' : 'm'].d[Math.abs(L) - 1] : ''),
  /* Stufen als kurze Liste: „Ehrbar, Gierig“ */
  gesListe = () =>
    Object.keys(GESA)
      .map(a => gesName(a))
      .filter(Boolean)
      .join(', ');
/* Gesinnung ändern; Protokoll der Wahl, Stufenwechsel für die Rundenmeldung und die Chronik */
function gesAdd(a, d, why) {
  if (!S || mpOff('ges') || !GESA[a] || !d) return '';
  const v0 = gesV(a),
    v = Math.max(GESQ.min, Math.min(GESQ.max, v0 + d));
  (S.ges = S.ges || {})[a] = v;
  const pol = GESA[a][d > 0 ? 'p' : 'm'].n[0],
    t = `${pol} ${d > 0 ? '+' : '−'}${Math.abs(d)}${why ? ` (${why})` : ''}`;
  ewLog('ges', t);
  const L0 = gesLv(a, v0),
    L = gesLv(a, v);
  if (L !== L0) {
    const m = L ? `Gesinnung: <b>${gesName(a, L)}</b> – ${gesWirk(a, L)}.` : `Gesinnung: ${GESA[a].n} ist wieder ausgeglichen.`;
    S.gesMsg = `${S.gesMsg || ''} ${m}`;
    if (L && typeof chronAdd === 'function') chronAdd('ruf', `Das Heer gilt nun als ${gesName(a, L)}.`);
  }
  gesJudge(a, Math.sign(d));
  /* andere Module reagieren (Beziehungen, 33-paare.js) */
  hookEmit('gesAdd', { a, d });
  return t;
}
EWK.ges = 'Gesinnung';
/* Gefährten und Wanderer reagieren: s = Richtung der Tat (+1/−1) */
function gesJudge(a, s) {
  if (!S || !s || typeof allCh !== 'function') return;
  const T = (S.gefT = S.gefT || {}),
    R = allCh()
      .filter(ch => GESH[ch.c] && GESH[ch.c][a])
      .map(ch => {
        const h = GESH[ch.c][a],
          d = Math.sign(h) * s * (Math.abs(h) >= 2 ? 2 : 1),
          /* Treue je Wahl nur einmal (gefEinmal, 33-gef-meinung.js) – sonst spricht der Gefährte nur */
          treu = typeof GEFM !== 'undefined' && !!GEFM[ch.c] && (typeof gefEinmal !== 'function' || gefEinmal(ch.c));
        if (treu) {
          T[ch.c] = Math.max(GEFMQ.min, Math.min(GEFMQ.max, (T[ch.c] || 0) + d));
          if (T[ch.c] <= GEFMQ.go && GEFM[ch.c].h) (S.gefGo = S.gefGo || []).includes(ch.c) || S.gefGo.push(ch.c);
        }
        return { c: ch.c, h, d, treu };
      })
      .sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
  R.slice(0, GESQ.say).forEach(x => {
    const L = GESS[a][x.h > 0 ? 'p' : 'm'][x.d > 0 ? 'ja' : 'nein'],
      n = HERO[x.c] ? HERO[x.c].n.split(' ')[0] : '';
    ewLog('gef', `${n === 'Der' ? HERO[x.c].n : n}: „${L}“${x.treu ? ` (Treue ${x.d > 0 ? '+' : '−'}${Math.abs(x.d)})` : ''}`);
  });
}
hookOn('evtPick', P => {
  const G = GESW[`${P.id}:${P.n}`];
  if (G) for (const a in G) gesAdd(a, G[a], 'Wahl');
  if (typeof GEFEIN !== 'undefined') GEFEIN.on = false;
});
/* Runde: Meldungen; Großzügig: Treue der Gefährten steigt */
hookOn('round', () => {
  if (!S || mpOff('ges') || !S.fac) return;
  const t = [S.gesMsg || ''];
  S.gesMsg = '';
  const L = gesLv('gi');
  if (L > 0 && S.round > 1 && S.round % (L >= 2 ? 2 : 3) === 0 && typeof gefMine === 'function') {
    const G = (typeof allCh === 'function' ? allCh() : []).filter(ch => typeof GEFM !== 'undefined' && GEFM[ch.c]);
    if (G.length) {
      G.forEach(ch => ((S.gefT = S.gefT || {})[ch.c] = Math.min(GEFMQ.max, (S.gefT[ch.c] || 0) + 1)));
      t.push('Eure Großzügigkeit spricht sich herum: Treue eurer Gefährten +1.');
    }
  }
  const m = t.filter(x => x && x.trim()).join(' ');
  if (m) {
    S.msg0 = (S.msg0 || '') + ' ' + m;
    S.msg = (S.msg || '') + ' ' + m;
  }
});
/* Gier: Beute nach jedem Sieg */
hookOn('battle', r => {
  if (!S || mpOff('ges') || !S.fac || !r || r.out !== 'win' || S.gesR === S.round) return;
  S.gesR = S.round;
  const L = gesLv('gi');
  if (L >= 0) return;
  for (let i = 0; i < -L; i++) S.stash.push({ type: 'st', k: typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)], q: 1 });
});
hookOn('newRun', () => {
  S.ges = {};
  S.gesMsg = '';
});
/* in der Schlacht: eigene Regimenter */
const gesFern = u => (U[u.t].rng || 0) > 1.5,
  gesFuss = u => ['foot', 'heavy'].includes(U[u.t].cls),
  gesFrei = u => ['cav', 'fly'].includes(U[u.t].cls);
EVB.push((u, b, side) => {
  if (side !== 0 || !S || mpOff('ges') || !S.units || !S.units.includes(u) || !U[u.t] || U[u.t].king) return;
  const eh = gesLv('eh'),
    gl = gesLv('gl'),
    or = gesLv('or');
  if (eh > 0) evBuf(b, { ld: eh });
  if (eh < 0) evBuf(b, { ini: -eh });
  if (gl > 0) evBuf(b, { hpP: 5 * gl });
  if (gl < 0 && gesFern(u)) evBuf(b, { atk: -gl });
  if (or > 0 && gesFuss(u)) evBuf(b, { arm: 1, ld: or >= 2 ? 1 : 0 });
  if (or < 0 && gesFrei(u)) evBuf(b, { atk: -or });
});
/* Kopfzeile (42-panels.js): nur mit mindestens einer Stufe */
const gesHead = () => (S && S.fac && !mpOff('ges') && gesListe() ? `<span class="gesk">Gesinnung <b>${gesListe()}</b></span>` : '');
/* der feindliche General spricht starke Gesinnungen an */
const GESE = {
  eh: { p: 'Man nennt euch ritterlich. Ich werde euch nicht den Gefallen tun, es auch zu sein.', m: 'Ihr kämpft mit Tücke, sagt man. Ich habe meine Späher verdoppelt.' },
  gi: { p: 'Ihr verschenkt eure Beute? Dann schenkt mir auch euren Sieg.', m: 'Eure Wagen sind schwer von Raubgut. Ich nehme sie euch gerne ab.' },
  gl: { p: 'Betet nur. Eure Götter stehen heute auf meiner Seite.', m: 'Ein Heer von Gelehrten. Mal sehen, was eure Bücher gegen Stahl ausrichten.' },
  or: { p: 'Eiserne Zucht, hört man. Eisen bricht.', m: 'Ihr lasst eure Leute laufen, wie sie wollen. Sie werden auch vor mir laufen.' }
};
ECHO.push(() => {
  const a = Object.keys(GESA).find(k => Math.abs(gesLv(k)) >= 2);
  return a ? GESE[a][gesLv(a) > 0 ? 'p' : 'm'] : '';
});
REAKX.push(
  () =>
    `<b>Gesinnungen:</b> Neben Gnade und Härte formen deine Entscheidungen vier weitere Gesinnungen – Ehre ↔ List, Großzügigkeit ↔ Gier, Glaube ↔ Wissen, Ordnung ↔ Freiheit. Ab ${GESQ.lv1} Punkten gilt eine Stufe mit Wirkung (Ehre: Mut, List: Initiative, Großzügig: Treue der Gefährten, Gier: Beute nach Siegen, Glaube: LP, Wissen: Fernkampf, Ordnung: Rüstung des Fußvolks, Freiheit: Angriff der Reiter und Flieger), ab ${GESQ.lv2} die starke. Die Kopfzeile zeigt sie; Gefährten und Wanderer haben ihre eigene Haltung dazu.`
);
