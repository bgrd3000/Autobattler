/* Baukasten-Server (server.js + baukasten.js, /baukasten und /api/baukasten): Seite, einreichen, prüfen, bremsen,
   Lesen und Prüfstand nur mit Schlüssel */
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http');
let ok = 0,
  bad = 0;
const chk = (c, m) => (c ? ok++ : (bad++, console.log('FAIL', m)));
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-')),
  PORT = 22000 + Math.floor(Math.random() * 2000),
  KEY = 'bau-geheim-1';
const req = (method, p, body, ip, key) =>
  new Promise((res, rej) => {
    const h = { 'Content-Type': 'application/json', 'X-Forwarded-For': ip || '1.1.1.1' };
    if (key) h['X-Bau-Key'] = key;
    const r = http.request({ agent: false, host: '127.0.0.1', port: PORT, path: p, method, headers: h }, s => {
      let d = '';
      s.on('data', c => (d += c));
      s.on('end', () => {
        let j = null;
        try {
          j = JSON.parse(d);
        } catch (e) {
          j = null;
        }
        res({ code: s.statusCode, j, raw: d });
      });
    });
    r.on('error', e => (e.code === 'ECONNRESET' || e.code === 'EPIPE' ? res({ code: 413, j: null, raw: '' }) : rej(e)));
    if (body) r.write(typeof body === 'string' ? body : JSON.stringify(body));
    r.end();
  });
const FARBEN = { sk: '#d8b090', hr: '#5a4a3a', mt: '#9aa0a8', cl: '#4a4a52', ac: '#c9a24a', fur: '#6a4a3a', ey: '#7a7a7a', orb: '#8fe0ff', gem: '#c03040' };
const NEU = {
  typ: 'neu',
  vorname: 'Ylva',
  beiname: 'Eisenfaust',
  titel: 'Schmiedin',
  bio: 'Sie schmiedet Klingen, die singen.',
  eig: 'stark <b>und</b> stur',
  volk: 'zw',
  sex: 'w',
  rolle: 'tinker',
  teile: { head: 'headDwarf', body: 'bodyPlate', hair: 'hairBraids', beard: null, hat: null, top: null, gear: 'warhammer', shield: 'shieldRound', back: null, mask: null, spikes: false, shade: false, face: ['eyesKind'], x: ['belt'] },
  farben: FARBEN
};
(async () => {
  /* ohne FEEDBACK_KEY aus der Umgebung: nur BAUKASTEN_KEY gilt */
  const env = { ...process.env, PORT, DATA_DIR: DIR, BAUKASTEN_KEY: KEY };
  delete env.FEEDBACK_KEY;
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env, stdio: 'ignore' });
  try {
    for (let i = 0; i < 40; i++) {
      try {
        if ((await req('GET', '/health')).code === 200) break;
      } catch (e) {
        /* Server startet noch */
      }
      await new Promise(r => setTimeout(r, 100));
    }
    const seite = await req('GET', '/baukasten');
    chk(seite.code === 200 && /60-baukasten|bauStart|Charakter-Baukasten/.test(seite.raw), '/baukasten liefert das Spiel mit dem Baukasten');
    let r = await req('POST', '/api/baukasten', NEU, '2.2.2.1');
    chk(r.code === 200 && r.j && r.j.ok, 'neuer Charakter gespeichert');
    r = await req('POST', '/api/baukasten', NEU, '2.2.2.1');
    chk(r.code === 429, 'zweite Einreichung derselben Adresse sofort: gebremst');
    r = await req('POST', '/api/baukasten', { ...NEU, vorname: '1234' }, '2.2.2.2');
    chk(r.code === 400, 'Name aus Ziffern abgelehnt');
    r = await req('POST', '/api/baukasten', { ...NEU, teile: { ...NEU.teile, gear: 'a b' } }, '2.2.2.3');
    chk(r.code === 400, 'Bauteil mit Leerzeichen abgelehnt');
    r = await req('POST', '/api/baukasten', { ...NEU, farben: { ...FARBEN, sk: 'red' } }, '2.2.2.4');
    chk(r.code === 400, 'Farbe ohne #rrggbb abgelehnt');
    r = await req('POST', '/api/baukasten', { ...NEU, bio: 'kurz' }, '2.2.2.5');
    chk(r.code === 400, 'Bio zu kurz abgelehnt');
    r = await req('POST', '/api/baukasten', { ...NEU, teile: { ...NEU.teile, face: Array(9).fill('eyesKind') } }, '2.2.2.6');
    chk(r.code === 400, 'zu viele Gesichtsteile abgelehnt');
    r = await req('POST', '/api/baukasten', { typ: 'ok', ziel: 'wMT', von: 'Tester' }, '2.2.2.7');
    chk(r.code === 200, 'Approved gespeichert');
    r = await req('POST', '/api/baukasten', { ...NEU, typ: 'aenderung', ziel: '../x' }, '2.2.2.8');
    chk(r.code === 400, 'Änderung an ungültigem Schlüssel abgelehnt');
    r = await req('POST', '/api/baukasten', 'x'.repeat(20000), '2.2.2.9');
    chk(r.code === 413, 'zu große Anfrage abgelehnt');
    /* Lesen nur mit Schlüssel */
    chk((await req('GET', '/api/baukasten')).code === 403, 'ohne Schlüssel kein Lesen');
    chk((await req('GET', '/api/baukasten?key=falsch-12345')).code === 403, 'falscher Schlüssel');
    r = await req('GET', '/api/baukasten', null, null, KEY);
    chk(r.code === 200 && Array.isArray(r.j) && r.j.length === 2, 'mit Schlüssel: zwei Einreichungen');
    const e = r.j.find(x => x.typ === 'neu');
    chk(e && e.vorname === 'Ylva' && e.eig === 'stark bund/b stur' && e.teile.gear === 'warhammer' && e.farben.gem === '#c03040' && !e.s, 'gespeichert wie gesendet, spitze Klammern entfernt, noch offen');
    /* Prüfstand */
    chk((await req('POST', '/api/baukasten/status', { id: e.id, s: 'ja' })).code === 403, 'Annehmen ohne Schlüssel verboten');
    chk((await req('POST', '/api/baukasten/status', { id: e.id, s: 'ja' }, null, KEY)).code === 200, 'Annehmen mit Schlüssel');
    r = await req('GET', '/api/baukasten?nur=ja', null, null, KEY);
    chk(r.j.length === 1 && r.j[0].id === e.id && r.j[0].s === 'ja', 'nur angenommene');
    chk((await req('POST', '/api/baukasten/status', { id: e.id, s: 'vielleicht' }, null, KEY)).code === 400, 'unbekannter Prüfstand abgelehnt');
  } catch (err) {
    chk(false, 'Absturz: ' + err.message);
  } finally {
    srv.kill();
    fs.rmSync(DIR, { recursive: true, force: true });
  }
  console.log(`baukasten.js: ${ok} ok, ${bad} Fehler`);
  process.exit(bad ? 1 : 0);
})();
