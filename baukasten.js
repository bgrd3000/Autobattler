/* Autobattler · Charakter-Baukasten, Server-Teil (Florens, 6.12.2026: „Speichern heißt, ich kriege es und beim nächsten
   Push – nach einer Review von mir – ist es im Spiel“; Multiple-Choice: jeder mit Link darf einreichen).
   - POST /api/baukasten          eine Einreichung speichern (eine Zeile JSON in DATA_DIR/baukasten.jsonl)
   - GET  /api/baukasten?key=…    alle Einreichungen als JSON, mit Prüfstand (nur=ja: nur angenommene; datei=1: zum Speichern)
   - POST /api/baukasten/status   { key, id, s: 'ja' | 'nein' | '' } – Florens nimmt an oder lehnt ab (DATA_DIR/baukasten-status.json)
   Schlüssel: Umgebungsvariable BAUKASTEN_KEY, sonst FEEDBACK_KEY; ohne beide gibt es keinen Lesezugriff über das Netz.
   Die Seite selbst ist das Spiel unter /baukasten (src/kern/ui/60-baukasten.js). Eingebunden von server.js; ohne Abhängigkeiten. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BK = {
  TYPEN: ['neu', 'aenderung', 'ok'],
  ROLLEN: ['warrior', 'guard', 'mage', 'priest', 'banner', 'gunner', 'beast', 'tinker', 'scout'],
  SLOTS: ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'shield', 'back', 'mask'],
  LISTEN: { face: 8, x: 6 } /* höchstens so viele Teile je Liste */,
  FARBEN: ['sk', 'hr', 'mt', 'cl', 'ac', 'fur', 'ey', 'orb', 'gem'],
  LEN: { vorname: 20, beiname: 30, titel: 40, bio: 600, eig: 400, von: 40, notiz: 300 },
  BODY: 12000 /* Obergrenze der Anfrage */,
  FILE: 20e6 /* Datei höchstens ~20 MB, danach werden neue Einreichungen abgelehnt */,
  WAIT: 20000 /* eine Einreichung je Adresse alle 20 s */,
  STUNDE: 30 /* und höchstens 30 je Stunde */,
  file: '',
  stat: '',
  last: new Map(),
  hour: new Map()
};
const clean = (s, n) =>
  String(s == null ? '' : s)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, n);
