/* Autobattler · Die Gefährten: Malte, René, Mathis, Philipp, Kevin, Silvia, Marcus, Frederick (Florens, 2.12.,
   22:26: „ich hätte gerne, dass folgende Namen vorkommen“; Multiple-Choice: als benannte Helden, Figuren in Ereignissen
   und feindliche Generäle, mit Beinamen).
   Dazu Florens, Quarto, Berthold (Florens, 4.12., 22:23).
   - GEFH: neue Wanderer-Helden (dienen jedem Volk, je mit Artefakt). 33-heroes.js nimmt sie in HERO auf; gefunden
     werden sie wie die übrigen Wanderer (Draft-Pack, Anwerben, Sieg, wartender Held) – und über ihre Begegnung
     (Ereignis-Karte in 33-ev-gefaehrten.js).
   - GEFN: die Vornamen für feindliche Generäle (33-foe-rede.js): Ein KI-Heer wird mit FOEQ.gef von einem der Gefährten
     geführt, mit gewürfeltem Beinamen (NEMB, 33-glory.js) – jeder höchstens einmal je Feldzug und nie, solange er
     als Held in deinem Heer dient.
   Muss vor 33-heroes.js laden. */
const GEFH = {
  wMT: { hf: '*', rk: 2, n: 'Malte Eisenfaust', ti: 'Faustkämpfer der Grenzdörfer', ic: 'ic-HE', fx: { atk: 2, tr: { crush: 1 } }, art: ['xMT', 'Eisenfaust', { atk: 3, arm: 1 }, null, 'LI', '#9aa3ad'], lore: 'Er hat nie ein Schwert gebraucht. Wer ihn unterschätzt, braucht danach einen Heiler.' },
  wRE: { hf: '*', rk: 2, n: 'René Weitblick', ti: 'Kartograf und Späher', ic: 'u-hood', fx: { ini: 2, vis: 2, tr: { hunt: 2 } }, art: ['xRE', 'Fernrohr des Weitblicks', { ini: 2, hp: 4 }, null, 'MA', '#e8c87a'], lore: 'Er hat jeden Pass gezeichnet, den es gibt – und drei, die es nicht gibt.' },
  wMH: { hf: '*', rk: 2, n: 'Mathis Funkenschlag', ti: 'Feuerwerker', ic: 'u-cannon', fx: { atk: 2, ench: 'f', tr: { splash: 1 } }, art: ['xMH', 'Funkenschlag-Lunte', { atk: 3, ini: 1 }, null, 'LI', '#ff8a2f'], lore: 'Seine Augenbrauen wachsen nicht mehr nach. Seine Ladungen treffen trotzdem.' },
  wPH: { hf: '*', rk: 2, n: 'Philipp Hammerstein', ti: 'Schildwall der Pässe', ic: 'ic-SI', fx: { arm: 2, tr: { steady: 1, shield: 1 } }, art: ['xPH', 'Hammersteinschild', { arm: 4 }, null, 'SI', '#b9c0c8'], lore: 'Drei Tage hielt er die Brücke allein. Am vierten kamen die anderen – zu spät für die Angreifer.' },
  wKV: { hf: '*', rk: 2, n: 'Kevin Wolfsblut', ti: 'Wilder der Nordwälder', ic: 'u-wolf', fx: { atk: 2, hpP: 5, tr: { berserk: 1 } }, art: ['xKV', 'Wolfsfellmantel', { atk: 2, hp: 6 }, null, 'SI', '#8a7a6a'], lore: 'Man sagt, er sei unter Wölfen groß geworden. Die Wölfe sagen nichts – sie haben Angst vor ihm.' },
  wSI: { hf: '*', rk: 2, n: 'Silvia Lichtweberin', ti: 'Heilerin der Straße', ic: 'ic-KL', fx: { heal: 3, tr: { mend: 3 } }, art: ['xSI', 'Lichtgewebter Verband', { hp: 10, arm: 1 }, null, 'KL', '#fff3c0'], lore: 'Sie fragt nicht, auf welcher Seite du kämpfst. Nur, wo es wehtut.' },
  wMC: { hf: '*', rk: 2, n: 'Marcus Rabenbanner', ti: 'Bannerträger ohne Heer', ic: 'u-banner2', fx: { atk: 1, arm: 1, tr: { fear: 1 } }, art: ['xMC', 'Rabenbanner', { arm: 2, hp: 6 }, null, 'GE', '#3a3a48'], lore: 'Sein Heer ist längst Staub. Das Banner aber flattert, und die Raben folgen ihm.' },
  wFR: { hf: '*', rk: 2, n: 'Frederick Sternenruf', ti: 'Sterndeuter und Zauberer', ic: 'ic-MA', fx: { bolt: 3, tr: { glare: 1 } }, art: ['xFR', 'Sternenstab', { hp: 6, ini: 2 }, null, 'MA', '#9fb8ff'], lore: 'Er liest das Schicksal in den Sternen. Seines hat er nie nachgeschlagen.' },
  /* Florens, 4.12., 22:23: „weitere Namen einfügen: Florens, Quarto, Berthold“ */
  wFL: { hf: '*', rk: 2, n: 'Florens Kreidehand', ti: 'Lehrmeister der Feldherren', ic: 'ic-HE', fx: { atk: 1, ini: 2, tr: { steady: 1 } }, art: ['xFL', 'Kreidetafel der Schlachtpläne', { ini: 2, hp: 6 }, null, 'MA', '#e8e4d8'], lore: 'Er hat mehr Feldherren unterrichtet, als es Schlachten gibt. Wer bei ihm gelernt hat, flieht nicht – er weiß, was als Nächstes kommt.' },
  wQU: { hf: '*', rk: 2, n: 'Quarto Vollmaß', ti: 'Quartiermeister des Trosses', ic: 'ic-KL', fx: { hpP: 6, tr: { mend: 2 } }, art: ['xQM', 'Unerschöpfliche Proviantkiste', { hp: 10, arm: 1 }, null, 'GE', '#b08a50'], lore: 'Kein Heer ist je unter ihm verhungert. Woher er im tiefsten Winter frisches Brot nimmt, verrät er nicht.' },
  wBE: { hf: '*', rk: 2, n: 'Berthold Steinsetzer', ti: 'Baumeister der Schanzen', ic: 'ic-SI', fx: { arm: 1, hpP: 4, tr: { shield: 1 } }, art: ['xBE', 'Senkblei des Baumeisters', { arm: 3, hp: 4 }, null, 'SI', '#8a8f96'], lore: 'Wo Berthold eine Nacht lagert, steht am Morgen ein Wall. Wo er zwei Nächte lagert, eine Burg.' }
};
/* Vorname → Held (für die Generäle: wer als Held dient, führt kein feindliches Heer) */
const GEFN = Object.fromEntries(Object.entries(GEFH).map(([c, H]) => [H.n.split(' ')[0], c]));
