/* Volkspakete (Umbau Stufe 4, claude/umbau-stufe-4.md): Jedes Volk und jedes neutrale Heer bringt alles mit, was die
   Module von ihm lesen. Der Test nennt Volk und fehlenden Teil. Anleitung: src/inhalt/voelker/_vorlage/LIESMICH.md */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const fehlt = (L, was) => chk(!L.length, was + (L.length ? ' – fehlt: ' + L.join(', ') : ''));
  const hat = (f, t) => !!(VTEIL[t] && VTEIL[t][f] !== undefined);
  /* Teile, die jedes spielbare Volk braucht */
  const ALLE = ['merkmale', 'strategien', 'strategiebilder', 'heldenartefakte', 'erzfeindstimmen', 'erzfeindspott', 'erzfeindrede', 'boss', 'stimmen', 'zeichen', 'bildstreifen', 'werkfarbe', 'werkstuecke', 'werkszene', 'einzigartig', 'namensformen'];
  /* Grundvölker (regEinheiten): dazu Charaktere, Helden, KI-Mischung, Erzfeind-Namen und Farben als Teile */
  const GRUND = ['charaktere', 'helden', 'kimix', 'erzfeindnamen', 'heldfarben', 'figurfarben', 'figurmass', 'plakette', 'fahne', 'wappenmotive', 'feldlager'];
  /* Völker mit Volksregel (regVolk): dieselben Dinge als Felder der Anmeldung, dazu Hilfe und Bilder */
  const FELDER = ['n', 'd', 'units', 'rare', 'chars', 'heroes', 'nem', 'ai', 'cpx', 'fsh', 'flag', 'campSym', 'camp', 'icons', 'gfx', 'rules'];
  chk(FK.length >= 7, 'spielbare Völker angemeldet (' + FK.join(', ') + ')');
  fehlt(FK.flatMap(f => ALLE.filter(t => !hat(f, t)).map(t => f + '.' + t)), 'jedes Volk bringt die gemeinsamen Teile mit');
  const G = FK.filter(f => UPAKET[f]),
    V = FK.filter(f => VOLK[f]);
  chk(G.length + V.length === FK.length, 'jedes Volk ist über regEinheiten oder regVolk angemeldet');
  fehlt(G.flatMap(f => GRUND.filter(t => !hat(f, t)).map(t => f + '.' + t)), 'Grundvölker: Charaktere, Helden, KI-Mischung, Namen, Farben');
  fehlt(G.flatMap(f => ['grund', 'stufe2', 'stufe3', 'selten'].filter(p => !Object.keys(UPAKET[f][p] || {}).length).map(p => f + '.' + p)), 'Grundvölker: Einheiten in allen Abschnitten');
  fehlt(V.flatMap(f => FELDER.filter(k => VOLK[f][k] === undefined).map(k => f + '.' + k)), 'Völker mit Volksregel: Felder der Anmeldung');
  fehlt(V.filter(f => !hat(f, 'hilfe') && !VOLK[f].rules), 'Völker mit Volksregel: Hilfe oder Regeltext');
  /* Einheiten: Rolle, Rezept bzw. Eltern, Formation */
  const UF = f => Object.keys(U).filter(t => U[t].fac === f && !U[t].king && !U[t].cre && !U[t].rsec);
  fehlt(FK.flatMap(f => UF(f).filter(t => !RL[ROLE[t]])), 'jede Einheit hat eine Rolle');
  fehlt(FK.flatMap(f => UF(f).filter(t => !U[t].rare && U[t].tier === 1 && !Object.values(RECF[f]).includes(t))), 'jede Grundeinheit hat ein Rezept');
  fehlt(FK.flatMap(f => UF(f).filter(t => !U[t].rare && U[t].tier > 1 && COMBO[ckey(U[t].par[0], U[t].par[1])] !== t)), 'jede Kombination steht mit ihren Eltern in COMBO');
  /* seit 9.12. (Völker schärfen, Florens: „Profil vor Rollen“) dürfen Völker bewusst Lücken haben */
  fehlt(FK.filter(f => new Set(UF(f).map(t => ROLE[t])).size < 7), 'jedes Volk deckt mindestens sieben Rollen ab');
  /* seltene Einheiten: Tabelle, Beiname, Zeichen */
  const RF = f => UF(f).filter(t => U[t].rare);
  fehlt(FK.filter(f => RF(f).length < 6), 'jedes Volk hat sechs seltene Einheiten');
  fehlt(FK.flatMap(f => RF(f).filter(t => !RARE[t] || !RCN[t] || !RMARK[t] || !RARE[t].ic)), 'jede seltene Einheit hat Eintrag, Beiname, Zeichen und Wappenbild');
  fehlt(FK.flatMap(f => RF(f).filter(t => typeof RFIG[t] !== 'function')), 'jede seltene Einheit hat einen eigenen Zeichner (<kürzel>-figuren.js)');
  fehlt(G.filter(f => !FSH[f] || !FLAG[f] || !CAMPO[f]), 'Grundvölker: Plakette, Fahne und Feldlager kommen an');
  /* Charaktere und Helden */
  const CF = f => Object.keys(CHR).filter(c => CHR[c].fac === f);
  fehlt(FK.filter(f => ![1, 2, 3].every(r => CF(f).some(c => CHR[c].rk === r)) || !CF(f).some(c => CHR[c].gen)), 'jedes Volk hat Charaktere aller Ränge und einen General');
  const HF = f => Object.keys(HERO).filter(h => HERO[h].hf === f);
  fehlt(FK.filter(f => HF(f).length < 3), 'jedes Volk hat drei Helden');
  fehlt(FK.flatMap(f => HF(f).filter(h => !HERO[h].art || !HART[HERO[h].art[0]])), 'jedes Helden-Artefakt hat eine Fähigkeit');
  /* Strategie */
  fehlt(FK.filter(f => !Object.keys(STRATV).some(k => STRATV[k].fac === f && SBILDV[k])), 'jedes Volk hat eine Volksstrategie mit Schaubild');
  /* neutrale Heere */
  const NT = ['wappenbilder', 'fahne', 'lagerzeichen', 'wappen', 'lager', 'portraitfarben', 'portraitteile', 'anfuehrerfarbe', 'erzfeindstimmen'];
  const NK = Object.keys(NEUF);
  chk(NK.length >= 4, 'neutrale Heere angemeldet (' + NK.join(', ') + ')');
  fehlt(NK.flatMap(f => NT.filter(t => !hat(f, t)).map(t => f + '.' + t)), 'jedes neutrale Heer bringt Bilder und Stimme mit');
  fehlt(NK.filter(f => !NEUF[f].names || !NEUF[f].names.length || !Object.keys(NEUF[f].w).length || !Object.keys(NEUF[f].w).every(t => U[t] && U[t].fac === f)), 'jedes neutrale Heer hat Namen und Gewichte für seine Einheiten');
  fehlt(NK.filter(f => !VOLK[f].gfx || !VOLK[f].gfx.pal || !VOLK[f].nem), 'jedes neutrale Heer hat Figuren und Anführer-Namen');
  /* jeder angemeldete Teil gehört zu einem bekannten Paket und wird gelesen */
  const BEKANNT = new Set([...ALLE, ...GRUND, ...NT, 'hilfe', 'neufarben', 'stufe3stein', 'nebenstein', 'armeebild', 'startheer', 'heerregel']);
  fehlt(Object.keys(VTEIL).filter(t => !BEKANNT.has(t)), 'kein unbekannter Teil (Tippfehler im Namen?)');
  fehlt(Object.keys(VTEIL).flatMap(t => Object.keys(VTEIL[t]).filter(f => !FK.includes(f) && !NEUF[f]).map(f => f + '.' + t)), 'kein Teil für ein nicht angemeldetes Volk');
}
