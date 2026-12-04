/* Autobattler · Reiterei: langsam vorrücken, im richtigen Moment der Ansturm (Florens, 2.12.2026, claude/bewegung-reiter-wasser.md)
   Gilt für Reiterei im Nahkampf (Rolle Schwere/Leichte Reiterei, Klasse cav), nicht für Jäger mit Hetzjagd und nicht für
   berittene Schützen (die plänkeln). Aufgerufen aus 22-command.js (taskGoal, selfGoal, cohesion).
   Drei Arten:
     Keil   – schwere Reiterei in Keil-Formation: reitet im Schritt der eigenen Front (etwas dahinter) auf den Block
              gegenüber zu und reitet kurz vor dem Linienkontakt (Abstand keilGo) frontal hinein. Speere und Karree werden
              als Ziel gemieden, solange es einen anderen Block gibt.
     Schwer – übrige schwere Reiterei: im Schritt der Front, Ansturm auf die schwächste Stelle, sobald dort gekämpft wird
              (Ziel gebunden, angeschlagen, Schützen) oder der Abstand klein ist.
     Leicht – leichte Reiterei: zieht im Schritt der Front hinaus an den Flügel, über das Ende der feindlichen Linie hinaus,
              und fällt dem Gegner in Flanke oder Rücken, sobald er gebunden ist – oder Schützen und Geschütze dahinter.
   Phasen: 'vor' (Tempo der Front, rtTempo) → 'sturm' (volles Tempo, bleibt bis zum Kontakt oder sturmT Sekunden).
   RTX.on = 0 → Verhalten bis 0.19.1 (Lauern) für Messungen. */
