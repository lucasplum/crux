// ============================================================
//  INFO - PODRĘCZNIK MISTRZA GRY
// ============================================================

// ---------- DANE (pełne opisy do modala) ----------
var INFO_DATA = {
  states: [
    { 
      name: 'Nieprzytomny', en: 'Unconscious',
      icon: '💀', 
      desc: 'Istota jest <strong>obezwładniona</strong>, nie może się poruszać ani mówić.<br>Upuszcza wszystko i jest <strong>powalona</strong>.<br>Automatycznie oblewa rzuty na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.<br><strong>Ataki mają przewagę</strong>, trafienie z 5 ft to krytyk.',
      fullDesc: '<p>Nieprzytomna istota jest <strong>obezwładniona</strong>, nie może się poruszać ani mówić, i nie jest świadoma swojego otoczenia.</p><ul><li>Upuszcza wszystko co trzyma i jest <strong>powalona</strong>.</li><li>Automatycznie oblewa rzuty obronne na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.</li><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li><li>Każdy atak, który trafi nieprzytomną istotę, jest <strong>trafieniem krytycznym</strong>, jeśli atakujący znajduje się w odległości 5 stóp od niej.</li></ul>'
    },
    { 
      name: 'Niewidzialny', en: 'Invisible',
      icon: '👻', 
      desc: 'Niemożliwy do zobaczenia bez magii.<br><strong>Ataki przeciwko niemu mają utrudnienie</strong>, jego ataki mają przewagę.',
      fullDesc: '<p>Niewidzialna istota jest niemożliwa do zobaczenia bez pomocy magii lub specjalnego zmysłu.</p><ul><li>Dla celów ukrycia się, istota jest <strong>silnie zasłonięta</strong>.</li><li>Lokalizacja istoty może być wykryta przez hałas lub ślady.</li><li><strong>Ataki przeciwko niej mają utrudnienie</strong>.</li><li><strong>Jej ataki mają przewagę</strong>.</li></ul>'
    },
    { 
      name: 'Zatruty', en: 'Poisoned',
      icon: '☠️', 
      desc: 'Ma <strong>utrudnienie</strong> na ataki i testy umiejętności.',
      fullDesc: '<p>Zatruta istota ma <strong>utrudnienie</strong> na rzuty ataku i testy umiejętności.</p><p>Stan zatrucia nie wpływa na obrażenia od trucizny – dotyczy tylko testów.</p>'
    },
    { 
      name: 'Pochwycony', en: 'Grappled',
      icon: '🤝', 
      desc: 'Prędkość spada do <strong>0</strong>.<br>Stan kończy się, gdy porywacz jest <strong>obezwładniony</strong>.',
      fullDesc: '<p>Pochwycona istota ma prędkość <strong>0</strong> i nie może korzystać z żadnych premii do prędkości.</p><ul><li>Stan kończy się, jeśli porywacz zostanie <strong>obezwładniony</strong>.</li><li>Stan kończy się również, jeśli efekt usunie pochwyconą istotę z zasięgu porywacza.</li></ul>'
    },
    { 
      name: 'Oślepiony', en: 'Blinded',
      icon: '👁️', 
      desc: 'Nie widzi, automatycznie oblewa testy wymagające wzroku.<br><strong>Ataki przeciwko niemu mają przewagę</strong>, jego ataki mają utrudnienie.',
      fullDesc: '<p>Oślepiona istota nie widzi i automatycznie oblewa testy umiejętności wymagające wzroku.</p><ul><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li><li><strong>Jej ataki mają utrudnienie</strong>.</li></ul>'
    },
    { 
      name: 'Zauroczony', en: 'Charmed',
      icon: '💗', 
      desc: 'Nie może atakować źródła uroku.<br>Źródło ma <strong>przewagę</strong> w testach towarzyskich.',
      fullDesc: '<p>Zauroczona istota <strong>nie może atakować</strong> źródła uroku ani celować w nie szkodliwymi zdolnościami lub efektami magicznymi.</p><p>Źródło uroku ma <strong>przewagę</strong> na każdy test umiejętności w interakcjach społecznych z istotą.</p>'
    },
    { 
      name: 'Ogłuchły', en: 'Deafened',
      icon: '🔇', 
      desc: 'Nie słyszy, automatycznie oblewa testy wymagające słuchu.',
      fullDesc: '<p>Ogłuchła istota nie słyszy i automatycznie oblewa testy umiejętności wymagające słuchu.</p>'
    },
    { 
      name: 'Przerażony', en: 'Frightened',
      icon: '😨', 
      desc: 'Ma <strong>utrudnienie</strong> na testy i ataki, gdy źródło strachu jest w zasięgu wzroku.<br>Nie może zbliżyć się do źródła strachu.',
      fullDesc: '<p>Przerażona istota ma <strong>utrudnienie</strong> na testy umiejętności i rzuty ataku, gdy źródło strachu jest w linii wzroku.</p><p>Nie może dobrowolnie zbliżyć się do źródła strachu.</p>'
    },
    { 
      name: 'Obezwładniony', en: 'Incapacitated',
      icon: '💫', 
      desc: '<strong>Nie może wykonywać akcji ani reakcji</strong>.',
      fullDesc: '<p>Obezwładniona istota <strong>nie może wykonywać akcji ani reakcji</strong>.</p><p>Nie może również koncentrować się na czarach.</p>'
    },
    { 
      name: 'Sparaliżowany', en: 'Paralyzed',
      icon: '🧊', 
      desc: 'Jest <strong>obezwładniony</strong>, nie może się ruszać ani mówić.<br>Automatycznie oblewa rzuty na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.<br><strong>Ataki mają przewagę</strong>, trafienie z 5 ft to krytyk.',
      fullDesc: '<p>Sparaliżowana istota jest <strong>obezwładniona</strong> i nie może się poruszać ani mówić.</p><ul><li>Automatycznie oblewa rzuty obronne na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.</li><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li><li>Każdy atak, który trafi sparaliżowaną istotę, jest <strong>trafieniem krytycznym</strong>, jeśli atakujący znajduje się w odległości 5 stóp od niej.</li></ul>'
    },
    { 
      name: 'Skamieniały', en: 'Petrified',
      icon: '🪨', 
      desc: 'Przemieniony w kamień, <strong>obezwładniony</strong>.<br>Ma <strong>odporność na wszystkie obrażenia</strong>.<br>Ataki mają przewagę, automatycznie oblewa rzuty na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.',
      fullDesc: '<p>Skamieniała istota jest przemieniona w kamień (lub inną substancję). Jej waga wzrasta 10-krotnie.</p><ul><li>Jest <strong>obezwładniona</strong>, nie może się poruszać ani mówić.</li><li>Ma <strong>odporność na wszystkie obrażenia</strong>.</li><li>Jest odporna na trucizny i choroby.</li><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li><li>Automatycznie oblewa rzuty na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.</li></ul>'
    },
    { 
      name: 'Powałony', en: 'Prone',
      icon: '⬇️', 
      desc: 'Może tylko <strong>pełzać</strong>.<br><strong>Ataki w zwarciu mają przewagę</strong>, na dystans utrudnienie.<br>Ma utrudnienie na własne ataki.',
      fullDesc: '<p>Powałona istota może tylko <strong>pełzać</strong>, dopóki nie wstanie.</p><ul><li><strong>Ataki w zwarciu przeciwko niej mają przewagę</strong>.</li><li><strong>Ataki na dystans przeciwko niej mają utrudnienie</strong>.</li><li>Ma <strong>utrudnienie</strong> na własne rzuty ataku.</li><li>Wstanie kosztuje połowę prędkości.</li></ul>'
    },
    { 
      name: 'Unieruchomiony', en: 'Restrained',
      icon: '⛓️', 
      desc: 'Prędkość <strong>0</strong>.<br><strong>Ataki przeciwko niemu mają przewagę</strong>, jego ataki mają utrudnienie.<br>Utrudnienie na rzuty <span class="tag">ZRĘCZNOŚĆ</span>.',
      fullDesc: '<p>Unieruchomiona istota ma prędkość <strong>0</strong> i nie może korzystać z bonusów do prędkości.</p><ul><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li><li><strong>Jej ataki mają utrudnienie</strong>.</li><li>Ma <strong>utrudnienie</strong> na rzuty obronne na <span class="tag">ZRĘCZNOŚĆ</span>.</li></ul>'
    },
    { 
      name: 'Ogłuszony', en: 'Stunned',
      icon: '💥', 
      desc: 'Jest <strong>obezwładniony</strong>, nie może się ruszać.<br>Automatycznie oblewa rzuty na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.<br><strong>Ataki mają przewagę</strong>.',
      fullDesc: '<p>Ogłuszona istota jest <strong>obezwładniona</strong>, nie może się poruszać i mówi tylko z trudem.</p><ul><li>Automatycznie oblewa rzuty obronne na <span class="tag">SIŁĘ</span> i <span class="tag">ZRĘCZNOŚĆ</span>.</li><li><strong>Ataki przeciwko niej mają przewagę</strong>.</li></ul>'
    },
    { 
      name: 'Wyczerpanie', en: 'Exhaustion',
      icon: '🥱', 
      desc: 'Mierzone w <strong>6 poziomach</strong>:<br><br>' +
      '<table class="info-table">' +
        '<tr><th>Poziom</th><th>Efekt</th></tr>' +
        '<tr><td class="level">1</td><td>Utrudnienie na testy umiejętności</td></tr>' +
        '<tr><td class="level">2</td><td>Prędkość zmniejszona o połowę</td></tr>' +
        '<tr><td class="level">3</td><td>Utrudnienie na ataki i rzuty obronne</td></tr>' +
        '<tr><td class="level">4</td><td>Maksymalne HP zmniejszone o połowę</td></tr>' +
        '<tr><td class="level">5</td><td>Prędkość 0</td></tr>' +
        '<tr><td class="level level-6">6</td><td class="level-6">Śmierć</td></tr>' +
      '</table><br>' +
      '<strong>Długi odpoczynek</strong> redukuje poziom o 1 (przy jedzeniu i piciu).',
      fullDesc: '<p>Wyczerpanie jest mierzone w <strong>6 poziomach</strong>. Efekt może dodać jeden lub więcej poziomów.</p>' +
      '<table class="modal-table">' +
        '<tr><th>Poziom</th><th>Efekt</th></tr>' +
        '<tr><td class="level">1</td><td>Utrudnienie na testy umiejętności</td></tr>' +
        '<tr><td class="level">2</td><td>Prędkość zmniejszona o połowę</td></tr>' +
        '<tr><td class="level">3</td><td>Utrudnienie na ataki i rzuty obronne</td></tr>' +
        '<tr><td class="level">4</td><td>Maksymalne HP zmniejszone o połowę</td></tr>' +
        '<tr><td class="level">5</td><td>Prędkość 0</td></tr>' +
        '<tr><td class="level level-6">6</td><td class="level-6">Śmierć</td></tr>' +
      '</table><br>' +
      '<p>Istota cierpi efekty swojego obecnego poziomu oraz wszystkich niższych.</p>' +
      '<p><strong>Długi odpoczynek</strong> redukuje poziom wyczerpania o 1 (pod warunkiem spożycia jedzenia i picia).</p>' +
      '<p>Przywrócenie z martwych również redukuje wyczerpanie o 1 poziom.</p>'
    }
  ],
  actions: [
    { name: 'Atak', en: 'Attack', icon: '⚔️', desc: 'Wykonaj <strong>jeden atak</strong> wręcz lub dystansowy.', fullDesc: '<p>Wykonujesz <strong>jeden atak</strong> wręcz lub dystansowy.</p><p>Niektóre zdolności (np. <span class="tag">Dodatkowy Atak</span>) pozwalają na wykonanie więcej niż jednego ataku w ramach tej samej akcji.</p>' },
    { name: 'Rzucenie Czaru', en: 'Cast a Spell', icon: '🔮', desc: 'Rzuć czar. Komponenty: <span class="tag">V</span> werbalne, <span class="tag">S</span> somatyczne, <span class="tag">M</span> materialne.', fullDesc: '<p>Rzucasz czar z czasem rzucania 1 akcja.</p><p><strong>Komponenty:</strong></p><ul><li><span class="tag">V</span> – werbalne (wypowiedzenie magicznych słów)</li><li><span class="tag">S</span> – somatyczne (gesty dłoni)</li><li><span class="tag">M</span> – materialne (składniki, np. surowce)</li></ul>' },
    { name: 'Zryw', en: 'Dash', icon: '🏃', desc: 'Zyskujesz <strong>dodatkowy ruch</strong> równy prędkości.', fullDesc: '<p>Zyskujesz <strong>dodatkowy ruch</strong> w tej turze równy twojej prędkości.</p><p>Możesz go wykorzystać w dowolnym momencie tury.</p>' },
    { name: 'Wycofanie', en: 'Disengage', icon: '💨', desc: 'Ruch <strong>nie prowokuje okazyjnych ataków</strong>.', fullDesc: '<p>Twój ruch w tej turze <strong>nie prowokuje okazyjnych ataków</strong> ze strony wrogów.</p><p>Działa do końca twojej tury.</p>' },
    { name: 'Unik', en: 'Dodge', icon: '🛡️', desc: 'Ataki przeciwko tobie mają <strong>utrudnienie</strong>, rzuty <span class="tag">ZRĘCZNOŚĆ</span> mają <strong>przewagę</strong>.', fullDesc: '<p>Do początku twojej następnej tury każdy rzut ataku wykonany przeciwko tobie ma <strong>utrudnienie</strong> (o ile widzisz wroga).</p><p>Zyskujesz też <strong>przewagę</strong> do rzutów obronnych na <span class="tag">ZRĘCZNOŚĆ</span>.</p>' },
    { name: 'Pomoc', en: 'Help', icon: '🤝', desc: 'Sojusznik ma <strong>przewagę</strong> na następny atak przeciwko celowi.', fullDesc: '<p>Wybierasz sojusznika. Ma on <strong>przewagę</strong> na następny rzut ataku przeciwko wybranemu przez ciebie wrogowi.</p><p>Możesz też pomóc w teście umiejętności – wtedy sojusznik ma przewagę na ten test.</p>' },
    { name: 'Ukrycie', en: 'Hide', icon: '👻', desc: 'Test <span class="tag">ZRĘCZNOŚĆ</span> (Skradanie) przeciwko <strong>Pasywnej Percepcji</strong>.', fullDesc: '<p>Wykonujesz test <span class="tag">ZRĘCZNOŚĆ</span> (Skradanie się), próbując zniknąć z oczu wrogom.</p><p>Wymaga <strong>osłony</strong> lub <strong>mroku</strong>.</p><p>Twój wynik jest porównywany z <strong>Pasywną Percepcją</strong> wrogów.</p>' },
    { name: 'Przygotowanie', en: 'Ready', icon: '⏳', desc: 'Wybierz <strong>akcję i wyzwalacz</strong>. Użyj jako reakcji.', fullDesc: '<p>Wybierasz <strong>akcję</strong> do wykonania i <strong>wyzwalacz</strong>, który ją uruchomi.</p><p>Gdy wyzwalacz nastąpi, możesz użyć <strong>reakcji</strong> aby wykonać przygotowaną akcję.</p>' },
    { name: 'Szukanie', en: 'Search', icon: '🔍', desc: 'Test <span class="tag">MĄDROŚĆ</span> (Percepcja) lub <span class="tag">INTELIGENCJA</span> (Śledztwo).', fullDesc: '<p>Wykonujesz test <span class="tag">MĄDROŚĆ</span> (Percepcja) lub <span class="tag">INTELIGENCJA</span> (Śledztwo).</p><p>Percepcja służy do zauważania rzeczy, Śledztwo do analizowania i znajdowania wskazówek.</p>' },
    { name: 'Użycie Przedmiotu', en: 'Use an Object', icon: '🔧', desc: 'Użyj przedmiotu (np. mikstury, narzędzia).', fullDesc: '<p>Używasz przedmiotu – np. pijesz miksturę, używasz narzędzi złodziejskich, otwierasz drzwi.</p><p>Interakcja z jednym przedmiotem na turę jest darmowa – ta akcja pozwala na użycie dodatkowego.</p>' }
  ],
  move: [
    { name: 'Prędkość', en: 'Speed', icon: '🚶', desc: 'Większość postaci: <strong>30 ft (6 ⬡)</strong>. Małe rasy: <strong>25 ft (5 ⬡)</strong>.', fullDesc: '<p>Każda postać i potwór ma <strong>prędkość</strong> – dystans w stopach, który może przebyć w 1 rundzie.</p><p>Większość postaci: <strong>30 ft (6 ⬡)</strong>.<br>Małe rasy: <strong>25 ft (5 ⬡)</strong>.</p><p>Prędkość zakłada krótkie przebiegi w sytuacji zagrożenia.</p>' },
    { name: 'Trudny Teren', en: 'Difficult Terrain', icon: '🌿', desc: 'Każdy ft ruchu kosztuje <strong>2x</strong>.', fullDesc: '<p>W <strong>trudnym terenie</strong> każdy foot ruchu kosztuje <strong>2 stopy</strong> prędkości.</p><p>Przykłady: gęste lasy, bagna, gruzy, strome góry, lód, płytka woda.</p>' },
    { name: 'Chwytanie', en: 'Grapple', icon: '🤼', desc: 'Test <span class="tag">SIŁA</span> (Atletyka). Cel ma <strong>prędkość 0</strong>.', fullDesc: '<p>Wykonujesz test <span class="tag">SIŁA</span> (Atletyka) przeciwko testowi <span class="tag">SIŁA</span> (Atletyka) lub <span class="tag">ZRĘCZNOŚĆ</span> (Akrobatyka) celu.</p><p>Jeśli wygrasz, cel ma <strong>prędkość 0</strong> i jest pochwycony.</p><p>Stan kończy się, gdy porywacz jest obezwładniony lub odepchnięty.</p>' },
    { name: 'Popchnięcie', en: 'Shove', icon: '👊', desc: '<strong>Pował</strong> lub <strong>popchnij</strong> 5 ft.', fullDesc: '<p>Wykonujesz test <span class="tag">SIŁA</span> (Atletyka) przeciwko testowi <span class="tag">SIŁA</span> (Atletyka) lub <span class="tag">ZRĘCZNOŚĆ</span> (Akrobatyka) celu.</p><p>Jeśli wygrasz, możesz <strong>powalić</strong> cel lub <strong>popchnąć</strong> go 5 stóp od siebie.</p>' },
    { name: 'Okazyjny Atak', en: 'Opportunity Attack', icon: '⚡', desc: 'Reakcja: <strong>jeden atak wręcz</strong> gdy wróg wychodzi z zasięgu.', fullDesc: '<p>Gdy wróg <strong>wychodzi z twojego zasięgu</strong> (bez użycia Wycofania), możesz użyć <strong>reakcji</strong> aby wykonać jeden atak wręcz przeciwko niemu.</p>' },
    { name: 'Wspinaczka/Pływanie', en: 'Climbing/Swimming', icon: '🏊', desc: 'Koszt <strong>2x</strong> (jak trudny teren).', fullDesc: '<p>Wspinaczka i pływanie kosztują <strong>2 stopy</strong> ruchu za każdą 1 stopę (jak trudny teren).</p><p>Pomijasz ten dodatkowy koszt, jeśli masz odpowiednią prędkość (wspinaczki lub pływania).</p>' },
    { name: 'Skok', en: 'Jump', icon: '🦘', desc: 'Daleki: <strong>Siła × 5 ft</strong> (z rozbiegiem). Wysoki: <strong>3 + mod. Siły</strong> ft.', fullDesc: '<p><strong>Skok w dal:</strong> Siła × 5 ft (z rozbiegiem 10 ft) lub połowa bez rozbiegu.</p><p><strong>Skok wzwyż:</strong> 3 + mod. Siły ft (z rozbiegiem) lub połowa bez rozbiegu.</p><p>Każdy foot pokonany w skoku kosztuje foot ruchu.</p>' },
    { name: 'Darmowa Interakcja', en: 'Free Interaction', icon: '🎁', desc: 'Raz na turę: wyciągnąć broń, otworzyć drzwi, podnieść przedmiot.', fullDesc: '<p>Raz na turę możesz za darmo <strong>interakcję z jednym przedmiotem</strong>:</p><ul><li>Wyciągnąć lub schować broń</li><li>Otworzyć lub zamknąć drzwi</li><li>Podnieść przedmiot z ziemi</li><li>Sięgnąć po przedmiot z plecaka</li></ul>' }
  ],
  rest: [
    { name: 'Krótki Odpoczynek', en: 'Short Rest', icon: '☕', desc: '<strong>Czas:</strong> min. 1 godzina.<br><strong>Korzyści:</strong> wydaj <span class="tag">Hit Dice</span> aby odzyskać HP; niektóre zdolności się odnawiają.', fullDesc: '<p><strong>Czas:</strong> minimum 1 godzina.</p><p><strong>Korzyści:</strong></p><ul><li>Możesz wydać <span class="tag">Kości Wytrzymałości</span> (Hit Dice) aby odzyskać HP.</li><li>Niektóre zdolności klasowe się odnawiają.</li></ul>' },
    { name: 'Długi Odpoczynek', en: 'Long Rest', icon: '🛏️', desc: '<strong>Czas:</strong> min. 8h (6h snu + 2h lekkiej aktywności).<br><strong>Korzyści:</strong> pełne HP, wszystkie sloty czarów, połowa Kości Wytrzymałości, wszystkie zdolności.<br>Redukuje <strong>wyczerpanie</strong> o 1 poziom.', fullDesc: '<p><strong>Czas:</strong> minimum 8 godzin (6 godzin snu + 2 godziny lekkiej aktywności).</p><p><strong>Korzyści:</strong></p><ul><li>Pełne HP</li><li>Wszystkie sloty czarów</li><li>Połowa Kości Wytrzymałości (min. 1)</li><li>Wszystkie zdolności klasowe</li><li><strong>Redukcja wyczerpania</strong> o 1 poziom (przy jedzeniu i piciu)</li></ul><p>Nie można skorzystać z więcej niż 1 długiego odpoczynku w ciągu 24 godzin.</p>' },
    { name: 'Gritty Realism (wariant)', en: 'Gritty Realism', icon: '⚠️', desc: 'Krótki: <strong>7 dni</strong>. Długi: <strong>7 dni</strong>. Idealne do survivalu.', fullDesc: '<p><strong>Wariant zasad z podręcznika:</strong></p><p>Krótki odpoczynek trwa <strong>7 dni</strong>.<br>Długi odpoczynek trwa <strong>7 dni</strong>.</p><p>Idealny do kampanii survivalowych, gdzie odpoczynek jest luksusem.</p>' },
    { name: 'Heroic (wariant)', en: 'Heroic', icon: '💤', desc: 'Krótki: <strong>5 minut</strong>. Długi: <strong>1 godzina</strong>. Do szybkich kampanii.', fullDesc: '<p><strong>Wariant zasad z podręcznika:</strong></p><p>Krótki odpoczynek trwa <strong>5 minut</strong>.<br>Długi odpoczynek trwa <strong>1 godzinę</strong>.</p><p>Idealny do szybkich, epickich kampanii z dużą ilością walk.</p>' }
  ],
  vision: [
    { name: 'Jasne Światło', en: 'Bright Light', icon: '☀️', desc: 'Normalna percepcja. Pochodnia: <strong>20 ft</strong>.', fullDesc: '<p><strong>Jasne światło</strong> pozwala większości istot widzieć normalnie.</p><p>Nawet pochmurne dni zapewniają jasne światło.</p><p>Pochodnia: <strong>20 ft</strong> jasnego światła.</p>' },
    { name: 'Słabe Światło', en: 'Dim Light', icon: '🌤️', desc: '<strong>Lekko zasłonięty</strong> – utrudnienie w testach Percepcji (wzrok).', fullDesc: '<p><strong>Słabe światło</strong> (zwane też cieniami) tworzy <strong>lekko zasłonięty</strong> teren.</p><p>Istoty mają <strong>utrudnienie</strong> w testach Percepcji (wzrok) w słabym świetle.</p><p>Przykłady: zmierzch, świt, pełnia księżyca, granica światła pochodni.</p>' },
    { name: 'Ciemność', en: 'Darkness', icon: '🌑', desc: '<strong>Silnie zasłonięty</strong> – efektywnie oślepiony bez Darkvision.', fullDesc: '<p><strong>Ciemność</strong> tworzy <strong>silnie zasłonięty</strong> teren.</p><p>Istota bez <span class="tag">Darkvision</span> jest <strong>efektywnie oślepiona</strong> w ciemności.</p><p>Przykłady: noc (nawet księżycowa), nieoświetlone lochy, magiczna ciemność.</p>' },
    { name: 'Darkvision', en: 'Darkvision', icon: '👁️', desc: 'Widzisz w ciemności (zwykle 60 ft) jak w słabym świetle. <strong>Nie działa</strong> w magicznej ciemności.', fullDesc: '<p><span class="tag">Darkvision</span> (Mroczne widzenie) pozwala widzieć w ciemności (zwykle <strong>60 ft</strong>) jak w słabym świetle.</p><p>Oznacza to, że obszary ciemności są dla ciebie tylko lekko zasłonięte.</p><p><strong>Nie działa</strong> w magicznej ciemności.</p><p>Nie rozróżniasz kolorów w ciemności – tylko odcienie szarości.</p>' },
    { name: 'Blindsight', en: 'Blindsight', icon: '🦇', desc: 'Postrzegasz otoczenie bez wzroku (np. echolokacja, wyostrzone zmysły).', fullDesc: '<p><span class="tag">Blindsight</span> pozwala postrzegać otoczenie bez polegania na wzroku.</p><p>Istoty bez oczu (jak ooze) lub z echolokacją (nietoperze, smoki) mają ten zmysł.</p><p>Działa w określonym promieniu (zwykle 10-60 ft).</p>' },
    { name: 'Truesight', en: 'Truesight', icon: '👁️‍🗨️', desc: 'Widzisz w normalnej i magicznej ciemności, widzisz niewidzialne, wykrywasz iluzje i przemiany.', fullDesc: '<p><span class="tag">Truesight</span> (Prawdziwe widzenie) to najpotężniejszy zmysł wzroku.</p><ul><li>Widzi w normalnej i magicznej ciemności</li><li>Widzi niewidzialne istoty i przedmioty</li><li>Automatycznie wykrywa iluzje</li><li>Ma przewagę na rzuty przeciwko iluzjom</li><li>Widzi oryginalną formę zmiennokształtnych</li><li>Widzi na Płaszczyznę Astralną</li></ul>' }
  ],
  adventuring: [
    { 
      name: 'Czas', en: 'Time', 
      icon: '⏳', 
      desc: 'Skala czasu w grze:<br>• <span class="tag">Runda</span> – 6 sekund (walka)<br>• <span class="tag">Minuty</span> – eksploracja lochów<br>• <span class="tag">Godziny</span> – podróż w mieście / dziczy<br>• <span class="tag">Dni</span> – długie wyprawy',
      fullDesc: '<p>W grze używa się różnych skal czasu, w zależności od sytuacji:</p><ul><li><span class="tag">Runda</span> – 6 sekund (walka i szybkie akcje)</li><li><span class="tag">Minuty</span> – eksploracja lochów (przemieszczanie się, sprawdzanie pułapek)</li><li><span class="tag">Godziny</span> – podróż w mieście lub dziczy</li><li><span class="tag">Dni</span> – długie wyprawy między lokacjami</li></ul><p>MG decyduje o skali czasu w zależności od kontekstu.</p>'
    },
    { 
      name: 'Tempo Podróży', en: 'Travel Pace', 
      icon: '🚶', 
      desc: '<table class="info-table">' +
        '<tr><th>Tempo</th><th>Dzień</th><th>Godz.</th><th>Efekt</th></tr>' +
        '<tr><td><strong>Szybkie</strong></td><td>30 mil</td><td>4 mile</td><td>-5 do Pasywnej Percepcji</td></tr>' +
        '<tr><td><strong>Normalne</strong></td><td>24 mile</td><td>3 mile</td><td>—</td></tr>' +
        '<tr><td><strong>Wolne</strong></td><td>18 mil</td><td>2 mile</td><td>Możliwe Skradanie</td></tr>' +
      '</table>',
      fullDesc: '<p>Grupa podróżników może poruszać się w <strong>normalnym, szybkim lub wolnym</strong> tempie.</p>' +
      '<table class="modal-table">' +
        '<tr><th>Tempo</th><th>Dzień</th><th>Godz.</th><th>Efekt</th></tr>' +
        '<tr><td><strong>Szybkie</strong></td><td>30 mil</td><td>4 mile</td><td>-5 do Pasywnej Percepcji</td></tr>' +
        '<tr><td><strong>Normalne</strong></td><td>24 mile</td><td>3 mile</td><td>Brak efektów</td></tr>' +
        '<tr><td><strong>Wolne</strong></td><td>18 mil</td><td>2 mile</td><td>Możliwe Skradanie</td></tr>' +
      '</table>'
    },
    { 
      name: 'Forced March', en: 'Forced March', 
      icon: '🥱', 
      desc: 'Podróż powyżej 8h dziennie – test <span class="tag">KONDYCJA</span> (DC 10 + 1 za każdą dodatkową godzinę). Porażka = <strong>1 poziom wyczerpania</strong>.',
      fullDesc: '<p>Postacie mogą podróżować dłużej niż 8 godzin dziennie, ale ryzykują <strong>wyczerpanie</strong>.</p><p>Za każdą dodatkową godzinę podróży powyżej 8, każda postać musi wykonać test <span class="tag">KONDYCJA</span>.</p><p><strong>DC = 10 + 1 za każdą godzinę powyżej 8</strong>.</p><p>Porażka = <strong>1 poziom wyczerpania</strong>.</p>'
    },
    { 
      name: 'Trudny Teren', en: 'Difficult Terrain', 
      icon: '🌿', 
      desc: 'Ruch kosztuje <strong>2x</strong> (1 ft = 2 ft prędkości). Dotyczy: gęste lasy, bagna, gruzy, strome góry, lód.',
      fullDesc: '<p><strong>Trudny teren</strong> spowalnia poruszanie się – każdy foot ruchu kosztuje <strong>2 stopy</strong> prędkości.</p><p>Przykłady:</p><ul><li>Gęste lasy i dżungle</li><li>Bagna i mokradła</li><li>Gruzy i rumowiska</li><li>Strome góry i zbocza</li><li>Lód i śnieg</li><li>Płytka woda</li></ul>'
    },
    { 
      name: 'Wspinaczka, Pływanie, Czołganie', en: 'Climbing, Swimming, Crawling', 
      icon: '🏊', 
      desc: 'Każdy ft ruchu kosztuje <strong>1 dodatkowy ft</strong> (2 ft w trudnym terenie). Pomijasz to, jeśli masz odpowiednią prędkość.',
      fullDesc: '<p>Podczas <strong>wspinaczki, pływania lub czołgania</strong> każdy foot ruchu kosztuje <strong>1 dodatkowy foot</strong>.</p><p>W trudnym terenie koszt wynosi <strong>2 dodatkowe stopy</strong>.</p><p>Pomijasz ten dodatkowy koszt, jeśli masz odpowiednią prędkość (wspinaczki lub pływania).</p>'
    },
    { 
      name: 'Skakanie', en: 'Jumping', 
      icon: '🦘', 
      desc: '<strong>Daleki:</strong> Siła × 5 ft (z rozbiegiem 10 ft) lub połowa bez rozbiegu.<br><strong>Wysoki:</strong> 3 + mod. Siły ft (z rozbiegiem) lub połowa bez rozbiegu.',
      fullDesc: '<p><strong>Skok w dal:</strong></p><ul><li>Z rozbiegiem (10 ft): <strong>Siła × 5 ft</strong></li><li>Bez rozbiegu: <strong>połowa</strong> tej wartości</li></ul><p><strong>Skok wzwyż:</strong></p><ul><li>Z rozbiegiem (10 ft): <strong>3 + mod. Siły ft</strong></li><li>Bez rozbiegu: <strong>połowa</strong> tej wartości</li></ul><p>Każdy foot pokonany w skoku kosztuje foot ruchu.</p>'
    },
    { 
      name: 'Jedzenie i Woda', en: 'Food & Water', 
      icon: '🍞', 
      desc: '<strong>Jedzenie:</strong> 1 funt/dzień. Bez jedzenia: 3 + mod. <span class="tag">KONDYCJA</span> dni, potem <strong>1 poziom wyczerpania</strong>/dzień.<br><br><strong>Woda:</strong> 1 galon/dzień (2x w upale). Mniej niż połowa: test <span class="tag">KONDYCJA</span> DC 15 lub <strong>wyczerpanie</strong>.',
      fullDesc: '<p><strong>Jedzenie:</strong></p><ul><li>Potrzeba: <strong>1 funt/dzień</strong></li><li>Bez jedzenia: <strong>3 + mod. KONDYCJA</strong> dni (min. 1), potem <strong>1 poziom wyczerpania</strong> na koniec każdego dnia</li></ul><p><strong>Woda:</strong></p><ul><li>Potrzeba: <strong>1 galon/dzień</strong> (2 galony w upale)</li><li>Mniej niż połowa: test <span class="tag">KONDYCJA</span> DC 15 lub <strong>wyczerpanie</strong></li></ul>'
    },
    { 
      name: 'Spadanie', en: 'Falling', 
      icon: '💥', 
      desc: '<strong>1k6</strong> obrażeń obuchowych za każde 10 ft (max 20k6). Lądujesz <strong>powalony</strong>.<br><br><span class="tag">Feather Fall</span> – czar 1 poziomu, reakcja, spadek 60 ft/rundę, brak obrażeń.',
      fullDesc: '<p><strong>Obrażenia od upadku:</strong></p><ul><li><strong>1k6</strong> obrażeń obuchowych za każde 10 ft spadku</li><li><strong>Maksimum: 20k6</strong> (przy 200+ ft)</li><li>Lądujesz <strong>powalony</strong>, chyba że unikniesz obrażeń</li></ul><p><span class="tag">Feather Fall</span> (Piórko):</p><ul><li>Czar 1 poziomu</li><li><strong>Reakcja</strong> na spadanie</li><li>Zasięg: 60 ft</li><li>Do 5 stworzeń</li><li>Spadek: <strong>60 ft/rundę</strong>, brak obrażeń</li></ul>'
    },
    { 
      name: 'Zadławienie', en: 'Suffocating', 
      icon: '😤', 
      desc: 'Wstrzymanie oddechu: <strong>1 + mod. KONDYCJA</strong> minut (min. 30 sek).<br>Potem: <strong>mod. KONDYCJA</strong> rund (min. 1) na dotarcie do powietrza, inaczej <strong>0 HP</strong>.',
      fullDesc: '<p><strong>Wstrzymanie oddechu:</strong></p><ul><li>Czas: <strong>1 + mod. KONDYCJA</strong> minut (minimum 30 sekund)</li></ul><p><strong>Po wyczerpaniu powietrza:</strong></p><ul><li>Ma <strong>mod. KONDYCJA</strong> rund (minimum 1) na dotarcie do powietrza</li><li>Na początku następnej tury bez powietrza: <strong>0 HP</strong> i umieranie</li></ul>'
    },
    { 
      name: 'Widoczność', en: 'Vision & Light', 
      icon: '🌓', 
      desc: '<strong>Jasne światło</strong> – normalne widzenie.<br><strong>Słabe światło</strong> – lekko zasłonięty teren, utrudnienie w testach Percepcji (wzrok).<br><strong>Ciemność</strong> – silnie zasłonięty teren, efektywnie oślepiony.<br><br><span class="tag">Darkvision</span> – widzi w ciemności jak w słabym świetle (zwykle 60 ft).<br><span class="tag">Blindsight</span> – postrzega bez wzroku.<br><span class="tag">Truesight</span> – widzi w ciemności, widzi niewidzialne, wykrywa iluzje.',
      fullDesc: '<p><strong>Poziomy oświetlenia:</strong></p><ul><li><strong>Jasne światło</strong> – normalne widzenie</li><li><strong>Słabe światło</strong> – lekko zasłonięty teren, utrudnienie w testach Percepcji (wzrok)</li><li><strong>Ciemność</strong> – silnie zasłonięty teren, efektywnie oślepiony</li></ul><p><strong>Zmysły specjalne:</strong></p><ul><li><span class="tag">Darkvision</span> – widzi w ciemności (zwykle 60 ft) jak w słabym świetle</li><li><span class="tag">Blindsight</span> – postrzega otoczenie bez wzroku (echolokacja, wyostrzone zmysły)</li><li><span class="tag">Truesight</span> – widzi w magicznej ciemności, widzi niewidzialne, wykrywa iluzje</li></ul>'
    },
    { 
      name: 'Interakcja z Przedmiotami', en: 'Object Interaction', 
      icon: '🔧', 
      desc: 'Raz na turę za darmo: wyciągnąć broń, otworzyć drzwi, podnieść przedmiot.<br><br>Przedmioty mają <span class="tag">KP</span> i <span class="tag">PW</span> (określa MG). Odporne na truciznę i obrażenia psychiczne.',
      fullDesc: '<p><strong>Darmowa interakcja</strong> (raz na turę):</p><ul><li>Wyciągnąć lub schować broń</li><li>Otworzyć lub zamknąć drzwi</li><li>Podnieść przedmiot z ziemi</li><li>Sięgnąć po przedmiot z plecaka</li></ul><p><strong>Przedmioty w walce:</strong></p><ul><li>Mają <span class="tag">KP</span> i <span class="tag">PW</span> (określa MG)</li><li>Odporność na truciznę i obrażenia psychiczne</li><li>Automatycznie oblewają rzuty na SIŁĘ i ZRĘCZNOŚĆ</li></ul>'
    },
    { 
      name: 'Interakcje Społeczne', en: 'Social Interaction', 
      icon: '💬', 
      desc: 'Postawy <span class="tag">NPC</span>: <strong>przyjazna</strong> – pomocna, <strong>obojętna</strong>, <strong>wroga</strong> – przeszkadza.<br><br>• <strong>Opisowa</strong> – mówisz co postać robi i mówi.<br>• <strong>Aktywna</strong> – mówisz głosem postaci.<br><br>Testy <span class="tag">CHARYZMA</span> (Perswazja, Oszustwo, Zastraszanie) decydują o wyniku.',
      fullDesc: '<p><strong>Postawy NPC:</strong></p><ul><li><strong>Przyjazna</strong> – skłonna do pomocy</li><li><strong>Obojętna</strong> – neutralna</li><li><strong>Wroga</strong> – będzie przeszkadzać</li></ul><p><strong>Style odgrywania:</strong></p><ul><li><strong>Opisowy</strong> – mówisz co postać robi i mówi</li><li><strong>Aktywny</strong> – mówisz głosem postaci</li></ul><p><strong>Testy:</strong></p><ul><li><span class="tag">Perswazja</span> – przekonywanie</li><li><span class="tag">Oszustwo</span> – kłamanie</li><li><span class="tag">Zastraszanie</span> – groźby</li></ul>'
    }
  ],
  conc: [
    { name: 'Zasady Koncentracji', en: 'Concentration Rules', icon: '🎯', desc: 'Tylko <strong>jeden czar</strong> naraz.', fullDesc: '<p>Możesz utrzymywać koncentrację tylko na <strong>jednym czaru naraz</strong>.</p><p>Rzucenie innego czaru wymagającego koncentracji przerywa obecną.</p><p>Możesz dobrowolnie przerwać koncentrację w dowolnym momencie (bez akcji).</p>' },
    { name: 'Utrata od Obrażeń', en: 'Damage & Concentration', icon: '💥', desc: 'Rzut <span class="tag">KONDYCJA</span>: <strong>DC = 10 lub połowa obrażeń</strong> (co wyższe).', fullDesc: '<p>Gdy otrzymujesz obrażenia podczas koncentracji, wykonaj rzut obronny na <span class="tag">KONDYCJA</span>.</p><p><strong>DC = 10 lub połowa otrzymanych obrażeń</strong> (wybierz wyższą wartość).</p><p>Przy obrażeniach z wielu źródeł – osobny rzut dla każdego.</p>' },
    { name: 'Inne Źródła Utraty', en: 'Other Breaks', icon: '⚡', desc: '<span class="tag">Obezwładniony</span>, <span class="tag">Ogłuszony</span>, śmierć (0 HP).', fullDesc: '<p>Koncentracja kończy się natychmiast, gdy:</p><ul><li>Jesteś <span class="tag">Obezwładniony</span></li><li>Jesteś <span class="tag">Ogłuszony</span></li><li>Spadasz do <strong>0 HP</strong> (śmierć lub nieprzytomność)</li><li>Zostajesz uśpiony</li></ul>' },
    { name: 'War Caster (feat)', en: 'War Caster', icon: '🛡️', desc: '<strong>Przewaga</strong> na rzuty <span class="tag">KONDYCJA</span> dla koncentracji.', fullDesc: '<p><strong>Cecha War Caster:</strong></p><ul><li><strong>Przewaga</strong> na rzuty obronne <span class="tag">KONDYCJA</span> dla koncentracji</li><li>Możesz rzucać czary jako reakcję (atak okazyjny)</li><li>Komponenty somatyczne mogą być wykonywane z bronią w ręku</li></ul>' },
    { name: 'Resilient (KON)', en: 'Resilient (CON)', icon: '🔮', desc: 'Biegłość w rzutach <span class="tag">KONDYCJA</span> +1 do KON.', fullDesc: '<p><strong>Cecha Resilient (Kondycja):</strong></p><ul><li>Zyskujesz <strong>biegłość</strong> w rzutach obronnych na <span class="tag">KONDYCJA</span></li><li>Otrzymujesz <strong>+1</strong> do Kondycji</li><li>Bardzo przydatne do utrzymywania koncentracji</li></ul>' }
  ]
};