const TEIL = /^[A-Za-z][A-Za-z0-9]{1,23}$/,
  FARBE = /^#[0-9a-fA-F]{6}$/,
  ZIEL = /^[A-Za-z][A-Za-z0-9]{1,11}$/,
  NAME = /^[\p{L}][\p{L}' .-]{1,19}$/u;
function init(dataDir) {
  BK.dir = dataDir;
  BK.file = path.join(dataDir, 'baukasten.jsonl');
  BK.stat = path.join(dataDir, 'baukasten-status.json');
}
/* Eingabe prüfen und kürzen; null = unbrauchbar */
function entry(b, ip) {
  if (!b || typeof b !== 'object' || !BK.TYPEN.includes(b.typ)) return null;
  const L = BK.LEN,
    e = {
      id: crypto.randomUUID(),
      t: new Date().toISOString(),
      typ: b.typ,
      ziel: b.typ === 'neu' ? '' : String(b.ziel || ''),
      von: clean(b.von, L.von),
      notiz: clean(b.notiz, L.notiz),
      ip: crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 10) /* nur ein Kürzel, um Serien zu erkennen */
    };
  if (b.typ !== 'neu' && !ZIEL.test(e.ziel)) return null;
  if (b.typ === 'ok') return e;
  e.vorname = clean(b.vorname, L.vorname);
  if (!NAME.test(e.vorname)) return null;
  e.beiname = clean(b.beiname, L.beiname);
  e.titel = clean(b.titel, L.titel);
  e.bio = clean(b.bio, L.bio);
  e.eig = clean(b.eig, L.eig);
  if (e.bio.length < 10) return null;
  e.volk = /^(\*|[a-z]{2,4})$/.test(b.volk) ? b.volk : '*';
  e.sex = b.sex === 'w' ? 'w' : 'm';
  e.rolle = BK.ROLLEN.includes(b.rolle) ? b.rolle : 'warrior';
  const T = b.teile && typeof b.teile === 'object' ? b.teile : {},
    teile = {};
  for (const k of BK.SLOTS) {
    const v = T[k];
    if (v === null || v === undefined || v === '') teile[k] = null;
    else if (typeof v === 'string' && TEIL.test(v)) teile[k] = v;
    else return null;
  }
  teile.spikes = !!T.spikes;
  teile.shade = !!T.shade;
  for (const k in BK.LISTEN) {
    const v = Array.isArray(T[k]) ? T[k] : [];
    if (v.length > BK.LISTEN[k] || !v.every(x => typeof x === 'string' && TEIL.test(x))) return null;
    teile[k] = v;
  }
  if (!teile.head || !teile.body) return null;
  e.teile = teile;
  const F = b.farben && typeof b.farben === 'object' ? b.farben : {};
  e.farben = {};
  for (const k of BK.FARBEN) {
    if (!FARBE.test(F[k] || '')) return null;
    e.farben[k] = F[k].toLowerCase();
  }
  return e;
}
const schluessel = req => {
  const want = process.env.BAUKASTEN_KEY || process.env.FEEDBACK_KEY || '',
    key = (req.headers['x-bau-key'] || new URL(req.url, 'http://x').searchParams.get('key') || '').toString();
  return !!want && key.length === want.length && crypto.timingSafeEqual(Buffer.from(key), Buffer.from(want));
};
const status = () => {
  try {
    return JSON.parse(fs.readFileSync(BK.stat, 'utf8'));
  } catch (e) {
    return {};
  }
};
/* alle Einreichungen mit Prüfstand s ('ja', 'nein' oder '') */
function alle() {
  let txt = '';
  try {
    txt = fs.readFileSync(BK.file, 'utf8');
  } catch (e) {
    txt = '';
  }
  const S = status();
  return txt
    .split('\n')
    .filter(Boolean)
    .map(l => {
      try {
        const e = JSON.parse(l);
        e.s = S[e.id] || '';
        return e;
      } catch (err) {
        return null;
      }
    })
    .filter(Boolean);
}
/* Anfrage-Inhalt lesen (höchstens BK.BODY Zeichen) */
function lies(req, res, json, fn) {
  let body = '',
    big = false;
  req.on('data', c => {
    body += c;
    if (body.length > BK.BODY && !big) {
      big = true;
      json(res, 413, { error: 'Zu groß' });
      req.destroy();
    }
  });
  req.on('end', () => {
    if (big) return;
    let b = null;
    try {
      b = JSON.parse(body);
    } catch (e) {
      b = null;
    }
    fn(b);
  });
}
function handle(req, res, json, p) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0]
    .trim();
  if (p === '/api/baukasten/status') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
    if (!schluessel(req)) return json(res, 403, { error: 'Kein Zugriff' });
    return lies(req, res, json, b => {
      if (!b || typeof b.id !== 'string' || !['ja', 'nein', ''].includes(b.s)) return json(res, 400, { error: 'Ungültig' });
      const S = status();
      if (b.s) S[b.id] = b.s;
      else delete S[b.id];
      try {
        fs.mkdirSync(BK.dir, { recursive: true });
        fs.writeFileSync(BK.stat + '.tmp', JSON.stringify(S));
        fs.renameSync(BK.stat + '.tmp', BK.stat);
      } catch (err) {
        return json(res, 500, { error: 'Speichern fehlgeschlagen' });
      }
      json(res, 200, { ok: true });
    });
  }
  if (req.method === 'GET') {
    if (!schluessel(req)) return json(res, 403, { error: 'Kein Zugriff' });
    const q = new URL(req.url, 'http://x').searchParams,
      L = alle().filter(e => q.get('nur') !== 'ja' || e.s === 'ja'),
      head = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
    if (q.get('datei')) head['Content-Disposition'] = 'attachment; filename="baukasten-angenommen.json"';
    res.writeHead(200, head);
    return res.end(JSON.stringify(L, null, q.get('datei') ? 1 : 0));
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
  const now = Date.now(),
    h = (BK.hour.get(ip) || []).filter(t => now - t < 3600e3);
  if (now - (BK.last.get(ip) || 0) < BK.WAIT || h.length >= BK.STUNDE) return json(res, 429, { error: 'Bitte kurz warten' });
  lies(req, res, json, b => {
    const e = entry(b, ip);
    if (!e) return json(res, 400, { error: 'Ungültige Einreichung' });
    try {
      fs.mkdirSync(BK.dir, { recursive: true });
      let size = 0;
      try {
        size = fs.statSync(BK.file).size;
      } catch (err) {
        size = 0;
      }
      if (size > BK.FILE) return json(res, 507, { error: 'Speicher voll' });
      fs.appendFileSync(BK.file, JSON.stringify(e) + '\n');
    } catch (err) {
      console.error('Baukasten speichern fehlgeschlagen:', err.message);
      return json(res, 500, { error: 'Speichern fehlgeschlagen' });
    }
    BK.last.set(ip, now);
    BK.hour.set(ip, [...h, now]);
    console.log(`Baukasten ${e.typ} · ${e.vorname || e.ziel} · ${e.von || 'ohne Namen'}`);
    json(res, 200, { ok: true, id: e.id });
  });
}
module.exports = { init, handle, entry, alle, BK };
