/* Autobattler · Völker-Register (Florens, 2.12.: neue Völker, claude/voelker-twist.md, claude/voelker-hain-moor.md)
   Ein neues Volk steht in seinem Ordner (src/inhalt/voelker/<kürzel>/, Anleitung in _vorlage/LIESMICH.md) und meldet
   sich hier mit regVolk an:
   Einheiten (Grundeinheiten mit Rezept, Kombinationen mit Eltern), Rollen, seltene Einheiten, Charaktere, Helden,
   Erzfeind-Namen, KI-Mischung, Farben und Formen der Figuren, Lager, Wappen, Ereignisse, Regeltext – und seine
   Volksregel in der Schlacht (Haken, siehe 24-volk-kampf.js).
   Die übrigen Module holen sich, was sie brauchen, aus VOLK (je eine Zeile: 33-heroes, 33-glory, 32-ai, 40-icons,
   40-chrpix, 41-board, 48-gfx-*). Die alten fünf Völker bleiben, wo sie sind.

   Einheiten: Werte sind fertige Werte
   (LP nach Mannstärke), LP je Mann folgt aus hp/tr. Bei Kombinationen ohne eigene Werte rechnet volkDerive wie
   derive() in 11-units.js (LP ×0,9 der Summe, Angriff +1, Mann im Mittel ×0,9). */
const VOLK = {};
/* Texte für Schlachtbericht und Statuszeile (evTxt in 42-panels.js) und Bildwirkungen in der Wiedergabe (fx in 41-board.js)
   je Ereignisart, von den Völkern gefüllt */
const VTXT = {},
  VFX = {},
  /* Fähigkeiten der Einheiten neuer Völker für die Einheitenkarte (abilList in 42-panels.js): Schlüssel → [Name, Text] */
  VABIL = {};
if (typeof hookOn === 'function') hookOn('fx', f => (f.ev || []).forEach(e => VFX[e.k] && VFX[e.k](e)));
/* Kampfwerte, die eine Kombination von den Eltern erbt (wie derive) */
const VKEEP = ['vis', 'rng', 'line', 'thru', 'heal', 'hr', 'fly', 'pike'];
function volkDerive(a, b) {
  const A = U[a],
    B = U[b],
    cls = A.fly || B.fly ? 'fly' : CLP.find(k => A.cls === k || B.cls === k) || 'foot',
    u = {
      hp: Math.round((A.hp + B.hp) * 0.9),
      atk: Math.max(A.atk, B.atk) + 1,
      arm: Math.max(A.arm, B.arm),
      ini: Math.max(A.ini, B.ini),
      val: A.val + B.val,
      spd: Math.round(Math.max(A.spd, B.spd) * 9.5) / 10,
      cls,
      tr: Math.max(1, Math.round(((A.tr + B.tr) / 2) * 0.9))
    };
  for (const k of VKEEP) if (A[k] || B[k]) u[k] = Math.max(A[k] || 0, B[k] || 0);
  return u;
}
/* Glieder wie in 11-units.js (Kombinationen) */
const volkRk = u =>
  u.tr <= 2 ? 1 : u.cls === 'siege' ? 1 : u.cls === 'cav' || u.cls === 'fly' ? 2 : u.rng || u.line ? 3 : u.tr >= 20 ? 4 : u.tr >= 8 ? 3 : 2;

