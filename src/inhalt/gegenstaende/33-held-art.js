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
  ...volkTeilFlach('heldenartefakte'),
  /* fünf weitere Wanderer (33-helden-wanderer.js) */
  ...(typeof HELDW_ART !== 'undefined' ? HELDW_ART : {}),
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
