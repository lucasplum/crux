// ============================================================
//  COMBAT - POLE BITWY (BEZ MAPY HEX)
// ============================================================

var combatants = [];
var currentTurn = 0;
var round = 1;
var combatStarted = false;
var battleLog = [];
var viewMode = 'gm';
var controlledCharacterId = null;
var uidCounter = 1;
var actionModalOpen = false;

// ---------- POMOCNICZE ----------
function newId() { return "c" + (uidCounter++); }
function getCombatant(id) { return combatants.find(function(c) { return c.id === id; }); }

// ---------- KOLORY ----------
function getCombatantColor(c) {
  if (c.role === 'Gracz') return '#c9a24b';
  if (c.role === 'Companion') return '#4a7a5f';
  return '#8a3a3a';
}

// ---------- STANY Z EFEKTAMI ----------
var CONDITIONS = {
  'Zaślepiony': { 
    icon: '👁️', 
    effect: 'attacks_disadvantage, attacked_advantage',
    desc: 'Nie widzi. Ataki przeciwko niemu mają przewagę, jego ataki mają utrudnienie.'
  },
  'Oczarowany': { 
    icon: '💗', 
    effect: 'cannot_attack_charmer',
    desc: 'Nie może atakować źródła uroku ani celować w nie szkodliwymi efektami.'
  },
  'Przestraszony': { 
    icon: '😨', 
    effect: 'attacks_disadvantage, checks_disadvantage, cannot_approach',
    desc: 'Utrudnienie na ataki i testy, nie może zbliżyć się do źródła strachu.'
  },
  'Pochwycony': { 
    icon: '🤝', 
    effect: 'speed_0',
    desc: 'Prędkość 0. Może użyć akcji aby się uwolnić.'
  },
  'Obezwładniony': { 
    icon: '💫', 
    effect: 'no_actions, no_reactions',
    desc: 'Nie może wykonywać akcji ani reakcji. Nie może koncentrować się na czarach.'
  },
  'Niewidzialny': { 
    icon: '👻', 
    effect: 'attacks_advantage, attacked_disadvantage',
    desc: 'Niemożliwy do zobaczenia bez magii. Ataki mają przewagę, atakujący mają utrudnienie.'
  },
  'Sparaliżowany': { 
    icon: '🧊', 
    effect: 'no_actions, no_reactions, speed_0, attacked_advantage, crit_melee, auto_fail_str_dex',
    desc: 'Obezwładniony. Ataki z 5 ft to krytyk. Automatycznie oblewa rzuty na Siłę i Zręczność.'
  },
  'Zatruty': { 
    icon: '☠️', 
    effect: 'attacks_disadvantage, checks_disadvantage',
    desc: 'Utrudnienie na ataki i testy umiejętności.'
  },
  'Powałony': { 
    icon: '⬇️', 
    effect: 'prone, attacks_disadvantage',
    desc: 'Ataki w zwarciu mają przewagę, na dystans utrudnienie. Wstanie kosztuje połowę prędkości.'
  },
  'Unieruchomiony': { 
    icon: '⛓️', 
    effect: 'speed_0, attacks_disadvantage, attacked_advantage',
    desc: 'Prędkość 0. Ataki przeciwko niemu mają przewagę, jego ataki mają utrudnienie.'
  },
  'Ogłuszony': { 
    icon: '💥', 
    effect: 'no_actions, no_reactions, attacked_advantage, auto_fail_str_dex',
    desc: 'Obezwładniony. Ataki przeciwko niemu mają przewagę. Automatycznie oblewa rzuty na Siłę i Zręczność.'
  },
  'Nieprzytomny': {
    icon: '💀',
    effect: 'no_actions, no_reactions, speed_0, attacked_advantage, crit_melee, prone, auto_fail_str_dex',
    desc: 'Obezwładniony. Upuszcza wszystko, jest powalony. Ataki z 5 ft to krytyk.'
  },
  'Skamieniały': {
    icon: '🪨',
    effect: 'no_actions, no_reactions, speed_0, attacked_advantage, resist_all, auto_fail_str_dex',
    desc: 'Obezwładniony i przekształcony w kamień. Odporny na obrażenia, niewrażliwy na trucizny.'
  },
  'Ogłuchły': {
    icon: '🔇',
    effect: 'auto_fail_hearing',
    desc: 'Nie słyszy. Automatycznie oblewa testy wymagające słuchu.'
  },
  'Płonący': {
    icon: '🔥',
    effect: 'damage_per_turn',
    desc: 'Na koniec swojej tury otrzymuje 1k10 obrażeń ognistych (akcją gasi się).'
  },
  'Krwawiący': {
    icon: '🩸',
    effect: 'damage_per_turn',
    desc: 'Krwawi — rzucaj k20 na początku tury: przy 1–5 traci 1 HP (stabilizacja akcją).'
  },
  'Tarcza': {
    icon: '🛡️',
    effect: 'ac_bonus',
    desc: 'Magiczna tarcza: +2 KP (doliczane przy atakach).'
  },
  'Unik': {
    icon: '🤸',
    effect: 'dodging',
    desc: 'Do początku swojej następnej tury ataki przeciwko niemu mają utrudnienie (chyba że nie może działać lub się ruszać).'
  },
  'Błogosławieństwo': {
    icon: '✨',
    effect: 'roll_bonus',
    desc: 'Dodaje k4 do ataków i rzutów obronnych.'
  },
  'Koncentracja': {
    icon: '🎯',
    effect: 'concentration',
    desc: 'Postać koncentruje się na czarze. Obrażenia wymuszają rzut obronny na Konstytucję (DC 10 lub połowa obrażeń).'
  }
};

// ---------- SPRAWDZANIE EFEKTÓW ----------
function hasEffect(combatant, effectType) {
  if (!combatant || !combatant.conditions) return false;
  for (var i = 0; i < combatant.conditions.length; i++) {
    var cond = CONDITIONS[combatant.conditions[i]];
    if (cond && cond.effect && cond.effect.split(/,\s*/).indexOf(effectType) > -1) {
      return true;
    }
  }
  return false;
}

function canAct(combatant) {
  if (!combatant || combatant.hp <= 0) return false;
  if (hasEffect(combatant, 'no_actions')) return false;
  return true;
}

function isHero(c) { return !!c && (c.role === 'Gracz' || c.role === 'Companion'); }

// Cele ataków: żywi oraz umierający bohaterowie (nieprzytomnego też można trafić lub uleczyć)
function getTargets(actor) {
  return combatants.filter(function(t) {
    return t.id !== actor.id && (t.hp > 0 || (isHero(t) && ((t.deathSaves || {}).failures || 0) < 3));
  });
}

// Czy atak pada z 5 ft: z pozycji na mapie, a bez nich - z opisu ataku
function isCloseAttack(attacker, target, attack) {
  var placed = function(c) { return c.pos && c.pos.q !== null && c.pos.q !== undefined; };
  if (typeof BATTLEMAP !== 'undefined' && placed(attacker) && placed(target)) {
    var from = BATTLEMAP.getTokenFootprint(attacker.pos.q, attacker.pos.r, attacker.size || 1);
    var to = BATTLEMAP.getTokenFootprint(target.pos.q, target.pos.r, target.size || 1);
    return from.some(function(a) {
      return to.some(function(b) { return BATTLEMAP.hexDistance(a.q, a.r, b.q, b.r) <= 1; });
    });
  }
  var text = ((attack && attack.name) || '') + ' ' + ((attack && attack.desc) || '');
  if (/dystans|ranged|strza[łl]|łuk|kusz|\bproc[aąy]\b|\bbow\b/i.test(text)) return false;
  var reach = text.match(/(?:zasięg|range)\s*(\d+)/i);
  return !reach || parseInt(reach[1], 10) <= 10;
}

// 1 = przewaga, -1 = utrudnienie, 0 = zwykły rzut (przewaga i utrudnienie się znoszą).
// Bez celu liczą się tylko stany atakującego.
function getAttackModifier(attacker, target, attack) {
  var adv = hasEffect(attacker, 'attacks_advantage');
  var dis = hasEffect(attacker, 'attacks_disadvantage');
  if (target) {
    if (hasEffect(target, 'attacked_advantage')) adv = true;
    if (hasEffect(target, 'attacked_disadvantage')) dis = true;
    if (hasEffect(target, 'dodging') && canAct(target) && !hasEffect(target, 'speed_0')) dis = true;
    if (hasEffect(target, 'prone')) {
      if (isCloseAttack(attacker, target, attack)) adv = true; else dis = true;
    }
  }
  return adv === dis ? 0 : (adv ? 1 : -1);
}

function rollD20(advantage) {
  var a = rollDice(20);
  if (!advantage) return { roll: a, text: '' };
  var b = rollDice(20);
  return advantage > 0
    ? { roll: Math.max(a, b), text: ' (przewaga: ' + a + ' / ' + b + ')' }
    : { roll: Math.min(a, b), text: ' (utrudnienie: ' + a + ' / ' + b + ')' };
}

// Błogosławieństwo: +k4 do ataków i rzutów obronnych
function rollBlessing(c) { return hasEffect(c, 'roll_bonus') ? rollDice(4) : 0; }

// ---------- TYPY OBRAŻEŃ I ODPORNOŚCI ----------
var DAMAGE_TYPE_PATTERNS = {
  'ogień': /ogni|ogień|fire/i, 'kwas': /kwas|acid/i, 'zimno': /zimn|cold/i,
  'elektryczność': /elektr|lightning/i, 'trucizna': /truci|poison/i, 'psychiczne': /psychi/i,
  'nekrotyczne': /nekrot|necrot/i, 'promieniste': /promienist|radiant/i, 'moc': /\bmoc(?:y|ą)?\b|\bforce\b/i,
  'grzmot': /grzmot|dźwięk|thunder/i, 'cięte': /cięt|slashing/i, 'kłute': /kłut|piercing/i, 'obuchowe': /obuch|bludgeon/i
};

// Typ podany zaraz za kośćmi obrażeń, np. "2k6+4 obrażeń kłutych"
function getDamageType(desc) {
  var m = String(desc || '').match(/\d+\s*[kd]\s*\d+(?:\s*[+-]\s*\d+)?\)?([^.]{0,40})/i);
  if (!m) return '';
  var best = '';
  var bestAt = Infinity;
  Object.keys(DAMAGE_TYPE_PATTERNS).forEach(function(type) {
    var at = m[1].search(DAMAGE_TYPE_PATTERNS[type]);
    if (at > -1 && at < bestAt) { best = type; bestAt = at; }
  });
  return best;
}

function adjustDamageByType(c, amount, type) {
  var pattern = DAMAGE_TYPE_PATTERNS[type];
  if (!pattern) return { amount: hasEffect(c, 'resist_all') ? Math.floor(amount / 2) : amount, note: '' };
  var matching = function(list) { return (list || []).filter(function(x) { return pattern.test(x); }); };
  // "from nonmagical attacks": aplikacja nie wie, czy broń jest magiczna - decyduje MG
  var onlyNonmagical = function(x) { return /nonmagical|niemagiczn/i.test(x); };
  var immune = matching(c.immunities);
  var resist = matching(c.resistances);
  if (immune.some(function(x) { return !onlyNonmagical(x); })) {
    return { amount: 0, note: ' [niewrażliwość: ' + amount + ' → 0]' };
  }
  if (hasEffect(c, 'resist_all') || resist.some(function(x) { return !onlyNonmagical(x); })) {
    return { amount: Math.floor(amount / 2), note: ' [odporność: ' + amount + ' → ' + Math.floor(amount / 2) + ']' };
  }
  // Podatność z dopiskiem w nawiasie zależy od broni, więc tylko o niej przypominamy
  var weak = matching(c.vulnerabilities);
  if (weak.some(function(x) { return x.indexOf('(') === -1; })) {
    return { amount: amount * 2, note: ' [podatność: ' + amount + ' → ' + (amount * 2) + ']' };
  }
  if (weak.length) return { amount: amount, note: ' [podatność: ' + weak[0] + ']' };
  if (immune.length) return { amount: amount, note: ' [niewrażliwy, jeśli atak jest niemagiczny]' };
  if (resist.length) return { amount: amount, note: ' [odporny, jeśli atak jest niemagiczny]' };
  return { amount: amount, note: '' };
}

function breakConcentration(c, reason) {
  if (!hasEffect(c, 'concentration')) return;
  c.conditions = c.conditions.filter(function(x) { return x !== 'Koncentracja'; });
  addBattleLog('💥 ' + c.name + ' TRACI koncentrację! (' + reason + ')');
  if (typeof showToast === 'function') showToast('💥 ' + c.name + ' traci koncentrację!', 'error');
}

// Wołane po dodaniu stanu: kto nie może działać, nie utrzyma koncentracji
function checkConcentration(c) {
  if (hasEffect(c, 'no_actions')) breakConcentration(c, 'nie może działać');
}

// ---------- CZARY ----------
// ok=false, gdy postać ma ten krąg, ale bez wolnych slotów
function spendSpellSlot(c, level) {
  var p = c && c.playerId && level > 0 && typeof players !== 'undefined'
    ? players.find(function(pl) { return pl.id === c.playerId; }) : null;
  var s = p && p.slots ? p.slots[level] : null;
  if (!s) return { ok: true, spent: false };
  if (s.used >= s.total) {
    if (typeof showToast === 'function') showToast('⚠️ Brak wolnych slotów ' + level + '. kręgu u ' + p.name + '!', 'warn');
    return { ok: false, spent: false };
  }
  s.used++;
  if (typeof savePlayers === 'function') savePlayers();
  if (typeof renderPlayers === 'function') renderPlayers();
  return { ok: true, spent: true };
}

function castCombatSpell(c, spellName, targetId, dmg) {
  var key = String(spellName).trim().toLowerCase();
  var spell = (typeof SpellData !== 'undefined' ? SpellData.spells : []).find(function(s) {
    return (s.name_pl || '').toLowerCase() === key || (s.name_en || '').toLowerCase() === key;
  });
  var slot = spendSpellSlot(c, spell ? spell.level : 0);
  if (!slot.ok) return false;
  var target = getCombatant(targetId);
  var msg = '✨ ' + c.name + ' rzuca zaklęcie ' + spellName + (target ? ' na ' + target.name : '') + '!' +
    (slot.spent ? ' (zużyto slot ' + spell.level + '. kręgu)' : '');
  addBattleLog(msg);
  if (typeof showToast === 'function') showToast(msg, 'info');
  playSound('add');
  if (target && dmg > 0) applyDamage(target.id, dmg, '', c.id);
  else saveBattleState();
  return true;
}

