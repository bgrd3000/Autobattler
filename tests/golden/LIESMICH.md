# Prüfstand für den Umbau (claude/umbau-geruest-module.md)

`basis.txt` ist die Ausgabe von `node tools/golden.js` auf dem Stand vor dem Umbau.
Nach jedem Umbauschritt: `node tools/golden.js | diff - tests/golden/basis.txt` – kein Unterschied heißt:
Einheitenwerte, Rollen, Gegenstände, Steine, Strategien, Karten, Charaktere, Helden, Regeltext,
fünf Runden Feldzug je Volk (Zustand, Schlachtverlauf Bild für Bild, HTML jeder Ansicht) sind gleich geblieben.

Ändert ein Schritt den Inhalt mit Absicht (neues Bauteil, Balance), wird `basis.txt` im selben Commit neu erzeugt
und die Änderung im Commit genannt. Der Prüfstand lässt wie `tools/build.py` die Module unter `hold` weg.
