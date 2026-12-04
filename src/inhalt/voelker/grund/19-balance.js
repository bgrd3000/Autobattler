/* Balance-Runde 4.12. (Florens: „Auf Basis der Tests Einheitenbalancing und Fraktionabalance“; claude/balance-4.12.md)
   LP der meistgebauten Regimenter der Grundvölker. Gemessen KI gegen KI über ganze Feldzüge (tools/balance.js):
   Zwerge, Orks und Dunkelelfen gewannen nur ein Drittel ihrer Schlachten.
   Steht nach 11-units.js (BALFIX) und 18-roles.js (ROLEFIX), damit die Werte hier zuletzt gelten. LP je Mann wird
   mitgezogen. Betrifft die genannten Einheiten und ihre seltenen Abarten, nicht ihre Kombinationen.
   Welkender Hain und Moorbrut sind in ihren eigenen Dateien angepasst (19-volk-gr.js, 19-volk-mb.js). */
const BAL412 = {
  /* Zwerge */
  zDA: 46, // Axtbrüder: 32
  zGD: 40, // Bergkönigsgarde: 32
  zTI: 46, // Tigerbändiger: 37
  zPR: 46, // Panzerreiter: 40
  zRA: 15, // Repetierarmbrust: 12
  zRW: 22, // Raketenwerfer: 17
  zFL: 24, // Sprengmeister: 17
  zFB: 22, // Orgelgeschütz (Stufe 2): 12
  zDW: 18, // Dampfwagen (Stufe 2): 7
  zDR: 32, // Donnerreiter (Stufe 2): 24
  /* Orks */
  oBG: 42, // Burggarde: 32
  oHR: 38, // Hauerritter: 30
  oHA: 35, // Hauer: 27
  oKK: 52, // Kriegskeiler: 46
  oBW: 18, // Bolzenwerfer: 13
  oBH: 36, // Bluthunde: 32
  /* Dunkelelfen */
  eMI: 54, // Minotauren: 52
  eAG: 40, // Thronwache: 32
  eTO: 14, // Nachtbogner: 10
  eMY: 26, // Klingenschar: 22
  eSF: 62, // Sklavenschar: 60
  eSW: 35, // Streitwagen: 28
  eKT: 40, // Klingentänzer (Stufe 2): 35
  ePE: 16, // Dornwerfer: 14
  /* Barbaren – fielen ab Runde 9 ab, daher auch Stufe 2 */
  bBA: 55, // Höhlenbären: 48
  bPB: 49, // Pulverbrecher: 43
  bSP: 44, // Speerträger: 40
  bRB: 27, // Reiterbogner: 21
  bSS: 30, // Onager: 27
  bPH: 54, // Plänklerhorde (Stufe 2): 40
  bKH: 62, // Eidgeschworene (Stufe 2): 49
  bBE: 50, // Bärenreiter (Stufe 2): 44
  bWU: 55, // Wüteriche (Stufe 2): 50
  bFR: 30, // Feuerreiter (Stufe 2): 20
  /* Hochelfen – fielen zurück, als die anderen stärker wurden; Büchsenmeister über dem Volk ab Runde 9 */
  hLA: 33, // Lanzenreiter: 30
  hRO: 34, // Schildfechter: 30
  hKG: 35, // Königsgarde: 32
  hFA: 9, // Falkonett: 7
  hKH: 50, // Büchsenmeister (Stufe 2): 58
};
/* Seltene Abarten (18-rare.js) entstanden aus den alten Werten: sie wachsen im selben Verhältnis mit,
   damit eine seltene Einheit stärker bleibt als ihre Vorlage */
const balHp = (u, hp) => {
  u.hp = hp;
  if (u.lpm) u.lpm = Math.round((hp / u.tr) * 100) / 100;
};
for (const t in BAL412)
  if (U[t]) {
    const f = BAL412[t] / U[t].hp;
    balHp(U[t], BAL412[t]);
    for (const r in RARE) if (RARE[r].base === t && U[r]) balHp(U[r], Math.round(U[r].hp * f));
  }
