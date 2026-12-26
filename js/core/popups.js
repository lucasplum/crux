// ============================================================
//  POPUPY - STANY, EMOJI, POPUP STANÓW POSTACI
//  Źródłem prawdy o stanach jest rejestr CONDITIONS (combat.js).
// ============================================================

function getStateEmoji(state) {
  // Najpierw rejestr warunków z combat.js (polskie nazwy z wielkiej litery)
  if (typeof CONDITIONS !== 'undefined' && CONDITIONS[state] && CONDITIONS[state].icon) {
    return CONDITIONS[state].icon;
  }
  var map = {
    'nieprzytomny': '💀', 'niewidzialny': '👻', 'obezwładniony': '💫', 'ogłuchly': '🔇',
    'ogłuszony': '💥', 'zaślepiony': '👁️', 'pochwycony': '🤝', 'powalony': '⬇️',
    'przerażony': '😨', 'skamieniały': '🪨', 'sparaliżowany': '🧊', 'unieruchomiony': '⛓️',
    'zatruty': '☠️', 'oczarowany': '💗', 'wyczerpanie': '🥱',
    'płonący': '🔥', 'krwawiący': '🩸', 'tarcza': '🛡️', 'błogosławieństwo': '✨'
  };
  return map[String(state || '').toLowerCase()] || '⚡';
}

function getStateColor(state) {
  var map = {
    'nieprzytomny': '#555', 'niewidzialny': '#6bb8ff', 'obezwładniony': '#d4a843',
    'ogłuchly': '#777', 'ogłuszony': '#a87cff', 'zaślepiony': '#aaa',
    'pochwycony': '#8b4', 'powalony': '#c84', 'przerażony': '#ff6b6b',
    'skamieniały': '#888', 'sparaliżowany': '#a0f', 'unieruchomiony': '#ba0',
    'zatruty': '#6bff9e', 'oczarowany': '#f0a', 'wyczerpanie': '#f55',
    'płonący': '#ff8844', 'krwawiący': '#aa2222', 'tarcza': '#c9a24b', 'błogosławieństwo': '#e9cd85'
  };
  return map[String(state || '').toLowerCase()] || '#a87cff';
}

// Lista stanów do wyboru: rejestr CONDITIONS + wyczerpanie
function getConditionList() {
  var list = (typeof CONDITIONS !== 'undefined') ? Object.keys(CONDITIONS) : [
    'Zaślepiony', 'Oczarowany', 'Przestraszony', 'Pochwycony', 'Obezwładniony',
    'Niewidzialny', 'Sparaliżowany', 'Zatruty', 'Powałony', 'Unieruchomiony',
    'Ogłuszony', 'Nieprzytomny'
  ];
  if (list.indexOf('Wyczerpanie') === -1) list.push('Wyczerpanie');
  return list;
}

// Mapowanie polskich nazw na angielskie dla opisu
var STATE_EN_MAP = {
  'nieprzytomny': 'Unconscious', 'niewidzialny': 'Invisible', 'obezwładniony': 'Incapacitated',
  'ogłuchly': 'Deafened', 'ogłuszony': 'Stunned', 'zaślepiony': 'Blinded',
  'pochwycony': 'Grappled', 'powalony': 'Prone', 'przerażony': 'Frightened',
  'skamieniały': 'Petrified', 'sparaliżowany': 'Paralyzed', 'unieruchomiony': 'Restrained',
  'zatruty': 'Poisoned', 'oczarowany': 'Charmed', 'wyczerpanie': 'Exhaustion'
};

// Lista stanów po polsku (kolejność dla popupu)
var POLISH_STATES = getConditionList().map(function(c) { return c.toLowerCase(); });

