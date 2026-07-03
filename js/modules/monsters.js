// ============================================================
//  MONSTERS - BESTIARIUSZ Z FILTRAMI
// ============================================================

var MONSTERS = [];
var currentFilters = {
  cr: 'all',
  type: 'all',
  source: 'all',
  search: '',
  sort: 'name-asc'
};
var monsterCache = {};
var monsterLoading = false;

// ---------- TYPY ----------
var MONSTER_TYPES = [
  'Aberracja', 'Bestia', 'Konstrukt', 'Smok', 'Elemental',
  'Niebiosy', 'Potwór', 'Olbrzym', 'Humanoid', 'Nieumarły',
  'Ooze', 'Roślina', 'Demon', 'Diabeł', 'Zmiennokształtny'
];

// ---------- ŹRÓDŁA ----------
var MONSTER_SOURCES = [
  'Basic Rules', 'Monster Manual', 'Mordenkainen\'s Tome',
  'Volo\'s Guide', 'Tome of Beasts', 'Homebrew'
];

// ---------- CR (od 1/4 do 30) ----------
function getCRList() {
  var crs = ['all'];
  crs.push('0.125', '0.25', '0.5');
  for (var i = 1; i <= 30; i++) {
    crs.push(String(i));
  }
  return crs;
}

// ---------- OBSŁUGA BŁĘDU OBRAZKA ----------
function handleImageError(img) {
  if (!img || !img.parentElement) return;
  var parent = img.parentElement;
  img.style.display = 'none';
  parent.innerHTML = '🐉';
  parent.classList.add('monster-card-image-placeholder');
}

// ---------- ŁADOWANIE Z JSON ----------
function loadMonsterCR(cr, callback) {
  if (monsterCache[cr]) {
    if (callback) callback(monsterCache[cr]);
    return;
  }
  var urls = [
    'data/monsters/cr-' + cr + '.json',
    'cr-' + cr + '.json',
    '../data/monsters/cr-' + cr + '.json'
  ];
  tryLoadMonsterUrls(urls, 0, cr, callback);
}

function tryLoadMonsterUrls(urls, idx, cr, callback) {
  if (idx >= urls.length) {
    monsterCache[cr] = [];
    if (callback) callback([]);
    return;
  }
  fetch(urls[idx])
    .then(function(r) {
      if (!r.ok) throw new Error('Brak pliku: ' + urls[idx]);
      return r.json();
    })
    .then(function(data) {
      monsterCache[cr] = data;
      if (callback) callback(data);
    })
    .catch(function(err) {
      if (idx === 0) console.warn('⚠️ Brak pliku potworów CR ' + cr + ' – pomijam');
      tryLoadMonsterUrls(urls, idx + 1, cr, callback);
    });
}

function loadAllMonsters(callback) {
  if (MONSTERS.length > 0) {
    if (callback) callback(MONSTERS);
    return;
  }
  if (monsterLoading) {
    setTimeout(function() { loadAllMonsters(callback); }, 100);
    return;
  }
  monsterLoading = true;
  var crs = ['0.125', '0.25', '0.5'];
  for (var i = 1; i <= 30; i++) {
    crs.push(String(i));
  }
  var loaded = 0;
  var results = [];
  
  crs.forEach(function(cr) {
    loadMonsterCR(cr, function(data) {
      if (data && data.length > 0) {
        results = results.concat(data);
      }
      loaded++;
      if (loaded === crs.length) {
        var unique = [];
        var seen = {};
        results.forEach(function(m) {
          var key = m.name.toLowerCase().trim();
          if (!seen[key]) {
            seen[key] = true;
            unique.push(m);
          }
        });
        MONSTERS = unique;
        monsterLoading = false;
        console.log('🐉 Załadowano potworów:', MONSTERS.length);
        if (callback) callback(MONSTERS);
      }
    });
  });
}