function regVolk(f, V) {
  VOLK[f] = V;
  FAC[f] = { n: V.n, d: V.d, el: FAC.ba.el };
  if (!FK.includes(f)) FK.push(f);
  RECF[f] = RECF[f] || {};
  V.uico = {};
  /* Einheiten: Grundeinheiten zuerst, dann Kombinationen (die Eltern müssen schon stehen) */
  for (const c in V.units) {
    const { r, par, role, ic, horde, fm, ...x } = V.units[c],
      tier = par ? (U[par[0]].tier === 2 || U[par[1]].tier === 2 ? 3 : 2) : 1,
      base = par ? volkDerive(par[0], par[1]) : {};
    const u = { ...base, ...x, fac: f, tier };
    u.meta = par ? [...new Set(par.flatMap(p => U[p].meta || []))] : x.meta || [];
    if (horde) {
      u.tr = horde;
      HORDE[c] = horde;
    }
    u.rk = x.rk || volkRk(u);
    u.sym = u.sym || 'ic-LI';
    if (u.rng && !u.splash && u.vis == null) u.vis = 3;
    if (role === 'artillerie') u.vis = Math.max(u.vis || 2, SIEGEVIS.min, Math.ceil(u.rng || u.line || 0));
    if (u.fly) u.cls = 'fly';
    u.lpm = Math.max(0.05, Math.round((u.hp / u.tr) * 100) / 100);
    u.hp = Math.max(1, Math.round(u.tr * u.lpm)); /* LP = Mann × LP je Mann (wie überall) */
    U[c] = u;
    if (par) {
      u.par = par;
      COMBO[ckey(par[0], par[1])] = c;
      (tier === 3 ? HYB3 : HYB).push([par[0], par[1], c, u.n, {}, u.icon || 'star']);
    } else RECF[f][rkey(r[0], r[1])] = c;
    ROLE[c] = role;
    setDens(u);
    u.dis = Math.max(1, Math.min(10, u.dis + (V.dis || 0)));
    FMX[c] = fm || fmOf(c);
    if (ic) V.uico[c] = ic;
  }
  /* Krit-Einheit des Volkes (wie CRITU in 11-units.js) */
  for (const c in V.crit || {}) {
    CRITU[c] = V.crit[c];
    delete U[c][V.crit[c].drop];
    U[c].crit = V.crit[c].crit;
  }
  /* seltene Einheiten: Art, Name, Vorlage, entsteht aus, Änderung, Text, Icon, Beschreibung – dazu Rolle und Beiname */
  for (const c in V.rare || {}) {
    const { role, beiname, ...R } = V.rare[c];
    RARE[c] = R;
    if (beiname) RCN[c] = beiname;
    rareMake(c, R);
    if (!U[c]) continue;
    ROLE[c] = role || ROLE[R.base];
    setDens(U[c]);
  }
  /* Volksregel für alle Einheiten des Volkes (z. B. unerschütterlich) */
  if (V.all) for (const c in U) if (U[c].fac === f && !U[c].king && !U[c].cre) Object.assign(U[c], V.all);
  /* Charaktere (Unteroffizier, Helden, General, kostenloser Feldhauptmann) */
  Object.assign(CHR, V.chars || {});
  Object.assign(VTXT, V.txt || {});
  Object.assign(VFX, V.vfx || {});
  Object.assign(VABIL, V.abil || {});
  if (V.gn) FAC[f].gn = V.gn;
}
/* Stufe 3 mit seltenem Stein (Welkender Hain: Leben oder Tod, Moorbrut: Tiefe): Kombinationen mit needEl brauchen beim
   Kombinieren einen solchen Element-Stein aus dem Lager (er wird verbraucht). volkNeedOk prüft, volkNeedPay nimmt ihn –
   den besten passenden, denn seine Güte hebt die Güte der Einheit (s3Guete, 19-stufe3.js). */
/* Sperren für Kombinationen (z. B. Einzigartige, 19-stufe3.js): je Modul eine Funktion (k, stash) → Grund oder ''.
   Das Lager zeigt, wem die Kombination gehört (S.stash: dir, ai.stash: einem KI-Heer). */
const COMBOSPERRE = [],
  volkSperre = (k, stash) => {
    for (const f of COMBOSPERRE) {
      const t = f(k, stash);
      if (t) return t;
    }
    return '';
  };
/* Index des Steins, den die Kombination verbraucht: der beste passende (seine Güte zählt für die Einheit, 19-stufe3.js);
   -1 = gesperrt oder kein Stein, -2 = braucht keinen */
/* Stein, den eine Kombination verbraucht: Element-Stein (needEl, Stufe 3) oder Nebenstein (neben, Stufe 2,
   19-nebenstein.js); dazu sein Name im Satz („Erde-Stein“ bzw. „Hanf als Nebenstein“) */
