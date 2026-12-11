"""Pixel-Sprites · Dunkelelfen: Farben und eine Beschreibung je Einheit (Kürzel wie in de-einheiten.js).

Farben aus de-tabellen.js (figurfarben): fahle, leicht violette Haut, weißes Haar, dunkler Stahl mit Bronze, Purpur.
Stil nach Warhammer-Dunkelelfen (Florens' Vorlage 10.12., 22:27), eigene Zeichnung: schwarze Rüstung mit Goldkante,
Helme mit Zackenkrone und geschwungenen Klingen, gezackte Schulterstücke,
Schuppenröcke und lange dunkle Mäntel, Speere mit Rundschild; leicht monströses Thema (Minotauren, Harpyien,
Bronzestiere, Kentauren) – nur in Aussehen und Namen.
"""
FARBEN = {
    'haut': '#cfc6dc', 'haar': '#ece8f2', 'metall': '#34303e', 'gold': '#c8a040', 'akzent': '#4a2a6a', 'feder': '#2c2034',
    'holz': '#3a2c2a', 'leder': '#2c2230', 'pferd': '#3a2a2a', 'maehne': '#d8d0e0', 'weiss': '#3a3044', 'beine': '#2c2034',
    'fell': '#5a3424', 'fluegel': '#3a3044', 'stern': '#a898d8',
}
_E = dict(gestalt='elf', beine='weiss', robe=True, zacken=True)
_SPEER = dict(_E, art='fuss', waffe='speer', schild='rund', ruestung='halb', helm='dunkelhelm', umhang='akzent')
_FRAU = dict(_E, robe=False, haar=True)

