// ============================================================
//  ENCOUNTERS - starcia przygotowane przed sesją (crux_encounters)
// ============================================================
var ENCOUNTERS_KEY = 'crux_encounters';

function normalizeEncounter(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var enemies = (Array.isArray(raw.enemies) ? raw.enemies : []).map(function(e) {
    var data = e && e.data ? normalizeCombatant(Object.assign({}, e.data, { id: 'c0' })) : null;
    if (!data) return null;
    delete data.id;
    data.cr = toNum(e.data.cr, 1);
    ['resistances', 'immunities', 'vulnerabilities'].forEach(function(k) { data[k] = toTextList(e.data[k]); });
    return { count: Math.max(1, Math.min(30, Math.floor(toNum(e.count, 1)))), data: data };
  }).filter(Boolean);
  return { id: toNum(raw.id, Date.now()), name: String(raw.name || 'Starcie'), enemies: enemies };
}

function loadEncounters() {
  var list = readJson(ENCOUNTERS_KEY);
  return (Array.isArray(list) ? list : []).map(normalizeEncounter).filter(Boolean);
}

function saveEncounters(list) { return writeJson(ENCOUNTERS_KEY, list); }

function partyLevels() {
  return (typeof players !== 'undefined' ? players : []).filter(function(p) {
    return p.role === 'Gracz' || p.role === 'Companion';
  }).map(function(p) { return p.level; });
}

function encounterCrs(enemies) {
  var crs = [];
  enemies.forEach(function(e) { for (var i = 0; i < e.count; i++) crs.push(e.data.cr); });
  return crs;
}

function encounterBadge(enemies) {
  var d = encounterDifficulty(partyLevels(), encounterCrs(enemies));
  return '<span class="encounter-difficulty-badge ' + d.className + '">' + escapeHtml(d.label) + '</span>';
}

function encounterSummary(enemies) {
  return enemies.map(function(e) { return e.count + '× ' + e.data.name; }).join(', ');
}

// Zwykłe wejście do walki: każdy przeciwnik rzuca własną inicjatywę
function startEncounter(id) {
  var enc = loadEncounters().find(function(e) { return e.id === id; });
  if (!enc) return;
  enc.enemies.forEach(function(e) {
    var dex = e.data.stats && e.data.stats.dex ? Math.floor((e.data.stats.dex - 10) / 2) : 0;
    for (var i = 0; i < e.count; i++) {
      addCombatant(Object.assign(JSON.parse(JSON.stringify(e.data)), {
        init: Math.floor(Math.random() * 20) + 1 + dex, hp: e.data.maxHp || e.data.hp
      }), true);
    }
  });
  closeEncounters();
  renderBattle();
  saveBattleState();
  playSound('add');
  if (typeof showToast === 'function') showToast('📜 Do walki wchodzi: ' + enc.name, 'success');
}

function deleteEncounter(id) {
  var list = loadEncounters();
  var enc = list.find(function(e) { return e.id === id; });
  if (!enc || !confirm('Usunąć starcie „' + enc.name + '”?')) return;
  saveEncounters(list.filter(function(e) { return e.id !== id; }));
  renderEncounterList();
}

function closeEncounters() {
  var modal = document.getElementById('encountersModal');
  if (modal) modal.remove();
}

function openEncounters() {
  closeEncounters();
  var modal = document.createElement('div');
  modal.className = 'popup-overlay';
  modal.id = 'encountersModal';
  modal.style.display = 'flex';
  modal.innerHTML = '<div class="popup-content encounters-popup"><div class="popup-title">📜 Przygotowane starcia</div><div id="encountersBody"></div></div>';
  modal.addEventListener('mousedown', function(e) { if (e.target === modal) closeEncounters(); });
  document.body.appendChild(modal);
  renderEncounterList();
}

function renderEncounterList() {
  var body = document.getElementById('encountersBody');
  if (!body) return;
  var list = loadEncounters();
  body.innerHTML = (list.length ? list.map(function(e) {
    return '<div class="encounter-row">' +
      '<div class="encounter-info"><b>' + escapeHtml(e.name) + '</b> ' + encounterBadge(e.enemies) +
      '<div class="encounter-sub">' + escapeHtml(encounterSummary(e.enemies)) + '</div></div>' +
      '<div class="encounter-actions">' +
        '<button type="button" class="btn small" onclick="startEncounter(' + e.id + ')">⚔️ Do walki</button>' +
        '<button type="button" class="btn outline small" onclick="editEncounter(' + e.id + ')">✎ Edytuj</button>' +
        '<button type="button" class="btn outline small" aria-label="Usuń starcie" onclick="deleteEncounter(' + e.id + ')">🗑️</button>' +
      '</div></div>';
  }).join('') : '<p class="encounter-empty">Nie masz jeszcze starć. Ułóż pierwsze przed sesją, a w trakcie gry wystawisz je jednym kliknięciem.</p>') +
  '<div class="encounter-footer">' +
    '<button type="button" class="btn" onclick="editEncounter()">＋ Nowe starcie</button>' +
    '<button type="button" class="btn outline" onclick="editEncounterFromBattle()">Z obecnej walki</button>' +
    '<button type="button" class="btn outline" onclick="closeEncounters()">✕ Zamknij</button>' +
  '</div>';
}

