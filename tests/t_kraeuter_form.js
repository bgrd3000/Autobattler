// Gestalt der Tränke: Name und Sprüche passen zum Bild (17-kraeuter-form.js, Florens 11.12.; Zauber seit 12.12. im Reiter Magie)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const KRK = e => Object.keys(RES).find(k => RES[k].el === e);
const trank = (wq, ...els) => forgeDef(`fxu${wq}_${els.map(e => KRK(e) + '2').join('')}`);
{
  /* jede Wirkung mit Bild hat eine Gestalt, jede Gestalt sechs Namen und Sprüche */
  const bild = Object.keys(KZSPR.m);
  chk(bild.every(k => KZFORM[KZART[k]]), 'jede Wirkung mit Bild hat eine Gestalt (' + bild.length + ')');
  chk(Object.keys(KZART).every(k => KZSPR.m[k] != null), 'keine Gestalt ohne Bild');
  const alle = [...Object.values(KZ.rare), ...Object.values(KZ.pair), ...Object.values(FORGE.potion).map(p => p.k)];
  chk(alle.every(k => KZART[k]), 'jede Wirkung der Kräuter hat eine Gestalt');
  chk(Object.values(KZFORM).every(F => F.fn.length === 6 && F.fn.every(([n, g]) => n && ADJE[g]) && F.stimmen.length >= 2), 'jede Gestalt: 6 Namen mit Geschlecht, Sprüche');
  /* Namen nach Gestalt */
  const n = (wq, ...els) => RELI[trank(wq, ...els)].n;
  /* seit 12.12. nur Tränke: Buch, Schriftrolle und Runenstein entstehen nicht mehr aus Kräutern (Zauber: Reiter Magie) */
  chk(/krug/i.test(n(3, 'd')), 'Dunkelheit allein (Trank der Unerschütterlichen, Krug): ' + n(3, 'd'));
  {
    const E = Object.keys(EL).filter(e => e.length === 1), formen = new Set();
    for (const a of E) for (const b of E) formen.add(RELI[trank(3, a, b)].form);
    chk(![...formen].some(f => ['buch', 'rolle', 'rune'].includes(f)), 'Kräuter geben nur Trank, Gift oder Krug (' + [...formen].join(', ') + ')');
  }
  chk(/gift/i.test(n(3, 'd', 'i')), 'Klingengift (Giftphiole): ' + n(3, 'd', 'i'));
  chk(/krug/i.test(n(3, 'd', 'r')), 'Trank der Unerschütterlichen (Krug): ' + n(3, 'd', 'r'));
  chk(n(3, 'i') === nameMod('Elixier', 'n', RELI[trank(3, 'i')].fx.top), 'Heiltrank bleibt Elixier: ' + n(3, 'i'));
  chk(RELI[trank(3, 'd')].form === 'krug' && RELI[trank(3, 'i')].form === 'trank', 'Gestalt steht am Gegenstand');
  /* Sprüche beim Ausrüsten nach Gestalt */
  let ok = true;
  for (let i = 0; i < 30; i++) {
    const s = bkItem('c', 3, trank(3, 'd'));
    if (![...KZFORM.krug.stimmen, ...BARK.q.lo, ...BARK.q.hi].includes(s)) ok = false;
  }
  chk(ok, 'Träger eines Krugs spricht vom Krug');
  chk(!KZFORM.buch.stimmen.some(s => /schmeckt|riecht|Schluck/i.test(s)) && !KZFORM.rolle.stimmen.some(s => /schmeckt|riecht|Schluck/i.test(s)), 'Buch- und Rollensprüche ohne Trinken');
  /* Rezept-Artefakte behalten ihren Namen */
  chk(Object.values(RELI).filter(R => R.sl === 'c' && R.fx && R.fx.art).every(R => !R.form), 'Artefakte unberührt');
}