// ---------- INICJALIZACJA ----------
function initBattleUI() {
  loadBattleState();
  
  // Przyciski
  var startBtn = document.getElementById('battleStartBtn');
  var nextBtn = document.getElementById('battleNextBtn');
  var resetBtn = document.getElementById('battleResetBtn');
  var addBtn = document.getElementById('battleAddBtn');
  var addPartyBtn = document.getElementById('battleAddPartyBtn');
  var addMonsterBtn = document.getElementById('battleAddMonsterBtn');
  var viewToggle = document.getElementById('battleViewToggle');
  var rollBtn = document.getElementById('battleRollBtn');
  var ptbEndBtn = document.getElementById('battlePtbEndBtn');
  var ptbActionBtn = document.getElementById('battlePtbActionBtn');
  var actionClose = document.getElementById('battleActionClose');
  var playerSelect = document.getElementById('battlePlayerSelect');
  var notesArea = document.getElementById('battleNotesArea');
  
  if (startBtn) startBtn.addEventListener('click', startBattle);
  if (nextBtn) nextBtn.addEventListener('click', nextTurn);
  if (resetBtn) resetBtn.addEventListener('click', resetBattle);
  if (addBtn) addBtn.addEventListener('click', openAddCombatantModal);
  if (addPartyBtn) addPartyBtn.addEventListener('click', openAddFromPartyPopup);
  if (addMonsterBtn) addMonsterBtn.addEventListener('click', openAddMonsterModal);
  if (viewToggle) {
    viewToggle.addEventListener('click', toggleViewMode);
    viewToggle.textContent = viewMode === 'gm' ? '👁 Widok: MG' : '🧙 Widok: Gracz';
  }
  if (rollBtn) rollBtn.addEventListener('click', battleRollDice);
  if (ptbEndBtn) ptbEndBtn.addEventListener('click', nextTurn);
  if (ptbActionBtn) {
    ptbActionBtn.addEventListener('click', function() {
      openActionModal(combatants[currentTurn]?.id);
    });
  }
  if (actionClose) actionClose.addEventListener('click', closeActionModal);
  
  // Presety kości
  document.querySelectorAll('.dice-preset').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var input = document.getElementById('battleDiceInput');
      if (input) input.value = this.dataset.dice;
      battleRollDice();
    });
  });
  var diceInput = document.getElementById('battleDiceInput');
  if (diceInput) {
    diceInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') battleRollDice();
    });
  }
  
  // Wybór postaci gracza
  if (playerSelect) {
    playerSelect.addEventListener('change', function() {
      controlledCharacterId = this.value || null;
      saveBattleState();
      renderBattle();
    });
  }
  
  // Notatki
  if (notesArea) {
    notesArea.addEventListener('input', function(e) {
      try { localStorage.setItem('battleNotes', e.target.value); } catch(e) {}
    });
    try {
      var notes = localStorage.getItem('battleNotes');
      if (notes) notesArea.value = notes;
    } catch(e) {}
  }
  
  // Modal akcji
  var actionModal = document.getElementById('battleActionModal');
  if (actionModal) {
    actionModal.addEventListener('click', function(e) {
      if (e.target === this) closeActionModal();
    });
  }
  
  // ESC + spacja (następna tura; Spacja nie koliduje z pingiem mapy)
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeActionModal(); }
    if (e.code === 'Space' && combatStarted && !e.repeat && canSpaceEndTurn()) {
      e.preventDefault();
      if (document.activeElement) document.activeElement.blur(); // Spacja nie może też kliknąć przycisku
      nextTurn();
    }
  });

  // Czary potrzebne do rozpoznania kręgu przy rzucaniu z okna akcji
  if (typeof SpellData !== 'undefined') SpellData.load();

  // Sub-zakładki Potyczki: Tracker | Mapa
  document.querySelectorAll('.combat-subtab').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.combat-subtab').forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
      var tracker = document.getElementById('combatTrackerView');
      var map = document.getElementById('combatMapView');
      var isMap = this.dataset.view === 'map';
      if (tracker) tracker.style.display = isMap ? 'none' : 'block';
      if (map) map.style.display = isMap ? 'block' : 'none';
      if (isMap && typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) {
        setTimeout(function() { BATTLEMAP.render(); }, 60);
      }
    });
  });

  // Inicjalizacja mapy (jeśli istnieje)
  if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized === false) {
    BATTLEMAP.init();
  }
  
  // Aktualizacja badge'a mapy przy każdej zmianie
  updateMapBadge();
  
  renderBattle();
  saveBattleState();
  console.log('⚔️ Battle UI zainicjalizowany. Uczestników:', combatants.length);
}

// ---------- RENDER ----------
function renderBattle() {
  renderBattleControlBar();
  renderBattleList();
  renderBattleLog();
  updateBattleCounts();
  updatePlayerSelect();
  renderTacticalFocusCard();
}

function renderBattleControlBar() {
  var numEl = document.getElementById('battleRoundNum');
  var lblEl = document.getElementById('battleRoundLbl');
  if (!combatStarted || combatants.length === 0) {
    if (numEl) numEl.textContent = '—';
    if (lblEl) lblEl.textContent = 'Przed walką';
    return;
  }
  if (numEl) numEl.textContent = round;
  if (lblEl) lblEl.textContent = 'Runda ' + round;
}

function renderBattleList() {
  var list = document.getElementById('battleInitList');
  if (!list) return;
  if (combatants.length === 0) {
    list.innerHTML = '<div class="battle-empty-hint">Brak uczestników. Dodaj graczy i przeciwników.</div>';
    return;
  }
  
  var visible = combatants;
  if (viewMode === 'player' && controlledCharacterId) {
    visible = combatants.filter(function(c) {
      return c.id === controlledCharacterId || c.role === 'Wróg';
    });
  }
  
  list.innerHTML = visible.map(function(c) {
    var isActive = c.id === combatants[currentTurn]?.id && combatStarted;
    return renderBattleCard(c, isActive);
  }).join('');
  
  list.querySelectorAll('[data-action]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.stopPropagation();
      var action = this.dataset.action;
      var card = this.closest('.battle-card');
      var id = card ? card.dataset.id : null;
      if (id) handleBattleAction(action, id, this);
    });
  });

  list.querySelectorAll('.battle-hp-input').forEach(function(inp) {
    inp.addEventListener('click', function(e) { e.stopPropagation(); });
    inp.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.stopPropagation();
        var card = this.closest('.battle-card');
        var id = card ? card.dataset.id : null;
        var val = parseInt(this.value, 10);
        if (id && !isNaN(val) && val > 0) {
          applyDamage(id, val);
          this.value = '';
        }
      }
    });
  });
}

function renderBattleCard(c, isActive) {
  var isPlayerChar = c.role === 'Gracz' || c.role === 'Companion';
  var isDead = c.hp <= 0;
  var isDying = isDead && isPlayerChar && (!c.deathSaves || c.deathSaves.failures < 3);
  var isTrulyDead = isDead && (!isPlayerChar || (c.deathSaves && c.deathSaves.failures >= 3));

  var pct = c.maxHp > 0 ? Math.min(100, Math.max(0, (c.hp / c.maxHp) * 100)) : 0;
  var barClass = pct <= 25 ? 'bad' : (pct <= 50 ? 'warn' : '');
  var hpStatus = getHPStatus(c);
  var isBloodied = c.hp > 0 && pct <= 50;
  var accent = getCombatantColor(c);
  var typeTag = c.role === 'Gracz' ? 'Gracz' : (c.role === 'Companion' ? 'Kompan' : 'Potwór');
  
  var canEdit = false;
  if (viewMode === 'gm') {
    canEdit = true;
  } else if (viewMode === 'player' && c.id === controlledCharacterId) {
    canEdit = true;
  }
  
  var canActNow = canAct(c) && isActive && combatStarted;
  
  var conditionsHtml = (c.conditions || []).map(function(cond) {
    var info = CONDITIONS[cond] || { icon: '⚡' };
    var isConc = cond === 'Koncentracja';
    var concStyle = isConc ? 'style="border-color:var(--gold);color:var(--gold-bright);background:rgba(201,162,75,0.18);box-shadow:0 0 8px rgba(201,162,75,0.25);"' : '';
    return '<span class="battle-cond-badge" ' + concStyle + ' title="' + escapeHtml(info.desc || '') + '">' + info.icon + ' ' + escapeHtml(cond) + (canEdit ? ' <span class="x" data-action="remove-cond" data-cond="' + escapeHtml(cond) + '">✕</span>' : '') + '</span>';
  }).join('');

  var quickHpRowHtml = canEdit ? `
    <div class="battle-quick-hp-row">
      <div class="battle-hp-quick-presets">
        <button type="button" class="battle-micro-btn dmg" data-action="quick-dmg" data-amt="5" title="Odejmij 5 HP">-5</button>
        <button type="button" class="battle-micro-btn dmg" data-action="quick-dmg" data-amt="1" title="Odejmij 1 HP">-1</button>
        <input type="number" class="battle-hp-input" data-hptarget="${c.id}" placeholder="HP" min="1">
        <button type="button" class="battle-hp-btn dmg" data-action="apply-dmg" title="Zadaj obrażenia">🩸 -HP</button>
        <button type="button" class="battle-hp-btn heal" data-action="apply-heal" title="Ulecz">💚 +HP</button>
        <button type="button" class="battle-hp-btn temp" data-action="apply-temp" title="Dodaj tymczasowe HP">🛡️ Temp</button>
        <button type="button" class="battle-micro-btn heal" data-action="quick-heal" data-amt="1" title="Dodaj 1 HP">+1</button>
        <button type="button" class="battle-micro-btn heal" data-action="quick-heal" data-amt="5" title="Dodaj 5 HP">+5</button>
      </div>
    </div>
  ` : '';

  var deathSavesHtml = '';
  if (isDead && isPlayerChar) {
    var ds = c.deathSaves || { successes: 0, failures: 0, stable: false };
    var statusText = ds.stable ? '✨ Ustabilizowany' : (ds.failures >= 3 ? '☠️ Martwy' : '⏳ Umierający');
    deathSavesHtml = `
      <div class="battle-death-saves-row">
        <div class="battle-death-saves-head">
          <span>💀 Rzuty Obronne przeciw Śmierci</span>
          <span style="color:${ds.stable ? '#55c87a' : (ds.failures >= 3 ? 'var(--red)' : 'var(--gold)')};">${statusText}</span>
        </div>
        <div class="battle-death-saves-pips">
          <div class="ds-group">
            <span style="color:#55c87a;">Sukcesy:</span>
            <span class="ds-pip succ ${ds.successes >= 1 ? 'on' : ''}" data-action="toggle-death-succ" data-val="1"></span>
            <span class="ds-pip succ ${ds.successes >= 2 ? 'on' : ''}" data-action="toggle-death-succ" data-val="2"></span>
            <span class="ds-pip succ ${ds.successes >= 3 ? 'on' : ''}" data-action="toggle-death-succ" data-val="3"></span>
          </div>
          <div class="ds-group">
            <span style="color:#dc3545;">Porażki:</span>
            <span class="ds-pip fail ${ds.failures >= 1 ? 'on' : ''}" data-action="toggle-death-fail" data-val="1"></span>
            <span class="ds-pip fail ${ds.failures >= 2 ? 'on' : ''}" data-action="toggle-death-fail" data-val="2"></span>
            <span class="ds-pip fail ${ds.failures >= 3 ? 'on' : ''}" data-action="toggle-death-fail" data-val="3"></span>
          </div>
          ${!ds.stable && ds.failures < 3 ? '<button type="button" class="ds-roll-btn" data-action="roll-death-save">🎲 Rzut k20</button>' : ''}
        </div>
      </div>
    `;
  }

  var cardClass = [
    'battle-card',
    isActive ? 'active' : '',
    isTrulyDead ? 'dead' : '',
    isDying ? 'dying' : ''
  ].filter(Boolean).join(' ');

  return `
  <div class="${cardClass}" data-id="${c.id}" style="--c-accent:${accent}; --c-dim:${accent}33;">
    <div class="battle-card-head">
      <div class="battle-turn-marker"></div>
      <div class="battle-card-title">
        <h3>${escapeHtml(c.name)} <span class="type-tag">${typeTag}</span></h3>
        <div class="sub">KP ${c.ac || '—'} · Inicj. ${c.init || '—'} · Prędkość ${c.speed || 30}'</div>
      </div>
      <div class="battle-init-box">
        <div class="num">${c.init || '—'}</div>
        <div class="lbl">Inicj.</div>
      </div>
      ${canEdit ? '<button class="battle-btn small" data-action="add-cond" title="Dodaj kondycję / stan" style="font-size:0.6875rem;padding:2px 6px;">⚠</button>' : ''}
      ${viewMode === 'gm' && !isPlayerChar ? '<button class="battle-btn small" data-action="toggle-hidden" aria-pressed="' + !!c.hidden + '" title="' + (c.hidden ? 'Ukryty na ekranie graczy — kliknij, aby pokazać' : 'Ukryj na ekranie graczy') + '" style="font-size:0.6875rem;padding:2px 6px;">' + (c.hidden ? '🙈' : '👁') + '</button>' : ''}
      ${viewMode === 'gm' ? '<button class="battle-btn small danger" data-action="remove" title="Usuń z walki" style="font-size:0.6875rem;padding:2px 6px;">✕</button>' : ''}
    </div>
    <div class="battle-card-body">
      <div class="battle-hp-block">
        <div class="battle-hp-top">
          <span class="battle-hp-nums">${c.hp}/${c.maxHp}${c.tempHp > 0 ? ' <span class="temp">(+'+c.tempHp+' tymcz.)</span>' : ''}</span>
          <span class="battle-hp-status ${isBloodied ? 'bloodied' : ''}">${hpStatus}</span>
        </div>
        <div class="battle-hp-bar-wrap">
          <div class="battle-hp-bar-fill ${barClass}" style="width:${pct}%"></div>
        </div>
      </div>
      ${deathSavesHtml}
      ${quickHpRowHtml}
      ${conditionsHtml ? '<div class="battle-conditions-row">' + conditionsHtml + '</div>' : ''}
      ${canActNow ? '<button class="battle-btn primary" data-action="open-actions" style="width:100%;justify-content:center;font-size:0.6875rem;padding:6px;margin-top:2px;">🎯 Akcje & Zaklęcia</button>' : ''}
      ${isActive && !canActNow && combatStarted ? '<div style="font-size:0.6875rem;color:var(--ink-faint);text-align:center;font-style:italic;">Nie może wykonać akcji w tej turze</div>' : ''}
    </div>
  </div>
  `;
}


function getHPStatus(c) {
  if (c.hp <= 0) return 'Nieprzytomny';
  var pct = (c.hp / c.maxHp) * 100;
  if (pct >= 100) return 'Nietknięty';
  if (pct >= 75) return 'Lekko draśnięty';
  if (pct >= 50) return 'Ranny';
  if (pct >= 25) return 'Poważnie ranny';
  return 'Bliski śmierci';
}

// ---------- KALKULATOR TRUDNOŚCI STARCIA (DMG 5e) ----------
var XP_THRESHOLDS = {
  1:  [25, 50, 75, 100],
  2:  [50, 100, 150, 200],
  3:  [75, 150, 225, 400],
  4:  [125, 250, 375, 500],
  5:  [250, 500, 750, 1100],
  6:  [300, 600, 900, 1400],
  7:  [350, 750, 1100, 1700],
  8:  [450, 900, 1400, 2100],
  9:  [550, 1100, 1600, 2400],
  10: [600, 1200, 1900, 2800],
  11: [800, 1600, 2400, 3600],
  12: [1000, 2000, 3000, 4500],
  13: [1100, 2200, 3400, 5100],
  14: [1250, 2500, 3800, 5700],
  15: [1400, 2800, 4300, 6400],
  16: [1600, 3200, 4800, 7200],
  17: [2000, 3900, 5900, 8800],
  18: [2100, 4200, 6300, 9500],
  19: [2400, 4900, 7300, 10900],
  20: [2800, 5700, 8500, 12700]
};

var CR_TO_XP = {
  '0': 10, '1/8': 25, '0.125': 25, '1/4': 50, '0.25': 50, '1/2': 100, '0.5': 100,
  '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900,
  '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000,
  '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000,
  '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000,
  '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000
};

function getMonsterXp(cr) {
  var s = String(cr !== undefined ? cr : '1').trim();
  if (CR_TO_XP[s] !== undefined) return CR_TO_XP[s];
  var n = parseFloat(s);
  if (!isNaN(n) && CR_TO_XP[String(Math.round(n))]) return CR_TO_XP[String(Math.round(n))];
  return 200;
}

