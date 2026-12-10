/* Autobattler · Die Gefährten: Malte, René, Mathis, Philipp, Kevin, Silvia, Marcus, Frederick (Florens, 2.12.,
   22:26: „ich hätte gerne, dass folgende Namen vorkommen“; Multiple-Choice: als benannte Helden, Figuren in Ereignissen
   und feindliche Generäle, mit Beinamen).
   Dazu Florens, Quarto, Berthold (Florens, 4.12., 22:23) und Georg (22:55), Nils (23:03); Rollen nach Florens, 4.12., 22:44 und 22:55.
   - GEFH: neue Wanderer-Helden (dienen jedem Volk, je mit Artefakt). 33-heroes.js nimmt sie in HERO auf; gefunden
     werden sie wie die übrigen Wanderer (Draft-Pack, Anwerben, Sieg, wartender Held) – und über ihre Begegnung
     (Ereignis-Karte in 33-ev-gefaehrten.js).
   - GEFN: die Vornamen für feindliche Generäle (33-foe-rede.js): Ein KI-Heer wird mit FOEQ.gef von einem der Gefährten
     geführt, unter seinem vollen Namen (kein gewürfelter Beiname) – jeder höchstens einmal je Feldzug und nie, solange er
     als Held in deinem Heer dient.
   Muss vor 33-heroes.js laden. */