EINHEITEN = {
    # Stufe 1
    'ePE': dict(_E, art='fuss', n='Dornwerfer', waffe='wurfspeer', schild='rund', ruestung='stoff', helm='kapuze', kapuze='akzent',
                robe=False),
    'eMY': dict(_E, art='fuss', n='Klingenschar', waffe='schwert', schild='rund', ruestung='halb', helm='dunkelhelm', busch='akzent'),
    'eHO': dict(_SPEER, n='Schildspeere'),
    'eTO': dict(_E, art='fuss', n='Nachtbogner', waffe='bogen', ruestung='stoff', helm='kapuze', kapuze='akzent', umhang='akzent',
                extra=['koecher'], robe=False),
    'eHI': dict(_E, art='reiter', umhang_weht=True, n='Schattenreiter', waffe='speer', ruestung='stoff', helm='dunkelhelm', umhang='akzent',
                robe=False, ross=dict(stoff='pferd', decke='akzent')),
    'eAK': dict(_E, art='fuss', n='Arkanisten', waffe='stab', ruestung='robe', helm='kapuze', kapuze='akzent',
                waffe_st={'kopf': 'mond', 'licht': 'mond', 'schaft': 'dunkel'}),
    'eMI': dict(art='riese', n='Minotauren', gestalt='stier', waffe='streitaxt', ruestung='nackt', beine='fell', bezug=8.8,
                farben={'haut': '#6a4030', 'nase': '#4a2e24'}, stoffe={'weiss': 'leder'}),
    # Stufe 2
    'eKS': dict(_E, art='kentaur', n='Kentaurenschützen', waffe='bogen', ruestung='halb', helm='dunkelhelm', robe=False,
                extra=['koecher'], ross=dict(stoff='pferd')),
    'eKT': dict(_FRAU, art='fuss', n='Klingentänzer', waffe='schwert', zweitwaffe='schwert', ruestung='nackt', helm=None,
                beine='akzent', farben={'haut': '#d8cce4'}),
    'eSZ': dict(_E, art='fuss', n='Schattenpirscher', waffe='wurfspeer', ruestung='stoff', helm='kapuze', kapuze='dunkel',
                umhang='dunkel', extra=['dolch'], robe=False),
    'ePG': dict(_E, art='flieger', n='Pegasusreiter', tier='pferd', waffe='wurfspeer', ruestung='halb', helm='dunkelhelm',
                robe=False, ross=dict(stoff='pferd', schwingen='akzent', decke='akzent')),
    'eAR': dict(_FRAU, art='reiter', umhang_weht=True, n='Nachtjägerinnen', waffe='speer', schild='rund', ruestung='stoff', helm=None, umhang='akzent',
                ross=dict(stoff='pferd')),
    'eSL': dict(_SPEER, n='Schattenlanzen', ruestung='voll', busch='akzent'),
    # Stufe 3
    'eUP': dict(_FRAU, art='reiter', umhang_weht=True, n='Mondreiterinnen', waffe='speer', schild='rund', ruestung='halb', helm='dunkelhelm',
                busch='haar', ross=dict(stoff='maehne', decke='akzent'), farben={'maehne': '#d8d0e0'}),
    'eSV': dict(_E, art='fuss', n='Schattenkonvent', waffe='wurfspeer', ruestung='robe', helm='kapuze', kapuze='dunkel',
                extra=['dolch'], umhang='akzent'),
    'eHA': dict(_FRAU, art='schwebend', n='Harpyienschwarm', gestalt='elf', waffe='klauen', ruestung='nackt',
                fluegel_ruecken='fluegel', helm=None, schwebe=6.0, bezug=10.0),
    # seltene
    'eNM': dict(_E, art='fuss', n='Nachtklingen', waffe='schwert', zweitwaffe='schwert', ruestung='halb', helm='dunkelhelm',
                busch='haar', umhang='dunkel'),
    'eHR': dict(_FRAU, art='reiter', umhang_weht=True, n='Hexenreiterinnen', waffe='speer', ruestung='stoff', helm='magierhut', kapuze='akzent',
                ross=dict(stoff='dunkel', decke='akzent')),
    'eAT': dict(_FRAU, art='fuss', n='Rabenschützinnen', waffe='bogen', ruestung='stoff', helm='kapuze', kapuze='dunkel',
                extra=['koecher'], umhang='dunkel'),
    'eSA': dict(_SPEER, n='Schwarze Garde', waffe='hellebarde', schild=None, ruestung='voll', farben={'metall': '#3e3a48'}),
    'eKE': dict(art='geraet', n='Feuerkatapult', geraet='katapult', ladung='feuer', skala=2.0,
                bedienung=dict(_E, waffe='schwert', ruestung='stoff', helm='dunkelhelm', robe=False)),
    'eBS': dict(art='tier', n='Bronzestiere', tier='stier', stoffe={'fell': 'bronze', 'auge': 'feuer', 'dunkel': 'feuer'},
                tier_mass=dict(geschirr=True)),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'eLO': dict(_FRAU, art='fuss', n='Schattenwächterin', waffe='speer', schild='rund', ruestung='halb', helm='dunkelhelm',
                umhang='akzent', zacken=True),
    'eZA': dict(_FRAU, art='fuss', n='Hexenzauberin', waffe='stab', ruestung='robe', helm='magierhut', kapuze='akzent',
                umhang='dunkel', waffe_st={'kopf': 'mond', 'licht': 'mond', 'schaft': 'dunkel'}),
    'eHR': dict(_FRAU, art='fuss', n='Klingenschwester', waffe='schwert', zweitwaffe='schwert', ruestung='halb', helm=None,
                umhang='akzent', zacken=True),
    'eSE': dict(_FRAU, art='fuss', n='Blutseherin', waffe='stab', ruestung='robe', helm='kapuze', kapuze='dunkel', umhang='akzent',
                farben={'akzent': '#7a1a2a'}, waffe_st={'kopf': 'schaedel', 'licht': 'rotauge', 'schaft': 'dunkel'}),
    'eST': dict(_E, art='fuss', n='Schattenfürstin', waffe='schwert', schild='rund', ruestung='voll', helm='dunkelhelm',
                busch='haar', haar=True, umhang='akzent'),
    'eFH': dict(_FRAU, art='fuss', n='Strategin', waffe='fahne', ruestung='halb', helm='dunkelhelm', umhang='akzent',
                zacken=True),
    'hDE1': dict(_FRAU, art='fuss', n='Syreth Nachtdorn', waffe='schwert', ruestung='stoff', helm='kapuze', kapuze='dunkel',
                 umhang='dunkel', extra=['dolch'], robe=False),
    'hDE2': dict(_FRAU, art='fuss', n='Malvessa die Kalte', waffe='stab', ruestung='robe', helm='krone', umhang='weiss',
                 farben={'weiss': '#c8d8ec', 'akzent': '#5a7aa8'}, waffe_st={'kopf': 'stern', 'licht': 'stern', 'schaft': 'weiss'}),
    'hDE3': dict(_FRAU, art='fuss', n='Ilvaris Blutmond', waffe='sichel', ruestung='robe', helm='dunkelhelm', umhang='akzent',
                 zacken=True, farben={'akzent': '#8a1a2a'}),
}
