/* Autobattler · Oberfläche der abwechselnden Aufstellung (Florens, 12.12.; Regel kern/regeln/32-aufklaerung.js,
   Doc claude/aufstell-reihe.md):
   - Stand der Feind zuerst, ist seine Hälfte beim Aufstellen offen: seine Regimenter stehen an ihren Plätzen
     (arOffen, arFeindFig – 41-board.js zeichnet sie mit). Sonst bleibt der Nebel, darüber ein Hinweis (arBanner).
   - Beim ersten Aufstellen der Runde sagt die Meldung, wer warum zuerst aufstellt (dpBar-Hülle).
   - Kundschafter sind überall klar gekennzeichnet (Florens: „Kundschafter müssen klar gekennzeichnet werden“):
     Zeichen 👁 an der Rolle (kundTag in roleTag, 43-rules.js), in der Heerliste (dpChipHTML-Hülle) und über dem
     Regiment auf der Karte (arKundSVG). */

/* Feindliche Regimenter, deren Aufstellung man sieht – in eigener Lage (wie fielded()); [] = verdeckt */
function arFeindListe() {
  const L = AUFK.on && typeof dpOn === 'function' && dpOn() ? aufkLage() : null;
  if (!L || L.ichZuerst) return [];
  /* Mensch gegen Mensch: seine gemeldete Aufstellung (46-mp-aufstellung.js) */
  if (L.feindUs) return L.feindUs;
  return (S.enemy || []).filter(u => u && u.pos && !(u.ev && u.ev.out));
}
const arOffen = () => arFeindListe().length > 0;

/* Figuren des Feindes für drawLayer (gleicher Aufbau wie die eigenen in boardRender) */
function arFeindFig(fo) {
  return arFeindListe().map(u => ({
    k: 'e' + u.uid,
    ob: '',
    ch: u.ch ? u.ch.c : '',
    t: u.t,
    side: 1,
    st: u.s,
    el: u.ench || u.el,
    x: u.pos.x,
    y: u.pos.y,
    r: urad(u),
    sel: false,
    ...fo(u),
    ...magOf(u),
    ebc: eqCol(u, 'b'),
    ewc: eqCol(u, 'w'),
    erm: eqMat(u),
    ere: eqEl(u, 'r') || undefined,
    tac: u.ch ? eqCol(u.ch, 't') : '',
    che: chEl(u.ch) || undefined,
    chp: u.ch ? 100 : -1,
    fa: Math.PI / 2
  }));
}

/* Zeichen 👁 über jedem Kundschafter auf der Karte (eigene und sichtbare feindliche) */
function arKundSVG(L) {
  return L.filter(f => f && isScout(f.t))
    .map(f => `<text x="${f.x.toFixed(1)}" y="${(f.y - (f.d || 3) / 2 - 1).toFixed(1)}" class="kundm" text-anchor="middle">👁</text>`)
    .join('');
}

/* Hinweis auf der Karte, mitten in der feindlichen Hälfte: verdeckt (du zuerst), Warten (Mensch gegen Mensch) oder
   oben offen (Feind zuerst). lat: seitliche Karte – Lage in Anzeige-Koordinaten (toDisp), Text bleibt aufrecht. */
function arBanner(lat) {
  const L = AUFK.on && dpOn() ? aufkLage() : null;
  if (!L) return '';
  const [cx, cy] = lat ? toDisp(GHD / 2, GWD / 4) : [GWD / 2, GHD / 4],
    t = (dy, s, c) => `<text x="${cx.toFixed(1)}" y="${(cy + dy).toFixed(1)}" class="arb${c ? ' ' + c : ''}" text-anchor="middle">${esc(s)}</text>`,
    zahl = `du ${L.ich.v} · ${L.feind ? L.feind.v : '?'} ${L.feindName || 'Feind'}`;
  if (L.ichZuerst) return t(-5, 'Verdeckt', 'gross') + t(0, 'Der Feind stellt nach dir auf') + t(4.5, 'Aufklärung ' + zahl);
  if (L.warten) return t(-5, 'Noch verdeckt', 'gross') + t(0, `${L.feindName || 'Der Gegner'} stellt zuerst auf`) + t(4.5, 'Aufklärung ' + zahl);
  return '';
}

/* Meldung beim ersten Aufstellen der Runde: wer zuerst und warum – kurz, die Kopfzeile hat zwei Zeilen */
const arTeile = W => (W.teile.length ? W.teile.map(([n, v]) => `${n} ${v > 0 ? '+' : '−'}${Math.abs(v)}`).join(', ') : 'nichts');
function arMeldung() {
  const L = aufkLage();
  if (!L) return '';
  const wer = L.ichZuerst
    ? '<b>Du stellst zuerst auf</b>, der Feind antwortet.'
    : L.warten
      ? `<b>${esc(L.feindName || 'Der Gegner')} stellt zuerst auf</b>, du siehst ihn, wenn er bereit ist.`
      : '<b>Der Feind stand zuerst</b>, du siehst ihn.';
  return `${wer} 👁 Du ${L.ich.v} (${arTeile(L.ich)}) · Feind ${L.feind ? `${L.feind.v}${L.feind.teile ? ` (${arTeile(L.feind)})` : ''}` : '?'}`;
}
{
  dpBar = huelle('dpBar', dpBar, function (weiter, ...a) {
    if (AUFK.on && dpOn() && S.arMsgR !== S.round && S.opp) {
      S.arMsgR = S.round;
      const m = arMeldung();
      if (m) S.msg = m;
    }
    return weiter(...a);
  });
  /* Heerliste: 👁 an Kundschaftern */
  dpChipHTML = huelle('dpChipHTML', dpChipHTML, function (weiter, u) {
    const h = weiter(u);
    return isScout(u.t) ? h.replace('<small>', '<i class="dpkund" title="Kundschafter">👁</i><small>') : h;
  });
}

/* Rollen-Zeichen: Kundschafter klar benannt */
const kundTag = t => (isScout(t) ? '<i class="kundt" title="Kundschafter: darf ins Vorfeld und zählt für die Aufklärung"><b>👁</b><span> Kundschafter</span></i>' : '');

/* Regeltext (43-rules.js, Abschnitt Aufstellen) */
function aufkRegel() {
  return `<b>Wer zuerst aufstellt:</b> Jede Seite hat einen Aufklärungswert aus dem ganzen Heer – je 👁 Kundschafter +${AUFK.kund} (höchstens +${AUFK.kundMax}, im Nebel nur +${AUFK.kundNebel} je Kundschafter), je schneller leichter Reiter oder Flieger +${AUFK.schnell} (höchstens +${AUFK.schnellMax}), dazu der Rang des besten Charakters (General 3) und Ereignisse vor der Schlacht. Wer den höheren Wert hat, stellt als Zweiter auf und sieht die Aufstellung des Feindes; bei Gleichstand entscheidet das Los. Stellst du zuerst auf, antwortet die KI auf deine Aufstellung (Speere gegen Reiter, Reiter an die schwache Flanke, Schützen gegen leicht Gerüstete). Im Mehrspieler stellen zwei Menschen nacheinander auf: der Erste meldet bereit, dann sieht der Zweite seine Aufstellung.`;
}
