// ============================================================
//  PLAYERS - Z DANYMI POCZĄTKOWYMI
// ============================================================

// ====== DANE POCZĄTKOWE ======
var DEFAULT_PLAYERS = [
{
    id: "kaelen",
    name: "Kaelen Ashvane",
    race: "Człowiek",
    class: "Wojownik",
    level: 6,
    background: "Żołnierz",
    alignment: "Praworządny Dobry",
    role: "Gracz",
    str: 17, dex: 14, con: 15, int: 10, wis: 12, cha: 13,
    hp: 58, maxHp: 58, tempHp: 0,
    ac: 18, speed: 30, passivePerception: 10, pb: 3,
    savingThrows: ["str", "con"],
    proficiencies: ["Atletyka", "Zastraszanie", "Percepcja"],
    expertise: [],
    avatar: "⚔️",
    weapons: "Długi miecz +1, Kusza ręczna",
    armor: "Kolczuga, Tarcza",
    items: "Zestaw podróżnika, Sakiewka (45 zł)",
    gold: 45,
    features: [
        "Drugi oddech: Raz na krótki odpoczynek odzyskuje 1k10 + poziom PW",
        "Przypływ akcji: Dodatkowa akcja raz na krótki odpoczynek",
        "Dodatkowy atak: Dwa ataki na akcję Atak"
    ],
    spells: [],
    personality: {
        traits: "Zawsze pierwszy wchodzi do bitwy — i ostatni z niej wychodzi.",
        ideals: "Honor. Dane słowo jest ważniejsze niż własne życie.",
        bonds: "Chroni ostatnich żyjących towarzyszy ze swojego oddziału.",
        flaws: "Nie potrafi się wycofać, nawet gdy rozsądek nakazuje odwrót."
    },
    backstory: "Kaelen służył dziesięć lat w straży granicznej Waldemaru, zanim jego oddział został zdradzony i wybity podczas nocnego najazdu. Ocalał tylko on. Od tamtej pory wędruje traktami, szukając tych, którzy sprzedali jego braci wrogowi."
},
{
    id: "ilyra",
    name: "Ilyra Duskwhisper",
    race: "Wysoki Elf",
    class: "Czarodziej",
    level: 5,
    background: "Uczony",
    alignment: "Neutralny Dobry",
    role: "Gracz",
    str: 8, dex: 15, con: 13, int: 18, wis: 12, cha: 11,
    hp: 21, maxHp: 27, tempHp: 0,
    ac: 12, speed: 30, passivePerception: 10, pb: 3,
    savingThrows: ["int", "wis"],
    proficiencies: ["Wiedza tajemna", "Historia", "Dochodzenie", "Wyczucie"],
    expertise: [],
    avatar: "🔮",
    weapons: "Laska wróżbity",
    armor: "Brak",
    items: "Księga zaklęć, Zestaw komponentów, Kryształowa kula",
    gold: 12,
    features: [
        "Wgląd wróżbity: Dwa razy na krótki odpoczynek może spojrzeć na rzut",
        "Odzyskiwanie zaklęć: Raz dziennie odzyskuje sloty o łącznym poziomie do 3"
    ],
    spells: ["Pocisk mocy", "Tarcza", "Wykrycie magii", "Niewidzialność", "Kula ognista"],
    personality: {
        traits: "Notuje każdą anomalię magiczną w skórzanym dzienniku.",
        ideals: "Wiedza. Nic nie powinno pozostać niezbadane.",
        bonds: "Poszukuje zaginionej biblioteki swojego mistrza.",
        flaws: "Ciekawość bywa silniejsza niż instynkt samozachowawczy."
    },
    backstory: "Wychowana w Wieży Siedmiu Zwierciadeł, Ilyra od dziecka wykazywała talent do przewidywania nadchodzących wydarzeń."
},
{
    id: "pip",
    name: "Pip Nimblefoot",
    race: "Niziołek Lekkostopy",
    class: "Łotrzyk",
    level: 4,
    background: "Przestępca",
    alignment: "Chaotyczny Dobry",
    role: "Gracz",
    str: 9, dex: 18, con: 13, int: 12, wis: 14, cha: 15,
    hp: 27, maxHp: 27, tempHp: 0,
    ac: 15, speed: 25, passivePerception: 10, pb: 2,
    savingThrows: ["dex", "int"],
    proficiencies: ["Skradanie", "Zręczne palce", "Perswazja", "Oszustwo", "Percepcja", "Akrobatyka"],
    expertise: ["Skradanie", "Zręczne palce"],
    avatar: "🗡️",
    weapons: "Dwa sztylety, Kusza ręczna",
    armor: "Lekka zbroja",
    items: "Wytrychy mistrzowskie, Peleryna tłumiąca dźwięk",
    gold: 60,
    features: [
        "Atak z zaskoczenia: +2k6 obrażeń przy przewadze",
        "Cwana akcja: Akcja dodatkowa na Pościg, Wycofanie lub Ukrycie"
    ],
    spells: [],
    personality: {
        traits: "Rozmawia z zamkami, zanim je otworzy.",
        ideals: "Wolność. Łańcuchy, prawa i mury są dla innych.",
        bonds: "Winna jest przysługę gildii, która uratowała jej rodzinę.",
        flaws: "Nie potrafi oprzeć się dobrze zabezpieczonemu zamkowi."
    },
    backstory: "Pip dorastała w Dolnym Mieście, ucząc się fachu od najlepszych — i najgorszych. Dziś pracuje jako niezależna informatorka."
},
{
    id: "borin",
    name: "Borin Stonehelm",
    race: "Krasnolud Górski",
    class: "Kapłan",
    level: 6,
    background: "Akolita",
    alignment: "Praworządny Dobry",
    role: "Gracz",
    str: 14, dex: 10, con: 16, int: 11, wis: 18, cha: 12,
    hp: 52, maxHp: 52, tempHp: 0,
    ac: 18, speed: 25, passivePerception: 10, pb: 3,
    savingThrows: ["wis", "cha"],
    proficiencies: ["Medycyna", "Religia", "Wyczucie", "Perswazja"],
    expertise: [],
    avatar: "🛡️",
    weapons: "Młot bojowy",
    armor: "Kolczuga, Tarcza",
    items: "Święty symbol, Zestaw uzdrowiciela",
    gold: 0,
    features: [
        "Odparcie nieumarłych: Kanałowanie boskości",
        "Uderzenie życiodajne: +2 + poziom zaklęcia do leczenia"
    ],
    spells: ["Lecz rany", "Błogosławieństwo", "Ochrona przed dobrem i złem", "Rozwiej magię"],
    personality: {
        traits: "Śpiewa stare hymny kuźni, gdy opatruje rannych.",
        ideals: "Wspólnota. Klan i sojusznicy są ważniejsi niż jednostka.",
        bonds: "Odbudowuje zniszczoną świątynię Moradina.",
        flaws: "Zbyt ufny wobec tych, którzy noszą symbole jego wiary."
    },
    backstory: "Borin porzucił kuźnię ojca, by służyć jako kapłan wędrowny po tym, jak Moradin ocalił go z zawalonej kopalni."
},
{
    id: "corvus",
    name: "Corvus (Chowaniec)",
    race: "Kruk",
    class: "Chowaniec",
    level: 1,
    background: "Magiczny sługa",
    alignment: "Neutralny",
    role: "Companion",
    familiarOf: "ilyra",
    str: 2, dex: 14, con: 8, int: 2, wis: 12, cha: 6,
    hp: 4, maxHp: 4, tempHp: 0,
    ac: 12, speed: 50, passivePerception: 13, pb: 2,
    savingThrows: ["dex"],
    proficiencies: ["Percepcja"],
    expertise: [],
    avatar: "🐦‍⬛",
    weapons: "Dziób (1 obrażenie)",
    armor: "Naturalna zwinność",
    items: "Amulet więzi telepatycznej",
    gold: 0,
    features: [
        "Zmysły kruka: Przewaga w testach Percepcji opartej na wzroku",
        "Więź telepatyczna: Przekazuje zmysły swojemu czarodziejowi (Ilyra) na 100 ft"
    ],
    spells: [],
    personality: {
        traits: "Bystry i czujny. Przynosi Ilyrze małe błyskotki i kawałki szkła.",
        ideals: "Lojalność wobec swojej czarodziejki.",
        bonds: "Związany duszą z księgą zaklęć Ilyry.",
        flaws: "Boi się kotów i drapieżników."
    },
    backstory: "Magiczny chowaniec przyzwany rytuałem Znalezienia Chowańca przez Ilyrę Duskwhisper."
}
];

var players = [];
var editingPlayerIndex = null;
var selectedAvatar = '🧙';
var selectedAvatarUrl = '';

// ====== SYSTEM LOGOWANIA / RÓL (UDANE LOGOWANIE) ======
var currentUserRole = localStorage.getItem('crux_user_role') || 'dm'; // 'dm' | 'player'
var currentPlayerId = localStorage.getItem('crux_player_id') || '';

function isGM() {
    return currentUserRole === 'dm';
}

function canEditCharacter(charOrId) {
    if (isGM()) return true;
    var char = typeof charOrId === 'string' ? players.find(function(p) { return p.id === charOrId; }) : charOrId;
    if (!char) return false;
    // Gracz może edytować swoją postać LUB swoje chowańce/familiary
    if (char.id === currentPlayerId) return true;
    if (char.familiarOf && char.familiarOf === currentPlayerId) return true;
    return false;
}