// ---------- RENDER ----------
function renderInfoSection(section, containerId) {
  var container = document.getElementById(containerId);
  if (!container) return;
  
  var items = INFO_DATA[section];
  if (!items) return;
  
  container.innerHTML = '';
  items.forEach(function(item, index) {
    var div = document.createElement('div');
    div.className = 'info-item';
    div.dataset.section = section;
    div.dataset.index = index;
    div.innerHTML = `
      <div class="info-item-header">
        <span class="info-item-icon">${item.icon}</span>
        <span class="info-item-title">${item.name} <span class="en">${item.en}</span></span>
      </div>
      <div class="info-item-desc">${item.desc}</div>
    `;
    div.addEventListener('click', function() {
      openInfoModal(section, index);
    });
    container.appendChild(div);
  });
}

// ---------- WYSZUKIWARKA PODRĘCZNIKA ----------
var INFO_SECTION_NAMES = {
  states: '👁️ Stany', actions: '⚔️ Akcje', move: '🚶 Ruch', rest: '☕ Odpoczynek',
  vision: '🌓 Widoczność', adventuring: '🎒 Przygoda', conc: '🔮 Koncentracja'
};

function stripHtml(html) {
  var el = document.createElement('div');
  el.innerHTML = html || '';
  return (el.textContent || '').toLowerCase();
}