const RTX = {
  on: 1,
  keilGo: 24,
  schwerGo: 22,
  sturmT: 8,
  behind: 3,
  flankOut: 10,
  flankIn: 16,
  softR: 55
};
const RTN = { vor: 'Rückt mit der Front vor', sturm: 'Ansturm!', fl: 'Sucht eine Gasse', flL: 'Zieht an den Flügel' };
/* Art der Reiterei; '' = nicht von diesem Modul geführt */
function rtStyle(u) {
  if (!RTX.on || u.cls !== 'cav' || isHunter(u) || roleOf(u) !== 'cav') return '';
  const R = ROLE[u.t];
  if (R === 'leicht') return 'leicht';
  return u.fm === 'wedge' ? 'keil' : 'schwer';
}
const rtVis = (u, foesA) => foesA.filter(o => o.hp > 0 && !UB(o).king && CTX.V[u.side].has(o.id));
const rtPikeFront = (o, u) => (UB(o).pike || o.fm === 'square') && !o.flee && angD(Math.atan2(u.y - o.y, u.x - o.x), o.fa) <= 1.1;
/* Ziel einer Reiter-Art aus den sichtbaren Feinden */
function rtTarget(u, st, vis) {
  const melee = vis.filter(o => !o.flee && !isRanged(o.t)),
    soft = vis.filter(o => isRanged(o.t) || roleOf(o) === 'siege'),
    noPike = melee.filter(o => !UB(o).pike && o.fm !== 'square'),
    lat = o => Math.abs(o.x - u.x);
  if (st === 'keil') {
    /* der Block gegenüber: seitlicher Versatz zählt doppelt */
    const L = noPike.length ? noPike : melee.length ? melee : vis;
    return L.slice().sort((a, b) => lat(a) * 2 + dist(u, a) * 0.5 - (lat(b) * 2 + dist(u, b) * 0.5))[0] || null;
  }
  if (st === 'schwer') {
    const sc = o => dist(u, o) - (o.pin ? 25 : 0) - (1 - o.hp / o.max) * 30 - (isRanged(o.t) ? 20 : 0) + (UB(o).pike ? 60 : 0);
    return vis.filter(o => !o.flee).sort((a, b) => sc(a) - sc(b))[0] || vis[0] || null;
  }
  /* leicht: Schützen und Geschütze in Reichweite zuerst, sonst das Ende der feindlichen Linie auf der eigenen Seite */
  const s = soft.filter(o => dist(u, o) <= RTX.softR).sort((a, b) => dist(u, a) - dist(u, b))[0];
  if (s) return s;
  if (!melee.length) return vis[0] || null;
  const sd = rtSide(u, melee);
  return melee.reduce((a, o) => (sd < 0 ? (o.x - o.r < a.x - a.r ? o : a) : o.x + o.r > a.x + a.r ? o : a));
}
/* Flügel der leichten Reiterei: einmal gewählt (die Seite, auf der sie steht), bleibt er */
function rtSide(u, melee) {
  if (u.rtSd) return u.rtSd;
  const cx = melee.length ? melee.reduce((a, o) => a + o.x, 0) / melee.length : GW / 2;
  return (u.rtSd = u.x < cx ? -1 : 1);
}
/* Eigene Blöcke zwischen Regiment (Spalte x) und Ziel g? */
function rtBlocked(u, x, g) {
  const lo = Math.min(u.y, g.y),
    hi = Math.max(u.y, g.y);
  return (CTX.us || []).some(
    o =>
      o !== u && o.side === u.side && o.hp > 0 && o.cls !== 'fly' &&
      o.y > lo + 1 && o.y < hi - 1 && Math.abs(o.x - x) < (o.w + u.w) / 2 + 1.5 && gapAB(o, g) > 0.5
  );
}
/* Freie Gasse: die nächste Spalte (seitlich), in der kein eigener Block zwischen Regiment und Ziel steht */
function rtLane(u, g) {
  const x0 = u.x + Math.max(-6, Math.min(6, g.x - u.x));
  if (!rtBlocked(u, x0, g)) return x0;
  for (let d = 3; d <= 45; d += 3)
    for (const s of [Math.sign(g.x - u.x) || 1, -(Math.sign(g.x - u.x) || 1)]) {
      const x = u.x + s * d;
      if (x < u.w / 2 + 2 || x > GW - u.w / 2 - 2) continue;
      if (!rtBlocked(u, x, g)) return x;
    }
  return x0;
}
/* Ist jetzt der Moment für den Ansturm? */
function rtGoNow(u, st, g) {
  const gp = gapAB(u, g);
  /* nie durch die eigene Linie anreiten */
  if (st !== 'leicht' && rtBlocked(u, u.x, g)) return false;
  if (g.flee || g.pin) return true;
  if (st === 'keil') {
    if (rtPikeFront(g, u) && !g.pin) return false;
    return gp <= RTX.keilGo;
  }
  if (st === 'schwer') {
    if (rtPikeFront(g, u)) return false;
    return gp <= RTX.schwerGo || ripe(g, CTX.us || []);
  }
  /* leicht: Schützen/Geschütze sofort; Blöcke erst, wenn die Reiterei seitlich steht und das Ziel gebunden ist
     (siehe oben: pin) oder es schon wankt */
  return isRanged(g.t) || roleOf(g) === 'siege' || g.hp / g.max < 0.6;
}
/* Ziel (Punkt oder Einheit) für ein Reiter-Regiment; null = nicht von diesem Modul geführt */
function rtGoal(u, foesA) {
  const st = rtStyle(u);
  if (!st) return null;
  u.lurk = false;
  const vis = rtVis(u, foesA);
  if (!vis.length) {
    u.rtP = null;
    return null; /* ohne Feindsicht: am Flügel mit der Front (wingPt) */
  }
  /* nahe Bedrohung: Speere meiden, alles andere angreifen */
  const th = cavThreat(u, foesA);
  if (th) {
    u.rtP = 'sturm';
    return th;
  }
  /* laufender Ansturm: dabei bleiben */
  if (u.rtP === 'sturm' && CTX.t < (u.rtT || 0)) {
    const g = foesA.find(o => o.id === u.rtG && o.hp > 0);
    if (g && !(rtPikeFront(g, u) && !g.pin && st !== 'keil')) return rtApproach(u, st, g);
  }
  let g = foesA.find(o => o.id === u.rtG && o.hp > 0 && CTX.V[u.side].has(o.id));
  if (!g || CTX.t >= (u.rtW || 0)) {
    g = rtTarget(u, st, vis);
    u.rtW = CTX.t + 2;
  }
  if (!g) return null;
  u.rtG = g.id;
  if (rtGoNow(u, st, g)) {
    u.rtP = 'sturm';
    u.rtT = CTX.t + RTX.sturmT;
    return rtApproach(u, st, g);
  }
  u.rtP = 'vor';
  return rtAdvance(u, st, g, vis);
}
/* Ansturm: Keil und schwere Reiterei geradewegs hinein; leichte Reiterei über einen Punkt seitlich des Ziels */
function rtApproach(u, st, g) {
  if (st !== 'leicht' || g.fa == null || roleOf(g) === 'siege') return g;
  const an = angD(Math.atan2(u.y - g.y, u.x - g.x), g.fa);
  if (an > 1.4 || gapAB(u, g) <= 4) return g;
  const nx = -Math.sin(g.fa),
    ny = Math.cos(g.fa),
    sd = Math.sign((u.x - g.x) * nx + (u.y - g.y) * ny) || u.rtSd || 1,
    bx = -Math.cos(g.fa),
    by = -Math.sin(g.fa),
    k = RTX.flankIn;
  return {
    x: Math.max(4, Math.min(GW - 4, g.x + nx * sd * k + bx * 4)),
    y: Math.max(4, Math.min(GH - 4, g.y + ny * sd * k + by * 4))
  };
}
/* Vorrücken: im Schritt der Front (Tempo regelt rtTempo); Keil/schwer auf das Ziel ausgerichtet, leicht hinaus an den Flügel */
function rtAdvance(u, st, g, vis) {
  const us = CTX.us || [],
    f = frontY(u.side, us),
    fwd = u.side ? 1 : -1,
    /* Ziel-Höhe: mit der Front, höchstens bis kurz vor den Gegner */
    yF = f == null ? g.y - fwd * (RTX.keilGo - 2) : f + fwd * 14,
    yC = u.side ? Math.min(yF, g.y - (RTX.keilGo - 4)) : Math.max(yF, g.y + (RTX.keilGo - 4));
  if (st !== 'leicht') {
    /* auf das Ziel einschwenken, durch eine freie Gasse zwischen den eigenen Blöcken (nicht hinter ihnen her) */
    const x = rtLane(u, g);
    u.rtFl = Math.abs(x - u.x) > 6;
    return { x: Math.max(4, Math.min(GW - 4, x)), y: Math.max(4, Math.min(GH - 4, u.rtFl ? u.y + (yC - u.y) * 0.3 : yC)) };
  }
  const melee = vis.filter(o => !o.flee && !isRanged(o.t)),
    sd = rtSide(u, melee),
    end = melee.length ? melee.reduce((a, o) => (sd < 0 ? (o.x - o.r < a.x - a.r ? o : a) : o.x + o.r > a.x + a.r ? o : a)) : g,
    fx = Math.max(u.r + 1, Math.min(GW - u.r - 1, end.x + sd * (end.r + u.r + RTX.flankOut))),
    /* außen herum: erst seitlich hinaus über das Ende der feindlichen Linie, dann bis auf ihre Höhe */
    beyond = sd < 0 ? u.x <= Math.min(fx + 4, end.x - end.w * 0.5) : u.x >= Math.max(fx - 4, end.x + end.w * 0.5),
    y = beyond ? end.y + fwd * 2 : yC;
  u.rtFl = !beyond;
  return arrive(u, { x: fx, y: Math.max(4, Math.min(GH - 4, y)) }, 3);
}
/* Tempo-Faktor (aus cohesion): beim Vorrücken im Schritt der Front, beim Ansturm voll; null = cohesion entscheidet */
function rtTempo(u) {
  if (!rtStyle(u) || !u.rtP) return null;
  if (u.rtP === 'sturm') return 1;
  if (u.rtFl) return 1; /* auf dem Weg an den Flügel: zügig */
  const f = frontY(u.side, CTX.us || []);
  if (f == null) return 0.7;
  /* Abstand zur Front: hinter ihr (behind) bleiben, sonst bremsen; zu weit zurück: aufholen */
  const ahead = (u.side ? u.y - f : f - u.y) + RTX.behind;
  return ahead > 3 ? 0.25 : ahead > 0 ? 0.5 : ahead > -8 ? 0.75 : 1;
}
const rtName = u => (rtStyle(u) && u.rtP ? (u.rtP === 'vor' && u.rtFl ? RTN[rtStyle(u) === 'leicht' ? 'flL' : 'fl'] : RTN[u.rtP]) : '');
