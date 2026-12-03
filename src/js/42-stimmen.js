/* Autobattler · Stimmen im Lager (Florens, 3.12., 21:56: „Kommentare der Truppen oder ihrer Anführer beim Aufstellen und
   beim Ausrüsten von Gegenständen oder wenn Charaktere zugewiesen werden.“)
   Eine kleine Sprechblase (#barkQ) über der Schritt-Leiste, nach ~3 s weg:
     · Aufstellen: ein Regiment, das neu aufs Feld kommt, sagt etwas nach seiner Rolle (manchmal den Ruf seines Volkes).
     · Ausrüsten: wer einen Gegenstand bekommt, sagt etwas zum Platz (Waffe, Rüstung, Banner, Talisman …) und zur Güte.
     · Charakter zuweisen: der Anführer spricht (General, Held, Magier, Offizier), das Regiment antwortet.
   Hüllen um dpPut (42-deploy.js), equipSlot und attach (31-actions.js) – sie ändern nichts am Ablauf.
   Höchstens eine Blase je BARKQ.gap ms; beim Aufstellen nur mit BARKQ.place Wahrscheinlichkeit. Nicht im Tutorial-Test.
   Neue Sätze: BARK.role[Rolle], BARK.volk[Volk], BARK.slot[Platz], BARK.lead[Art]. */
const BARKQ = { ms: 3200, gap: 900, place: 0.7, volk: 0.3 };
const BARK = {
  role: {
    linie: ['Wir halten hier.', 'Reihen schließen!', 'Hier kommt keiner durch.', 'Schulter an Schulter.'],
    schwer: ['Endlich ganz vorn.', 'Zeigt uns den Feind.', 'Lasst uns zuerst ran.'],
    speere: ['Speere nach vorn!', 'Lasst die Reiter nur kommen.', 'Spitzen gesenkt.'],
    karree: ['Karree bilden!', 'Wir stehen wie eine Mauer.'],
    schuetzen: ['Gute Sicht von hier.', 'Pfeile bereit.', 'Von hier treffen wir alles.', 'Wind von links – höher halten.'],
    plaenkler: ['Wir schwärmen aus.', 'Schnell rein, schnell raus.', 'Die sehen uns erst, wenn es zu spät ist.'],
    leicht: ['Wir reiten um sie herum.', 'Die Flanke gehört uns.', 'Pferde sind frisch.'],
    reiter: ['Lanzen bereit!', 'Gebt uns Anlauf!', 'Die Pferde scharren schon.'],
    flieger: ['Wir sehen sie von oben.', 'Bereit zum Sturzflug.'],
    artillerie: ['Rohr ausrichten!', 'Gebt uns Zeit zum Laden.', 'Pulver trocken halten!'],
    monster: ['*schnaubt*', '*ein tiefes Grollen*', '*scharrt mit den Klauen*'],
    horde: ['Wir sind viele!', 'Mehr von uns als von denen!'],
    magier: ['Die Winde der Magie wehen stark heute.', 'Ich spüre den Sturm kommen.'],
    _: ['Bereit.', 'Wir stehen.', 'Auf Befehl.']
  },
  volk: {
    ba: ['Für die Ahnen!', 'Heute fließt Blut!', 'Wer zuletzt steht, trinkt zuerst!'],
    de: ['Schweigend, wie Schatten.', 'Sie werden uns nicht kommen hören.'],
    zw: ['Bart und Amboss!', 'Ein Zwerg weicht nicht.', 'Das kommt ins Buch – so oder so.'],
    or: ['WAAAGH!', 'Endlich hauen!', 'Wer zuerst kommt, haut zuerst!'],
    he: ['In vollkommener Ordnung.', 'Für Ehre und Licht.'],
    gr: ['*Holz knarrt*', 'Wurzeln fassen.', 'Der Hain ist hier.'],
    mb: ['Ja, ja, hier, hier!', 'Viele sind wir, viele!', 'Fressen später, ja?']
  },
  slot: {
    w: ['Eine gute Klinge!', 'Damit schlagen wir doppelt so hart.', 'Endlich anständige Waffen.'],
    r: ['Endlich Schutz!', 'Das hält was aus.', 'Jetzt soll mal einer durchkommen.'],
    b: ['Unter diesem Banner weichen wir nicht!', 'Hoch die Fahne!', 'Seht, wie es weht!'],
    t: ['Ich spüre seine Kraft.', 'Ein guter Glücksbringer.'],
    a: ['Davon werden Lieder singen.', 'Ich spüre, wie es zu mir spricht.'],
    c: ['Hoffentlich schmeckt es nicht so, wie es riecht.', 'Für den Notfall.']
  },
  q: { lo: ['Na ja. Besser als nichts.', 'Etwas rostig, aber gut.'], hi: ['Das ist … meisterhaft.', 'So etwas habe ich noch nie gehalten.'] },
  lead: {
    gen: ['Folgt mir! Ich führe euch selbst.', 'Mit mir an der Spitze weicht keiner.', 'Heute schreiben wir Geschichte.'],
    hero: ['Mit mir an eurer Seite fällt keiner.', 'Zeigt mir, was ihr könnt – ich zeige es euch zuerst.'],
    mage: ['Ich halte euch die Magie vom Leib.', 'Bleibt in meiner Nähe. Es wird hell werden.'],
    off: ['Reihen ordnen! Ich bin jetzt euer Hauptmann.', 'Auf mein Zeichen.', 'Haltet die Linie, dann halte ich euch.']
  },
  reply: [n => `Für ${n}!`, n => `Wir folgen ${n}!`, () => 'Jawohl!', () => 'Zu Befehl!']
};
const BK = { t: 0, tm: 0 },
  bkPick = L => (L && L.length ? L[rnd(L.length)] : ''),
  bkOn = () => typeof document !== 'undefined' && !!document.body && typeof S !== 'undefined' && S && !S.mp;
