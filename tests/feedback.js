/* Feedback-Server (server.js + feedback.js, /api/feedback): speichern, prüfen, bremsen, Download nur mit Schlüssel */
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http');
let ok = 0,
  bad = 0;
const chk = (c, m) => (c ? ok++ : (bad++, console.log('FAIL', m)));
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'fb-')),
  PORT = 20000 + Math.floor(Math.random() * 2000),
  FILE = path.join(DIR, 'feedback.jsonl');
const req = (method, p, body, ip) =>
  new Promise((res, rej) => {
    /* agent: false – jede Anfrage auf einer eigenen Verbindung; sonst trifft die Anfrage nach der abgelehnten zu großen
       (der Server kappt dort die Verbindung) gelegentlich die tote Leitung und der Test schlägt zufällig fehl */
    const r = http.request({ agent: false, host: '127.0.0.1', port: PORT, path: p, method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip || '1.1.1.1' } }, s => {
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
const wait = ms => new Promise(r => setTimeout(r, ms));
const lines = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : []);
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT, DATA_DIR: DIR, FEEDBACK_KEY: 'geheim-123' }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 40; i++) {
      try {
        await req('GET', '/health');
        break;
      } catch (e) {
        await wait(100);
      }
    }
    const save = JSON.stringify({ v: '0.19.1', S: { fac: 'zw', round: 3, units: [{ t: 'zHA', s: 2 }] } });
    let r = await req('POST', '/api/feedback', { kind: 'bug', text: 'Der Knopf <b>hängt</b>\nnach der Schlacht.', name: 'Flo<x>', meta: { v: '0.19.1', fac: 'zw', round: 3 }, save }, '1.1.1.1');
    chk(r.code === 200 && r.j.ok && r.j.id, 'Nachricht wird angenommen');
    let L = lines();
    chk(L.length === 1 && L[0].kind === 'bug' && L[0].text.includes('hängt') && L[0].text.includes('\n'), 'steht in der Datei, Zeilenumbruch bleibt');
    chk(L[0].name === 'Flox' && L[0].meta.round === 3 && JSON.parse(L[0].save).S.fac === 'zw' && /^\d{4}-/.test(L[0].t), 'Name bereinigt, Zusammenfassung und Spielstand dabei');
    chk(L[0].ip && L[0].ip !== '1.1.1.1' && L[0].ip.length === 10, 'Adresse nur als Kürzel');
    r = await req('POST', '/api/feedback', { kind: 'idee', text: 'Noch eine' }, '1.1.1.1');
    chk(r.code === 429 && lines().length === 1, 'gleiche Adresse wird gebremst');
    r = await req('POST', '/api/feedback', { kind: 'quatsch', text: 'Idee: mehr Drachen', save: 'kein json' }, '2.2.2.2');
    L = lines();
    chk(r.code === 200 && L.length === 2 && L[1].kind === 'sonst' && L[1].save === null && L[1].name === '', 'unbekannte Art → sonst; kaputter Spielstand wird weggelassen');
    r = await req('POST', '/api/feedback', { kind: 'bug', text: '  a ' }, '3.3.3.3');
    chk(r.code === 400, 'zu kurze Nachricht abgelehnt');
    r = await req('POST', '/api/feedback', '{kaputt', '3.3.3.4');
    chk(r.code === 400, 'kein JSON abgelehnt');
    r = await req('POST', '/api/feedback', { kind: 'bug', text: 'x'.repeat(5000), meta: { big: 'y'.repeat(9000) } }, '4.4.4.4');
    L = lines();
    chk(r.code === 200 && L[2].text.length === 2000 && L[2].meta === null, 'Text gekürzt, zu große Zusammenfassung weggelassen');
    r = await req('POST', '/api/feedback', { kind: 'bug', text: 'groß', save: JSON.stringify({ a: 'z'.repeat(500000) }) }, '5.5.5.5');
    chk(r.code === 413 && lines().length === 3, 'zu große Anfrage abgelehnt');
    r = await req('GET', '/api/feedback');
    chk(r.code === 403, 'Lesen ohne Schlüssel verboten');
    r = await req('GET', '/api/feedback?key=falsch-123');
    chk(r.code === 403, 'falscher Schlüssel verboten');
    r = await req('GET', '/api/feedback?key=geheim-123');
    chk(r.code === 200 && r.raw.trim().split('\n').length === 3, 'mit Schlüssel: Datei mit allen Zeilen');
    r = await req('PUT', '/api/feedback', { text: 'nein' }, '6.6.6.6');
    chk(r.code === 405, 'andere Methoden abgelehnt');
    r = await req('GET', '/api/scores');
    chk(r.code === 200 && Array.isArray(r.j), 'Bestenliste läuft daneben weiter');
  } finally {
    srv.kill();
  }
  /* ohne FEEDBACK_KEY gibt es keinen Lesezugriff */
  const P2 = PORT + 1,
    srv2 = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: P2, DATA_DIR: DIR, FEEDBACK_KEY: '' }, stdio: 'ignore' });
  try {
    let r = null;
    for (let i = 0; i < 40 && !r; i++) {
      r = await new Promise(res => http.get({ host: '127.0.0.1', port: P2, path: '/api/feedback?key=' }, s => (s.resume(), res(s.statusCode))).on('error', () => res(null)));
      if (!r) await wait(100);
    }
    chk(r === 403, 'ohne gesetzten Schlüssel ist das Lesen ganz aus');
  } finally {
    srv2.kill();
  }
  console.log(`\n${ok} ok, ${bad} fehlgeschlagen`);
  process.exit(bad ? 1 : 0);
})();
