// Leichte Reiterei als Pulk (11-units.js, PULK; Florens 11.12.: „Leichte Reiterei nicht als Reihe, sondern als pulk“)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const leicht = Object.keys(U).filter(k => ROLE[k] === 'leicht' && fmOf(k) === 'horde');
  chk(leicht.length >= 5, 'leichte Reiterei gefunden: ' + leicht.length);
  const F = leicht.map(k => [k, uForm({ t: k, s: 1 })]);
  const schlecht = F.filter(([, f]) => f.rk < 3 && f.f > 6);
  chk(!schlecht.length, 'kein langes Doppelglied mehr' + (schlecht.length ? ': ' + schlecht.map(([k, f]) => k + ' ' + f.f + '×' + f.rk).join(', ') : ''));
  const flach = F.filter(([, f]) => f.w > f.d * 1.8);
  chk(!flach.length, 'Pulk etwa so breit wie tief' + (flach.length ? ': ' + flach.map(([k, f]) => k + ' ' + f.w.toFixed(1) + '×' + f.d.toFixed(1)).join(', ') : ''));
  const k = leicht[0];
  PULK.on = 0;
  const alt = uForm({ t: k, s: 1 });
  PULK.on = 1;
  chk(alt.rk <= 2, 'PULK aus: wieder Glieder wie bisher (' + k + ' ' + alt.f + '×' + alt.rk + ')');
  const kol = formOf(k, 30, 4);
  chk(kol.f <= 4, 'Marschkolonne bleibt schmal');
}
