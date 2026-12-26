// ============================================================
//  UNDO - cofanie zmian w potyczce (przycisk i Ctrl+Z)
//  Stan zapamiętujemy tuż przed kliknięciem lub klawiszem. Gdy akcja
//  zmieni walkę (saveBattleState), trafia on na stos.
// ============================================================
var UNDO = {
  LIMIT: 30,
  PLAYER_FIELDS: ['hp', 'conditions', 'exhaustionLevel', 'slots'],
  stack: [],
  pending: null, // stan sprzed bieżącej akcji
  open: null,    // wpis utworzony przez bieżącą akcję
  busy: false,

  snapshot: function() {
    var self = this;
    var party = {};
    (typeof players !== 'undefined' ? players : []).forEach(function(p) {
      party[p.id] = {};
      self.PLAYER_FIELDS.forEach(function(f) { party[p.id][f] = JSON.stringify(p[f]); });
    });
    return {
      battle: JSON.stringify({ combatants: combatants, currentTurn: currentTurn, round: round, combatStarted: combatStarted }),
      log: battleLog.slice(),
      party: party,
      timers: JSON.stringify(typeof timers !== 'undefined' ? timers : [])
    };
  },

  // Przed akcją użytkownika
  begin: function() {
    if (this.busy) return;
    this.pending = this.snapshot();
    this.open = null;
  },

  // Po zapisie walki
  record: function() {
    if (this.busy || !this.pending) return;
    var now = this.snapshot();
    if (this.open) { this.open.after = now; return; }
    if (now.battle === this.pending.battle && JSON.stringify(now.party) === JSON.stringify(this.pending.party)) return;
    this.open = { before: this.pending, after: now };
    this.stack.push(this.open);
    if (this.stack.length > this.LIMIT) this.stack.shift();
    this.updateButtons();
  },

  undo: function() {
    var entry = this.stack.pop();
    if (!entry) {
      if (typeof showToast === 'function') showToast('Nie ma czego cofnąć.', 'info');
      return false;
    }
    this.busy = true;
    try {
      var b = JSON.parse(entry.before.battle);
      combatants = b.combatants;
      currentTurn = b.currentTurn;
      round = b.round;
      combatStarted = b.combatStarted;
      battleLog = entry.before.log.slice();
      this.restoreParty(entry);
      if (typeof replaceTimers === 'function' && entry.before.timers !== entry.after.timers &&
          JSON.stringify(timers) === entry.after.timers) {
        replaceTimers(JSON.parse(entry.before.timers));
      }
      if (typeof closeActionModal === 'function') closeActionModal();
      renderBattle();
      saveBattleState();
      if (combatStarted && viewMode === 'gm' && combatants[currentTurn]) showTurnNotification(combatants[currentTurn]);
      else hideTurnBanner();
      if (document.getElementById('turnScreenOverlay')) {
        if (combatStarted && combatants.length) openTurnScreen(); else closeTurnScreen();
      }
    } finally {
      this.busy = false;
      this.pending = null;
      this.open = null;
    }
    this.updateButtons();
    if (typeof showToast === 'function') showToast('↶ Cofnięto: ' + this.describe(entry), 'info');
    return true;
  },

  // Karta postaci: cofamy tylko to, co zmieniła ta akcja i czego nikt później nie poprawił
  restoreParty: function(entry) {
    var self = this;
    var changed = false;
    (typeof players !== 'undefined' ? players : []).forEach(function(p) {
      var before = entry.before.party[p.id];
      var after = entry.after.party[p.id];
      if (!before || !after) return;
      self.PLAYER_FIELDS.forEach(function(f) {
        if (before[f] === after[f] || JSON.stringify(p[f]) !== after[f] || before[f] === undefined) return;
        p[f] = JSON.parse(before[f]);
        changed = true;
      });
    });
    if (!changed) return;
    if (typeof savePlayers === 'function') savePlayers();
    if (typeof renderPlayers === 'function') renderPlayers();
  },

  // Najstarszy wpis dziennika dodany przez tę akcję
  describe: function(entry) {
    var old = entry.before.log[0];
    var index = old ? entry.after.log.indexOf(old) : entry.after.log.length;
    var first = index > 0 ? entry.after.log[index - 1] : null;
    if (!first) return 'ostatnia zmiana';
    return first.msg.length > 60 ? first.msg.slice(0, 57) + '…' : first.msg;
  },

  updateButtons: function() {
    var self = this;
    var last = this.stack[this.stack.length - 1];
    document.querySelectorAll('[data-undo]').forEach(function(btn) {
      btn.disabled = !last;
      btn.title = last ? 'Cofnij: ' + self.describe(last) + ' (Ctrl+Z)' : 'Nie ma czego cofnąć';
    });
  }
};

['pointerdown', 'click', 'change', 'keydown'].forEach(function(type) {
  document.addEventListener(type, function(e) {
    var isUndoKey = type === 'keydown' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'z';
    if (!isUndoKey) { UNDO.begin(); return; }
    var el = e.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return; // zwykłe cofanie tekstu
    var tab = document.querySelector('.tab-section.active');
    if (!tab || tab.dataset.tab !== 'combat') return;
    e.preventDefault();
    UNDO.undo();
  }, true);
});

window.UNDO = UNDO;