// ---- POPUP STANÓW POSTACI (używany przez players.js i walkę) ----
function showCondPopup(name, currentConds, exhaustionLevel, onToggle) {
  var existing = document.getElementById('condPopup');
  if (existing) existing.remove();

  var conds = currentConds || [];
  var exhaust = exhaustionLevel || 0;

  var popup = document.createElement('div');
  popup.className = 'popup-overlay';
  popup.id = 'condPopup';
  popup.style.display = 'flex';

  var btns = getConditionList().map(function(c) {
    if (c === 'Wyczerpanie') return ''; // osobna kontrolka niżej
    var active = conds.indexOf(c) > -1 ? 'active' : '';
    var title = (typeof CONDITIONS !== 'undefined' && CONDITIONS[c]) ? ' title="' + escapeHtml(CONDITIONS[c].desc) + '"' : '';
    return '<button class="cond-popup-btn ' + active + '" data-cond="' + escapeHtml(c) + '"' + title + '>' + getStateEmoji(c) + ' ' + escapeHtml(c) + '</button>';
  }).join('');

  popup.innerHTML = `
    <div class="popup-content" style="max-width:520px;">
      <div class="popup-title">🐦‍⬛ ${escapeHtml(name)} — Stany</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;">${btns}</div>
      <div style="display:flex;align-items:center;gap:8px;margin:12px 0;padding:8px;border:1px solid var(--hairline-soft);">
        <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-dim);">🥱 Wyczerpanie:</span>
        <button type="button" class="btn" id="exhMinus" style="padding:4px 10px;">−</button>
        <b id="exhLevel" style="font-family:var(--font-mono);color:var(--gold);min-width:20px;text-align:center;">${exhaust}</b>
        <button type="button" class="btn" id="exhPlus" style="padding:4px 10px;">+</button>
        <span style="font-size:0.6rem;color:var(--ink-faint);flex:1;">poziom 0–6</span>
      </div>
      <button class="btn primary" id="condPopupClose" style="width:100%;justify-content:center;">✕ Zamknij</button>
    </div>
  `;
  document.body.appendChild(popup);

  function report(cond, level) {
    if (typeof onToggle === 'function') onToggle(cond || null, level);
  }

  popup.querySelectorAll('.cond-popup-btn').forEach(function(b) {
    b.addEventListener('click', function() {
      b.classList.toggle('active');
      report(this.dataset.cond, undefined);
    });
  });

  var exhLevelEl = popup.querySelector('#exhLevel');
  popup.querySelector('#exhMinus').addEventListener('click', function() {
    exhaust = Math.max(0, exhaust - 1);
    exhLevelEl.textContent = exhaust;
    report(null, exhaust);
  });
  popup.querySelector('#exhPlus').addEventListener('click', function() {
    exhaust = Math.min(6, exhaust + 1);
    exhLevelEl.textContent = exhaust;
    report(null, exhaust);
  });
  popup.querySelector('#condPopupClose').addEventListener('click', closeCondPopup);
  popup.addEventListener('mousedown', function(e) {
    if (e.target === popup) closeCondPopup();
  });
}

function updateCondPopup(popup, currentConds, exhaustionLevel) {
  if (!popup) return;
  popup.querySelectorAll('.cond-popup-btn').forEach(function(b) {
    b.classList.toggle('active', (currentConds || []).indexOf(b.dataset.cond) > -1);
  });
  var level = popup.querySelector('#exhLevel');
  if (level && exhaustionLevel !== undefined) level.textContent = exhaustionLevel;
}

function closeCondPopup() {
  var popup = document.getElementById('condPopup');
  if (popup) popup.remove();
}

