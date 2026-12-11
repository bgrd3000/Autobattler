/* Autobattler · Webserver für Railway, ohne Abhängigkeiten
   - liefert das Spiel aus (Ordner public/ oder, im Ein-Datei-Paket, index.html und die Bilder aus src/css/)
   - /health für Railways Startprüfung
   - /api/mp/…: Mehrspieler (mp.js)
   - /api/scores: Bestenliste (GET lesen, POST eintragen), gespeichert als JSON-Datei in DATA_DIR
   - /api/feedback: Nachrichten der Spieler mit Spielstand (feedback.js), gespeichert als DATA_DIR/feedback.jsonl
   - /baukasten: Charakter-Baukasten (das Spiel in eigener Ansicht), /api/baukasten…: Einreichungen (baukasten.js) */
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const FLAT = !fs.existsSync(PUB); /* Ein-Datei-Paket: index.html liegt neben server.js */
const ROOT = FLAT ? __dirname : PUB;
const ASSET = /^\/css\/ui(-[a-z]+)?\/[a-z0-9-]+\.png$/; /* z. B. /css/ui/items.png (Gegenstands-Bilder) */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

/* ---------- Bestenliste ---------- */
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'scores.json');
const TIMAX = 60; /* Länge des Chronik-Titels */
/* Trophäen (js/33-trophaeen.js): "serie3,erz1" – Kürzel + Stufe 1–3, höchstens 80, jedes Kürzel einmal */
const TRRE = /^[a-z]{2,10}[1-3](,[a-z]{2,10}[1-3]){0,79}$/;
const trOk = c => typeof c === 'string' && TRRE.test(c) && new Set(c.split(',').map(x => x.slice(0, -1))).size === c.split(',').length;
const SCORE = { win: 3, draw: 1, loss: 0, camp: 10 }; /* gleich wie im Spiel (js/44-scores.js) */
const FACS = ['ba', 'de', 'zw', 'or', 'he'];
const KEEP = 200,
  SHOW = 20,
  NBS = [4, 6, 8, 10, 12, 0] /* Feldzuglängen: seit 0.20 nur noch 0 = Endlos; 4–12 sind alte Listen (werden nicht mehr gezeigt) */,
  LIVESOPT = [1, 3, 5] /* Endlos: Leben = Niederlagen bis zum Ende (js/30-state.js) */,
  lvOf = e => (LIVESOPT.includes(e.lv) ? e.lv : 3) /* Einträge aus 0.19 ohne lv: 3 Leben */,
  ENDMAX = 500 /* Endlosmodus: Obergrenze der Schlachten zur Plausibilität */,
  nbOf = e => (Number.isInteger(e.nb) ? e.nb : 8) /* alte Einträge ohne nb stammen aus Feldzügen mit 8 Schlachten */,
  /* Score: rechnet das Spiel je Schlacht (js/44-scores.js); alte Einträge ohne Score bekommen eine Schätzung aus Siegen */
  scOf = e =>
    !Number.isInteger(e.sc)
      ? Math.round((e.w * 150 + e.l * 12) * (e.won ? 1.15 : 1))
      : e.nb === 0 && !e.lv
        ? Math.round(e.sc / 3) /* Endlos aus 0.19: Gesamt-Score, seit 0.20 zählt der Score je Leben */
        : e.sc,
  SCMAX = 460; /* höchster denkbarer Score je Schlacht samt Feldzugbonus */
let scores = [];
try {
  scores = JSON.parse(fs.readFileSync(FILE, 'utf8'));
} catch (e) {
  scores = [];
}
const save = () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(scores));
  fs.renameSync(FILE + '.tmp', FILE);
};
const ranked = nb =>
  scores
    .filter(x => nbOf(x) === nb)
    .sort((a, b) => scOf(b) - scOf(a) || b.w - a.w || a.t - b.t)
    .slice(0, SHOW)
    .map(({ ip, ...x }) => ({ ...x, sc: scOf(x) }));
