/* Rollen der Einheiten (18-roles.js, claude/einheiten-rollen.md) */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const UL = Object.keys(U).filter(t => !U[t].king && !U[t].cre);
  chk(UL.every(t => RL[ROLE[t]]), 'jede Einheit hat eine Rolle (' + UL.length + ')');
  chk(Object.keys(ROLE).every(t => U[t]), 'keine Rolle für eine gestrichene Einheit');
  chk(!U.eSI && !Object.values(RECF.de).includes('eSI'), 'Sirenen entfallen, ihr Steinpaar baut nichts');
  /* Grundsätze für den Bestand: je Volk Speere auf Stufe 1 und 2; Stufe 1 alle Rollen außer Karree/Flieger (Hochelfen ohne Horde) */
  const has = (f, r, tier) => UL.some(t => U[t].fac === f && ROLE[t] === r && !U[t].rare && U[t].tier === tier);
  chk(FK.every(f => has(f, 'speere', 1) || (f === 'or' && has(f, 'horde', 1))) && FK.every(f => has(f, 'speere', 2)), 'Speere auf Stufe 1 (Orks: Spießbauern als Horde) und Stufe 2');
  /* „Alle Rollen auf Stufe 1“ gilt nicht mehr (Florens, 9.12., 23:01: „gilt nicht mehr, zugunsten von mehr Schärfe“);
     jedes Volk hat auf Stufe 1 aber noch eine breite Auswahl */
  const rl1 = f => new Set(Object.keys(U).filter(t => U[t].fac === f && U[t].tier === 1 && !U[t].king && !U[t].cre && !U[t].rare && !U[t].rsec).map(t => ROLE[t])).size;
  /* Zwerge (Auftrag B, „Profil vor Rollen“): Speere + fünf weitere Rollen genügen */
  chk(FK.every(f => rl1(f) >= (f === 'zw' ? 6 : 7)), 'Stufe 1: mindestens sieben Rollen je Volk, Zwerge sechs (' + FK.map(f => f + ' ' + rl1(f)).join(', ') + ')');
  /* Rolle bestimmt das Verhalten, nicht die geerbte Reichweite */
  chk(['hKU', 'hSS', 'zSR', 'eSG', 'bBS', 'eUP'].every(t => !isRanged(t) && fireMode(t) === 'approach'), 'Reiterei mit Feuerwaffe feuert im Anmarsch und ist kein Schütze');
  chk(['hKA', 'hGK', 'hKR'].every(t => fireMode(t) === 'stand' && kindOf({ t, side: 0 }) === 'wall'), 'Karree mit Feuerwaffe schießt aus der Stellung');
  chk(['oPZ', 'oGS', 'eGG', 'zWF', 'hSW'].every(t => U[t].heal && !isRanged(t)), 'Kämpfer mit Heilung bleiben Kämpfer');
  chk(ammoOf('hKU') === APF.am && ammoOf('ePG') > APF.am, 'Anmarsch: wenige Schüsse, Flieger volle Munition');
  chk(kindOf({ t: 'eSK', side: 0 }) === 'jaeger' && kindOf({ t: 'eHA', side: 0 }) === 'flieger', 'Schattenklingen jagen, Harpyien fliegen');
  chk(U.oQR.cls === 'cav' && bodyOf('oQR') === 'cav' && U.bBK.cls === 'beast' && bodyOf('bBK') === 'beast', 'Körper: Questritter reiten, Bestienkönig ist ein Ungeheuer');
  chk(fmOf('ePH') === 'line' && fmOf('zES') === 'tight' && fmOf('zJG') === 'tight' && fmOf('oHH') === 'horde' && fmOf('hPI') === 'square', 'Formationen nach Rolle');
  chk(Object.keys(UBILD).every(c => U[c] && RL[ROLE[c]] && (U[c].par ? COMBO[ckey(...U[c].par)] === c : Object.values(RECF[U[c].fac]).includes(c))), 'neue Einheiten mit Rezept bzw. Eltern (' + Object.keys(UBILD).length + ')');
  chk(U.bPL.n === 'Plünderer' && !U.bPL.rng && fmOf('bPL') === 'horde' && U.hKH.n === 'Büchsenmeister' && U.hKH.rng && !U.hKH.pike, 'Plünderer sind Horde, Büchsenmeister schießen');
  /* Abilities: Rolle steht zuerst auf der Karte */
  chk(abilList(U.hKU)[0][0] === 'Rolle Schwere Reiterei', 'Einheitenkarte nennt die Rolle');
  /* Schlacht: Kürassiere reiten an statt hinten zu schießen */
  {
    let melee = 0,
      shot = 0;
    for (let n = 0; n < 4; n++) {
      const mkU = (t, x, y) => Object.assign(mk(t), { pos: { x, y } });
      const A = [mkU('hKU', 40, 62), mkU('hSI', 25, 60), mkU('hSI', 55, 60)],
        E = ['oHA', 'oHA', 'oBW', 'oSB'].map((t, j) => mkU(t, 20 + j * 13, 30)),
        K1 = Object.assign(mk('KNG'), { pos: { x: 40, y: 78 }, kr: 1, ins: [] }),
        K2 = Object.assign(mk('KNG'), { pos: { x: 40, y: 8 }, kr: 1, ins: [] });
      const z = simulate([...A, K1], [...E, K2], false, null, null, {});
      for (const f of z.frames) {
        const o = f.us.find(o => o.side === 0 && o.t === 'hKU');
        if (!o) continue;
        for (const e of f.ev || []) if (e.id === o.id) e.k === 'hit' ? melee++ : e.k === 'shot' && shot++;
      }
    }
    chk(melee > shot && shot > 0, `Kürassiere: Nahkampf vor Feuer (${melee} Hiebe, ${shot} Schüsse)`);
  }
}

/* Artillerie-Sicht (Florens, 2.12.): Belagerungsgerät sieht mindestens so weit, wie es schießt */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const art = Object.keys(ROLE).filter(t => ROLE[t] === 'artillerie' && U[t]),
    bad = art.filter(t => (U[t].vis || 0) < Math.max(SIEGEVIS.min, Math.ceil(U[t].rng || U[t].line || 0)));
  chk(art.length >= 10 && !bad.length, `Artillerie sieht so weit, wie sie schießt (${art.length} Einheiten${bad.length ? ', zu kurz: ' + bad.join(',') : ''})`);
}
