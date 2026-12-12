// Abwechselnde Aufstellung (32-aufklaerung.js, 32-ai-antwort.js, 33-aufstell-folge.js, 42-aufstell-reihe.js,
// 33-ev-aufklaerung.js; claude/aufstell-reihe.md; Florens 12.12.: „Wie vorgeschlagen, aber Kundschafter müssen klar
// gekennzeichnet werden“)
{
  const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
  const klick = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const typen = (f, p) => Object.keys(U).filter(t => U[t].fac === f && !U[t].king && !U[t].rare && p(t));
  const kund = f => typen(f, t => isScout(t))[0];
  const fuss = f => typen(f, t => !isScout(t) && !aufkSchnell(t) && U[t].cls === 'foot' && !isRanged(t))[0];

  // 1. Aufklärungswert
  {
    const K = kund('ba'), F = fuss('ba');
    chk(K && F, `Einheiten gefunden: ${K}, ${F}`);
    const w2 = aufkWert([mk(K, ''), mk(K, ''), mk(F, '')], [], 0, 'klar');
    chk(w2.v === 2 * AUFK.kund, `zwei Kundschafter: ${w2.v}`);
    const w5 = aufkWert([1, 2, 3, 4, 5].map(() => mk(K, '')), [], 0, 'klar');
    chk(w5.v === AUFK.kundMax, `fünf Kundschafter gedeckelt: ${w5.v}`);
    const wn = aufkWert([mk(K, ''), mk(K, '')], [], 0, 'nebel');
    chk(wn.v === 2 * AUFK.kundNebel && /Nebel/.test(wn.teile[0][0]), `Nebel: Kundschafter zählen weniger (${wn.v})`);
    const gen = Object.keys(CHR).find(c => CHR[c].gen && CHR[c].rk === 3 && !CHR[c].free);
    const wg = aufkWert([mk(F, '')], [{ id: 'g1', c: gen, lv: CHLV, q: 1 }], 2, 'klar');
    chk(wg.v === 5 && wg.teile.some(t => /General/.test(t[0])) && wg.teile.some(t => t[0] === 'Ereignis'), `General +3, Ereignis +2: ${wg.v}`);
    chk(aufkWert([mk(F, '')], [], -5, 'klar').v === 0, 'nie unter 0');
  }
  // 2. Reihenfolge
  {
    chk(aufkErster0(2, 5, 3, 1) === true && aufkErster0(5, 2, 3, 1) === false, 'niedrigerer Wert stellt zuerst auf');
    const a = [];
    for (let r = 1; r <= 20; r++) {
      chk(aufkErster0(4, 4, r, 7) === aufkErster0(4, 4, r, 7), 'Los fest je Runde und Karte (r' + r + ')');
      a.push(aufkErster0(4, 4, r, 7));
    }
    chk(a.includes(true) && a.includes(false), 'Los fällt mal so, mal so');
  }
  // 3. KI-Antwort: Speere wandern zu den feindlichen Reitern, nichts überlappt, Schalter aus = unverändert
  {
    let besser = 0, n = 0, bad = 0;
    for (const f of ['ba', 'zw', 'he', 'or', 'de']) {
      const sp = typen(f, t => roleOf({ t }) === 'pike')[0],
        re = typen(f, t => roleOf({ t }) === 'cav' && !isScout(t))[0],
        li = typen(f, t => roleOf({ t }) === 'line' && !isScout(t))[0];
      if (!sp || !re || !li) continue;
      for (let i = 0; i < 4; i++) {
        newRun(); setFac(f); S.round = 3; S.wx = 'klar';
        S.map = mkMap(i); mapDims(S.map);
        const ai = { army: [{ uid: 9100, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: 1 }, mk(sp, ''), mk(li, ''), mk(li, ''), mk(re, ''), mk(li, '')] };
        place(ai.army, 1, S.map);
        ai.army.forEach(u => { if (!isK(u)) u.pos = u.pos || { x: 0, y: 0 }; });
        formPos(ai.army, 1, S.map, 'linie');
        /* Spieler: drei Reiterregimenter ganz links (Seite 0, unten) */
        const A = [mk(re, ''), mk(re, ''), mk(re, '')];
        const setz = () => A.forEach((u, k) => (u.pos = { x: 14 + k * 9, y: GH - ZY / 2 }));
        isLat(S.map) && !LATF.on ? withFrame(S.map, setz) : setz();
        const spU = ai.army.find(u => u.t === sp);
        const dx = () => { let d = 0; const g = () => (d = Math.abs(spU.pos.x - 23)); isLat(S.map) && !LATF.on ? withFrame(S.map, g) : g(); return d; };
        const d0 = dx(), p0 = JSON.stringify(ai.army.map(u => u.pos));
        AIANT.on = 0; aiAntwort(ai, A, S.map); AIANT.on = 1;
        chk(JSON.stringify(ai.army.map(u => u.pos)) === p0, `${f}/${i}: Schalter AIANT.on = 0 lässt alles stehen`);
        aiAntwort(ai, A, S.map);
        if (!aufkSicht(ai.army, A, S.map, S.wx, 1).size) continue; /* sieht die Reiter nicht: keine Antwort zu erwarten */
        n++;
        if (dx() < d0 - 0.5 || d0 < 15) besser++;
        const look = () => ai.army.forEach((a, x) => ai.army.forEach((b, y) => { if (x < y && a.pos && b.pos && rectHit({ ...a.pos, ...uForm(a) }, { ...b.pos, ...uForm(b) }, 0)) bad++; }));
        isLat(S.map) && !LATF.on ? withFrame(S.map, look) : look();
      }
    }
    chk(n >= 10 && besser >= n * 0.55, `Speere rücken vor die gesehenen Reiter (${besser} von ${n})`);
    chk(!bad, 'nach der Antwort überlappt nichts (' + bad + ')');
  }
  // 4. Ablauf im Einzelspiel: offen, wenn der Feind zuerst stand; Antwort, wenn der Spieler zuerst stand
  {
    klick('restart'); klick('fac', 'ba'); klick('autoD');
    const K = kund('ba');
    /* viele Kundschafter → Spieler stellt als Zweiter auf */
    S.units.push(mk(K, ''), mk(K, ''), mk(K, ''));
    S.opp.army.forEach(u => { if (U[u.t] && isScout(u.t)) u.t = fuss(S.opp.fac) || u.t; });
    S.step = 'deploy';
    const L1 = aufkLage();
    chk(L1 && !L1.ichZuerst, `Spieler klärt besser auf (${L1 && L1.ich.v} : ${L1 && L1.feind.v}) → stellt als Zweiter auf`);
    const alle = S.enemy.filter(u => u.pos && !(u.ev && u.ev.out));
    S.units.forEach(u => (u.pos = null));
    chk(arOffen() && arFeindListe().length === 0, 'ohne eigene Regimenter auf dem Feld sieht man nichts (Sichtlinien)');
    autoPlace();
    const n1 = arFeindListe().length;
    chk(n1 > 0 && n1 <= alle.length, `aufgestellt: ${n1} von ${alle.length} feindlichen Regimentern über Sichtlinien gesehen`);
    /* ein Hügel-/Waldstück zwischen allen: jeder Blick geht durch Wald → weniger oder gleich viele */
    chk(aufkSicht(fielded(), alle, S.map, 'nebel', 0).size <= aufkSicht(fielded(), alle, S.map, 'klar', 0).size, 'Nebel: nie mehr gesehen als bei klarem Wetter');
    chk(/von|Alle/.test(arBanner()), 'Hinweis nennt, wie viele gesehen sind');
    chk(/Feind stand zuerst/.test(arMeldung()) && /Kundschafter \+/.test(arMeldung()), 'Meldung: der Feind stand zuerst, mit Grund');
    /* keine Kundschafter, Feind mit General → Spieler zuerst */
    S.units = S.units.filter(u => !isScout(u.t) && !aufkSchnell(u.t));
    S.chr = []; S.units.forEach(u => delete u.ch);
    S.evAufk = 0;
    const gen = Object.keys(CHR).find(c => CHR[c].gen && CHR[c].rk === 3 && !CHR[c].free);
    S.opp.chr = [{ id: 'gx', c: gen, lv: CHLV, q: 1 }];
    const L2 = aufkLage();
    chk(L2 && L2.ichZuerst, `Feind klärt besser auf (${L2 && L2.ich.v} : ${L2 && L2.feind.v}) → Spieler zuerst`);
    chk(!arOffen() && /Verdeckt/.test(arBanner()) && /Verdeckt/.test(arBanner(true)), 'feindliche Hälfte verdeckt, Hinweis „Verdeckt“');
    if (!onboard().length) autoPlace();
    S.arAntR = 0;
    klick('fight');
    chk(S.arAntR === S.round && Array.isArray(S.arAnt), 'bei „Schlacht“ hat die KI auf die Aufstellung geantwortet');
    chk(/Aufstellung gesehen/.test(arErgebnis()), 'Ergebnis nennt die Antwort');
  }
  // 5. Kundschafter klar gekennzeichnet
  {
    const K = kund('or'), F = fuss('or');
    chk(/👁<\/b><span> Kundschafter/.test(roleTag(K)) && !/Kundschafter/.test(roleTag(F)), 'Rolle zeigt „👁 Kundschafter“ nur bei Kundschaftern');
    const u = mk(K, '');
    chk(/dpkund/.test(dpChipHTML(u)) && !/dpkund/.test(dpChipHTML(mk(F, ''))), 'Heerliste: 👁 am Kundschafter');
    chk(/class="kundm"/.test(arKundSVG([{ t: K, x: 10, y: 10, d: 3 }, { t: F, x: 20, y: 10, d: 3 }])) && arKundSVG([{ t: F, x: 20, y: 10, d: 3 }]) === '', 'Karte: 👁 über dem Kundschafter');
    chk(/Kundschafter/.test(abilH(U[K], u)), 'Einheitenkarte nennt Kundschafter');
  }
  // 6. Ereignisse
  {
    klick('restart'); klick('fac', 'ba'); klick('autoD');
    chk(EVT.spaeher && EVT.fremdspaeher, 'neue Ereignisse da');
    chk(/Aufklärung/.test(EVT.flieger.o.find(o => o.n === 'Auskundschaften').d()), '„Auskundschaften“ nennt die Aufklärung');
    S.evAufk = 0;
    ew.aufk(3);
    chk(S.evAufk === 3 && aufkSpieler().teile.some(t => t[0] === 'Ereignis' && t[1] === 3), 'ew.aufk(3) zählt in der nächsten Schlacht');
    hookEmit('battle', { out: 'win' });
    chk(S.evAufk === 0, 'nach der Schlacht wieder 0');
  }
  // 7. Schalter aus: wie vorher
  {
    AUFK.on = 0;
    chk(aufkLage() === null && !arOffen() && arBanner() === '', 'AUFK.on = 0: keine Lage, verdeckt, kein Hinweis');
    AUFK.on = 1;
  }
}
