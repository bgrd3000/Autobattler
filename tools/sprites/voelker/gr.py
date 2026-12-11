"""Pixel-Sprites · Hain-Untote: Farben und eine Beschreibung je Einheit (Kürzel wie in 19-volk-gr.js).

Farben aus gr-tabellen.js (neufarben): Rinde, Moos, Laub, grünes Geisterlicht.
Florens: untote Hüter des Hains. Eigene Zeichnung mit Anklängen an Warhammer-Waldelfen und -Untote: Krieger aus
geschältem Totholz mit langen Schädeln und leuchtenden Augen, Geweihe und Dornenkronen, Hirschskelette als Reittiere,
bleiche Geister (Dryaden, Hirsche), Krähenschwärme, Baumschrate und der Uralte.
"""
FARBEN = {
    'haut': '#6a5a44', 'haar': '#5a7a30', 'metall': '#6e6e5a', 'holz': '#4e4234', 'akzent': '#3a4a2a', 'feder': '#2a2a22',
    'horn': '#c8b890', 'moos': '#5a7a30', 'blatt': '#6a8a3a', 'leder': '#3a3020', 'beine': '#4e4234', 'weiss': '#3a3428',
    'geist': '#bfe6d8', 'knochen': '#d8d0b4', 'dunkel': '#1e2218', 'pilz': '#b84a3a', 'stern': '#8fe07a',
}
_H = dict(gestalt='holz', beine='haut')
_GEIST = dict(gestalt='elf', ruestung='nackt', helm=None, haar=True, augen='glut',
              stoffe={'haut': 'geist', 'haar': 'blatt', 'auge': 'glut', 'weiss': 'geist'})
_HIRSCH = dict(tier='hirsch', tier_mass=dict(stoff='knochen', auge='glut', geweih='knochen'))