function calculateEncounterDifficulty() {
  var heroes = combatants.filter(isHero).map(function(pc) {
    var pl = pc.playerId && typeof players !== 'undefined'
      ? players.find(function(p) { return p.id === pc.playerId || p.name === pc.name; }) : null;
    return pl && pl.level ? pl.level : pc.level;
  });
  return encounterDifficulty(heroes, combatants.filter(function(c) { return c.role === 'Wróg' && c.hp > 0; }).map(function(e) { return e.cr; }));
}

// levels - poziomy bohaterów, crs - CR każdego przeciwnika
function encounterDifficulty(levels, crs) {
  if (!levels.length || !crs.length) {
    return { label: '—', className: 'encounter-diff-trivial', totalXp: 0, adjustedXp: 0 };
  }

  var partyThresholds = [0, 0, 0, 0];
  levels.forEach(function(level) {
    var t = XP_THRESHOLDS[Math.max(1, Math.min(20, parseInt(level, 10) || 1))];
    for (var i = 0; i < 4; i++) partyThresholds[i] += t[i];
  });

  var totalXp = crs.reduce(function(sum, cr) { return sum + getMonsterXp(cr); }, 0);

  // DMG 5e: mnożnik wg liczby wrogów; mała drużyna (<3) o stopień wyżej, duża (6+) o stopień niżej
  var MULTIPLIERS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  var count = crs.length;
  var step = count >= 15 ? 6 : count >= 11 ? 5 : count >= 7 ? 4 : count >= 3 ? 3 : count;
  if (levels.length < 3) step++;
  else if (levels.length >= 6) step--;
  var mult = MULTIPLIERS[step];

  var adjXp = Math.round(totalXp * mult);
  var label = 'Banalne';
  var cls = 'encounter-diff-trivial';

  if (adjXp >= partyThresholds[3]) {
    label = 'Śmiertelne (' + adjXp + ' XP)';
    cls = 'encounter-diff-deadly';
  } else if (adjXp >= partyThresholds[2]) {
    label = 'Trudne (' + adjXp + ' XP)';
    cls = 'encounter-diff-hard';
  } else if (adjXp >= partyThresholds[1]) {
    label = 'Średnie (' + adjXp + ' XP)';
    cls = 'encounter-diff-medium';
  } else if (adjXp >= partyThresholds[0]) {
    label = 'Łatwe (' + adjXp + ' XP)';
    cls = 'encounter-diff-easy';
  } else {
    label = 'Banalne (' + adjXp + ' XP)';
    cls = 'encounter-diff-trivial';
  }

  return { label: label, className: cls, totalXp: totalXp, adjustedXp: adjXp };
}

function updateBattleCounts() {
  var playersList = combatants.filter(function(c) { return c.role === 'Gracz' || c.role === 'Companion'; });
  var enemiesList = combatants.filter(function(c) { return c.role === 'Wróg'; });
  var pcEl = document.getElementById('battlePlayerCount');
  var enEl = document.getElementById('battleEnemyCount');
  if (pcEl) pcEl.textContent = playersList.length;
  if (enEl) enEl.textContent = enemiesList.length;

  var diffBadge = document.getElementById('battleDifficultyBadge');
  if (diffBadge) {
    var diff = calculateEncounterDifficulty();
    diffBadge.className = 'encounter-difficulty-badge ' + (diff.className || 'encounter-diff-trivial');
    diffBadge.textContent = 'Trudność: ' + diff.label;
    diffBadge.title = 'Suma XP: ' + (diff.totalXp || 0) + ' (skorygowane: ' + (diff.adjustedXp || 0) + ')';
  }
}

function updatePlayerSelect() {
  var select = document.getElementById('battlePlayerSelect');
  if (!select) return;
  var players = combatants.filter(function(c) { return c.role === 'Gracz' || c.role === 'Companion'; });
  var currentValue = select.value;
  select.innerHTML = '<option value="">-- Wybierz postać --</option>';
  players.forEach(function(p) {
    var selected = p.id === controlledCharacterId ? 'selected' : '';
    select.innerHTML += '<option value="' + p.id + '" ' + selected + '>' + escapeHtml(p.name) + '</option>';
  });
  if (currentValue && getCombatant(currentValue)) {
    select.value = currentValue;
  }
}

// ---------- AKCJE ----------
function handleBattleAction(action, id, element) {
  var c = getCombatant(id);
  if (!c) return;
  
  switch(action) {
    case 'remove':
      if (confirm('Usunąć ' + c.name + '?')) {
        removeCombatantById(id);
      }
      break;
    case 'add-cond':
      openConditionPicker(id);
      break;
    case 'toggle-hidden':
      c.hidden = !c.hidden;
      renderBattle();
      saveBattleState();
      break;
    case 'remove-cond':
      var condName = element.dataset.cond;
      if (c.conditions) {
        c.conditions = c.conditions.filter(function(x) { return x !== condName; });
        addBattleLog(c.name + ' traci kondycję: ' + condName);
        renderBattle();
        saveBattleState();
      }
      break;
    case 'open-actions':
      openActionModal(id);
      break;
    case 'apply-dmg':
      var cardEl = element.closest('.battle-card');
      var inp = cardEl ? cardEl.querySelector('.battle-hp-input') : null;
      var amt = parseInt(inp ? inp.value : 0, 10);
      if (isNaN(amt) || amt <= 0) amt = 1;
      applyDamage(id, amt);
      if (inp) inp.value = '';
      break;
    case 'apply-heal':
      var cardEl2 = element.closest('.battle-card');
      var inp2 = cardEl2 ? cardEl2.querySelector('.battle-hp-input') : null;
      var amt2 = parseInt(inp2 ? inp2.value : 0, 10);
      if (isNaN(amt2) || amt2 <= 0) amt2 = 1;
      applyHeal(id, amt2);
      if (inp2) inp2.value = '';
      break;
    case 'apply-temp':
      var cardEl3 = element.closest('.battle-card');
      var inp3 = cardEl3 ? cardEl3.querySelector('.battle-hp-input') : null;
      var amt3 = parseInt(inp3 ? inp3.value : 0, 10);
      if (!isNaN(amt3) && amt3 >= 0) {
        c.tempHp = amt3;
        addBattleLog('🛡️ ' + c.name + ' otrzymuje ' + amt3 + ' tymczasowych punktów życia.');
        if (typeof showToast === 'function') showToast('🛡️ ' + c.name + ': ' + amt3 + ' temp HP', 'info');
        renderBattle();
        saveBattleState();
      }
      if (inp3) inp3.value = '';
      break;
    case 'quick-dmg':
      var qAmt = parseInt(element.dataset.amt, 10) || 1;
      applyDamage(id, qAmt);
      break;
    case 'quick-heal':
      var qAmt2 = parseInt(element.dataset.amt, 10) || 1;
      applyHeal(id, qAmt2);
      break;
    case 'roll-death-save':
      rollDeathSave(id);
      break;
    case 'toggle-death-succ':
      c.deathSaves = c.deathSaves || { successes: 0, failures: 0, stable: false };
      var valS = parseInt(element.dataset.val, 10);
      c.deathSaves.successes = (c.deathSaves.successes === valS) ? (valS - 1) : valS;
      c.deathSaves.stable = c.deathSaves.successes >= 3;
      renderBattle();
      saveBattleState();
      break;
    case 'toggle-death-fail':
      c.deathSaves = c.deathSaves || { successes: 0, failures: 0, stable: false };
      var valF = parseInt(element.dataset.val, 10);
      c.deathSaves.failures = (c.deathSaves.failures === valF) ? (valF - 1) : valF;
      renderBattle();
      saveBattleState();
      break;
  }
}


// Spacja kończy turę tylko w widocznym trackerze, bez otwartych okien.
// Przycisk wybrany klawiaturą (Tab) zachowuje zwykłe działanie Spacji.
// (:focus-visible nie wystarcza: po kliknięciu myszą włącza się przy pierwszym klawiszu)
var focusedByKeyboard = false;
document.addEventListener('keydown', function(e) { if (e.key === 'Tab') focusedByKeyboard = true; }, true);
document.addEventListener('mousedown', function() { focusedByKeyboard = false; }, true);

function canSpaceEndTurn() {
  var el = document.activeElement;
  if (el && ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(el.tagName) > -1) return false;
  if (el && el !== document.body && focusedByKeyboard) return false;
  var tracker = document.getElementById('combatTrackerView');
  if (!tracker || !tracker.getClientRects().length) return false;
  // Część okien jest stale w HTML i tylko ukryta, więc liczy się widoczność
  return !Array.from(document.querySelectorAll('#turnScreenOverlay, .battle-modal.active, .popup-overlay, .crux-confirm-overlay'))
    .some(function(el) { return el.getClientRects().length > 0; });
}