const kombiStein = k => (U[k] && (U[k].needEl || U[k].neben)) || '',
  kombiNeben = k => !!(U[k] && !U[k].needEl && U[k].neben),
  kombiSteinTxt = k => {
    const e = kombiStein(k);
    return !RES[e] ? '' : kombiNeben(k) ? `${RES[e].n} als Nebenstein` : `einen ${RES[e].n}-Stein`;
  };
/* Element-Stein: der beste (seine Güte hebt die Einheit); Nebenstein: der schwächste (seine Güte zählt nicht) */
const volkNeedIx = (k, stash) => {
    if (volkSperre(k, stash)) return -1;
    const e = kombiStein(k);
    if (!e) return -2;
    const besser = kombiNeben(k) ? (a, b) => stQ(a) < stQ(b) : (a, b) => stQ(a) > stQ(b);
    let b = -1;
    (stash || []).forEach((s, i) => {
      if (s && s.type === 'st' && s.k === e && (b < 0 || besser(s, stash[b]))) b = i;
    });
    return b;
  },
  /* der Stein, den volkNeedPay nehmen würde (oder null) */
  volkNeedSt = (k, stash) => {
    const i = volkNeedIx(k, stash);
    return i >= 0 ? stash[i] : null;
  },
  /* warum nicht: Sperre oder fehlender Stein */
  volkNeedWhy = (k, stash) => volkSperre(k, stash) || (kombiSteinTxt(k) ? `${uSatz(k, 'braucht')} ${kombiSteinTxt(k)} im Lager.` : ''),
  volkNeedOk = (k, stash) => volkNeedIx(k, stash) !== -1,
  /* nimmt den Stein aus dem Lager; gibt ihn zurück (true, wenn keiner nötig ist, false, wenn es nicht geht) */
  volkNeedPay = (k, stash) => {
    const i = volkNeedIx(k, stash);
    if (i === -1) return false;
    return i >= 0 ? stash.splice(i, 1)[0] : true;
  };
/* Heer-Regel eines Volkes (Teil „heerregel“ im Volkspaket, z. B. Orks: Ritterstand): mass(units) → Verstoß (0 = erlaubt),
   grund(units) → Text. Bauen und Kombinieren sind gesperrt, wenn sie den Verstoß vergrößern – für Spieler und KI
   (31-actions.js, 32-ai.js, 42-panels.js). Ein Heer, das schon verstößt (Verluste, Start), bleibt spielbar. */
const heerSperre = (fac, vorher, nachher) => {
    const H = (VTEIL.heerregel || {})[typeof facOf === 'function' ? facOf(fac) : fac];
    return H && H.mass(nachher) > H.mass(vorher) ? H.grund(nachher) : '';
  },
  /* Stand eines Regiments (Feld stand: 'ritter' | 'knappe'); Strang-Einheiten seltener Einheiten erben ihn */
  standOf = t => (U[t] && U[t].stand) || (typeof RCV !== 'undefined' && RCV[t] && U[RCV[t].r] && U[RCV[t].r].stand) || '',
  /* Ritter, Knappen und Fußvolk eines Heeres (Fußvolk: zu Fuß, kein Magier, kein Ritter zu Fuß) */
  standZahl = units => {
    const z = { r: 0, k: 0, f: 0 };
    for (const u of units) {
      const T = u && U[u.t];
      if (!T || T.king || T.cre) continue;
      const st = standOf(u.t);
      if (st === 'ritter') z.r++;
      else if (st === 'knappe') z.k++;
      else if ((T.cls === 'foot' || T.cls === 'heavy') && ROLE[u.t] !== 'magier') z.f++;
    }
    return z;
  };
/* Volk eines Regiments in der Schlacht (bei Lager und Wesen leer) */
const volkOfU = o => {
  const T = U[o.t];
  return T && !T.king && !T.cre && VOLK[T.fac] ? VOLK[T.fac] : null;
};
