/* Autobattler · Feedback-Knopf (Florens, 3.12.2026): Spieler schreiben jederzeit eine Nachricht – Fehler, Idee,
   Sonstiges –, die mit den Daten des laufenden Feldzugs auf dem Server gespeichert wird (feedback.js, /api/feedback).
   - kleine Marke am rechten Rand, immer da (Startbild, Rüsten, Schlacht); öffnet ein Fenster mit Art, Text, Name
   - mitgeschickt: Zusammenfassung (fbMeta) und der ganze Spielstand (fbSave, wie 36-save.js ihn schreibt)
   - ohne Verbindung bleibt die Nachricht im Browser liegen (FB_K) und geht beim nächsten Start oder Öffnen mit
   Eigene Elemente und Ereignisse – das Fenster hängt nicht am Bildaufbau des Spiels, damit beim Tippen nichts
   verloren geht. Ohne DOM (Tests, Server) bleibt nur die Datenseite (fbMeta, fbSave, fbPack). */
const FB_K = 'kampagne.feedback',
  FB_MAX = { text: 2000, save: 400000, queue: 5 },
  FB_KINDS = [
    ['bug', '🐞 Fehler'],
    ['idee', '💡 Idee'],
    ['sonst', '💬 Sonstiges']
  ],
  FBK = { open: false, kind: 'bug', busy: false, note: '', errs: [] };

/* die letzten Skriptfehler mitschreiben – bei einem Fehlerbericht oft die halbe Antwort */
if (typeof window !== 'undefined' && window.addEventListener) {
  const keep = m => {
    FBK.errs.push(String(m).slice(0, 300));
    if (FBK.errs.length > 5) FBK.errs.shift();
  };
  window.addEventListener('error', e => keep(`${e.message || 'Fehler'} @ ${String(e.filename || '').split('/').pop()}:${e.lineno || 0}`));
  window.addEventListener('unhandledrejection', e => keep('Promise: ' + ((e.reason && e.reason.message) || e.reason)));
}

/* Zusammenfassung des Augenblicks: klein, auf einen Blick lesbar */
function fbMeta() {
  const has = typeof S !== 'undefined' && S,
    us = has && S.units ? S.units.filter(u => typeof isK !== 'function' || !isK(u)) : [],
    w = typeof window !== 'undefined' ? window : null,
    nav = typeof navigator !== 'undefined' ? navigator : null;
  return {
    v: typeof VERSION !== 'undefined' ? VERSION : '?',
    fac: has ? S.fac || '' : '',
    round: has ? S.round || 0 : 0,
    phase: has ? S.phase || '' : '',
    step: has ? S.step || '' : '',
    tab: has ? S.btab || '' : '',
    wld: has ? [S.wins || 0, S.draws || 0, S.losses || 0] : [],
    mp: !!(has && S.mp),
    units: us.map(u => `${u.t}${u.s > 1 ? '*' + u.s : ''}${u.pos ? '' : '(R)'}`).slice(0, 40),
    stash: has && S.stash ? S.stash.length : 0,
    map: has && S.map ? S.map.n || S.map.id || '' : '',
    msg: has && S.msg ? String(S.msg).replace(/<[^>]+>/g, '').slice(0, 200) : '',
    errs: FBK.errs.slice(),
    ua: nav ? String(nav.userAgent || '').slice(0, 160) : '',
    scr: w ? `${w.innerWidth}x${w.innerHeight}@${w.devicePixelRatio || 1}` : '',
    at: Date.now()
  };
}
/* der ganze Spielstand als Text – dieselben Felder wie beim Speichern (ohne Kampfbilder); '' wenn keiner läuft
   oder er zu groß wäre */
