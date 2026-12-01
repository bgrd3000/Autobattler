/* Charaktere ohne Stufen (1.12.): Rezepte mit selteneren Steinen, volle Werte, Güte stärkt die Wirkung */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const built = Object.keys(CHR).filter(c => !CHR[c].free && CHR[c].fac !== '*');
  chk(built.every(c => CHR[c].need.length === 2 && CHR[c].need.some(k => ['t', 'u', 'a', 'k', 's'].includes(k))), 'jedes Rezept: zwei Steine, mindestens ein seltenerer');
  chk(built.filter(c => CHR[c].need.includes('e')).length <= 2, 'Eisen nur noch in höchstens zwei Rezepten');
  chk(FK.every(f => new Set(built.filter(c => CHR[c].fac === f).map(c => CHR[c].need.join())).size === 5), 'je Volk fünf verschiedene Rezepte');
  const c = built.find(k => CHR[k].fx.atk === 1);
  chk(chFx({ c, q: 0 }).atk === 3 && chFx({ c, q: 5 }).atk === Math.round(3 * 1.5), 'Wirkung = Stufe 3, Güte +10 % je Punkt');
  chk(chLv({ c, lv: 1 }) === CHLV && chLv({ c: freeGenOf('ba'), lv: 1 }) === 1, 'alte Charaktere zählen voll, Feldhauptmann bleibt einfach');
  chk(typeof promote === 'undefined', 'Befördern gibt es nicht mehr');
  /* KI: Charaktere mit voller Stufe */
  const ai = { fac: 'zw', units: [], stash: [], chr: [] };
  aiChars(ai, 9);
  chk(ai.chr.length >= 2 && ai.chr.filter(ch => !CHR[ch.c].free).every(ch => ch.lv === CHLV && ch.q > 0), 'KI-Charaktere: volle Stufe, Güte nach Runde');
}
