/* Autobattler · Rezepte, Gegenstände, Lager-Ausbauten, Verzauberung
   (die alten Werkstätten sind seit 0.15 durch die Ausrüstungs-Alchemie in 17-gear.js ersetzt) */
/* f = Volk; ohne Angabe das Volk des Spielers */
const facOf = f => f || (S && S.fac) || 'ba';
function fromStones(a, b, f) {
  f = facOf(f);
  /* Element-Steine bauen keine Einheiten mehr direkt – sie gehen in die Alchemie */
  if (RES[a.k].el || RES[b.k].el) return { t: null, el: '' };
  return { t: RECF[f][rkey(a.k, b.k)] || null, el: '' };
}
/* Wesen kosten mehr: zum Steinpaar kommt ein dritter gleicher Stein – der Partner-Rohstoff
   (Stein, Kristall) bzw. bei zwei gleichen Elementen ein drittes Element. Mischwesen bleiben bei zwei. */
function sumExtraKey(a, b, f) {
  const r = fromStones(a, b, f);
  if (!r.t || !U[r.t] || !U[r.t].cre) return null;
  const ea = RES[a.k].el,
    eb = RES[b.k].el;
  if (ea && eb) return ea === eb ? a.k : null;
  return ea ? b.k : a.k;
}
/* -1: kein dritter Stein nötig · -2: fehlt · sonst Index des dritten Steins (der schlechteste passende) */
function sumExtra(stash, i, j, f) {
  const k = sumExtraKey(stash[i], stash[j], f);
  if (!k) return -1;
  const c = stash
    .map((s, x) => x)
    .filter(x => x !== i && x !== j && stash[x].type === 'st' && stash[x].k === k)
    .sort((x, y) => stQ(stash[x]) - stQ(stash[y]));
  return c.length ? c[0] : -2;
}
/* Element-Steine: für alle Völker gleich – sie werden in der Alchemie (15-alchemy.js) kombiniert */
const elName = k => (EL[k] ? EL[k].n : k),
  /* Gegenstand eines Regiments als Text (Name: Wirkung) */
  elTxt = u =>
    eqList(u)
      .map(([sl, r, q]) => `${SLI[sl]} ${RELI[r].n}: ${relDescQ(r, q)}`)
      .join(' · '),
  /* Magie und Auren einer Einheit als kurze Marken (Armeeliste) */
  magicTags = u => {
    const T = U[u.t],
      C = u.ch ? chFx(u.ch) : {},
      r = [];
    eqList(u).forEach(([, id]) => RELI[id].alc && r.push({ e: EL[id.slice(2, 3)] ? id.slice(2, 3) : '', t: RELI[id].n }));
    if (u.b && u.b.dark) r.push({ e: 'd', t: 'Dunkel (gegessen)' });
    const au =
      (T.aura || 0) + (C.aura || 0) + (eqHas(u, 'ba') ? 1 : 0) + (u.ins || []).filter(x => x === 'ze').length;
    if (au) r.push({ e: '', t: `Aura +${au} Angriff · 12` });
    return r;
  },
  enchOf = u => (eqList(u).find(([, r]) => RELI[r].el) || [0, ''])[1] ? RELI[eqList(u).find(([, r]) => RELI[r].el)[1]].el : '';
