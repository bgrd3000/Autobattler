"""Pixel-Sprites · Barbaren: Farben und eine Beschreibung je Einheit (Kürzel wie in ba-einheiten.js).

Farben aus ba-tabellen.js (figurfarben): gebräunte Haut, braunes Haar, dunkles Eisen, Fell; Kriegsbemalung Waid-Blau.
Stil nach Warhammer-Nordmännern und Steppenvölkern, eigene Zeichnung: Hörnerhelme, Felle über den Schultern,
Rundschilde, Äxte und Eschenspeere; Wüteriche und Berserker mit nackter, bemalter Brust.
"""
FARBEN = {
    'haut': '#c99470', 'haar': '#5e3418', 'bart': '#6a3a1a', 'metall': '#8a8780', 'fell': '#7a5634', 'fellhell': '#a88a62',
    'holz': '#7b5530', 'pferd': '#6b4428', 'maehne': '#2e2018', 'akzent': '#35603a', 'feder': '#d9a441', 'weiss': '#c8b898',
    'beine': '#6b4a2a', 'farbe': '#2a5aa8', 'adler': '#5a4028',
}
_M = dict(gestalt='mensch', bart='kurz', beine='leder')
_AXT = dict(_M, art='fuss', waffe='axt', schild='rund', ruestung='stoff', helm='hoernerhelm', fellumhang=True)
_SPEER = dict(_M, art='fuss', waffe='speer', schild='rund', ruestung='stoff', helm='kappe', hut='fell', fellumhang=True)
_NACKT = dict(_M, art='fuss', waffe='streitaxt', ruestung='nackt', extra=['bemalt'], kahl=False, haar=True)

EINHEITEN = {
    # Stufe 1
    'bAX': dict(_AXT, n='Axtkrieger'),
    'bSH': dict(_AXT, n='Schildträger', ruestung='halb', wappen=False),
    'bRE': dict(_M, art='reiter', n='Steppenreiter', waffe='speer', ruestung='stoff', helm='kappe', hut='fell', bart='zopf',
                ross=dict(stoff='pferd')),
    'bHU': dict(art='tier', n='Kriegshunde', tier='wolf', tier_mass=dict(geschirr=True), tier_gross=0.95),
    'bSC': dict(_M, art='fuss', n='Knochenschamane', waffe='stab', ruestung='robe', helm='schaedel', bart='lang',
                waffe_st={'kopf': 'schaedel', 'licht': 'glut'}),
    'bSP': dict(_SPEER, n='Speerträger'),
    # Stufe 2
    'bWU': dict(_NACKT, n='Wüteriche'),
    'bHZ': dict(_M, art='reiter', n='Hetzreiter', waffe='speer', ruestung='stoff', helm='fell', ross=dict(stoff='pferd')),
    'bAR': dict(_M, art='fuss', n='Ahnenrufer', waffe='stab', ruestung='robe', helm='kapuze', kapuze='fell', bart='lang',
                umhang='fell', waffe_st={'kopf': 'schaedel', 'licht': 'stern'}),
    'bKH': dict(_AXT, n='Eidgeschworene', waffe='streitaxt', schild=None, ruestung='halb', wappen=False),
    'bSD': dict(_SPEER, n='Speerhorde', helm=None, haar=True),
    'bBA': dict(art='tier', n='Höhlenbären', tier='baer'),
    # Stufe 3
    'bKW': dict(_AXT, n='Klanwall', ruestung='halb', schild='turm', wappen=False),
    'bBE': dict(_M, art='reiter', n='Bärenreiter', waffe='speer', ruestung='halb', helm='hoernerhelm', fellumhang=True,
                wappen=False, tier='baer', bezug=11.0),
    'bSB': dict(art='tier', n='Schreckensbär', tier='baer', tier_gross=1.6, tier_mass=dict(geschirr=True), bezug=11.0),
    # seltene
    'bBZ': dict(_NACKT, n='Blutschwur-Berserker', waffe='axt', zweitwaffe='axt', farben={'farbe': '#8a1a1a'}),
    'bKC': dict(_M, art='reiter', n='Hornreiter des Khans', waffe='speer', ruestung='halb', helm='hoernerhelm', bart='zopf',
                umhang='stoff', wappen=False, ross=dict(stoff='pferd', decke='stoff', rossstirn=True)),
    'bES': dict(_AXT, n='Eichenschildwall', ruestung='halb', schild='turm', wappen=False, farben={'holz': '#5a3a20'}),
    'bTT': dict(_M, art='fuss', n='Totemträger', waffe='fahne', ruestung='robe', helm='schaedel', bart='lang',
                waffe_st={'totem': True}),
    'bAD': dict(_M, art='flieger', n='Adlerreiter', tier='adler', waffe='wurfspeer', ruestung='stoff', helm='fell'),
    'bJR': dict(_M, art='reiter', n='Jarlsreiter', waffe='lanze', ruestung='voll', helm='hoernerhelm', schild='rund',
                waffe_st={'wimpel': 'stoff'}, ross=dict(stoff='pferd', decke='stoff', rossstirn=True)),
}
