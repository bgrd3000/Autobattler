/* Autobattler · Tutorial: geführter Feldzug mit Hinweiskarten.
   Jede Karte gehört zu einem Spielzustand (when) und hebt das passende Bedienelement hervor (el).
   Läuft nur im Einzelspiel; Start über den Startbildschirm (tutGo) oder das Menü (tutOn).
   Neue Karte: Eintrag in TUTC ergänzen – Reihenfolge = Vorrang.
   Bei jedem Update mitpflegen: Texte müssen zum aktuellen Spiel passen (wie die Regeln in 43-rules.js). */
const TUT = { on: false, seen: {}, cur: '', pg: 0, min: false, key: '' };
const TUTB = () => typeof S !== 'undefined' && S && S.phase === 'build';
const TUTC = [
  {
    k: 'fac',
    when: () => TUTB() && S.step === 'fac',
    p: [
      {
        h: 'Willkommen bei „Die Kampagne“',
        t: () =>
          `Du führst ein Heer durch einen Feldzug ${endless() ? `ohne feste Länge – er endet mit deiner <b>${lives()}. Niederlage</b>` : `aus <b>${NB()} Schlachten</b>`} gegen KI-Heere. Die Schlachten laufen von selbst – deine Arbeit ist die Vorbereitung: Rohstoffe draften, Einheiten bauen, das Heer aufstellen. ${endless() ? 'Je länger dein Heer durchhält, desto höher dein Score.' : 'Wer am Ende Platz 1 der Rangliste hält, gewinnt (Sieg = 3 Punkte).'}`
      },
      {
        h: 'Spieloptionen',
        el: '#facP .cfg',
        t: () =>
          'Deine Spieloptionen: Name deines Heeres, Heere, Leben und die Völker der Gegner. <b>⚙ Spieloptionen</b> ändert sie. Für den Anfang reichen <b>2 Heere</b> und <b>3 Leben</b>.'
      },
      {
        h: 'Volk wählen',
        el: '#facP .facs',
        t: () =>
          'Alle Völker draften dieselben Rohstoffe, bauen daraus aber eigene Einheiten. <b>ⓘ</b> zeigt Einheiten und Besonderheiten. Tippe ein Volk an, um zu beginnen.'
      }
    ]
  },
  {
    k: 'draft',
    when: () => TUTB() && S.step === 'draft' && S.picks > 0,
    p: [
      {
        h: 'Der Draft',
        el: '#booster',
        t: () =>
          `Vor jeder zweiten Schlacht wird gedraftet. Nacheinander öffnest du ${DRP} Packs mit je ${DRS} Steinen, nimmst einen und gibst den Rest weiter – die KI-Heere machen es genauso. So bekommst du <b>${DRP * DRS} Steine</b>.`
      },
      {
        h: 'Was wird aus einem Stein?',
        el: '#booster',
        t: () =>
          'Jede Einheit braucht zwei Rohstoffe. <b>ⓘ mehr</b> an einem Stein zeigt, was daraus wird; <b>✓</b> heißt: Der passende Partner liegt schon in deinem Lager.'
      },
      {
        h: 'Seltene Steine',
        el: '#booster',
        t: () =>
          'Steine der <b>Güte 3</b> sind am Anfang sehr selten und werden erst mit den Drafts häufiger; <b>edle Rohstoffe</b> (Güte 4–6) stellst du durch <b>Veredeln</b> selbst her (drei gleiche Steine werden einer, eine Güte besser), erst ab dem 10. Draft liegen sie im Draft; sehr selten ein <b>seltener Element-Stein</b> (Licht, Blitz, Leben …). Greif zu: Ein guter Werkstoff öffnet in der Schmiede mehr Plätze, seltene Steine geben Fähigkeiten.'
      },
      {
        h: 'Einheitenbaum',
        el: '#draftP .treebtn',
        t: () =>
          'Der Baum zeigt alle Einheiten deines Volkes und welche Steine sie brauchen. Mit <b>Auf die Armeeliste</b> merkst du dir dein Ziel – passende Steine im Pack werden dann markiert.'
      },
      {
        h: 'Schlachtfeld und Gegner',
        el: '#mapT',
        t: () =>
          'Oben steht, wo die nächste Schlacht stattfindet. Darunter siehst du die Gegner im Überblick.'
      }
    ]
  },
  {
    k: 'r2',
    when: () => TUTB() && S.round > 1 && !isDraftR(S.round) && (S.step === 'build' || S.step === 'draft'),
    end: 1,
    p: [
      {
        h: 'Runde ohne Draft',
        el: '#opts',
        t: () =>
          `Gedraftet wird nur vor jeder zweiten Schlacht. Deine Regimenter sind wieder voll. Bau weiter, was deine Steine hergeben.`
      },
      {
        h: 'Das Wichtigste kennst du',
        t: () =>
          'Das Tutorial endet hier. Alle Einzelheiten stehen im Menü <b>☰</b> unter <b>Regeln</b>, dort kannst du das Tutorial auch neu starten. Viel Erfolg im Feldzug!'
      }
    ]
  },
  {
    k: 'units',
    when: () => TUTB() && S.step === 'build' && S.btab === 'units',
    p: [
      {
        h: 'Bauen',
        el: '#opts',
        t: () =>
          'Unter <b>„Jetzt möglich“</b> stehen alle Einheiten, die du aus deinen Steinen bauen kannst. Antippen baut sofort. Bessere Steine machen bessere Einheiten – und mit Glück entsteht eine <b>seltene Einheit</b> mit eigener Fähigkeit (violetter Rahmen, ✦).'
      },
      {
        h: 'Erfahrung und Kombinieren',
        el: '#opts',
        t: () =>
          'Regimenter sammeln in jeder Schlacht <b>Erfahrung</b> und bekommen damit Sterne: ★ meist schon nach der 1. Schlacht, ★★ nach der 4., ★★★ nach der 8. Zwei <b>verschiedene</b> Regimenter mit Stern ergeben – wenn es ein Rezept gibt – eine stärkere Einheit der nächsten Stufe, die nur einen Platz auf dem Feld braucht; sie beginnt wieder ohne Stern. Für Stufe 2 brauchst du dazu einen <b>Nebenstein</b> aus dem Lager – einen Rohstoff, den dein Volk sonst selten braucht; welchen, steht am Knopf. Auch das steht unter „Jetzt möglich“.'
      },
      {
        h: 'Weitere Reiter',
        el: '#btabs',
        t: () =>
          '<b>Alchemie</b> (schmieden, brauen, veredeln) und <b>Armeelager</b> (Heer ansehen, Charaktere zuweisen, ausrüsten). Eine gelbe Zahl am Reiter zeigt, wie viel dort gerade möglich ist. Charaktere wirbst du hier bei den Truppen an, sobald die Steine da sind.'
      },
      {
        h: 'Deine Armee',
        el: '#navb',
        t: () =>
          'Dein ganzes Heer siehst du gleich beim Aufstellen in der <b>Heerliste</b> – und jederzeit im Menü <b>☰</b>. Das <b>Armeelager</b> gehört immer dazu: Fällt es in der Schlacht, ist sie verloren. Wenn du fertig bist: <b>„Weiter: Aufstellen“</b>.'
      }
    ]
  },
  {
    k: 'ench',
    when: () => TUTB() && S.step === 'build' && S.btab === 'ench',
    p: [
      {
        h: 'Alchemie',
        el: '#offP',
        t: () =>
          'Zum <b>Schmieden</b> legst du einen Werkstoff und Element-Steine in die Fassungen: <b>Kristall</b> wird eine Waffe, <b>Stein</b> eine Rüstung, <b>Silber</b> ein Banner, <b>Knochen</b> ein Talisman, <b>Kräuter</b> ein Trank. Die Güte des Werkstoffs öffnet die Plätze (bis 5). Feuer, Wasser, Erde, Luft und Dunkelheit geben Werte, seltene Steine mehr Werte und dazu Fähigkeiten – einfache Steine der Güte 1 geben wenig, gute Steine viel. Verbinden lässt sich nur ein Werkstoff mit mindestens einem Element-Stein; Element-Steine allein oder mehrere Werkstoffe ergeben nichts. Zwei verschiedene Grundsteine ergeben eine <b>Fähigkeit nach Wahl</b> – du wählst beim Schmieden eine von drei und siehst vorher, was entsteht. <b>Artefakte</b> gibt es nur aus Rezepten: ganz bestimmte Mischungen ergeben immer ein einmaliges Artefakt. <b>Arkan</b> gehört in den Reiter <b>Magie</b>: Mit Element-Steinen im Bannkreis wird daraus eine Spruchrolle oder ein Bannstein, der ein Wesen ruft. Dort zählt die genaue Mischung, und manche Steine verpuffen zusammen. Beides tragen nur Magier.'
      },
      {
        h: 'Je seltener, desto besser',
        el: '#offP',
        t: () =>
          `Je mehr und je bessere Steine, desto höher die <b>Gesamtgüte</b> – seltene Steine zählen doppelt. Sie macht den Gegenstand stärker, bestimmt seine <b>Seltenheit</b> (${RAR.map(R => `<em class="rar" style="--rc:${R.c}">${R.n}</em>`).join(' → ')}) und ab Güte 8 die Chance auf ein <b>Artefakt</b>. Ein Werkstoff auf Güte 6 gibt eine Zusatzfähigkeit. <b>Drei gleiche Steine</b> werden immer <b>veredelt</b>: ein Stein, eine Güte besser.`
      }
    ]
  },
  {
    k: 'gear',
    when: () => TUTB() && S.step === 'build' && S.btab === 'gear',
    p: [
      {
        h: 'Armeelager',
        el: '#offP',
        t: () =>
          'Hier siehst du dein ganzes Heer: jedes Regiment mit Sternen, Güte und Werten. Im Armeelager weist du <b>Charaktere</b> zu (im Stab antippen, dann beim Regiment „Charakter zuweisen“) und legst <b>Ausrüstung</b> an.'
      },
      {
        h: 'Charaktere',
        el: '#offP',
        t: () =>
          'Charaktere wirbst du im Reiter <b>Truppen</b> unter „Jetzt möglich“ an – aus genau zwei Rohstoffen – einer davon ist ein seltenerer wie Stein, Kräuter, Arkan, Kristall oder Silber. Sie kommen gleich voll ausgebildet; bessere Steine machen sie stärker. Ein Charakter schließt sich einem Regiment an, stärkt es und führt Regimenter in seiner Nähe. Nur mit einem <b>General</b> kannst du deinem Heer eine Strategie geben. Einen einfachen hast du schon: Der kostenlose <b>Feldhauptmann</b> führt dein Heer, bis du einen echten General anwirbst – der bringt dazu Werte, Stufen und Ausrüstungsplätze. Stell Regimenter mit <b>Unteroffizier</b> dicht nebeneinander, dann reicht die Aura des Generals über die ganze Linie.'
      },
      {
        h: 'Der Held kämpft mit',
        el: '#offP',
        t: () =>
          'Im Regiment steht der Charakter als eigene Figur vorn – mit eigenen LP und eigenem Angriff, und er fängt ein Viertel des Schadens ab. <b>Fällt er, sind seine Boni weg.</b> Stell ihn also nicht ins gefährlichste Regiment, wenn du auf seinen Bonus angewiesen bist.'
      },
      {
        h: 'Armeelager',
        el: '#offP',
        t: () =>
          `Im Reiter <b>Armeelager</b> steht dein ganzes Heer. Jedes Regiment hat drei Plätze – ${SLU.map(x => SLI[x] + ' ' + SLN[x]).join(', ')} –, jeder Charakter ${SLC.map(x => SLI[x] + ' ' + SLN[x]).join(', ')}. Zieh einen Gegenstand aus dem Lager auf den passenden Platz – oder tippe erst den Gegenstand und dann den Platz an. ✕ legt ihn zurück.`
      },
      {
        h: 'Was die Plätze tun',
        el: '#offP',
        t: () =>
          'Banner, Rüstung und Waffe stärken ihr Regiment – und man sieht sie in der Schlacht. Angriff und LP geben sie in Prozent, sie lohnen sich also auch bei großen Regimentern. Ein <b>Talisman</b> wirkt als Aura auf alle Regimenter in der Nähe. Ein <b>Trank</b> wirkt im passenden Moment von selbst – gute Kräuter auch zwei- oder dreimal je Schlacht. Seltene Steine und Paare von Grundsteinen geben eigene Tränke wie Klingengift oder den Zeittrank. Zauber wie Kettenblitz oder Feuersturm schreiben Magier im Reiter Magie.'
      }
    ]
  },
  {
    k: 'deploy',
    when: () => TUTB() && S.step === 'deploy',
    p: [
      {
        h: 'Aufstellen',
        el: '#fbar',
        t: () =>
          `Höchstens <b>${cap()} Regimenter</b> dürfen in jeder Schlacht aufs Feld. Unter der Karte steht deine <b>Heerliste</b>: Tippe ein Regiment an und dann auf die Karte – es rückt an die nächste passende Stelle im hellen Streifen, und das nächste Regiment ist gleich gewählt. Du kannst es auch hineinziehen. <b>Aufklärer</b> dürfen ein Stück weiter vor, bis zur gepunkteten Linie.`
      },
      {
        h: 'Rollen',
        el: '#fbar',
        t: () =>
          'Jede Einheit hat eine <b>Rolle</b> – sie steht oben auf ihrer Einheitenkarte und sagt, was das Regiment in der Schlacht tut. Linie und schweres Fußvolk in die Mitte, Speere dorthin, wo feindliche Reiterei kommt, Reiterei an die Flügel, Schützen und Artillerie nach hinten. Dein Fußvolk hält dann die <b>Front</b>: Es rückt als Linie gemeinsam vor und dreht sich zum Gegner, statt einzeln loszulaufen.'
      },
      {
        h: 'Das Gelände',
        el: '#board',
        t: () =>
          'Gelände zählt: Wald verbirgt Truppen und nimmt Reiterei den Sturmangriff, Hügel geben Sicht und Mut. Manchmal stehen sich die Heere seitlich gegenüber – die Kartenzeile im Draft verrät es.'
      },
      {
        h: 'Strategie',
        el: '#cmdb',
        t: () =>
          'Die Leiste unter der Heerliste zeigt, was vor dem Kampf noch offen ist – leuchtende Knöpfe brauchen dich. Unter der Karte zeigt die <b>Heerliste</b> alle Regimenter nach Rolle, mit Haken für die aufgestellten. Zum Umstellen ein Regiment antippen und die neue Stelle tippen; aufeinander gezogen tauschen zwei die Plätze. Mit zwei Fingern oder den Knöpfen + − zoomst du in die Karte. Steht ein General auf dem Feld, wählst du dort die <b>Strategie</b> deines Heeres – empfohlen werden die, die zu deiner Truppe passen. Pfeile auf der Karte zeigen sofort, was jedes Regiment vorhat; im Kampf trägt es dasselbe Zeichen am Feldzeichen. Ohne General handelt jedes Regiment für sich.'
      },
      {
        h: 'Kampf starten',
        el: '#navb',
        t: () => 'Ab jetzt kämpfen deine Regimenter selbst. Du kannst nur noch zusehen.'
      }
    ]
  },
  {
    k: 'battle',
    when: () => S && S.phase === 'battle',
    p: [
      {
        h: 'Die Schlacht',
        el: '#status',
        t: () =>
          'Oben steht die <b>Moral</b> beider Armeen – fällt sie auf 0, bricht die Armee. Gewonnen hat, wer die feindliche Armee bricht – fällt ihr Lager, verliert sie viel Moral; sonst entscheidet die verbliebene Kampfkraft.'
      },
      {
        h: 'Zusehen',
        el: '#board',
        t: () =>
          'Zoomen mit Mausrad oder zwei Fingern, Ziehen verschiebt. Ein Regiment antippen zeigt in der Seitenleiste, was es gerade tut. Unten: <b>„Schneller“</b> und <b>„Überspringen“</b>.'
      },
      {
        h: 'Helden und Ausrüstung',
        el: '#board',
        t: () =>
          'Der <b>goldene Ring</b> markiert einen Helden, in der Seitenleiste steht dafür ♛. Bannertuch, Waffenschein, Rüstungsglanz und Aura-Ringe zeigen die Ausrüstung. Der Kampflog meldet Tränke, Zauber und gefallene Helden.'
      }
    ]
  },
  {
    k: 'result',
    when: () => S && S.phase === 'result' && !S.showRep,
    p: [
      {
        h: 'Ergebnis',
        el: '#navb',
        t: () =>
          'Nach jeder Schlacht öffnet sich das Ergebnis mit Verlusten, Auszeichnungen, dem Verlauf in Schlüsselmomenten und der Leistung jedes Regiments. Der Knopf <b>„Schlachtbericht“</b> holt es wieder hervor. Mit „Weiter“ geht es zur Rangliste.'
      }
    ]
  },
  {
    k: 'route',
    when: () => S && S.phase === 'route',
    p: [
      {
        h: 'Rangliste und nächstes Schlachtfeld',
        el: '#routeM .smin',
        t: () =>
          'Wähle, wo die nächste Schlacht stattfindet – jedes Gelände begünstigt andere Truppen. Darunter klappt die <b>Rangliste</b> auf: Die KI-Heere kämpfen auch untereinander.'
      }
    ]
  }
];
/* Als Funktions-Deklarationen (nicht const): Der Startbildschirm ruft tutStartBtn schon beim Laden von 50-main auf.
   Im Ein-Datei-Paket und auf dem Server ist tutStartBtn dann bereits bekannt, eine const hier aber noch nicht – das
   Spiel bräche beim Start ab. */
