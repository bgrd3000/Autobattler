/* Autobattler · Regeln: alle Regeln an einer Stelle, aus den Spieldaten erzeugt (bleiben so automatisch aktuell) */
/* Güte eines Steins (1–9) → was sie in einer gebauten Einheit bewirkt. Einheiten-Güte = Güte A + Güte B − 2. */
const qFx = q =>
  q > 0
    ? `+${8 * q} % LP${q >= 2 ? `, +${Math.floor(q / 2)} Angriff` : ''}${q >= 4 ? ', +1 Rüstung' : ''}`
    : 'keine Verbesserung';
/* Erfahrung: was ein Stern bewirkt (MULT je Stufe u.s; 31-erfahrung.js) */
const starFx = s =>
  `Mann und LP ×${String(+(MULT[s + 1] / MULT[s]).toFixed(2)).replace('.', ',')}, Angriff ×${String(+(MULT[s + 1] / MULT[s]).toFixed(2)).replace('.', ',')}, Rüstung bleibt`;
/* Vorschauen für Entscheidungen: was genau herauskommt.
   Beim Bauen muss man Rolle und Werte auf einen Blick sehen: Rolle als Marke, Werte als kleine Kästchen. */
const roleTag = t => (ROLE[t] ? `<i class="rolt" title="${RL[ROLE[t]].d}">${typeof rolSVG === 'function' ? rolSVG(t) : ''}${RL[ROLE[t]].n}</i>` : '') + (typeof kundTag === 'function' ? kundTag(t) : ''),
  svc = (k, v, big) => `<span class="svc${big ? ' big' : ''}">${k} <b>${v}</b></span>`,
  /* Werte eines Regiments als Kästchen; men = Mannzahl davor (0 = Einzelwesen); big = groß (Ergebnis einer Kombination) */
  sv = (u, men, big) => {
    const s = stats(u),
      T = U[u.t],
      rng = T.rng || T.line;
    return `<span class="svs">${men ? svc('Mann', men, big) : ''}${svc('LP', s.hp, big)}${svc('Angr.', s.atk, big)}${svc('Rüst.', s.arm, big)}${T.spd ? svc('Tempo', String(T.spd).replace('.', ','), big) : ''}${rng ? svc('Reichw.', rng * 10, big) : ''}</span>`;
  },
  /* Güte einer Einheit (0–10) als Marke: Zahl, Leiste mit zehn Feldern, darunter die Wirkung.
     Stufen: 1–3 schlicht, 4–6 Silber, 7–9 Gold mit Schein, 10 (Höchstwert) Gold mit Glanz. */
  qTier = q => (q >= 10 ? 4 : q >= 7 ? 3 : q >= 4 ? 2 : 1),
  qBadge = q =>
    q > 0
      ? `<span class="gqm t${qTier(q)}"><b>Güte ${q}${q >= 10 ? ' · Höchstwert' : ''}</b><i class="gqb">${[...Array(10)].map((_, i) => `<u${i < q ? ' class="on"' : ''}></u>`).join('')}</i><em>${qFx(q)}</em></span>`
      : '',
  prevBuild = (t, q) => {
    const u = mk(t, U[t].el || '', q);
    return `${roleTag(t)}${sv(u, isSingle(t) ? 0 : troopsOf(u))}${qBadge(q)}`;
  },
  prevComb = (a, c, k) => {
    const n = {
      ...a,
      b: { ...a.b },
      t: k,
      s: 1,
      xp: 0,
      q: s3Guete(Math.max(a.q || 0, c.q || 0), volkNeedSt(k, S.stash)),
      ch: a.ch || c.ch
    };
    return `${roleTag(k)}${sv(n, isSingle(k) ? 0 : troopsOf(n), true)} <span class="svo">vorher ${stats(a).hp} + ${stats(c).hp} LP in zwei Regimentern</span>`;
  };