// ---------- MODAL AKCJI ----------
function openActionModal(combatantId) {
  var id = combatantId || combatants[currentTurn]?.id;
  var c = getCombatant(id);
  
  if (!c) {
    if (typeof showToast === 'function') showToast('Brak aktywnej postaci!', 'warn');
    else alert('Brak aktywnej postaci!');
    return;
  }
  
  if (!canAct(c)) {
    if (typeof showToast === 'function') showToast(c.name + ' nie może wykonać akcji (stan: ' + (c.conditions || []).join(', ') + ')', 'warn');
    else alert(c.name + ' nie może wykonać akcji (stan: ' + (c.conditions || []).join(', ') + ')');
    return;
  }
  
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  modal.querySelector('.battle-modal-content').style.setProperty('--m-accent', getCombatantColor(c));
  
  var targets = getTargets(c);
  var targetOptions = targets.map(function(t) {
    return '<option value="' + t.id + '">' + escapeHtml(t.name) + ' (HP ' + t.hp + '/' + t.maxHp + ')</option>';
  }).join('');
  if (!targetOptions) {
    targetOptions = '<option value="">Brak celów</option>';
  }
  
  var attacks = [];
  if (c.attacks && c.attacks.length > 0) {
    attacks = c.attacks;
  } else {
    attacks = [
      { name: 'Atak wręcz', desc: 'Atak zapasowy', dmg: '1k8+3', bonus: 3 },
      { name: 'Atak dystansowy', desc: 'Atak zapasowy', dmg: '1k6+2', bonus: 3 }
    ];
  }

  var attacksHtml = attacks.map(function(a, idx) {
    var dmgStr = a.dmg || a.damage || '';
    var bonusTxt = a.bonus ? ('+' + a.bonus + ' do trafienia') : '';
    return `
    <div class="battle-action-item">
      <div class="name">⚔️ ${escapeHtml(a.name)}</div>
      <div class="desc">${escapeHtml(a.desc || '')}${dmgStr ? ' · Obrażenia: ' + escapeHtml(dmgStr) : ''}${bonusTxt ? ' · ' + bonusTxt : ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
        <select class="action-target">${targetOptions}</select>
        <input type="number" class="dmg-input" placeholder="auto (${escapeHtml(dmgStr || '?')})" min="0">
        <button class="action-btn" data-action="attack" data-idx="${idx}">⚔️ Atak</button>
      </div>
    </div>
    `;
  }).join('');
  
  var spellsHtml = '';
  if (c.spells && c.spells.length > 0) {
    spellsHtml = c.spells.map(function(s, idx) {
      return `
      <div class="battle-action-item">
        <div class="name">🔮 ${escapeHtml(typeof s === 'string' ? s : s.name)}</div>
        <div class="desc">Zaklęcie</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <select class="action-target">${targetOptions}</select>
          <input type="number" class="dmg-input" placeholder="obrażenia" min="0">
          <button class="action-btn" data-action="spell" data-idx="${idx}">🔮 Rzuć</button>
        </div>
      </div>
      `;
    }).join('');
  }
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>🎯 Akcje: ${escapeHtml(c.name)}</h2></div>
    <div class="battle-modal-body">
      <div style="margin-bottom:10px;font-size:0.85rem;color:var(--ink-dim);">
        HP: ${c.hp}/${c.maxHp} · KP: ${c.ac} · Inicjatywa: ${c.init}
        ${c.conditions && c.conditions.length > 0 ? ' · Stany: ' + escapeHtml(c.conditions.join(', ')) : ''}
      </div>
      <div style="margin-bottom:6px;font-family:var(--font-cinzel);font-size:0.8rem;color:var(--gold);">⚔️ Ataki</div>
      ${attacksHtml}
      ${spellsHtml ? '<div style="margin:8px 0 6px;font-family:var(--font-cinzel);font-size:0.8rem;color:var(--gold);">🔮 Zaklęcia</div>' + spellsHtml : ''}
      <div style="margin-top:12px;display:flex;gap:8px;">
        <button class="battle-btn" id="action-heal" style="flex:1;justify-content:center;color:#8fbf9a;border-color:#4f8a5a;">✚ Lecz (cel)</button>
        <button class="battle-btn" id="action-close" style="flex:1;justify-content:center;">✕ Zamknij</button>
      </div>
    </div>
  `;
  
  modal.classList.add('active');
  actionModalOpen = true;
  document.body.style.overflow = 'hidden';
  
  inner.querySelectorAll('.action-btn[data-action="attack"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var item = this.closest('.battle-action-item');
      var targetSelect = item.querySelector('.action-target');
      var dmgInput = item.querySelector('.dmg-input');
      var targetId = targetSelect ? targetSelect.value : '';
      var manualDmg = parseInt(dmgInput ? dmgInput.value : '', 10);
      var attack = attacks[parseInt(this.dataset.idx, 10)];
      if (!targetId) {
        if (typeof showToast === 'function') showToast('Wybierz cel!', 'warn');
        else alert('Wybierz cel!');
        return;
      }
      performAttack(c.id, targetId, attack, isNaN(manualDmg) ? null : manualDmg);
      closeActionModal();
    });
  });
  
  inner.querySelectorAll('.action-btn[data-action="spell"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var item = this.closest('.battle-action-item');
      var s = c.spells[parseInt(this.dataset.idx, 10)];
      var dmg = parseInt(item.querySelector('.dmg-input').value, 10) || 0;
      if (castCombatSpell(c, typeof s === 'string' ? s : s.name, item.querySelector('.action-target').value, dmg)) closeActionModal();
    });
  });
  
  document.getElementById('action-heal').addEventListener('click', function() {
    var targetSelect = inner.querySelector('.action-target');
    var dmgInput = inner.querySelector('.dmg-input');
    var targetId = targetSelect ? targetSelect.value : '';
    var amount = parseInt(dmgInput ? dmgInput.value : 0) || 10;
    if (!targetId) {
      if (typeof showToast === 'function') showToast('Wybierz cel!', 'warn');
      else alert('Wybierz cel!');
      return;
    }
    if (!amount || amount <= 0) {
      if (typeof showToast === 'function') showToast('Podaj wartość leczenia!', 'warn');
      else alert('Podaj wartość leczenia!');
      return;
    }
    applyHeal(targetId, amount, c.id);
    closeActionModal();
  });
  
  document.getElementById('action-close').addEventListener('click', closeActionModal);
}

function closeActionModal() {
  var modal = document.getElementById('battleActionModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
  actionModalOpen = false;
}

function parseDamage(dmgStr) {
  if (!dmgStr) return 0;
  // Notacja polska (2k6+4) i angielska (2d6+4)
  var match = String(dmgStr).match(/(\d+)[kd](\d+)([+-]\s*\d+)?/i);
  if (match) {
    var count = Math.min(parseInt(match[1]) || 1, 100);
    var sides = Math.min(parseInt(match[2]) || 6, 1000);
    var mod = match[3] ? parseInt(match[3].replace(/\s/g, '')) : 0;
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += Math.floor(Math.random() * sides) + 1;
    }
    return total + mod;
  }
  return parseInt(dmgStr) || 0;
}

// Rzut samych kości z notacji (bez premii) - do podwajania przy krytyku
function rollDiceOnly(dmgStr) {
  var match = String(dmgStr || '').match(/(\d+)[kd](\d+)/i);
  if (!match) return 0;
  var count = Math.min(parseInt(match[1]) || 1, 100);
  var sides = Math.min(parseInt(match[2]) || 6, 1000);
  var total = 0;
  for (var i = 0; i < count; i++) {
    total += Math.floor(Math.random() * sides) + 1;
  }
  return total;
}

// ---------- ATAK (d20 + premia, przewaga/utrudnienie, krytyk podwaja kości) ----------
function performAttack(actorId, targetId, attack, manualDmg) {
  var target = getCombatant(targetId);
  var actor = getCombatant(actorId);
  if (!target || !actor) return;

  attack = attack || {};
  var bonus = attack.bonus || 0;
  var attackName = attack.name || 'Atak';

  var d20 = rollD20(getAttackModifier(actor, target, attack));
  var blessing = rollBlessing(actor);
  var advText = d20.text + (blessing ? ' (błogosławieństwo +' + blessing + ')' : '');
  var targetAc = (target.ac || 10) + (hasEffect(target, 'ac_bonus') ? 2 : 0);

  var total = d20.roll + bonus + blessing;
  var isNat1 = d20.roll === 1;
  var hit = !isNat1 && (d20.roll === 20 || total >= targetAc);
  // Trafienie z 5 ft w sparaliżowanego lub nieprzytomnego jest krytykiem
  var isCrit = hit && (d20.roll === 20 || (hasEffect(target, 'crit_melee') && isCloseAttack(actor, target, attack)));

  // Obrażenia: ręczna wartość albo rzut kośćmi z notacji (np. "2k6+4")
  var dmgDetail = '';
  var finalDmg = 0;
  if (hit) {
    if (manualDmg !== null && manualDmg !== undefined && manualDmg > 0) {
      finalDmg = manualDmg;
      dmgDetail = String(manualDmg);
    } else if (attack.dmg) {
      finalDmg = parseDamage(attack.dmg);
      dmgDetail = attack.dmg + ' = ' + finalDmg;
      if (isCrit) {
        // Krytyk: podwajamy kości (bez premii) - dokładamy drugi rzut samych kości
        finalDmg += rollDiceOnly(attack.dmg);
        dmgDetail = attack.dmg + ' + kości ×2 (krytyk) = ' + finalDmg;
      }
    }
  }

  var actionMsg = '';
  if (hit) {
    // Ręcznie wpisana wartość jest ostateczna - bez przeliczania odporności
    var dmgType = manualDmg > 0 ? '' : getDamageType(attack.desc);
    applyDamage(targetId, finalDmg, dmgType, actorId, { crit: isCrit, final: manualDmg > 0 });
    playSound('hit');
    actionMsg = '🎯 ' + actor.name + ' — ' + attackName + ': trafienie ' + total + advText + ' vs KP ' + targetAc +
      (isCrit ? ' 💥 KRYTYK!' : '') + (finalDmg > 0 ? ' · ' + dmgDetail : '');
    addBattleLog(actionMsg);
    actor.lastActionResult = { text: actionMsg, hit: true, isCrit: isCrit };
    if (typeof showToast === 'function') showToast(actionMsg, 'success');
  } else {
    playSound('miss');
    actionMsg = '💨 ' + actor.name + ' — ' + attackName + ': ' + (isNat1 ? 'krytyczne pudło (1)!' : 'chybia (' + total + advText + ' vs KP ' + targetAc + ')');
    addBattleLog(actionMsg);
    actor.lastActionResult = { text: actionMsg, hit: false, isFumble: isNat1 };
    if (typeof showToast === 'function') showToast(actionMsg, 'warn');
  }

  renderBattle();
  saveBattleState();
}

// Synchronizacja stanu bojownika (HP/stany) do karty gracza w players.js
function syncCombatantToPlayer(c) {
  if (!c || (c.role !== 'Gracz' && c.role !== 'Companion')) return;
  if (typeof players !== 'undefined' && Array.isArray(players)) {
    var pl = players.find(function(p) {
      return (c.playerId && p.id === c.playerId) || (p.name === c.name);
    });
    if (pl) {
      pl.hp = c.hp;
      // Unik trwa tylko do następnej tury - nie trafia do karty postaci
      if (c.conditions) pl.conditions = c.conditions.filter(function(x) { return x !== 'Unik'; });
      if (c.exhaustionLevel !== undefined) pl.exhaustionLevel = c.exhaustionLevel;
      if (typeof savePlayers === 'function') savePlayers();
      if (typeof renderPlayers === 'function') renderPlayers();
    }
  }
}

// ---------- OBRAŻENIA ----------
// opts.crit - trafienie krytyczne, opts.final - wartość już uwzględnia odporności
function applyDamage(id, amount, type, actorId, opts) {
  opts = opts || {};
  var c = getCombatant(id);
  if (!c) return;
  
  var adjusted = opts.final || !type ? { amount: amount, note: '' } : adjustDamageByType(c, amount, type);
  var actualDmg = adjusted.amount;
  if (c.tempHp > 0) {
    var absorbed = Math.min(c.tempHp, actualDmg);
    c.tempHp -= absorbed;
    actualDmg -= absorbed;
  }
  
  var oldHp = c.hp;
  c.hp = Math.max(0, c.hp - actualDmg);
  c.roundDamage = (c.roundDamage || 0) + actualDmg;
  
  var actor = actorId ? getCombatant(actorId) : null;
  addBattleLog('🗲 ' + c.name + ' otrzymuje ' + actualDmg + ' obrażeń' + (type ? ' (' + type + ')' : '') + adjusted.note + (actor ? ' od ' + actor.name : '') + (c.hp <= 0 ? ' 💀' : ''));

  // Koncentracja: obrażenia wymuszają rzut na CON (DC 10 lub połowa obrażeń)
  if (c.hp <= 0) {
    breakConcentration(c, '0 PW');
  } else if (actualDmg > 0 && hasEffect(c, 'concentration')) {
    var dc = Math.max(10, Math.floor(actualDmg / 2));
    var conMod = 0;
    if (c.saves && c.saves.con !== undefined) {
      conMod = c.saves.con;
    } else if (c.stats && c.stats.con) {
      conMod = Math.floor((c.stats.con - 10) / 2);
    } else if (c.playerId && typeof players !== 'undefined') {
      var pl = players.find(function(p) { return p.id === c.playerId || p.name === c.name; });
      if (pl && pl.stats && pl.stats.con) conMod = Math.floor((pl.stats.con - 10) / 2);
    }
    var d20 = Math.floor(Math.random() * 20) + 1;
    var blessing = rollBlessing(c);
    var saveTotal = d20 + conMod + blessing;
    var modStr = (conMod !== 0 ? (conMod > 0 ? ' +' + conMod : ' ' + conMod) : '') + (blessing ? ' +' + blessing + ' (błogosławieństwo)' : '');
    if (saveTotal >= dc) {
      addBattleLog('🎯 ' + c.name + ' utrzymuje koncentrację (' + d20 + modStr + ' = ' + saveTotal + ' vs DC ' + dc + ')');
    } else {
      breakConcentration(c, d20 + modStr + ' = ' + saveTotal + ' vs DC ' + dc);
    }
  }
  
  if (oldHp <= 0 && actualDmg > 0 && (c.role === 'Gracz' || c.role === 'Companion')) {
    c.deathSaves = c.deathSaves || { successes: 0, failures: 0, stable: false };
    // Ustabilizowany znów umiera; krytyk to dwie porażki
    if (c.deathSaves.stable) c.deathSaves = { successes: 0, failures: 0, stable: false };
    c.deathSaves.failures = Math.min(3, c.deathSaves.failures + (opts.crit ? 2 : 1));
    addBattleLog('⚠️ ' + c.name + ' otrzymuje obrażenia w stanie nieprzytomności — ' + (opts.crit ? 'krytyk: dwie automatyczne porażki' : 'automatyczna porażka') + ' w rzucie przeciw śmierci (' + c.deathSaves.failures + '/3)!');
    if (c.deathSaves.failures >= 3) {
      addBattleLog('☠️ ' + c.name + ' umiera!');
      playSound('death');
    }
  }

  animateHP(id, oldHp, c.hp);
  flashCard(id, 'flash-dmg');
  shakeCard(id);
  
  if (c.hp <= 0 && oldHp > 0) {
    if (c.role === 'Gracz' || c.role === 'Companion') {
      if (!c.conditions) c.conditions = [];
      if (!c.conditions.includes('Nieprzytomny')) c.conditions.push('Nieprzytomny');
      c.deathSaves = { successes: 0, failures: 0, stable: false };
      addBattleLog('💀 ' + c.name + ' upada nieprzytomny i rozpoczyna rzuty przeciw śmierci!');
    } else {
      addBattleLog('💀 ' + c.name + ' zostaje pokonany!');
    }
    playSound('death');
  }
  syncCombatantToPlayer(c);
  renderBattle();
  saveBattleState();
}

function applyHeal(id, amount, actorId) {
  var c = getCombatant(id);
  if (!c) return;
  var oldHp = c.hp;
  c.hp = Math.min(c.maxHp, c.hp + amount);
  var actor = actorId ? getCombatant(actorId) : null;
  addBattleLog('✚ ' + c.name + ' odzyskuje ' + (c.hp - oldHp) + ' PW' + (actor ? ' dzięki ' + actor.name : ''));
  if (oldHp <= 0 && c.hp > 0) {
    if (c.deathSaves) {
      c.deathSaves = { successes: 0, failures: 0, stable: false };
    }
    if (c.conditions) {
      c.conditions = c.conditions.filter(function(x) { return x !== 'Nieprzytomny'; });
    }
    addBattleLog('❤️ ' + c.name + ' odzyskuje przytomność!');
  }
  animateHP(id, oldHp, c.hp);
  flashCard(id, 'flash-heal');
  playSound('heal');
  syncCombatantToPlayer(c);
  renderBattle();
  saveBattleState();
}


// ---------- ANIMACJE ----------
function animateHP(id, oldValue, newValue) {
  var card = document.querySelector('.battle-card[data-id="' + id + '"]');
  if (!card) return;
  var fill = card.querySelector('.battle-hp-bar-fill');
  var nums = card.querySelector('.battle-hp-nums');
  if (!fill) return;
  
  var c = getCombatant(id);
  if (!c) return;
  var pct = (c.hp / c.maxHp) * 100;
  fill.style.width = Math.min(100, Math.max(0, pct)) + '%';
  var cls = pct <= 25 ? 'bad' : (pct <= 50 ? 'warn' : '');
  fill.className = 'battle-hp-bar-fill ' + cls;
  if (nums) {
    nums.innerHTML = c.hp + '/' + c.maxHp + (c.tempHp > 0 ? ' <span class="temp">(+'+c.tempHp+' tymcz.)</span>' : '');
  }
}

function flashCard(id, cls) {
  var card = document.querySelector('.battle-card[data-id="' + id + '"]');
  if (!card) return;
  card.classList.remove('flash-dmg', 'flash-heal');
  void card.offsetWidth;
  card.classList.add(cls);
  setTimeout(function() { card.classList.remove(cls); }, 600);
}

function shakeCard(id) {
  var card = document.querySelector('.battle-card[data-id="' + id + '"]');
  if (!card) return;
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
  setTimeout(function() { card.classList.remove('shake'); }, 500);
}

// ---------- KONDYCJE ----------
function openConditionPicker(id) {
  var c = getCombatant(id);
  if (!c) return;
  
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  var chips = Object.keys(CONDITIONS).map(function(cond) {
    var info = CONDITIONS[cond];
    return '<span class="battle-chip" data-cond="' + cond + '" title="' + (info.desc || '') + '">' + info.icon + ' ' + cond + '</span>';
  }).join('');
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>⚠ Dodaj kondycję dla ${escapeHtml(c.name)}</h2></div>
    <div class="battle-modal-body">
      <div style="display:flex;flex-wrap:wrap;gap:6px;">${chips}</div>
      <div style="margin-top:12px;display:flex;gap:8px;">
        <input type="number" id="cond-duration" placeholder="Czas (rundy, opcjonalnie)" style="flex:1;background:var(--ink-dark);border:1px solid var(--hairline-soft);color:var(--parchment);padding:6px 10px;font-family:var(--font-mono);font-size:0.8rem;clip-path:polygon(3px 0,100% 0,100% calc(100% - 3px),calc(100% - 3px) 100%,0 100%,0 3px);outline:none;">
        <button class="battle-btn" id="cond-cancel">Anuluj</button>
      </div>
    </div>
  `;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  
  inner.querySelectorAll('.battle-chip').forEach(function(chip) {
    chip.addEventListener('click', function() {
      var cond = this.dataset.cond;
      if (!c.conditions) c.conditions = [];
      if (c.conditions.indexOf(cond) === -1) c.conditions.push(cond);
      if (!c.conditionTimers) c.conditionTimers = {};
      var duration = parseInt(document.getElementById('cond-duration').value) || null;
      if (duration) c.conditionTimers[cond] = duration;
      addBattleLog(c.name + ' zyskuje kondycję: ' + cond + (duration ? ' (' + duration + ' rund)' : ''));
      checkConcentration(c);
      closeActionModal();
      renderBattle();
      saveBattleState();
    });
  });
  
  document.getElementById('cond-cancel').addEventListener('click', closeActionModal);
}

// ---------- TURY ----------
// Umierający bohater też ma turę (rzut przeciw śmierci); pokonani, stabilni i martwi - nie
function canTakeTurn(c) {
  if (!c) return false;
  if (c.hp > 0) return true;
  if (c.role !== 'Gracz' && c.role !== 'Companion') return false;
  var ds = c.deathSaves || {};
  return !ds.stable && (ds.failures || 0) < 3;
}

// Kolejność malejąco wg inicjatywy (remisy zostają w kolejności dodania).
// W trakcie walki tura zostaje przy tej samej postaci.
function sortByInitiative() {
  var active = combatStarted ? combatants[currentTurn] : null;
  combatants.sort(function(a, b) { return (b.init || 0) - (a.init || 0); });
  currentTurn = active ? Math.max(0, combatants.indexOf(active)) : 0;
}

function beginTurn(c) {
  c.flags = { action: false, bonus: false, move: false, reaction: false };
  c.movementLeft = c.speed || 30;
  c.conditions = (c.conditions || []).filter(function(x) { return x !== 'Unik'; });
  addBattleLog((c.hp > 0 ? '▶ Tura: ' + c.name : '💀 Tura: ' + c.name + ' — rzut przeciw śmierci'));
  showTurnNotification(c);
}

function startBattle() {
  if (combatants.length === 0) {
    if (typeof showToast === 'function') showToast('Dodaj uczestników przed rozpoczęciem walki!', 'warn');
    else alert('Dodaj uczestników przed rozpoczęciem walki!');
    return;
  }
  if (!combatants.some(canTakeTurn)) {
    if (typeof showToast === 'function') showToast('Nikt nie może wykonać tury — wszyscy są pokonani.', 'warn');
    return;
  }
  combatStarted = false;
  sortByInitiative();
  combatStarted = true;
  round = 1;
  currentTurn = combatants.findIndex(canTakeTurn);
  battleLog = [];
  addBattleLog('⚔ Walka rozpoczęta! Runda 1.');
  animateRound();
  beginTurn(combatants[currentTurn]);
  renderBattle();
  saveBattleState();
}