// ---------- POBIERANIE OBRAZKÓW ----------
function getMonsterImageUrl(monsterName) {
  var formattedName = monsterName.toLowerCase().replace(/['".,()]/g, '').replace(/\s+/g, '-');
  return 'https://www.dnd5eapi.co/api/images/monsters/' + formattedName + '.png';
}

// ---------- FILTROWANIE I SORTOWANIE ----------
function filterAndSortMonsters(monsters, filters) {
  var filtered = monsters.slice();
  
  // Szukaj po nazwie
  if (filters.search) {
    var q = filters.search.toLowerCase();
    filtered = filtered.filter(function(m) {
      return m.name.toLowerCase().includes(q) ||
             (m.type && m.type.toLowerCase().includes(q)) ||
             (m.desc && m.desc.toLowerCase().includes(q));
    });
  }
  
  // CR
  if (filters.cr && filters.cr !== 'all') {
    var crVal = parseFloat(filters.cr);
    filtered = filtered.filter(function(m) {
      return Math.abs(m.cr - crVal) < 0.001;
    });
  }
  
  // Typ
  if (filters.type && filters.type !== 'all') {
    filtered = filtered.filter(function(m) {
      return m.type && m.type.toLowerCase() === filters.type.toLowerCase();
    });
  }
  
  // Źródło
  if (filters.source && filters.source !== 'all') {
    filtered = filtered.filter(function(m) {
      return m.source && m.source === filters.source;
    });
  }
  
  // Sortowanie
  switch (filters.sort) {
    case 'name-asc':
      filtered.sort(function(a, b) { return a.name.localeCompare(b.name); });
      break;
    case 'name-desc':
      filtered.sort(function(a, b) { return b.name.localeCompare(a.name); });
      break;
    default:
      break;
  }
  
  return filtered;
}

// ---------- RENDER ----------
function renderMonsters() {
  var container = document.getElementById('monsterGrid');
  if (!container) return;

  container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-faint);font-family:var(--font-cinzel);">⏳ Ładowanie bestiariusza...</div>';

  loadAllMonsters(function(monsters) {
    var filtered = filterAndSortMonsters(monsters, currentFilters);
    
    var countEl = document.getElementById('monsterCount');
    if (countEl) countEl.textContent = filtered.length + ' potworów';

    if (filtered.length === 0) {
      container.innerHTML = '<div class="monster-empty"><span>🐉</span>Brak potworów spełniających kryteria</div>';
      return;
    }

    container.innerHTML = '';
    filtered.forEach(function(m) {
      var div = document.createElement('div');
      div.className = 'monster-card';
      div.dataset.monsterName = m.name;

      var imgUrl = getMonsterImageUrl(m.name);
      var crDisplay = Number.isInteger(m.cr) ? m.cr : m.cr.toFixed(1);
      
      div.innerHTML = `
        <div class="monster-card-band">
          <span class="monster-card-icon">🐉</span>
          <div class="monster-card-cr">CR ${crDisplay}</div>
        </div>
        <div class="monster-card-body">
          <div class="monster-card-name" onclick="openMonsterDetail('${m.name.replace(/'/g, "\\'")}')">${m.name}</div>
          <div class="monster-card-type">${m.type || 'Nieznany'}</div>
          <div class="monster-card-image" onclick="openMonsterDetail('${m.name.replace(/'/g, "\\'")}')">
            <img src="${imgUrl}" onerror="handleImageError(this)" alt="${m.name}">
          </div>
          <div class="monster-card-stats">
            <span>❤️ HP <b>${m.hp || '?'}</b></span>
            <span>🛡️ KP <b>${m.ac || '?'}</b></span>
            <span>💨 <b>${m.speed || '?'}</b></span>
          </div>
          <div class="monster-card-desc">${m.desc || ''}</div>
          <div class="monster-card-actions">
            <button class="monster-card-btn" onclick="openMonsterDetail('${m.name.replace(/'/g, "\\'")}')">📖 Szczegóły</button>
            <button class="monster-card-btn primary" onclick="addMonsterToCombat('${m.name.replace(/'/g, "\\'")}', ${m.cr}, ${m.hp || 0}, ${m.ac || 0}, '${(m.type || '').replace(/'/g, "\\'")}')">⚔️ Do walki</button>
          </div>
        </div>
      `;
      container.appendChild(div);
    });
  });
}

// ---------- FILTRY UI ----------
function initMonsterFilters() {
  // CR
  var crContainer = document.getElementById('monsterCROptions');
  if (crContainer) {
    var crHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    var crList = ['0.125', '0.25', '0.5'];
    for (var i = 1; i <= 30; i++) {
      crList.push(String(i));
    }
    crList.forEach(function(cr) {
      var label = cr === '0.125' ? '1/8' : cr === '0.25' ? '1/4' : cr === '0.5' ? '1/2' : cr;
      crHtml += '<div class="option" data-value="' + cr + '">' + label + '</div>';
    });
    crContainer.innerHTML = crHtml;
  }
  
  // Typy
  var typeContainer = document.getElementById('monsterTypeOptions');
  if (typeContainer) {
    var typeHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    MONSTER_TYPES.forEach(function(type) {
      typeHtml += '<div class="option" data-value="' + type + '">' + type + '</div>';
    });
    typeContainer.innerHTML = typeHtml;
  }
  
  // Źródła
  var sourceContainer = document.getElementById('monsterSourceOptions');
  if (sourceContainer) {
    var sourceHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    MONSTER_SOURCES.forEach(function(source) {
      sourceHtml += '<div class="option" data-value="' + source + '">' + source + '</div>';
    });
    sourceContainer.innerHTML = sourceHtml;
  }
  
  // Inicjalizacja custom selectów
  document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(select) {
    var trigger = select.querySelector('.select-trigger');
    var options = select.querySelectorAll('.option');

    trigger.addEventListener('click', function(e) {
      e.stopPropagation();
      var isOpen = select.classList.contains('open');
      document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(s) { 
        s.classList.remove('open'); 
      });
      if (!isOpen) {
        select.classList.add('open');
      }
    });

    options.forEach(function(opt) {
      opt.addEventListener('click', function(e) {
        e.stopPropagation();
        options.forEach(function(o) { o.classList.remove('selected'); });
        this.classList.add('selected');
        var value = this.dataset.value;
        select.dataset.value = value;
        
        var content = select.querySelector('.trigger-content');
        content.innerHTML = '<span class="text">' + this.textContent.trim() + '</span>';
        
        select.classList.remove('open');
        
        if (select.id === 'monsterCR') currentFilters.cr = value;
        else if (select.id === 'monsterType') currentFilters.type = value;
        else if (select.id === 'monsterSource') currentFilters.source = value;
        else if (select.id === 'monsterSort') currentFilters.sort = value;
        
        renderMonsters();
      });
    });
  });
  
  // Zamknij selecty przy kliknięciu w tło
  document.addEventListener('click', function() {
    document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(s) { 
      s.classList.remove('open'); 
    });
  });
}