const ownAb = k => {
  const h = [...HYB, ...HYB3].find(x => x[2] === k),
    x = h ? h[4] : {},
    sp = SPF.filter(f => U[k][f]);
  const t = abil(Object.assign({}, x, ...sp.map(f => ({ [f]: 1 }))));
  return (t && t.replace(/<[^>]+>/g, ' ').trim()) || '–';
};
function rulesHTML() {
  const sec = (id, h, body) => `<details class="rsec" id="r-${id}"><summary>${h}</summary>${body}</details>`,
    ul = a => `<ul class="rules">${a.map(x => `<li>${x}</li>`).join('')}</ul>`,
    tbl = (head, rows) =>
      `<table class="rtab"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
        .map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`;
  return (
    sec(
      'bedienung',
      'Bedienung',
      ul([
        `<b>Draft:</b> Einen Stein antippen = nehmen. ⓘ zeigt, was daraus wird; ✓ = der Partner liegt schon in deinem Lager.`,
        `<b>Einheitenbaum</b> (Knopf im Draft und beim Bauen, sonst im Menü): Zwei verschiedene Einheiten einer Stufe ergeben eine der nächsten Stufe – kombinieren kannst du nur <b>bewährte</b> Regimenter: solche mit mindestens einem Stern (★) aus Erfahrung. Ein frisch kombiniertes Regiment beginnt wieder ohne Stern. Eine Einheit antippen hebt ihre Linie hervor und zeigt Werte, Herkunft und was daraus wird. Unter jeder Einheit stehen die nötigen Steine: gefüllt = im Lager, hohl = fehlt, umrandet = steckt schon in einem Regiment.`,
        `<b>Armeeliste:</b> Im Einheitenbaum setzt du mit „Auf die Armeeliste“ eine Einheit auf deine Liste; mit − und + stellst du ein, wie viele Regimenter dieser Sorte du willst. Im Draft und beim Bauen steht dann, was noch fehlt und was als Nächstes zu bauen ist; passende Steine im Pack und passende Bau-Optionen sind markiert. Im Baum: gestrichelt = zu bauen, gold = jetzt baubar, grün = im Heer. Steht die Einheit schon im Heer, gilt der Eintrag einem weiteren Regiment.`,
        `<b>Bauen:</b> Eine Option unter „Jetzt möglich“ antippen baut sofort. In der Armee zwei bewährte Einheiten (★) antippen: kombinieren, wenn es ein Rezept gibt. Gegenstände kommen im Reiter „Armeelager“ auf den passenden Platz (ziehen oder erst Gegenstand, dann Platz antippen).`,
        `<b>Aufstellen:</b> Unter der Karte (am PC links daneben) steht die Heerliste mit allen Regimentern (nach Rolle geordnet, ✓ = steht auf dem Feld). Regiment antippen, dann auf die Karte tippen: Es rückt an die nächste passende Stelle im hellen Aufstellungsstreifen, und das nächste Regiment der Reserve ist gleich gewählt. Ziehen geht auch (am Handy in der Liste kurz halten). Umstellen: Regiment antippen und neue Stelle tippen; zwei aufeinander gezogen tauschen die Plätze. Ist das Feld voll, wechselt ein gewähltes Reserve-Regiment mit dem angetippten auf dem Feld. „↩ Reserve“ holt das gewählte Regiment vom Feld. Zoomen: zwei Finger, Mausrad oder die Knöpfe + − ⟲ in der Karte; gezoomt verschiebt ein Finger auf freiem Boden den Ausschnitt.`,
        `<b>Seitliche Aufstellung:</b> Bei etwa jeder dritten Schlacht liegt dein Streifen links und der des Gegners rechts. Das Gelände bleibt gleich, deine Regimenter rücken dann nach rechts vor. Die Kartenzeile zeigt „Aufstellung seitlich“.`,
        `<b>Strategie:</b> Nur mit General (Charaktere beim Bauen anwerben). Ohne ihn handelt jedes Regiment selbst, später und nur für sich; ohne gewählte Strategie kämpft der General in Schlachtreihe.`,
        /* Fehlerrunde 10.12.: Rollen-Symbole, Rückmeldung und Baukasten fehlten in den Regeln */
        ...(typeof rolLeg === 'function' ? [`<b>Rollen-Symbole:</b> Jedes Regiment zeigt seine Rolle als Zeichen – in der Heerliste, im Draft und auf der Einheitenkarte: <span class="rleg">${rolLeg()}</span>`] : []),
        `<b>Rückmeldung (✎):</b> Die kleine Marke am rechten Rand öffnet jederzeit ein Fenster für Fehler, Ideen und Sonstiges. Der Spielstand des Feldzugs wird mitgeschickt.`,
        `<b>Charakter-Baukasten:</b> Unter <b>/baukasten</b> setzt du eigene Charaktere aus Bild-Bausteinen zusammen, gibst ihnen Namen, Volk und Geschichte und reichst sie ein. Angenommene Charaktere kommen mit einem späteren Update ins Spiel.`
      ])
    ) +
    sec(
      'ziel',
      'Ziel und Ablauf',
      ul([
        endless()
          ? `Ein Feldzug hat keine feste Zahl Schlachten. Er endet mit deiner ${lives()}. Niederlage – oder mit deinem Sieg, wenn kein feindliches Heer mehr übrig ist (Leben ${livesLeft()}/${lives()}; 1, 3 oder 5 Leben stellst du in den Spieloptionen ein). Gewertet wird der Score aller Schlachten, geteilt durch die Zahl der Leben. Ab Schlacht 9 kommen große Felder. <b>Die Feinde werden stärker:</b> ab Schlacht ${AIX.from} bekommen alle KI-Heere je Schlacht mehr LP, später auch Angriff und Mut – die Kopfzeile zeigt den Stand („Feinde +n %“). Die KI kombiniert ihre Regimenter planvoll und hält eine Reserve.`
          : `Ein Feldzug hat ${NB()} Schlachten. Wer danach Platz 1 der Rangliste hält, gewinnt den Feldzug.`,
        `<b>Plaketten:</b> Die Form zeigt das Volk – Barbaren gezackt, Dunkelelfen Raute, Zwerge Achteck, Orks Wappenschild, Hochelfen Tropfen; Wesen sind rund. Hell = deine, rot = gegnerische Einheiten. Der Rand zeigt die Stufe (Bronze, Silber, Gold), kleine Zeichen unten rechts die zweite Einheit einer Kombination. Jedes Volk hat sein eigenes Lager.`,
        `<b>Heer und Feld:</b> Deine Armee ist unbegrenzt. Aufs Feld dürfen in jeder Schlacht bis zu ${FELD.max} Regimenter – für dich und jeden Gegner. Der Rest wartet in der Reserve.`,
        `Jede Runde hat drei Schritte: <b>Kaufen</b> (Draft, vor jeder zweiten Schlacht, beginnend mit der ersten), <b>Bauen</b>, <b>Aufstellen</b> (mit der Strategie des Generals) – dann folgt die Schlacht.`,
        `Jede Schlacht findet auf einem anderen Gelände statt: Nach jeder Schlacht wählst du aus zwei Schlachtfeldern das nächste. Veränderungen am Gelände (Brand, Schanzen, Wald, Lava) gelten nur für diese eine Schlacht.`,
        `<b>Spieloptionen</b> (vor dem Einzelspiel, später über ⚙ in der Volkswahl): der Name deines Heeres – er steht in der Rangliste und am Ende in der Bestenliste –, 2–${NMAX} Heere, 1, 3 oder 5 Leben, die Völker im Spiel und für jedes KI-Heer ein festes Volk oder Zufall. Ein Volk darf mehrfach antreten, auch dein eigenes. Zufall nimmt aus den Völkern im Spiel zuerst verschiedene, erst danach doppelte. Jedes KI-Heer trägt einen eigenen Namen. Du kämpfst reihum gegen jedes KI-Heer. Die übrigen KI-Heere schlagen paarweise eigene Schlachten; bei ungerader Zahl setzt eines aus. Ergebnisse zählen für die Rangliste.`,
        ...(typeof REKO !== 'undefined'
          ? [
          `<b>Rekruten</b> (Spieloption, nur im Einzelspiel): Aus – Regimenter sind vor jeder Schlacht wieder voll. Großzügig (Start ${REKO.lv[1].start}) oder Spürbar (Start ${REKO.lv[2].start}): Jedes Regiment kostet so viele Rekruten, wie es Mann hat (Wesen nichts); reicht der Vorrat nicht, steht es unterbesetzt im Heer. Von deinen Gefallenen kehrt die Hälfte verwundet zurück, die andere Hälfte ist verloren. Zu Beginn jeder Runde kommen ${REKO.inc} Rekruten dazu und füllen die Lücken (teuerste Regimenter zuerst); nach einem Sieg ${Math.round(REKO.prey * 100)} % der gefallenen Gegner, nach einer Niederlage ${REKO.loss} Freiwillige. Ein Regiment ganz ohne Mann bleibt im Lager. Die KI-Heere spielen nach denselben Regeln.`
            ]
          : []),
        `Zwischen den Schlachten zeigt die Rangliste alle Heere: Sieg 3 Punkte, Niederlage 0.`,
        `<b>Feindliche Heere scheiden aus:</b> Jedes KI-Heer hat so viele Leben wie du und verliert eines nur, wenn es gegen dich verliert (Schlachten untereinander kosten nichts). Bei 0 Leben verlässt es den Feldzug. Bleibt nur noch ein Heer übrig, ist die nächste Schlacht gegen es die <b>Endschlacht</b>: Gewinnst du sie, hast du den Feldzug gewonnen.`,
        `<b>Bilanz:</b> Nach jeder Schlacht steht in der Kartenwahl, was sich im Heer geändert hat – Regimenter und Charaktere, die gegangen oder gekommen sind, neue und verbrauchte Steine und Gegenstände, verlorene Leben.`,
        `<b>Mehrspieler:</b> Auch hier gibt es keine feste Zahl Schlachten. Wer ein Spiel anlegt, wählt 1, 3 oder 5 Leben für alle Menschen. Wer sie verloren hat, verlässt mit seinem Heer den Feldzug; die anderen spielen weiter, bis kein Mensch mehr übrig ist. Ereignisse, Rede des feindlichen Generals, ruhmreiche Regimenter, Aufträge, Helden nach Siegen, Taten, Ruf, Blutfehde, Übermut und Chronik gibt es auch hier. Ereignisse kommen nach dem Draft, damit niemand am Tisch wartet. Trifft eine Wahl den Gegner und ist er ein Mensch, wirkt sie stattdessen auf dein eigenes Heer (z. B. +3 Angriff statt „Feind fehlt“). Nur im Einzelspiel: Erzfeind, Kartenwahl nach Landschaften, besondere Schlachtfelder, Schatzkarte, Rekruten.`,
        `<b>Spielstand:</b> Das Einzelspiel speichert sich laufend im Browser – „Feldzug fortsetzen“ auf dem Startbildschirm. Je Gerät gibt es einen Feldzug. Wer während einer Schlacht schließt, macht nach der Schlacht weiter; das Ergebnis steht fest. Mehrspieler-Partien liegen auf dem Server und verfallen nach 45 Tagen ohne Zug, allein gestartete (nur du gegen KI) nach 14 Tagen.`,
        `Wetter: ${Object.values(WX)
          .map(w => `${w.n} (${w.d})`)
          .join(', ')}.`,
        `<b>Gelände:</b><ul>${Object.values(TER)
          .map(t => `<li><b>${t.n}</b> – ${t.d}</li>`)
          .join('')}</ul>`,
        `<b>Große Felder:</b> Im letzten Drittel des Feldzugs wird auf großen Karten mit doppelter Fläche gekämpft – Platz für große Heere, weite Flanken und längere Anmärsche. Mit zwei Fingern (oder dem Mausrad) heranzoomen.`,
        `<b>Landschaften:</b> ${Object.values(BION).join(', ')} – sie ändern nur das Aussehen (Bewuchs, Bäume, Wetterbild), nicht die Regeln.`,
        `<b>Armeelager:</b> Jede Armee hat genau eins, LP 20 + 5 je Runde.`
      ])
    ) +
    sec(
      'draft',
      'Draft',
      ul([
        `Vor jeder zweiten Schlacht (1, 3, 5, 7) draften alle Heere gemeinsam: du und die KI-Heere. Jeder öffnet nacheinander ${DRP} Packs mit je ${DRS} Steinen, nimmt einen und gibt das Pack weiter. So bekommt jeder ${DRP * DRS} Steine pro Draft.`,
        `Weitergabe: Pack 1 geht nach links, Pack 2 nach rechts. Der Draft zeigt bei jedem Pick, an wen du gibst und von wem du bekommst. Die Reihenfolge am Tisch: ${S && S.ai && S.fac ? ['Du', ...S.ai.map(a => a.n)].join(' → ') + ' → Du' : 'Du und die KI-Heere im Kreis'}.`,
        `Jeder Pick ist ein Stein, jede Sorte höchstens einmal je Pack. Gewaltmarsch gibt nach dem Draft ein Zusatzpack mit 3 Steinen, aus dem du einen nimmst.`,
        `Unter jedem Stein steht, was du daraus bauen kannst; grün mit ✓ heißt: der Partner liegt schon in deinem Lager.`
      ])
    ) +
    sec(
      'guete',
      'Rohstoffe und Güte',
      ul([
        `Jeder Rohstoff hat sechs Güteklassen mit eigenen Namen (z. B. Bronze – Eisen – Stahl – Damaszener – Meteoreisen – Götterstahl); Element-Steine haben drei. Die Güte einer Einheit ergibt sich aus ihren Steinen und reicht bis 10. Güte 4–6 hat eigene Namen (z. B. Silber: Mithril, Adamant, Orichalkum). <b>Bis zum ${QHI.spaet - 1}. Draft bringt der Draft höchstens Güte 3</b> – Güte 4–6 entsteht bis dahin nur durch Veredeln (drei gleiche Steine werden einer, eine Güte besser). Güte 3 ist zu Beginn sehr selten: im ersten Draft etwa ${Math.round(QHI.p0 * 100)} von 100, bis zum ${QHI.d}. Draft steigt es gleichmäßig auf etwa ${Math.round(QHI.p1 * 100)} von 100. Ab dem ${QHI.mitte}. Draft gibt es keine Steine der Güte 1 mehr, nur noch Güte 2 und ab und zu 3. <b>Ab dem ${QHI.spaet}. Draft</b> kommen nur noch hohe Steine: Rohstoffe der Güte 4–6, Element-Steine der Güte 3.`,
        `<b>Wie oft welcher Rohstoff kommt:</b> nach Bedarf in den Rezepten – ${['e', 'h', 'l'].map(k => RES[k].n).join(', ')} am häufigsten, ${['t', 'u', 'a', 'k'].map(k => RES[k].n).join(', ')} am seltensten (je etwa halb so oft).`,
        `<b>Was bessere Steine bewirken:</b> Eine gebaute Einheit bekommt die Güte <b>Stein A + Stein B − 2</b> (höchstens 10). Jeder Gütepunkt: +8 % LP; je 2 Punkte +1 Angriff; ab 4 Punkten +1 Rüstung.`,
        `<b>Seltene Einheiten:</b> Baust oder kombinierst du eine Einheit mit Güte ${RAREMIN} oder mehr, kann statt ihrer eine <b>seltene Einheit</b> ihres Volkes entstehen: bei Güte ${RAREMIN} mit ${Math.round(rareP(RAREMIN) * 100)} %, je weiterem Gütepunkt ${Math.round(RAREQ * 100)} % mehr, höchstens ${Math.round(RAREMAX * 100)} %. Darunter nie. Jedes Volk hat sechs oder sieben seltene Einheiten, jede kann nur aus bestimmten Einheiten hervorgehen (auch aus Kombinationen) und steht höchstens einmal im Heer; kommen mehrere in Frage, entscheidet der Zufall. Gelingt es, meldet ein Glückwunsch-Fenster die neue Einheit mit Werten und Fähigkeit. Es gibt vier Arten: mit <b>eigener Fähigkeit</b> (dazu +${Math.round((RUF.hp - 1) * 100)} % LP, +${RUF.atk} Angriff), mit einem <b>besseren Wert</b> (z. B. Rüstung, Angriff, LP, Tempo), mit einem <b>zusätzlichen Ausrüstungsplatz</b> (✦ Artefakt, sonst nur für Charaktere) und <b>ganz neue Einheiten</b>, die das Volk sonst nicht hat (z. B. Flieger). Man erkennt sie am violetten Rahmen mit Funkelstern. Was aus welcher Einheit werden kann, zeigt erst das Glück. <b>Eigener Strang:</b> Jede seltene Einheit öffnet einen Strang, den es nur über sie gibt: mit einer bestimmten gewöhnlichen Einheit ihres Volkes kombiniert, wird sie zu einer seltenen Einheit der Stufe 2, diese mit einer Einheit der Stufe 2 zu einer seltenen Einheit der Stufe 3 (mit Stein wie jede Stufe 3). Jede Stufe behält Gestalt und Gabe der seltenen Einheit und bekommt neue Fähigkeiten dazu. Welche Einheiten der Strang braucht, zeigt die seltene Einheit selbst; im Einheitenbaum steht er, sobald du sie einmal hattest.`,
        `Charaktere aus besseren Steinen bekommen Güte.`,
        `<b>Veredeln</b> (im Reiter „Alchemie“): Drei gleiche Steine – gleiche Sorte, gleiche Güte – werden zu einem Stein eine Güte besser, z. B. 3× ${GRN.e[1]} → ${GRN.e[2]}. Alle Rohstoffe lassen sich so bis Güte 6 veredeln.`
      ]) +
        tbl(
          ['Einheiten-Güte', 'Wirkung', 'z. B. aus'],
          [1, 2, 3, 4, 6, 8, 10].map(q => [
            q,
            qFx(q),
            q <= 2
              ? `Güte ${q + 1} + Güte 1`
              : `Güte ${Math.ceil((q + 2) / 2)} + Güte ${Math.floor((q + 2) / 2)}`
          ])
        )
    ) +
    sec(
      'bauen',
      'Bauen, Erfahrung, Kombinieren',
      ul([
        `<b>Bauen:</b> Jede Einheit hat ein Rezept aus zwei Rohstoffen (Einheitenbaum: Steine unter jeder Einheit). Die Mannzahl steht auf der Karte; nach jeder Schlacht ist das Regiment wieder voll${typeof REKO !== 'undefined' ? ' (mit der Spieloption Rekruten nur, soweit Rekruten da sind)' : ''}. Die Lebenspunkte hängen an der Mannzahl: LP = Mann × LP je Mann (schwere Truppen und Monster haben mehr LP je Mann).`,
        `<b>Erfahrung und Sterne:</b> Ein Regiment sammelt Erfahrung – je Schlacht, in der es aufgestellt ist, +${BEW.teil}, und +${BEW.ueber}, wenn es nicht aufgerieben wird; manche Ereignisse bringen mehr (Ausbilder). Sterne: <b>★ = ${BEW.ab[2]} EP</b> (etwa nach der 1. Schlacht): ${starFx(1)}; <b>★★ = ${BEW.ab[3]} EP</b> (4.): ${starFx(2)}; <b>★★★ = ${BEW.ab[4]} EP</b> (8.): ${starFx(3)}. Sterne gehen nicht verloren. Regimenter mit ★ heißen <b>bewährt</b>.`,
        `<b>Kombinieren</b> (2 verschiedene Einheiten mit Rezept → neue Einheit, Stufe 1 + 1 → 2, 2 + 2 → 3): Die neue Einheit hat eigene Werte, eine eigene Fähigkeit und den Kombi-Bonus: Stufe 2 +${CMBB[2] * 100} % LP, Stufe 3 +${CMBB[3] * 100} % LP, je +1 Angriff. Sie erbt nur Grundarten (Fernkampf, Heilung, Flug, Sicht, Lanzenwall), keine weiteren Fähigkeiten. <b>Nur mit zwei bewährten Regimentern (★)</b>; das neue Regiment beginnt ohne Stern und ohne Erfahrung. <b>Stufe 2 braucht einen Nebenstein:</b> dazu einen Rohstoff aus dem Lager, den das Volk sonst wenig nutzt (welchen, zeigen Kombinieren-Knopf, Einheitenbaum und Volks-Erklärung); er wird verbraucht, seine Güte zählt nicht. Stufe 3 braucht stattdessen einen Element-Stein.`
      ])
    ) +
    sec(
      'ausruestung',
      'Ausrüstung',
      ul([
        `<b>Plätze:</b> Ein Regiment trägt ${SLU.map(s => SLI[s] + ' ' + SLN[s]).join(', ')}; ein Charakter ${SLC.map(s => SLI[s] + ' ' + SLN[s]).join(', ')}. Manche seltenen Regimenter haben zusätzlich einen ✦ Artefakt-Platz. Jeder Gegenstand passt auf genau einen Platz. Anlegen im Reiter „Armeelager“ (ziehen oder antippen), ✕ legt zurück ins Lager.`,
        `<b>Werte in Prozent:</b> Angriff und LP von Waffe, Rüstung und Banner zählen als Anteil des Regiments – eine Waffe mit +${Math.round(GEARP.atk * 200)} % Angriff ist bei einem großen, verschmolzenen Regiment genauso viel wert wie bei einem kleinen. Rüstung, Initiative und Standhaftigkeit bleiben feste Punkte. Der Kampf rechnet mit den genauen Werten; die Karte zeigt sie gerundet. Volle Ausrüstung (Waffe, Rüstung, Banner) gewöhnlicher Güte macht ein Regiment etwa so stark wie +40 % LP, edle und legendäre etwa so stark wie ein Stern mehr.`,
        `<b>Güte</b> eines Gegenstands (2–6) verstärkt seine Werte: Güte 3 = volle Werte; Angriff und LP je Stufe ±${Math.round(GEARP.q * 100)} %, Rüstung ±${Math.round(GEARP.aq * 100)} %, alles andere ±25 %. Auch wachsende Fähigkeiten (Eile, Echo, Krit, Regeneration, Heilung, Gewitter …) und Tränke werden stärker.`,
        `<b>Fähigkeiten von Gegenständen</b> sind doppelt so stark wie angeborene (Anteile wie Ausweichen, Echo, Krit, Eile ×1,6, mit Obergrenze). Hat das Regiment dieselbe Fähigkeit schon, addieren sich die Werte, statt sich zu ersetzen.`,
        `<b>Banner, Rüstung, Waffe</b> wirken auf ihr Regiment. Man sieht sie in der Schlacht: Bannertuch am Feldzeichen, Schein der Waffe an der Front, Rüstungen färben die Figuren in ihrem Werkstoff (Metall und Kristall blitzen).`,
        `<b>Leuchtrahmen</b> um ein Regiment bedeutet: verzaubert. Farbe und Bewegung zeigen das Element – Feuer flackert, Wasser wogt langsam, Luft weht seitlich, Erde steht still und schwer, Dunkelheit glimmt nach innen, seltene Elemente pulsieren mit hellem Kern. <b>Banner und Ausrüstung</b> leuchten selbst: das Bannertuch unter dem Feldzeichen und kleine Zeichen links daneben (Gegenstand, Schwerter = Waffen, Schild = Rüstungen), jeweils in der Farbe des Stücks.`,
        `<b>Kritische Treffer:</b> Einheiten und Waffen mit „Krit“ richten mit der angegebenen Chance doppelten Schaden an (nach Abzug der Rüstung). Auf dem Feld steht dann „Kritisch!“, im Kampflog „kritisch“. Krit haben z. B. ${CRITL()}, dazu Waffen wie das Sonnenschwert und die Diamantklingen.`,
        `<b>Talisman:</b> wirkt als Aura auf alle eigenen Regimenter im Umkreis von 12 (Angriff, Rüstung, Standhaftigkeit, Initiative; LP werden zu Heilung je Zug). Ring in der Farbe des Talismans.`,
        `<b>Artefakt:</b> Werte gehen an den Charakter selbst (Held), Fähigkeiten an sein Regiment.`,
        `<b>Trank:</b> wirkt im passenden Moment von selbst – Heiltrank unter 40 % LP, Wut- und Steinhauttrank im Nahkampf bzw. beim Treffer, Eiltrank zu Beginn, Mutelixier bei einer verpatzten Mutprobe. Zauber kommen aus dem Reiter Magie (siehe Magie). <b>Wie oft:</b> nach Güte der Kräuter – Güte 1–3 einmal je Schlacht, 4–5 zweimal, 6 dreimal (mit ${typeof KZ !== 'undefined' ? KZ.cd : 6} s Pause dazwischen). Der Kampflog meldet jeden Einsatz.`,
        typeof KZS !== 'undefined'
          ? `<b>Tränke der Kräuter:</b> Welcher Trank aus den Kräutern wird, bestimmen die Element-Steine. <b>Ein seltener Stein</b> mit eigenem Trank gibt seine Wirkung (der stärkste zählt): ${Object.entries(KZ.rare).map(([e, k]) => `${EL[e].n} – ${KZS[k].n}`).join(', ')}. <b>Sonst ein Paar</b> verschiedener Grundsteine (die zwei stärksten): ${Object.entries(KZ.pair).map(([p, k]) => `${EL[p[0]].n} + ${EL[p[1]].n} – ${KZS[k].n}`).join(', ')}. <b>Sonst</b> der Trank des stärksten Grundsteins (Wasser Heiltrank, Luft Eiltrank, Feuer Wuttrank, Erde Steinhaut, Dunkelheit ${KZS.standhaft.n}). Die genaue Wirkung steht am Gegenstand. Das Bild zeigt die Gestalt – Trank, Gift oder Krug –, und danach heißt der Gegenstand auch.`
          : ''
      ])
    ) +
    sec(
      'alchemie',
      'Alchemie',
      ul([
        `<b>Schmieden:</b> ein Werkstoff und Element-Steine. Der Werkstoff bestimmt die Form – ${FORMK.map(k => `${RES[k].n} → ${SLN[FORGE.form[k].sl]}`).join(', ')} – und seine Güte, wie viele Element-Steine hineinpassen (Güte 1 = ein Platz … höchstens ${FORGE.slots}).`,
        `<b>Grundsteine geben Werte</b>, je Stein der Güte 1: ${RES.F.n} +${Math.round(FORGE.base.f.v.atk * 100)} % Angriff, ${RES.I.n} +${Math.round(FORGE.base.i.v.hp * 100)} % LP, ${RES.R.n} +${String(FORGE.base.r.v.arm).replace('.', ',')} Rüstung, ${RES.B.n} +${String(FORGE.base.b.v.ini).replace('.', ',')} Initiative und +${Math.round(FORGE.base.b.v.spd * 100)} % Tempo, ${RES.D.n} +${FORGE.base.d.v.ld} Standhaftigkeit und +${Math.round(FORGE.base.d.v.atk * 100)} % Angriff. Die Güte zählt stark: Ein Stein der Güte 1 gibt ${String(FORGE.qb[0]).replace('.', ',')} Basis, Güte 2 ${FORGE.qb[1]}, Güte 3 ${String(FORGE.qb[2]).replace('.', ',')}, Güte 4 ${String(FORGE.qb[3]).replace('.', ',')}, Güte 5 ${String(FORGE.qb[4]).replace('.', ',')} (die Werte oben × Basis). Der Werkstoff selbst zählt wie ein Stein auf den Hauptwert seiner Form (Waffe Angriff, Rüstung LP, Banner Standhaftigkeit).`,
        `<b>Seltene Steine geben Fähigkeiten</b> und sind immer stärker als Grundsteine: Jeder zählt zusätzlich ${FORGE.qr.map(v => String(v).replace('.', ',')).join(' / ')} Basis (Güte 1–5) auf den Hauptwert der Form (Waffe Angriff, Rüstung LP, Banner Standhaftigkeit, Talisman Angriffs-Aura). Im Talisman wirkt ihre Fähigkeit auf das Regiment des Trägers. Die Fähigkeit wird stärker mit der Güte (gleiche zählen zusammen, höchstens Stufe 5): Licht Lichtschild, Blitz Blitzkette, Leben Regeneration, Tod Hetzjagd, Geist Grauen, Tiefe Tiefendruck, Leere Leerenschlund, Zeit Echo und Eile, Blut Lebensraub.`,
        `<b>Gesamtgüte</b> = Summe der Element-Steine (je höchstens 5, seltene doppelt), 1–25; je höher, desto größer der Aufschlag auf alle Werte (bis +${Math.round((25 / FORGE.gdiv) * 100)} %) und desto seltener das Ergebnis (bis 5 Gewöhnlich, 6–9 Ungewöhnlich, 10–14 Selten, 15–19 Episch, ab 20 Legendär). <b>Güte 6</b> eines Steins oder Werkstoffs gibt zusätzlich eine Sonderfähigkeit (z. B. Feuer: Brand, Kristall: Krit), zählt aber nur 5.`,
        `<b>Steinpaare:</b> Zwei verschiedene Grundsteine im selben Gegenstand ergeben eine Fähigkeit – beim Schmieden wählst du eine von drei (die Vorschau zeigt, was entsteht, bevor etwas verbraucht wird). Bei mehr Sorten zählen die zwei stärksten Grundsteine; die Stärke richtet sich nach dem schwächeren der beiden (höchstens Güte ${PAARQ}). ${typeof PAAR !== 'undefined' ? Object.entries(PAAR).map(([k, L]) => `${paarName(k)}: ${L.map(o => o.n).join(', ')}`).join(' · ') : ''}. Kräuter haben keine Paar-Fähigkeit.`,
        `<b>Artefakte entstehen nur aus Rezepten</b> – ${SECRET.length} ganz bestimmte Mischungen: ein Werkstoff und genau diese Element-Steine, Reihenfolge egal. Ist jeder Stein mindestens Güte ${SECQ}, entsteht immer das Artefakt mit eigenem Namen, eigenen Fähigkeiten und ${Math.round((SECF - 1) * 100)} % stärkeren Werten (Talismane: Aura ×${String(SECAURA).replace('.', ',')}); sonst glühen die Steine nur auf und der Gegenstand wird wie gewohnt geschmiedet. Die Rezepte stehen nirgends – man findet sie durch Ausprobieren. Arkan ist kein Werkstoff der Schmiede: Er gehört der Magie (Elementarwesen ruft dort ein Bannstein). Werkstoff auf Güte 6: Kristall Krit, Stein halber Fernkampfschaden, Silber Standarte, Knochen doppelte Aura, Kräuter doppelt starker Trank.`,
        `<b>Der erste Stein bestimmt die Fassung:</b> Ein Werkstoff sitzt groß darin und öffnet so viele Plätze für Element-Steine, wie seine Güte hergibt – mehr passen nicht hinein. Liegt zuerst ein Element-Stein darin, passen nur noch Element-Steine (zum Veredeln); zum Schmieden erst den Werkstoff einsetzen.`,
        `<b>Element-Steine allein</b> ergeben nichts – sie brauchen einen Werkstoff. <b>Verbinden lässt sich nur ein Werkstoff mit mindestens einem Element-Stein</b>; mehrere Werkstoffe zusammen ergeben nichts. Drei gleiche Steine lassen sich veredeln. Die Reihenfolge ist egal.`,
        `<b>Edle Werkstoffe</b> (Güte 4–6): ${GQ6.map(k => `${RES[k].n}: ${GRN[k].slice(3, 6).join(', ')}`).join(' · ')}. Sie öffnen mehr Plätze in der Schmiede; Güte 6 gibt der Form eine Sonderfähigkeit.`,
        `<b>Veredeln:</b> Drei gleiche Steine (gleiche Sorte, gleiche Güte) in den Fassungen werden immer veredelt, nie kombiniert – heraus kommt ein Stein eine Güte besser. Erst auf der höchsten Güte lassen sie sich wieder kombinieren. Element-Steine bis Güte 3 mit eigenen Namen (${ESK.map(k => `${RES[k].n} → ${ELQN[k].join(' → ')}`).join(' · ')}); auch seltene. Ein veredelter Element-Stein zählt je Güte über 1 einen Punkt mehr für die Güte des Ergebnisses – gleiche Rezepte, stärkeres Ergebnis. Rohstoffe: siehe Rohstoffe und Güte.`,
        `<b>Eigene Namen:</b> Geschmiedetes heißt nach Form und Güte des Werkstoffs (${FORGE.form.s.fn.map(x => x[0]).join(', ')}); die zwei stärksten Element-Steine geben Beiwort und Beinamen: ${nameMod('Kettenhemden', 'pl', ['f', 'i'])}.`,
        `<b>Seltenheit</b> eines geschmiedeten Gegenstands folgt seiner Gesamtgüte (bis 5 ${RAR[0].n}, 6–9 ${RAR[1].n}, 10–14 ${RAR[2].n}, 15–19 ${RAR[3].n}, ab 20 ${RAR[4].n}; Artefakte eine Stufe höher). Sie zeigt nur an, wie stark er ist – ein farbiger Ring um den Gegenstand und ein Schild neben dem Namen.`,
        `Waffen und Rüstungen der Regimenter heißen in der Mehrzahl (ein ganzes Regiment trägt sie): Kurzschwerter, Kettenhemden, Drachenharnische …`
      ])
    ) +
    /* Reiter Magie (18-magie.js, 42-magie.js, seit 12.12.) */
    (typeof MAGIE !== 'undefined'
      ? sec(
          'magie',
          'Magie',
          ul([
            `<b>Bannkreis:</b> Ein Arkan liegt in der Mitte, Element-Steine im Kreis darum. Die Güte des Arkans gibt die Plätze (Güte 1 = ein Platz … höchstens ${MAGIE.slots}). <b>Spruch schreiben</b> ergibt eine ${MGART.s}, <b>Wesen rufen</b> einen ${MGART.r}. Steine und Arkan sind danach verbraucht.`,
            `<b>Die genaue Mischung zählt:</b> welche Steine liegen und wie viele von jeder Sorte, nicht die Reihenfolge. Der häufigste Stein bestimmt die Wirkung, der zweite gibt eine Beiwirkung dazu, die Zahl der Steine die Größe – ein Stein trifft ein Ziel, mehr Steine einen größeren Kreis. Bei Gleichstand führt der seltene Stein. Bessere Steine machen den Spruch stärker.`,
            `<b>Meistersprüche:</b> ${Object.keys(MEISTER).length} ganz bestimmte Mischungen ergeben Sprüche mit eigenem Namen und eigener Wirkung, eine Seltenheit höher. Sie stehen nirgends.`,
            `<b>Fehlschlag:</b> ${MAGIE.gegen.map(p => `${EL[p[0]].n} und ${EL[p[1]].n}`).join(', ')} stoßen sich ab. Liegen beide im Kreis, verpufft alles – nur Meistersprüche halten solche Steine zusammen. Beim Rufen antwortet ein Wesen nur auf einen einzelnen Stein (jedes Element hat sein Wesen, auch die seltenen: ${['l', 'z', 'y', 'x', 'g', 't', 'v', 'c', 'a'].map(e => (CREC[e + '2'] ? `${EL[e].n} ${U[CREC[e + '2']].n}` : '')).filter(Boolean).join(', ')}) oder auf die Steine seines Rezepts; sonst verpufft der Ruf. Der Kreis merkt sich jede Mischung, ob gelungen oder nicht, und nennt sie beim nächsten Mal vorher.`,
            `<b>In der Schlacht:</b> Eine ${MGART.s} wirkt ab Sekunde ${MAGIE.start} von selbst auf Feinde in ${MAGIE.reich} Schritt – mehrmals je Schlacht: ${[1, 2, 4, 6].map(q => `Arkan-Güte ${q} ${MAGIE.wurf(q)}-mal`).join(', ')}, mit ${MAGIE.cd} s Pause dazwischen (große Sprüche etwas länger). Ein ${MGART.r} ruft ab Sekunde ${MAGIE.ruf} sein Wesen neben den Magier; es kämpft diese Schlacht mit und geht danach wieder. Spruchrollen und Bannsteine werden nicht verbraucht: Sie bleiben am Magier und wirken in jeder Schlacht neu. Auch die KI-Heere rüsten ihre Magier so aus.`,
            `<b>Nur Magier</b> tragen Spruchrollen und Bannsteine: Charaktere der Klasse Magier und Regimenter mit der Rolle Magier. Sie haben dafür den Platz ✶ Zauber.`
          ])
        )
      : '') +
    sec(
      'voelker',
      'Völker und Element-Steine',
      ul([
        `Element-Steine (${ESK.map(k => RES[k].n).join(', ')} und selten weitere) werden in der Alchemie kombiniert – bei allen Völkern gleich (siehe Alchemie).`,
        `<b>Kombinationen</b> sind mehr als ihre Eltern: Stufe 2 bekommt +${CMBB[2] * 100} % LP und +${CMBA[2]} Angriff, Stufe 3 +${CMBB[3] * 100} % LP und +${CMBA[3]} Angriff. Eine Kombination ist etwa so stark wie ihre beiden Eltern zusammen, braucht aber nur einen Platz auf dem Feld.`,
        ...FK.map(f => `<b>${FAC[f].n}</b>: ${FAC[f].d}`),
        /* Volksregeln der neuen Völker: gegliederte Erklärung (19-volk-hilfe.js), sonst der Regeltext des Volkes */
        ...Object.keys(VOLK).map(f => (VHELP[f] ? `<b>${FAC[f].n}</b>${volkHelpHTML(f)}` : VOLK[f].rules)).filter(Boolean)
      ])
    ) +
    sec(
      'chars',
      'Charaktere',
      ul([
        `Angeworben im Fenster „Charaktere“ aus genau zwei Rohstoffen (dem Rezept, keine Elementsteine) – mindestens einer davon ist ein seltenerer: ${['t', 'u', 'a', 'k', 's'].map(k => RES[k].n).join(', ')}. Jeder Charakter kommt gleich voll ausgebildet (Werte der früheren Stufe ${CHLV}); Stufen und Befördern gibt es nicht mehr.`,
        `<b>Güte:</b> Summe der Güten beider Steine − 2 (0–10). Jeder Gütepunkt stärkt die Wirkung auf das Regiment um ${Math.round(CHQ.p * 100)} %. Die KI-Heere bekommen ihre Charaktere mit einer Güte, die mit der Runde steigt.`,
        `Ein Charakter schließt sich einem Regiment an: Er gibt Werte und eine Fähigkeit, +Rang auf Disziplin und Standhaftigkeit und führt Regimenter in seinem Befehlsradius. Der General bestimmt die Strategie des Heeres.`,
        `<b>Befehlskette:</b> Die Aura des Generals (+Angriff im Umkreis von 12, +1 auf Mutproben im Umkreis von 15) reicht weiter über Regimenter mit <b>Unteroffizier</b>: Jedes solche Regiment, das höchstens ${KETTE.r} Schritt neben dem General oder einem anderen Glied der Kette steht, gibt sie an seine Nachbarn weiter. Einen Unteroffizier hat jedes Regiment mit Charakter; fest eingebaut haben ihn schweres Fußvolk und die Fahnenkompanie (Einheitenkarte: „Unteroffizier“). Glieder der Kette zeigen den Aura-Ring.`,
        `<b>Feldhauptmann:</b> Jedes Heer hat von Anfang an einen kostenlosen, einfachen General (${FK.map(f => CHR[freeGenOf(f)].n + ' ' + (FAC[f].gn || 'der ' + FAC[f].n)).join(', ')}). Er führt wie ein General (Befehlsradius ${CMDR[3]}, Strategien), im Stab vom Lager aus oder in einem Regiment, gibt aber keine Werte, nur +1 auf Disziplin und Standhaftigkeit, hat keine Ausrüstungsplätze und wird nicht befördert. Als Held kämpft er wie ein Rang-1-Charakter. Wer einen General anwirbt, löst ihn ab; auch die KI-Heere führen so, bis sie einen General haben.`,
        `<b>Held im Regiment:</b> Der Charakter kämpft vorn mit – eigene LP (8 + 8 × Rang × ${CHLV}) und Angriff (1 + Rang × ${CHLV}), dazu die Werte seines Artefakts. Er fängt ein Viertel des Schadens seines Regiments ab. Fällt er, entfallen seine Boni (Kampflog: „Held gefallen“). In der Seitenleiste: ♛, auf dem Feld: goldener Ring.`,
        `<b>Elementar-Charaktere</b> sind zurzeit nicht zu bekommen (sie kamen aus der alten Alchemie). Sie gleichen keinem anderen Charakter: Jeder wirkt aus seinem Regiment heraus einen starken Schlachtfeldzauber (Abklingzeit 8–15 s, Stärke × ${CHLV}).`,
        `Magische Regimenter (Zauberer, Beschwörer, Priesterinnen und alle Elementarwesen) verschießen leuchtende Zaubergeschosse in der Farbe ihrer Magie.`
      ]) +
        tbl(
          ['Volk', 'Rang 1', 'Rang 2', 'Rang 3'],
          FK.map(f => [
            FAC[f].n,
            ...[1, 2, 3].map(r =>
              Object.values(CHR)
                .filter(C => C.fac === f && C.rk === r && !C.free)
                .map(
                  C => `${C.n} (${C.need.map(k => RES[k].n).join(' + ')}: ${chTxt({ c: Object.keys(CHR).find(k => CHR[k] === C), q: 0 })})`
                )
                .join('<br>')
            )
          ])
        )
    ) +
    (typeof heroRules === 'function' ? sec('helden', 'Helden und besondere Schlachtfelder', heroRules(ul)) : '') +
    (typeof evRules === 'function' ? sec('ereignisse', 'Ereignisse zwischen den Schlachten', evRules(ul)) : '') +
    (typeof foeRules === 'function' ? sec('general', 'Der feindliche General', foeRules(ul)) : '') +
    (typeof bioRules === 'function' ? sec('landschaft', 'Landschaften auf dem Feldzug', bioRules(ul)) : '') +
    (typeof glRules === 'function' ? sec('ruhm', 'Ruhm, Narben und Erzfeind', glRules(ul)) : '') +
    /* Das Spiel reagiert auf dich (claude/reaktionen.md) */
    (typeof rufRules === 'function'
      ? sec('reaktion', 'Das Spiel reagiert auf dich', ul([rufRules(), folRules(), tatRules(), konRules(), spRules(), marRules(), chronRules(), ...(typeof REAKX !== 'undefined' ? REAKX.map(f => f()) : [])]))
      : '') +
    (typeof trRules === 'function' ? sec('schatz', 'Schatzkarte und Artefakt-Sätze', trRules(ul)) : '') +
    (typeof bxRules === 'function' ? sec('beute', 'Beute je Schlachtfeld', bxRules(ul)) : '') +
    (typeof mkRules === 'function' ? sec('erfahrung', 'Erfahrung und Merkmale', mkRules(ul)) : '') +
    (typeof neuRules === 'function' && typeof NEUQ !== 'undefined' ? sec('neutral', 'Neutrale Heere', neuRules(ul)) : '') +
    (typeof bossRules === 'function' ? sec('boss', 'Boss-Schlachten', bossRules(ul)) : '') +
    (typeof lgRules === 'function' && lgReady ? sec('lager', 'Das Lager wächst', lgRules(ul)) : '') +
    (typeof qRules === 'function' ? sec('auftraege', 'Heldenaufträge', qRules(ul)) : '') +
    sec(
      'befehle',
      'Aufstellen und Strategie',
      ul([
        `Aufstellen im hellen Streifen vor deinem Lager: Regiment in der Heerliste antippen und auf die Karte tippen (es rastet an der nächsten passenden Stelle ein) oder hinziehen. Charaktere und Gegenstände unter der Karte auf ein Regiment ziehen (ein Gegenstand kommt auf seinen Platz).`,
        `<b>👁 Kundschafter</b> (Zeichen 👁 an der Einheit – vor allem leichte Reiterei) dürfen ${SCOUT_Y} Schritt weiter vorn stehen, im Vorfeld bis zur gepunkteten Linie „Kundschafter“. So besetzen sie früh einen Hügel, Wald oder eine Furt. Auch die KI schiebt ihre Kundschafter ins Vorfeld, soweit dort Platz ist.`,
        ...(typeof aufkRegel === 'function' ? [aufkRegel()] : []),
        `<b>Formationen</b> stehen fest im Profil jeder Einheit: ${Object.keys(FM).map(k => `<b>${FM[k].n}</b> – ${FM[k].d}`).join(' ')}`,
        `<b>Schlachtplan:</b> Steht dein General auf dem Feld, wählst du eine Strategie. Das Fenster <b>empfiehlt</b> bis zu drei, die zu deinen aufgestellten Regimentern passen, und sagt warum; unpassende tragen einen Hinweis, was fehlt. Ein kleines Schaubild auf jeder Karte erklärt die Strategie. Die Wahl stellt deine Regimenter nicht um – die Aufstellung bleibt deine. Die Karte zeigt den Plan: Pfeil = Angriff, Bogen = Flanke, Balken = halten, kurzer Pfeil = langsam nach, gestrichelt = schießen – dazu die Aufgabe unter jedem Regiment.`,
        `<b>Woran du den Plan in der Schlacht erkennst:</b> Jedes Regiment trägt das Zeichen seiner Aufgabe am Feldzeichen (⚔ Linie, » Durchbruch, ↷ Flanke, ■ hält, … wartet ab, ◎ schießt, › rückt langsam nach, ? ohne Befehl). Die Seitenleiste nennt die Aufgabe, das Kampflog meldet neue Befehle und „die Flanke steht“. Nach der Schlacht steht im Ergebnis, wie viele Regimenter ihren Befehl ausgeführt haben.`,
        `<b>Der General führt das ganze Heer</b>, egal wie weit ein Regiment entfernt steht. ${
          BEFK.on
            ? `Seine Befehle laufen über die <b>Befehlskette</b>: Offiziere (Regimenter mit Charakter) und Regimenter mit Unteroffizier, die in der Kette am General hängen, lesen seine Signale und haben den Befehl rasch. Jeder Offizier ruft ihn den Regimentern in seinem Befehlsradius zu. Wer weder im Radius des Generals noch bei einem Offizier steht, wartet auf einen Melder – das dauert etwa dreimal so lange. `
            : ''
        }Seine Stufe schaltet keine Strategien frei, sie macht ihn schneller: Befehle kommen rascher an, und er steuert alle 6,5 / 5 / 3,5 Sekunden nach. ${
          BEFK.on
            ? `Fällt der General, übernimmt der ranghöchste Offizier (Rang, dann Stufe) und plant nach ${BEFK.uebergabe} Sekunden mit seiner eigenen Stufe weiter; er hält auch die Kette zusammen, gibt aber keine Aura. Erst wenn kein Offizier mehr lebt, gelten die letzten Befehle weiter.`
            : 'Fällt der General, gelten die letzten Befehle weiter.'
        } <b>Halten heißt nicht zusehen:</b> Wer hält oder abwartet, greift ein, sobald ein Nachbar im Nahkampf steht oder der Feind ${HOLD_T} Sekunden lang nicht gekommen ist.`,
        ...(typeof GKI !== 'undefined' && GKI.on
          ? [
              `<b>Der General liest die Lage</b> (nur was seine Seite sieht): Hat er genug Fußvolk, hält er ein Regiment zurück (◇ Reserve, ab ${GKI.res[1]} Nahkämpfern zwei) – es folgt hinter der Mitte. Unterliegt ein eigenes Regiment im Nahkampf, schickt er die Reserve oder einen freien Nachbarn in die Flanke des Gegners (↷ eilt zu Hilfe); dauert der Nahkampf ${GKI.spaet} Sekunden, wirft er die Reserve ins größte Gefecht. Halten feindliche Reiter oder Ungeheuer frei auf seine Schützen, Geschütze oder Heiler zu, stellt sich ein Regiment dazwischen, das ihnen gewachsen ist (■ fängt ab). Vor dem Zusammenstoß verlegt er die Spuren seines Fußvolks (bis ${GKI.paarMax} Schritt seitwärts), damit starke Blöcke auf schwache treffen und keiner allein in die Elite des Feindes läuft. Schießt der Feind deutlich stärker, gibt er Halten und Abwarten auf und greift an. Neue Lagen beantwortet er nach kurzer Bedenkzeit (bessere Generäle schneller).`
            ]
          : []),
        `<b>Die Strategien</b> (statt Befehlen an einzelne Regimenter): ${Object.values(STRAT)
          .filter(f => !f.fac)
          .map(f => `<b>${f.n}</b> – ${f.d} <i>Voraussetzung: ${f.fit({ n: 0, melee: 0, foot: 0, cav: 0, rng: 0 }).ok ? 'keine' : f.fit({ n: 0, melee: 0, foot: 0, cav: 0, rng: 0 }).why}.</i>`)
          .join(' ')}`,
        `<b>Strategien der Völker:</b> Jedes Volk hat dazu zwei eigene, die nur sein General befehlen kann. ${Object.values(STRAT)
          .filter(f => f.fac)
          .map(f => `<b>${f.n}</b> (${FAC[f.fac] ? FAC[f.fac].n : f.fac}) – ${f.d} <i>Voraussetzung: ${f.fit(svRoles([])).why}.</i>`)
          .join(' ')} Regimenter mit der Aufgabe <b>⇢ wartet auf den Einbruch</b> bleiben hinter der Front, bis ein eigenes Regiment im Nahkampf steht (spätestens nach ${SVX.welleT} s), und fallen dann über den gebundenen Feind her.`,
        `<b>Magier</b> handeln nach ihrem Spruch, bei jeder Strategie: Mit einem Spruch gegen Feinde <b>✶ zaubern sie aus der zweiten Reihe</b> – sie gehen bis knapp in Reichweite heran und weichen zurück, wenn der Feind zu nah kommt. Mit Heil- oder Stärkungszaubern <b>✚ stärken sie die eigenen Reihen</b>, mit einem Bannstein <b>rufen sie ein Wesen</b>; beide bleiben hinter der eigenen Front. Steht ein Feind direkt vor ihnen, wehren sie sich.`
      ])
    ) +
    sec(
      'schlacht',
      'Schlacht',
      ul([
        `<b>Ablauf:</b> Echtzeit, höchstens 300 s (oder bis 25 s lang niemand mehr Schaden nimmt). Die Schlacht endet, wenn eine Armee gebrochen oder vernichtet ist; fällt ein Lager, verliert seine Armee ${LAGERFALL.mor} Moral, gekämpft wird weiter – die Lage ihrer Regimenter ist damit verraten, und die Gegner jagen die Überlebenden (außer Geschützen und Regimentern mit „Halten“); sonst entscheidet die verbliebene Kampfkraft. Unentschieden gibt es nicht: Bei Gleichstand zählt der angerichtete Schaden, dann die Moral. Ohne eigene Einheiten ergibt sich das Lager.`,
        `<b>Bewegung:</b> Regimenter laufen auf den nächsten Feind zu, den ihre Seite sieht; das feindliche Lager kennen sie erst, wenn jemand es gesehen hat (sonst rücken sie vor). Zu tiefes Wasser umgehen sie über Furten oder Brücken (Flüsse mit Furten haben meist eine Steinbrücke nahe der Kartenmitte, so breit wie ein Regiment); im Wasser und auf Umwegen ziehen sie sich zur Marschkolonne zusammen. Auf dem Weg halten sie Abstand vom Ufer und von Hindernissen und planen den Umweg für die ganze Breite des Blocks. Kommt ein Regiment am Wasser oder an einem Hindernis nicht weiter, wird es schmal (Kolonne; nicht, wenn ein Feind näher als ${BEWX.kolFeind} Schritt ist), nach 2 s darf sein Rand kurz nass werden, nach ${BEWX.backT} s weicht es ein paar Schritte zurück und sucht einen neuen Weg.`,
        `<b>Schlachtlinie:</b> Fußvolk der Linie (auch Schildwall und Speere) marschiert geradeaus in seiner Spur aus der Aufstellung und schwenkt erst ${LANE.near} Schritt vor dem Feind auf sein Ziel ein. Dann greift es den Gegner auf seiner Höhe an – Block auf Block. Wer vorn liegt, wartet; wer zurückliegt, holt auf. Flankenbefehle gehen vor. <b>Front halten:</b> Liegt das Ziel schräg vorn, schwenkt der Block nicht, sondern rückt ausgerichtet vor und zieht seitwärts nach; steht er, richtet er sich wieder zum Feind aus. Ragt ein Regiment über den Flügel des Gegners hinaus, umfasst es erst, wenn der äußere Gegner im Nahkampf gebunden ist. <b>Gemeinsamer Vormarsch:</b> Marschiert die Hälfte der Linie, gehen auch Regimenter mit Haltebefehl mit (nicht bei Fester Stellung und Schiefer Schlachtordnung). Die KI stellt immer als Schlachtreihe auf: Fußvolk vorn, Reiterei an den Flügeln, Schützen dahinter.`,
        `<b>Drehen:</b> Ein Regiment schwenkt um seine vordere Ecke; die äußere Ecke läuft dabei je nach <b>Disziplin</b> (1–10) mit 22 bis 80 % des Höchsttempos – undisziplinierte Blöcke schwenken sehr träge. Auf der Stelle dreht es noch langsamer. Eine Wende um 90° oder 180° geht schneller (1–2,5 s, je nach Disziplin): Bei 180° bleibt die Front, bei 90° wird die Flanke zur Front und das Regiment steht als schmale, tiefe Kolonne. Zurück in die Linie formt es im Stand um (etwa 2–6 s), sobald ein Feind näher als ${TURN.near} Schritt ist oder keine Kolonne mehr gebraucht wird. Eine 90°-Wende macht nur ein stehendes Regiment, im Marsch schwenkt es; nahe am Feind gibt es sie nur im Nahkampf. Gewendet wird erst, wenn die neue Richtung ${BEWX.drehHalt} s lang gefragt ist, und eine 90°-Wende nur bei einem Ziel weiter als ${BEWX.qZiel} Schritt; eine Kolonne aus einer Wende bleibt mindestens ${BEWX.qHalt} s stehen, bevor sie zurück in die Linie formt. Beim Wenden um 180° dreht sich der Block sichtbar über die ganze Zeit; bei einer 90°-Wende bleiben die Männer an ihrem Platz und drehen sich auf der Stelle. Formt ein Regiment um (mehr oder weniger Glieder, andere Formation), laufen die Männer in ihrem Marschtempo an die neue Stelle; der Wechsel zwischen Linie und Marschkolonne dauert darum so lange, wie die äußeren Männer laufen müssen (höchstens ${BEWX.umMax} s), und das Regiment ist so lange wehrlos wie bei einer Wende. <i>Horden</i> und <i>leichte Reiterei</i> bilden keine Marschkolonne und brauchen keine Umformzeit – sie quetschen sich als Masse durch Engstellen und Furten. <i>Karrees</i> marschieren in jede Richtung, ohne sich zu drehen; sie drehen sich nur im Nahkampf, und dann in Vierteldrehungen zum Gegner, und lösen sich nur auf, um durch enges Gelände (Wasser, Hindernisse) zu kommen. Im Nahkampf schwenkt ein Regiment erst zu einem Gegner an Flanke oder Rücken um, wenn vorn eine knappe Sekunde lang niemand mehr steht, und frühestens ${BEWX.nahCd} s nach dem letzten Umschwenken; große Drehungen dauern länger (höchstens etwa 57° je Sekunde). Soll ein Regiment der Linie zurück in die Reihe, wartet es, bis die Linie herankommt (außer ein Feind ist nah); andere kurze Wege nach hinten (bis ${BEWX.rueckMax} Schritt, nicht zu einem Feind) gehen Regimenter rückwärts, mit Blick nach vorn, statt kehrtzumachen. Reiterei, Tiere und Flieger wenden und formen viermal so schnell um.`,
        SICHT.on
          ? `<b>Sicht:</b> Jedes Regiment sieht rundum und unbegrenzt weit; was ein Regiment sieht, sieht das ganze Heer. Hügel, Wald, Dörfer, Ruinen und andere Regimenter verdecken, was dahinter steht – außer man ragt darüber: Wer auf dem Hügel steht, sieht über Regimenter hinweg, Reiter und Kolosse ragen über Fußvolk, Flieger sehen alles und sind immer zu sehen. Wer im Wald oder Dorf steht, ist erst aus 8 Schritt zu sehen (Schattenläufer 3), im Kornfeld ab 15; Dunkelheit verbirgt bis auf 15 Schritt. Jeder Punkt Sicht über 2 sieht ${SICHT.spaeher} Schritt weiter ins Versteck. Bei Nebel reicht die Sicht nur so weit wie die Sichtweite des Regiments.`
          : `<b>Sicht:</b> ein Kegel nach vorn (90°) mit der Sichtweite des Regiments, dazu 8 Schritt rundum; das Lager sieht rundum. Artillerie sieht mindestens so weit, wie sie schießt. Wald verbirgt (Schattenläufer bis auf 3 Schritt), Dunkelheit verbirgt bis auf 15 Schritt, Hügel verdecken, was dahinter liegt, und erhöhen die eigene Sicht.`,
        `<b>Munition:</b> Bogen und Armbrust 28 Schuss, Büchsen, Kanonen und Plänkler 20, Geschütze 18 je Schlacht (Salven zählen als ein Schuss). Danach gehen Schützen auf den nächsten Feind los und kämpfen im Nahkampf (berittene Schützen als Reiterei; nicht bei „Halten“ oder Moral unter 25); reine Fernkämpfer ziehen sich zum Lager zurück, Geschütze bleiben Geschütze. Wer nur im Anmarsch feuert, hat ${APF.am} Schuss.`,
        `<b>Rollen:</b> Jede Einheit hat eine feste Rolle (steht oben auf der Einheitenkarte) – nach ihrem Namen, nicht nach den Einheiten, aus denen sie entstanden ist. ${Object.values(RL).map(r => `<i>${r.n}</i> ${r.d}`).join('; ')}. <b>Feuer im Anmarsch:</b> Reiterei, Linie, Horden und Flieger mit Fernwaffe schießen, ohne anzuhalten, und kämpfen dann im Nahkampf; ein Karree schießt aus der Stellung und weicht nicht. <b>Heilung nebenbei:</b> Kämpfer mit Heilung heilen alle ${HEALSIDE.t} s einen Verbündeten, ohne einen Schlag auszulassen.`,
        `<b>Befehle:</b> Sobald neue Feinde sichtbar werden, verteilt der General Aufgaben nach Rolle: Linie bindet die feindliche Linie, Speere stellen sich der Reiterei, Reiterei jagt Schützen und Gerät oder greift in die Flanke (nie frontal in Speere), Schützen halten Feuerstellung, Gerät bleibt zurück, Plänkler gehen auf feindliche Schützen. Höchstens zwei Regimenter auf dasselbe Ziel. Befehle erreichen nur Regimenter im Befehlsradius: General 30, Held 20, Unteroffizier 15 Schritt (+5 je Stufe); ein Regiment mit eigenem Charakter ist immer in Befehlsweite. Ein General ohne Regiment führt vom Lager aus.`,
        `<b>Bewegliche Truppen</b> (Reiterei, Tiere, Flieger) formieren in einem Viertel der Zeit um und haben +2 Standhaftigkeit.`,
        `<b>Überflug:</b> Flieger ziehen über Regimenter am Boden hinweg – eigene und feindliche halten sie nicht auf. Sie stürzen sich auf Schützen, Geschütze und ihr Befehlsziel; gibt es davon keine mehr, greifen sie an, worauf sie treffen. Ein Regiment, über das ein Flieger nur hinwegzieht, wird nicht gebunden. Gelandet (im Nahkampf) ist ein Flieger ein Regiment wie jedes andere; Flieger untereinander weichen sich aus.`,
        `<b>Reiterei</b> rückt im Schritt der eigenen Front vor (knapp dahinter) und reitet erst im richtigen Moment los: <i>Keile</i> (schwere Reiterei in Keil-Formation) suchen eine freie Gasse zwischen den eigenen Blöcken und reiten kurz vor dem Zusammenstoß der Linien (${RTX.keilGo} Schritt) frontal in den Block gegenüber – Speere und Karree meiden sie, solange es ein anderes Ziel gibt. Übrige <i>schwere Reiterei</i> stürmt die schwächste Stelle, sobald dort gekämpft wird oder sie nah genug ist. <i>Leichte Reiterei</i> zieht an den Flügel, über das Ende der feindlichen Linie hinaus, und fällt Schützen und Geschützen oder dem gebundenen Flügelmann in Flanke und Rücken. Ein Ansturm wird ${RTX.sturmT} s lang durchgezogen.`,
        `<b>Jäger</b> (Hetzjagd) lauern am Flügel, bis ein Gegner gebunden, angeschlagen oder allein ist – aber nicht endlos: Nach 8 s greifen sie Schützen und Geschütze an, nach 25 s auch frische Blöcke, unter Beschuss sofort.`,
        `<b>Kein Sieg durch Abwarten:</b> Fällt 22 s lang nirgends ein Schlag – weil Reiterei lauert, Flügel warten oder beide Heere ihre Stellung halten –, rücken alle Regimenter außer den Leibwachen auf den Feind vor.`,
        `<b>Ohne Befehl</b> (kein General oder außer Reichweite) handelt ein Regiment selbst: Es wählt nur alle 2,5 s ein Ziel, meist den nächsten sichtbaren Feind, und marschiert 12 % langsamer. Wie der General die Aufgaben verteilt, bestimmt seine Strategie.`,
        `<b>Eigenständige Taktik:</b> Regimenter warten nicht im Beschuss. Wer von Schützen getroffen wird und keinen Nahkämpfer vor sich hat, stürmt auf die Schützen los – auch Leibwachen und Hügelhalter (nur „Halten“ bleibt stehen). Ist der Gegner im Fernkampf deutlich stärker (×1,3), geben die Leibwachen das Lager frei und die Nahkämpfer suchen gezielt die Schützen.`,
        `<b>Fernkampf:</b> Schützen brauchen eine eigene Sichtlinie (Hügel dazwischen blockieren, außer der Schütze steht oben). Wurfgeschütze schießen im Bogen. Ziele im Wald nehmen halben Schaden. Fernkampf trifft schwächer als Nahkampf (×0,8) und verliert ab halber Reichweite weiter an Wucht – an der Reichweitengrenze bleibt noch 40 % davon.`,
        `<b>Nahkampf bindet:</b> Wer Feindkontakt hat, sitzt fest und kämpft nur nach vorn; Schützen schießen dann nicht mehr. Flanke ×1,5, Rücken ×2. Steht vorn kein Feind mehr, schwenkt das Regiment um und wehrt sich währenddessen nicht; steht der Gegner seitlich oder hinten, geht das als Wende schneller; steht er seitlich, wird dabei die Flanke zur Front.`,
        `<b>Sturmangriff:</b> Reiterei braucht mehr als 16 Schritt Anlauf, Fußvolk mit Ansturm mehr als 8 Schritt. Die Wucht wächst mit dem Anlauf und ist beim doppelten Weg voll (Reiterei ab 32 Schritt): dann +${CHGB.cav * 100} %, mit Ansturm +${CHGB.charge * 100} %, im Keil +${CHGB.wedge * 100} % – nach 24 Schritt also erst die Hälfte des Zuschlags. Je Punkt Dichte-Unterschied (Angreifer gegen Ziel) ±${CHGB.den * 100} %, höchstens +${CHGB.denMax * 100} %. Die Zuschläge addieren sich, zusammen höchstens +${CHGB.max * 100} %. Der Zuschlag nach einem Durchbruch gilt nicht für einen Sturmangriff. Ein dichterer Angreifer zwingt das Ziel ab halber Wucht zur Mutprobe. Im Wald kein Sturmangriff, Reiterei dort −30 % Angriff. Speere (Lanzenwall) heben den Sturmangriff nur von vorn auf; anstürmende Reiterei erleidet dabei Schaden (3 × Lanzenwall × Sterne). Von der Seite oder hinten wirken Speere nicht. Anstürmende Regimenter sind auf dem Feld an Staubwolke und Leuchten zu erkennen.`,
        ...(typeof KOLL !== 'undefined' && kollRegel() ? [kollRegel()] : []),
        ...(typeof kbHTML === 'function' ? [`<b>Schlachtbericht:</b> Während der Schlacht nennt ein Laufband die wichtigsten Ereignisse (Zusammenprall, Flankenangriff, Flucht, Vernichtung). Nach der Schlacht zeigt der Bericht unter „Verlauf“ die Schlüsselmomente mit Zeit und zwei, drei Sätze dazu, warum die Schlacht so ausging.`] : []),
        `<b>Ausgedünnte Regimenter</b> schlagen schwächer zu (bis 40 %). Initiative bestimmt, wie schnell ein Regiment nachschlägt: bei Initiative 8 alle 1,2 s, je Punkt weniger 0,15 s länger (Initiative 1: 2,25 s), im Sumpf zählt sie 2 weniger.`
      ])
    ) +
    sec(
      'moral',
      'Moral und Mut',
      ul([
        `<b>Armee-Moral</b> startet bei 100 (Strategie Schlachtreihe +10, Orks +5). Jedes gefallene Regiment kostet ${Math.round(72 * MORALQ.mlF)} geteilt durch die Armeegröße, jede Flucht drei Viertel davon, jedes Sammeln gibt die Hälfte zurück. Unter 50: −1 Angriff, unter 25: −2 und kein Vorrücken (außer „Lager stürmen“). Bei 0 bricht die Armee – Niederlage. Mit höchstens 2 Einheiten: Todesboden, +2 Angriff ohne Moralabzug.`,
        `<b>Mutprobe:</b> 2W6 gegen Standhaftigkeit (8 + Stufe − 1, +1 mit Sternen, + Rang des Charakters, +2 mit Furchtlos ★). Ausgelöst durch mehr als ein Viertel LP-Verlust in 2 s, Treffer in Flanke oder Rücken, Furcht, Schlachtruf, Sturmangriff eines dichteren Gegners, wenn ein angeschlagenes Regiment allein (keine Verbündeten in 15 Schritt) einem Feind nahe kommt${MORALQ.panTief ? ` – und durch <b>Panik</b>: flieht oder fällt ein Regiment, legen Verbündete in ${MORALQ.panR} Schritt eine Mutprobe ab${MORALQ.panM ? ` (−${MORALQ.panM})` : ''}; so kann eine Linie kippen` : ''}.`,
        `Abzüge: unter halben LP −1, unter einem Viertel −3, Flanke/Furcht/Sturmangriff −1, Rücken −2, allein −1, Armee-Moral unter 50 −1, unter 25 −3. Boni: Hügel +1, General oder Kriegsbanner in 15 Schritt +1.`,
        `<b>Flucht:</b> Wer höher würfelt, flieht, kämpft nicht und nimmt ${MORALQ.fleeDmg === 2 ? 'doppelten' : `${String(MORALQ.fleeDmg).replace('.', ',')}-fachen`} Schaden. Ohne Feind in ${MORALQ.rallyR} Schritt versucht er alle 2 s, sich zu sammeln (Kriegsbanner in 15 Schritt +2${MORALQ.rallyFhr ? `, General oder Befehlskette +${MORALQ.rallyFhr}` : ''}). Wesen, Unerschütterliche und Rasende fliehen nie. Einzelkämpfer, Wesen, Kolosse und Plänkler sind nie „allein“.`
      ])
    ) +
    sec(
      'dank',
      'Bilder und Dank',
      ul([
        `Gegenstands-Bilder: unter anderem „RPG Icons“ (Anvil) von <b>ponkpixels</b>, Lizenz <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> – Flügelstiefel, Heilige Kelche, Lebensquellen, Plattenpanzer aus Mithril, Adamant und Orichalkum, Moorstiefel, Runenrüstungen der Ahnen, Runensteinpanzer, Regenbogenamulett; für das Spiel verkleinert und zu einem Sammelbild gefügt.`,
        `Oberfläche „Schiefer & Gold“: „Stone UI“ und „Blue Stone UI“ von <b>Canvas Coven</b>, Lizenz <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>; einzelne Teile aus „Free Basic Pixel Art UI for RPG“ von craftpix.net. Weitere Bilder für Rohstoffe, Wesen und Gegenstände stammen aus gekauften und frei nutzbaren Pixel-Paketen.`
      ])
    )
  );
}

$('rules').innerHTML = rulesHTML();
