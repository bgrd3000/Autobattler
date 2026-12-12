/* Autobattler · Rolle der Magier nach ihrem Spruch (Florens, 12.12.: „Rolle von Magiern entscheidet sich generell nach
   ihrem Spruch“). Ein Regiment mit der Rolle Magier, das eine Spruchrolle oder einen Bannstein trägt, verhält sich
   danach – bei jeder Strategie (Hülle um svTask, 22-strat-volk.js; plan und Vorschau fragen dort zuerst):
   · Kampfmagier (Spruch auf Feinde): geht bis auf MGR.weit × Reichweite des Spruchs an den nächsten Feind heran,
     weicht zurück, wenn er näher kommt als MGR.nah × Reichweite,
   · Unterstützer (Spruch auf Eigene: Heilen, Eile, Blut, Totenglocke, Bluteid): bleibt MGR.hinten Schritt hinter
     den eigenen Regimentern, die am meisten zu tun haben,
   · Beschwörer (Bannstein): bleibt hinter der eigenen Front, das Wesen kämpft vorn.
   Ohne Gegenstand bleibt alles wie bisher (kindOf, 22-command.js). Steht ein Feind dicht davor, kämpft er wie jedes
   Regiment (MGR.wehr Schritt). Aufgabe „zaub“ in TASKG/TASKN; Ziele in taskGoal. */
const MGR = { weit: 0.85, nah: 0.55, hinten: 10, wehr: 7 };
/* Meistersprüche, die Eigene stärken (MZB, 21-magie-wirken.js) */
const MGR_EIGEN = new Set(['xca', 'yaa']);
TASKG.zaub = ['✶', 'r'];
TASKN.zaub = 'Zaubert aus der zweiten Reihe';
TASKG.zaubS = ['✚', 'h'];
TASKN.zaubS = 'Stärkt die eigenen Reihen';
TASKG.zaubR = ['✶', 'h'];
TASKN.zaubR = 'Ruft ein Wesen';

/* Rolle aus dem ersten Magie-Gegenstand: 'angriff' | 'stuetze' | 'ruf' | '' (kein Magier oder ohne Gegenstand) */
function mgRolle(u) {
  if (!u || ROLE[u.t] !== 'magier') return '';
  const L = u.mags || (typeof mgVon === 'function' ? mgVon(u) : null),
    M = L && L[0];
  if (!M) return '';
  if (M.art === 'wesen') return 'ruf';
  if (M.art === 'meister') return MGR_EIGEN.has(M.k) ? 'stuetze' : 'angriff';
  return MKERN[M.kern] && MKERN[M.kern].ziel === 'eigen' ? 'stuetze' : 'angriff';
}
const MGR_TASK = { angriff: 'zaub', stuetze: 'zaubS', ruf: 'zaubR' };
/* Reichweite des Spruchs (Wind trägt weiter, wie in mgSpruch) */
const mgrReich = u => {
  const M = u.mags && u.mags[0];
  return MAGIE.reich * (M && M.kern === 'b' ? 1.2 : 1);
};
/* Punkt hinter den eigenen Regimentern (Mittel der vordersten drei) */
function mgrHinten(u, us) {
  const own = us.filter(o => o.side === u.side && o.hp > 0 && o !== u && !UB(o).king && ROLE[o.t] !== 'magier');
  if (!own.length) return STAY;
  const vor = own.sort((a, b) => (u.side ? b.y - a.y : a.y - b.y)).slice(0, 3),
    x = vor.reduce((a, o) => a + o.x, 0) / vor.length,
    y = vor.reduce((a, o) => a + o.y, 0) / vor.length + (u.side ? -MGR.hinten : MGR.hinten);
  return arrive(u, { x, y: Math.max(2, Math.min(GH - 2, y)) }, 3);
}
{
  svTask = huelle('svTask', svTask, function (weiter, st, u, wing, strong) {
    const r = mgRolle(u);
    return r ? MGR_TASK[r] : weiter(st, u, wing, strong);
  });
  taskGoal = huelle('taskGoal', taskGoal, function (weiter, u, foesA) {
    const T = u.task;
    if (!T || !(T.k in { zaub: 1, zaubS: 1, zaubR: 1 }) || CTX.t < T.at) return weiter(u, foesA);
    const F = foesA.filter(o => o.hp > 0 && !UB(o).king).sort((a, b) => dist(u, a) - dist(u, b)),
      f = F[0];
    if (f && dist(u, f) <= MGR.wehr + (f.r || 0) + (u.r || 0)) return f;
    if (T.k !== 'zaub' || !f) return mgrHinten(u, CTX.us || []);
    const R = mgrReich(u),
      d = dist(u, f) || 1;
    /* zu weit: heran bis weit × Reichweite; zu nah: zurück auf diese Linie; dazwischen stehen und zaubern */
    if (d > R * MGR.weit || d < R * MGR.nah) {
      const k = (R * (MGR.weit + MGR.nah)) / 2 / d;
      return arrive(u, { x: f.x + (u.x - f.x) * k, y: f.y + (u.y - f.y) * k }, 2);
    }
    return STAY;
  });
}