function updateAuthUI() {
    var iconEl = document.getElementById('cruxAuthRoleIcon');
    var labelEl = document.getElementById('cruxAuthRoleLabel');
    var tagEl = document.getElementById('cruxAuthRoleTag');

    if (currentUserRole === 'player') {
        var activeP = players.find(function(p) { return p.id === currentPlayerId; });
        var pName = activeP ? activeP.name.split(' ')[0] : 'Gracz';
        var pAvatar = avatarEmoji(activeP && activeP.avatar, '🧙');
        if (iconEl) iconEl.textContent = pAvatar;
        if (labelEl) labelEl.textContent = pName;
        if (tagEl) {
            tagEl.textContent = 'GRACZ';
            tagEl.style.color = '#6bff9e';
            tagEl.style.borderColor = 'rgba(107,255,158,0.4)';
        }
    } else {
        if (iconEl) iconEl.textContent = '👑';
        if (labelEl) labelEl.textContent = 'Mistrz Gry';
        if (tagEl) {
            tagEl.textContent = 'MG';
            tagEl.style.color = 'var(--gold-bright)';
            tagEl.style.borderColor = 'var(--gold-dim)';
        }
    }
}

function openAuthModal() {
    var modal = document.getElementById('authModal');
    var roleSelect = document.getElementById('authRoleSelect');
    var pSelect = document.getElementById('authPlayerSelect');
    var pGroup = document.getElementById('authPlayerSelectGroup');
    if (!modal) return;

    if (roleSelect) roleSelect.value = currentUserRole;
    
    if (pSelect) {
        var options = players.map(function(p) {
            var icon = avatarEmoji(p.avatar, '') ? p.avatar + ' ' : '';
            var roleTag = p.familiarOf ? ' (Chowaniec)' : (p.role ? ' [' + p.role + ']' : '');
            return '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(icon + p.name + roleTag) + '</option>';
        }).join('');
        pSelect.innerHTML = options || '<option value="">Brak postaci w bazie</option>';
        if (currentPlayerId) pSelect.value = currentPlayerId;
    }

    if (pGroup) pGroup.style.display = currentUserRole === 'player' ? 'block' : 'none';
    modal.style.display = 'flex';
}

function closeAuthModal() {
    var modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
}

function onAuthRoleChange() {
    var roleSelect = document.getElementById('authRoleSelect');
    var pGroup = document.getElementById('authPlayerSelectGroup');
    if (roleSelect && pGroup) {
        pGroup.style.display = roleSelect.value === 'player' ? 'block' : 'none';
    }
}

function saveAuthRole() {
    var roleSelect = document.getElementById('authRoleSelect');
    var pSelect = document.getElementById('authPlayerSelect');
    if (!roleSelect) return;

    currentUserRole = roleSelect.value;
    if (currentUserRole === 'player' && pSelect && pSelect.value) {
        currentPlayerId = pSelect.value;
    }
    
    localStorage.setItem('crux_user_role', currentUserRole);
    localStorage.setItem('crux_player_id', currentPlayerId);

    updateAuthUI();
    closeAuthModal();
    renderPlayers();

    var activeP = players.find(function(p) { return p.id === currentPlayerId; });
    var msg = currentUserRole === 'dm'
        ? 'Zalogowano jako: Mistrz Gry (pełny dostęp)'
        : 'Zalogowano jako Gracz: ' + (activeP ? activeP.name : 'Postać');
    if (typeof showToast === 'function') showToast(msg, 'success');
    else alert(msg);
}

// ====== GENEROWANIE ID ======
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
}

// ====== INICJALIZACJA DANYCH ======
// Normalizacja pól po wczytaniu (starsze zapisy/domyślne JSON mogą mieć braki)
// Emoji potrafi mieć kilka znaków (🗡️ = 2, 🐦‍⬛ = 4+), więc sama długość nie wystarcza
function avatarEmoji(avatar, fallback) {
    var a = String(avatar || '');
    var ok = a && (a.length <= 2 || (a.length <= 16 && /^\p{Extended_Pictographic}/u.test(a)));
    return ok ? a : fallback;
}

function normalizePlayer(p) {
    if (!p || typeof p !== 'object') p = {};
    p.id = p.id ? String(p.id) : 'p' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    p.name = String(p.name || 'Bez imienia');
    p.familiarOf = p.familiarOf ? String(p.familiarOf) : '';
    p.avatar = p.avatar ? String(p.avatar) : '';
    ['conditions', 'savingThrows', 'proficiencies', 'expertise', 'features', 'otherProficiencies'].forEach(function(k) {
        p[k] = toTextList(p[k]);
    });
    p.spells = (Array.isArray(p.spells) ? p.spells : []).filter(Boolean).map(function(s) {
        return String(typeof s === 'object' ? s.name || '' : s);
    }).filter(Boolean);
    p.hp = toNum(p.hp, 0);
    p.maxHp = toNum(p.maxHp, p.hp || 10);
    p.exhaustionLevel = toNum(p.exhaustionLevel, 0);
    p.hitDiceUsed = Math.max(0, Math.floor(toNum(p.hitDiceUsed, 0)));
    if (p.role === 'Sojusznik') p.role = 'Companion'; // nazwa ze starszych zapisów, spoza listy ról
    ['level', 'ac', 'speed', 'tempHp', 'pb', 'passivePerception', 'gold', 'str', 'dex', 'con', 'int', 'wis', 'cha'].forEach(function(k) {
        if (p[k] === undefined || p[k] === null) return;
        var n = toNum(p[k], null);
        if (n === null) delete p[k]; else p[k] = n;
    });
    if (!p.deathSaves) p.deathSaves = { passes: 0, fails: 0 };
    var slots = {};
    if (p.slots && typeof p.slots === 'object') {
        for (var lv = 1; lv <= 9; lv++) {
            var s = p.slots[lv];
            if (!s) continue;
            var total = Math.max(1, Math.min(20, Math.floor(toNum(s.total, 1))));
            slots[lv] = { total: total, used: Math.max(0, Math.min(total, Math.floor(toNum(s.used, 0)))) };
        }
    }
    p.slots = slots;
    if (p.inspiration === undefined) p.inspiration = false;
    return p;
}

// ====== SLOTY CZARÓW I NATCHNIENIE (dla graczy) ======
function buildSlotsSection(p, index) {
    var canEdit = canEditCharacter(p);
    var levels = Object.keys(p.slots).map(Number).sort(function(a, b) { return a - b; });
    
    var totalSlots = 0;
    var totalFree = 0;

    var cards = levels.map(function(lvl) {
        var s = p.slots[lvl];
        var free = s.total - s.used;
        totalSlots += s.total;
        totalFree += free;

        var pips = '';
        for (var i = 0; i < s.total; i++) {
            var isAvail = (i < free);
            pips += '<span class="spell-slot-crystal ' + (isAvail ? 'available' : '') + '" ' +
                (canEdit ? 'onclick="adjustSlot(' + index + ',' + lvl + ',' + (isAvail ? 1 : -1) + ')"' : 'style="cursor:default;"') +
                ' title="' + (canEdit ? (isAvail ? 'Kliknij, aby zużyć slot' : 'Kliknij, aby odzyskać slot') : 'Slot czaru') + '">' +
                (isAvail ? '✦' : '◇') + '</span>';
        }

        var actionsHtml = canEdit ? (
            '<div class="spell-slot-card-actions">' +
                '<div style="display:flex;gap:4px;">' +
                    '<button class="spell-slot-micro-btn" onclick="adjustSlotTotal(' + index + ',' + lvl + ',1)" title="Zwiększ maksymalną liczbę slotów">＋</button>' +
                    '<button class="spell-slot-micro-btn" onclick="adjustSlotTotal(' + index + ',' + lvl + ',-1)" title="Zmniejsz maksymalną liczbę slotów">−</button>' +
                '</div>' +
                '<div style="display:flex;gap:4px;">' +
                    '<button class="spell-slot-micro-btn" onclick="restoreSlotLevel(' + index + ',' + lvl + ')" title="Odnów sloty tego kręgu">↺ Odnów</button>' +
                    '<button class="spell-slot-micro-btn" onclick="removeSlotLevel(' + index + ',' + lvl + ')" title="Usuń krąg">🗑️</button>' +
                '</div>' +
            '</div>'
        ) : '';

        return '<div class="spell-slot-card">' +
            '<div class="spell-slot-card-top">' +
                '<div class="spell-slot-level-name">🔮 ' + lvl + '. Krąg</div>' +
                '<span class="spell-slot-badge ' + (free === 0 ? 'empty' : '') + '">' + free + ' / ' + s.total + '</span>' +
            '</div>' +
            '<div class="spell-slot-pips-area">' + (pips || '<em style="color:var(--ink-faint);font-size:0.75rem;">Brak slotów</em>') + '</div>' +
            actionsHtml +
        '</div>';
    }).join('');

    var addOptions = '';
    for (var lv = 1; lv <= 9; lv++) {
        if (!p.slots[lv]) addOptions += '<option value="' + lv + '">' + lv + '. krąg</option>';
    }

    var headerControls = canEdit ? (
        '<div class="slots-actions-group">' +
            (levels.length > 0 ? '<button type="button" class="slots-tool-btn" onclick="restoreAllSlots(' + index + ')" title="Odzyskaj wszystkie sloty czarów">🛏️ Odnów wszystkie sloty</button>' : '') +
            (addOptions ? (
                '<div class="slots-add-group">' +
                    '<select id="slotAddLevel" class="slots-add-select">' + addOptions + '</select>' +
                    '<button type="button" class="slots-tool-btn primary" onclick="addSlotLevel(' + index + ')">➕ Dodaj krąg</button>' +
                '</div>'
            ) : '') +
        '</div>'
    ) : '';

    return '<div class="char-section">' +
        '<h4 class="char-section-title">🔮 Sloty czarów</h4>' +
        '<div class="spell-slots-container">' +
            '<div class="spell-slots-toolbar">' +
                '<div class="slots-summary-pill">' +
                    '<span class="slots-pill-label">Dostępne łącznie:</span>' +
                    '<span class="spell-slot-badge ' + (totalFree === 0 ? 'empty' : '') + '">' + totalFree + ' / ' + totalSlots + '</span>' +
                '</div>' +
                headerControls +
            '</div>' +
            (cards ? '<div class="spell-slots-grid">' + cards + '</div>' : '<p style="color:#786c53;font-style:italic;font-size:0.82rem;">Brak skonfigurowanych kręgów czarów dla tej postaci.</p>') +
            (canEdit ? '<p style="font-size:0.6875rem;color:var(--ink-faint);margin-top:10px;font-style:italic;">Kliknij kryształ, aby zużyć lub odzyskać slot. Przyciski ± zmieniają pojemność kręgu.</p>' : '') +
        '</div>' +
    '</div>';
}

