/* Rollen der Einheiten (18-roles.js, claude/einheiten-rollen.md) */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const UL = Object.keys(U).filter(t => !U[t].king && !U[t].cre);
  chk(UL.every(t => RL[ROLE[t]]), 'jede Einheit hat eine Rolle (' + UL.length + ')');
  chk(Object.keys(ROLE).every(t => U[t]), 'keine Rolle für eine gestrichene Einheit');
  chk(!U.eSI && !Object.values(RECF.de).includes('eSI'), 'Sirenen entfallen, ihr Steinpaar baut nichts');
  /* Grundsätze für den Bestand: je Volk Speere auf Stufe 1 und 2; Stufe 1 alle Rollen außer Karree/Flieger (Hochelfen ohne Horde) */
  const has = (f, r, tier) => UL.some(t => U[t].fac === f && ROLE[t] === r && !U[t].rare && U[t].tier === tier);
  /* Moorbrut ohne Speere (Florens, 10.12.: „Ohne Speere ist gewollt“) */
  const OHNE_SPEERE = ['mb'];
  chk(FK.filter(f => !OHNE_SPEERE.includes(f)).every(f => has(f, 'speere', 1) && has(f, 'speere', 2)), 'Speere auf Stufe 1 und 2 (außer Moorbrut)');
  /* „Alle Rollen auf Stufe 1“ gilt nicht mehr (Florens, 9.12., 23:01: „gilt nicht mehr, zugunsten von mehr Schärfe“);
     jedes Volk hat auf Stufe 1 aber noch eine breite Auswahl */
  const rl1 = f => new Set(Object.keys(U).filter(t => U[t].fac === f && U[t].tier === 1 && !U[t].king && !U[t].cre && !U[t].rare && !U[t].rsec).map(t => ROLE[t])).size;
  /* Zwerge (Auftrag B, „Profil vor Rollen“): Speere + fünf weitere Rollen genügen */
  chk(FK.every(f => rl1(f) >= 5), 'Stufe 1: mindestens fünf Rollen je Volk – Bäume nach Florens (10.12.) (' + FK.map(f => f + ' ' + rl1(f)).join(', ') + ')');
  /* Rolle bestimmt das Verhalten, nicht die geerbte Reichweite */
  chk(['hKU', 'hSS', 'eUP'].every(t => !isRanged(t) && fireMode(t) === 'approach'), 'Reiterei mit Feuerwaffe feuert im Anmarsch und ist kein Schütze');
  chk(['hKA', 'hGK'].every(t => kindOf({ t, side: 0 }) === 'wall'), 'Stachelkarree und Großes Karree stehen als Wall');
  chk(['oGS', 'sHK'].every(t => U[t].heal && !isRanged(t)), 'Kämpfer mit Heilung bleiben Kämpfer');
  /* Wandelnde Festung (11.12.): Einzelmodell, Wehrgang statt Heilung – bleibt Kämpfer, der nebenbei schießt */
  chk(isSingle('zWF') && U.zWF.wehr > 0 && !isRanged('zWF') && fireMode('zWF') === '', 'Wandelnde Festung: Einzelmodell mit Wehrgang, kein Schütze');
  chk(ammoOf('hKU') === APF.am && ammoOf('ePG') > APF.am, 'Anmarsch: wenige Schüsse, Flieger volle Munition');
  chk(kindOf({ t: 'bHU', side: 0 }) === 'jaeger' && kindOf({ t: 'eHA', side: 0 }) === 'flieger', 'Kriegshunde jagen, Harpyien fliegen');
  chk(U.oQR.cls === 'cav' && bodyOf('oQR') === 'cav' && U.bSB.cls === 'beast' && bodyOf('bSB') === 'beast', 'Körper: Questritter reiten, Schreckensbär ist ein Tier');
  chk(fmOf('eMY') === 'line' && fmOf('zES') === 'tight' && fmOf('zJG') === 'tight' && fmOf('hPI') === 'square', 'Formationen nach Rolle');
  chk(Object.keys(UBILD).every(c => U[c] && RL[ROLE[c]] && (U[c].par ? COMBO[ckey(...U[c].par)] === c : Object.values(RECF[U[c].fac]).includes(c))), 'neue Einheiten mit Rezept bzw. Eltern (' + Object.keys(UBILD).length + ')');
  chk(fmOf('rMR') === 'horde', 'Moorratten sind Horde');
  /* Abilities: Rolle steht zuerst auf der Karte */
  chk(abilList(U.hKU)[0][0] === 'Rolle Schwere Reiterei', 'Einheitenkarte nennt die Rolle');
  /* Schlacht: Kürassiere reiten an statt hinten zu schießen */
  {
    let melee = 0,
      shot = 0;
    for (let n = 0; n < 4; n++) {
      const mkU = (t, x, y) => Object.assign(mk(t), { pos: { x, y } });
      const A = [mkU('hKU', 40, 62), mkU('hKG', 25, 60), mkU('hKG', 55, 60)],
        E = ['oHA', 'oHA', 'oBW', 'oBG'].map((t, j) => mkU(t, 20 + j * 13, 30)),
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