/* Sprechblase zeigen: wer (fett), was; side 0 eigenes Heer */
function bark(who, txt, sub) {
  if (!bkOn() || !txt) return false;
  const now = Date.now();
  if (now - BK.t < BARKQ.gap) return false;
  BK.t = now;
  let Q = document.getElementById('barkQ');
  if (!Q) {
    Q = document.createElement('div');
    Q.id = 'barkQ';
    Q.setAttribute('role', 'status');
    Q.setAttribute('aria-live', 'polite');
    document.body.appendChild(Q);
  }
  Q.innerHTML = `<b>${who}</b><span>„${txt}“</span>${sub ? `<small>${sub}</small>` : ''}`;
  Q.classList.remove('on');
  void Q.offsetWidth;
  Q.classList.add('on');
  clearTimeout(BK.tm);
  BK.tm = setTimeout(() => Q.classList.remove('on'), BARKQ.ms);
  return true;
}
/* was ein Regiment beim Aufstellen sagt */
const bkPlace = u => {
  const f = U[u.t].fac,
    V = BARK.volk[f];
  return V && Math.random() < BARKQ.volk ? bkPick(V) : bkPick(BARK.role[roleKey(u.t)] || BARK.role._);
};
/* was der Träger zu einem neuen Gegenstand sagt */
const bkItem = (sl, q, r) => {
  const R = RELI[r] || {};
  if (R.leg) return 'Ein Artefakt! ' + bkPick(BARK.slot.a);
  if ((q || 2) >= 5 && Math.random() < 0.6) return bkPick(BARK.q.hi);
  if ((q || 2) <= 1 && Math.random() < 0.6) return bkPick(BARK.q.lo);
  return bkPick(BARK.slot[sl] || BARK.slot.t);
};
/* Art eines Charakters für seine Sätze */
const bkLead = ch => {
  const C = CHR[ch.c] || {};
  return C.gen ? 'gen' : C.hero ? 'hero' : C.fx && (C.fx.bolt || C.fx.heal) ? 'mage' : 'off';
};

/* ── Anschlüsse (ohne Wirkung auf den Ablauf) ── */
if (typeof dpPut === 'function') {
  const put0 = dpPut;
  dpPut = function (u, x, y) {
    const was = !!(u && u.pos),
      ok = put0(u, x, y);
    if (ok && !was && Math.random() < BARKQ.place) bark(uname(u.t, u.el), bkPlace(u));
    return ok;
  };
}
{
  const eq0 = equipSlot;
  equipSlot = function (o, i) {
    const it = S && S.stash && S.stash[i],
      ok = eq0(o, i);
    if (ok && it && RELI[it.r]) bark(isChr(o) ? CHR[o.c].n : U[o.t].n, bkItem(slotOf(it.r), it.q, it.r), RELI[it.r].n);
    return ok;
  };
  const at0 = attach;
  attach = function (ch, u) {
    const r = at0(ch, u);
    if (ch && u && u.ch === ch) {
      const n = CHR[ch.c].n,
        rep = bkPick(BARK.reply);
      bark(n, bkPick(BARK.lead[bkLead(ch)]), `${U[u.t].n}: „${rep(n)}“`);
    }
    return r;
  };
}