function tutLoad() {
  try {
    return JSON.parse(localStorage.getItem('kampagne.tut')) || {};
  } catch (e) {
    return {};
  }
}
function tutSave(o) {
  try {
    localStorage.setItem('kampagne.tut', JSON.stringify(o));
  } catch (e) {
    /* privater Modus */
  }
}
/* Startbildschirm: Knopf für das Tutorial (hervorgehoben, solange es noch nie beendet wurde) */
function tutStartBtn() {
  return `<button class="btn stbig${tutLoad().done ? '' : ' tutnew'}" data-a="tutGo">📖 Tutorial<small>${tutLoad().done ? 'Ein Feldzug mit Erklärungen' : 'Neu hier? Ein Feldzug mit Erklärungen'}</small></button>`;
}
function tutStart() {
  TUT.on = true;
  TUT.seen = {};
  TUT.cur = '';
  TUT.pg = 0;
  TUT.min = false;
  TUT.key = '';
}
function tutStop(done) {
  TUT.on = false;
  TUT.cur = '';
  if (done) tutSave({ ...tutLoad(), done: 1 });
  tutRender();
}
/* aktuelle Karte: die erste noch nicht gesehene, deren Zustand gerade gilt; eine verlassene Karte gilt als gesehen */
function tutPick() {
  if (TUT.cur) {
    const c = TUTC.find(x => x.k === TUT.cur);
    if (c && c.when()) return c;
    TUT.seen[TUT.cur] = 1;
    TUT.cur = '';
  }
  const c = TUTC.find(x => !TUT.seen[x.k] && x.when());
  if (c) {
    TUT.cur = c.k;
    TUT.pg = 0;
  }
  return c;
}
function tutHL(sel) {
  document.querySelectorAll('.tut-hl').forEach(e => (!sel || !e.matches(sel)) && e.classList.remove('tut-hl'));
  const t = sel && document.querySelector(sel);
  if (t && !t.classList.contains('tut-hl')) t.classList.add('tut-hl');
  return t;
}
/* Schmaler Bildschirm: Karte oben – außer das hervorgehobene Element liegt in der oberen Hälfte, dann unten */
function tutPlace(sel) {
  const box = $('tutP'),
    e = sel && document.querySelector(sel);
  if (!box) return;
  const r = e && e.getBoundingClientRect();
  box.classList.toggle('low', !!r && r.top + Math.min(r.height, 160) / 2 < innerHeight / 2);
}
function tutRender() {
  if (typeof document === 'undefined' || !document.body) return;
  let box = $('tutP');
  if (!box) {
    box = document.createElement('div');
    box.id = 'tutP';
    box.className = 'tutp';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Tutorial');
    box.hidden = true;
    document.body.appendChild(box);
  }
  const bl = document.body.classList,
    blocked = !TUT.on || (S && S.mp) || START.v || bl.contains('menuOn') || (S && S.showRep),
    c = blocked ? null : tutPick(),
    pg = c && c.p[TUT.pg];
  if (!pg) {
    /* immer verstecken – auch die frisch angelegte, leere Karte (sonst fängt sie Klicks ab, z. B. auf ☰) */
    if (!box.hidden) box.hidden = true;
    if (TUT.key) {
      setHTML(box, '');
      TUT.key = '';
    }
    tutHL(null);
    return;
  }
  const key = `${c.k}.${TUT.pg}.${TUT.min ? 1 : 0}`,
    fresh = key !== TUT.key;
  box.hidden = false;
  box.classList.toggle('min', TUT.min);
  const last = TUT.pg === c.p.length - 1;
  setHTML(
    box,
    TUT.min
      ? `<button class="tutpill" data-a="tutMin">📖 Tutorial</button>`
      : `<div class="tuth"><b>${pg.h}</b><span class="tutn">${c.p.length > 1 ? `${TUT.pg + 1}/${c.p.length}` : ''}</span><button class="tutx" data-a="tutMin" aria-label="Tutorial einklappen">–</button></div><p>${pg.t()}</p><div class="tutf"><button class="btn sm" data-a="tutEnd">Tutorial beenden</button>${TUT.pg > 0 ? '<button class="btn sm" data-a="tutBack">Zurück</button>' : ''}<button class="btn sm main" data-a="tutNext">${last ? (c.end ? 'Fertig' : 'Verstanden') : 'Weiter'}</button></div>`
  );
  const t = tutHL(TUT.min ? null : pg.el);
  TUT.key = key;
  if (fresh && t && !TUT.min)
    setTimeout(() => {
      const e = document.querySelector(pg.el);
      if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(() => tutPlace(pg.el), 450);
    }, 60);
  if (fresh) tutPlace(pg.el);
}
const TUTA = {
  tutGo: () => {
    STARTA.stRun();
    tutStart();
  },
  tutOn: () => {
    document.body.classList.remove('menuOn');
    tutStart();
  },
  tutNext: () => {
    const c = TUTC.find(x => x.k === TUT.cur);
    if (!c) return;
    if (TUT.pg < c.p.length - 1) TUT.pg++;
    else {
      TUT.seen[c.k] = 1;
      TUT.cur = '';
      if (c.end) tutStop(true);
    }
  },
  tutBack: () => (TUT.pg = Math.max(0, TUT.pg - 1)),
  tutMin: () => (TUT.min = !TUT.min),
  tutEnd: () => tutStop(true)
};
regAct(TUTA);
hookOn('render', tutRender);