function restoreAllSlots(index) {
    var p = players[index];
    if (!p || !p.slots) return;
    Object.keys(p.slots).forEach(function(lvl) {
        p.slots[lvl].used = 0;
    });
    savePlayers();
    openCharacterDetail(index);
    if (typeof playSound === 'function') playSound('heal');
    if (typeof showToast === 'function') showToast('Odzyskano wszystkie sloty czarów!', 'success');
}

function restoreSlotLevel(index, lvl) {
    var p = players[index];
    if (!p || !p.slots[lvl]) return;
    p.slots[lvl].used = 0;
    savePlayers();
    openCharacterDetail(index);
    if (typeof playSound === 'function') playSound('heal');
}

function toggleInspiration(index) {
    var p = players[index];
    if (!p) return;
    p.inspiration = !p.inspiration;
    savePlayers();
    openCharacterDetail(index);
}

function adjustSlot(index, lvl, delta) {
    var p = players[index];
    if (!p || !p.slots[lvl]) return;
    var s = p.slots[lvl];
    s.used = Math.max(0, Math.min(s.total, s.used + delta));
    savePlayers();
    openCharacterDetail(index);
}

// Zmienia LICZBĘ slotów w kręgu (użyte dociągane do zakresu)
function adjustSlotTotal(index, lvl, delta) {
    var p = players[index];
    if (!p || !p.slots[lvl]) return;
    var s = p.slots[lvl];
    s.total = Math.max(1, Math.min(20, s.total + delta));
    s.used = Math.min(s.used, s.total);
    savePlayers();
    openCharacterDetail(index);
}

function addSlotLevel(index) {
    var p = players[index];
    var sel = document.getElementById('slotAddLevel');
    if (!p || !sel || !sel.value) return;
    var lvl = parseInt(sel.value);
    p.slots[lvl] = { total: 1, used: 0 };
    savePlayers();
    openCharacterDetail(index);
}

function removeSlotLevel(index, lvl) {
    var p = players[index];
    if (!p || !p.slots[lvl]) return;
    delete p.slots[lvl];
    savePlayers();
    openCharacterDetail(index);
}


function ensureCurrentPlayerValid() {
    if (!currentPlayerId || !players.some(function(p) { return p.id === currentPlayerId; })) {
        var firstMain = players.find(function(p) { return !p.familiarOf; }) || players[0];
        if (firstMain) {
            currentPlayerId = firstMain.id;
            localStorage.setItem('crux_player_id', currentPlayerId);
        }
    }
}

function initPlayers() {
    var saved = localStorage.getItem('crux_players_data');
    if (saved) {
        try {
            var parsed = JSON.parse(saved);
            if (parsed && parsed.length > 0) {
                players = parsed.map(normalizePlayer);
                ensureCurrentPlayerValid();
                updateAuthUI();
                renderPlayers();
                return;
            }
        } catch (e) {}
    }
    
    // Jeśli brak danych, załaduj z JSON
    // 🔥 FIX: Fallback ścieżek
    var urls = [
        'data/players/default-players.json',
        'default-players.json',
        '../data/players/default-players.json'
    ];
    tryLoadPlayerUrls(urls, 0);

    function tryLoadPlayerUrls(urls, idx) {
        if (idx >= urls.length) {
            // Jeśli JSON nie istnieje, użyj domyślnych
            players = JSON.parse(JSON.stringify(DEFAULT_PLAYERS)).map(normalizePlayer);
            savePlayers();
            ensureCurrentPlayerValid();
            updateAuthUI();
            renderPlayers();
            return;
        }
        fetch(urls[idx])
            .then(function(response) {
                if (!response.ok) throw new Error('Brak pliku');
                return response.json();
            })
            .then(function(data) {
                players = data.map(normalizePlayer);
                savePlayers();
                ensureCurrentPlayerValid();
                updateAuthUI();
                renderPlayers();
            })
            .catch(function() {
                console.warn('Brak ' + urls[idx] + ', próbuję dalej...');
                tryLoadPlayerUrls(urls, idx + 1);
            });
    }
}


function savePlayers() {
    try {
        localStorage.setItem('crux_players_data', JSON.stringify(players));
    } catch (e) { reportSaveError('postacie', e); }
}

// ====== STAŁE ======
var CLASS_ICONS = {
    'Wojownik': '⚔️',
    'Czarodziej': '🔮',
    'Łotrzyk': '🗡️',
    'Kapłan': '🛡️',
    'Paladyn': '⚔️',
    'Łowca': '🏹',
    'Bard': '🎵',
    'Czarownik': '🔥',
    'Mag': '📖',
    'Druid': '🌿',
    'Mnich': '👊',
    'Zaklinacz': '🌀'
};

var ROLE_COLORS = {
    'Gracz': '#c9a24b',
    'Companion': '#4a7a5f',
    'Wróg': '#8a2a22',
    'NPC': '#6a5a3a'
};

var AB_LABEL = { str: 'Siła', dex: 'Zręczność', con: 'Kondycja', int: 'Inteligencja', wis: 'Mądrość', cha: 'Charyzma' };
var AB_SHORT = { str: 'SIŁ', dex: 'ZRC', con: 'KON', int: 'INT', wis: 'MDR', cha: 'CHA' };

function mod(score) { return Math.floor((score - 10) / 2); }
function fmt(n) { return n >= 0 ? '+' + n : '' + n; }