function nextTurn() {
  if (!combatStarted || combatants.length === 0) return;
  if (!combatants.some(canTakeTurn)) {
    if (typeof showToast === 'function') showToast('Nikt nie może wykonać tury — wszyscy są pokonani.', 'warn');
    return;
  }
  
  var current = combatants[currentTurn];
  if (current) {
    if (!current.flags) current.flags = {};
    current.flags.action = false;
    current.flags.bonus = false;
    current.flags.reaction = false;
    current.flags.move = false;
    current.roundDamage = 0;
  }

  // Efekty czasowe odliczają się co turę
  if (typeof advanceTimers === 'function') advanceTimers();

  // Runda mija przy przejściu przez początek listy, także gdy pierwsza postać jest pomijana
  var newRound = false;
  do {
    currentTurn = (currentTurn + 1) % combatants.length;
    if (currentTurn === 0) newRound = true;
  } while (!canTakeTurn(combatants[currentTurn]));
  
  if (newRound) {
    round++;
    addBattleLog('🔄 Rozpoczęcie rundy ' + round);
    animateRound();
    combatants.forEach(function(c) {
      if (c.conditionTimers) {
        var toRemove = [];
        for (var cond in c.conditionTimers) {
          c.conditionTimers[cond]--;
          if (c.conditionTimers[cond] <= 0) {
            toRemove.push(cond);
          }
        }
        toRemove.forEach(function(cond) {
          if (c.conditions) {
            c.conditions = c.conditions.filter(function(x) { return x !== cond; });
          }
          delete c.conditionTimers[cond];
          addBattleLog(c.name + ' traci kondycję: ' + cond);
        });
      }
    });
  }
  
  var next = combatants[currentTurn];
  if (next) beginTurn(next);
  
  renderBattle();
  saveBattleState();
}

function resetBattle() {
  if (combatants.length > 0 && !confirm('Wyczyścić pole bitwy?')) return;
  combatants = [];
  currentTurn = 0;
  round = 1;
  combatStarted = false;
  battleLog = [];
  hideTurnBanner();
  renderBattle();
  saveBattleState();
}

function hideTurnBanner() {
  var banner = document.getElementById('battlePlayerBanner');
  if (banner) banner.classList.remove('active');
}

// ---------- ANIMACJA RUNDY ----------
function animateRound() {
  var seal = document.getElementById('battleRoundSeal');
  if (!seal) return;
  seal.classList.remove('stamp');
  void seal.offsetWidth;
  seal.classList.add('stamp');
}

// ---------- POWIADOMIENIE ----------
function showTurnNotification(combatant) {
  var banner = document.getElementById('battlePlayerBanner');
  var nameEl = document.getElementById('battlePtbName');
  if (!banner || !nameEl) return;
  
  var isPlayer = combatant.role === 'Gracz' || combatant.role === 'Companion';
  var isControlled = combatant.id === controlledCharacterId;
  
  if (viewMode === 'player' && isControlled) {
    nameEl.textContent = 'Twoja Tura, ' + combatant.name + '!';
    banner.classList.add('active');
    playSound('turn');
    if (combatant.hp > 0) openTurnScreen(combatant.id);
  } else if (viewMode === 'gm') {
    nameEl.textContent = 'Tura: ' + combatant.name + (isPlayer ? ' (Gracz)' : '');
    banner.classList.add('active');
  } else {
    banner.classList.remove('active');
  }
}

// ---------- DŹWIĘKI ----------
// playSound pochodzi z js/core/audio.js (jeden wspólny kontekst WebAudio)

// ---------- RZUTY ----------
function battleRollDice() {
  var input = document.getElementById('battleDiceInput');
  if (!input) return;
  var formula = input.value || '1k20';
  var result = parseAndRoll(formula);
  if (!result) {
    if (typeof showToast === 'function') showToast('Zły format kości! Wpisz np. 2k8+3 lub 1d20', 'warn');
    else alert('Zły format! Wpisz np. 2k8+3 lub 1d20');
    return;
  }
  result.label = result.count + 'k' + result.sides + (result.mod ? (result.mod > 0 ? '+' : '') + result.mod : '');
  showBattleRoll(result);
}

function battleRollTwoD20(advantage) {
  showBattleRoll(rollTwoD20(advantage));
}

function showBattleRoll(result) {
  animateRoll(result).then(function() {
    var resultEl = document.getElementById('battleDiceResult');
    var formulaEl = document.getElementById('battleDiceFormula');
    if (resultEl) resultEl.textContent = result.total;
    if (formulaEl) formulaEl.textContent = result.label + ' → [' + result.rolls.join(', ') + ']' + (result.mod ? (result.mod > 0 ? '+' : '') + result.mod : '');
    addBattleLog('🎲 Rzut ' + result.label + ': ' + result.total);
    renderBattleLog();
  });
}

function parseAndRoll(formula) {
  var clean = formula.toLowerCase().replace(/\s/g, '');
  var match = clean.match(/(\d*)[kd](\d+)([\+\-]\d+)?/);
  if (!match) return null;
  // Te same limity co w dice.js: 100 kości, 1000 ścian
  var count = Math.min(parseInt(match[1]) || 1, 100);
  var sides = Math.min(parseInt(match[2]), 1000);
  if (!sides) return null;
  var mod = parseInt(match[3]) || 0;
  var rolls = [];
  for (var i = 0; i < count; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  var total = rolls.reduce(function(a, b) { return a + b; }, 0) + mod;
  return { count: count, sides: sides, mod: mod, rolls: rolls, total: total };
}

// ---------- DODAWANIE ----------
function openAddCombatantModal() {
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  modal.querySelector('.battle-modal-content').style.setProperty('--m-accent', 'var(--gold)');
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>➕ Dodaj uczestnika</h2></div>
    <div class="battle-modal-body">
      <div class="battle-form-grid">
        <div class="battle-field"><label>Nazwa</label><input type="text" id="bf-name"></div>
        <div class="battle-field"><label>Inicjatywa</label><input type="number" id="bf-init"></div>
        <div class="battle-field"><label>HP (max)</label><input type="number" id="bf-hp" value="10"></div>
        <div class="battle-field"><label>KP (AC)</label><input type="number" id="bf-ac" value="10"></div>
        <div class="battle-field"><label>Rola</label>
          <select id="bf-role">
            <option value="Gracz">🧙 Gracz</option>
            <option value="Companion">🐾 Companion</option>
            <option value="Wróg" selected>⚔️ Wróg</option>
            <option value="NPC">📜 NPC</option>
          </select>
        </div>
        <div class="battle-field"><label>Awatar</label><input type="text" id="bf-avatar" value="⚔️"></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="battle-btn primary" id="bf-confirm" style="flex:1;justify-content:center;">✓ Dodaj</button>
        <button class="battle-btn" id="bf-cancel" style="flex:1;justify-content:center;">Anuluj</button>
      </div>
    </div>
  `;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  
  document.getElementById('bf-confirm').addEventListener('click', function() {
    var name = document.getElementById('bf-name').value.trim();
    if (!name) {
      if (typeof showToast === 'function') showToast('Podaj nazwę!', 'warn');
      else alert('Podaj nazwę!');
      return;
    }
    var hp = parseInt(document.getElementById('bf-hp').value) || 10;
    addCombatant({
      name: name,
      init: document.getElementById('bf-init').value,
      hp: hp,
      maxHp: hp,
      ac: parseInt(document.getElementById('bf-ac').value) || 10,
      role: document.getElementById('bf-role').value,
      avatar: document.getElementById('bf-avatar').value.trim()
    });
    closeActionModal();
  });
  document.getElementById('bf-cancel').addEventListener('click', closeActionModal);
}

function openAddFromPartyPopup() {
  if (typeof players === 'undefined' || !players || players.length === 0) {
    if (typeof showToast === 'function') showToast('Dodaj najpierw postacie do "Postaci"!', 'warn');
    else alert('Dodaj najpierw postacie do "Postaci"!');
    return;
  }
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  var listItems = players.map(function(p, i) {
    var initVal = Math.floor(Math.random() * 20) + 1;
    return '<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--hairline-soft);">' +
      '<input type="checkbox" class="bf-party-check" data-index="' + i + '" checked>' +
      '<span style="flex:1;font-family:var(--font-cinzel);font-size:0.85rem;color:var(--gold-bright);">' + escapeHtml(p.name) + '</span>' +
      '<span style="font-size:0.7rem;color:var(--ink-dim);">❤️ ' + p.hp + '/' + p.maxHp + '</span>' +
      '<input type="number" class="bf-party-init" data-index="' + i + '" value="' + initVal + '" style="width:50px;background:var(--ink-dark);border:1px solid var(--hairline-soft);color:var(--parchment);padding:3px 4px;font-family:var(--font-mono);font-size:0.7rem;clip-path:polygon(3px 0,100% 0,100% calc(100% - 3px),calc(100% - 3px) 100%,0 100%,0 3px);outline:none;">' +
    '</div>';
  }).join('');
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>👥 Dodaj z bazy</h2></div>
    <div class="battle-modal-body">
      <div style="max-height:200px;overflow-y:auto;">${listItems}</div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="battle-btn primary" id="bf-party-confirm" style="flex:1;justify-content:center;">✓ Dodaj zaznaczonych</button>
        <button class="battle-btn" id="bf-party-cancel" style="flex:1;justify-content:center;">Anuluj</button>
      </div>
    </div>
  `;
  modal.classList.add('active');
  
  document.getElementById('bf-party-confirm').addEventListener('click', function() {
    var checked = document.querySelectorAll('.bf-party-check:checked');
    if (checked.length === 0) {
      if (typeof showToast === 'function') showToast('Zaznacz co najmniej jedną postać!', 'warn');
      else alert('Zaznacz co najmniej jedną postać!');
      return;
    }
    var added = 0;
    checked.forEach(function(cb) {
      var idx = parseInt(cb.dataset.index);
      var player = players[idx];
      if (!player || findCombatantForPlayer(player)) return;
      var initInput = document.querySelector('.bf-party-init[data-index="' + idx + '"]');
      addCombatant(playerToCombatant(player, initInput ? initInput.value : 0), true);
      added++;
    });
    if (added === 0 && typeof showToast === 'function') showToast('Zaznaczone postacie są już w potyczce!', 'warn');
    closeActionModal();
    renderBattle();
    saveBattleState();
    playSound('add');
  });
  document.getElementById('bf-party-cancel').addEventListener('click', closeActionModal);
}

function openAddMonsterModal() {
  if (typeof MONSTERS === 'undefined' || !MONSTERS || MONSTERS.length === 0) {
    if (typeof showToast === 'function') showToast('Bestiariusz jest pusty!', 'warn');
    else alert('Bestiariusz jest pusty!');
    return;
  }
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;

  var renderMonsterList = function(query) {
    var q = String(query || '').trim().toLowerCase();
    var pool = MONSTERS.filter(function(m) {
      if (!q) return true;
      return (m.name || '').toLowerCase().indexOf(q) > -1 ||
             ((m.nameEn || m.type || '').toLowerCase().indexOf(q) > -1);
    }).slice(0, 40);

    var listEl = inner.querySelector('#bfMonsterList');
    if (!listEl) return;
    if (pool.length === 0) {
      listEl.innerHTML = '<div style="text-align:center;color:var(--ink-faint);padding:14px;font-size:0.75rem;">Brak wyników</div>';
      return;
    }
    listEl.innerHTML = pool.map(function(m, i) {
      var crDisplay = formatCR(m.cr);
      return '<button class="battle-monster-btn" data-index="' + i + '">' +
        '<div style="font-family:var(--font-cinzel);color:var(--gold-bright);font-size:0.85rem;">' + escapeHtml(m.name) + '</div>' +
        '<div style="font-size:0.7rem;color:var(--ink-dim);">CR ' + crDisplay + ' · HP ' + (m.hp || 20) + ' · KP ' + (m.ac || 10) + '</div>' +
      '</button>';
    }).join('');
    listEl.querySelectorAll('.battle-monster-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        addCombatant(monsterToCombatant(pool[parseInt(this.dataset.index, 10)]));
        closeActionModal();
      });
    });
  };

  inner.innerHTML = `
    <div class="battle-modal-head"><h2>🐉 Dodaj potwora</h2></div>
    <div class="battle-modal-body">
      <input type="text" id="bfMonsterSearch" class="modal-input" style="width:100%;margin-bottom:8px;" placeholder="🔍 Szukaj potwora (nazwa lub typ)..." autocomplete="off">
      <div id="bfMonsterList" style="max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;"></div>
      <button class="battle-btn" id="monster-cancel" style="width:100%;justify-content:center;margin-top:10px;">Anuluj</button>
    </div>
  `;
  modal.classList.add('active');

  renderMonsterList('');
  var searchInput = inner.querySelector('#bfMonsterSearch');
  var debounce = null;
  searchInput.addEventListener('input', function() {
    clearTimeout(debounce);
    debounce = setTimeout(function() { renderMonsterList(searchInput.value); }, 160);
  });
  searchInput.focus();

  document.getElementById('monster-cancel').addEventListener('click', closeActionModal);
}

// ---------- DODAWANIE (wspólne API dla bestiariusza, postaci i mapy) ----------
function parseMonsterActions(monster) {
  if (!monster || !monster.actions) return [];
  return monster.actions.map(function(a) {
    var atk = { name: a.name, bonus: 0, dmg: '', desc: a.desc || '' };
    var m = String(a.desc || '').match(/([+-]\s*\d+)\s*(?:do trafienia|to hit)/i);
    if (m) atk.bonus = parseInt(m[1].replace(/\s/g, '')) || 0;
    m = String(a.desc || '').match(/(\d+\s*[kd]\s*\d+(?:\s*[+-]\s*\d+)?)/i);
    if (m) atk.dmg = m[1].replace(/\s/g, '');
    return atk;
  }).filter(function(a) { return a.bonus || a.dmg; });
}

function parseMonsterSpeed(speedStr) {
  var m = String(speedStr || '').match(/(\d+)/);
  return m ? parseInt(m[1]) : 30;
}

// Jedyna droga dodawania uczestników. silent = bez renderu i dźwięku (dodawanie seryjne)
function addCombatant(data, silent) {
  if (!data || !data.name) return null;
  var finalName = data.name;
  var sameName = combatants.filter(function(c) { return c.name.indexOf(data.name) === 0; }).length;
  if (sameName > 0) finalName = data.name + ' ' + (sameName + 1);
  var c = {
    id: newId(),
    name: finalName,
    playerId: data.playerId || null,
    cr: data.cr !== undefined ? data.cr : 1,
    level: data.level || 1,
    stats: data.stats || null,
    saves: data.saves || null,
    resistances: data.resistances || [],
    immunities: data.immunities || [],
    vulnerabilities: data.vulnerabilities || [],
    init: parseInt(data.init) || 0,
    hp: data.hp || 0,
    maxHp: data.maxHp || data.hp || 0,
    tempHp: data.tempHp || 0,
    ac: data.ac || 10,
    role: data.role || 'Wróg',
    avatar: data.avatar || '⚔️',
    img: data.img || '',
    conditions: (data.conditions || []).slice(),
    conditionTimers: {},
    exhaustionLevel: data.exhaustionLevel || 0,
    flags: { action: false, bonus: false, reaction: false, move: false },
    attacks: data.attacks || [],
    spells: data.spells || [],
    speed: data.speed || 30,
    size: data.size || 1,
    notes: data.notes || '',
    roundDamage: 0,
    totalDamage: 0,
    pos: { q: null, r: null }
  };
  if (c.hp <= 0 && (c.role === 'Gracz' || c.role === 'Companion') && c.conditions.indexOf('Nieprzytomny') === -1) {
    c.conditions.push('Nieprzytomny');
  }
  combatants.push(c);
  sortByInitiative();
  addBattleLog('➕ ' + c.name + ' dołącza do walki! (Inicjatywa: ' + c.init + ')');
  if (silent) return c;
  renderBattle();
  saveBattleState();
  playSound('add');
  return c;
}

