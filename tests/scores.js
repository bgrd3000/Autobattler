/* Bestenliste-Server (server.js, /api/scores): Eintragen, Liste, Statistik je Feldzuglänge */
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http');
let ok = 0,
  bad = 0;
const chk = (c, m) => (c ? ok++ : (bad++, console.log('FAIL', m)));
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-')),
  PORT = 18000 + Math.floor(Math.random() * 2000);
const req = (method, p, body, ip) =>
  new Promise((res, rej) => {
    const r = http.request(
      { host: '127.0.0.1', port: PORT, path: p, method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip || '1.1.1.1' } },
      s => {
        let d = '';
        s.on('data', c => (d += c));
        s.on('end', () => res({ code: s.statusCode, j: d ? JSON.parse(d) : null }));
      }
    );
    r.on('error', rej);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  /* ein Endlos-Eintrag aus 0.19 (ohne Leben, Gesamt-Score) liegt schon im Speicher */
  fs.writeFileSync(path.join(DIR, 'scores.json'), JSON.stringify([{ id: 'alt', name: 'Alt', fac: 'zw', nb: 0, sc: 900, w: 8, d: 0, l: 3, won: false, n: 5, t: 1 }]));
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT, DATA_DIR: DIR }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 40; i++) {
      try {
        await req('GET', '/api/scores?nb=4');
        break;
      } catch (e) {
        await wait(100);
      }
    }
    const E = [
      { name: 'Alpha', fac: 'zw', nb: 4, w: 4, d: 0, l: 0, won: true, sc: 900, n: 5, bs: 260 },
      { name: 'Beta', fac: 'zw', nb: 4, w: 2, d: 0, l: 2, won: false, sc: 500, n: 3, bs: 200 },
      { name: 'Gamma', fac: 'or', nb: 4, w: 3, d: 0, l: 1, won: true, sc: 700, n: 5 },
      { name: 'Delta', fac: 'he', nb: 6, w: 6, d: 0, l: 0, won: true, sc: 1500, n: 5, bs: 300 }
    ];
    for (let i = 0; i < E.length; i++) {
      const r = await req('POST', '/api/scores', E[i], '10.0.0.' + i);
      chk(r.code === 200 && r.j.list && r.j.stats, 'Eintragen liefert Liste und Statistik (' + E[i].name + ')');
    }
    const old = await req('GET', '/api/scores?nb=4');
    chk(Array.isArray(old.j) && old.j.length === 3, 'ohne ?stats bleibt die Antwort eine Liste (alte Spielstände)');
    const r = await req('GET', '/api/scores?nb=4&stats=1'),
      s = r.j.stats;
    chk(r.j.list.map(x => x.name).join() === 'Alpha,Gamma,Beta', 'Reihenfolge nach Score');
    chk(s.n === 3 && s.avg === 700 && s.best === 900 && s.won === 2 && s.w === 9 && s.l === 3, 'Gesamtstatistik nur dieser Länge');
    chk(s.bs === 260, 'beste Schlacht');
    chk(s.fac.zw.n === 2 && s.fac.zw.avg === 700 && s.fac.zw.best === 900 && s.fac.zw.won === 1 && s.fac.ba.n === 0, 'Statistik je Volk');
    chk(r.j.list[0].bs === 260 && r.j.list[1].bs === undefined, 'beste Schlacht im Eintrag, fehlt bei alten Einträgen');
    const bad1 = await req('POST', '/api/scores', { ...E[0], name: 'X', bs: 99999 }, '10.0.1.1');
    chk(bad1.code === 200 && bad1.j.list.find(x => x.name === 'X').bs === undefined, 'unplausible beste Schlacht wird verworfen');
    /* Endlosmodus: eigene Liste nb = 0, mehr Schlachten als 12, höchstens 3 Niederlagen, nie „gewonnen“ */
    const en = await req('POST', '/api/scores', { name: 'Ewig', fac: 'or', nb: 0, w: 20, d: 0, l: 3, won: true, sc: 3000, n: 4 }, '10.0.2.1');
    chk(en.code === 200 && en.j.nb === 0 && en.j.list.length === 2 && en.j.list[0].name === 'Ewig' && !en.j.list[0].won, 'Endlos: eigene Liste, nicht gewonnen');
    const en2 = await req('POST', '/api/scores', { name: 'Zuviel', fac: 'or', nb: 0, w: 5, d: 0, l: 4, won: false, sc: 300, n: 4 }, '10.0.2.2');
    chk(en2.code === 400 || (en2.j && en2.j.error), 'Endlos: vier Niederlagen abgelehnt');
    const l8 = await req('GET', '/api/scores?nb=8&stats=1'),
      l0 = await req('GET', '/api/scores?nb=0&stats=1');
    chk(!l8.j.list.some(x => x.name === 'Ewig') && l0.j.list.length === 2 && l0.j.stats.n === 2, 'Endlos getrennt von 8 Schlachten');
    /* 0.20: Leben 1/3/5, Score je Leben, ohne ?nb die Endlos-Liste */
    const e1 = await req('POST', '/api/scores', { name: 'Einmal', fac: 'he', nb: 0, lv: 1, w: 6, d: 0, l: 1, won: false, sc: 800, n: 5 }, '10.0.3.1');
    chk(e1.code === 200 && e1.j.list.find(x => x.name === 'Einmal').lv === 1, 'Endlos mit 1 Leben');
    const e2 = await req('POST', '/api/scores', { name: 'Zweimal', fac: 'he', nb: 0, lv: 1, w: 6, d: 0, l: 2, won: false, sc: 800, n: 5 }, '10.0.3.2');
    chk(e2.code === 400, '1 Leben: zweite Niederlage abgelehnt');
    const e5 = await req('POST', '/api/scores', { name: 'Fünfmal', fac: 'he', nb: 0, lv: 5, w: 9, d: 0, l: 5, won: false, sc: 400, n: 5 }, '10.0.3.3');
    chk(e5.code === 200, '5 Leben: fünf Niederlagen erlaubt');
    /* Chronik-Titel (js/33-chronik.js): wird gespeichert, ohne spitze Klammern, gekürzt */
    const ct = await req('POST', '/api/scores', { name: 'Titel', fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 500, n: 5, ti: 'Die Schlächter von <b>Glasmeer</b>' + 'x'.repeat(80) }, '10.0.3.4');
    const te = ct.j && ct.j.list.find(x => x.name === 'Titel');
    chk(ct.code === 200 && te && te.ti.startsWith('Die Schlächter von bGlasmeer/b') && te.ti.length === 60, 'Chronik-Titel gespeichert, bereinigt und gekürzt');
    const cn = await req('POST', '/api/scores', { name: 'OhneTitel', fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 400, n: 5, ti: 42 }, '10.0.3.5');
    chk(cn.code === 200 && cn.j.list.find(x => x.name === 'OhneTitel').ti === undefined, 'kein Titel bei falschem Typ');
    /* Trophäen (js/33-trophaeen.js): Kürzel + Stufe, sonst verworfen */
    const tr = await req('POST', '/api/scores', { name: 'Trophäen', fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 450, n: 5, tr: 'serie3,stdor2,beute1' }, '10.0.3.6');
    chk(tr.code === 200 && tr.j.list.find(x => x.name === 'Trophäen').tr === 'serie3,stdor2,beute1', 'Trophäen gespeichert');
    const bt = ['serie4', 'serie3,serie2', '<b>x1', 'Serie3', 42, Array(90).fill('ab1').map((x, i) => 'a' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + ((i / 26) | 0)) + '1').join(',')];
    let btOk = true;
    for (let i = 0; i < bt.length; i++) {
      const r = await req('POST', '/api/scores', { name: 'Kaputt' + i, fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 300 + i, n: 5, tr: bt[i] }, '10.0.4.' + i);
      const e = r.j && r.j.list.find(x => x.name === 'Kaputt' + i);
      if (r.code !== 200 || !e || e.tr !== undefined) btOk = false;
    }
    chk(btOk, 'kaputte Trophäen verworfen (Stufe 4, doppelt, HTML, Großbuchstaben, falscher Typ, über 80)');
    /* Stufe der Kompanie (33-kompanie.js): ganze Zahl 1–99, sonst verworfen */
    const ko = await req('POST', '/api/scores', { name: 'Kompanie', fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 410, n: 5, ko: 7 }, '10.0.3.7');
    const kx = await req('POST', '/api/scores', { name: 'KompanieX', fac: 'he', nb: 0, lv: 3, w: 4, d: 0, l: 1, won: false, sc: 411, n: 5, ko: 'x' }, '10.0.3.8');
    chk(ko.j.list.find(x => x.name === 'Kompanie').ko === 7 && kx.j.list.find(x => x.name === 'KompanieX').ko === undefined, 'Stufe der Kompanie gespeichert, falscher Typ verworfen');
    const d0 = await req('GET', '/api/scores?stats=1');
    chk(d0.j.list.some(x => x.name === 'Einmal') && d0.j.list.find(x => x.name === 'Alt').sc === 300, 'ohne ?nb Endlos-Liste; alter Eintrag aus 0.19 zählt je Leben (900 ÷ 3)');
  } catch (e) {
    chk(false, e.message);
  }
  srv.kill();
  fs.rmSync(DIR, { recursive: true, force: true });
  console.log(`scores.js: ${ok} ok, ${bad} Fehler`);
  process.exitCode = bad ? 1 : 0;
})();
