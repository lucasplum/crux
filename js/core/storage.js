// ============================================================
//  STORAGE - Snapshot sesji, eksport/import, auto-save
//  Model: każdy moduł zapisuje swój stan w localStorage:
//    crux_players_data    - biblioteka postaci (players.js)
//    crux_battle_state    - stan potyczki (combat.js)
//    battlemap_scene      - scena mapy zapisana przyciskiem (battlemap.js)
//    battlemap_live       - bieżący teren i szkice (battlemap.js)
//    crux_custom_monsters - importowane potwory (monsters.js)
//    crux_encounters      - przygotowane starcia (encounters.js)
//    crux_toolkit_data    - snapshot + timery (ten plik)
// ============================================================
var STORAGE_KEY = 'crux_toolkit_data';
var SNAPSHOT_VERSION = 2;

function readJson(key) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    reportSaveError(key, e);
    return false;
  }
}

// ---------- PEŁNY SNAPSHOT (eksport / odzyskiwanie) ----------
function serializeSession() {
  return {
    version: SNAPSHOT_VERSION,
    timestamp: new Date().toISOString(),
    players: readJson('crux_players_data') || (typeof players !== 'undefined' ? players : []),
    battle: readJson('crux_battle_state') || null,
    map: readJson('battlemap_scene') || null,
    mapLive: readJson('battlemap_live') || null,
    customMonsters: readJson('crux_custom_monsters') || [],
    encounters: readJson('crux_encounters') || [],
    timers: typeof timers !== 'undefined' ? timers : []
  };
}

// ---------- ZAPIS (auto-save co 30 s + beforeunload) ----------
function saveState() {
  var data = serializeSession();
  return writeJson(STORAGE_KEY, data);
}

function loadState() {
  var data = readJson(STORAGE_KEY);
  if (!data) return false;

  // Timery żyją tylko w snapshocie
  if (data.timers && typeof timers !== 'undefined') {
    replaceTimers(data.timers);
    if (typeof updateTimerList === 'function') updateTimerList();
  }

  // Migracja ze starego formatu (v1: players/combatants wprost w snapshotcie,
  // gdy modułowe klucze jeszcze nie istnieją)
  if (data.version === undefined || data.version < SNAPSHOT_VERSION) {
    if (data.players && !localStorage.getItem('crux_players_data')) {
      writeJson('crux_players_data', data.players);
    }
    if (data.combatants && !localStorage.getItem('crux_battle_state')) {
      writeJson('crux_battle_state', {
        combatants: data.combatants,
        currentTurn: data.currentTurn || 0,
        round: (data.round !== undefined) ? data.round : 1
      });
    }
  }
  return true;
}

// ---------- EKSPORT DO PLIKU ----------
function exportState() {
  try {
    var data = serializeSession();
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'crux_save_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (typeof showToast === 'function') showToast('💾 Zapis wyeksportowany do pliku!', 'success');
    return true;
  } catch (e) {
    if (typeof showToast === 'function') showToast('Błąd eksportu: ' + e.message, 'error');
    else alert('Błąd eksportu: ' + e.message);
    return false;
  }
}

// ---------- IMPORT Z PLIKU ----------
// Sprawdza kształt pliku, zanim cokolwiek nadpiszemy. Typy pojedynczych pól
// wymuszają normalizePlayer / normalizeCombatant / normalizeMonster przy wczytaniu.
function checkImport(data) {
  var isObject = function(x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
  if (!isObject(data)) throw new Error('to nie jest zapis CRUX');
  ['players', 'combatants', 'customMonsters', 'encounters', 'timers'].forEach(function(k) {
    if (!data[k]) return;
    if (!Array.isArray(data[k]) || !data[k].every(isObject)) throw new Error('uszkodzona sekcja "' + k + '"');
  });
  ['battle', 'map', 'mapLive'].forEach(function(k) {
    if (!data[k]) return;
    if (!isObject(data[k])) throw new Error('uszkodzona sekcja "' + k + '"');
    var list = data[k].combatants;
    if (list && (!Array.isArray(list) || !list.every(isObject))) throw new Error('uszkodzona lista uczestników');
  });
}

function replaceTimers(list) {
  timers.length = 0;
  (Array.isArray(list) ? list : []).filter(Boolean).forEach(function(t) {
    timers.push({
      name: String(t.name || 'Efekt'),
      duration: toNum(t.duration, 1),
      remaining: toNum(t.remaining, 1),
      active: t.active !== false
    });
  });
}

function importState() {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var data = JSON.parse(ev.target.result);
        checkImport(data);

        // Nowy format (v2): podklucze
        if (data.version >= 2) {
          if (!data.players && !data.battle) throw new Error('brak danych');
          if (!confirm('⚠️ Import nadpisze obecny stan (postacie, potyczka, mapa, bestiariusz)! Kontynuować?')) return;
          if (data.players) writeJson('crux_players_data', data.players);
          if (data.battle) writeJson('crux_battle_state', data.battle);
          if (data.map) writeJson('battlemap_scene', data.map);
          if (data.mapLive) writeJson('battlemap_live', data.mapLive);
          else if (data.map) localStorage.removeItem('battlemap_live');
          if (data.customMonsters) writeJson('crux_custom_monsters', data.customMonsters);
          if (data.encounters) writeJson('crux_encounters', data.encounters);
          if (data.timers && typeof timers !== 'undefined') replaceTimers(data.timers);
          saveState();
          if (typeof showToast === 'function') showToast('✅ Import zakończony — odświeżam...', 'success');
          else alert('✅ Import zakończony — odświeżam...');
          setTimeout(function() { location.reload(); }, 300);
          return;
        }

        // Stary format (v1)
        if (!data.players && !data.combatants) throw new Error('nieznany format pliku');
        if (!confirm('⚠️ Import nadpisze obecny stan! Kontynuować?')) return;
        if (data.players) writeJson('crux_players_data', data.players);
        if (data.combatants) {
          writeJson('crux_battle_state', {
            combatants: data.combatants,
            currentTurn: (data.currentTurn !== undefined) ? data.currentTurn : 0,
            round: (data.round !== undefined) ? data.round : 1
          });
        }
        if (data.timers && typeof timers !== 'undefined') replaceTimers(data.timers);
        saveState();
        if (typeof showToast === 'function') showToast('✅ Import zakończony — odświeżam...', 'success');
        else alert('✅ Import zakończony — odświeżam...');
        setTimeout(function() { location.reload(); }, 300);
      } catch (err) {
        if (typeof showToast === 'function') showToast('❌ Błąd importu: ' + err.message, 'error');
        else alert('❌ Błąd importu: ' + err.message);
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

// ---------- AUTO-SAVE ----------
var autoSaveInterval = null;

function startAutoSave(intervalMs) {
  intervalMs = intervalMs || 30000;
  if (autoSaveInterval) clearInterval(autoSaveInterval);
  autoSaveInterval = setInterval(saveState, intervalMs);
}

function initStorage() {
  loadState();
  startAutoSave(30000);
  window.addEventListener('beforeunload', function() { saveState(); });
}

window.saveState = saveState;
window.loadState = loadState;
window.exportState = exportState;
window.importState = importState;
window.startAutoSave = startAutoSave;
window.initStorage = initStorage;
window.serializeSession = serializeSession;