const GEFH = {
  wMT: { hf: '*', rk: 2, n: 'Malte Wegbereiter', ti: 'der Vorreiter', ic: 'u-shoe', fx: { atk: 2, ini: 2, tr: { crush: 1 } }, art: ['xMT', 'Sporen des Vorreiters', { atk: 2, ini: 2 }, null, 'LI', '#c8a050'], lore: 'Er ist immer schon da, bevor die anderen aufbrechen – an jeder Furt, auf jedem Pass, vor jedem Feind. Wer ihm folgt, findet den Weg frei.' },
  /* Florens, 4.12., 23:18: Malte der Vorreiter; 22:55: René der Spieler, Mathis der Herausforderer, Philipp der Denker, Kevin der Regelfuchser,
     Silvia die Künstlerin (Dunkelelfe), Marcus der Experte, Frederick der Unermüdliche, Florens baut dieses Spiel,
     Georg der Chronist; 22:44: Quarto kann alles ein bisschen, Berthold ist ein eher böser Magier */
  wRE: { hf: '*', rk: 2, n: 'René Würfelglück', ti: 'der Spieler', ic: 'u-hood', fx: { atk: 2, ini: 1, tr: { hunt: 1 } }, art: ['xRE', 'Glückswürfel aus Bein', { ini: 2, hp: 4 }, null, 'MA', '#e8d8b0'], lore: 'Er spielt jedes Spiel – und jedes, um zu gewinnen. Wer gegen ihn würfelt, sollte vorher zählen, was er noch besitzt.' },
  wMH: { hf: '*', rk: 2, n: 'Mathis Fehdehandschuh', ti: 'der Herausforderer', ic: 'ic-HE', fx: { atk: 2, ini: 1, tr: { berserk: 1 } }, art: ['xMH', 'Fehdehandschuh', { atk: 3, ini: 1 }, null, 'LI', '#b03a2a'], lore: 'Er fordert jeden heraus, der ihm begegnet – Könige, Riesen, ganze Heere. Verloren hat er noch nie. Behauptet er.' },
  wPH: { hf: '*', rk: 2, n: 'Philipp Grübelstein', ti: 'der Denker', ic: 'ic-MA', fx: { ini: 2, tr: { steady: 1 } }, art: ['xPH', 'Notizbuch der Gedankengänge', { ini: 2, hp: 6 }, null, 'MA', '#c8c0a8'], lore: 'Er denkt drei Züge voraus, manchmal dreißig. Wenn er schweigt, rechnet er schon die nächste Schlacht.' },
  wKV: { hf: '*', rk: 2, n: 'Kevin Paragraf', ti: 'der Regelfuchser', ic: 'ic-SI', fx: { arm: 2, tr: { shield: 1 } }, art: ['xKV', 'Paragrafenpanzer', { arm: 3, hp: 4 }, null, 'SI', '#8a8a9a'], lore: 'Er kennt jede Regel, jede Ausnahme und jede Ausnahme der Ausnahme. Wer mit ihm streitet, verliert – nach Paragraf.' },
  wSI: { hf: '*', rk: 2, n: 'Silvia Nachtpinsel', ti: 'die Künstlerin', ic: 'ic-MA', fx: { ini: 2, tr: { shade: 1 } }, art: ['xSI', 'Schattenpinsel', { ini: 2, hp: 6 }, null, 'MA', '#7a4a9a'], lore: 'Eine Dunkelelfe, die lieber malt als mordet. Ihre Bilder sind so düster und prächtig, dass Feinde vor ihnen zurückweichen.' },
  wMC: { hf: '*', rk: 2, n: 'Marcus Kennerblick', ti: 'der Experte', ic: 'u-banner2', fx: { atk: 1, ini: 1, vis: 2, tr: { glare: 1 } }, art: ['xMC', 'Banner des Kenners', { atk: 2, ini: 2 }, null, 'GE', '#3a5a7a'], lore: 'Er weiß, welche Klinge bricht, welcher Bogen trägt und welches Regiment wankt, bevor es selbst davon weiß.' },
  wFR: { hf: '*', rk: 2, n: 'Frederick Ohnerast', ti: 'der Unermüdliche', ic: 'ic-KL', fx: { hpP: 5, ini: 1, tr: { mend: 2 } }, art: ['xFR', 'Stiefel ohne Rast', { ini: 2, hp: 6 }, null, 'SI', '#7a5a3a'], lore: 'Er hat nie geschlafen, sagt man. Wenn alle liegen bleiben, geht er weiter – und trägt die anderen mit.' },
  wFL: { hf: '*', rk: 2, n: 'Florens Weltenbauer', ti: 'der Schöpfer dieses Spiels', ic: 'ic-MA', fx: { arm: 1, hpP: 4, tr: { rebirth: 1 } }, art: ['xFL', 'Feder des Weltenbauers', { hp: 6, ini: 2 }, null, 'MA', '#f0e6c8'], lore: 'Er hat diese Welt gebaut – jedes Feld, jedes Volk, jede Regel. Manchmal verlegt er über Nacht einen Fluss.' },
  wQU: { hf: '*', rk: 2, n: 'Quarto Allerlei', ti: 'Hansdampf in allen Gassen', ic: 'ic-HE', fx: { atk: 1, arm: 1, ini: 1, hpP: 3, tr: { mend: 1 } }, art: ['xQM', 'Gürtel der tausend Taschen', { atk: 1, arm: 1, ini: 1, hp: 4 }, null, 'GE', '#b08a50'], lore: 'Er kann fechten, flicken, kochen, rechnen und ein wenig zaubern. Nichts davon richtig – aber alles im richtigen Moment.' },
  wBE: { hf: '*', rk: 2, n: 'Berthold Schwarzwort', ti: 'Hexenmeister mit dunklem Buch', ic: 'ic-MA', fx: { bolt: 3, tr: { fear: 1 } }, art: ['xBE', 'Buch der schwarzen Worte', { atk: 3, ini: 1 }, null, 'MA', '#5a3a6a'], lore: 'Er hilft jedem, der zahlt. Was er dafür nimmt, merkt man erst später.' },
  wNI: { hf: '*', rk: 2, n: 'Nils Eilig', ti: 'der Beschäftigte', ic: 'u-hood', fx: { atk: 1, ini: 3, tr: { hunt: 1 } }, art: ['xNI', 'Taschenuhr des Getriebenen', { ini: 3, hp: 4 }, null, 'MA', '#d0b060'], lore: 'Er hat nie Zeit. Trotzdem ist er überall – und erledigt drei Dinge, während andere eines anfangen.' },
  wGE: { hf: '*', rk: 2, n: 'Georg Tintenfass', ti: 'der Chronist', ic: 'ic-KL', fx: { atk: 1, ini: 1, tr: { holy: 1 } }, art: ['xGE', 'Chronik der Schlachten', { hp: 8, ini: 1 }, null, 'MA', '#a08a60'], lore: 'Er schreibt alles auf – jeden Sieg, jede Flucht, jedes gebrochene Wort. Wer in seiner Chronik gut dasteht, kämpft besser.' }
};
/* Vorname → Held (für die Generäle: wer als Held dient, führt kein feindliches Heer) */
const GEFN = Object.fromEntries(Object.entries(GEFH).map(([c, H]) => [H.n.split(' ')[0], c]));