function fbSave() {
  if (typeof S === 'undefined' || !S || !S.fac) return '';
  const skip = typeof SAVE_SKIP !== 'undefined' ? SAVE_SKIP : ['frames', 'res', 'bmods', 'bmap'],
    o = {};
  for (const k in S) if (!skip.includes(k)) o[k] = S[k];
  /* gemeinsame Verweise wie in saveRun: Gegner als Nummer */
  if (S.ai) o.opp = S.ai.indexOf(S.opp);
  o.enemy = !!S.enemy;
  if (S.mp) o.mp = { id: S.mp.id, seat: S.mp.seat };
  try {
    const s = JSON.stringify({ v: typeof VERSION !== 'undefined' ? VERSION : '?', at: Date.now(), S: o });
    return s.length <= FB_MAX.save ? s : '';
  } catch (e) {
    return '';
  }
}
const fbPack = (kind, text, name) => ({
  kind: FB_KINDS.some(k => k[0] === kind) ? kind : 'sonst',
  text: String(text || '').trim().slice(0, FB_MAX.text),
  name: String(name || '').trim().slice(0, 20),
  meta: fbMeta(),
  save: fbSave()
});

/* ---------- Warteschlange im Browser (ohne Verbindung) ---------- */
function fbQueue() {
  try {
    const q = JSON.parse(localStorage.getItem(FB_K));
    return Array.isArray(q) ? q : [];
  } catch (e) {
    return [];
  }
}
function fbQueueSet(q) {
  try {
    if (q.length) localStorage.setItem(FB_K, JSON.stringify(q.slice(-FB_MAX.queue)));
    else localStorage.removeItem(FB_K);
    return true;
  } catch (e) {
    /* Speicher voll: ohne Spielstände noch einmal versuchen */
    try {
      localStorage.setItem(FB_K, JSON.stringify(q.slice(-FB_MAX.queue).map(x => ({ ...x, save: '' }))));
      return true;
    } catch (e2) {
      return false;
    }
  }
}
/* eine Nachricht schicken: 'ok', 'wait' (Server bremst), 'bad' (abgelehnt) oder 'off' (keine Verbindung/kein Server) */
async function fbPost(p) {
  try {
    const r = await fetch('api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
    if (r.ok) return 'ok';
    if (r.status === 429) return 'wait';
    return r.status === 400 || r.status === 413 ? 'bad' : 'off';
  } catch (e) {
    return 'off';
  }
}
/* Liegengebliebenes nachsenden (eine nach der anderen; der Server lässt nur alle 15 s eine zu) */
async function fbFlush() {
  const q = fbQueue();
  if (!q.length || FBK.busy) return;
  const r = await fbPost(q[0]);
  if (r === 'ok' || r === 'bad') {
    fbQueueSet(q.slice(1));
    if (q.length > 1) setTimeout(fbFlush, 16000);
  }
}

/* ---------- Fenster ---------- */
const fbEl = id => document.getElementById(id);
function fbHTML() {
  const name = typeof lbName === 'function' ? lbName() : '';
  return `<div class="fbbox" role="dialog" aria-modal="true" aria-labelledby="fbT">
    <h3 id="fbT">Feedback</h3>
    <p class="fbhint">Fehler gefunden, eine Idee, etwas unklar? Schreib es kurz auf. Dein Spielstand wird mitgeschickt, damit sich nachvollziehen lässt, was du gesehen hast.</p>
    <div class="fbkinds">${FB_KINDS.map(([k, n]) => `<button type="button" class="fbk${FBK.kind === k ? ' on' : ''}" data-fbk="${k}">${n}</button>`).join('')}</div>
    <textarea id="fbText" maxlength="${FB_MAX.text}" rows="5" placeholder="Was ist passiert – oder was wünschst du dir?"></textarea>
    <input id="fbName" type="text" maxlength="20" placeholder="Name (freiwillig)" value="${typeof esc === 'function' ? esc(name) : ''}" />
    <p class="fbnote" id="fbNote" aria-live="polite"></p>
    <div class="fbacts"><button type="button" class="btn" id="fbNo">Schließen</button><button type="button" class="btn main" id="fbGo">Senden</button></div>
  </div>`;
}
function fbOpen() {
  const ov = fbEl('fbOv');
  if (!ov || FBK.open) return;
  FBK.open = true;
  ov.innerHTML = fbHTML();
  ov.hidden = false;
  document.body.classList.add('fbopen');
  const t = fbEl('fbText');
  if (t) t.focus();
  fbFlush();
}
function fbClose() {
  const ov = fbEl('fbOv');
  if (!ov) return;
  FBK.open = false;
  ov.hidden = true;
  ov.innerHTML = '';
  document.body.classList.remove('fbopen');
}
const fbNote = (t, cls) => {
  const n = fbEl('fbNote');
  if (!n) return;
  n.textContent = t;
  n.className = 'fbnote' + (cls ? ' ' + cls : '');
};
async function fbSend() {
  if (FBK.busy) return;
  const t = fbEl('fbText'),
    text = t ? t.value.trim() : '';
  if (text.length < 3) return fbNote('Schreib bitte kurz, worum es geht.', 'err');
  const p = fbPack(FBK.kind, text, fbEl('fbName') ? fbEl('fbName').value : '');
  FBK.busy = true;
  fbEl('fbGo').disabled = true;
  fbNote('Wird gesendet …');
  let r = await fbPost(p);
  /* abgelehnt (meist zu groß): noch einmal ohne Spielstand */
  if (r === 'bad' && p.save) r = await fbPost({ ...p, save: '' });
  FBK.busy = false;
  if (!FBK.open) return;
  if (r === 'ok') {
    t.value = '';
    fbNote('Danke! Deine Nachricht ist gespeichert.', 'ok');
    setTimeout(() => FBK.open && fbEl('fbNote') && fbEl('fbNote').classList.contains('ok') && fbClose(), 1800);
  } else if (r === 'bad') {
    fbNote('Die Nachricht wurde nicht angenommen.', 'err');
  } else {
    /* keine Verbindung, kein Server oder gebremst: im Browser aufheben und später schicken */
    const kept = fbQueueSet([...fbQueue(), p]);
    if (kept) {
      t.value = '';
      fbNote(r === 'wait' ? 'Gemerkt – wird gleich nachgeschickt.' : 'Keine Verbindung: Die Nachricht ist hier gespeichert und wird beim nächsten Start gesendet.', 'ok');
      if (r === 'wait') setTimeout(fbFlush, 16000);
    } else fbNote('Senden fehlgeschlagen – bitte später noch einmal versuchen.', 'err');
  }
  if (fbEl('fbGo')) fbEl('fbGo').disabled = false;
}
/* Marke und Fenster einmal anlegen */
function fbInit() {
  if (typeof document === 'undefined' || !document.body || !document.createElement || fbEl('fbBtn')) return;
  const b = document.createElement('button');
  b.id = 'fbBtn';
  b.type = 'button';
  b.title = 'Feedback geben';
  b.setAttribute('aria-label', 'Feedback geben');
  b.innerHTML = '<span>✎</span>';
  const ov = document.createElement('div');
  ov.id = 'fbOv';
  ov.hidden = true;
  if (!b.addEventListener || !document.body.appendChild) return;
  document.body.appendChild(b);
  document.body.appendChild(ov);
  b.addEventListener('click', fbOpen);
  ov.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('[data-fbk]');
    if (k) {
      FBK.kind = k.dataset.fbk;
      ov.querySelectorAll('.fbk').forEach(x => x.classList.toggle('on', x === k));
    } else if (e.target.id === 'fbGo') fbSend();
    else if (e.target.id === 'fbNo' || e.target === ov) fbClose();
  });
  /* Tasten im Fenster gehören dem Fenster (keine Spiel-Kürzel); Esc schließt */
  ov.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') fbClose();
  });
  setTimeout(fbFlush, 4000);
}
fbInit();