function runInfoSearch(query) {
  var resultsBox = document.getElementById('infoSearchResults');
  var tabsWrapper = document.querySelector('.info-tabs-wrapper');
  var contents = document.querySelectorAll('.info-content');
  if (!resultsBox) return;

  var q = String(query || '').trim().toLowerCase();
  if (q.length < 2) {
    resultsBox.style.display = 'none';
    resultsBox.innerHTML = '';
    if (tabsWrapper) tabsWrapper.style.display = '';
    contents.forEach(function(c) {
      c.style.display = c.classList.contains('active') ? 'block' : 'none';
    });
    return;
  }

  // Polska odmiana: szukamy po trzonie słowa ("przewaga" -> "przewag" znajdzie "przewagę")
  var stems = [q];
  var stem = q.replace(/(ami|ach|ów|owi|em|ie|y|ą|ę|a|i|e|o|u)$/, '');
  if (stem.length >= 4 && stems.indexOf(stem) === -1) stems.push(stem);

  var hits = [];
  Object.keys(INFO_DATA).forEach(function(section) {
    (INFO_DATA[section] || []).forEach(function(item, index) {
      var haystack = (item.name + ' ' + (item.en || '') + ' ' + stripHtml(item.desc) + ' ' + stripHtml(item.fullDesc)).toLowerCase();
      if (stems.some(function(s) { return haystack.indexOf(s) > -1; })) {
        hits.push({ section: section, index: index, item: item });
      }
    });
  });

  // Ukryj zakładki i panele, pokaż wyniki
  contents.forEach(function(c) { c.style.display = 'none'; });
  if (tabsWrapper) tabsWrapper.style.display = 'none';

// ---------- ZABAWNE BRAKI WYSZUKIWAŃ W ZASADACH ----------
var INFO_EMPTY_MESSAGES = [
  {
    icon: '📜',
    title: 'Podręcznik milczy...',
    desc: 'Przerzuciliśmy wszystkie tomy i nic. To chyba słowo z języka wrogów. Spróbuj krócej — łapiemy odmianę („przewaga” znajdzie „przewagę”).'
  },
  {
    icon: '🎲',
    title: 'Rzut na Inteligencję: Naturalna 1!',
    desc: 'Przewertowaliśmy wszystkie strony Player\'s Handbook i Dungeon Master\'s Guide. Mózg odmówił posłuszeństwa — nic takiego tu nie ma!'
  },
  {
    icon: '⚖️',
    title: 'Mistrz Gry improwizuje w locie...',
    desc: 'W oficjalnych regułach nie ma na to zasady. Przygotuj się na rzut k20 na czysty rozsądek pod czujnym okiem MG.'
  },
  {
    icon: '🧙',
    title: 'Elminster wzrusza ramionami...',
    desc: 'Nawet mędrzec z Cienistej Doliny spojrzał w swoje pradawne zwoje i rzekł: „Nie znam takiej reguły, młodzieńcze”.'
  },
  {
    icon: '🕳️',
    title: 'Ta zasada wpadła do Sfery Nicości...',
    desc: 'Poszukiwany termin zniknął bez śladu. Wyczyść szukanie i spróbuj zadać pytanie prostszymi słowami.'
  }
];

function getInfoEmptyStateHtml() {
  var msg = INFO_EMPTY_MESSAGES[Math.floor(Math.random() * INFO_EMPTY_MESSAGES.length)];
  return `
    <div class="crux-empty">
      <span class="crux-empty-icon">${msg.icon}</span>
      <h3>${msg.title}</h3>
      <p>${msg.desc}</p>
      <button type="button" class="btn outline" onclick="runInfoSearch('')">✕ Wyczyść szukanie</button>
    </div>
  `;
}

  if (hits.length === 0) {
    resultsBox.innerHTML = getInfoEmptyStateHtml();
  } else {
    resultsBox.innerHTML = '<p style="font-size:0.6875rem;color:var(--ink-faint);font-family:var(--font-mono);margin:0 0 10px;">Znaleziono: ' + hits.length + '</p>' +
      hits.map(function(h) {
        return '<div class="info-item" data-section="' + h.section + '" data-index="' + h.index + '">' +
          '<span class="info-section-badge">' + (INFO_SECTION_NAMES[h.section] || '') + '</span>' +
          '<div class="info-item-header"><span class="info-item-icon">' + h.item.icon + '</span>' +
          '<span class="info-item-title">' + h.item.name + ' <span class="en">' + (h.item.en || '') + '</span></span></div>' +
          '<div class="info-item-desc">' + h.item.desc + '</div></div>';
      }).join('');
    resultsBox.querySelectorAll('.info-item').forEach(function(el) {
      el.addEventListener('click', function() {
        openInfoModal(this.dataset.section, parseInt(this.dataset.index));
      });
    });
  }
  resultsBox.style.display = 'block';
}