/* Statistik einer Feldzuglänge aus allen gespeicherten Einträgen (nicht nur den gezeigten): gesamt und je Volk */
function stats(nb) {
  const L = scores.filter(x => nbOf(x) === nb),
    avg = a => (a.length ? Math.round(a.reduce((s, x) => s + scOf(x), 0) / a.length) : 0),
    sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
    best = a => a.reduce((m, x) => Math.max(m, scOf(x)), 0),
    bs = a => a.reduce((m, x) => Math.max(m, Number.isInteger(x.bs) ? x.bs : 0), 0);
  return {
    n: L.length,
    avg: avg(L),
    best: best(L),
    bs: bs(L),
    won: L.filter(x => x.won).length,
    w: sum(L, x => x.w || 0),
    l: sum(L, x => x.l || 0),
    fac: Object.fromEntries(
      FACS.map(f => {
        const F = L.filter(x => x.fac === f);
        return [f, { n: F.length, avg: avg(F), best: best(F), won: F.filter(x => x.won).length }];
      })
    )
  };
}
/* Eingaben prüfen, Punkte selbst berechnen */
function entry(b) {
  const nb = NBS.includes(b.nb) ? b.nb : 8,
    int = v => Number.isInteger(v) && v >= 0 && v <= (nb || ENDMAX);
  const name = String(b.name || '')
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .trim()
    .slice(0, 20);
  if (!name || !FACS.includes(b.fac) || ![b.w, b.d, b.l].every(int)) return null;
  const played = b.w + b.d + b.l;
  const lv = LIVESOPT.includes(b.lv) ? b.lv : 3;
  if (nb ? played > nb : played > ENDMAX || b.l > lv) return null;
  if (!Number.isInteger(b.sc) || b.sc < 0 || b.sc > SCMAX * (nb || Math.max(1, played))) return null;
  const won =
    nb !== 0 && b.won === true && b.w >= 2; /* Plausibilität: Platz 1 ganz ohne Siege ist praktisch ausgeschlossen */
  return {
    id: crypto.randomUUID(),
    name,
    fac: b.fac,
    nb,
    lv: nb === 0 ? lv : undefined /* Leben (Endlos); sc ist dann der Score je Leben */,
    n: Number.isInteger(b.n) && b.n >= 2 && b.n <= 8 ? b.n : 5 /* Heere im Feldzug (Spieloptionen: 2–8) */,
    bs: Number.isInteger(b.bs) && b.bs >= 0 && b.bs <= SCMAX ? b.bs : undefined /* beste Schlacht */,
    ti:
      typeof b.ti === 'string' && b.ti.trim()
        ? b.ti.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, TIMAX) || undefined
        : undefined /* Titel aus der Chronik (js/33-chronik.js) */,
    tr: trOk(b.tr) ? b.tr : undefined /* Trophäen, sonst verworfen */,
    ko: Number.isInteger(b.ko) && b.ko >= 1 && b.ko <= 99 ? b.ko : undefined /* Stufe der Kompanie (33-kompanie.js) */,
    sc: b.sc,
    w: b.w,
    d: b.d,
    l: b.l,
    won,
    pts: b.w * SCORE.win + b.d * SCORE.draw + b.l * SCORE.loss + (won ? SCORE.camp : 0),
    t: Date.now()
  };
}
/* ---------- Mehrspieler ---------- */
let MP = null;
try {
  MP = require('./mp');
  console.log(`Mehrspieler bereit · ${MP.init(__dirname, DATA_DIR)} Spiele geladen`);
} catch (e) {
  MP = null;
  console.error('Mehrspieler nicht verfügbar:', e.message);
}

/* ---------- Charakter-Baukasten ---------- */
let BAU = null;
try {
  BAU = require('./baukasten');
  BAU.init(DATA_DIR);
} catch (e) {
  BAU = null;
  console.error('Baukasten nicht verfügbar:', e.message);
}

/* ---------- Feedback ---------- */
let FEED = null;
try {
  FEED = require('./feedback');
  FEED.init(DATA_DIR);
} catch (e) {
  FEED = null;
  console.error('Feedback nicht verfügbar:', e.message);
}