// ---------- EKRAN TURY (pełnoekranowy widok aktywnej postaci) ----------
var turnScreenEscHandler = null;

function openTurnScreen(combatantId) {
  var c = getCombatant(combatantId) || combatants[currentTurn];
  if (!c) {
    if (typeof showToast === 'function') showToast('Brak aktywnej postaci — rozpocznij walkę!', 'warn');
    else alert('Brak aktywnej postaci — rozpocznij walkę!');
    return;
  }

  var existing = document.getElementById('turnScreenOverlay');
  if (existing) existing.remove();

  var overlay = document.createElement('div');
  overlay.id = 'turnScreenOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2500;background:radial-gradient(ellipse at 50% -20%, #2a160c 0%, #121009 60%);overflow-y:auto;padding:20px;';

  if (c.movementLeft === undefined || c.movementLeft === null) c.movementLeft = c.speed || 30;
  if (!c.flags) c.flags = {};

  var hpPct = Math.max(0, Math.min(100, (c.hp / Math.max(1, c.maxHp)) * 100));
  var isPlayer = c.role === 'Gracz' || c.role === 'Companion';
  var condChips = (c.conditions || []).map(function(cond) {
    var info = CONDITIONS[cond] || { icon: '⚡', desc: '' };
    return '<span class="ts-cond" title="' + escapeHtml(info.desc) + '">' + info.icon + ' ' + escapeHtml(cond) + '</span>';
  }).join('');

  var flags = c.flags || {};
  var flagChips = [
    ['action', '🎯 Akcja'], ['bonus', '✨ Bonus'], ['move', '🏃 Ruch'], ['reaction', '⚡ Reakcja']
  ].map(function(f) {
    return '<button class="ts-flag ' + (flags[f[0]] ? 'used' : '') + '" data-flag="' + f[0] + '">' + f[1] + '</button>';
  }).join('');

  var targets = getTargets(c);
  var targetOptions = targets.map(function(t) {
    return '<option value="' + t.id + '">' + escapeHtml(t.name) + ' (KP ' + t.ac + ')</option>';
  }).join('');

  // Generowanie talii kart akcji dla aktywnego bohatera
  var actionCards = [];

  // 1. Karty ataków bronią
  var attacks = (c.attacks && c.attacks.length > 0) ? c.attacks : [
    { name: 'Cięcie mieczem', dmg: '1k8+3', bonus: 3, desc: 'Podstawowy atak wręcz' },
    { name: 'Atak dystansowy', dmg: '1k6+2', bonus: 3, desc: 'Strzał z dystansu' }
  ];

  attacks.forEach(function(a, idx) {
    var dmgStr = a.dmg || a.damage || '1k8';
    var bonus = (a.bonus !== undefined && a.bonus !== null) ? a.bonus : 3;
    actionCards.push({
      id: 'atk_' + idx,
      category: 'attack',
      cost: 'AKCJA',
      costType: 'action',
      icon: '⚔️',
      title: a.name,
      typeTag: 'ATAK WRĘCZ / DYSTANS',
      desc: 'Trafienie: +' + bonus + ' do k20 · Obrażenia: ' + dmgStr + (a.desc ? ' (' + a.desc + ')' : ''),
      hasTarget: true,
      btnLabel: '⚔️ Zagraj Atak',
      actionKey: 'attack',
      attackIdx: idx
    });
  });

  // 2. Karty zaklęć
  if (c.spells && c.spells.length > 0) {
    c.spells.forEach(function(s, idx) {
      var sName = typeof s === 'string' ? s : s.name;
      actionCards.push({
        id: 'spl_' + idx,
        category: 'spell',
        cost: 'AKCJA',
        costType: 'action',
        icon: '🔮',
        title: sName,
        typeTag: 'ZAKLĘCIE MAGICZNE',
        desc: 'Uwolnij splot magii na wybrany cel lub obszar walki.',
        hasTarget: true,
        btnLabel: '✨ Rzuć Czar',
        actionKey: 'spell',
        spellName: sName
      });
    });
  }

  // 3. Manewry taktyczne i przedmioty (D&D 5e)
  actionCards.push({
    id: 'man_dash',
    category: 'maneuver',
    cost: 'AKCJA',
    costType: 'action',
    icon: '🏃💨',
    title: 'Zryw (Dash)',
    typeTag: 'MANEWR RUCHU',
    desc: 'Podwajasz ruch w tej turze. Zyskujesz +' + (c.speed || 30) + ' ft.',
    hasTarget: false,
    btnLabel: 'Zagraj Zryw',
    actionKey: 'dash'
  });

  actionCards.push({
    id: 'man_dodge',
    category: 'action',
    cost: 'AKCJA',
    costType: 'action',
    icon: '🛡️',
    title: 'Unik (Dodge)',
    typeTag: 'POSTAWA OBRONNA',
    desc: 'Do początku następnej tury ataki wrogów mają na ciebie utrudnienie.',
    hasTarget: false,
    btnLabel: 'Zagraj Unik',
    actionKey: 'dodge'
  });

  actionCards.push({
    id: 'man_disengage',
    category: 'maneuver',
    cost: 'AKCJA',
    costType: 'action',
    icon: '🕊️',
    title: 'Wycofanie (Disengage)',
    typeTag: 'MANEWR ODWROTU',
    desc: 'Twój ruch w tej turze nie prowokuje wrogich ataków okazyjnych.',
    hasTarget: false,
    btnLabel: 'Zagraj Wycofanie',
    actionKey: 'disengage'
  });

  actionCards.push({
    id: 'man_potion',
    category: 'bonus',
    cost: 'BONUS',
    costType: 'bonus',
    icon: '🧪',
    title: 'Mikstura Leczenia',
    typeTag: 'AKCJA DODATKOWA',
    desc: 'Wypij leczniczy eliksir w ramach bonusu — odzyskujesz natychmiast 2k4+2 HP.',
    hasTarget: false,
    btnLabel: '💚 Wypij Eliksir',
    actionKey: 'potion'
  });

  actionCards.push({
    id: 'man_help',
    category: 'action',
    cost: 'AKCJA',
    costType: 'action',
    icon: '🤝',
    title: 'Pomoc (Help)',
    typeTag: 'WSPARCIE DRUŻYNY',
    desc: 'Dajesz sojusznikowi ułatwienie do kolejnego ataku lub testu cechy.',
    hasTarget: true,
    btnLabel: 'Udziel Pomocy',
    actionKey: 'help'
  });

  actionCards.push({
    id: 'man_hide',
    category: 'action',
    cost: 'AKCJA',
    costType: 'action',
    icon: '👤',
    title: 'Ukrycie (Hide)',
    typeTag: 'TEST ZKRĘCNOŚCI',
    desc: 'Test Zręczności (Ukrywanie) przeciwko pasywnej percepcji wrogów.',
    hasTarget: false,
    btnLabel: 'Rzuć na Ukrycie',
    actionKey: 'hide'
  });

  var cardsHtml = actionCards.map(function(card, idx) {
    var isUsed = (card.costType === 'action' && flags.action) || (card.costType === 'bonus' && flags.bonus);
    var costGemClass = card.costType === 'bonus' ? 'cost-bonus' : 'cost-action';
    var costLabel = card.costType === 'bonus' ? '🔵 BONUS' : '🔴 AKCJA';
    return `
    <div class="fantasy-action-card ${costGemClass} ${isUsed ? 'card-used' : ''}" data-card-idx="${idx}" data-category="${card.category}" data-cost-type="${card.costType}">
      <div class="card-cost-gem">${costLabel}</div>
      <div class="card-art-frame">
        <span class="card-art-icon">${card.icon}</span>
      </div>
      <div class="card-header">
        <div class="card-title">${escapeHtml(card.title)}</div>
        <div class="card-type-tag">${card.typeTag}</div>
      </div>
      <div class="card-body">
        <div class="card-effect-desc">${escapeHtml(card.desc)}</div>
        ${card.hasTarget ? '<div class="card-target-row"><label>Cel:</label><select class="card-target-select">' + targetOptions + '</select></div>' : ''}
      </div>
      <div class="card-footer">
        <button type="button" class="card-play-btn ${isUsed ? 'disabled' : ''}" ${isUsed ? 'disabled' : ''}>
          ${isUsed ? '✓ Użyto w tej turze' : card.btnLabel}
        </button>
      </div>
    </div>
    `;
  }).join('');

  var lastActionHtml = c.lastActionResult
    ? '<div class="ts-last-action" style="margin:12px 0;padding:12px 16px;background:' + (c.lastActionResult.hit ? 'rgba(107,255,158,0.14)' : 'rgba(232,80,58,0.14)') + ';border:1px solid ' + (c.lastActionResult.hit ? 'var(--green)' : 'var(--red)') + ';border-radius:var(--radius-sm);font-family:var(--font-mono);font-size:0.85rem;color:var(--parchment);box-shadow:0 4px 15px rgba(0,0,0,0.4);">' +
        escapeHtml(c.lastActionResult.text) +
      '</div>'
    : '';

  overlay.innerHTML = `
    <div style="max-width:860px;margin:0 auto;">
      <div class="ts-head">
        <div class="ts-portrait" style="--accent:${getCombatantColor(c)};">${c.img ? '<img src="' + escapeHtml(c.img) + '" onerror="this.remove()">' : escapeHtml(c.avatar || '⚔️')}</div>
        <div class="ts-headline">
          <div class="ts-eyebrow">⚔ Twoja tura · Runda ${round}</div>
          <h2>${escapeHtml(c.name)}</h2>
          <div class="ts-cond-row">${condChips || '<span style="color:var(--ink-faint);font-size:0.7rem;">Brak stanów</span>'}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="battle-btn outline" id="tsOpenFullSheet" title="Otwórz pełną kartę tej postaci">📜 Pełna Karta</button>
          <button class="battle-btn" id="tsClose" title="Zamknij (Esc)">✕</button>
        </div>
      </div>

      <div class="ts-seals">
        <div class="ts-seal"><b>${c.hp}</b><span>/ ${c.maxHp} HP</span><div class="ts-hp-bar"><span style="width:${hpPct}%;"></span></div></div>
        <div class="ts-seal"><b>${c.ac}</b><span>KP</span></div>
        <div class="ts-seal"><b>${c.init}</b><span>Inicjatywa</span></div>
        <div class="ts-seal ts-move-seal" title="Ruch w tej turze: pozostało ${c.movementLeft} ft">
          <b>${c.movementLeft}'</b>
          <span>/ ${c.speed || 30}' Ruchu</span>
          <div class="ts-move-step-btns">
            <button type="button" class="ts-step-btn" data-move-delta="-5" title="Zużyj 5 ft ruchu">−5'</button>
            <button type="button" class="ts-step-btn" data-move-delta="-10" title="Zużyj 10 ft ruchu">−10'</button>
            <button type="button" class="ts-step-btn" data-move-delta="reset" title="Zresetuj prędkość">↺</button>
          </div>
        </div>
      </div>

      ${lastActionHtml}

      <div class="ts-section">
        <h3>🕐 Gospodarka tury — kliknij, gdy zużyte</h3>
        <div class="ts-flags">${flagChips}</div>
      </div>

      <div class="ts-section">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <h3>🃏 Ręka Kart Akcji — Wybierz i Zagraj</h3>
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--gold);">Dostępne akcje: ${actionCards.length} kart</span>
        </div>
        <div class="turn-deck-filter-bar">
          <button type="button" class="deck-filter-btn active" data-deck-filter="all">Wszystkie (${actionCards.length})</button>
          <button type="button" class="deck-filter-btn" data-deck-filter="attack">⚔️ Ataki</button>
          <button type="button" class="deck-filter-btn" data-deck-filter="spell">🔮 Zaklęcia</button>
          <button type="button" class="deck-filter-btn" data-deck-filter="action">🔴 Akcje</button>
          <button type="button" class="deck-filter-btn" data-deck-filter="bonus">🔵 Bonusy</button>
          <button type="button" class="deck-filter-btn" data-deck-filter="maneuver">🏃 Manewry</button>
        </div>
        <div class="fantasy-card-deck">
          ${cardsHtml}
        </div>
      </div>

      <div class="ts-section">
        <h3>🎲 Szybki rzut kośćmi</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${['k4','k6','k8','k10','k12','k20','k100'].map(function(d) {
            return '<button class="battle-btn ts-dice" data-dice="1' + d + '">' + d + '</button>';
          }).join('')}
          <input type="text" class="ts-custom-dice modal-input" placeholder="np. 2k6+3" style="width:130px;">
        </div>
        <div class="battle-dice-result" id="tsDiceResult" style="margin-top:10px;">—</div>
      </div>

      <div class="ts-footer">
        <button class="battle-btn primary" id="tsEndTurn" style="min-height:56px;font-size:1rem;flex:1;">Zakończ turę ›</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  // Flagi akcji
  overlay.querySelectorAll('.ts-flag').forEach(function(chip) {
    chip.addEventListener('click', function() {
      if (!c.flags) c.flags = {};
      c.flags[this.dataset.flag] = !c.flags[this.dataset.flag];
      this.classList.toggle('used', !!c.flags[this.dataset.flag]);
      saveBattleState();
      openTurnScreen(c.id);
    });
  });

  // Obsługa zagrania kart z talii
  overlay.querySelectorAll('.fantasy-action-card .card-play-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var cardEl = this.closest('.fantasy-action-card');
      var cardIdx = parseInt(cardEl.dataset.cardIdx, 10);
      var card = actionCards[cardIdx];
      if (!card) return;
      if (!canAct(c)) {
        if (typeof showToast === 'function') showToast(c.name + ' nie może teraz działać!', 'warn');
        return;
      }

      var targetSelect = cardEl.querySelector('.card-target-select');
      var targetId = targetSelect ? targetSelect.value : null;

      if (card.hasTarget && !targetId) {
        if (typeof showToast === 'function') showToast('Wybierz cel dla tej karty!', 'warn');
        else alert('Wybierz cel dla tej karty!');
        return;
      }

      // Bez wolnego slotu czar nie zużywa akcji
      if (card.actionKey === 'spell' && !castCombatSpell(c, card.spellName, targetId, 0)) return;

      if (card.costType === 'action') {
        if (!c.flags) c.flags = {};
        c.flags.action = true;
      } else if (card.costType === 'bonus') {
        if (!c.flags) c.flags = {};
        c.flags.bonus = true;
      }

      if (card.actionKey === 'attack') {
        var a = (c.attacks && c.attacks[card.attackIdx]) || { name: card.title, dmg: '1k8+3', bonus: 3 };
        performAttack(c.id, targetId, a, null);
      } else if (card.actionKey === 'dash') {
        if (!c.flags) c.flags = {};
        c.flags.action = true;
        c.flags.move = true;
        c.movementLeft = (c.movementLeft || 0) + (c.speed || 30);
        addBattleLog('🏃 ' + c.name + ' wykonuje Zryw (+' + (c.speed || 30) + ' ft ruchu)!');
        if (typeof showToast === 'function') showToast('Zryw aktywowany (+' + (c.speed || 30) + ' ft)!', 'info');
        if (typeof playSound === 'function') playSound('dice');
      } else if (card.actionKey === 'dodge') {
        if (!c.conditions) c.conditions = [];
        if (!c.conditions.includes('Unik')) c.conditions.push('Unik');
        addBattleLog('🛡️ ' + c.name + ' przyjmuje postawę obronną (Unik)!');
        if (typeof showToast === 'function') showToast('Postawa obronna (Unik)!', 'success');
        if (typeof playSound === 'function') playSound('add');
      } else if (card.actionKey === 'disengage') {
        addBattleLog('🕊️ ' + c.name + ' wycofuje się bezpiecznie bez ataków okazyjnych!');
        if (typeof showToast === 'function') showToast('Wycofanie aktywowane!', 'info');
        if (typeof playSound === 'function') playSound('dice');
      } else if (card.actionKey === 'potion') {
        var healRoll = Math.floor(Math.random() * 4 + 1) + Math.floor(Math.random() * 4 + 1) + 2;
        applyHeal(c.id, healRoll, c.id);
        if (typeof showToast === 'function') showToast(c.name + ' wypił miksturę i odzyskał ' + healRoll + ' HP!', 'success');
        if (typeof playSound === 'function') playSound('add');
      } else if (card.actionKey === 'help') {
        var tgt2 = getCombatant(targetId);
        addBattleLog('🤝 ' + c.name + ' pomaga ' + (tgt2 ? tgt2.name : 'sojusznikowi') + ' (ułatwienie)!');
        if (typeof showToast === 'function') showToast('Udzielono pomocy sojusznikowi!', 'success');
        if (typeof playSound === 'function') playSound('dice');
      } else if (card.actionKey === 'hide') {
        var dexMod = (c.stats && c.stats.dex) ? Math.floor((c.stats.dex - 10) / 2) : 0;
        var roll = Math.floor(Math.random() * 20 + 1);
        var total = roll + dexMod;
        addBattleLog('👤 ' + c.name + ' ukrywa się: rzut k20(' + roll + ') + ' + dexMod + ' = ' + total + '!');
        if (typeof showToast === 'function') showToast('Test ukrywania: ' + total, 'info');
        if (typeof playSound === 'function') playSound('dice');
      }

      saveBattleState();
      renderBattle();
      setTimeout(function() { openTurnScreen(c.id); }, 150);
    });
  });

  // Filtrowanie talii kart
  overlay.querySelectorAll('.deck-filter-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      overlay.querySelectorAll('.deck-filter-btn').forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
      var filter = this.dataset.deckFilter;
      overlay.querySelectorAll('.fantasy-action-card').forEach(function(cardEl) {
        var cat = cardEl.dataset.category;
        var cost = cardEl.dataset.costType;
        var show = (filter === 'all') || (cat === filter) || (cost === filter);
        cardEl.style.display = show ? 'flex' : 'none';
      });
    });
  });

  // Przyciski zużywania ruchu
  overlay.querySelectorAll('.ts-step-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var delta = this.dataset.moveDelta;
      if (delta === 'reset') {
        c.movementLeft = c.speed || 30;
      } else {
        var val = parseInt(delta, 10) || 0;
        c.movementLeft = Math.max(0, (c.movementLeft || 0) + val);
      }
      if (!c.flags) c.flags = {};
      c.flags.move = (c.movementLeft < (c.speed || 30));
      saveBattleState();
      openTurnScreen(c.id);
    });
  });

  // Otwarcie pełnej karty postaci
  var fullSheetBtn = overlay.querySelector('#tsOpenFullSheet');
  if (fullSheetBtn) {
    fullSheetBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var pIdx = -1;
      if (window.players && window.players.length > 0) {
        pIdx = window.players.findIndex(function(p) {
          return p.id === c.id || (p.name && c.name && p.name.trim().toLowerCase() === c.name.trim().toLowerCase());
        });
      }
      if (pIdx !== -1 && typeof openCharacterDetail === 'function') {
        openCharacterDetail(pIdx);
      } else {
        if (typeof showToast === 'function') showToast('Pełna karta dostępna dla bohaterów z biblioteki drużyny.', 'info');
        else alert('Pełna karta dostępna dla bohaterów z biblioteki drużyny.');
      }
    });
  }

  // Kości
  function tsRoll(notation) {
    var r = (typeof rollNotation === 'function') ? rollNotation(notation) : null;
    var out = document.getElementById('tsDiceResult');
    if (!r) { if (out) out.textContent = 'Zły format'; return; }
    animateRoll(r).then(function() {
      if (out) out.textContent = r.label + ' → ' + r.total;
    });
  }
  overlay.querySelectorAll('.ts-dice').forEach(function(btn) {
    btn.addEventListener('click', function() { tsRoll(this.dataset.dice); });
  });
  var custom = overlay.querySelector('.ts-custom-dice');
  if (custom) custom.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') tsRoll(this.value);
  });

  // Zamknięcie / koniec tury
  overlay.querySelector('#tsClose').addEventListener('click', closeTurnScreen);
  overlay.addEventListener('mousedown', function(e) { if (e.target === overlay) closeTurnScreen(); });
  overlay.querySelector('#tsEndTurn').addEventListener('click', function() {
    closeTurnScreen();
    nextTurn();
    // Jeśli kolej znów należy do gracza w widoku gracza - pokaż jego ekran
    if (viewMode === 'player' && combatants[currentTurn] && combatants[currentTurn].id === controlledCharacterId && combatants[currentTurn].hp > 0) {
      setTimeout(function() { openTurnScreen(); }, 250);
    }
  });

  // Esc zamyka (bezpieczny handler bez wycieków pamięci)
  if (turnScreenEscHandler) {
    document.removeEventListener('keydown', turnScreenEscHandler);
    turnScreenEscHandler = null;
  }
  turnScreenEscHandler = function(e) {
    if (e.key === 'Escape') closeTurnScreen();
  };
  document.addEventListener('keydown', turnScreenEscHandler);
}

function closeTurnScreen() {
  if (turnScreenEscHandler) {
    document.removeEventListener('keydown', turnScreenEscHandler);
    turnScreenEscHandler = null;
  }
  var overlay = document.getElementById('turnScreenOverlay');
  if (overlay) overlay.remove();
  document.body.style.overflow = '';
}

// ---------- LOG ----------
function addBattleLog(msg) {
  battleLog.unshift({ round: round, msg: msg });
  if (battleLog.length > 100) battleLog.pop();
  renderBattleLog();
}

function renderBattleLog() {
  var container = document.getElementById('battleLogList');
  if (!container) return;
  if (battleLog.length === 0) {
    container.innerHTML = '<div class="battle-log-entry" style="font-style:italic;">Walka jeszcze się nie zaczęła...</div>';
    return;
  }
  container.innerHTML = battleLog.slice(0, 30).map(function(entry) {
    return '<div class="battle-log-entry"><span class="rnd">R' + entry.round + '</span> ' + escapeHtml(entry.msg) + '</div>';
  }).join('');
}

// ---------- USUWANIE ----------
function removeCombatantById(id) {
  var idx = combatants.findIndex(function(c) { return c.id === id; });
  if (idx === -1) return;
  combatants = combatants.filter(function(c) { return c.id !== id; });
  // Zachowaj aktywnego uczestnika (usuwanie przed nim przesuwa indeksy)
  if (idx < currentTurn) currentTurn--;
  if (currentTurn >= combatants.length) currentTurn = 0;
  renderBattle();
  saveBattleState();
}

// ---------- WIDOK ----------
function toggleViewMode() {
  viewMode = (viewMode === 'gm') ? 'player' : 'gm';
  var btn = document.getElementById('battleViewToggle');
  if (btn) {
    btn.textContent = viewMode === 'gm' ? '👁 Widok: MG' : '🧙 Widok: Gracz';
  }
  if (viewMode === 'player' && !controlledCharacterId) {
    var firstPC = combatants.find(function(c) { return c.role === 'Gracz'; });
    if (firstPC) controlledCharacterId = firstPC.id;
  }
  renderBattle();
  saveBattleState();
}

// ---------- ZAPIS ----------
function saveBattleState() {
  try {
    localStorage.setItem('crux_battle_state', JSON.stringify({
      combatants: combatants,
      currentTurn: currentTurn,
      round: round,
      combatStarted: combatStarted,
      battleLog: battleLog,
      viewMode: viewMode,
      controlledCharacterId: controlledCharacterId,
      uidCounter: uidCounter
    }));
  } catch(e) { reportSaveError('stan walki', e); }
  if (typeof UNDO !== 'undefined') UNDO.record();
}

// Zapis lub import może zawierać cokolwiek: wymuszamy typy, na których polega render
function normalizeCombatant(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var c = Object.assign({}, raw);
  c.id = /^[\w-]+$/.test(String(raw.id || '')) ? String(raw.id) : newId();
  c.name = String(raw.name || 'Bez nazwy');
  c.role = String(raw.role || 'Wróg');
  c.avatar = String(raw.avatar || '⚔️');
  c.img = String(raw.img || '');
  c.hp = toNum(raw.hp, 0);
  c.maxHp = toNum(raw.maxHp, c.hp);
  c.tempHp = toNum(raw.tempHp, 0);
  c.ac = toNum(raw.ac, 10);
  c.init = toNum(raw.init, 0);
  c.speed = toNum(raw.speed, 30);
  c.size = Math.max(1, Math.min(4, Math.floor(toNum(raw.size, 1))));
  c.level = toNum(raw.level, 1);
  c.exhaustionLevel = toNum(raw.exhaustionLevel, 0);
  ['movementLeft', 'aura', 'elevation', 'roundDamage', 'totalDamage'].forEach(function(k) {
    if (raw[k] !== undefined && raw[k] !== null) c[k] = toNum(raw[k], 0);
  });
  c.conditions = toTextList(raw.conditions);
  ['resistances', 'immunities', 'vulnerabilities'].forEach(function(k) { c[k] = toTextList(raw[k]); });
  c.conditionTimers = toNumMap(raw.conditionTimers);
  c.stats = raw.stats ? toNumMap(raw.stats) : null;
  c.saves = raw.saves ? toNumMap(raw.saves) : null;
  c.flags = Object.assign({}, raw.flags);
  if (raw.deathSaves) {
    c.deathSaves = {
      successes: toNum(raw.deathSaves.successes, 0),
      failures: toNum(raw.deathSaves.failures, 0),
      stable: !!raw.deathSaves.stable
    };
  }
  c.attacks = (Array.isArray(raw.attacks) ? raw.attacks : []).filter(Boolean).map(function(a) {
    return { name: String(a.name || 'Atak'), bonus: toNum(a.bonus, 0), dmg: String(a.dmg || a.damage || ''), desc: String(a.desc || '') };
  });
  c.spells = (Array.isArray(raw.spells) ? raw.spells : []).filter(Boolean).map(function(s) {
    return String(typeof s === 'object' ? s.name || '' : s);
  }).filter(Boolean);
  var q = raw.pos ? toNum(raw.pos.q, null) : null;
  var r = raw.pos ? toNum(raw.pos.r, null) : null;
  c.pos = (q === null || r === null) ? { q: null, r: null } : { q: q, r: r };
  return c;
}

function loadBattleState() {
  try {
    var raw = localStorage.getItem('crux_battle_state');
    if (!raw) return false;
    var data = JSON.parse(raw);
    uidCounter = toNum(data.uidCounter, 1);
    combatants = (Array.isArray(data.combatants) ? data.combatants : []).map(normalizeCombatant).filter(Boolean);
    // Licznik ID musi być wyższy niż każde wczytane ID
    combatants.forEach(function(c) {
      var m = c.id.match(/^c(\d+)$/);
      if (m) uidCounter = Math.max(uidCounter, parseInt(m[1], 10) + 1);
    });
    currentTurn = Math.max(0, Math.min(combatants.length - 1, Math.floor(toNum(data.currentTurn, 0))));
    round = Math.max(1, Math.floor(toNum(data.round, 1)));
    combatStarted = !!data.combatStarted;
    battleLog = (Array.isArray(data.battleLog) ? data.battleLog : []).filter(Boolean).map(function(e) {
      // Starsze zapisy miały w dzienniku pogrubienie wyniku rzutu
      return { round: toNum(e.round, 1), msg: String(e.msg || '').replace(/<\/?b(?: style="color:var\(--gold-bright\)")?>/g, '') };
    });
    viewMode = data.viewMode === 'player' ? 'player' : 'gm';
    controlledCharacterId = data.controlledCharacterId || null;
    return true;
  } catch(e) { return false; }
}

// ============================================================
//  FUNKCJE TAKTYCZNE - 5E OVERHAUL
// ============================================================

function rollDeathSave(id) {
  var c = getCombatant(id);
  if (!c || c.hp > 0) return;
  c.deathSaves = c.deathSaves || { successes: 0, failures: 0, stable: false };
  if (c.deathSaves.stable || c.deathSaves.failures >= 3) return;

  var roll = Math.floor(Math.random() * 20) + 1;
  var logMsg = '';

  if (roll === 20) {
    c.hp = 1;
    c.deathSaves = { successes: 0, failures: 0, stable: false };
    if (c.conditions) {
      c.conditions = c.conditions.filter(function(x) { return x !== 'Nieprzytomny'; });
    }
    logMsg = '🌟 KRYTYCZNY SUKCES (20)! ' + c.name + ' odzyskuje 1 PW i budzi się z nieprzytomności!';
    if (typeof showToast === 'function') showToast(logMsg, 'success');
    playSound('heal');
  } else if (roll === 1) {
    c.deathSaves.failures = Math.min(3, c.deathSaves.failures + 2);
    logMsg = '💀 KRYTYCZNA PORAŻKA (1)! ' + c.name + ' otrzymuje 2 porażki (' + c.deathSaves.failures + '/3)!';
    if (typeof showToast === 'function') showToast(logMsg, 'error');
    playSound('miss');
    if (c.deathSaves.failures >= 3) {
      logMsg += ' ☠️ Postać umiera!';
      playSound('death');
    }
  } else if (roll >= 10) {
    c.deathSaves.successes = Math.min(3, c.deathSaves.successes + 1);
    if (c.deathSaves.successes >= 3) {
      c.deathSaves.stable = true;
      logMsg = '✨ ' + c.name + ' wyrzuca ' + roll + ' (sukces) — 3 sukcesy: USTABILIZOWANY!';
      if (typeof showToast === 'function') showToast(logMsg, 'success');
    } else {
      logMsg = '✓ ' + c.name + ' wyrzuca ' + roll + ' — SUKCES (' + c.deathSaves.successes + '/3).';
      if (typeof showToast === 'function') showToast(logMsg, 'info');
    }
  } else {
    c.deathSaves.failures = Math.min(3, c.deathSaves.failures + 1);
    logMsg = '✕ ' + c.name + ' wyrzuca ' + roll + ' — PORAŻKA (' + c.deathSaves.failures + '/3).';
    if (c.deathSaves.failures >= 3) {
      logMsg += ' ☠️ Postać umiera!';
      playSound('death');
      if (typeof showToast === 'function') showToast('☠️ ' + c.name + ' umiera!', 'error');
    } else {
      if (typeof showToast === 'function') showToast(logMsg, 'warn');
    }
  }

  addBattleLog('🎲 Rzut przeciw śmierci: ' + logMsg);
  renderBattle();
  saveBattleState();
}

function renderTacticalFocusCard() {
  var container = document.getElementById('battleActiveTacticalCard');
  if (!container) return;

  var active = combatants[currentTurn];
  if (!active || combatants.length === 0) {
    container.innerHTML = `
      <div class="battle-empty-hint" style="padding:28px 16px;">
        <div style="font-size:2rem;margin-bottom:8px;">⚔️</div>
        Rozpocznij walkę lub dodaj uczestników,<br>aby wyświetlić taktyczne szczegóły tury.
      </div>
    `;
    return;
  }

  var c = active;
  var isPlayer = c.role === 'Gracz' || c.role === 'Companion';
  var accent = getCombatantColor(c);
  var hpPct = c.maxHp > 0 ? Math.min(100, Math.max(0, (c.hp / c.maxHp) * 100)) : 0;
  var isConcentrating = hasEffect(c, 'concentration');

  var stats = c.stats || {};
  if (isPlayer && typeof players !== 'undefined') {
    var pl = players.find(function(p) { return p.id === c.playerId || p.name === c.name; });
    if (pl && pl.stats) stats = pl.stats;
  }
  var statKeys = [
    { k: 'str', l: 'SIŁ' },
    { k: 'dex', l: 'ZRĘ' },
    { k: 'con', l: 'KON' },
    { k: 'int', l: 'INT' },
    { k: 'wis', l: 'MĄD' },
    { k: 'cha', l: 'CHA' }
  ];

  var statsHtml = statKeys.map(function(s) {
    var val = stats[s.k] || 10;
    var mod = Math.floor((val - 10) / 2);
    var modStr = mod >= 0 ? '+' + mod : String(mod);
    return `
      <div class="tactical-stat-box" onclick="rollTacticalStatCheck(${jsArg(c.name)}, '${s.l}', ${mod})" title="Rzut na ${s.l} (1k20${modStr})">
        <div class="s-lbl">${s.l}</div>
        <div class="s-val">${val}</div>
        <div class="s-mod">${modStr}</div>
      </div>
    `;
  }).join('');

  var attacks = c.attacks && c.attacks.length > 0 ? c.attacks : [
    { name: 'Atak podstawowy', bonus: 3, dmg: '1k8+2', desc: 'Atak standardowy' }
  ];

  var attacksHtml = attacks.map(function(atk, idx) {
    var dmgStr = atk.dmg || atk.damage || '';
    var bonusStr = atk.bonus ? ('+' + atk.bonus) : '+0';
    return `
      <div class="tactical-atk-item">
        <div class="tactical-atk-meta">
          <div class="tactical-atk-name">⚔️ ${escapeHtml(atk.name)}</div>
          <div class="tactical-atk-desc">${bonusStr} do trafienia ${dmgStr ? '· 💀 ' + escapeHtml(dmgStr) : ''}</div>
        </div>
        <div class="tactical-atk-btns">
          <button type="button" class="tactical-atk-btn" onclick="rollTacticalAttack('${c.id}', ${idx})" title="Rzuć na trafienie">🎲 Traf</button>
          ${dmgStr ? `<button type="button" class="tactical-atk-btn" onclick="rollTacticalDmg('${c.id}', ${jsArg(dmgStr)}, ${jsArg(atk.name)})" title="Rzuć obrażenia">💥 Dmg</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  var flags = c.flags || {};
  var flagButtons = [
    { key: 'action', label: '🎯 Akcja' },
    { key: 'bonus', label: '✨ Dodatkowa' },
    { key: 'move', label: '🏃 Ruch' },
    { key: 'reaction', label: '⚡ Reakcja' }
  ].map(function(f) {
    var used = flags[f.key];
    return `<button type="button" class="ts-flag ${used ? 'used' : ''}" style="padding:6px 12px;min-height:34px;font-size:0.6875rem;" onclick="toggleTacticalFlag('${c.id}', '${f.key}')">${f.label}</button>`;
  }).join('');

  container.innerHTML = `
    <div class="tactical-focus-card" style="border-color:${accent};">
      <div class="tactical-focus-head">
        <div class="tactical-portrait" style="border-color:${accent};">${c.img ? '<img src="' + escapeHtml(c.img) + '" onerror="this.remove()">' : escapeHtml(c.avatar || '⚔️')}</div>
        <div class="tactical-title-box">
          <h3>${escapeHtml(c.name)} <span class="type-tag" style="font-size:0.6875rem;padding:1px 6px;border:1px solid ${accent};color:${accent};">${escapeHtml(c.role)}</span></h3>
          <div class="tactical-subtitle">Tura: ${combatStarted ? 'Aktywna' : 'Wstrzymana'} · Inicjatywa ${c.init || '—'}</div>
        </div>
        <button type="button" class="battle-btn small" onclick="openTurnScreen('${c.id}')" title="Rozwiń na pełny ekran">🎬</button>
      </div>

      <div class="tactical-vitals-row">
        <div class="tactical-vital-chip">
          <div class="v-val" style="color:${hpPct <= 25 ? 'var(--red)' : (hpPct <= 50 ? 'var(--yellow)' : 'var(--gold-bright)')};">${c.hp}/${c.maxHp}</div>
          <div class="v-lbl">PW (HP)</div>
        </div>
        <div class="tactical-vital-chip">
          <div class="v-val">${c.ac}</div>
          <div class="v-lbl">Klasa Pancerza</div>
        </div>
        <div class="tactical-vital-chip">
          <div class="v-val">${c.speed || 30}'</div>
          <div class="v-lbl">Prędkość</div>
        </div>
        <div class="tactical-vital-chip">
          <div class="v-val">${c.tempHp || 0}</div>
          <div class="v-lbl">Tymczasowe PW</div>
        </div>
      </div>

      <div class="battle-hp-bar-wrap" style="height:6px;margin:-4px 0 2px;">
        <div class="battle-hp-bar-fill ${hpPct <= 25 ? 'bad' : (hpPct <= 50 ? 'warn' : '')}" style="width:${hpPct}%"></div>
      </div>

      <div class="tactical-subheading">
        <span>Cechy (kliknij aby rzucić test)</span>
      </div>
      <div class="tactical-stats-grid">
        ${statsHtml}
      </div>

      <div class="tactical-subheading">
        <span>Gospodarka tury</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${flagButtons}
      </div>

      <div class="tactical-subheading">
        <span>Koncentracja (PHB s. 203)</span>
      </div>
      <div>
        <button type="button" class="battle-btn ${isConcentrating ? 'primary' : ''}" style="width:100%;justify-content:center;min-height:34px;font-size:0.72rem;${isConcentrating ? 'border-color:var(--gold-bright);box-shadow:0 0 10px rgba(201,162,75,0.3);' : ''}" onclick="toggleCombatantConcentration('${c.id}')">
          ${isConcentrating ? '🎯 Utrzymuje Koncentrację (Kliknij by przerwać)' : '🎯 Rozpocznij Koncentrację na czarze'}
        </button>
        ${isConcentrating ? '<div style="font-size:0.6875rem;color:var(--gold);margin-top:4px;text-align:center;font-style:italic;">Przy obrażeniach automatyczny test KON: DC = max(10, floor(dmg/2))</div>' : ''}
      </div>

      <div class="tactical-subheading">
        <span>Ataki & Zdolności</span>
        <button type="button" class="battle-btn small" onclick="openActionModal('${c.id}')" style="font-size:0.6875rem;padding:2px 8px;">Wszystkie akcje ›</button>
      </div>
      <div class="tactical-attacks-list">
        ${attacksHtml}
      </div>
    </div>
  `;
}

function rollTacticalStatCheck(combatantName, statLabel, mod) {
  // Karta taktyczna pokazuje zawsze postać, której trwa tura
  var d20 = rollD20(hasEffect(combatants[currentTurn], 'checks_disadvantage') ? -1 : 0);
  var roll = d20.roll;
  var total = roll + mod;
  var modStr = (mod >= 0 ? '+' + mod : String(mod)) + d20.text;
  var isNat20 = roll === 20;
  var isNat1 = roll === 1;
  var msg = '🎲 ' + combatantName + ' — Test ' + statLabel + ': ' + total + ' (' + roll + modStr + ')' +
    (isNat20 ? ' 🌟 KRYTYK (20)!' : (isNat1 ? ' 💀 KRYTYCZNE PUDŁO (1)!' : ''));
  addBattleLog(msg);
  if (typeof showToast === 'function') showToast(msg, isNat20 ? 'success' : (isNat1 ? 'error' : 'info'));
}

function rollTacticalAttack(combatantId, attackIdx) {
  var c = getCombatant(combatantId);
  if (!c) return;
  var atk = (c.attacks && c.attacks[attackIdx]) ? c.attacks[attackIdx] : { name: 'Atak', bonus: 0, dmg: '1k8' };
  var d20 = rollD20(getAttackModifier(c, null, atk));
  var blessing = rollBlessing(c);
  var roll = d20.roll;
  var bonus = atk.bonus || 0;
  var total = roll + bonus + blessing;
  var modStr = (bonus >= 0 ? '+' + bonus : String(bonus)) + (blessing ? '+' + blessing + ' błogosławieństwo' : '') + d20.text;
  var isNat20 = roll === 20;
  var isNat1 = roll === 1;
  var msg = '⚔️ ' + c.name + ' — ' + atk.name + ': ' + total + ' do trafienia (' + roll + modStr + ')' +
    (isNat20 ? ' 💥 KRYTYK!' : (isNat1 ? ' 💨 PUDŁO (1)!' : ''));
  addBattleLog(msg);
  if (typeof showToast === 'function') showToast(msg, isNat20 ? 'success' : (isNat1 ? 'warn' : 'info'));
}

function rollTacticalDmg(combatantId, dmgFormula, atkName) {
  var c = getCombatant(combatantId);
  if (!c) return;
  var total = parseDamage(dmgFormula);
  var msg = '💀 ' + c.name + ' — Obrażenia (' + atkName + '): ' + total + ' (' + dmgFormula + ')';
  addBattleLog(msg);
  if (typeof showToast === 'function') showToast(msg, 'info');
}

function toggleTacticalFlag(combatantId, flagKey) {
  var c = getCombatant(combatantId);
  if (!c) return;
  if (!c.flags) c.flags = {};
  c.flags[flagKey] = !c.flags[flagKey];
  saveBattleState();
  renderTacticalFocusCard();
}

function toggleCombatantConcentration(combatantId) {
  var c = getCombatant(combatantId);
  if (!c) return;
  if (!c.conditions) c.conditions = [];
  var idx = c.conditions.indexOf('Koncentracja');
  if (idx > -1) {
    c.conditions.splice(idx, 1);
    addBattleLog('🎯 ' + c.name + ' kończy koncentrację na czarze.');
    if (typeof showToast === 'function') showToast('🎯 ' + c.name + ' kończy koncentrację.', 'info');
  } else {
    c.conditions.push('Koncentracja');
    addBattleLog('🎯 ' + c.name + ' rozpoczyna koncentrację na czarze (DC przy obrażeniach = max(10, dmg/2)).');
    if (typeof showToast === 'function') showToast('🎯 ' + c.name + ' koncentruje się na czarze.', 'success');
  }
  saveBattleState();
  renderBattle();
}

function switchCombatSideTab(tabName) {
  var tabs = ['focus', 'dice', 'log'];
  tabs.forEach(function(t) {
    var btn = document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
    var panel = document.getElementById('bSide' + t.charAt(0).toUpperCase() + t.slice(1));
    if (btn) btn.classList.toggle('active', t === tabName);
    if (panel) panel.style.display = (t === tabName) ? 'block' : 'none';
  });
}

function applyTacticalCover(coverType, btn) {
  document.querySelectorAll('.tactical-toggle-pill').forEach(function(b) {
    b.classList.remove('active');
  });
  if (btn) btn.classList.add('active');
  var msg = '';
  if (coverType === 'half') {
    msg = '🛡️ Połowiczna osłona (Half Cover): +2 KP oraz +2 do rzutów obronnych na Zręczność.';
  } else if (coverType === 'three_quarters') {
    msg = '🛡️ Osłona 3/4 (Three-Quarters Cover): +5 KP oraz +5 do rzutów obronnych na Zręczność.';
  } else {
    msg = '🛡️ Brak osłony (+0 KP). Standardowe warunki walki.';
  }
  addBattleLog(msg);
  if (typeof showToast === 'function') showToast(msg, 'info');
}

function rollInitiativeAll() {
  if (!combatants || combatants.length === 0) {
    if (typeof showToast === 'function') showToast('Brak uczestników do rzutu inicjatywy!', 'warn');
    return;
  }
  combatants.forEach(function(c) {
    var dexMod = 0;
    if (c.stats && c.stats.dex) {
      dexMod = Math.floor((c.stats.dex - 10) / 2);
    } else if (c.role === 'Gracz' && typeof players !== 'undefined') {
      var pl = players.find(function(p) { return p.id === c.playerId || p.name === c.name; });
      if (pl && pl.stats && pl.stats.dex) dexMod = Math.floor((pl.stats.dex - 10) / 2);
    } else if (c.role === 'Wróg' && typeof MONSTERS !== 'undefined') {
      var m = MONSTERS.find(function(mon) { return mon.name === c.name || mon.nameEn === c.name; });
      if (m && m.dex) dexMod = Math.floor((m.dex - 10) / 2);
    }
    var d20 = Math.floor(Math.random() * 20) + 1;
    var totalInit = d20 + dexMod;
    c.init = totalInit;
    var modStr = dexMod !== 0 ? (dexMod > 0 ? '+' + dexMod : String(dexMod)) : '';
    addBattleLog('🎲 ' + c.name + ': Inicjatywa ' + totalInit + ' (' + d20 + modStr + ')');
  });

  sortByInitiative();
  if (combatStarted) {
    currentTurn = Math.max(0, combatants.findIndex(canTakeTurn));
  }

  addBattleLog('⚔️ Nowa kolejność inicjatywy ustalona!');
  if (typeof showToast === 'function') showToast('🎲 Wylosowano inicjatywę dla wszystkich!', 'success');
  renderBattle();
  saveBattleState();
}

// ====== AKTUALIZACJA BADGE'A MAPY ======
function updateMapBadge() {
  var badge = document.getElementById('battlemapBadge');
  if (!badge) return;
  var count = 0;
  if (typeof combatants !== 'undefined') {
    count = combatants.filter(function(c) { return c.hp > 0 && c.pos && c.pos.q !== null && c.pos.q !== undefined; }).length;
  }
  badge.textContent = count + ' żeton' + (count === 1 ? '' : 'ów');
}

// Wywołaj przy renderowaniu
var originalRenderBattle = renderBattle;
renderBattle = function() {
  if (typeof originalRenderBattle === 'function') originalRenderBattle();
  updateMapBadge();
  if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) {
    BATTLEMAP.render();
  }
  if (typeof publishPlayerView === 'function') publishPlayerView();
};

// ---------- EKSPORT ----------
window.combatants = combatants;
window.initBattleUI = initBattleUI;
window.renderBattle = renderBattle;
window.addBattleLog = addBattleLog;
window.getCombatant = getCombatant;
window.applyDamage = applyDamage;
window.applyHeal = applyHeal;
window.removeCombatantById = removeCombatantById;
window.playSound = playSound;
window.toggleViewMode = toggleViewMode;
window.updateMapBadge = updateMapBadge;
window.addCombatant = addCombatant;
window.parseMonsterActions = parseMonsterActions;
window.parseMonsterSpeed = parseMonsterSpeed;
window.startBattle = startBattle;
window.nextTurn = nextTurn;
window.resetBattle = resetBattle;
window.openAddCombatantModal = openAddCombatantModal;
window.openAddFromPartyPopup = openAddFromPartyPopup;
window.openAddMonsterModal = openAddMonsterModal;
window.openTurnScreen = openTurnScreen;
window.closeTurnScreen = closeTurnScreen;
window.openActionModal = openActionModal;
window.closeActionModal = closeActionModal;
window.CONDITIONS = CONDITIONS;
window.hasEffect = hasEffect;
window.rollDeathSave = rollDeathSave;
window.renderTacticalFocusCard = renderTacticalFocusCard;
window.rollTacticalStatCheck = rollTacticalStatCheck;
window.rollTacticalAttack = rollTacticalAttack;
window.rollTacticalDmg = rollTacticalDmg;
window.toggleTacticalFlag = toggleTacticalFlag;
window.toggleCombatantConcentration = toggleCombatantConcentration;
window.switchCombatSideTab = switchCombatSideTab;
window.applyTacticalCover = applyTacticalCover;
window.rollInitiativeAll = rollInitiativeAll;


// ---------- AUTO-START ----------
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    initBattleUI();
  });
} else {
  initBattleUI();
}