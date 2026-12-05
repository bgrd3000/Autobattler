/* Autobattler · Ereignis-Karten der neuen Völker: jedes Volk bringt seine Karten in seiner Datei mit (19-volk-*.js,
   Feld events). Aufbau einer Karte: siehe 33-events.js. */
for (const f in VOLK) Object.assign(EVT, VOLK[f].events || {});
