/* Autobattler · Gelbe Zahl an den Reitern des Bauens (Florens, 12.12.: „Nur gelben Zähler anzeigen, wenn wirklich was
   gebaut werden kann“). Gezählt wird nur, was jetzt ein Tipp wirklich tut:
   · Truppen: Einträge der Bauliste, die nicht gesperrt sind (fehlender Stein, Stern, Heer-Regel),
   · Magie: Arkan im Lager, aber nur, wenn auch ein Element-Stein da ist (ohne ihn bleibt der Bannkreis leer),
   · Armeelager: Gegenstände, für die ein Träger einen freien passenden Platz hat, und Charaktere ohne Regiment,
     wenn ein Regiment frei ist.
   Alchemie zählt weiter ihre bereiten Rezepte (enchPanel). Benutzt von renderTabs (42-panels.js). */

/* ein Eintrag der Bauliste (HTML) ist gesperrt */
const RZSPERRE = /\sdisabled[\s>]|aria-disabled="true"|class="[^"]*\b(nostone|bwlock|hslock)\b/;
const rzTruppen = op => op.filter(h => !RZSPERRE.test(h.slice(0, h.indexOf('>') + 1))).length;

function rzMagie() {
  if (typeof isArkan !== 'function' || !S.stash.some(isElSt)) return 0;
  return S.stash.filter(isArkan).length;
}

/* Träger im Heer: Regimenter (ohne Lager) und ihre Charaktere sowie Charaktere in Reserve mit Plätzen */
function rzTraeger() {
  const L = S.units.filter(u => !isK(u));
  for (const ch of allCh()) if (CHR[ch.c] && !CHR[ch.c].free) L.push(ch);
  return L;
}
function rzLager() {
  const T = rzTraeger(),
    frei = sl => T.some(o => slotsOf(o).includes(sl) && !eqOf(o)[sl]);
  const it = S.stash.filter(x => x.type === 'rel' && RELI[x.r] && frei(slotOf(x.r))).length,
    offen = S.units.some(u => !isK(u) && !u.ch),
    ch = offen ? allCh().filter(ch => !CHR[ch.c].free && !chHost(ch)).length : 0;
  return it + ch;
}
