"""Pixel-Sprites · Elementarwesen der Alchemie (wesen-einheiten.js): in jedem Heer möglich, darum ein eigener Atlas.

Florens: Elementar-Charaktere sollen besonders sein – keine Doppelung mit anderen Einheiten. Jedes Wesen hat seinen
eigenen Stoff: Feuer, Wasser, Luft, Erde, Schatten. Glühende Teile (Feuer, Lava, Blitze, Geisteraugen) leuchten ohne
Schatten. Ein kleines Tuch bzw. ein Schurz in Seitenfarbe zeigt, zu welchem Heer ein Wesen gehört.
"""
FARBEN = {
    'haut': '#8a8478', 'haar': '#5a5a5a', 'metall': '#9aa0a8', 'beine': '#5a5a5a', 'weiss': '#5a5a5a',
    'wasser': '#3a7ab8', 'wolke': '#c8ccd8', 'schatten': '#3a3048', 'schlamm': '#5a4a32', 'stein': '#8a8478',
    'rinde': '#5a4632', 'phoenix': '#c8361a', 'knochen': '#d8d0b8', 'geist': '#bfe6d8',
}
_GOLEM = dict(art='riese', gestalt='golem', waffe='klauen', ruestung='nackt', beine='haut', helm=None)
_GEIST = dict(art='wesen', wesen='geist', gestalt='elf', ruestung='nackt', helm=None, haar=True, augen='glut')