// ====== RENDER BIBLIOTEKI ======
function renderPlayers() {
    var container = document.getElementById('playerTracker');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (players.length === 0) {
        container.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:40px;color:#786c53;font-family:'Cinzel',serif;letter-spacing:0.04em;">
                <div style="font-size:3rem;margin-bottom:12px;">📜</div>
                <p style="font-size:var(--font-lg);color:#a89a7c;">Brak postaci w bibliotece</p>
                <p style="font-size:var(--font-sm);margin-top:4px;">Kliknij „Dodaj postać", aby stworzyć pierwszego bohatera</p>
            </div>
        `;
        return;
    }
    
    players.forEach(function(p, index) {
        var tile = document.createElement('button');
        tile.className = 'player-tile';
        tile.dataset.index = index;
        var roleColor = ROLE_COLORS[p.role] || '#c9a24b';
        var roleDim = roleColor + '44';
        tile.style.setProperty('--accent', roleColor);
        tile.style.setProperty('--accent-dim', roleDim);
        tile.style.animationDelay = (index * 70) + 'ms';
        
        var classIcon = CLASS_ICONS[p.class] || '⚔️';
        var initial = p.name ? p.name.charAt(0).toUpperCase() : '?';
        var avatarHtml = p.avatar && p.avatar.startsWith('http')
            ? '<img src="' + escapeHtml(p.avatar) + '">'
            : (avatarEmoji(p.avatar, '') ? escapeHtml(p.avatar) : '<span class="initial">' + escapeHtml(initial) + '</span>');

        var owner = p.familiarOf ? players.find(function(o) { return o.id === p.familiarOf; }) : null;
        var badgeHtml = '';
        if (currentUserRole === 'player' && p.id === currentPlayerId) {
            tile.classList.add('is-my-hero');
            badgeHtml = '<div class="player-tile-ribbon mine" title="Twój aktywny bohater">★ Twój bohater</div>';
        } else if (currentUserRole === 'player' && p.familiarOf === currentPlayerId) {
            tile.classList.add('is-my-companion');
            badgeHtml = '<div class="player-tile-ribbon companion" title="Twój wierny chowaniec">🐾 Twój chowaniec</div>';
        } else if (p.familiarOf) {
            tile.classList.add('is-companion');
            badgeHtml = '<div class="player-tile-ribbon other-companion" title="Chowaniec: ' + escapeHtml(owner ? owner.name : 'towarzysz') + '">🐾 Chowaniec (' + escapeHtml(owner ? owner.name.split(' ')[0] : 'sojusznik') + ')</div>';
        }

        tile.innerHTML = `
            <div class="player-tile-band">
                <div class="player-tile-avatar">${avatarHtml}</div>
                ${badgeHtml}
                <div class="player-tile-icon">${classIcon}</div>
            </div>
            <div class="player-tile-body">
                <h3 class="player-tile-name">${p.inspiration ? '✨ ' : ''}${escapeHtml(p.name)}</h3>
                <div class="player-tile-sub">${escapeHtml(p.race || '')} · ${escapeHtml(p.class || '')}</div>
                <div class="player-tile-stats">
                    <span>Poz. <b>${p.level || 1}</b></span>
                    <span>KP <b>${p.ac || 10}</b></span>
                    <span>HP <b>${p.hp || 0}/${p.maxHp || 0}</b></span>
                    <span>SZ <b>${p.speed || 30}'</b></span>
                </div>
            </div>
        `;
        
        var tileImg = tile.querySelector('.player-tile-avatar img');
        if (tileImg) tileImg.addEventListener('error', function() {
            var span = document.createElement('span');
            span.className = 'initial';
            span.textContent = initial;
            this.replaceWith(span);
        });

        tile.addEventListener('click', function() {
            openCharacterDetail(index);
        });
        
        container.appendChild(tile);
    });
}

// ====== OTWIERANIE SZCZEGÓŁÓW ======
function openCharacterDetail(index) {
    var p = players[index];
    if (!p) return;
    
    var overlay = document.getElementById('characterDetailOverlay');
    var content = document.getElementById('characterDetailContent');
    if (!overlay || !content) return;
    
    var roleColor = ROLE_COLORS[p.role] || '#c9a24b';
    var roleDim = roleColor + '44';
    var classIcon = CLASS_ICONS[p.class] || '⚔️';
    var initMod = mod(p.dex || 10);
    var passivePerc = p.passivePerception || 10 + (p.proficiencies && p.proficiencies.includes('Percepcja') ? mod(p.wis || 10) + (p.pb || 2) : mod(p.wis || 10));
    var hpPct = p.maxHp > 0 ? Math.round((p.hp / p.maxHp) * 100) : 0;
    
    // Atrybuty
    var abilitiesHtml = Object.keys(AB_LABEL).map(function(ab) {
        var val = p[ab] || 10;
        return `
            <div class="char-ability">
                <div class="char-ability-name">${AB_LABEL[ab]}</div>
                <div class="char-ability-mod">${fmt(mod(val))}</div>
                <div class="char-ability-score">${val} — ${AB_SHORT[ab]}</div>
            </div>
        `;
    }).join('');
    
    // Ratunki
    var savesHtml = Object.keys(AB_LABEL).map(function(ab) {
        var prof = p.savingThrows && p.savingThrows.includes(ab);
        var bonus = mod(p[ab] || 10) + (prof ? (p.pb || 2) : 0);
        return `
            <li>
                <span class="char-dot ${prof ? 'on' : ''}"></span>
                <span class="char-prof-name">${AB_LABEL[ab]}</span>
                <span class="char-bonus">${fmt(bonus)}</span>
            </li>
        `;
    }).join('');
    
    // Umiejętności
    var skillsList = [
        { name: 'Akrobatyka', ab: 'dex' },
        { name: 'Atletyka', ab: 'str' },
        { name: 'Historia', ab: 'int' },
        { name: 'Medycyna', ab: 'wis' },
        { name: 'Percepcja', ab: 'wis' },
        { name: 'Perswazja', ab: 'cha' },
        { name: 'Oszustwo', ab: 'cha' },
        { name: 'Wyczucie', ab: 'wis' },
        { name: 'Zastraszanie', ab: 'cha' },
        { name: 'Dochodzenie', ab: 'int' },
        { name: 'Przyroda', ab: 'int' },
        { name: 'Religia', ab: 'int' },
        { name: 'Skradanie', ab: 'dex' },
        { name: 'Zręczne palce', ab: 'dex' },
        { name: 'Przetrwanie', ab: 'wis' },
        { name: 'Wiedza tajemna', ab: 'int' },
        { name: 'Występy', ab: 'cha' },
        { name: 'Obchodzenie ze zwierzętami', ab: 'wis' }
    ];
    
    var skillsHtml = skillsList.map(function(s) {
        var prof = p.proficiencies && p.proficiencies.includes(s.name);
        var exp = p.expertise && p.expertise.includes(s.name);
        var bonus = mod(p[s.ab] || 10) + (exp ? (p.pb || 2) * 2 : prof ? (p.pb || 2) : 0);
        return `
            <li>
                <span class="char-dot ${exp ? 'exp' : (prof ? 'on' : '')}"></span>
                <span class="char-prof-name">${s.name}</span>
                <span class="char-bonus">${fmt(bonus)}</span>
            </li>
        `;
    }).join('');
    
    var canEdit = canEditCharacter(p);

    // Ekwipunek (prywatny dla graczy)
    var equipHtml = '';
    if (canEdit) {
        var equipItems = [];
        if (p.weapons) equipItems.push('⚔️ ' + p.weapons);
        if (p.armor) equipItems.push('🛡️ ' + p.armor);
        if (p.items) equipItems.push('📦 ' + p.items);
        if (p.gold > 0) equipItems.push('🪙 ' + p.gold + ' sztuk złota');
        
        equipHtml = equipItems.length > 0 
            ? '<ul>' + equipItems.map(function(e) { return '<li>' + escapeHtml(e) + '</li>'; }).join('') + '</ul>'
            : '<p style="color:#786c53;font-style:italic;">Brak ekwipunku</p>';
    } else {
        equipHtml = '<div class="char-private-section">🔒 <strong>Prywatny ekwipunek postaci</strong><br><small style="color:var(--ink-faint);display:inline-block;margin-top:6px;">Gracze mają dostęp wyłącznie do ekwipunku i skarbca własnej postaci. Szczegóły wyposażenia widzi tylko właściciel i Mistrz Gry.</small></div>';
    }
    
    // Cechy
    var featuresHtml = p.features && p.features.length > 0
        ? '<ul>' + p.features.map(function(f) {
            var parts = f.split(':');
            if (parts.length > 1) {
                return '<li><strong style="color:#ece3cd;">' + escapeHtml(parts[0]) + ':</strong> ' + escapeHtml(parts.slice(1).join(':').trim()) + '</li>';
            }
            return '<li>' + escapeHtml(f) + '</li>';
        }).join('') + '</ul>'
        : '<p style="color:#786c53;font-style:italic;">Brak cech</p>';
    
    // Zaklęcia
    var spellHtml = '';
    if (p.spells && p.spells.length > 0) {
        spellHtml = `
            <div class="char-section">
                <h4 class="char-section-title">🔮 Zaklęcia</h4>
                <div class="char-listpanel">
                    <ul>${p.spells.map(function(s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('')}</ul>
                </div>
            </div>
        `;
    }
    
    // Osobowość
    var pers = p.personality || {};
    var personalityHtml = `
        <div class="char-quotes">
            ${pers.traits ? `<div class="char-quote"><div class="char-quote-label">Cecha charakteru</div><p>${escapeHtml(pers.traits)}</p></div>` : ''}
            ${pers.ideals ? `<div class="char-quote"><div class="char-quote-label">Ideał</div><p>${escapeHtml(pers.ideals)}</p></div>` : ''}
            ${pers.bonds ? `<div class="char-quote"><div class="char-quote-label">Więź</div><p>${escapeHtml(pers.bonds)}</p></div>` : ''}
            ${pers.flaws ? `<div class="char-quote"><div class="char-quote-label">Wada</div><p>${escapeHtml(pers.flaws)}</p></div>` : ''}
        </div>
    `;
    
    var backstoryHtml = p.backstory 
        ? '<div class="char-backstory">' + escapeHtml(p.backstory) + '</div>'
        : '<p style="color:#786c53;font-style:italic;">Brak historii</p>';
    
    // Awatar
    var initial = p.name ? p.name.charAt(0).toUpperCase() : '?';
    var avatarHtml2 = p.avatar && p.avatar.startsWith('http') 
        ? '<img src="' + escapeHtml(p.avatar) + '" onerror="this.parentElement.textContent=\'🧙\'">'
        : escapeHtml(avatarEmoji(p.avatar, '🧙'));
    
    // Biegłości
    var allProfs = (p.proficiencies || []).concat(p.otherProficiencies || []);
    var profsHtml = allProfs.length > 0
        ? '<ul>' + allProfs.map(function(prof) { return '<li>' + escapeHtml(prof) + '</li>'; }).join('') + '</ul>'
        : '<p style="color:#786c53;font-style:italic;">Brak</p>';

    // Chowaniec powiązany z tą postacią
    var ownerObj = p.familiarOf ? players.find(function(o) { return o.id === p.familiarOf; }) : null;
    var familiarNoticeHtml = ownerObj ? `
        <div class="char-familiar-owner-notice">
            🐾 <strong>Chowaniec / Towarzysz</strong> przypisany do postaci: <strong>${escapeHtml(ownerObj.name)}</strong>
        </div>
    ` : '';

    var myFamiliars = players.filter(function(f) { return f.familiarOf === p.id; });
    var familiarsHtml = '';
    if (myFamiliars.length > 0) {
        var chips = myFamiliars.map(function(f) {
            var fIdx = players.indexOf(f);
            var fIcon = avatarEmoji(f.avatar, '🐾');
            return `<button class="char-familiar-chip" onclick="openCharacterDetail(${fIdx})">${escapeHtml(fIcon)} ${escapeHtml(f.name)} (HP: ${f.hp}/${f.maxHp})</button>`;
        }).join('');
        familiarsHtml = `
            <div class="char-familiars-box">
                <div style="font-family:var(--font-cinzel);font-size:0.8rem;color:var(--gold-bright);margin-bottom:6px;">🐾 Przypisane chowańce / towarzysze:</div>
                <div>${chips}</div>
            </div>
        `;
    }
    
    content.innerHTML = `
        <div class="char-sheet-head" style="--accent:${roleColor};--accent-dim:${roleDim};">
            <div class="char-medal" style="--accent:${roleColor};--accent-dim:${roleDim};">${avatarHtml2}</div>
            <div>
                <h2 class="char-sheet-name">${escapeHtml(p.name)}</h2>
                <div class="char-sheet-meta">${escapeHtml(p.race || '')} · ${escapeHtml(p.class || '')} · Poziom ${p.level || 1}</div>
                <div class="char-sheet-align">${escapeHtml(p.alignment || 'Neutralny')}</div>
            </div>
            <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;">
                <button class="char-action-btn ${p.inspiration ? 'primary' : ''}" ${canEdit ? `onclick="toggleInspiration(${index})"` : 'disabled style="opacity:0.6;cursor:not-allowed;"'} title="Natchnienie (inspiration) — przerywa utrudnienie na jeden rzut">✨ Natchnienie${p.inspiration ? ' ✓' : ''}</button>
                ${canEdit ? `
                    <button class="char-action-btn" onclick="openEditPlayer(${index})">✎ Edytuj</button>
                    <button class="char-action-btn" onclick="removePlayer(${index})">🗑️</button>
                ` : ''}
            </div>
        </div>

        ${familiarNoticeHtml}
        ${familiarsHtml}

        <div class="char-seals">
            <div class="char-seal"><div class="char-seal-val">${p.ac || 10}</div><div class="char-seal-lbl">Klasa Pancerza</div></div>
            <div class="char-seal hp">
                <div class="char-seal-val">${p.hp || 0}/${p.maxHp || 0}</div>
                <div class="char-seal-lbl">Punkty Wytrzymałości</div>
                <div class="char-hp-bar"><span style="width:${hpPct}%;"></span></div>
            </div>
            <div class="char-seal"><div class="char-seal-val">${fmt(initMod)}</div><div class="char-seal-lbl">Inicjatywa</div></div>
            <div class="char-seal"><div class="char-seal-val">${p.speed || 30}'</div><div class="char-seal-lbl">Prędkość</div></div>
            <div class="char-seal"><div class="char-seal-val">${fmt(p.pb || 2)}</div><div class="char-seal-lbl">Bonus Biegłości</div></div>
            <div class="char-seal"><div class="char-seal-val">${passivePerc}</div><div class="char-seal-lbl">Pasywna Percepcja</div></div>
        </div>

        <div class="char-section">
            <h4 class="char-section-title">💪 Atrybuty</h4>
            <div class="char-abilities">${abilitiesHtml}</div>
        </div>

        <div class="char-section">
            <h4 class="char-section-title">🛡️ Ratunki i umiejętności</h4>
            <div class="char-twocol">
                <div class="char-listpanel"><ul>${savesHtml}</ul></div>
                <div class="char-listpanel"><ul>${skillsHtml}</ul></div>
            </div>
        </div>

        ${buildSlotsSection(p, index)}

        ${spellHtml}

        <div class="char-section">
            <h4 class="char-section-title">🎒 Ekwipunek i biegłości</h4>
            <details open>
                <summary>Wyposażenie</summary>
                <div class="char-content">${equipHtml}</div>
            </details>
            <details>
                <summary>Biegłości</summary>
                <div class="char-content">${profsHtml}</div>
            </details>
            <details>
                <summary>Cechy i zdolności</summary>
                <div class="char-content">${featuresHtml}</div>
            </details>
        </div>

        <div class="char-section">
            <h4 class="char-section-title">🎭 Osobowość</h4>
            ${personalityHtml}
        </div>

        <div class="char-section">
            <h4 class="char-section-title">📖 Historia</h4>
            ${backstoryHtml}
        </div>

        <div class="char-actions-bar">
            <button class="char-action-btn primary" onclick="closeCharacterDetail();addPlayerToInitiative(${index});">⚔️ Do potyczki</button>
            ${canEdit ? `<button class="char-action-btn" onclick="openEditPlayer(${index});">✎ Edytuj</button>` : ''}
            ${canEdit ? `<button class="char-action-btn" onclick="closeCharacterDetail();shortRestPlayer(${index});">☕ Krótki odpoczynek</button>` : ''}
            ${canEdit ? `<button class="char-action-btn" onclick="closeCharacterDetail();longRestPlayer(${index});">🛏️ Długi odpoczynek</button>` : ''}
            ${canEdit ? `<button class="char-action-btn" onclick="closeCharacterDetail();showPlayerCondPopup(${index});">⚙️ Stany</button>` : ''}
        </div>
    `;

    
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCharacterDetail() {
    var overlay = document.getElementById('characterDetailOverlay');
    if (overlay) {
        overlay.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// ====== KREATOR DODAWANIA (3 kroki) ======
var addWizardStep = 0;
var ADD_WIZARD_STEPS = 3;

function showAddWizardStep(i) {
    addWizardStep = Math.max(0, Math.min(ADD_WIZARD_STEPS - 1, i));
    document.querySelectorAll('#addPlayerPopup .add-step').forEach(function(el) {
        var active = parseInt(el.dataset.step) === addWizardStep;
        el.style.display = active ? 'block' : 'none';
        el.classList.toggle('active', active);
    });
    document.querySelectorAll('#addWizardSteps .wizard-step-chip').forEach(function(chip, idx) {
        chip.classList.toggle('active', idx === addWizardStep);
        chip.classList.toggle('done', idx < addWizardStep);
        var num = chip.querySelector('.step-num');
        if (num) num.textContent = idx < addWizardStep ? '✓' : String(idx + 1);
    });
    var label = document.getElementById('addWizardLabel');
    if (label) label.textContent = 'Krok ' + (addWizardStep + 1) + ' z ' + ADD_WIZARD_STEPS;
    var prev = document.getElementById('addWizardPrev');
    var next = document.getElementById('addWizardNext');
    var save = document.getElementById('addWizardSave');
    if (prev) prev.style.visibility = addWizardStep === 0 ? 'hidden' : 'visible';
    if (next) next.style.display = addWizardStep === ADD_WIZARD_STEPS - 1 ? 'none' : 'inline-flex';
    if (save) save.style.display = addWizardStep === ADD_WIZARD_STEPS - 1 ? 'inline-flex' : 'none';
}

function initAddWizard() {
    var popup = document.getElementById('addPlayerPopup');
    if (!popup || popup.dataset.wizardBound === '1') return;
    popup.dataset.wizardBound = '1';

    popup.querySelectorAll('#addWizardSteps .wizard-step-chip').forEach(function(chip) {
        chip.addEventListener('click', function() { showAddWizardStep(parseInt(this.dataset.step)); });
    });
    document.getElementById('addWizardPrev').addEventListener('click', function() { showAddWizardStep(addWizardStep - 1); });
    document.getElementById('addWizardNext').addEventListener('click', function() { showAddWizardStep(addWizardStep + 1); });
    document.getElementById('addWizardSave').addEventListener('click', confirmSimpleAdd);
}

// ====== PROSTE DODAWANIE ======
function openAddPlayerModal() {
    initAddWizard();
    showAddWizardStep(0);
    selectedAvatar = '🧙';
    selectedAvatarUrl = '';
    
    document.getElementById('pNameSimple').value = '';
    document.getElementById('pHpSimple').value = 10;
    document.getElementById('pAcSimple').value = 10;
    document.getElementById('pRoleSimple').value = 'Gracz';
    document.getElementById('pClassSimple').value = '';
    document.getElementById('avatarUrl').value = '';
    updateAvatarPreview();
    
    document.querySelectorAll('#avatarGrid .avatar-btn').forEach(function(b) {
        b.classList.toggle('active', b.dataset.avatar === '🧙');
    });
    
    var popup = document.getElementById('addPlayerPopup');
    if (popup) popup.style.display = 'flex';
}

function closeAddPlayerModal() {
    var popup = document.getElementById('addPlayerPopup');
    if (popup) popup.style.display = 'none';
}

function confirmSimpleAdd() {
    var name = document.getElementById('pNameSimple').value.trim();
    var hp = parseInt(document.getElementById('pHpSimple').value) || 10;
    var ac = parseInt(document.getElementById('pAcSimple').value) || 10;
    var role = document.getElementById('pRoleSimple').value;
    var cls = document.getElementById('pClassSimple').value.trim();
    var levelEl = document.getElementById('pLevelSimple');
    var speedEl = document.getElementById('pSpeedSimple');
    var level = levelEl ? (parseInt(levelEl.value) || 1) : 1;
    var speed = speedEl ? (parseInt(speedEl.value) || 30) : 30;
    var avatar = selectedAvatarUrl || selectedAvatar || '🧙';

    if (!name) {
        // wróć do kroku 1, gdzie jest pole imienia
        if (typeof showAddWizardStep === 'function') showAddWizardStep(0);
        if (typeof showToast === 'function') showToast('Podaj imię postaci!', 'warn');
        else alert('Podaj imię postaci!');
        return;
    }
    if (hp < 1) {
        if (typeof showAddWizardStep === 'function') showAddWizardStep(1);
        if (typeof showToast === 'function') showToast('HP musi być większe niż 0!', 'warn');
        else alert('HP musi być większe niż 0!');
        return;
    }
    
    var newPlayer = {
        id: generateId(),
        name: name,
        role: role,
        class: cls,
        level: level,
        hp: hp,
        maxHp: hp,
        tempHp: 0,
        ac: ac,
        speed: speed,
        passivePerception: 10,
        pb: 2,
        avatar: avatar,
        conditions: [],
        exhaustionLevel: 0,
        deathSaves: { passes: 0, fails: 0 },
        race: '',
        background: '',
        alignment: 'Neutralny',
        str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10,
        savingThrows: [],
        proficiencies: [],
        expertise: [],
        otherProficiencies: [],
        weapons: '',
        armor: '',
        items: '',
        gold: 0,
        features: [],
        spells: [],
        personality: { traits: '', ideals: '', bonds: '', flaws: '' },
        backstory: ''
    };
    
    players.push(newPlayer);
    closeAddPlayerModal();
    renderPlayers();
    savePlayers();
    if (typeof playSound === 'function') playSound('add');
}

// ====== ZAAWANSOWANA EDYCJA ======
function openEditPlayer(index) {
    var p = players[index];
    if (!p) return;

    if (!canEditCharacter(p)) {
        if (typeof showToast === 'function') showToast('Możesz edytować tylko swoją postać i przypisane chowańce.', 'warn');
        else alert('Możesz edytować tylko swoją postać i przypisane chowańce.');
        return;
    }

    // Zamknij pełną kartę przed otwarciem edycji
    if (typeof closeCharacterDetail === 'function') closeCharacterDetail();
    
    editingPlayerIndex = index;
    document.getElementById('editPlayerName').textContent = p.name;
    document.getElementById('editPlayerTitle').textContent = '✎ Edytuj postać';
    
    // Opiekun / Chowaniec dropdown
    var famSelect = document.getElementById('eFamiliarOf');
    if (famSelect) {
        var famOptions = '<option value="">— Brak (samodzielny bohater) —</option>';
        players.forEach(function(otherP) {
            if (otherP.id !== p.id && !otherP.familiarOf) {
                var isSel = (p.familiarOf === otherP.id) ? ' selected' : '';
                famOptions += '<option value="' + otherP.id + '"' + isSel + '>' + escapeHtml(otherP.name) + '</option>';
            }
        });
        famSelect.innerHTML = famOptions;
        famSelect.value = p.familiarOf || '';
    }

    // Podstawowe
    document.getElementById('eName').value = p.name || '';
    document.getElementById('eRole').value = p.role || 'Gracz';
    document.getElementById('eRace').value = p.race || '';
    document.getElementById('eClass').value = p.class || '';
    document.getElementById('eLevel').value = p.level || 1;
    document.getElementById('eBackground').value = p.background || '';
    document.getElementById('eAlignment').value = p.alignment || 'Neutralny';
    
    // Atrybuty
    document.getElementById('eStr').value = p.str || 10;
    document.getElementById('eDex').value = p.dex || 10;
    document.getElementById('eCon').value = p.con || 10;
    document.getElementById('eInt').value = p.int || 10;
    document.getElementById('eWis').value = p.wis || 10;
    document.getElementById('eCha').value = p.cha || 10;
    
    // Walka
    document.getElementById('eHP').value = p.hp || 0;
    document.getElementById('eMaxHP').value = p.maxHp || 10;
    document.getElementById('eTempHP').value = p.tempHp || 0;
    document.getElementById('eAC').value = p.ac || 10;
    document.getElementById('eSpeed').value = p.speed || 30;
    document.getElementById('ePassivePerception').value = p.passivePerception || 10;
    
    // Rzuty obronne
    document.querySelectorAll('.e-saving-throw').forEach(function(cb) {
        cb.checked = p.savingThrows && p.savingThrows.includes(cb.dataset.stat);
    });
    
    // Umiejętności
    document.querySelectorAll('.e-skill').forEach(function(cb) {
        cb.checked = p.proficiencies && p.proficiencies.includes(cb.dataset.skill);
    });
    
    // Inne biegłości
    document.getElementById('eOtherProfs').value = (p.otherProficiencies || []).join(', ');
    
    // Ekwipunek
    document.getElementById('eWeapons').value = p.weapons || '';
    document.getElementById('eArmor').value = p.armor || '';
    document.getElementById('eItems').value = p.items || '';
    document.getElementById('eGold').value = p.gold || 0;
    document.getElementById('eFeatures').value = (p.features || []).join('\n');
    document.getElementById('eSpells').value = (p.spells || []).join('\n');
    
    // Osobowość
    var pers = p.personality || {};
    document.getElementById('ePersonalityTrait').value = pers.traits || '';
    document.getElementById('ePersonalityIdeal').value = pers.ideals || '';
    document.getElementById('ePersonalityBond').value = pers.bonds || '';
    document.getElementById('ePersonalityFlaw').value = pers.flaws || '';
    document.getElementById('eBackstory').value = p.backstory || '';
    
    // Awatar (pole URL trzeba wyczyścić, inaczej zostaje obrazek poprzednio edytowanej postaci)
    var isUrlAvatar = !!p.avatar && p.avatar.startsWith('http');
    document.getElementById('eAvatarUrl').value = isUrlAvatar ? p.avatar : '';
    if (isUrlAvatar) setAvatarPreviewImage(document.getElementById('eAvatarPreview'), p.avatar);
    else document.getElementById('eAvatarPreview').textContent = p.avatar || '🧙';
    document.querySelectorAll('#eAvatarGrid .avatar-btn').forEach(function(b) {
        b.classList.toggle('active', b.dataset.avatar === p.avatar);
    });
    
    // Reset kreatora do kroku 1
    if (typeof resetWizard === 'function') resetWizard();

    var popup = document.getElementById('editPlayerPopup');
    if (popup) popup.style.display = 'flex';
}

function closeEditPlayerModal() {
    var popup = document.getElementById('editPlayerPopup');
    if (popup) popup.style.display = 'none';
    editingPlayerIndex = null;
}

function confirmEditPlayer() {
    if (editingPlayerIndex === null) return;
    
    var p = players[editingPlayerIndex];
    if (!p) return;
    
    var name = document.getElementById('eName').value.trim();
    if (!name) {
      if (typeof showToast === 'function') showToast('Podaj imię postaci!', 'warn');
      else alert('Podaj imię postaci!');
      return;
    }
    
    // Atrybuty
    var str = parseInt(document.getElementById('eStr').value) || 10;
    var dex = parseInt(document.getElementById('eDex').value) || 10;
    var con = parseInt(document.getElementById('eCon').value) || 10;
    var int = parseInt(document.getElementById('eInt').value) || 10;
    var wis = parseInt(document.getElementById('eWis').value) || 10;
    var cha = parseInt(document.getElementById('eCha').value) || 10;
    
    // Walka
    var hp = parseInt(document.getElementById('eHP').value) || 0;
    var maxHp = parseInt(document.getElementById('eMaxHP').value) || 10;
    var tempHp = parseInt(document.getElementById('eTempHP').value) || 0;
    var ac = parseInt(document.getElementById('eAC').value) || 10;
    var speed = parseInt(document.getElementById('eSpeed').value) || 30;
    var passivePerception = parseInt(document.getElementById('ePassivePerception').value) || 10;
    var level = parseInt(document.getElementById('eLevel').value) || 1;
    
    // Rzuty obronne
    var savingThrows = [];
    document.querySelectorAll('.e-saving-throw:checked').forEach(function(cb) {
        savingThrows.push(cb.dataset.stat);
    });
    
    // Umiejętności
    var proficiencies = [];
    document.querySelectorAll('.e-skill:checked').forEach(function(cb) {
        proficiencies.push(cb.dataset.skill);
    });
    
    // Inne biegłości
    var otherProfs = document.getElementById('eOtherProfs').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
    
    // Ekwipunek
    var weapons = document.getElementById('eWeapons').value.trim();
    var armor = document.getElementById('eArmor').value.trim();
    var items = document.getElementById('eItems').value.trim();
    var gold = parseInt(document.getElementById('eGold').value) || 0;
    
    var features = document.getElementById('eFeatures').value.split('\n').map(function(s) { return s.trim(); }).filter(Boolean);
    var spells = document.getElementById('eSpells').value.split('\n').map(function(s) { return s.trim(); }).filter(Boolean);
    
    // Osobowość
    var personality = {
        traits: document.getElementById('ePersonalityTrait').value.trim(),
        ideals: document.getElementById('ePersonalityIdeal').value.trim(),
        bonds: document.getElementById('ePersonalityBond').value.trim(),
        flaws: document.getElementById('ePersonalityFlaw').value.trim()
    };
    
    var backstory = document.getElementById('eBackstory').value.trim();
    
    // Awatar
    var avatarUrl = document.getElementById('eAvatarUrl').value.trim();
    var avatar = avatarUrl || document.getElementById('eAvatarPreview').textContent || '🧙';
    
    // Aktualizuj
    p.name = name;
    p.role = document.getElementById('eRole').value;
    p.race = document.getElementById('eRace').value.trim();
    p.class = document.getElementById('eClass').value.trim();
    p.level = level;
    p.background = document.getElementById('eBackground').value.trim();
    p.alignment = document.getElementById('eAlignment').value;
    
    p.str = str; p.dex = dex; p.con = con; p.int = int; p.wis = wis; p.cha = cha;
    p.hp = hp;
    p.maxHp = maxHp;
    p.tempHp = tempHp;
    p.ac = ac;
    p.speed = speed;
    p.passivePerception = passivePerception;
    p.pb = Math.floor((level + 7) / 4);
    
    p.savingThrows = savingThrows;
    p.proficiencies = proficiencies;
    p.otherProficiencies = otherProfs;
    
    p.weapons = weapons;
    p.armor = armor;
    p.items = items;
    p.gold = gold;
    p.features = features;
    p.spells = spells;
    
    p.personality = personality;
    p.backstory = backstory;
    var oldAvatar = p.avatar;
    p.avatar = avatar;
    
    var famSelect = document.getElementById('eFamiliarOf');
    if (famSelect) {
        p.familiarOf = famSelect.value;
    }
    
    // Synchronizuj powiązanego combatanta (jeśli postać bierze udział w walce)
    var combatant = findCombatantForPlayer(p);
    if (combatant) {
        var fresh = playerToCombatant(p, combatant.init);
        // Obrazek ustawiony ręcznie w edytorze żetonu zostaje
        if (!fresh.img && combatant.img !== oldAvatar) fresh.img = combatant.img;
        ['name', 'hp', 'maxHp', 'ac', 'speed', 'level', 'avatar', 'img', 'stats', 'saves', 'spells'].forEach(function(k) {
            combatant[k] = fresh[k];
        });
        if (typeof renderBattle === 'function') renderBattle();
        if (typeof saveBattleState === 'function') saveBattleState();
    }

    closeEditPlayerModal();
    renderPlayers();
    savePlayers();
    if (typeof playSound === 'function') playSound('add');
}

// ====== USUWANIE ======
function findCombatantForPlayer(p) {
    if (typeof combatants === 'undefined' || !combatants) return null;
    return combatants.find(function(c) {
        return (p.id && c.playerId === p.id) || (c.name === p.name && c.role === p.role);
    }) || null;
}

function removePlayer(index) {
    var p = players[index];
    if (!p) return;
    if (!canEditCharacter(p)) {
        if (typeof showToast === 'function') showToast('Możesz usuwać tylko swoją postać lub swojego chowańca.', 'warn');
        else alert('Możesz usuwać tylko swoją postać lub swojego chowańca.');
        return;
    }
    if (confirm('Usunąć ' + p.name + '?')) {
        var combatant = findCombatantForPlayer(p);
        if (combatant) {
            if (typeof removeCombatantById === 'function') removeCombatantById(combatant.id);
        }
        players.splice(index, 1);
        ensureCurrentPlayerValid();
        renderPlayers();
        savePlayers();
    }
}


// ====== DODAWANIE DO POTYCZKI ======
// Pełny zestaw danych postaci dla addCombatant() - wspólny dla wszystkich przycisków
function playerToCombatant(p, init) {
    var stats = {};
    var saves = {};
    ['str', 'dex', 'con', 'int', 'wis', 'cha'].forEach(function(ab) {
        stats[ab] = p[ab] || 10;
        saves[ab] = mod(stats[ab]) + ((p.savingThrows || []).indexOf(ab) > -1 ? (p.pb || 2) : 0);
    });
    var isUrlAvatar = !!p.avatar && p.avatar.startsWith('http');
    return {
        name: p.name,
        playerId: p.id || null,
        init: parseInt(init, 10) || 0,
        hp: p.hp || 0,
        maxHp: p.maxHp || 0,
        tempHp: p.tempHp || 0,
        ac: p.ac || 10,
        role: p.role || 'Gracz',
        conditions: p.conditions || [],
        exhaustionLevel: p.exhaustionLevel || 0,
        avatar: isUrlAvatar ? '🧙' : (p.avatar || '🧙'),
        img: isUrlAvatar ? p.avatar : '',
        speed: p.speed || 30,
        level: p.level || 1,
        stats: stats,
        saves: saves,
        spells: (p.spells || []).slice()
    };
}

function addPlayerToInitiative(index) {
    var p = players[index];
    if (!p) return;
    var combatant = findCombatantForPlayer(p);
    if (combatant) {
        if (typeof showToast === 'function') showToast('Ta postać jest już w potyczce!', 'warn');
        else alert('Ta postać jest już w potyczce!');
        return;
    }
    var initVal = prompt('Inicjatywa dla ' + p.name + ':', Math.floor(Math.random() * 20) + 1);
    if (initVal === null) return;
    if (typeof addCombatant === 'function') {
        addCombatant(playerToCombatant(p, initVal));
        var combatTab = document.querySelector('.nav-btn[data-tab="combat"]');
        if (combatTab) combatTab.click();
    } else {
        if (typeof showToast === 'function') showToast('Moduł potyczki nie jest dostępny!', 'error');
        else alert('Moduł potyczki nie jest dostępny!');
    }
}

// ====== ODPOCZYNEK (D&D 5e) ======
var HIT_DIE = { 'Barbarzyńca': 12, 'Wojownik': 10, 'Paladyn': 10, 'Łowca': 10, 'Czarodziej': 6, 'Mag': 6, 'Zaklinacz': 6 };

function getHitDice(p) {
    var total = Math.max(1, Math.floor(p.level || 1));
    return { die: HIT_DIE[p.class] || 8, total: total, free: Math.max(0, total - (p.hitDiceUsed || 0)) };
}

// Po odzyskaniu HP od zera postać się budzi i kończy rzuty przeciw śmierci
function wakeUpAfterRest(p) {
    if (p.hp <= 0) return;
    p.conditions = p.conditions.filter(function(c) { return c !== 'Nieprzytomny'; });
    p.deathSaves = { passes: 0, fails: 0 };
}

function shortRestPlayer(index) {
    var p = players[index];
    if (!p) return;
    var hd = getHitDice(p);
    if (p.hp >= p.maxHp) {
        showToast(p.name + ' ma pełne HP — krótki odpoczynek nic nie zmieni.', 'info');
        return;
    }
    if (hd.free === 0) {
        showToast(p.name + ' nie ma już Kości Wytrzymałości — odnowi je długi odpoczynek.', 'warn');
        return;
    }
    var conMod = mod(p.con || 10);
    var answer = prompt('☕ Krótki odpoczynek: ' + p.name + ' (HP ' + p.hp + '/' + p.maxHp + ')\n' +
        'Ile Kości Wytrzymałości wydać? Dostępne: ' + hd.free + '/' + hd.total +
        '. Każda leczy 1k' + hd.die + (conMod >= 0 ? '+' : '') + conMod + '.', 1);
    if (answer === null) return;
    var count = Math.min(hd.free, Math.floor(toNum(answer, 0)));
    if (count < 1) {
        showToast('Podaj liczbę kości od 1 do ' + hd.free + '.', 'warn');
        return;
    }
    var healed = 0;
    for (var i = 0; i < count; i++) healed += Math.max(0, rollDice(hd.die) + conMod);
    var oldHp = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + healed);
    p.hitDiceUsed = (hd.total - hd.free) + count;
    wakeUpAfterRest(p);
    syncPlayerAfterRest(p);
    renderPlayers();
    savePlayers();
    if (typeof playSound === 'function') playSound('heal');
    showToast('☕ ' + p.name + ': +' + (p.hp - oldHp) + ' HP z ' + count + 'k' + hd.die + ' (zostało kości: ' + (hd.free - count) + '/' + hd.total + ')', 'success');
}

function longRestPlayer(index) {
    var p = players[index];
    if (!p) return;
    var hd = getHitDice(p);
    var usedDice = hd.total - hd.free;
    var regained = Math.min(usedDice, Math.max(1, Math.floor(hd.total / 2)));
    var usedSlots = Object.keys(p.slots || {}).some(function(lv) { return p.slots[lv].used > 0; });
    if (!usedSlots && !usedDice && p.hp >= p.maxHp && p.conditions.length === 0 && p.exhaustionLevel === 0) {
        showCruxConfirm(p.name + ' jest już w pełni wypoczęty!\n\nCzy chcesz mimo wszystko rozbić obóz?', function() {
            if (typeof addBattleLog === 'function') addBattleLog('🛏️ ' + p.name + ' rozbił obóz (bez efektu).');
        }, { okLabel: '🛏️ Rozbij obóz' });
        return;
    }
    var msg = '🛏️ Długi odpoczynek dla ' + p.name + '\n\n' +
        '• Przywraca pełne HP (' + p.maxHp + ')\n' +
        '• Usuwa wszystkie stany\n' +
        '• Wyczerpanie: ' + (p.exhaustionLevel > 0 ? p.exhaustionLevel + ' → ' + (p.exhaustionLevel - 1) : 'brak') + '\n' +
        '• Odnawia sloty czarów\n' +
        '• Kości Wytrzymałości: +' + regained + ' (będzie ' + (hd.free + regained) + '/' + hd.total + ')\n' +
        '• Resetuje rzuty na śmierć';
    showCruxConfirm(msg, function() {
        p.hp = p.maxHp;
        p.conditions = [];
        p.exhaustionLevel = Math.max(0, p.exhaustionLevel - 1);
        p.hitDiceUsed = usedDice - regained;
        p.deathSaves = { passes: 0, fails: 0 };
        // Długi odpoczynek odzyskuje też wszystkie sloty czarów
        Object.keys(p.slots || {}).forEach(function(lv) { p.slots[lv].used = 0; });
        syncPlayerAfterRest(p);
        renderPlayers();
        savePlayers();
        if (typeof playSound === 'function') playSound('heal');
    }, { okLabel: '🛏️ Odpoczywaj' });
}

function syncPlayerAfterRest(player) {
    var combatant = findCombatantForPlayer(player);
    if (combatant) {
        combatant.hp = player.hp;
        combatant.conditions = player.conditions.slice();
        combatant.exhaustionLevel = player.exhaustionLevel;
        if (player.hp > 0) {
            combatant.status = 'active';
            combatant.deathSaves = { successes: 0, failures: 0, stable: false };
        }
        if (typeof renderBattle === 'function') renderBattle();
        if (typeof saveBattleState === 'function') saveBattleState();
    }
}

// ====== STANY ======
function showPlayerCondPopup(index) {
    var p = players[index];
    if (!p) return;

    // Podczas potyczki stany żyją w walce: czytamy je stamtąd i tam zapisujemy zmianę
    function pullFromCombat() {
        var c = findCombatantForPlayer(p);
        if (c) {
            p.conditions = lastingConditions(c);
            p.exhaustionLevel = c.exhaustionLevel || 0;
        }
        return c;
    }
    pullFromCombat();

    showCondPopup(p.name, p.conditions || [], p.exhaustionLevel || 0, function(cond, exhaustionLevel) {
        var combatant = pullFromCombat();
        if (cond) {
            var idx = p.conditions.indexOf(cond);
            if (idx > -1) p.conditions.splice(idx, 1);
            else { p.conditions.push(cond); if (typeof addBattleLog === 'function') addBattleLog('👤 ' + p.name + ': ' + getStateEmoji(cond) + ' ' + cond); }
        }
        if (exhaustionLevel !== undefined) {
            p.exhaustionLevel = Math.max(0, Math.min(6, exhaustionLevel));
        }
        if (combatant) {
            var dodging = (combatant.conditions || []).indexOf('Unik') > -1 && cond !== 'Unik';
            combatant.conditions = p.conditions.concat(dodging ? ['Unik'] : []);
            combatant.exhaustionLevel = p.exhaustionLevel;
            if (typeof checkConcentration === 'function') checkConcentration(combatant);
            p.conditions = lastingConditions(combatant);
            if (cond && combatant.conditionTimers && p.conditions.indexOf(cond) === -1) delete combatant.conditionTimers[cond];
            if (typeof renderBattle === 'function') renderBattle();
            if (typeof saveBattleState === 'function') saveBattleState();
        }
        renderPlayers();
        savePlayers();
        var popup = document.getElementById('condPopup');
        if (popup && typeof updateCondPopup === 'function') updateCondPopup(popup, p.conditions, p.exhaustionLevel);
    });
}

// Stany do karty postaci: bez Uniku, który trwa tylko do następnej tury
function lastingConditions(combatant) {
    return (combatant.conditions || []).filter(function(c) { return c !== 'Unik'; });
}

function syncToCombat() {
    // Kierunek: walka → biblioteka (podczas potyczki HP/stany żyją w walce)
    players.forEach(function(p) {
        var combatant = findCombatantForPlayer(p);
        if (combatant) {
            if (combatant.hp !== p.hp) p.hp = combatant.hp;
            if (JSON.stringify(lastingConditions(combatant)) !== JSON.stringify(p.conditions || [])) {
                p.conditions = lastingConditions(combatant);
            }
            if (combatant.exhaustionLevel !== p.exhaustionLevel) {
                p.exhaustionLevel = combatant.exhaustionLevel;
            }
        }
    });
    renderPlayers();
    savePlayers();
}

// ====== AVATAR PICKER ======
function initAvatarPickers() {
    var avatars = ['🧙', '🧝', '🧛', '🧟', '🧞', '🧜', '🦹', '🦸', '🥷', '🧚', '👑', '🐉', '🐺', '🦅', '🐻', '🦁', '🗡️', '🛡️', '⚔️', '🏹', '🪄', '💀', '👹', '👻'];
    
    var grid1 = document.getElementById('avatarGrid');
    if (grid1) {
        grid1.innerHTML = '';
        avatars.forEach(function(a) {
            var btn = document.createElement('button');
            btn.className = 'avatar-btn' + (a === '🧙' ? ' active' : '');
            btn.dataset.avatar = a;
            btn.textContent = a;
            btn.addEventListener('click', function() {
                document.querySelectorAll('#avatarGrid .avatar-btn').forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
                selectedAvatar = a;
                selectedAvatarUrl = '';
                document.getElementById('avatarUrl').value = '';
                updateAvatarPreview();
            });
            grid1.appendChild(btn);
        });
    }
    
    var grid2 = document.getElementById('eAvatarGrid');
    if (grid2) {
        grid2.innerHTML = '';
        avatars.forEach(function(a) {
            var btn = document.createElement('button');
            btn.className = 'avatar-btn' + (a === '🧙' ? ' active' : '');
            btn.dataset.avatar = a;
            btn.textContent = a;
            btn.addEventListener('click', function() {
                document.querySelectorAll('#eAvatarGrid .avatar-btn').forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
                document.getElementById('eAvatarPreview').textContent = a;
                document.getElementById('eAvatarUrl').value = '';
            });
            grid2.appendChild(btn);
        });
    }
    
    var urlInput1 = document.getElementById('avatarUrl');
    if (urlInput1) {
        urlInput1.addEventListener('input', function() {
            var url = this.value.trim();
            if (url) {
                selectedAvatarUrl = url;
                selectedAvatar = '';
                document.querySelectorAll('#avatarGrid .avatar-btn').forEach(function(b) { b.classList.remove('active'); });
            } else {
                selectedAvatarUrl = '';
                selectedAvatar = '';
            }
            updateAvatarPreview();
        });
    }
    
    var urlInput2 = document.getElementById('eAvatarUrl');
    if (urlInput2) {
        urlInput2.addEventListener('input', function() {
            var url = this.value.trim();
            var preview = document.getElementById('eAvatarPreview');
            if (url) {
                setAvatarPreviewImage(preview, url);
                document.querySelectorAll('#eAvatarGrid .avatar-btn').forEach(function(b) { b.classList.remove('active'); });
            } else {
                preview.textContent = '🧙';
            }
        });
    }
}

function setAvatarPreviewImage(preview, url) {
    var img = document.createElement('img');
    img.addEventListener('error', function() {
        if (img.parentNode === preview) preview.textContent = '🧙';
    });
    img.src = url;
    preview.replaceChildren(img);
}

function updateAvatarPreview() {
    var preview = document.getElementById('avatarPreview');
    if (!preview) return;
    if (selectedAvatarUrl) {
        setAvatarPreviewImage(preview, selectedAvatarUrl);
    } else {
        preview.textContent = selectedAvatar || '🧙';
    }
}

// ====== KREATOR EDYCJI POSTACI (kroki) ======
var WIZARD_STEPS = ['basic', 'attributes', 'combat', 'skills', 'equipment', 'personality'];
var wizardStepNames = {
    basic: '📋 Podstawowe', attributes: '💪 Atrybuty', combat: '⚔️ Walka',
    skills: '🎯 Umiejętności', equipment: '🎒 Ekwipunek', personality: '🎭 Osobowość'
};
var wizardStep = 0;

function showWizardStep(i) {
    var steps = WIZARD_STEPS.length;
    wizardStep = Math.max(0, Math.min(steps - 1, i));

    document.querySelectorAll('.edit-tab-content').forEach(function(c) {
        var active = c.dataset.tab === WIZARD_STEPS[wizardStep];
        c.classList.toggle('active', active);
        c.style.display = active ? 'block' : 'none';
    });

    document.querySelectorAll('#wizardSteps .wizard-step-chip').forEach(function(chip, idx) {
        chip.classList.toggle('active', idx === wizardStep);
        chip.classList.toggle('done', idx < wizardStep);
        var num = chip.querySelector('.step-num');
        if (num) num.textContent = idx < wizardStep ? '✓' : String(idx + 1);
    });

    var label = document.getElementById('wizardStepLabel');
    if (label) label.textContent = 'Krok ' + (wizardStep + 1) + ' z ' + steps + ' — ' + (wizardStepNames[WIZARD_STEPS[wizardStep]] || '');

    var prev = document.getElementById('wizardPrev');
    var next = document.getElementById('wizardNext');
    var save = document.getElementById('wizardSave');
    if (prev) prev.style.visibility = wizardStep === 0 ? 'hidden' : 'visible';
    if (next) next.style.display = wizardStep === steps - 1 ? 'none' : 'inline-flex';
    if (save) save.style.display = wizardStep === steps - 1 ? 'inline-flex' : 'none';

    var form = document.getElementById('editFormContainer');
    if (form) form.scrollTop = 0;
}

function initEditTabs() {
    document.querySelectorAll('#wizardSteps .wizard-step-chip').forEach(function(chip) {
        chip.addEventListener('click', function() {
            var idx = WIZARD_STEPS.indexOf(this.dataset.tab);
            if (idx > -1) showWizardStep(idx);
        });
    });

    var prev = document.getElementById('wizardPrev');
    var next = document.getElementById('wizardNext');
    var save = document.getElementById('wizardSave');
    var cancel = document.getElementById('wizardCancel');
    if (prev) prev.addEventListener('click', function() { showWizardStep(wizardStep - 1); });
    if (next) next.addEventListener('click', function() { showWizardStep(wizardStep + 1); });
    if (save) save.addEventListener('click', confirmEditPlayer);
    if (cancel) cancel.addEventListener('click', closeEditPlayerModal);
}

function resetWizard() { showWizardStep(0); }

// ====== EKSPORT ======
window.players = players;
window.savePlayers = savePlayers;
window.renderPlayers = renderPlayers;
window.openCharacterDetail = openCharacterDetail;
window.closeCharacterDetail = closeCharacterDetail;
window.openEditPlayer = openEditPlayer;
window.closeEditPlayerModal = closeEditPlayerModal;
window.confirmEditPlayer = confirmEditPlayer;
window.openAddPlayerModal = openAddPlayerModal;
window.closeAddPlayerModal = closeAddPlayerModal;
window.confirmSimpleAdd = confirmSimpleAdd;
window.removePlayer = removePlayer;
window.addPlayerToInitiative = addPlayerToInitiative;
window.shortRestPlayer = shortRestPlayer;
window.longRestPlayer = longRestPlayer;
window.showPlayerCondPopup = showPlayerCondPopup;
window.syncToCombat = syncToCombat;
window.initAvatarPickers = initAvatarPickers;
window.initEditTabs = initEditTabs;
window.resetWizard = resetWizard;
window.showWizardStep = showWizardStep;
window.initPlayers = initPlayers;
window.toggleInspiration = toggleInspiration;
window.adjustSlot = adjustSlot;
window.adjustSlotTotal = adjustSlotTotal;
window.addSlotLevel = addSlotLevel;
window.removeSlotLevel = removeSlotLevel;
window.restoreAllSlots = restoreAllSlots;
window.restoreSlotLevel = restoreSlotLevel;


// Auth / Role / Uprawnienia
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.onAuthRoleChange = onAuthRoleChange;
window.saveAuthRole = saveAuthRole;
window.updateAuthUI = updateAuthUI;
window.canEditCharacter = canEditCharacter;
window.isGM = isGM;

// Inicjalizacja z app.js (jedno miejsce startu - bez duplikacji fetchy)