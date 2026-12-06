/* Autobattler · Karten der Landschaft Blütenwiese (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte({
  n: 'Die Blütenwiese von Elyndra',
  nd: 'der Blütenwiese von Elyndra',
  bio: 'bluete',
  d: 'Eine blühende Wiese mit einzelnen Bäumen und einem seichten Bach, den man fast überall durchwaten kann.',
  forest: mir([18, 38, 2.6], [54, 30, 2.4], [68, 44, 2.8], [30, 44, 2.2]),
  rivers: [riv(3.5, [-2, 52, 0.4], [14, 49, 0.45], [28, 51, 0.4], [40, 50, 0.4])],
  hills: mir([60, 22, 8, 0.2, 2, 0])
});
/* ── Ergänzung 5.12. (tools/karten_neu.py) ── */
regKarte({
  n: 'Der Kirschhain von Saelith',
  nd: 'dem Kirschhain von Saelith',
  bio: 'bluete',
  d: 'Haine voller blühender Bäume und ein kleiner Teich.',
  forest: mir([60.4, 18.8, 4.2], [37.5, 30.6, 5.1], [7.5, 23.4, 5.9], [17.6, 15.4, 3.8], [71.5, 22.5, 5.6]),
  lakes: mir([26.4, 24.5, 3.2, 2, 1.4])
});
regKarte({
  n: 'Der Mühlengrund von Amarel',
  nd: 'dem Mühlengrund von Amarel',
  bio: 'bluete',
  d: 'Eine Mühle, ein Dorf und Felder; die Hecken teilen das Land.',
  forest: mir([65.9, 32.2, 3.6], [6.7, 20.7, 3.5], [22.2, 44.6, 3.9]),
  village: mir([21.4, 34, 4.4]),
  fields: mir([10.4, 35.5, 8, 6.5], [32.4, 31.5, 8.8, 5.2]),
  hedges: mirL([5.4, 29, 15.4, 29]),
  marks: mirM(['muehle', 37.2, 38, 3, 21])
});
regKarte({
  n: 'Die Aue am Lirbach',
  nd: 'der Aue am Lirbach',
  bio: 'bluete',
  d: 'Ein klarer Bach mit zwei Furten, dahinter Dorf und Felder.',
  forest: mir([72, 21.2, 4.6], [49.1, 40.7, 3.7], [61.5, 39.3, 3.9]),
  village: mir([66.9, 32.6, 3.8]),
  fields: mir([55.9, 34, 8.1, 6.8]),
  hedges: mirL([50.9, 27.6, 60.9, 27.6]),
  rivers: [riv(5, [-2, 46.7, 2], [8.8, 48.3, 2], [16.4, 49.2, 0.6], [19.4, 49.7, 0.3], [22.4, 49.7, 0.6], [29.4, 50, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Schreinwiese von Sylvane',
  nd: 'der Schreinwiese von Sylvane',
  bio: 'bluete',
  d: 'Ein kleiner Schrein auf einer blühenden Wiese, umgeben von Bäumen.',
  forest: mir([63.5, 14.9, 3.6], [18.8, 44.2, 5], [45.4, 33.7, 4], [15.2, 23.3, 3.5]),
  lakes: mir([47.1, 26.6, 2.2, 1.4, 1.2]),
  marks: mirM(['schrein', 25.2, 38.2, 3, 26])
});
regKarte({
  n: 'Der Anger am Liriensbrunnen',
  nd: 'dem Anger am Liriensbrunnen',
  bio: 'bluete',
  d: 'Ein Anger um einen alten Brunnen, Felder und Obstbäume.',
  forest: mir([56.4, 17, 4.7], [24.3, 29.3, 4.3]),
  village: mir([26.4, 36.2, 3.5]),
  fields: mir([15.4, 34.6, 8, 6.5], [37.4, 39, 7.2, 5.2]),
  hedges: mirL([10.4, 31.2, 20.4, 31.2]),
  marks: mirM(['brunnen', 23.3, 34.2, 2.5, 51])
});
regKarte({
  n: 'Der Lindenhof zu Ellsweth',
  nd: 'dem Lindenhof zu Ellsweth',
  bio: 'bluete',
  d: 'Ein Hof unter alten Linden, mit Brunnen und Feldern.',
  forest: mir([25.1, 39.2, 3.4], [49.5, 32.7, 3.3]),
  village: mir([44.6, 40.7, 4]),
  fields: mir([33.6, 40.5, 8.1, 5.3], [55.6, 40.2, 7.6, 6.9]),
  hedges: mirL([28.6, 35.7, 38.6, 35.7]),
  marks: mirM(['brunnen', 14.2, 29.2, 2.5, 55])
});
regKarte({
  n: 'Die Apfelgärten von Avalorn',
  nd: 'den Apfelgärten von Avalorn',
  bio: 'bluete',
  d: 'Weite Obstgärten in voller Blüte.',
  forest: mir([26.3, 41.3, 3.2], [10.6, 45.2, 6], [4.9, 35.6, 3.6], [51.4, 31.6, 4.3], [45.3, 28.2, 3.4]),
  lakes: mir([60.1, 25.3, 2.9, 2.4, 1.5])
});
regKarte({
  n: 'Das Windmühlendorf Felleren',
  nd: 'dem Windmühlendorf Felleren',
  bio: 'bluete',
  d: 'Eine Windmühle am Dorf, Felder ringsum, Hecken an den Wegen.',
  forest: mir([32.6, 19, 3.9], [17, 20.2, 3.4], [52.2, 32.2, 4.7]),
  village: mir([44.3, 24.8, 4.3]),
  fields: mir([33.3, 27.7, 7.1, 5.7], [55.3, 26.1, 7.9, 5.6]),
  hedges: mirL([28.3, 19.8, 38.3, 19.8]),
  marks: mirM(['muehle', 45.8, 20.6, 3, 74])
});
regKarte({
  n: 'Der Blütenbach Ilmara',
  nd: 'dem Blütenbach Ilmara',
  bio: 'bluete',
  d: 'Ein Bach zwischen blühenden Ufern; Furten an zwei Stellen.',
  forest: mir([62.5, 14.6, 3.6], [41.6, 20.4, 3.2], [30.6, 20, 4.8]),
  village: mir([38.4, 27.2, 3.6]),
  fields: mir([27.4, 29.9, 8.4, 6.1], [49.4, 27.1, 7.7, 5.1]),
  hedges: mirL([22.4, 22.2, 32.4, 22.2]),
  rivers: [riv(5, [-2, 44.5, 2], [9.9, 44.9, 2], [17.1, 46.8, 0.6], [20.1, 47.3, 0.3], [23.1, 47.3, 0.6], [28.1, 47.6, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Pilgerrast von Sanctil',
  nd: 'der Pilgerrast von Sanctil',
  bio: 'bluete',
  d: 'Ein Schrein am Weg, an dem Pilger rasten.',
  forest: mir([74.6, 35.7, 4], [45.8, 28.8, 3], [6.8, 25.8, 4.6], [48.3, 39.1, 4.5]),
  lakes: mir([75.5, 31.6, 2, 1.7, 1.4]),
  marks: mirM(['schrein', 24, 31.9, 3, 82])
});
regKarte({
  n: 'Das Gut Rosmarel',
  nd: 'dem Gut Rosmarel',
  bio: 'bluete',
  d: 'Ein Gutshof mit Brunnen, Feldern und Hecken.',
  forest: mir([35.8, 38.8, 4.8], [74.7, 14.4, 4.6]),
  village: mir([37.5, 35.8, 4.2]),
  fields: mir([26.5, 35.3, 7.3, 5.5], [48.5, 36.7, 7.6, 6.3]),
  hedges: mirL([21.5, 30.8, 31.5, 30.8]),
  marks: mirM(['brunnen', 39.6, 18.8, 2.5, 75])
});
regKarte({
  n: 'Die Rosengärten von Aerwyn',
  nd: 'den Rosengärten von Aerwyn',
  bio: 'bluete',
  d: 'Rosenhecken und blühende Bäume, so dicht wie ein Wald.',
  forest: mir([21.8, 30.8, 4.1], [20.9, 13.6, 3.7], [27, 30.1, 3.1], [48, 30.7, 5.1], [62.7, 12.6, 4]),
  lakes: mir([7.2, 22.4, 2.7, 1.8, 1.1])
});
regKarte({
  n: 'Belthaine im Frühling',
  nd: 'Belthaine im Frühling',
  big: 1,
  bio: 'bluete',
  d: 'Das Dorf feiert den Frühling – bis die Heere kommen.',
  forest: mir([53.5, 21.9, 4.1], [52.4, 29.7, 4.6], [14.5, 34.5, 3.3]),
  village: mir([45.6, 29.6, 4.4]),
  fields: mir([34.6, 30.2, 8.4, 5.4], [56.6, 31.5, 8.4, 6.9]),
  hedges: mirL([29.6, 24.6, 39.6, 24.6]),
  marks: mirM(['muehle', 40.4, 28.6, 3, 21])
});
regKarte({
  n: 'Das Blütenmeer von Ithilra',
  nd: 'dem Blütenmeer von Ithilra',
  big: 1,
  bio: 'bluete',
  d: 'Ein Meer aus Blüten, so weit man sehen kann.',
  forest: mir([55.3, 34.2, 4.6], [75.6, 30.1, 5.7], [55.2, 15.5, 4.6], [6.3, 29.5, 3.1], [47, 29.3, 3.2]),
  lakes: mir([27.8, 21.9, 3.8, 3, 1.3])
});
