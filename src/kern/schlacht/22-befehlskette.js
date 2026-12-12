/* Autobattler · Befehlskette (Florens, 12.12.: „Ja, Befehlskette bauen“; Doc claude/befehlskette.md)
   Der General gibt den Plan, seine Offiziere tragen ihn weiter:
   – Offiziere (Regimenter mit Charakter) lesen die Signale des Generals (Horn, Fahne) und haben den Befehl rasch.
   – Ein Offizier ruft ihn den Regimentern in seinem Befehlsradius zu – dort kommt er schnell an.
   – Regimenter ohne Offizier in der Nähe (und außerhalb des Radius des Generals) erreicht nur ein Melder: langsam.
   – Glieder der Kette aus 23-lines.js (Regimenter mit Unteroffizier, die am General hängen) hören das Signal wie Offiziere.
   – Fällt der General, übernimmt der ranghöchste Offizier (Rang, dann Stufe, dann Lebenspunkte) und plant weiter.
   BEFK.on = 0: alles wie vorher (Melder-Formel von früher, keine Nachfolge) – bitgleich. Test: t_befehlskette. */

/* Zeiten: [Grundzeit in s, Schritt je Sekunde und Stufe des Senders] */
const BEFK = {
  on: 1,
  /* General → Offizier und Glied der Kette */
  signal: [0.2, 120],
  /* Befehlshaber → Regiment in seinem Befehlsradius */
  ruf: [0.1, 120],
  /* Melder des Generals → Regiment ohne Offizier in der Nähe */
  bote: [0.3, 40],
  /* Glieder der Kette (Unteroffiziere) hören das Signal */
  kette: 1,
  /* Nachfolge: Sekunden, bis der neue Befehlshaber seinen ersten Plan gibt */
  nachfolge: 1,
  uebergabe: 2
};
/* Laufzeit eines Befehls über eine Strecke d mit Sender der Stufe lv */
const befDauer = (Z, d, lv) => Z[0] + d / (Z[1] * (lv || 1));

/* Nachfolger des gefallenen Generals: ranghöchster Offizier der Seite, solange er lebt.
   Einmal gewählt, bleibt er es (CTX.cmd[s].nf), bis er selbst fällt. */
function befNachfolger(us, s) {
  if (!BEFK.on || !BEFK.nachfolge || !CTX || !CTX.cmd || !CTX.cmd[s]) return null;
  const C = CTX.cmd[s];
  /* nur wer einen General hatte, hat Offiziere, die seinen Plan kennen */
  if (!C.genA) return null;
  const alive = o => o && o.hp > 0 && !o.flee && o.side === s && o.ch && CHR[o.ch] && o.chHP !== 0;
  let o = C.nf != null && us.find(x => x.id === C.nf);
  if (!alive(o)) {
    o = us
      .filter(alive)
      .sort((a, b) => CHR[b.ch].rk - CHR[a.ch].rk || (b.chl || 1) - (a.chl || 1) || b.hp - a.hp || a.id - b.id)[0];
    C.nf = o ? o.id : null;
  }
  return o || null;
}
/* Wer führt die Seite jetzt? Der General (Charakter oder Feldhauptmann im Lager), sonst sein Nachfolger.
   Liefert einen Eintrag wie commanders() (x, y, id, gen, lv, r) mit nf = true für den Nachfolger, oder null. */
function befFuehrer(us, s, cms) {
  cms = cms || commanders(us, s);
  const g = cms.find(c => c.gen);
  if (g) return g;
  const o = befNachfolger(us, s);
  if (!o) return null;
  const c = cms.find(c => c.id === o.id);
  return c ? { ...c, gen: true, nf: true } : null;
}
/* Wann ein Befehl des Führers f bei Regiment u ankommt (Sekunden ab jetzt) und wer ihn überbringt (via: id oder null) */
function befWeg(f, cms, u, us) {
  if (!BEFK.on) return { dt: 0.3 + dist(f, u) / (60 * (f.lv || 1)), via: null };
  if (u.id === f.id) return { dt: BEFK.ruf[0], via: null };
  /* der Führer selbst: Zuruf im eigenen Radius, sonst Melder */
  const d0 = dist(f, u);
  let best = { dt: d0 <= f.r ? befDauer(BEFK.ruf, d0, f.lv) : befDauer(BEFK.bote, d0, f.lv), via: null };
  const sig = o => befDauer(BEFK.signal, dist(f, o), f.lv);
  /* Glied der Kette: hört das Signal selbst */
  if (BEFK.kette && typeof inChain === 'function' && inChain(u, us)) {
    const t = sig(u);
    if (t < best.dt) best = { dt: t, via: null };
  }
  for (const c of cms) {
    if (c.id === f.id) continue;
    /* der Offizier führt sein eigenes Regiment: es hat den Befehl, sobald er ihn hat */
    const t = c.id === u.id ? sig(c) : dist(c, u) <= c.r ? sig(c) + befDauer(BEFK.ruf, dist(c, u), c.lv) : Infinity;
    if (t < best.dt) best = { dt: t, via: c.id };
  }
  return best;
}
