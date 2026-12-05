/* Autobattler · Armeelager: Einheiten mit fertigen Werten (Umbau Stufe 3+4, claude/umbau-stufe-3.md).
   Eine Zeile je Einheit ist ihr ganzer Wertesatz – LP (hp), Angriff (atk), Rüstung (arm), Initiative (ini), Wert (val),
   Tempo (spd), Mann (tr), Glieder (rk), LP je Mann (lpm), Dichte (den), Disziplin (dis) und alle Fähigkeiten.
   Ändern: die Zahl in der Zeile ändern (hp und lpm gehören zusammen: hp = tr × lpm). Keine Korrekturtabelle dahinter.
   Rezepte, Eltern, Rollen und die Reihenfolge stehen noch in 11-units.js / 18-roles.js / 18-rare.js (Übergang, 10-fertig.js).
   Erzeugt mit: node tools/volk-export.js paket lager */
Object.assign(UFERTIG, {
  /* Armeelager */
  KNG: { n: 'Armeelager', hp: 20, atk: 2, arm: 2, ini: 1, king: 1, nomelee: 1, tier: 3, val: 0, vis: 2, d: 'Fällt das Lager, verliert die Armee 30 Moral; die Schlacht läuft weiter. Unbeweglich, versorgt Verbündete im Umkreis von 20 Schritt (heilt alle 2 Sekunden). Wird nicht geheilt und wächst nicht mit dem Feldzug.', spd: 0, cls: 'camp', tr: 1, rk: 1 }
});
