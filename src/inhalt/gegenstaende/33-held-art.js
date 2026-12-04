/* Autobattler · Artefakte der Helden und der besonderen Schlachtfelder stärker, jedes mit eigener Fähigkeit
   (Florens, 4.12.: „Ja, beides" – auf die Frage, ob die Artefakte stärker werden oder Fähigkeiten bekommen sollen).
   Betrifft alle Artefakte für den ✦ Artefakt-Platz der Charaktere (leg, Platz 'a'): die Helden (33-heroes.js, 19-volk-*.js,
   33-gefaehrten.js) und die Orte (HSITE in 33-heroes.js, SITE2 in 33-sites2.js).
   · Werte: × HARTF. Sie gehen an den Charakter selbst (champOf in 17-gear.js), Fähigkeiten an sein Regiment (chFx).
   · Fähigkeit: HART[Kennung] – passend zu Name und Held, nie dieselbe wie die eigene des Helden; Krit nur auf Waffen (t_crit).
     Artefakte, die schon eine Fähigkeit haben (die der Orte), behalten sie.
   Neue Helden: Eintrag in HART ergänzen (ein Test prüft, dass jedes Helden-Artefakt eine Fähigkeit hat).
   Muss nach 33-heroes.js, 33-gefaehrten.js und 33-sites2.js geladen werden. */

const HARTF = 2;
const HART = {
  /* Wanderer */
  xKA: { echo: 0.25 } /* Graue Klinge */,
  xMI: { rhalf: 1 } /* Sturmfederhelm */,
  xAN: { imm: 1 } /* Schnabelmaske */,
  xNA: { dodge: 0.2 } /* Gesichtsloser Spiegel */,
  /* Barbaren */
  xBA1: { ls: 1, lsF: 0.35 } /* Blutaxt */,
  xBA2: { fear: 1 } /* Ahnenschädel */,
  xBA3: { sap: 1 } /* Hörnerhelm der Stämme */,
  /* Dunkelelfen */
  xDE1: { dodge: 0.2 } /* Nachtdornmantel */,
  xDE2: { shield: 1 } /* Eisherzsplitter */,
  xDE3: { ls: 1, lsF: 0.35 } /* Blutmonddolch */,
  /* Zwerge */
  xZW1: { rhalf: 1 } /* Ahnenschild */,
  xZW2: { burn: 1 } /* Funkenhammer */,
  xZW3: { dispel: 1 } /* Runenkrone der Thaine */,
  /* Orks */
  xOR1: { berserk: 1 } /* Eisenkiefer */,
  xOR2: { pierceM: 1 } /* Schwarze Hauerklinge */,
  xOR3: { haste: 0.15 } /* Keilerzahnkrone */,
  /* Hochelfen */
  xHE1: { haste: 0.2 } /* Morgentauspeer */,
  xHE2: { burn: 1 } /* Sonnenwebstab */,
  xHE3: { echo: 0.2 } /* Weißflammenklinge */,
  /* Welkender Hain */
  xGR1: { root: 1 } /* Galgenstrick */,
  xGR2: { rg: 2 } /* Welker Mistelzweig */,
  xGR3: { sap: 1 } /* Federkrone der Raben */,
  /* Moorbrut */
  xMB1: { rhalf: 1 } /* Nassfellmantel */,
  xMB2: { rg: 2 } /* Egelglas */,
  xMB3: { fear: 1 } /* Pestmitra */,
  /* die Gefährten */
  xMT: { stun: 1 } /* Sporen des Vorreiters */,
  xRE: { haste: 0.15 } /* Glückswürfel aus Bein */,
  xMH: { pierceM: 1 } /* Fehdehandschuh */,
  xPH: { echo: 0.2 } /* Notizbuch der Gedankengänge */,
  xKV: { imm: 1 } /* Paragrafenpanzer */,
  xSI: { dodge: 0.2 } /* Schattenpinsel */,
  xMC: { sap: 1 } /* Banner des Kenners */,
  xFR: { rg: 2 } /* Stiefel ohne Rast */,
  xFL: { dispel: 1 } /* Feder des Weltenbauers */,
  xQM: { haste: 0.15 } /* Gürtel der tausend Taschen */,
  xBE: { sap: 1 } /* Buch der schwarzen Worte */,
  xGE: { glare: 1 } /* Chronik der Schlachten */,
  xNI: { jump: 1 } /* Taschenuhr des Getriebenen */
};
/* Artefakte für den Platz ✦ der Charaktere */
const heldArts = () => Object.keys(RELI).filter(id => /^x/.test(id) && RELI[id].leg && (RELI[id].sl || 'a') === 'a');
{
  for (const id of heldArts()) {
    const st = RS[id] || {};
    for (const k in st) st[k] = Math.round(st[k] * HARTF);
    RS[id] = st;
    const R = RELI[id];
    if (HART[id] && !Object.keys(R.tr || {}).length) R.tr = { ...HART[id] };
  }
}
