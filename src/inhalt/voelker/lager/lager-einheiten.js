/* Autobattler · Armeelager: Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Eine Zeile je Einheit ist ihr ganzer Eintrag. Werte: LP (hp), Angriff (atk), Rüstung (arm), Initiative (ini), Wert (val),
   Tempo (spd), Mann (tr), Glieder (rk), LP je Mann (lpm; hp = tr × lpm), Dichte (den), Disziplin (dis) und alle Fähigkeiten.
   Aufbau (steht vorn, wird beim Anlegen abgenommen – 11-units.js): r Rezept, role Rolle, fm Formation, horde, krit,
   waffe (Figur), eigen (eigene Fähigkeit der Kombination, für die Regeln), bild (Wappenbild), gabe und beiname (seltene).
   Balance ändern = die Zahl in der Zeile ändern. Danach: node tools/volk-export.js und node tools/golden.js > tests/golden/basis.txt */
regEinheiten('lager', {
  /* Armeelager */
  lager: {
    KNG: { n: 'Armeelager', hp: 20, atk: 2, arm: 2, ini: 1, king: 1, nomelee: 1, tier: 3, val: 0, vis: 2, d: 'Fällt das Lager, verliert die Armee 30 Moral; die Schlacht läuft weiter. Unbeweglich, versorgt Verbündete im Umkreis von 20 Schritt (heilt alle 2 Sekunden). Wird nicht geheilt und wächst nicht mit dem Feldzug.', spd: 0, cls: 'camp', tr: 1, rk: 1 }
  }
});