const RELI = {
    sw: { n: 'Flammenschwert', ic: 'LI', c: '#ff7a2f', d: '+3 Angriff' },
    sh: { n: 'Turmschild', ic: 'SI', c: '#b9c0c8', d: '+3 Rüstung' },
    bo: { n: 'Flügelstiefel', ic: 'cwing', c: '#8fe0ff', d: '+3 Initiative' },
    am: { n: 'Lebensamulett', ic: 'KL', c: '#7fd07a', d: '+12 LP' },
    va: { n: 'Vampirzahn', ic: 'cserpent', c: '#e0505a', d: 'Lebensraub (⅓ des Schadens)' },
    th: { n: 'Dornenkranz', ic: 'ctree', c: '#5d9d5f', d: 'Dornen 2' },
    ba: { n: 'Banner der Treue', ic: 'GE', c: '#d2a24f', d: '+1 Angriff für Verbündete im Umkreis von 12' },
    kh: { n: 'Kettenhemd', ic: 'SI', c: '#9aa0a8', d: '+2 Rüstung, +6 LP' },
    kl: { n: 'Kriegsklinge', ic: 'LI', c: '#c9ced6', d: '+2 Angriff, +1 Initiative' },
    hm: { n: 'Streithammer', ic: 'cgolem', c: '#7d776f', d: '+4 Angriff, −1 Initiative' },
    sz: { n: 'Sattelzeug', ic: 'LK', c: '#c48a52', d: '+2 Initiative, +1 Rüstung' },
    lw: { n: 'Lederwams', ic: 'SI', c: '#a0673a', d: '+1 Rüstung, +8 LP' },
    jm: { n: 'Jägermantel', ic: 'BS', c: '#5d9d5f', d: '+1 Initiative, +1 Angriff, +4 LP' },
    ft: { n: 'Feuertrank', ic: 'cwisp', c: '#ff7a2f', d: '+2 Angriff, +1 Initiative' },
    sh2: { n: 'Steinhauttrank', ic: 'cgolem', c: '#8c857c', d: '+2 Rüstung, +4 LP' },
    rk: { n: 'Runenkreide', ic: 'MA', c: '#9a62d1', d: '+1 Angriff, +1 Rüstung, +6 LP' },
    zgk: { n: 'Glutklinge', ic: 'f', c: '#ff7a2f', el: 'f', d: '+2 Angriff, Treffer setzen in Brand' },
    zfp: { n: 'Flutpanzer', ic: 'i', c: '#5ab4ff', el: 'i', d: '+2 Rüstung, Treffer lassen stillstehen' },
    zdn: {
      n: 'Sturmrohr',
      ic: 'b',
      c: '#dff3ff',
      el: 'b',
      d: '+1 Angriff, +2 Initiative, Treffer springen über'
    },
    zes: { n: 'Erdschild', ic: 'r', c: '#c08a4f', el: 'r', d: '+1 Rüstung, +6 LP, Erde-Rune' },
    zsm: { n: 'Schattenmantel', ic: 'd', c: '#8a6bb8', el: 'd', d: '+1 Initiative, +4 LP, Dunkelheit-Rune' }
  },
  RS = {
    sw: { atk: 3 },
    sh: { arm: 3 },
    bo: { ini: 3 },
    am: { hp: 12 },
    kh: { arm: 2, hp: 6 },
    kl: { atk: 2, ini: 1 },
    hm: { atk: 4, ini: -1 },
    sz: { ini: 2, arm: 1 },
    lw: { arm: 1, hp: 8 },
    jm: { ini: 1, atk: 1, hp: 4 },
    ft: { atk: 2, ini: 1 },
    sh2: { arm: 2, hp: 4 },
    rk: { atk: 1, arm: 1, hp: 6 },
    zgk: { atk: 2 },
    zfp: { arm: 2 },
    zdn: { atk: 1, ini: 2 },
    zes: { arm: 1, hp: 6 },
    zsm: { ini: 1, hp: 4 }
  };
const INSI = {
  cr: { n: 'Vorratslager', ic: 'KNG', d: 'Lager +12 LP' },
  ma: { n: 'Palisade', ic: 'SI', d: 'Lager +2 Rüstung' },
  ze: { n: 'Kommandozelt', ic: 'GE', d: 'Lager gibt Verbündeten im Umkreis von 12 +1 Angriff' },
  lg: { n: 'Spitzpfähle', ic: 'SP', d: 'Lager bekommt Dornen 3' },
  tw: { n: 'Wachturm', ic: 'BS', d: 'Lager schießt (Reichweite 30) und sieht 20 weiter' },
  la: { n: 'Lazarett', ic: 'KL', d: 'Lager heilt 3 mehr' }
};
