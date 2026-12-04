/* Autobattler · Ende der alten Wertfolge (10-fertig.js): der Schreibschutz der Einheiten mit fertigen Werten fällt,
   U ist ab hier eine gewöhnliche Tabelle. Alles, was danach lädt, darf Einheiten wie bisher ergänzen und ändern.
   Die Formation der fertigen Einheiten gilt, wie sie im Paket steht (UFORM). */
U = uFertigAus();
for (const t in UFORM) if (U[t]) FMX[t] = UFORM[t];
