"""Pixel-Sprites · Moorbrut: Farben und eine Beschreibung je Einheit (Kürzel wie in 19-volk-mb.js).

Ratten, die nie aus dem Moor gekommen sind (claude/voelker-twist.md): kein Pulver, keine Maschinen – Moorfieber, Gift,
gezähmte Sumpfbestien (Kröten, Molche, Kraniche). Eigene Zeichnung mit Anklang an Warhammer-Skaven: gebeugte Rattenleiber
mit langer Schnauze, nacktem Schwanz und roten Augen, Lumpen in Moorfarben, rostiges Eisen, grünes Giftlicht.
"""
FARBEN = {
    'haut': '#7a6656', 'haar': '#4a4234', 'nase': '#d89890', 'metall': '#76604a', 'eisen': '#6e5440',
    'verband': '#b4a682', 'holz': '#3a3420',
    'akzent': '#5a4632', 'leder': '#3e3424', 'beine': '#5a4a2a', 'weiss': '#4a4a3a', 'kroete': '#6a7a3a', 'bauch': '#c8c08a',
    'schuppe': '#3a5a4a', 'feder': '#d8c84a', 'stern': '#c8e870',
}
# abgewrackt (Florens 10.12.: „Moorbrut sollte abgewrackter aussehen“): Fetzen, Flicken, Verband, Rost, schiefe Helme
_R = dict(gestalt='ratte', beine='weiss', extra=['lumpen'], schief=0.28)
_MOENCH = dict(_R, art='fuss', waffe='flegel', ruestung='robe', helm='kapuze', kapuze='akzent', waffe_st={'kugel': 'eisen', 'rauch': 'gift'})
_CREW = dict(_R, waffe='schwert', ruestung='nackt', helm=None)

