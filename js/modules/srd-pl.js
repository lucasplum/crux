// ============================================================
//  SRD-PL - słownik i tłumacz zapisów SRD 5.1 (D&D 5e API) na polski
//  Tłumaczymy tylko zdania, które rozpoznajemy w całości. Reszta zostaje
//  po angielsku, żeby nie zgadywać zasad.
// ============================================================
var SRD_LEFTOVER = /\b(the|and|if|with|while|or|one|creature)\b/i; // ślad angielskiego tekstu

var SRD_PL = {
  names: {}, // indeks API -> polska nazwa (data/monsters/names-pl.json)

  sizes: { Tiny: 'Malutki', Small: 'Mały', Medium: 'Średni', Large: 'Duży', Huge: 'Wielki', Gargantuan: 'Kolosalny' },
  sizeHexes: { Large: 2, Huge: 3, Gargantuan: 4 },

  types: {
    aberration: 'Aberracja', beast: 'Bestia', celestial: 'Niebiosy', construct: 'Konstrukt', dragon: 'Smok',
    elemental: 'Elemental', fey: 'Istota baśniowa', fiend: 'Czart', giant: 'Olbrzym', humanoid: 'Humanoid',
    monstrosity: 'Potwór', ooze: 'Szlam', plant: 'Roślina', undead: 'Nieumarły', 'swarm of Tiny beasts': 'Rój'
  },
  subtypes: {
    'any race': 'dowolna rasa', human: 'człowiek', shapechanger: 'zmiennokształtny', goblinoid: 'goblinoid', titan: 'tytan',
    gnome: 'gnom', elf: 'elf', dwarf: 'krasnolud', gnoll: 'gnoll', grimlock: 'grimlock', kobold: 'kobold',
    lizardfolk: 'jaszczuroczłek', merfolk: 'tryton', orc: 'ork', sahuagin: 'sahuagin'
  },
  alignments: {
    'unaligned': 'bez charakteru', 'neutral': 'neutralny', 'any alignment': 'dowolny charakter',
    'lawful good': 'praworządny dobry', 'neutral good': 'neutralny dobry', 'chaotic good': 'chaotyczny dobry',
    'lawful neutral': 'praworządny neutralny', 'chaotic neutral': 'chaotyczny neutralny',
    'lawful evil': 'praworządny zły', 'neutral evil': 'neutralny zły', 'chaotic evil': 'chaotyczny zły',
    'any non-good alignment': 'dowolny oprócz dobrego', 'any non-lawful alignment': 'dowolny oprócz praworządnego',
    'any chaotic alignment': 'dowolny chaotyczny', 'any evil alignment': 'dowolny zły',
    'neutral good (50%) or neutral evil (50%)': 'neutralny dobry (50%) lub neutralny zły (50%)'
  },
  damage: {
    acid: 'kwas', bludgeoning: 'obuchowe', cold: 'zimno', fire: 'ogień', force: 'moc', lightning: 'elektryczność',
    necrotic: 'nekrotyczne', piercing: 'kłute', poison: 'trucizna', psychic: 'psychiczne', radiant: 'promieniste',
    slashing: 'cięte', thunder: 'grzmot', 'damage from spells': 'obrażenia z czarów'
  },
  // "12 obrażeń ..."
  damageOf: {
    acid: 'od kwasu', bludgeoning: 'obuchowych', cold: 'od zimna', fire: 'od ognia', force: 'od mocy', lightning: 'elektrycznych',
    necrotic: 'nekrotycznych', piercing: 'kłutych', poison: 'od trucizny', psychic: 'psychicznych', radiant: 'promienistych',
    slashing: 'ciętych', thunder: 'od grzmotu'
  },
  conditions: {
    blinded: 'Zaślepiony', charmed: 'Oczarowany', deafened: 'Ogłuchły', exhaustion: 'Wyczerpanie', frightened: 'Przestraszony',
    grappled: 'Pochwycony', incapacitated: 'Obezwładniony', paralyzed: 'Sparaliżowany', petrified: 'Skamieniały',
    poisoned: 'Zatruty', prone: 'Powałony', restrained: 'Unieruchomiony', stunned: 'Ogłuszony', unconscious: 'Nieprzytomny'
  },
  abilities: { Strength: 'Siłę', Dexterity: 'Zręczność', Constitution: 'Kondycję', Intelligence: 'Inteligencję', Wisdom: 'Mądrość', Charisma: 'Charyzmę' },
  skills: {
    acrobatics: 'akrobatyka', 'animal-handling': 'opieka nad zwierzętami', arcana: 'wiedza tajemna', athletics: 'atletyka',
    deception: 'oszustwo', history: 'historia', insight: 'intuicja', intimidation: 'zastraszanie', investigation: 'śledztwo',
    medicine: 'medycyna', nature: 'przyroda', perception: 'percepcja', performance: 'występy', persuasion: 'perswazja',
    religion: 'religia', 'sleight-of-hand': 'zwinne dłonie', stealth: 'skradanie', survival: 'przetrwanie'
  },
  speeds: { walk: '', burrow: 'kopanie ', climb: 'wspinaczka ', fly: 'lot ', swim: 'pływanie ' },
  senses: { darkvision: 'widzenie w ciemności', blindsight: 'ślepowidzenie', truesight: 'prawdziwe widzenie', tremorsense: 'wyczuwanie drgań' },
  languages: {
    Common: 'wspólny', Draconic: 'smoczy', Abyssal: 'otchłanny', Infernal: 'piekielny', Giant: 'olbrzymi', Elvish: 'elficki',
    Ignan: 'ignan', Aquan: 'aquan', Terran: 'terran', Auran: 'auran', Sylvan: 'sylvański', Undercommon: 'podwspólny',
    Goblin: 'gobliński', Celestial: 'niebiański', 'Deep Speech': 'mowa głębin', Orc: 'orkowy', Gnomish: 'gnomi',
    Dwarvish: 'krasnoludzki', Sphinx: 'sfinksów', all: 'wszystkie', Gnoll: 'gnolli', Primordial: 'pierwotny', Druidic: 'druidyczny',
    'any one language (usually Common)': 'jeden dowolny (zwykle wspólny)', 'any two languages': 'dwa dowolne',
    'any six languages': 'sześć dowolnych', 'the languages it knew in life': 'znane za życia',
    'any languages it knew in life': 'znane za życia', 'one language known by its creator': 'jeden język twórcy',
    "understands the languages of its creator but can't speak": 'rozumie języki twórcy, nie mówi',
    "understands all languages it spoke in life but can't speak": 'rozumie języki znane za życia, nie mówi'
  },

  actionNames: {
    'Multiattack': 'Wieloatak', 'Bite': 'Ugryzienie', 'Bites': 'Ugryzienia', 'Claw': 'Pazur', 'Claws': 'Pazury', 'Tail': 'Ogon',
    'Magic Resistance': 'Odporność na magię', 'Amphibious': 'Ziemnowodny', 'Legendary Resistance': 'Legendarna odporność',
    'Innate Spellcasting': 'Wrodzone rzucanie czarów', 'Spellcasting': 'Rzucanie czarów', 'Shapechanger': 'Zmiennokształtny',
    'Keen Smell': 'Wyostrzony węch', 'Keen Hearing': 'Wyostrzony słuch', 'Keen Sight': 'Wyostrzony wzrok',
    'Keen Hearing and Smell': 'Wyostrzony słuch i węch', 'Keen Hearing and Sight': 'Wyostrzony słuch i wzrok',
    'Keen Sight and Smell': 'Wyostrzony wzrok i węch', 'Detect': 'Wykrywanie', 'Frightful Presence': 'Przerażająca obecność',
    'Tail Attack': 'Atak ogonem', 'Wing Attack': 'Atak skrzydłami', 'Claw Attack': 'Atak pazurami', 'Breath Weapons': 'Zionięcie',
    'Fire Breath': 'Ogniste zionięcie', 'Cold Breath': 'Lodowe zionięcie', 'Acid Breath': 'Kwasowe zionięcie',
    'Lightning Breath': 'Elektryczne zionięcie', 'Poison Breath': 'Trujące zionięcie', 'Steam Breath': 'Parowe zionięcie',
    'Pack Tactics': 'Taktyka stada', 'False Appearance': 'Zwodniczy wygląd', 'Slam': 'Uderzenie', 'Spider Climb': 'Pajęcza wspinaczka',
    'Charge': 'Szarża', 'Trampling Charge': 'Tratująca szarża', 'Pounce': 'Doskok', 'Hooves': 'Kopyta', 'Beak': 'Dziób',
    'Magic Weapons': 'Magiczna broń', 'Angelic Weapons': 'Anielska broń', 'Heated Weapons': 'Rozgrzana broń', 'Swarm': 'Rój',
    'Change Shape': 'Zmiana postaci', 'Rock': 'Głaz', 'Water Breathing': 'Oddychanie wodą', 'Teleport': 'Teleportacja',
    'Devil\'s Sight': 'Diabelski wzrok', 'Hold Breath': 'Wstrzymanie oddechu', 'Talons': 'Szpony', 'Gore': 'Bodnięcie',
    'Sunlight Sensitivity': 'Wrażliwość na słońce', 'Web Walker': 'Chodzenie po sieci', 'Web Sense': 'Czucie sieci', 'Web': 'Sieć',
    'Regeneration': 'Regeneracja', 'Parry': 'Parowanie', 'Sting': 'Żądło', 'Stinger': 'Żądło', 'Invisibility': 'Niewidzialność',
    'Ram': 'Taran', 'Fist': 'Pięść', 'Echolocation': 'Echolokacja', 'Swallow': 'Połknięcie', 'Pseudopod': 'Nibynóżka',
    'Relentless': 'Nieustępliwość', 'Stone Camouflage': 'Kamienny kamuflaż', 'Underwater Camouflage': 'Podwodny kamuflaż',
    'Death Burst': 'Pośmiertny wybuch', 'Death Throes': 'Przedśmiertne drgawki', 'Blood Frenzy': 'Krwawy szał',
    'Illumination': 'Światło', 'Constrict': 'Zduszenie', 'Amorphous': 'Bezkształtny', 'Standing Leap': 'Skok z miejsca',
    'Tentacle': 'Macka', 'Tentacles': 'Macki', 'Immutable Form': 'Niezmienna forma', 'Healing Touch': 'Uzdrawiający dotyk',
    'Siege Monster': 'Potwór oblężniczy', 'Incorporeal Movement': 'Bezcielesny ruch', 'Rejuvenation': 'Odrodzenie', 'Move': 'Ruch',
    'Vampire Weaknesses': 'Słabości wampira', 'Unarmed Strike': 'Cios bez broni', 'Ice Walk': 'Chodzenie po lodzie',
    'Antimagic Susceptibility': 'Podatność na antymagię', 'Heated Body': 'Rozgrzane ciało', 'Hurl Flame': 'Rzut płomieniem',
    'Stomp': 'Tupnięcie', 'Flyby': 'Przelot', 'Etherealness': 'Eteryczność', 'Sure-Footed': 'Pewny krok', 'Ink Cloud': 'Chmura atramentu',
    'Life Drain': 'Wyssanie życia', 'Charm': 'Zauroczenie', 'Misty Escape': 'Mglista ucieczka', 'Cast a Spell': 'Rzucenie czaru',
    'Inscrutable': 'Nieprzenikniony', 'Sneak Attack': 'Podstępny atak', 'Petrifying Gaze': 'Petryfikujące spojrzenie',
    'Reckless': 'Lekkomyślność', 'Split': 'Podział', 'Tusk': 'Kieł', 'Tusks': 'Kły', 'Brute': 'Brutal', 'Surprise Attack': 'Atak z zaskoczenia',
    'Horn': 'Róg', 'Horns': 'Rogi', 'Pincer': 'Szczypce', 'Berserk': 'Szał', 'Damage Transfer': 'Przeniesienie obrażeń',
    'Dark Devotion': 'Mroczne oddanie', 'Elemental Demise': 'Śmierć żywiołu', 'Fey Ancestry': 'Baśniowe pochodzenie',
    'Earth Glide': 'Przenikanie przez ziemię', 'Wakeful': 'Czujny', 'Touch': 'Dotyk', 'Lightning Absorption': 'Pochłanianie elektryczności',
    'Fire Absorption': 'Pochłanianie ognia', 'Engulf': 'Pochłonięcie', 'Stench': 'Smród', 'Rampage': 'Rozjuszenie', 'Brave': 'Odważny',
    'Illusory Appearance': 'Iluzoryczny wygląd', 'Mimicry': 'Naśladownictwo', 'Telepathic Bond': 'Telepatyczna więź',
    'Lightning Storm': 'Burza piorunów', 'Lightning Strike': 'Uderzenie pioruna', 'Paralyzing Touch': 'Paraliżujący dotyk',
    'Rotting Fist': 'Gnijąca pięść', 'Dreadful Glare': 'Straszliwe spojrzenie', 'Attack': 'Atak', 'Undead Fortitude': 'Hart nieumarłych',
    'Limited Telepathy': 'Ograniczona telepatia', 'Divine Awareness': 'Boska świadomość', 'Children of the Night': 'Dzieci nocy',
    'Whirlwind': 'Trąba powietrzna', 'Air Form': 'Forma powietrza', 'Fire Form': 'Forma ognia', 'Water Form': 'Forma wody', 'Roar': 'Ryk',
    'Assassinate': 'Skrytobójstwo', 'Evasion': 'Unikanie', 'Fire Aura': 'Aura ognia', 'Nimble Escape': 'Zwinna ucieczka',
    'Leadership': 'Dowodzenie', 'Martial Advantage': 'Przewaga bojowa', 'Aggressive': 'Agresywny', 'Cunning Action': 'Sprytna akcja',
    'Ambusher': 'Zasadzka', 'Shadow Stealth': 'Skrycie w cieniu', 'Strength Drain': 'Wyssanie siły', 'Withering Touch': 'Więdnący dotyk',
    'Possession': 'Opętanie', 'Horrifying Visage': 'Przerażające oblicze', 'Ethereal Sight': 'Eteryczny wzrok', 'Trunk': 'Trąba',
    'Damage Absorption': 'Pochłanianie obrażeń', 'Slow': 'Spowolnienie', 'Fling': 'Rzut', 'Multiple Heads': 'Wiele głów',
    'Reactive Heads': 'Reagujące głowy', 'Reactive': 'Reaktywny', 'Grappler': 'Zapaśnik', 'Adhesive': 'Lepki', 'Transparent': 'Przezroczysty',
    'Ooze Cube': 'Szlamowy sześcian', 'Corrode Metal': 'Korozja metalu', 'Turn Resistance': 'Odporność na odpędzanie',
    'Turning Defiance': 'Opór przed odpędzaniem', 'Unusual Nature': 'Niezwykła natura', 'Spores': 'Zarodniki', 'Shriek': 'Wrzask',
    'Antennae': 'Czułki', 'Rust Metal': 'Rdzewienie metalu', 'Iron Scent': 'Węch żelaza', 'Tail Spike': 'Kolec ogonowy', 'Snake Hair': 'Wężowe włosy',
    'Luring Song': 'Wabiąca pieśń', 'Water Jet': 'Strumień wody', 'Blood Drain': 'Wyssanie krwi', 'Tunneler': 'Drążenie tuneli',
    'Vine': 'Pnącze', 'Vines': 'Pnącza', 'Rotting Touch': 'Gnijący dotyk', 'Horror Nimbus': 'Nimb grozy',
    'Shortsword': 'Krótki miecz', 'Longsword': 'Długi miecz', 'Greatsword': 'Dwuręczny miecz', 'Scimitar': 'Sejmitar', 'Rapier': 'Rapier',
    'Dagger': 'Sztylet', 'Longbow': 'Długi łuk', 'Shortbow': 'Krótki łuk', 'Light Crossbow': 'Lekka kusza', 'Heavy Crossbow': 'Ciężka kusza',
    'Hand Crossbow': 'Ręczna kusza', 'Spear': 'Włócznia', 'Greataxe': 'Dwuręczny topór', 'Battleaxe': 'Topór bojowy', 'Handaxe': 'Toporek',
    'Javelin': 'Oszczep', 'Club': 'Pałka', 'Greatclub': 'Maczuga', 'Morningstar': 'Morgensztern', 'Mace': 'Buzdygan', 'Glaive': 'Glewia',
    'War Pick': 'Nadziak', 'Warhammer': 'Młot bojowy', 'Maul': 'Dwuręczny młot', 'Whip': 'Bicz', 'Trident': 'Trójząb', 'Pike': 'Pika',
    'Harpoon': 'Harpun', 'Halberd': 'Halabarda', 'Quarterstaff': 'Kij', 'Sling': 'Proca', 'Flail': 'Korbacz', 'Lance': 'Kopia', 'Fork': 'Widły',
    'Chain': 'Łańcuch', 'Beard': 'Broda', 'Pincers': 'Szczypce', 'Tendril': 'Wić', 'Reel': 'Przyciągnięcie', 'Heart Sight': 'Wejrzenie w serce',
    'Enslave': 'Zniewolenie', 'Tail Swipe': 'Zamach ogonem', 'Psychic Drain': 'Wyssanie psychiki', 'Mucous Cloud': 'Chmura śluzu', 'Probing Telepathy': 'Badawcza telepatia',
    'Acid Spray': 'Kwasowy rozbryzg', 'Rake': 'Rozszarpanie', 'Barbed Hide': 'Kolczasta skóra', 'Steadfast': 'Niezachwiany', 'Corrosive Form': 'Żrąca forma',
    'Deadly Leap': 'Śmiertelny skok', 'Animate Chains': 'Ożywienie łańcuchów', 'Unnerving Mask': 'Niepokojąca maska', 'Sense Magic': 'Wyczucie magii', 'Haste': 'Przyspieszenie',
    'Acid Absorption': 'Pochłanianie kwasu', 'Moan': 'Jęk', 'Phantasms': 'Fantazmaty', 'Light Sensitivity': 'Wrażliwość na światło', 'Shielded Mind': 'Osłonięty umysł',
    'Crush': 'Zgniecenie', 'Darkness Aura': 'Aura ciemności', 'Two-Headed': 'Dwugłowy', 'Two Heads': 'Dwie głowy', 'Poisoned Dart': 'Zatruta strzałka',
    'Gnome Cunning': 'Gnomi spryt', 'Create Whirlwind': 'Stworzenie trąby powietrznej', 'Read Thoughts': 'Czytanie myśli', 'Fetid Cloud': 'Cuchnąca chmura', 'Fey Charm': 'Baśniowy urok',
    'Speak with Beasts and Plants': 'Rozmowa ze zwierzętami i roślinami', 'Tree Stride': 'Krok przez drzewa', 'Enlarge': 'Powiększenie', 'Duergar Resilience': 'Odporność duergarów', 'Blinding Breath': 'Oślepiające zionięcie',
    'Hellish Weapons': 'Piekielna broń', 'Water Susceptibility': 'Podatność na wodę', 'Aversion of Fire': 'Lęk przed ogniem', 'Turn Defiance': 'Opór przed odpędzaniem', 'Blinding Spittle': 'Oślepiająca plwocina',
    'Aberrant Ground': 'Wynaturzony grunt', 'Gibbering': 'Bełkot', 'Shield Bash': 'Uderzenie tarczą', 'Petrifying Breath': 'Petryfikujące zionięcie', 'Invisible Passage': 'Niewidzialne przejście',
    'Spiked Bone Club': 'Kolczasta kościana pałka', 'Blind Senses': 'Ślepe zmysły', 'Spit Poison': 'Plucie jadem', 'Wall of Ice': 'Ściana lodu', 'Frost Breath': 'Mroźne zionięcie',
    'Faultless Tracker': 'Niezawodny tropiciel', 'Sword': 'Miecz', 'Tentacle Attack or Fling': 'Atak macką lub rzut', 'Freedom of Movement': 'Swoboda ruchu', 'Intoxicating Touch': 'Odurzający dotyk',
    'Hellish Rejuvenation': 'Piekielne odrodzenie', 'Cantrip': 'Sztuczka', 'Frightening Gaze': 'Przerażające spojrzenie', 'Disrupt Life': 'Zakłócenie życia', 'Running Leap': 'Skok z rozbiegu',
    'Heavy Club': 'Ciężka pałka', 'Spiked Shield': 'Kolczasta tarcza', 'Ignited Illumination': 'Płomienne światło', 'Tail Spike Regrowth': 'Odrastanie kolców', 'Labyrinthine Recall': 'Pamięć labiryntu',
    'Beast of Burden': 'Zwierzę juczne', 'Blinding Dust': 'Oślepiający pył', 'Blasphemous Word': 'Bluźniercze słowo', 'Channel Negative Energy': 'Przywołanie negatywnej energii', 'Whirlwind of Sand': 'Piaskowa trąba',
    'Nightmare Haunting': 'Nawiedzanie koszmarami', 'Night Hag Items': 'Przedmioty nocnej wiedźmy', 'Ethereal Stride': 'Eteryczny krok', 'Confer Fire Resistance': 'Nadanie odporności na ogień', 'Tentacle Slam': 'Uderzenie mackami',
    'Ethereal Jaunt': 'Eteryczna wędrówka', 'Fear Aura': 'Aura strachu', 'Divine Eminence': 'Boska wzniosłość', 'Keen Senses': 'Wyostrzone zmysły', 'Tail Stinger': 'Żądło na ogonie',
    'Scare': 'Straszenie', 'Limited Magic Immunity': 'Ograniczona niewrażliwość na magię', 'Grasping Tendrils': 'Chwytne wici', 'Smother': 'Duszenie', 'Limited Amphibiousness': 'Ograniczona ziemnowodność',
    'Shark Telepathy': 'Telepatia z rekinami', 'Death Glare': 'Śmiertelne spojrzenie', 'Horrific Appearance': 'Przerażający wygląd', 'Sunlight Weakness': 'Słabość na słońce', 'Shield': 'Tarcza',
    'Bound': 'Związany', 'Spell Storing': 'Przechowywanie czaru', 'Slaying Longbow': 'Zabójczy długi łuk', 'Flying Sword': 'Latający miecz', 'Searing Burst': 'Palący wybuch',
    'Blinding Gaze': 'Oślepiające spojrzenie', 'Rock Catching': 'Łapanie głazów', 'Draining Kiss': 'Wysysający pocałunek', 'Beaks': 'Dzioby', 'Chomp': 'Chapnięcie',
    'Reflective Carapace': 'Odbijający pancerz', 'Animate Trees': 'Ożywienie drzew', 'Shimmering Shield': 'Migotliwa tarcza', 'Heal Self': 'Samoleczenie', 'Stunning Screech': 'Ogłuszający wrzask',
    'Whelm': 'Zalanie', 'Freeze': 'Zamarzanie', 'Shock': 'Porażenie', 'Consume Life': 'Pochłonięcie życia', 'Ephemeral': 'Ulotny',
    'Variable Illumination': 'Zmienne światło', 'Snow Camouflage': 'Śnieżny kamuflaż', 'Create Specter': 'Stworzenie widma', 'Treasure Sense': 'Węch skarbów'
  },

  // Zdolności o stałym brzmieniu: klucz = tekst SRD z podmiotem zamienionym na "X"
  fixed: {
    'X has advantage on saving throws against spells and other magical effects.': 'Ma przewagę w rzutach obronnych przeciwko czarom i innym efektom magicznym.',
    'X can breathe air and water.': 'Może oddychać powietrzem i wodą.',
    'X can breathe only underwater.': 'Może oddychać tylko pod wodą.',
    'If X fails a saving throw, it can choose to succeed instead.': 'Gdy obleje rzut obronny, może zamiast tego uznać go za udany.',
    'X makes a Wisdom (Perception) check.': 'Wykonuje test Mądrości (Percepcja).',
    'X makes a tail attack.': 'Wykonuje atak ogonem.',
    'X makes one claw attack.': 'Wykonuje jeden atak pazurami.',
    "X has advantage on an attack roll against a creature if at least one of X's allies is within 5 ft. of the creature and the ally isn't incapacitated.": 'Ma przewagę w ataku na stworzenie, jeśli w promieniu 5 ft od celu jest sojusznik, który nie jest obezwładniony.',
    'X can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check.': 'Wspina się po trudnych powierzchniach, także po suficie, bez testu cechy.',
    "X's weapon attacks are magical.": 'Jego ataki bronią są magiczne.',
    "Magical darkness doesn't impede X's darkvision.": 'Magiczna ciemność nie ogranicza jego widzenia w ciemności.',
    'While in sunlight, X has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.': 'W świetle słońca ma utrudnienie w atakach i testach Mądrości (Percepcja) opartych na wzroku.',
    'X ignores movement restrictions caused by webbing.': 'Pajęczyny nie ograniczają jego ruchu.',
    'While in contact with a web, X knows the exact location of any other creature in contact with the same web.': 'Dotykając sieci, zna dokładne położenie każdego stworzenia, które też jej dotyka.',
    "X can't use its blindsight while deafened.": 'Nie może używać ślepowidzenia, gdy jest ogłuchły.',
    'X has advantage on Dexterity (Stealth) checks made to hide in rocky terrain.': 'Ma przewagę w testach Zręczności (Skradanie) przy ukrywaniu się w skalistym terenie.',
    'X has advantage on Dexterity (Stealth) checks made while underwater.': 'Ma przewagę w testach Zręczności (Skradanie) pod wodą.',
    "X has advantage on melee attack rolls against any creature that doesn't have all its hit points.": 'Ma przewagę w atakach wręcz przeciwko stworzeniom, które nie mają pełnych PW.',
    'X can move through a space as narrow as 1 inch wide without squeezing.': 'Przechodzi przez szczeliny szerokie na 1 cal bez przeciskania się.',
    'X is immune to any spell or effect that would alter its form.': 'Jest niewrażliwy na czary i efekty, które zmieniłyby jego postać.',
    'X deals double damage to objects and structures.': 'Zadaje podwójne obrażenia przedmiotom i budowlom.',
    'X can take the Disengage or Hide action as a bonus action on each of its turns.': 'W każdej swojej turze może akcją dodatkową wykonać Odstąpienie lub Ukrycie.',
    "X doesn't provoke an opportunity attack when it flies out of an enemy's reach.": 'Nie prowokuje ataku okazyjnego, gdy wylatuje z zasięgu wroga.',
    "X has advantage on saving throws against being charmed, and magic can't put X to sleep.": 'Ma przewagę w rzutach obronnych przeciwko oczarowaniu, a magia nie może go uśpić.',
    'X has advantage on saving throws against being frightened.': 'Ma przewagę w rzutach obronnych przeciwko przestraszeniu.',
    'At the start of its turn, X can gain advantage on all melee weapon attack rolls it makes during that turn, but attack rolls against it have advantage until the start of its next turn.': 'Na początku swojej tury może zyskać przewagę we wszystkich atakach wręcz w tej turze, ale do początku jego następnej tury ataki przeciwko niemu mają przewagę.',
    'X can move through other creatures and objects as if they were difficult terrain.': 'Przechodzi przez stworzenia i przedmioty tak, jakby były trudnym terenem.',
    'It takes 5 (1d10) force damage if it ends its turn inside an object.': 'Otrzymuje 5 (1k10) obrażeń od mocy, jeśli zakończy turę wewnątrz przedmiotu.',
    'The target must succeed on a saving throw or be knocked prone.': 'Cel musi wykonać udany rzut obronny albo zostaje powalony.'
  },

  numberWords: { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 },

  // ---------- POMOCNICZE ----------
  dice: function(text) {
    return text.replace(/(\d+)\s*d\s*(\d+)/g, '$1k$2');
  },

  actionName: function(name) {
    var m = String(name || '').match(/^(.*?)(\s*\(.*\))?$/);
    var note = (m[2] || '')
      .replace(/Recharge (\d)[-–](\d)/i, 'odnawia się na $1–$2').replace(/Recharge (\d)/i, 'odnawia się na $1')
      .replace(/Recharges after a Short or Long Rest/i, 'odnawia się po odpoczynku').replace(/Recharges after a Long Rest/i, 'odnawia się po długim odpoczynku')
      .replace(/(\d+)\/Day/i, '$1/dzień').replace(/Costs (\d) Actions/i, 'kosztuje $1 akcje')
      .replace(/Hybrid Form Only/i, 'tylko hybryda').replace(/Humanoid Form Only/i, 'tylko humanoid');
    return (this.actionNames[m[1]] || m[1]) + note;
  },

  damageTraits: function(list) {
    var self = this;
    return (list || []).map(function(text) {
      if (self.damage[text]) return self.damage[text];
      var m = text.match(/^((?:bludgeoning|piercing|slashing|, | and |and )+) from (nonmagical|magic) (?:weapons|attacks)(.*)$/);
      if (!m) return text;
      var kinds = (m[1].match(/bludgeoning|piercing|slashing/g) || []).map(function(k) { return self.damage[k]; });
      var note = m[2] === 'magic' ? 'magiczna broń dobrych istot' : 'broń niemagiczna';
      if (/silvered/.test(m[3])) note += ' i nieposrebrzana';
      if (/adamantine/.test(m[3])) note += ' i nieadamantowa';
      if (/stoneskin/.test(m[3])) note += ', z czaru Kamienna Skóra';
      return kinds.join(', ') + ' (' + note + ')';
    });
  },

  language: function(text) {
    var self = this;
    if (this.languages[text]) return this.languages[text];
    return text.replace(/^telepathy (\d+) ft\.?/, 'telepatia $1 ft')
      .replace(/^understands (\w+(?: Speech)?)(?: and (\w+))?( but can't speak(?: it)?)?$/, function(all, a, b, mute) {
        return 'rozumie ' + (self.languages[a] || a) + (b ? ' i ' + (self.languages[b] || b) : '') + (mute ? ', nie mówi' : '');
      });
  },

  // ---------- TŁUMACZENIE OPISÓW ----------
  // Podmiot zdania ("The adult red dragon", "The swarm") -> "X"
  neutral: function(sentence, subject) {
    return subject ? sentence.replace(new RegExp('\\b[Tt]he ' + subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), 'X') : sentence;
  },

  damageText: function(text) {
    var self = this;
    var kinds = Object.keys(this.damageOf).join('|');
    return text.replace(new RegExp('(\\d+)(?: \\((\\d+)d(\\d+)(?: ([+-]) (\\d+))?\\))? (' + kinds + ') damage', 'g'),
      function(all, avg, n, sides, sign, mod, type) {
        return avg + (n ? ' (' + n + 'k' + sides + (sign ? ' ' + sign + ' ' + mod : '') + ')' : '') + ' obrażeń ' + self.damageOf[type];
      });
  },

  save: function(dc, ability) { return 'rzut obronny na ' + this.abilities[ability] + ' DC ' + dc; },

  // "one with its bite and two with its claws" -> "Ugryzienie ×1, Pazury ×2"
  attackList: function(text) {
    var self = this;
    var parts = text.split(/,? and |, /);
    var out = parts.map(function(p) {
      var m = p.match(/^(one|two|three|four|five|six) with its ([a-z ]+)$/);
      if (!m) return null;
      var key = m[2].replace(/\b\w/g, function(ch) { return ch.toUpperCase(); });
      var pl = self.actionNames[key] || self.actionNames[key.replace(/s$/, '')];
      return pl ? pl + ' ×' + self.numberWords[m[1]] : null;
    });
    return out.indexOf(null) === -1 ? out.join(', ') : null;
  },

  // Jedno zdanie -> polski odpowiednik albo null, gdy go nie znamy
  sentence: function(s) {
    var self = this;
    var m;
    if (this.fixed[s]) return this.fixed[s];
    if (s === 'X can use its Frightful Presence.') return 'Może użyć Przerażającej obecności.';

    m = s.match(/^X has advantage on Wisdom \(Perception\) checks that rely on (hearing|smell|sight)(?: or (hearing|smell|sight))?\.$/);
    if (m) {
      var sense = { hearing: 'słuchu', smell: 'węchu', sight: 'wzroku' };
      return 'Ma przewagę w testach Mądrości (Percepcja) opartych na ' + sense[m[1]] + (m[2] ? ' lub ' + sense[m[2]] : '') + '.';
    }
    m = s.match(/^While X remains motionless, it is indistinguishable from .*\.$/);
    if (m) return 'Nieruchomy wygląda jak zwykły przedmiot, roślina lub element otoczenia.';
    m = s.match(/^X can hold its breath for (\d+|one) (minutes?|hours?)\.$/);
    if (m) return 'Może wstrzymać oddech na ' + (m[1] === 'one' ? 1 : m[1]) + (/hour/.test(m[2]) ? ' godz.' : ' min.');
    m = s.match(/^X regains (\d+) hit points at the start of its turn if it has at least 1 hit point\.$/);
    if (m) return 'Na początku swojej tury odzyskuje ' + m[1] + ' PW, jeśli ma co najmniej 1 PW.';
    m = s.match(/^X adds (\d+) to its AC against one melee attack that would hit it\.$/);
    if (m) return 'Dodaje ' + m[1] + ' do KP przeciwko jednemu atakowi wręcz, który by go trafił.';
    if (s === 'To do so, X must see the attacker and be wielding a melee weapon.') return 'Musi widzieć atakującego i trzymać broń do walki wręcz.';
    m = s.match(/^If X takes (\d+) damage or less that would reduce it to 0 hit points, it is reduced to 1 hit point instead\.$/);
    if (m) return 'Jeśli obrażenia nie większe niż ' + m[1] + ' sprowadziłyby go do 0 PW, zostaje z 1 PW.';

    // Wieloatak
    m = s.match(/^(?:X|It then) makes (two|three|four|five|six|seven) (?:melee |ranged )?attacks: (.+)\.$/);
    if (m) {
      var list = this.attackList(m[2]);
      return list ? 'Wykonuje ataki: ' + list + '.' : null;
    }
    m = s.match(/^X makes (two|three|four|five|six) (melee|ranged) attacks\.?$/);
    if (m) return 'Liczba ataków ' + (m[2] === 'melee' ? 'wręcz' : 'dystansowych') + ': ' + this.numberWords[m[1]] + '.';
    m = s.match(/^X makes (two|three|four|five|six) ([a-z]+) attacks\.?$/);
    if (m) {
      var weapon = this.actionNames[m[2].charAt(0).toUpperCase() + m[2].slice(1)];
      return weapon ? 'Wykonuje ataki: ' + weapon + ' ×' + this.numberWords[m[1]] + '.' : null;
    }

    // Zionięcia i inne obszary
    m = s.match(/^X exhales [a-z ]+ in an? (\d+)[- ]foot (cone|line)(?: that is (\d+) (?:feet|ft\.?) wide)?\.$/);
    if (m) return m[2] === 'cone' ? 'Zionie stożkiem ' + m[1] + ' ft.' : 'Zionie linią ' + m[1] + ' ft' + (m[3] ? ' o szerokości ' + m[3] + ' ft' : '') + '.';
    m = s.match(/^Each creature in that (?:area|line|cone) must make a DC (\d+) (\w+) saving throw, taking (.+? damage) on a failed save, or half as much damage on a successful one\.$/);
    if (m && this.abilities[m[2]]) return 'Każde stworzenie w obszarze: ' + this.save(m[1], m[2]) + '. Porażka: ' + this.damageText(m[3]) + ', sukces: połowa.';
    if (s === 'X beats its wings.') return 'Uderza skrzydłami.';
    if (s === 'X can then fly up to half its flying speed.') return 'Potem może przelecieć do połowy prędkości lotu.';
    m = s.match(/^Each creature within (\d+) (?:feet|ft\.) of X must succeed on a DC (\d+) (\w+) saving throw or take (.+? damage) and be knocked prone\.$/);
    if (m) return 'Każde stworzenie w promieniu ' + m[1] + ' ft: ' + this.save(m[2], m[3]) + ' albo ' + this.damageText(m[4]) + ' i powalenie.';

    // Przerażająca obecność
    m = s.match(/^Each creature of X's choice that is within (\d+) (?:feet|ft\.) of X and aware of it must succeed on a DC (\d+) Wisdom saving throw or become frightened for 1 minute\.$/);
    if (m) return 'Każde wybrane stworzenie w promieniu ' + m[1] + ' ft, które jest go świadome: ' + this.save(m[2], 'Wisdom') + ' albo stan Przestraszony na 1 minutę.';
    if (/^A creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success\.$/.test(s)) return 'Rzut można powtarzać na końcu każdej swojej tury; sukces kończy efekt.';
    if (/^The target can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success\.$/.test(s)) return 'Cel powtarza rzut na końcu każdej swojej tury; sukces kończy efekt.';
    m = s.match(/^If a creature's saving throw is successful or the effect ends for it, the creature is immune to X's Frightful Presence for the next 24 hours\.$/);
    if (m) return 'Po udanym rzucie lub końcu efektu stworzenie jest na niego niewrażliwe przez 24 godziny.';

    // Skutki trafienia
    m = s.match(/^If the target is a creature, it must succeed on a DC (\d+) (\w+) saving throw or be knocked prone\.$/);
    if (m) return 'Jeśli cel to stworzenie: ' + this.save(m[1], m[2]) + ' albo zostaje powalone.';
    m = s.match(/^The target is grappled \(escape DC (\d+)\)\.$/);
    if (m) return 'Cel jest pochwycony (uwolnienie DC ' + m[1] + ').';
    m = s.match(/^The target must succeed on a DC (\d+) (\w+) saving throw or be knocked prone\.$/);
    if (m) return 'Cel: ' + this.save(m[1], m[2]) + ' albo zostaje powalony.';
    m = s.match(/^The target must make a DC (\d+) (\w+) saving throw, taking (.+? damage) on a failed save, or half as much damage on a successful one\.$/);
    if (m && self.abilities[m[2]]) return 'Cel: ' + this.save(m[1], m[2]) + '. Porażka: ' + this.damageText(m[3]) + ', sukces: połowa.';
    return null;
  },

  splitSentences: function(text) {
    // "ft." w środku zdania nie kończy zdania
    return text.replace(/\bft\.(?=\s+[a-z(])/g, 'ft\u0001').replace(/([.!?])\s+/g, '$1\u0002').split('\u0002')
      .map(function(s) { return s.replace(/\u0001/g, '.'); }).filter(Boolean);
  },

  // Zwraca { text, full }: full = cały opis jest po polsku
  description: function(desc, subject) {
    var self = this;
    var text = String(desc || '').trim();
    var head = '';
    var m = text.match(/^(Melee or Ranged|Melee|Ranged) (Weapon|Spell) Attack: ([+-]\d+) to hit, (?:reach (\d+) (?:ft\.|feet))?(?:,? ?(?:or )?range (\d+(?:\/\d+)?) (?:ft\.|feet))?, ([^.]*?)\. Hit: ([^.]*)\.\s*/);
    if (m) {
      var kind = { 'Melee or Ranged': 'wręcz lub dystansowy', Melee: 'wręcz', Ranged: 'dystansowy' }[m[1]];
      var hit = this.damageText(m[7])
        .replace(/, or (?=\d)/g, ', albo ').replace(/ or (?=\d)/g, ' lub ')
        .replace(/ if used with two hands(?: to make a melee attack)?/g, ' oburącz').replace(/ in melee/g, ' wręcz').replace(/ at range/g, ' na dystans')
        .replace(/, and the target is grappled \(escape DC (\d+)\)/g, ', a cel jest pochwycony (uwolnienie DC $1)')
        .replace(/, and the target must succeed on a DC (\d+) (\w+) saving throw or be knocked prone/g, function(all, dc, ab) { return ', a cel wykonuje ' + self.save(dc, ab) + ' albo zostaje powalony'; })
        .replace(/, and the target must make a DC (\d+) (\w+) saving throw, taking (.+) on a failed save, or half as much damage on a successful one/g, function(all, dc, ab, dmg) { return ', a cel wykonuje ' + self.save(dc, ab) + ' (porażka: ' + dmg + ', sukces: połowa)'; });
      // Atak łączony opisujemy jako "rzut", bo słowo "dystans" oznacza w walce atak spoza zwarcia
      var reach = m[4] ? 'zasięg ' + m[4] + ' ft' : '';
      var range = m[5] ? (m[4] ? ' lub rzut ' : 'zasięg ') + m[5] + ' ft' : '';
      head = (m[1] === 'Melee or Ranged' ? 'Atak wręcz lub rzut' : 'Atak ' + kind) + (m[2] === 'Spell' ? ' (czar)' : '') + ': ' + m[3] + ' do trafienia, ' +
        reach + range + ', ' + (m[6] === 'one target' ? 'jeden cel' : m[6] === 'one creature' ? 'jedno stworzenie' : 'cel: ' + m[6]) + '. Trafienie: ' + this.dice(hit) + '.';
      text = text.slice(m[0].length);
      if (!text) return { text: head, full: !SRD_LEFTOVER.test(head) };
    }
    var parts = this.splitSentences(this.neutral(text, subject));
    var translated = parts.map(function(s) { return self.sentence(s); });
    if (translated.indexOf(null) === -1 && translated.length) {
      return { text: (head ? head + ' ' : '') + translated.join(' '), full: !SRD_LEFTOVER.test(head) };
    }
    return { text: (head ? head + ' ' : '') + text, full: false };
  },

  // Podmiot opisów różni się między potworami: szukamy go w ich własnych zdaniach
  subjects: function(api) {
    var words = String(api.name).toLowerCase().replace(/,.*$/, '').replace(/\s*\(.*$/, '');
    var tail = words.split(' ');
    var list = [words, tail[tail.length - 1], tail[0], 'swarm'];
    var texts = ['actions', 'legendary_actions', 'reactions', 'special_abilities'].map(function(k) {
      return (api[k] || []).map(function(a) { return a.desc || ''; }).join(' ');
    }).join(' ');
    (texts.match(/\b[Tt]he ([a-z][a-z-]*(?: [a-z][a-z-]*)?) (?:has advantage|can breathe|makes|can use its|exhales|magically|regains)\b/g) || []).forEach(function(s) {
      list.push(s.replace(/^[Tt]he /, '').replace(/ (?:has advantage|can breathe|makes|can use its|exhales|magically|regains)$/, ''));
    });
    return list.filter(function(s, i) { return s && list.indexOf(s) === i; }).sort(function(a, b) { return b.length - a.length; });
  },

  // ---------- POTWÓR Z API -> FORMAT BESTIARIUSZA ----------
  convert: function(api) {
    var self = this;
    var subjects = this.subjects(api);
    var untranslated = 0;
    var toAction = function(prefix) {
      return function(a) {
        var best = null;
        subjects.concat(['']).some(function(subject) {
          var d = self.description(a.desc, subject);
          if (!best || d.full) best = d;
          return d.full;
        });
        // Nieprzetłumaczony tekst pokazujemy z oryginalnym podmiotem
        if (!best.full) { best = self.description(a.desc, ''); untranslated++; }
        return { name: prefix + self.actionName(a.name), desc: best.text };
      };
    };
    var actions = (api.actions || []).map(toAction(''))
      .concat((api.reactions || []).map(toAction('↩ ')))
      .concat((api.legendary_actions || []).map(toAction('⚡ ')))
      .concat((api.special_abilities || []).map(toAction('★ ')));

    var saves = {};
    var skills = {};
    (api.proficiencies || []).forEach(function(p) {
      var idx = p && p.proficiency ? p.proficiency.index : '';
      if (idx.indexOf('saving-throw-') === 0) saves[idx.slice(13)] = p.value;
      else if (idx.indexOf('skill-') === 0) skills[self.skills[idx.slice(6)] || idx.slice(6)] = p.value;
    });

    var speed = Object.keys(this.speeds).filter(function(k) { return api.speed && api.speed[k]; })
      .map(function(k) { return self.speeds[k] + String(api.speed[k]).replace(' ft.', ' ft'); }).join(', ');
    var senses = Object.keys(this.senses).filter(function(k) { return api.senses && api.senses[k]; })
      .map(function(k) { return self.senses[k] + ' ' + String(api.senses[k]).replace(/ft\./g, 'ft').replace("(blind beyond this radius)", '(dalej ślepy)'); });
    if (api.senses && api.senses.passive_perception) senses.push('pasywna percepcja ' + api.senses.passive_perception);

    var type = this.types[api.type] || api.type || 'Potwór';
    if (api.type === 'fiend' && api.subtype === 'devil') type = 'Diabeł';
    else if (api.type === 'fiend' && api.subtype === 'demon') type = 'Demon';
    else if (api.subtype) type += ' (' + (this.subtypes[api.subtype] || api.subtype) + ')';

    return {
      name: this.names[api.index] || api.name,
      nameEn: api.name,
      srd: api.index,
      cr: api.challenge_rating,
      size: this.sizeHexes[api.size] || 1,
      type: type,
      meta: [this.sizes[api.size] || api.size, this.alignments[api.alignment] || api.alignment].filter(Boolean).join(' · '),
      hp: api.hit_points,
      ac: (api.armor_class && api.armor_class[0] && api.armor_class[0].value) || 10,
      speed: speed || '0 ft',
      stats: { str: api.strength, dex: api.dexterity, con: api.constitution, int: api.intelligence, wis: api.wisdom, cha: api.charisma },
      saves: saves,
      skills: skills,
      resistances: this.damageTraits(api.damage_resistances),
      immunities: this.damageTraits(api.damage_immunities),
      vulnerabilities: this.damageTraits(api.damage_vulnerabilities),
      conditionImmunities: (api.condition_immunities || []).map(function(c) { return self.conditions[c.index] || c.name; }),
      senses: senses,
      languages: String(api.languages || '').split(', ').filter(Boolean).map(function(l) { return self.language(l); }),
      actions: actions,
      english: untranslated,
      desc: '',
      image: api.image ? 'https://www.dnd5eapi.co' + api.image : '',
      source: 'SRD 5.1'
    };
  }
};

window.SRD_PL = SRD_PL;
