/* Feedback im Spiel (44-feedback.js): Zusammenfassung, Spielstand, Paket – ohne Browser */
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
click('restart');
click('fac', 'zw');
while (S.picks > 0) click('boost', 0);
const m = fbMeta();
chk(m.v === VERSION && m.fac === S.fac && m.round === S.round && Array.isArray(m.units) && Array.isArray(m.errs), 'Zusammenfassung nennt Version, Volk, Runde, Heer');
chk(JSON.stringify(m).length < 4000, 'Zusammenfassung bleibt klein');
S.msg = '<b>Fett</b> gebaut.';
chk(fbMeta().msg === 'Fett gebaut.', 'Meldung ohne HTML');
const s = fbSave(),
  o = JSON.parse(s);
chk(o.v === VERSION && o.S.fac === S.fac && o.S.units.length === S.units.length, 'Spielstand enthält den Feldzug');
chk(!('frames' in o.S) && !('res' in o.S) && typeof o.S.opp === 'number', 'ohne Kampfbilder, Gegner als Nummer');
chk(s.length < FB_MAX.save, 'Spielstand passt in die Grenze des Servers');
const p = fbPack('quatsch', '  Hallo  ' + 'x'.repeat(3000), 'Ein sehr sehr langer Name hier');
chk(p.kind === 'sonst' && p.text.length === FB_MAX.text && p.text.startsWith('Hallo') && p.name.length === 20 && p.meta && p.save, 'Paket: Art geprüft, Text und Name gekürzt');
chk(fbPack('bug', 'a', '').kind === 'bug', 'bekannte Art bleibt');
const fac = S.fac;
S.fac = null;
chk(fbSave() === '', 'ohne laufenden Feldzug kein Spielstand');
S.fac = fac;