EINHEITEN = {
    # Feuer
    'SAL': dict(art='tier', n='Salamander', tier='salamander', tier_gross=1.4, stoffe={'schuppe': 'phoenix', 'auge': 'feuer'},
                tier_mass=dict(geschirr=True)),
    'FEL': dict(art='riese', n='Feuerelementar', gestalt='flamme', waffe='klauen', ruestung='nackt', beine='haut', helm=None,
                bezug=8.8, stoffe={'haut': 'feuer', 'weiss': 'feuer', 'auge': 'lava'}),
    'PHX': dict(art='flieger', n='Phönix', tier='phoenix'),
    'KUG': dict(art='wesen', n='Feuerwirbel', wesen='wirbel', stoff='feuer', kern='lava', hoehe=16.0, breite=2.4, bezug=10.0),
    'LGO': dict(_GOLEM, n='Lavagolem', stoffe={'haut': 'stein', 'auge': 'lava'}, farben={'stein': '#3a3030'},
                augen='lava', extra=['bemalt'], ),
    'HHU': dict(art='tier', n='Höllenhund', tier='wolf', tier_gross=1.3, stoffe={'fell': 'schatten', 'fellhell': 'feuer', 'auge': 'feuer'}),
    # Wasser
    'KOB': dict(art='fuss', n='Nix', gestalt='elf', mass=dict(gross=0.85), waffe='speer', ruestung='nackt', helm=None, haar=True,
                stoffe={'haut': 'wasser', 'haar': 'blatt', 'weiss': 'wasser'}),
    'EGO': dict(_GOLEM, n='Flutgolem', stoffe={'haut': 'wasser', 'auge': 'eis'}),
    'WYR': dict(art='tier', n='Seeschlange', tier='schlange', liegt='flach', tier_mass=dict(stoff='wasser', kamm='eis', dicke=2.2)),
    'MAM': dict(_GOLEM, n='Schlammkoloss', stoffe={'haut': 'schlamm', 'auge': 'gift'}),
    'MGE': dict(_GEIST, n='Moorgeist', stoff_geist='schlamm', stoffe={'haut': 'schlamm', 'haar': 'moos', 'auge': 'gift'}, fetzen=True),
    # Luft
    'IRL': dict(_GEIST, n='Windgeist', stoff_geist='wolke', stoffe={'haut': 'wolke', 'haar': 'wolke', 'auge': 'eis'}, hoehe=3.0),
    'SGE': dict(_GEIST, n='Sturmgeist', stoff_geist='wolke', schwebe=4.0, bezug=10.0, funken='blitz',
                stoffe={'haut': 'wolke', 'haar': 'blitz', 'auge': 'blitz'}),
    'DVO': dict(art='flieger', n='Sturmvogel', tier='vogel', vogel=dict(stoff='wolke', kopf='wolke', spitze='blitz')),
    'NGE': dict(_GEIST, n='Nebelgeist', stoff_geist='wolke', schwebe=4.0, bezug=10.0, fetzen=True,
                stoffe={'haut': 'wolke', 'haar': 'wolke', 'auge': 'glut'}),
    'HWO': dict(art='wesen', n='Sturmwolke', wesen='wolke', bezug=10.0),
    'MGO': dict(art='wesen', n='Windhose', wesen='wirbel', stoff='wolke', hoehe=34.0, breite=5.0, bezug=17.5),
    # Erde
    'FLS': dict(art='fuss', n='Felsling', gestalt='zwergling', mass=dict(gross=1.0), waffe='klauen', ruestung='nackt', helm=None,
                stoffe={'haut': 'stein', 'auge': 'glut'}),
    'WHU': dict(art='riese', n='Waldhüter', gestalt='baum', waffe='klauen', ruestung='nackt', beine='haut',
                stoffe={'haut': 'rinde'}),
    'BGI': dict(_GOLEM, n='Berggigant', mass=dict(gross=2.4), stoffe={'haut': 'stein'}),
    # Schatten
    'SCH': dict(_GEIST, n='Schatten', stoff_geist='schatten', hoehe=2.0, stoffe={'haut': 'schatten', 'haar': 'schatten', 'auge': 'mond'}),
    'NMA': dict(art='tier', n='Nachtmahr', tier='pferd', stoffe={'pferd': 'schatten', 'maehne': 'feuer', 'auge': 'feuer'}, bezug=10.0),
    'SDR': dict(art='flieger', n='Schattendrache', tier='drache', tier_mass=dict(stoff='schatten', haut='dunkel', bauch='schatten',
                auge='mond', feuer='mond', gross=2.1)),
    'BSH': dict(_GEIST, n='Klagegeist', schwebe=4.0, bezug=10.0, fetzen=True, stoffe={'haut': 'geist', 'haar': 'geist', 'auge': 'glut'}),
    'GRU': dict(_GOLEM, n='Gruftkoloss', stoffe={'haut': 'knochen', 'auge': 'glut'}),
    # Wesen der seltenen Steine (Magie, 12.12.): ein Bannstein aus einem seltenen Stein ruft sie
    'LHI': dict(art='tier', n='Lichthirsch', tier='hirsch', stoffe={'auge': 'sonne', 'horn': 'gold'},
                farben={'fell': '#e6dcb4', 'fellhell': '#fff4d0'}),
    'GKR': dict(art='tier', n='Gewitterkrähe', tier='schwarm', liegt='flach',
                tier_mass=dict(stoff='dunkel', augen='blitz', gross=2.4), farben={'dunkel': '#2a3040'}),
    'MBA': dict(art='tier', n='Moosbär', tier='baer', stoffe={'fell': 'moos', 'fellhell': 'blatt', 'auge': 'glut'}),
    'KWY': dict(art='tier', n='Knochenwyrm', tier='schlange', liegt='flach', tier_mass=dict(stoff='knochen', kamm='mond', dicke=2.4)),
    'IRR': dict(_GEIST, n='Irrlicht', stoff_geist='geist', schwebe=4.0, hoehe=2.0, bezug=10.0, funken='mond',
                stoffe={'haut': 'geist', 'haar': 'mond', 'auge': 'mond'}, farben={'geist': '#cfe8a0'}),
    'AMO': dict(art='tier', n='Abgrundmolch', tier='molch', tier_gross=1.7, stoffe={'schuppe': 'wasser', 'auge': 'eis'},
                farben={'wasser': '#1e3a6a'}),
    'LPA': dict(art='tier', n='Leerenpanther', tier='katze', stoffe={'fell': 'schatten', 'fellhell': 'schatten', 'auge': 'mond'},
                farben={'schatten': '#4a2e78'}),
    'SKR': dict(art='tier', n='Stundenkranich', tier='kranich', farben={'weiss': '#d8c890', 'pilz': '#e8c46a'}),
    'BSW': dict(art='tier', n='Blutschwarm', tier='schwarm', liegt='flach', tier_mass=dict(stoff='dunkel', augen='glut'),
                farben={'dunkel': '#7a1a1a'}),
    # Wesen aus zwei verschiedenen seltenen Steinen (Florens, 12.12., 05:47: „Mehr Wesen erschaffen.“)
    'EIN': dict(art='tier', n='Einhorn', tier='pferd', skal=1.6, ross=dict(horn=True, sattel=False),
                stoffe={'pferd': 'knochen', 'maehne': 'sonne', 'auge': 'sonne', 'horn': 'gold'}, farben={'knochen': '#ece6d6'}),
    'DNV': dict(art='flieger', n='Donnervogel', tier='vogel', skal=1.5, vogel=dict(stoff='sonne', kopf='wolke', spitze='blitz'),
                farben={'sonne': '#c89a3a'}),
    'TDR': dict(art='tier', n='Todesross', tier='pferd', ross=dict(sattel=False), stoffe={'pferd': 'knochen', 'maehne': 'geist', 'auge': 'geist'},
                farben={'knochen': '#b8b4a0', 'geist': '#8fe0c8'}, bezug=10.0, skal=1.6),
    'SLW': dict(art='tier', n='Schlundwurm', tier='schlange', liegt='flach', tier_mass=dict(stoff='schatten', kamm='mond', dicke=3.4), skal=1.9,
                farben={'schatten': '#2a2448'}),
    'REG': dict(art='tier', n='Riesenegel', tier='schlange', liegt='flach', tier_mass=dict(stoff='dunkel', kamm='glut', dicke=3.0), skal=1.7,
                farben={'dunkel': '#5a1e2a'}),
    'BWY': dict(art='flieger', n='Blutwyvern', tier='drache', tier_mass=dict(stoff='dunkel', haut='dunkel', bauch='schatten',
                auge='glut', feuer='glut', gross=2.2), farben={'dunkel': '#6a1418'}),
    'SPH': dict(art='tier', n='Sonnensphinx', tier='katze', tier_gross=2.0, skal=1.4, stoffe={'fell': 'sonne', 'fellhell': 'sonne', 'auge': 'mond'},
                farben={'sonne': '#d8b05a'}),
    'LWA': dict(_GEIST, n='Leerenwandler', stoff_geist='schatten', schwebe=3.0, hoehe=4.0, bezug=10.0, skal=2.0, fetzen=True, funken='mond',
                stoffe={'haut': 'schatten', 'haar': 'schatten', 'auge': 'mond'}, farben={'schatten': '#4a2e78'}),
}
