/* Autobattler · Feedback der Spieler (Florens, 3.12.2026): Nachricht + Daten des laufenden Feldzugs.
   - POST /api/feedback: eine Nachricht speichern (eine Zeile JSON in DATA_DIR/feedback.jsonl)
   - GET  /api/feedback?key=…: die Datei herunterladen – nur, wenn die Umgebungsvariable FEEDBACK_KEY gesetzt ist
     und der Schlüssel stimmt; ohne die Variable gibt es keinen Lesezugriff über das Netz.
   Eingebunden von server.js; ohne Abhängigkeiten. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FB = {
  KINDS: ['bug', 'idee', 'sonst'],
  TEXT: 2000 /* Zeichen der Nachricht */,
  NAME: 20,
  META: 4000 /* Zeichen der Zusammenfassung (JSON) */,
  SAVE: 400000 /* Zeichen des Spielstands (JSON) */,
  BODY: 420000 /* Obergrenze der ganzen Anfrage */,
  FILE: 60e6 /* Datei höchstens ~60 MB, danach werden neue Nachrichten abgelehnt */,
  WAIT: 15000 /* eine Nachricht je Adresse alle 15 s */,
  file: '',
  last: new Map()
};
const clean = (s, n) =>
  String(s == null ? '' : s)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, n);
function init(dataDir) {
  FB.dir = dataDir;
  FB.file = path.join(dataDir, 'feedback.jsonl');
}
/* Eingabe prüfen und kürzen; null = unbrauchbar */
function entry(b, ip) {
  if (!b || typeof b !== 'object') return null;
  const text = clean(b.text, FB.TEXT);
  if (text.length < 3) return null;
  let meta = null,
    save = null;
  try {
    const m = JSON.stringify(b.meta || {});
    if (m.length <= FB.META) meta = JSON.parse(m);
  } catch (e) {
    meta = null;
  }
  /* Spielstand: als Text, wie ihn das Spiel speichert; zu groß oder kein JSON → weglassen, Nachricht bleibt */
  if (typeof b.save === 'string' && b.save.length <= FB.SAVE) {
    try {
      JSON.parse(b.save);
      save = b.save;
    } catch (e) {
      save = null;
    }
  }
  return {
    id: crypto.randomUUID(),
    t: new Date().toISOString(),
    kind: FB.KINDS.includes(b.kind) ? b.kind : 'sonst',
    name: clean(b.name, FB.NAME).replace(/[<>]/g, ''),
    text,
    meta,
    save,
    ip: crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 10) /* nur ein Kürzel, um Serien zu erkennen */
  };
}
function handle(req, res, json) {
  if (req.method === 'GET') {
    const key = new URL(req.url, 'http://x').searchParams.get('key') || '',
      want = process.env.FEEDBACK_KEY || '';
    if (!want || key.length !== want.length || !crypto.timingSafeEqual(Buffer.from(key), Buffer.from(want)))
      return json(res, 403, { error: 'Kein Zugriff' });
    return fs.readFile(FB.file, (err, buf) => {
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': 'attachment; filename="feedback.jsonl"' });
      res.end(err ? '' : buf);
    });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0]
    .trim();
  if (Date.now() - (FB.last.get(ip) || 0) < FB.WAIT) return json(res, 429, { error: 'Bitte kurz warten' });
  let body = '',
    big = false;
  req.on('data', c => {
    body += c;
    if (body.length > FB.BODY && !big) {
      big = true;
      json(res, 413, { error: 'Zu groß' });
      req.destroy();
    }
  });
  req.on('end', () => {
    if (big) return;
    let e = null;
    try {
      e = entry(JSON.parse(body), ip);
    } catch (err) {
      e = null;
    }
    if (!e) return json(res, 400, { error: 'Ungültige Nachricht' });
    try {
      fs.mkdirSync(FB.dir, { recursive: true });
      let size = 0;
      try {
        size = fs.statSync(FB.file).size;
      } catch (err) {
        size = 0;
      }
      if (size > FB.FILE) return json(res, 507, { error: 'Speicher voll' });
      fs.appendFileSync(FB.file, JSON.stringify(e) + '\n');
    } catch (err) {
      console.error('Feedback speichern fehlgeschlagen:', err.message);
      return json(res, 500, { error: 'Speichern fehlgeschlagen' });
    }
    FB.last.set(ip, Date.now());
    console.log(`Feedback ${e.kind} · ${e.name || 'ohne Namen'} · ${e.text.length} Zeichen${e.save ? ' · mit Spielstand' : ''}`);
    json(res, 200, { ok: true, id: e.id });
  });
}
module.exports = { init, handle, entry, FB };