// Stylowany modal potwierdzenia (zamiast brute-force confirm())
// showCruxConfirm(msg, onOk, { okLabel })
function showCruxConfirm(message, onOk, opts) {
  opts = opts || {};
  var existing = document.getElementById('cruxConfirmOverlay');
  if (existing) existing.remove();

  var overlay = document.createElement('div');
  overlay.className = 'crux-confirm-overlay';
  overlay.id = 'cruxConfirmOverlay';
  overlay.innerHTML = `
    <div class="crux-confirm-box">
      <div class="crux-confirm-msg">${escapeHtml(message)}</div>
      <div class="crux-confirm-actions">
        <button class="btn" id="cruxConfirmOk">${escapeHtml(opts.okLabel || '✓ Potwierdź')}</button>
        <button class="btn outline" id="cruxConfirmCancel">Anuluj</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  var close = function() { overlay.remove(); };
  overlay.querySelector('#cruxConfirmOk').addEventListener('click', function() {
    close();
    if (typeof onOk === 'function') onOk();
  });
  overlay.querySelector('#cruxConfirmCancel').addEventListener('click', close);
  overlay.addEventListener('mousedown', function(e) { if (e.target === overlay) close(); });
}

// Stylowane powiadomienia Toast
function showToast(message, type, duration) {
  type = type || 'info';
  duration = duration || 2600;
  var container = document.getElementById('cruxToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'cruxToastContainer';
    container.className = 'crux-toast-container';
    document.body.appendChild(container);
  }
  var toast = document.createElement('div');
  toast.className = 'crux-toast crux-toast-' + type;
  var icon = type === 'success' ? '✓' : (type === 'warn' ? '⚠️' : (type === 'error' ? '✕' : 'ℹ️'));
  toast.innerHTML = '<span class="crux-toast-icon">' + icon + '</span><span class="crux-toast-text">' + escapeHtml(message) + '</span>';
  container.appendChild(toast);

  setTimeout(function() {
    toast.classList.add('hide');
    setTimeout(function() { toast.remove(); }, 300);
  }, duration);
}

// ---- Obsługa ESC i kliknięć poza popupem ----
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    if (typeof closeCondPopup === 'function') closeCondPopup();
    if (typeof closeDmgPopup === 'function') closeDmgPopup();
    if (typeof closeDicePopup === 'function') closeDicePopup();
    if (typeof closeTimerPopup === 'function') closeTimerPopup();
    if (typeof closeAddPlayerModal === 'function') closeAddPlayerModal();
    if (typeof closeEditPlayerModal === 'function') closeEditPlayerModal();
    if (typeof closeCharacterDetail === 'function') closeCharacterDetail();
    if (typeof closeMonsterImportModal === 'function') closeMonsterImportModal();
    if (typeof closeMonsterDetail === 'function') closeMonsterDetail();
    if (typeof closeGrimoireModal === 'function') closeGrimoireModal();
    if (typeof closeInfoModal === 'function') closeInfoModal();
    if (typeof closeActionModal === 'function') closeActionModal();
    if (typeof BATTLEMAP !== 'undefined' && typeof BATTLEMAP.closeTokenEditor === 'function') BATTLEMAP.closeTokenEditor();
  }
});

document.addEventListener('mousedown', function(e) {
  ['condPopup', 'dmgPopup', 'dicePopup', 'timerPopup', 'addPlayerPopup', 'editPlayerPopup', 'groqSettingsModal', 'monsterImportModal', 'battleActionModal'].forEach(function(id) {
    var p = document.getElementById(id);
    if (p && e.target === p) {
      if (id === 'condPopup' && typeof closeCondPopup === 'function') closeCondPopup();
      else if (id === 'dmgPopup' && typeof closeDmgPopup === 'function') closeDmgPopup();
      else if (id === 'dicePopup' && typeof closeDicePopup === 'function') closeDicePopup();
      else if (id === 'timerPopup' && typeof closeTimerPopup === 'function') closeTimerPopup();
      else if (id === 'addPlayerPopup' && typeof closeAddPlayerModal === 'function') closeAddPlayerModal();
      else if (id === 'editPlayerPopup' && typeof closeEditPlayerModal === 'function') closeEditPlayerModal();
      else if (id === 'groqSettingsModal') p.remove();
      else if (id === 'monsterImportModal' && typeof closeMonsterImportModal === 'function') closeMonsterImportModal();
      else if (id === 'battleActionModal' && typeof closeActionModal === 'function') closeActionModal();
    }
  });

  var charOverlay = document.getElementById('characterDetailOverlay');
  if (charOverlay && e.target === charOverlay) {
    if (typeof closeCharacterDetail === 'function') closeCharacterDetail();
  }
  var monOverlay = document.getElementById('monsterDetailOverlay');
  if (monOverlay && e.target === monOverlay) {
    if (typeof closeMonsterDetail === 'function') closeMonsterDetail();
  }
});

// Swipe to close (mobile)
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  var touchStartY = 0;
  document.addEventListener('touchstart', function(e) {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', function(e) {
    var diff = touchStartY - e.changedTouches[0].clientY;
    if (diff < -100) {
      ['condPopup', 'dmgPopup', 'dicePopup', 'timerPopup'].forEach(function(id) {
        var p = document.getElementById(id);
        if (p) {
          var closeBtn = p.querySelector('.popup-close');
          if (closeBtn) closeBtn.click();
        }
      });
    }
  }, { passive: true });
}

// Eksport
window.getStateEmoji = getStateEmoji;
window.getStateColor = getStateColor;
window.STATE_EN_MAP = STATE_EN_MAP;
window.POLISH_STATES = POLISH_STATES;
window.showCruxConfirm = showCruxConfirm;
window.showToast = showToast;