// Grupuje obecnych wrogów: "Goblin", "Goblin 2" -> 2× Goblin
function enemiesFromBattle() {
  var groups = [];
  combatants.filter(function(c) { return c.role === 'Wróg'; }).forEach(function(c) {
    var base = c.name.replace(/ \d+$/, '');
    var group = groups.find(function(g) { return g.data.name === base && g.data.maxHp === c.maxHp && g.data.cr === c.cr; });
    if (group) { group.count++; return; }
    groups.push({ count: 1, data: {
      name: base, hp: c.maxHp, maxHp: c.maxHp, ac: c.ac, role: 'Wróg', avatar: c.avatar, img: c.img, attacks: c.attacks, spells: c.spells,
      speed: c.speed, size: c.size, cr: c.cr, stats: c.stats, saves: c.saves,
      resistances: c.resistances, immunities: c.immunities, vulnerabilities: c.vulnerabilities
    } });
  });
  return groups;
}

function editEncounterFromBattle() {
  var enemies = enemiesFromBattle();
  if (!enemies.length) {
    if (typeof showToast === 'function') showToast('W walce nie ma teraz przeciwników.', 'warn');
    return;
  }
  openEncounterEditor({ id: null, name: '', enemies: enemies });
}

function editEncounter(id) {
  var enc = id ? loadEncounters().find(function(e) { return e.id === id; }) : null;
  openEncounterEditor(enc || { id: null, name: '', enemies: [] });
}

function openEncounterEditor(enc) {
  var body = document.getElementById('encountersBody');
  if (!body) return;
  body.innerHTML =
    '<label class="encounter-label" for="encName">Nazwa</label>' +
    '<input type="text" id="encName" class="modal-input" maxlength="80" placeholder="np. Zasadzka na trakcie" value="' + escapeHtml(enc.name) + '">' +
    '<div class="encounter-total" id="encTotal"></div><div id="encEnemies"></div>' +
    '<label class="encounter-label" for="encSearch">Dodaj potwora</label>' +
    '<input type="text" id="encSearch" class="modal-input" placeholder="🔍 Nazwa po polsku lub angielsku" autocomplete="off">' +
    '<div id="encResults" class="encounter-results"></div>' +
    '<div class="encounter-footer"><button type="button" class="btn" id="encSave">✓ Zapisz starcie</button>' +
    '<button type="button" class="btn outline" id="encBack">← Lista</button></div>';

  var renderEnemies = function() {
    document.getElementById('encTotal').innerHTML = (enc.enemies.length ? 'Trudność dla drużyny (' + partyLevels().length + '): ' + encounterBadge(enc.enemies) : '');
    var box = document.getElementById('encEnemies');
    box.innerHTML = enc.enemies.map(function(e, i) {
      return '<div class="encounter-row"><div class="encounter-info">' + escapeHtml(e.data.name) + ' <span class="encounter-sub">CR ' + formatCR(e.data.cr) + '</span></div>' +
        '<div class="encounter-actions"><button type="button" class="btn outline small" data-i="' + i + '" data-d="-1" aria-label="Mniej">−</button>' +
        '<b class="encounter-count">' + e.count + '</b>' +
        '<button type="button" class="btn outline small" data-i="' + i + '" data-d="1" aria-label="Więcej">+</button></div></div>';
    }).join('') || '<p class="encounter-empty">Brak przeciwników.</p>';
    box.querySelectorAll('button').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var i = parseInt(this.dataset.i, 10);
        enc.enemies[i].count = Math.min(30, enc.enemies[i].count + parseInt(this.dataset.d, 10));
        if (enc.enemies[i].count < 1) enc.enemies.splice(i, 1);
        renderEnemies();
      });
    });
  };

  var renderResults = function() {
    var q = document.getElementById('encSearch').value.trim();
    var hits = q ? filterAndSortMonsters(MONSTERS, { search: q, sort: 'cr-asc' }).slice(0, 25) : [];
    var box = document.getElementById('encResults');
    box.innerHTML = hits.map(function(m, i) {
      return '<button type="button" class="btn outline" data-i="' + i + '"><span>' + escapeHtml(m.name) + '</span><span>CR ' + formatCR(m.cr) + '</span></button>';
    }).join('') || (q ? '<p class="encounter-empty">Brak wyników.</p>' : '');
    box.querySelectorAll('button').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var data = monsterToCombatant(hits[parseInt(this.dataset.i, 10)]);
        var same = enc.enemies.find(function(e) { return e.data.name === data.name; });
        if (same) same.count = Math.min(30, same.count + 1); else enc.enemies.push({ count: 1, data: data });
        renderEnemies();
      });
    });
  };

  var timer = null;
  document.getElementById('encSearch').addEventListener('input', function() { clearTimeout(timer); timer = setTimeout(renderResults, 160); });
  document.getElementById('encBack').addEventListener('click', renderEncounterList);
  document.getElementById('encSave').addEventListener('click', function() {
    if (!enc.enemies.length) {
      if (typeof showToast === 'function') showToast('Dodaj choć jednego przeciwnika.', 'warn');
      return;
    }
    var list = loadEncounters();
    var item = { id: enc.id || Date.now(), name: document.getElementById('encName').value.trim() || encounterSummary(enc.enemies).slice(0, 60), enemies: enc.enemies };
    var at = list.findIndex(function(e) { return e.id === item.id; });
    if (at > -1) list[at] = item; else list.push(item);
    if (saveEncounters(list)) renderEncounterList();
  });
  renderEnemies();
}
