"""Pixel-Sprites · Sonnenreich (Echsen): Farben und eine Beschreibung je Einheit (Kürzel wie in 19-volk-sr.js).

Farben aus sr-tabellen.js (bildstreifen): grüne Schuppen, gelbe Augen, Gold und Sonnenlicht, roter Kamm.
Eigene Zeichnung mit Anklang an Warhammer-Echsenmenschen: schwere Schuppenkrieger mit Schnauze, Kamm und Schwanz,
kleinere flinke Echsen als Schützen und Priester, Federkronen und Goldschmuck, Laufechsen und Hornechsen,
Gerät aus Stein und Gold.
"""
FARBEN = {
    'haut': '#5a8a4a', 'bauch': '#d8c89a', 'schuppe': '#4a7a3a', 'akzent': '#c84a2a', 'metall': '#b89a5a', 'gold': '#e0b040',
    'feder': '#3aa0a0', 'holz': '#6a4a2a', 'leder': '#5a3a24', 'beine': '#5a8a4a', 'weiss': '#5a8a4a', 'auge': '#e8c040',
    'stein': '#a89a80', 'horn': '#d8ccae', 'stern': '#ffe070',
}
_S = dict(gestalt='echse', beine='haut')  # schwere Schuppenkrieger
_K = dict(gestalt='skink', beine='haut')  # flinke kleine Echsen
_CREW = dict(_K, waffe='speer', ruestung='stoff', helm=None)

EINHEITEN = {
    # Stufe 1
    'sSP': dict(_K, art='fuss', n='Schuppenspeere', waffe='speer', schild='rund', ruestung='stoff', helm=None),
    'sDW': dict(_K, art='fuss', n='Dornwerfer', waffe='armbrust', ruestung='stoff', helm=None),
    'sLA': dict(_K, art='reiter', n='Läufer', tier='raptor', waffe='wurfspeer', ruestung='stoff', helm=None),
    'sAS': dict(_S, art='fuss', n='Altschuppen', waffe='speer', schild='rund', ruestung='halb', helm=None, wappen=False),
    'sBB': dict(art='geraet', n='Bolzenbock', geraet='balliste', raeder=False, sockel='stein', skala=2.0, bedienung=_CREW),
    'sZD': dict(_K, art='fuss', n='Zeichendeuter', waffe='stab', ruestung='robe', helm='federkrone',
                waffe_st={'kopf': 'sonne', 'licht': 'sonne'}),
    'sHE': dict(art='tier', n='Hornechse', tier='hornechse'),
    # Stufe 2
    'sPW': dict(_S, art='fuss', n='Panzerwall', waffe='speer', schild='turm', ruestung='halb', helm=None, wappen=False),
    'sPS': dict(_S, art='fuss', n='Pfahlspeere', waffe='pike', ruestung='stoff', helm=None),
    'sKS': dict(_S, art='fuss', n='Kernschuppen', waffe='keule', schild='rund', ruestung='halb', helm=None, wappen=False,
                waffe_st={'stoff': 'stein'}),
    'sSW': dict(art='geraet', n='Steinwerfer', geraet='katapult', ladung='stein', skala=2.0, bedienung=_CREW),
    'sRR': dict(art='tier', n='Raptorenrudel', tier='raptor'),
    'sPR': dict(_S, art='reiter', n='Panzerreiter', tier='raptor', waffe='speer', ruestung='halb', helm=None, wappen=False,
                tier_mass=dict(panzer=True)),
    'sSO': dict(_S, art='fuss', n='Sonnenwächter', waffe='hellebarde', ruestung='halb', helm='federkrone', wappen=False),
    # Stufe 3
    'sES': dict(_S, art='fuss', n='Die Erste Schuppe', waffe='keule', schild='rund', ruestung='voll', helm='federkrone',
                waffe_st={'stoff': 'stein'}, farben={'metall': '#e0b040'}),
    'sGG': dict(art='geraet', n='Das Große Geschütz', geraet='balliste', raeder=False, sockel='stein', gross=1.35, zier='sonne',
                skala=2.0, bedienung=_CREW),
    'sHK': dict(_K, art='reiter', n='Der Hornkönig', tier='hornechse', waffe='stab', ruestung='robe', helm='federkrone',
                waffe_st={'kopf': 'sonne', 'licht': 'sonne'}, tier_gross=1.9, bezug=12.0),
    # seltene
    'sFE': dict(_K, art='reiter', n='Feuerechsenreiter', tier='raptor', waffe='wurfspeer', ruestung='stoff', helm=None,
                farben={'schuppe': '#b84a2a'}, waffe_st={}),
    'sGS': dict(_K, art='fuss', n='Sandschleicher', waffe='armbrust', ruestung='stoff', helm=None, farben={'haut': '#b8a060'}),
    'sTB': dict(art='tier', n='Tempelbulle', tier='stier', tier_mass=dict(geschirr=True, schabracke=True)),
    'sSG': dict(art='geraet', n='Sonnenspiegel', geraet='spiegel', skala=2.0, bedienung=_CREW),
    'sOR': dict(_K, art='fuss', n='Sonnenorakel', waffe='stab', ruestung='robe', helm='federkrone', umhang='gold',
                waffe_st={'kopf': 'sonne', 'licht': 'sonne', 'schaft': 'gold'}),
    'sFL': dict(_K, art='flieger', n='Flugechsenreiter', tier='drache', waffe='wurfspeer', ruestung='stoff', helm=None,
                tier_mass=dict(schnabel=True, stoff='schuppe', haut='akzent', gross=1.2)),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'sGF': dict(_S, art='fuss', n='Gliedführer', waffe='speer', schild='rund', ruestung='halb', helm='federkrone', wappen=False,
                umhang='akzent'),
    'sFC': dict(_K, art='fuss', n='Feldscherin', waffe='stab', ruestung='robe', helm=None, umhang='akzent',
                waffe_st={'kopf': 'kelch', 'licht': 'gift'}),
    'sBO': dict(_K, art='fuss', n='Bolzenmeister', waffe='armbrust', ruestung='halb', helm='federkrone', wappen=False,
                waffe_st={'magazin': True}),
    'sRA': dict(_K, art='reiter', n='Läuferführer', tier='raptor', waffe='speer', schild='rund', ruestung='halb', helm='federkrone',
                wappen=False),
    'sEP': dict(_S, art='fuss', n='Erster Speer', waffe='speer', schild='turm', ruestung='voll', helm='federkrone', umhang='akzent',
                farben={'metall': '#e0b040'}),
    'sFH': dict(_S, art='fuss', n='Feldmeister', waffe='fahne', ruestung='halb', helm='federkrone', wappen=False,
                waffe_st={'krone': True}),
    'hSR1': dict(_S, art='fuss', n='Vessk Schildnarbe', waffe='keule', schild='turm', ruestung='voll', helm=None,
                 waffe_st={'stoff': 'stein'}),
    'hSR2': dict(_K, art='fuss', n='Mutter Ishka', waffe='stab', ruestung='robe', helm='federkrone', umhang='gold',
                 waffe_st={'kopf': 'kelch', 'licht': 'sonne', 'schaft': 'gold'}),
    'hSR3': dict(_S, art='fuss', n='Kaltar Goldschuppe', waffe='hellebarde', ruestung='voll', helm='federkrone', umhang='akzent',
                 farben={'metall': '#e8c048', 'schuppe': '#b89a3a'}),
}