// ---------- SZCZEGÓŁY POTWORA ----------
var selectedMonster = null;

function openMonsterDetail(name) {
  loadAllMonsters(function() {
    var monster = MONSTERS.find(function(m) { return m.name === name; });
    if (!monster) { 
      alert('Nie znaleziono potwora: ' + name); 
      return; 
    }
    selectedMonster = monster;
    
    var popup = document.getElementById('monsterDetailPopup');
    if (!popup) return;
    
    var imgUrl = getMonsterImageUrl(monster.name);
    var attrLabels = { str: 'Siła', dex: 'Zr.', con: 'Kon.', int: 'Int.', wis: 'Mądr.', cha: 'Cha.' };
    var crDisplay = Number.isInteger(monster.cr) ? monster.cr : monster.cr.toFixed(1);
    
    var attrHtml = '';
    if (monster.stats) {
      attrHtml = Object.keys(monster.stats).map(function(k) {
        var mod = Math.floor((monster.stats[k] - 10) / 2);
        var modStr = mod >= 0 ? '+' + mod : '' + mod;
        return `<div class="monster-detail-attr">
          <div class="monster-detail-attr-label">${attrLabels[k] || k}</div>
          <div class="monster-detail-attr-value">${monster.stats[k]} (${modStr})</div>
        </div>`;
      }).join('');
    }
    
    var savesHtml = '';
    if (monster.saves && Object.keys(monster.saves).length > 0) {
      var saveLabels = { str: 'Siła', dex: 'Zr.', con: 'Kon.', int: 'Int.', wis: 'Mądr.', cha: 'Cha.' };
      savesHtml = Object.keys(monster.saves).map(function(k) {
        var val = monster.saves[k];
        var mod = val >= 0 ? '+' + val : '' + val;
        return `<span class="monster-detail-tag">🛡️ ${saveLabels[k] || k}: ${mod}</span>`;
      }).join('');
    }
    
    var skillsHtml = '';
    if (monster.skills && Object.keys(monster.skills).length > 0) {
      skillsHtml = Object.keys(monster.skills).map(function(k) {
        var val = monster.skills[k];
        var mod = val >= 0 ? '+' + val : '' + val;
        return `<span class="monster-detail-tag skill">🎯 ${k}: ${mod}</span>`;
      }).join('');
    }
    
    var resistancesHtml = monster.resistances && monster.resistances.length > 0
      ? monster.resistances.map(function(r) { return `<span class="monster-detail-tag resistance">🛡️ ${r}</span>`; }).join('')
      : '';
      
    var immunitiesHtml = monster.immunities && monster.immunities.length > 0
      ? monster.immunities.map(function(i) { return `<span class="monster-detail-tag immunity">⛔ ${i}</span>`; }).join('')
      : '';
      
    var languagesHtml = monster.languages && monster.languages.length > 0
      ? monster.languages.map(function(l) { return `<span class="monster-detail-tag language">🗣️ ${l}</span>`; }).join('')
      : '';
      
    var actionsHtml = monster.actions && monster.actions.length > 0
      ? monster.actions.map(function(a) {
          return `<div class="monster-detail-action">
            <div class="monster-detail-action-name">⚔️ ${a.name}</div>
            <div class="monster-detail-action-desc">${a.desc}</div>
          </div>`;
        }).join('')
      : '<p style="color:var(--ink-faint);font-style:italic;">Brak akcji</p>';
    
    var sourceHtml = monster.source ? `<div style="margin-top:8px;font-size:0.7rem;color:var(--ink-faint);font-family:var(--font-mono);">📚 ${monster.source}</div>` : '';
    
    popup.innerHTML = `
      <div class="popup-content monster-detail-content">
        <div class="popup-title">
          <span>🐉 ${monster.name}</span>
          <span style="margin-left:auto;">
            <span class="monster-detail-cr">CR ${crDisplay}</span>
          </span>
        </div>
        <div class="monster-detail-type">${monster.type || 'Nieznany'} ${sourceHtml}</div>
        
        <div class="monster-detail-image">
          <img src="${imgUrl}" onerror="handleImageError(this)" alt="${monster.name}">
        </div>
        
        <div class="monster-detail-stats-grid">
          <div class="monster-detail-stat">
            <div class="monster-detail-stat-label">❤️ PW</div>
            <div class="monster-detail-stat-value">${monster.hp || '?'}</div>
          </div>
          <div class="monster-detail-stat">
            <div class="monster-detail-stat-label">🛡️ KP</div>
            <div class="monster-detail-stat-value">${monster.ac || '?'}</div>
          </div>
          <div class="monster-detail-stat">
            <div class="monster-detail-stat-label">💨 Prędkość</div>
            <div class="monster-detail-stat-value" style="font-size:0.9rem;">${monster.speed || '?'}</div>
          </div>
        </div>
        
        ${attrHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">ATRYBUTY</div>
        <div class="monster-detail-attributes">${attrHtml}</div>` : ''}
        
        ${savesHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">RZUTY OBRONNE</div><div class="monster-detail-tags">${savesHtml}</div>` : ''}
        ${skillsHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">UMIEJĘTNOŚCI</div><div class="monster-detail-tags">${skillsHtml}</div>` : ''}
        ${resistancesHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">ODPORNOŚCI</div><div class="monster-detail-tags">${resistancesHtml}</div>` : ''}
        ${immunitiesHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">IMMUNITETY</div><div class="monster-detail-tags">${immunitiesHtml}</div>` : ''}
        ${languagesHtml ? `<div style="font-size:0.65rem;color:var(--ink-faint);margin:6px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">JĘZYKI</div><div class="monster-detail-tags">${languagesHtml}</div>` : ''}
        
        <div style="font-size:0.65rem;color:var(--ink-faint);margin:8px 0 4px;font-family:var(--font-mono);letter-spacing:0.06em;">AKCJE</div>
        <div class="monster-detail-actions">${actionsHtml}</div>
        
        ${monster.desc ? `<div class="monster-detail-desc">${monster.desc}</div>` : ''}
        
        <div class="monster-detail-actions-bar" style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;">
          <button class="btn" onclick="addMonsterDetailToCombat()">⚔️ Dodaj do walki</button>
          <button class="btn outline" onclick="closeMonsterDetail()">✕ Zamknij</button>
        </div>
      </div>
    `;
    popup.style.display = 'flex';
  });
}

function closeMonsterDetail() {
  var popup = document.getElementById('monsterDetailPopup');
  if (popup) popup.style.display = 'none';
  selectedMonster = null;
}

function addMonsterDetailToCombat() {
  if (!selectedMonster) return;
  addMonsterToCombat(
    selectedMonster.name, 
    selectedMonster.cr, 
    selectedMonster.hp || 0, 
    selectedMonster.ac || 0, 
    selectedMonster.type || ''
  );
  closeMonsterDetail();
}

function addMonsterToCombat(name, cr, hp, ac, type) {
  if (typeof addCombatant !== 'function') {
    alert('Moduł potyczki nie jest dostępny!');
    return;
  }
  
  if (typeof combatants !== 'undefined') {
    var exists = combatants.some(function(c) {
      return c.name === name && c.role === 'Wróg';
    });
    if (exists) {
      if (!confirm('Potwór "' + name + '" jest już w potyczce. Dodać kolejnego?')) {
        return;
      }
    }
  }
  
  var initVal = Math.floor(Math.random() * 20) + 1 + Math.floor(cr / 2);
  addCombatant({
    name: name,
    init: initVal,
    hp: hp,
    maxHp: hp,
    ac: ac,
    role: 'Wróg',
    avatar: '🐉',
    conditions: [],
    exhaustionLevel: 0
  });
  
  if (typeof playSound === 'function') playSound('add');
  
  var combatTab = document.querySelector('.nav-btn[data-tab="combat"]');
  if (combatTab) combatTab.click();
}

function addMonsterDetailAsCompanion() {
  if (!selectedMonster) return;
  if (typeof players === 'undefined') {
    alert('Moduł postaci nie jest dostępny!');
    return;
  }
  
  var monster = selectedMonster;
  var name = prompt('Podaj imię dla kompana:', monster.name);
  if (!name) return;
  
  var newPlayer = {
    id: 'companion_' + Date.now(),
    name: name,
    race: monster.type || 'Potwór',
    class: 'Companion',
    level: Math.max(1, Math.floor(monster.cr)),
    role: 'Companion',
    str: monster.stats ? monster.stats.str || 10 : 10,
    dex: monster.stats ? monster.stats.dex || 10 : 10,
    con: monster.stats ? monster.stats.con || 10 : 10,
    int: monster.stats ? monster.stats.int || 10 : 10,
    wis: monster.stats ? monster.stats.wis || 10 : 10,
    cha: monster.stats ? monster.stats.cha || 10 : 10,
    hp: monster.hp || 10,
    maxHp: monster.hp || 10,
    tempHp: 0,
    ac: monster.ac || 10,
    speed: 30,
    passivePerception: 10,
    pb: Math.max(2, Math.floor(monster.cr / 4) + 1),
    avatar: '🐉',
    weapons: monster.actions && monster.actions.length > 0 ? monster.actions[0].name : '',
    armor: '',
    items: '',
    gold: 0,
    features: monster.actions ? monster.actions.map(function(a) { return a.name + ': ' + a.desc; }) : [],
    spells: [],
    personality: { traits: '', ideals: '', bonds: '', flaws: '' },
    backstory: 'Kompan: ' + monster.name,
    conditions: [],
    exhaustionLevel: 0,
    savingThrows: [],
    proficiencies: [],
    expertise: [],
    otherProficiencies: []
  };
  
  players.push(newPlayer);
  if (typeof renderPlayers === 'function') renderPlayers();
  if (typeof savePlayers === 'function') savePlayers();
  if (typeof playSound === 'function') playSound('add');
  alert('🐾 Dodano kompana: ' + name);
  closeMonsterDetail();
}

// ---------- INICJALIZACJA ----------
document.addEventListener('DOMContentLoaded', function() {
  var searchInput = document.getElementById('monsterSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      currentFilters.search = this.value;
      renderMonsters();
    });
  }
  
  initMonsterFilters();
  renderMonsters();
});

// ---------- EKSPORT ----------
window.renderMonsters = renderMonsters;
window.openMonsterDetail = openMonsterDetail;
window.closeMonsterDetail = closeMonsterDetail;
window.addMonsterToCombat = addMonsterToCombat;
window.addMonsterDetailToCombat = addMonsterDetailToCombat;
window.addMonsterDetailAsCompanion = addMonsterDetailAsCompanion;
window.MONSTERS = MONSTERS;
window.getMonsterImageUrl = getMonsterImageUrl;
window.handleImageError = handleImageError;
window.currentFilters = currentFilters;