const last =
  new Map(); /* einfache Bremse: ein Eintrag pro Adresse alle 5 s (Schulklassen teilen oft eine Adresse) */

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
function api(req, res) {
  const sp = new URL(req.url, 'http://x').searchParams,
    q = sp.has('nb') ? +sp.get('nb') : 0,
    nb = NBS.includes(q) ? q : 0;
  /* ?stats=1: Liste und Statistik; ohne: nur die Liste (wie bisher) */
  if (req.method === 'GET') return json(res, 200, sp.get('stats') ? { list: ranked(nb), stats: stats(nb) } : ranked(nb));
  if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0]
    .trim();
  if (Date.now() - (last.get(ip) || 0) < 5000) return json(res, 429, { error: 'Bitte kurz warten' });
  let body = '';
  req.on('data', c => {
    body += c;
    if (body.length > 2000) req.destroy();
  });
  req.on('end', () => {
    let e = null;
    try {
      e = entry(JSON.parse(body));
    } catch (err) {
      e = null;
    }
    if (!e) return json(res, 400, { error: 'Ungültiger Eintrag' });
    last.set(ip, Date.now());
    scores.push(e);
    /* je Feldzuglänge höchstens KEEP Einträge behalten */
    const mine = scores.filter(x => nbOf(x) === e.nb).sort((a, b) => scOf(b) - scOf(a) || a.t - b.t);
    scores = [...scores.filter(x => nbOf(x) !== e.nb), ...mine.slice(0, KEEP)];
    try {
      save();
    } catch (err) {
      console.error('Speichern fehlgeschlagen:', err.message);
    }
    json(res, 200, { id: e.id, nb: e.nb, list: ranked(e.nb), stats: stats(e.nb) });
  });
}

/* ---------- Dateien ---------- */
function file(req, res, p) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end();
  }
  if (p.endsWith('/')) p += 'index.html';
  /* Ein-Datei-Paket: außer index.html gibt es nur die Bilder, die Module zur Laufzeit laden (ASSET) – aus src/css/ */
  const asset = FLAT && ASSET.exec(p);
  if (FLAT && p !== '/index.html' && !asset) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Nicht gefunden');
  }
  const base = asset ? path.join(__dirname, 'src') : ROOT;
  const f = path.normalize(path.join(base, p));
  if (!f.startsWith(base + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(f, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Nicht gefunden');
    }
    const type = TYPES[path.extname(f)] || 'application/octet-stream';
    const head = {
      'Content-Type': type,
      'Cache-Control': type.startsWith('text/html') ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    };
    if (/\bgzip\b/.test(req.headers['accept-encoding'] || '') && /text|json|svg/.test(type)) {
      head['Content-Encoding'] = 'gzip';
      head.Vary = 'Accept-Encoding';
      buf = zlib.gzipSync(buf);
    }
    res.writeHead(200, head);
    res.end(req.method === 'HEAD' ? undefined : buf);
  });
}

const server = http.createServer((req, res) => {
  let p;
  try {
    p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch (e) {
    res.writeHead(400);
    return res.end();
  }
  if (p === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  if (p === '/api/scores') return api(req, res);
  if (p === '/api/baukasten' || p === '/api/baukasten/status') return BAU ? BAU.handle(req, res, json, p) : json(res, 503, { error: 'Baukasten nicht verfügbar' });
  /* der Baukasten ist das Spiel in eigener Ansicht (60-baukasten.js erkennt den Pfad) */
  if (p === '/baukasten' || p === '/baukasten/') p = '/index.html';
  if (p === '/api/feedback') return FEED ? FEED.handle(req, res, json) : json(res, 503, { error: 'Feedback nicht verfügbar' });
  if (p.startsWith('/api/mp/')) {
    if (!MP) return json(res, 503, { error: 'Mehrspieler nicht verfügbar' });
    return MP.handle(req, res, new URL(req.url, 'http://x'));
  }
  file(req, res, p);
});
server.listen(PORT, () =>
  console.log(`Autobattler läuft auf Port ${PORT} · Bestenliste: ${FILE} (${scores.length} Einträge)`)
);
process.on('SIGTERM', () => server.close(() => process.exit(0)));