// ---------- MODAL ----------
function openInfoModal(section, index) {
  var modal = document.getElementById('infoModal');
  var content = document.getElementById('infoModalContent');
  if (!modal || !content) return;
  
  var item = INFO_DATA[section][index];
  if (!item) return;
  
  // Użyj fullDesc jeśli istnieje, albo desc
  var descHtml = item.fullDesc || item.desc;
  
  content.innerHTML = `
    <div class="modal-body">
      <div class="modal-icon">${item.icon}</div>
      <div class="modal-title">${item.name}</div>
      <span class="modal-en">${item.en}</span>
      <div class="modal-desc">${descHtml}</div>
    </div>
  `;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeInfoModal() {
  var modal = document.getElementById('infoModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ---------- INICJALIZACJA ZAKŁADEK ----------
function initInfoTabs() {
  var tabButtons = document.querySelectorAll('.info-tab-btn');
  var contents = document.querySelectorAll('.info-content');

  // Renderuj wszystkie sekcje
  renderInfoSection('states', 'statesInfoList');
  renderInfoSection('actions', 'actionsInfoList');
  renderInfoSection('move', 'moveInfoList');
  renderInfoSection('rest', 'restInfoList');
  renderInfoSection('vision', 'visionInfoList');
  renderInfoSection('adventuring', 'adventuringInfoList');
  renderInfoSection('conc', 'concInfoList');

  // Szukaj w podręczniku (przez wszystkie kategorie naraz)
  var searchInput = document.getElementById('infoSearch');
  var resultsBox = document.getElementById('infoSearchResults');
  var debounce = null;
  if (searchInput && resultsBox) {
    searchInput.addEventListener('input', function() {
      clearTimeout(debounce);
      debounce = setTimeout(function() {
        runInfoSearch(searchInput.value);
      }, 160);
    });
  }

  // Obsługa kliknięć zakładek
  tabButtons.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var target = this.dataset.info;

      tabButtons.forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');

      contents.forEach(function(c) {
        if (c.dataset.info === target) {
          c.classList.add('active');
          c.style.display = 'block';
        } else {
          c.classList.remove('active');
          c.style.display = 'none';
        }
      });

      // Zamknij menu na mobile
      var tabsWrapper = document.getElementById('infoTabs');
      if (tabsWrapper && window.innerWidth <= 768) {
        tabsWrapper.classList.remove('open');
        var hamburger = document.querySelector('.info-hamburger');
        if (hamburger) hamburger.textContent = '☰ Spis treści';
      }
    });
  });

  // Ustaw pierwszą zakładkę jako aktywną
  var firstBtn = document.querySelector('.info-tab-btn.active');
  if (!firstBtn) {
    var first = document.querySelector('.info-tab-btn');
    if (first) first.click();
  }
  
  // Zamknij modal przy kliknięciu tła
  var modal = document.getElementById('infoModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closeInfoModal();
    });
  }
  
  // Zamknij modal ESC
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeInfoModal();
  });
}

// ---------- TOGGLE MENU (mobile) ----------
function toggleInfoMenu() {
  var tabs = document.getElementById('infoTabs');
  if (tabs) {
    tabs.classList.toggle('open');
    var btn = document.querySelector('.info-hamburger');
    if (btn) {
      btn.textContent = tabs.classList.contains('open') ? '✕ Zamknij' : '☰ Spis treści';
    }
  }
}

// ---------- AUTO-START ----------
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    initInfoTabs();
  });
} else {
  initInfoTabs();
}

// ---------- EKSPORT ----------
window.INFO_DATA = INFO_DATA;
window.renderInfoSection = renderInfoSection;
window.initInfoTabs = initInfoTabs;
window.toggleInfoMenu = toggleInfoMenu;
window.openInfoModal = openInfoModal;
window.closeInfoModal = closeInfoModal;
window.runInfoSearch = runInfoSearch;