/* Sprache: Präpositionen und Fälle (kern/basis/02-sprache.js; Florens, 6.12.: „Im gesamten Spiel muss auf Präpositionen
   geachtet werden. Gerade bei generiertem Inhalt.“) */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const gl = (a, b, m) => chk(a === b, `${m}: „${a}“${a === b ? '' : ` – erwartet „${b}“`}`);
  /* Grundformen */
  gl(prForm('von', 'dem Glasmeer'), 'vom Glasmeer', 'Verschmelzung von + dem');
  gl(prForm('zu', 'der Burgwache'), 'zur Burgwache', 'Verschmelzung zu + der');
  gl(prForm('in', 'das Aschenland'), 'ins Aschenland', 'Verschmelzung in + das');
  gl(prForm('mit', 'den Zwergen'), 'mit den Zwergen', 'keine Verschmelzung in der Mehrzahl');
  gl(prDing('von', 'Welkender Hain'), 'vom Welkenden Hain', 'starkes Eigenschaftswort → Artikel + schwach');
  gl(prDing('gegen', 'Großer Ritterorden'), 'gegen den Großen Ritterorden', 'Akkusativ männlich');
  gl(prDing('gegen', 'Großes Karree'), 'gegen das Große Karree', 'Akkusativ sächlich');
  gl(prDing('mit', 'Leichte Reiter', { pl: true }), 'mit Leichten Reitern', 'Mehrzahl ohne Artikel: stark + Dativ-n');
  gl(prDing('bei', 'Die Hütte der Kräuterhexe'), 'bei der Hütte der Kräuterhexe', 'nur der Kern wird gebeugt');
  gl(prDing('bei', 'Das versunkene Dorf'), 'beim versunkenen Dorf', 'kleingeschriebenes Eigenschaftswort');
  gl(prDing('in', 'Heide und Moor', { fall: 'd' }), 'in Heide und Moor', 'kein Eigenschaftswort erfunden');
  gl(prName('von', 'Der Iltis'), 'vom Iltis', 'Person mit Artikel');
  gl(prName('gegen', 'Die Namenlose'), 'gegen die Namenlose', 'Akkusativ weiblich bleibt');
  gl(prName('von', 'Die Namenlose'), 'von der Namenlosen', 'hauptwörtliches Eigenschaftswort');
  gl(prName('mit', 'Bruder Anselm'), 'mit Bruder Anselm', 'Person ohne Artikel bleibt');
  gl(prName('zu', 'Malte Wegbereiter'), 'zu Malte Wegbereiter', 'Vorname auf -e ist kein Eigenschaftswort');
  gl(sprForm('Hügelriese', 'd', { ding: 1, g: 'm' }), 'dem Hügelriesen', 'schwaches Wort');
  gl(sprForm('Bestienkönig', 'g', { ding: 1, g: 'm', def: 1 }), 'des Bestienkönigs', 'Genitiv -s');
  gl(sprForm('Orgelgeschütz', 'g', { ding: 1, g: 'n', def: 1 }), 'des Orgelgeschützes', 'Genitiv -es nach z');
  /* Einheiten: jede hat brauchbare Formen */
  const T = Object.keys(U).filter(t => U[t].n),
    F = t => ['n', 'g', 'd', 'a'].map(f => uFall(t, f, 1));
  chk(T.every(t => F(t).every(x => x && !/undefined|null|  /.test(x))), 'jede Einheit hat alle vier Fälle');
  const eins = n => T.find(t => U[t].n === n);
  [
    ['Plünderer', 'zu Plünderern', 'gegen Plünderer', 'die Plünderer'],
    ['Burgwache', 'zur Burgwache', 'gegen die Burgwache', 'die Burgwache'],
    ['Der Uralte', 'zum Uralten', 'gegen den Uralten', 'der Uralte'],
    ['Die Ewige Jagd', 'zur Ewigen Jagd', 'gegen die Ewige Jagd', 'die Ewige Jagd'],
    ['Großes Karree', 'zum Großen Karree', 'gegen das Große Karree', 'das Große Karree'],
    ['Eidgeschworene', 'zu Eidgeschworenen', 'gegen Eidgeschworene', 'die Eidgeschworenen'],
    ['Krähenfürst', 'zum Krähenfürsten', 'gegen den Krähenfürsten', 'der Krähenfürst'],
    ['Phönix', 'zum Phönix', 'gegen den Phönix', 'der Phönix']
  ].forEach(([n, zu, gegen, nom]) => {
    const t = eins(n);
    if (!t) return chk(false, 'Einheit vorhanden: ' + n);
    chk(prU('zu', t) === zu && prU('gegen', t) === gegen && uFall(t, 'n', 1) === nom, `${n}: ${prU('zu', t)} · ${prU('gegen', t)} · ${uFall(t, 'n', 1)}`);
  });
  /* Artikel-Namen: nie doppelt, nie roh hinter der Präposition */
  const art = T.filter(t => /^(Der|Die|Das) /.test(U[t].n));
  chk(art.length > 10 && art.every(t => !/(Der|Die|Das) /.test(prU('von', t)) && !/(Der|Die|Das) /.test(prU('gegen', t))), `${art.length} Einheiten mit Artikel im Namen werden gebeugt`);
  /* Mehrzahl im Dativ endet auf -n oder -s */
  chk(T.filter(uPl).every(t => /[ns]$/.test(sprTeile(uFall(t, 'd'), 1).kern)), 'Mehrzahl-Einheiten: Dativ endet auf -n/-s');
  /* Völker, Landschaften, Charaktere */
  const FK = Object.keys(FAC).filter(f => !FAC[f].neutral && (UPAKET[f] || VOLK[f]));
  chk(FK.every(f => ['n', 'g', 'd', 'a'].every(k => volkFall(f, k) && volkFall(f, k) !== FAC[f].n)), 'jedes Volk hat Formen für alle Fälle');
  gl(prVolk('gegen', 'gr'), 'gegen den Welkenden Hain', 'Volk in der Einzahl');
  gl(prVolk('mit', 'zw'), 'mit den Zwergen', 'Volk in der Mehrzahl');
  chk(Object.keys(BIOM).every(b => !/^in [A-ZÄÖÜ][a-zäöüß]+$/.test(prBio('in', b, 'd')) || !BIOM[b].g), 'Landschaften mit Geschlecht bekommen den Artikel');
  gl(prBio('in', 'steppe', 'd'), 'in der Steppe', 'Landschaft wo');
  gl(prBio('in', 'asche', 'a'), 'ins Aschenland', 'Landschaft wohin');
  gl(prBio('in', 'totes', 'd'), 'im Toten Land', 'Landschaft mit Eigenschaftswort');
  const rang = Object.keys(CHR).filter(c => !HERO[c]);
  chk(rang.every(c => /^(vom|von der) /.test(prCh('von', c))), 'Ränge der Charaktere bekommen den Artikel');
  chk(Object.keys(HERO).every(c => !/^(vom|von der|von dem) [A-ZÄÖÜ]/.test(prCh('von', c)) || /^(Der|Die|Das) /.test(CHR[c].n)), 'benannte Helden bleiben ohne Artikel');
  /* Regimenter mit eigenem Namen */
  gl(prUN('von', 'Die Schlächter vom Glasmeer'), 'von den Schlächtern vom Glasmeer', 'ruhmreiches Regiment');
  /* Ereignis-Helfer */
  click('restart');
  click('fac', 'zw');
  const u = S.units.find(x => !isK(x));
  chk(typeof evDer(u.uid) === 'string' && /^(der|die|das) /.test(evDer(u.uid)) && ['sie', 'er', 'es'].includes(evEs(u.uid)), `Regiment im Satz: ${evDer(u.uid)} ${evV(u.uid, 'liegt', 'liegen')} … ${evEs(u.uid, 'd')}`);
  /* Quelltext: keine rohe Einsetzung hinter Präposition oder Artikel (tools/sprache.js) */
  if (typeof require === 'function') {
    const offen = require(require('path').join(process.cwd(), 'tools', 'sprache.js')).suche().filter(x => !x.ok);
    chk(!offen.length, `keine rohe Einsetzung hinter Präposition/Artikel${offen.length ? ' – offen: ' + offen.slice(0, 5).map(x => `${x.f}:${x.z} ${x.p} \${${x.ex}}`).join('; ') : ''}`);
  } else chk(true, 'Quelltext-Prüfung übersprungen (kein require)');
  /* Verben (Florens, 6.12.: „Auch Verben anpassen.“) */
  const VB = 'verliert:verlieren flieht:fliehen sammelt:sammeln bricht:brechen fängt:fangen schlägt:schlagen verändert:verändern explodiert:explodieren beschießt:beschießen ist:sind hat:haben trägt:tragen stößt:stoßen zerbricht:zerbrechen feiert:feiern arbeitet:arbeiten heißt:heißen'.split(' ').map(x => x.split(':'));
  const vf = VB.filter(([e, m]) => sprVerb(e, 1) !== m || sprVerb(e, 0) !== e);
  chk(!vf.length, `Verbformen Einzahl → Mehrzahl (${VB.length})${vf.length ? ' – falsch: ' + vf.map(([e]) => `${e}→${sprVerb(e, 1)}`).join(', ') : ''}`);
  const tn = n => Object.keys(U).find(t => U[t].n === n),
    pl = tn('Plünderer'),
    sg = tn('Burgwache'),
    ms = tn('Großer Ritterorden');
  gl(uSatz(pl, 'flieht'), 'Die Plünderer fliehen', 'Mehrzahl-Name: Verb in der Mehrzahl');
  gl(uSatz(sg, 'flieht'), 'Die Burgwache flieht', 'Einzahl-Name: Verb in der Einzahl');
  gl(uNSatz('Erntesichel-Schwestern', 'steht'), 'Die Erntesichel-Schwestern stehen', 'Mehrzahl auf -ern erkannt');
  gl(evTxt({ k: 'flee', side: 0, n: pl }), 'Du: Die Plünderer verlieren den Mut und fliehen!', 'Kampfmeldung Flucht, Mehrzahl');
  gl(evTxt({ k: 'hit', side: 0, n: sg, tn: ms, v: 7 }), 'Du: Die Burgwache schlägt den Großen Ritterorden (−7).', 'Kampfmeldung Treffer: Ziel im Akkusativ');
  gl(evTxt({ k: 'shot', side: 1, n: pl, tn: sg, v: 4 }), 'Gegner: Die Plünderer beschießen die Burgwache (−4).', 'Kampfmeldung Beschuss, Mehrzahl');
  gl(KBART.soul.f({ n: pl, tn: ms }), 'Seelenraub: Plünderer holen den Großen Ritterorden auf ihre Seite', 'Schlachtbericht: Verb und Fürwort');
  /* jede Kampfmeldung für jede Einheit: Satz beginnt mit dem Namen, kein doppeltes Leerzeichen, kein „undefined“ */
  const arten = ['flee', 'rally', 'brk', 'rewind', 'use', 'revive', 'soul', 'terra', 'blink', 'boom', 'hit', 'shot', 'heal', ...Object.keys(VTXT)],
    schlecht = [];
  Object.keys(U).forEach((t, i, A) => arten.forEach(k => {
    let x = '';
    try { x = evTxt({ k, side: 0, n: t, tn: A[(i + 7) % A.length], v: 3, a: [0, 0], b: [0, 0] }); } catch (err) { x = 'undefined ' + err.message; }
    if (/undefined|NaN|  |: [a-zäöü]/.test(x)) schlecht.push(`${k}/${t}: ${x}`);
  }));
  chk(!schlecht.length, `alle Kampfmeldungen für alle Einheiten lesbar (${Object.keys(U).length} × ${arten.length})${schlecht.length ? ' – ' + schlecht.slice(0, 4).join(' | ') : ''}`);
  if (typeof require === 'function') {
    const V = require(require('path').join(process.cwd(), 'tools', 'sprache.js')).sucheVerb();
    chk(!V.length, `kein gebeugtes Verb hinter rohem Einheitennamen${V.length ? ' – offen: ' + V.slice(0, 5).map(x => `${x.f}:${x.z} ${x.p}`).join('; ') : ''}`);
  }
}