EINHEITEN = {
    # Stufe 1
    # Fell statt Kittel, damit die Ratte zu sehen ist (Florens 10.12.: „Moorbrut sind Ratten!“); Lendenschurz trägt die Seitenfarbe
    'rMR': dict(_R, art='fuss', n='Moorratten', waffe='schwert', schild='rund', ruestung='nackt', helm='spitzhelm'),
    'rBR': dict(_R, art='fuss', n='Blasrohrratten', waffe='blasrohr', ruestung='nackt', helm=None),
    'rKR': dict(_R, art='reiter', n='Krötenreiter', tier='kroete', waffe='speer', ruestung='nackt', helm='spitzhelm', bezug=9.0),
    'rSM': dict(_MOENCH, n='Seuchenmönche'),
    'rRK': dict(art='tier', n='Riesenkröte', tier='kroete', tier_mass=dict(gross=1.35), liegt='flach'),
    'rSE': dict(_R, art='fuss', n='Sumpfseher', waffe='stab', ruestung='robe', helm='kapuze', kapuze='dunkel',
                waffe_st={'kopf': 'laterne', 'licht': 'gift'}),
    'rFM': dict(art='geraet', n='Faulgasmörser', geraet='moerser', skala=2.0, bedienung=_CREW),
    # Stufe 2
    'rSF': dict(_MOENCH, n='Seuchenflut', kapuze='dunkel'),
    'rKK': dict(_R, art='reiter', n='Krötenkavallerie', tier='kroete', waffe='speer', ruestung='halb', helm='spitzhelm',
                wappen=False, tier_mass=dict(gross=1.15), bezug=9.5),
    'rBP': dict(_R, art='fuss', n='Blutegelpriester', waffe='stab', ruestung='robe', helm='schaedel',
                waffe_st={'kopf': 'schaedel', 'licht': 'rotauge'}),
    'rGS': dict(_R, art='fuss', n='Giftschwarm', waffe='blasrohr', ruestung='nackt', helm=None),
    'rFG': dict(art='geraet', n='Faulglaswerfer', geraet='katapult', ladung='gift', skala=2.0, bedienung=_CREW),
    # Stufe 3
    'rKT': dict(_R, art='reiter', n='Der Krötenthron', tier='kroete', waffe='stab', ruestung='robe', helm='krone',
                waffe_st={'kopf': 'laterne', 'licht': 'gift'}, tier_mass=dict(gross=2.1), bezug=10.0),
    'rGA': dict(_MOENCH, n='Der Große Ausbruch', waffe='keule', waffe_st={'stoff': 'knochen'}),
    'rFW': dict(art='geraet', n='Die Faulwolke', geraet='kessel', skala=2.0, bedienung=_CREW),
    # seltene
    'rSL': dict(_R, art='fuss', n='Schilfschleicher', waffe='wurfspeer', ruestung='nackt', helm=None,
                umhang='moos'),
    'rAR': dict(_R, art='reiter', n='Aalreiter', tier='molch', waffe='speer', ruestung='stoff', helm='spitzhelm',
                tier_mass=dict(gross=1.4)),
    'rMS': dict(art='tier', n='Moorschlange', tier='schlange', liegt='flach', tier_mass=dict(stoff='kroete', kamm='gift', dicke=1.8)),
    # Seuchenglocke als großes Einzelmodell (Florens 11.12.: „Wie die Skaven doombell, aber mit Moor Thema“)
    'rSG': dict(art='geraet', n='Seuchenglocke', geraet='moorglocke', skala=1.25, gross=1.5,
                farben={'bronze': '#b0643a', 'gruenspan': '#5e9a7e', 'stein': '#6e6a5e'},
                priester=dict(_R, waffe='stab', ruestung='robe', helm='kapuze', kapuze='akzent',
                              waffe_st={'kopf': 'laterne', 'licht': 'gift'}),
                schieber=dict(_R, ruestung='nackt', helm=None, mass=dict(gross=1.2), waffe='keine')),
    'rSH': dict(_R, art='fuss', n='Sumpflicht-Hexe', waffe='stab', ruestung='robe', helm='magierhut', kapuze='akzent',
                waffe_st={'kopf': 'laterne', 'licht': 'gift'}),
    'rKN': dict(_R, art='flieger', n='Kranichreiter', tier='kranich', waffe='wurfspeer', ruestung='nackt', helm=None,
                kapuze='akzent'),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'rSC': dict(_R, art='fuss', n='Schlammhauptmann', waffe='schwert', schild='rund', ruestung='halb', helm='spitzhelm',
                umhang='akzent', wappen=False),
    'rPP': dict(_MOENCH, n='Seuchenpriester', waffe='stab', waffe_st={'kopf': 'laterne', 'licht': 'gift'}, umhang='dunkel'),
    'rKB': dict(_R, art='reiter', n='Krötenbändiger', tier='kroete', waffe='speer', ruestung='stoff', helm='spitzhelm',
                tier_mass=dict(gross=1.2), bezug=9.5),
    'rEM': dict(_R, art='fuss', n='Egelmeisterin', waffe='stab', ruestung='robe', helm='kapuze', kapuze='dunkel', umhang='akzent',
                waffe_st={'kopf': 'schaedel', 'licht': 'rotauge'}),
    'rMF': dict(_R, art='fuss', n='Moorfürst', waffe='hellebarde', ruestung='halb', helm='krone', umhang='akzent', wappen=False,
                farben={'metall': '#a8844a'}),
    'rFH': dict(_R, art='fuss', n='Schlammvogt', waffe='fahne', ruestung='halb', helm='spitzhelm', wappen=False,
                waffe_st={'totem': True}),
    'hMB1': dict(_R, art='fuss', n='Skritch Nassfell', waffe='schwert', ruestung='stoff', helm='kapuze', kapuze='moos',
                 umhang='moos', extra=['lumpen', 'dolch']),
    'hMB2': dict(_R, art='fuss', n='Mutter Egel', waffe='stab', ruestung='robe', helm='kapuze', kapuze='akzent', umhang='dunkel',
                 farben={'akzent': '#6a2a2a'}, waffe_st={'kopf': 'laterne', 'licht': 'rotauge'}),
    'hMB3': dict(_MOENCH, n='Der Plagenpapst', helm='krone', umhang='akzent', farben={'metall': '#b08a40'},
                 waffe_st={'kugel': 'eisen', 'rauch': 'gift'}),
}