EINHEITEN = {
    # Stufe 1
    'gTS': dict(_H, art='fuss', n='Totholzspeere', waffe='speer', schild='rund', ruestung='stoff', helm=None,
                waffe_st={'spitze': 'knochen'}),
    'gGD': dict(_GEIST, art='fuss', n='Geisterdryaden', waffe='wurfspeer'),
    'gDB': dict(_H, art='fuss', n='Dornbogner', waffe='bogen', ruestung='stoff', helm='kapuze', kapuze='moos', extra=['koecher']),
    'gKS': dict(art='tier', n='Krähenschwarm', tier='schwarm', schwebe=5.0, bezug=10.0, liegt='flach',
                tier_mass=dict(stoff='feder', augen='glut')),
    'gGH': dict(art='tier', n='Geisterhirsche', tier='hirsch', tier_mass=dict(stoff='geist', auge='glut', geweih='knochen')),
    'gTJ': dict(_H, **_HIRSCH, art='reiter', n='Totenjäger', waffe='speer', ruestung='stoff', helm='geweih', umhang='akzent'),
    'gPH': dict(_H, art='fuss', n='Pilzhexer', waffe='stab', ruestung='robe', helm='kapuze', kapuze='moos',
                waffe_st={'kopf': 'pilz', 'licht': 'glut'}),
    'gKN': dict(art='riese', n='Knorrlinge', gestalt='baum', mass=dict(gross=1.25), waffe='klauen', ruestung='nackt',
                beine='haut', bezug=6.5),
    # Stufe 2
    'gDW': dict(_H, art='fuss', n='Dornwall', waffe='speer', schild='turm', ruestung='halb', helm='dornenkrone', wappen=False),
    'gFJ': dict(_H, **_HIRSCH, art='reiter', n='Fahle Jagd', waffe='speer', ruestung='halb', helm='geweih', umhang='stoff',
                wappen=False),
    'gMH': dict(_H, art='fuss', n='Moderhexen', waffe='stab', ruestung='robe', helm='dornenkrone', haar=True,
                waffe_st={'kopf': 'pilz', 'licht': 'gift'}),
    'gBS': dict(art='riese', n='Baumschrate', gestalt='baum', mass=dict(gross=1.8), waffe='klauen', ruestung='nackt',
                beine='haut', bezug=7.0),
    'gKW': dict(art='tier', n='Krähenwolke', tier='schwarm', schwebe=7.0, bezug=10.0, liegt='flach',
                tier_mass=dict(stoff='feder', augen='glut', lage=((0, 0, 2), (-4.5, -2, 0), (4.0, -3, 3), (-2.0, -6, 4.5),
                                                                   (3.0, 3.5, -0.5), (-5.0, 3.0, 3.5), (1.0, -8.0, 1.0),
                                                                   (6.0, 1.0, 5.0), (-6.5, -5.0, 1.5), (2.0, 7.0, 3.0)))),
    # Stufe 3
    # Der Uralte (Florens 10.12.: „knorriger mit mehr grün“): Knorren, Astgabeln mit Laub, Moos
    'gUR': dict(art='riese', n='Der Uralte', gestalt='baum', mass=dict(gross=3.1), waffe='klauen', ruestung='nackt',
                beine='haut', wuchs=True),
    'gWJ': dict(_H, art='flieger', n='Wilde Jäger', waffe='speer', ruestung='halb', helm='geweih', wappen=False,
                tier='hirsch', tier_mass=dict(stoff='geist', auge='glut', geweih='knochen', flammen='glut'), bezug=13.0,
                waffe_st={'licht': 'glut'}),  # Geisterfeuer an Hufen, Rücken und Geweih (Florens 10.12.)
    'gNS': dict(_H, art='reiter', n='Nebelschar', waffe='bogen', ruestung='stoff', helm='geweih', extra=['koecher'],
                tier='hirsch', tier_mass=dict(stoff='geist', auge='glut', geweih='knochen')),
    # seltene
    'gPK': dict(_H, art='fuss', n='Pilzkönigin', waffe='stab', ruestung='robe', helm='krone', haar=True, umhang='pilz',
                waffe_st={'kopf': 'pilz', 'licht': 'glut'}),
    # Krähenfürst (Florens 10.12.: „eine große krähe“; 11.12. Einzelmodell in Monstergröße): ein riesiger Rabe mit Goldkrone
    'gKF': dict(art='tier', n='Krähenfürst', tier='schwarm', schwebe=6.0, bezug=27.0, liegt='flach',
                tier_mass=dict(stoff='feder', augen='rotauge', gross=7.0, krone='gold'), farben={'gold': '#d9b040'}),
    'gWH': dict(art='tier', n='Weißer Geisterhirsch', tier='hirsch', tier_gross=1.3,
                tier_mass=dict(stoff='weiss', auge='glut', geweih='knochen'), farben={'weiss': '#eef4ee'}),
    'gMR': dict(_H, **_HIRSCH, art='reiter', n='Moorleichen-Ritter', waffe='speer', ruestung='voll', helm='topfhelm',
                schild='drachen', farben={'metall': '#5a4a32'}),
    'gES': dict(_GEIST, art='fuss', n='Erntesichel-Schwestern', waffe='sichel', zweitwaffe='sichel'),
    'gDK': dict(_H, art='fuss', n='Dornenkarree', waffe='pike', ruestung='halb', helm='dornenkrone', wappen=False,
                waffe_st={}),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'gGG': dict(_H, art='fuss', n='Grabgärtner', waffe='sense', ruestung='stoff', helm='kapuze', kapuze='moos', umhang='akzent'),
    'gSH': dict(_H, art='fuss', n='Sporenhexe', waffe='stab', ruestung='robe', helm='kapuze', kapuze='pilz', haar=True,
                waffe_st={'kopf': 'pilz', 'licht': 'gift'}),
    'gKU': dict(_H, art='fuss', n='Krähenruferin', waffe='stab', ruestung='robe', helm='geweih', haar=True, umhang='feder',
                waffe_st={'kopf': 'schaedel', 'licht': 'glut'}),
    'gDR': dict(_H, **_HIRSCH, art='reiter', n='Dornritter', waffe='speer', schild='rund', ruestung='halb', helm='dornenkrone',
                wappen=False, umhang='akzent'),
    'gHK': dict(_H, art='fuss', n='Herbstkönig', waffe='streitaxt', ruestung='halb', helm='dornenkrone', umhang='akzent',
                wappen=False, farben={'akzent': '#8a4a1a', 'haar': '#b86a2a'}),
    'gFH': dict(_H, art='fuss', n='Totenvogt', waffe='fahne', ruestung='halb', helm='geweih', wappen=False, umhang='stoff',
                waffe_st={'totem': True}),
    'hGR1': dict(_H, art='fuss', n='Der Gehängte', waffe='sense', ruestung='stoff', helm=None, umhang='dunkel', augen='glut',
                 extra=['lumpen'], farben={'haut': '#4e4234', 'verband': '#8a8064'}),
    'hGR2': dict(_GEIST, art='fuss', n='Ylra die Verwelkte', waffe='stab', umhang='akzent',
                 waffe_st={'kopf': 'pilz', 'licht': 'gift'}),
    'hGR3': dict(_H, art='fuss', n='Rabenmutter Kra', waffe='stab', ruestung='robe', helm='kapuze', kapuze='feder', haar=True,
                 umhang='feder', waffe_st={'kopf': 'schaedel', 'licht': 'glut', 'schaft': 'dunkel'}),
}
