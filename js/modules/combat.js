// ============================================================
//  COMBAT - POLE BITWY (KOMPLETNY)
// ============================================================

var combatants = [];
var currentTurn = 0;
var round = 1;
var combatStarted = false;
var battleLog = [];
var viewMode = 'gm';
var controlledCharacterId = null;
var selectedToken = null;
var uidCounter = 1;
var actionModalOpen = false;
var mapVisible = false;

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
    effect: 'disadvantage, cannot_approach',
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
    effect: 'no_actions, crit_melee, auto_fail_str_dex',
    desc: 'Obezwładniony. Ataki z 5 ft to krytyk. Automatycznie oblewa rzuty na Siłę i Zręczność.'
  },
  'Zatruty': { 
    icon: '☠️', 
    effect: 'disadvantage',
    desc: 'Utrudnienie na ataki i testy umiejętności.'
  },
  'Powałony': { 
    icon: '⬇️', 
    effect: 'prone',
    desc: 'Ataki w zwarciu mają przewagę, na dystans utrudnienie. Wstanie kosztuje połowę prędkości.'
  },
  'Unieruchomiony': { 
    icon: '⛓️', 
    effect: 'speed_0, attacks_advantage, attacked_advantage',
    desc: 'Prędkość 0. Ataki przeciwko niemu mają przewagę, jego ataki mają utrudnienie.'
  },
  'Ogłuszony': { 
    icon: '💥', 
    effect: 'no_actions, attacks_advantage, auto_fail_str_dex',
    desc: 'Obezwładniony. Automatycznie oblewa rzuty na Siłę i Zręczność.'
  },
  'Nieprzytomny': { 
    icon: '💀', 
    effect: 'no_actions, crit_melee, prone, auto_fail_str_dex',
    desc: 'Obezwładniony. Upuszcza wszystko, jest powalony. Ataki z 5 ft to krytyk.'
  }
};

// ---------- SPRAWDZANIE EFEKTÓW ----------
function hasEffect(combatant, effectType) {
  if (!combatant || !combatant.conditions) return false;
  for (var i = 0; i < combatant.conditions.length; i++) {
    var cond = CONDITIONS[combatant.conditions[i]];
    if (cond && cond.effect && cond.effect.includes(effectType)) {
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

function canReact(combatant) {
  if (!combatant || combatant.hp <= 0) return false;
  if (hasEffect(combatant, 'no_reactions')) return false;
  return true;
}

function getAttackModifier(attacker, target) {
  var mod = 0;
  if (hasEffect(attacker, 'attacks_advantage')) mod += 1;
  if (hasEffect(target, 'attacked_advantage')) mod += 1;
  if (hasEffect(attacker, 'attacks_disadvantage')) mod -= 1;
  if (hasEffect(target, 'attacked_disadvantage')) mod -= 1;
  return mod;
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
  
  // ESC
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeActionModal(); }
    if (e.code === 'Space' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
      if (combatStarted) { e.preventDefault(); nextTurn(); }
    }
  });
  
  renderBattle();
  saveBattleState();

    // Inicjalizacja mapy (jeśli istnieje)
    if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized === false) {
        BATTLEMAP.init();
    }
    
    // Aktualizacja badge'a mapy przy każdej zmianie
    updateMapBadge();

  console.log('⚔️ Battle UI zainicjalizowany. Uczestników:', combatants.length);
}

// ---------- RENDER ----------
function renderBattle() {
  renderBattleControlBar();
  renderBattleList();
  renderBattleLog();
  updateBattleCounts();
  updatePlayerSelect();
  if (mapVisible) renderMapSimple();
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
      var id = this.closest('.battle-card').dataset.id;
      handleBattleAction(action, id, this);
    });
  });
}

function renderBattleCard(c, isActive) {
  var isDead = c.hp <= 0;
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
    return '<span class="battle-cond-badge" title="' + (info.desc || '') + '">' + info.icon + ' ' + cond + (canEdit ? ' <span class="x" data-action="remove-cond" data-cond="' + cond + '">✕</span>' : '') + '</span>';
  }).join('');
  
  return `
  <div class="battle-card ${isActive ? 'active' : ''} ${isDead ? 'dead' : ''}" data-id="${c.id}" style="--c-accent:${accent};">
    <div class="battle-card-head">
      <div class="battle-turn-marker"></div>
      <div class="battle-card-title">
        <h3>${c.name} <span class="type-tag">${typeTag}</span></h3>
        <div class="sub">KP ${c.ac || '—'} · Inicj. ${c.init || '—'}</div>
      </div>
      <div class="battle-init-box">
        <div class="num">${c.init || '—'}</div>
        <div class="lbl">Inicj.</div>
      </div>
      ${canEdit ? '<button class="battle-btn small" data-action="add-cond" style="font-size:0.55rem;padding:2px 6px;">⚠</button>' : ''}
      ${viewMode === 'gm' ? '<button class="battle-btn small danger" data-action="remove" style="font-size:0.55rem;padding:2px 6px;">✕</button>' : ''}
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
      ${conditionsHtml ? '<div class="battle-conditions-row">' + conditionsHtml + '</div>' : ''}
      ${canActNow ? '<button class="battle-btn primary" data-action="open-actions" style="width:100%;justify-content:center;font-size:0.65rem;padding:6px;">🎯 Akcje</button>' : ''}
      ${isActive && !canActNow && combatStarted ? '<div style="font-size:0.65rem;color:var(--ink-faint);text-align:center;font-style:italic;">Nie może wykonać akcji</div>' : ''}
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

function updateBattleCounts() {
  var players = combatants.filter(function(c) { return c.role === 'Gracz' || c.role === 'Companion'; });
  var enemies = combatants.filter(function(c) { return c.role === 'Wróg'; });
  var pcEl = document.getElementById('battlePlayerCount');
  var enEl = document.getElementById('battleEnemyCount');
  if (pcEl) pcEl.textContent = players.length;
  if (enEl) enEl.textContent = enemies.length;
}

function updatePlayerSelect() {
  var select = document.getElementById('battlePlayerSelect');
  if (!select) return;
  var players = combatants.filter(function(c) { return c.role === 'Gracz' || c.role === 'Companion'; });
  var currentValue = select.value;
  select.innerHTML = '<option value="">-- Wybierz postać --</option>';
  players.forEach(function(p) {
    var selected = p.id === controlledCharacterId ? 'selected' : '';
    select.innerHTML += '<option value="' + p.id + '" ' + selected + '>' + p.name + '</option>';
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
  }
}

// ---------- MODAL AKCJI ----------
function openActionModal(combatantId) {
  var id = combatantId || combatants[currentTurn]?.id;
  var c = getCombatant(id);
  
  if (!c) {
    alert('Brak aktywnej postaci!');
    return;
  }
  
  if (!canAct(c)) {
    alert(c.name + ' nie może wykonać akcji (stan: ' + (c.conditions || []).join(', ') + ')');
    return;
  }
  
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  modal.querySelector('.battle-modal-content').style.setProperty('--m-accent', getCombatantColor(c));
  
  var targets = combatants.filter(function(t) { return t.id !== c.id && t.hp > 0; });
  var targetOptions = targets.map(function(t) {
    return '<option value="' + t.id + '">' + t.name + ' (HP ' + t.hp + '/' + t.maxHp + ')</option>';
  }).join('');
  if (!targetOptions) {
    targetOptions = '<option value="">Brak celów</option>';
  }
  
  var attacks = [];
  if (c.attacks && c.attacks.length > 0) {
    attacks = c.attacks;
  } else {
    attacks = [
      { name: 'Atak wręcz', desc: 'Podstawowy atak', damage: '1d8+3', type: 'Cięte' },
      { name: 'Atak dystansowy', desc: 'Atak z dystansu', damage: '1d6+2', type: 'Kłute' }
    ];
  }
  
  var attacksHtml = attacks.map(function(a) {
    return `
    <div class="battle-action-item">
      <div class="name">⚔️ ${a.name}</div>
      <div class="desc">${a.desc || ''} · Obrażenia: ${a.damage || '?'} ${a.type || ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
        <select class="action-target">${targetOptions}</select>
        <input type="number" class="dmg-input" placeholder="dmg" value="${parseDamage(a.damage) || 0}">
        <button class="action-btn" data-action="attack" data-dmg="${parseDamage(a.damage) || 0}" data-type="${a.type || ''}">⚔️ Atak</button>
      </div>
    </div>
    `;
  }).join('');
  
  var spellsHtml = '';
  if (c.spells && c.spells.length > 0) {
    spellsHtml = c.spells.map(function(s) {
      return `
      <div class="battle-action-item">
        <div class="name">🔮 ${s}</div>
        <div class="desc">Zaklęcie</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <select class="action-target">${targetOptions}</select>
          <input type="number" class="dmg-input" placeholder="dmg" value="0">
          <button class="action-btn" data-action="spell">🔮 Rzuć</button>
        </div>
      </div>
      `;
    }).join('');
  }
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>🎯 Akcje: ${c.name}</h2></div>
    <div class="battle-modal-body">
      <div style="margin-bottom:10px;font-size:0.85rem;color:var(--ink-dim);">
        HP: ${c.hp}/${c.maxHp} · KP: ${c.ac} · Inicjatywa: ${c.init}
        ${c.conditions && c.conditions.length > 0 ? ' · Stany: ' + c.conditions.join(', ') : ''}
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
      var amount = parseInt(dmgInput ? dmgInput.value : 0) || parseInt(this.dataset.dmg) || 0;
      var type = this.dataset.type || '';
      if (!targetId) { alert('Wybierz cel!'); return; }
      if (!amount || amount <= 0) { alert('Podaj wartość obrażeń!'); return; }
      performAttack(c.id, targetId, amount, type);
      closeActionModal();
    });
  });
  
  document.getElementById('action-heal').addEventListener('click', function() {
    var targetSelect = inner.querySelector('.action-target');
    var dmgInput = inner.querySelector('.dmg-input');
    var targetId = targetSelect ? targetSelect.value : '';
    var amount = parseInt(dmgInput ? dmgInput.value : 0) || 10;
    if (!targetId) { alert('Wybierz cel!'); return; }
    if (!amount || amount <= 0) { alert('Podaj wartość leczenia!'); return; }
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
  var match = dmgStr.match(/(\d+)d(\d+)([\+\-]\d+)?/);
  if (match) {
    var count = parseInt(match[1]) || 1;
    var sides = parseInt(match[2]) || 6;
    var mod = parseInt(match[3]) || 0;
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += Math.floor(Math.random() * sides) + 1;
    }
    return total + mod;
  }
  return parseInt(dmgStr) || 0;
}

// ---------- ATAK ----------
function performAttack(actorId, targetId, amount, type) {
  var target = getCombatant(targetId);
  var actor = getCombatant(actorId);
  if (!target || !actor) return;
  
  var roll = Math.floor(Math.random() * 20) + 1;
  var advantageMod = getAttackModifier(actor, target);
  
  var finalRoll = roll;
  var advText = '';
  if (advantageMod > 0) {
    var roll2 = Math.floor(Math.random() * 20) + 1;
    finalRoll = Math.max(roll, roll2);
    advText = ' (przewaga: ' + roll + ' / ' + roll2 + ')';
  } else if (advantageMod < 0) {
    var roll2 = Math.floor(Math.random() * 20) + 1;
    finalRoll = Math.min(roll, roll2);
    advText = ' (utrudnienie: ' + roll + ' / ' + roll2 + ')';
  }
  
  var hit = finalRoll >= (target.ac || 10);
  var isCrit = finalRoll === 20;
  
  var hitText = hit ? '✅ TRAFIONY!' : '❌ PUDŁO!';
  var critText = isCrit ? ' 💥 KRYTYK!' : '';
  
  alert(
    '🎯 ' + actor.name + ' atakuje ' + target.name + '\n' +
    'Rzut: ' + finalRoll + advText + '\n' +
    'KP celu: ' + target.ac + '\n' +
    'Wynik: ' + hitText + critText + '\n' +
    (hit ? 'Obrażenia: ' + (isCrit ? Math.floor(amount * 1.5) : amount) : '')
  );
  
  if (hit) {
    var finalDmg = amount;
    if (isCrit) finalDmg = Math.floor(amount * 1.5);
    applyDamage(targetId, finalDmg, type, actorId);
    playSound('hit');
    addBattleLog('🎯 ' + actor.name + ' trafia ' + target.name + ' za ' + finalDmg + ' obrażeń' + (isCrit ? ' 💥 KRYTYK!' : ''));
  } else {
    playSound('miss');
    addBattleLog('💨 ' + actor.name + ' chybia ' + target.name + ' (' + finalRoll + ' vs KP ' + target.ac + ')');
  }
  
  renderBattle();
  saveBattleState();
}

// ---------- OBRAŻENIA ----------
function applyDamage(id, amount, type, actorId) {
  var c = getCombatant(id);
  if (!c) return;
  
  var actualDmg = amount;
  if (c.tempHp > 0) {
    var absorbed = Math.min(c.tempHp, actualDmg);
    c.tempHp -= absorbed;
    actualDmg -= absorbed;
  }
  
  var oldHp = c.hp;
  c.hp = Math.max(0, c.hp - actualDmg);
  c.roundDamage = (c.roundDamage || 0) + actualDmg;
  
  var actor = actorId ? getCombatant(actorId) : null;
  addBattleLog('🗲 ' + c.name + ' otrzymuje ' + actualDmg + ' obrażeń' + (type ? ' (' + type + ')' : '') + (actor ? ' od ' + actor.name : '') + (c.hp <= 0 ? ' 💀' : ''));
  
  animateHP(id, oldHp, c.hp);
  flashCard(id, 'flash-dmg');
  shakeCard(id);
  
  if (c.hp <= 0) {
    if (c.role === 'Gracz' || c.role === 'Companion') {
      addBattleLog('💀 ' + c.name + ' jest nieprzytomny!');
    } else {
      addBattleLog('💀 ' + c.name + ' zostaje pokonany!');
    }
    playSound('death');
  }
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
    addBattleLog('❤️ ' + c.name + ' odzyskuje przytomność!');
  }
  animateHP(id, oldHp, c.hp);
  flashCard(id, 'flash-heal');
  playSound('heal');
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
    <div class="battle-modal-head"><h2>⚠ Dodaj kondycję dla ${c.name}</h2></div>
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
      c.conditions.push(cond);
      if (!c.conditionTimers) c.conditionTimers = {};
      var duration = parseInt(document.getElementById('cond-duration').value) || null;
      if (duration) c.conditionTimers[cond] = duration;
      addBattleLog(c.name + ' zyskuje kondycję: ' + cond + (duration ? ' (' + duration + ' rund)' : ''));
      closeActionModal();
      renderBattle();
      saveBattleState();
    });
  });
  
  document.getElementById('cond-cancel').addEventListener('click', closeActionModal);
}

// ---------- TURY ----------
function startBattle() {
  if (combatants.length === 0) {
    alert('Dodaj uczestników przed rozpoczęciem walki!');
    return;
  }
  combatStarted = true;
  round = 1;
  currentTurn = 0;
  battleLog = [];
  addBattleLog('⚔ Walka rozpoczęta! Runda 1.');
  animateRound();
  showTurnNotification(combatants[0]);
  renderBattle();
  saveBattleState();
}

function nextTurn() {
  if (!combatStarted || combatants.length === 0) return;
  
  var current = combatants[currentTurn];
  if (current) {
    if (!current.flags) current.flags = {};
    current.flags.action = false;
    current.flags.bonus = false;
    current.flags.reaction = false;
    current.flags.move = false;
    current.roundDamage = 0;
  }
  
  var attempts = 0;
  var maxAttempts = combatants.length * 2;
  do {
    currentTurn = (currentTurn + 1) % combatants.length;
    attempts++;
  } while (combatants[currentTurn] && combatants[currentTurn].hp <= 0 && attempts < maxAttempts);
  
  if (currentTurn === 0) {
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
  if (next) {
    addBattleLog('▶ Tura: ' + next.name);
    showTurnNotification(next);
  }
  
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
  renderBattle();
  saveBattleState();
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
  } else if (viewMode === 'gm') {
    nameEl.textContent = 'Tura: ' + combatant.name + (isPlayer ? ' (Gracz)' : '');
    banner.classList.add('active');
  } else {
    banner.classList.remove('active');
  }
}

// ---------- DŹWIĘKI ----------
function playSound(type) {
  try {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    var now = ctx.currentTime;
    
    switch(type) {
      case 'hit':
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
        break;
      case 'miss':
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now); osc.stop(now + 0.08);
        break;
      case 'heal':
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
        break;
      case 'death':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.5);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now); osc.stop(now + 0.5);
        break;
      case 'turn':
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(700, now + 0.04);
        osc.frequency.setValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
        break;
      case 'add':
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now); osc.stop(now + 0.08);
        break;
    }
  } catch(e) {}
}

// ---------- RZUTY ----------
function battleRollDice() {
  var input = document.getElementById('battleDiceInput');
  if (!input) return;
  var formula = input.value || '1k20';
  var result = parseAndRoll(formula);
  if (!result) {
    alert('Zły format! Wpisz np. 2k8+3 lub 1d20');
    return;
  }
  var resultEl = document.getElementById('battleDiceResult');
  var formulaEl = document.getElementById('battleDiceFormula');
  if (!resultEl || !formulaEl) return;
  
  resultEl.classList.add('rolling');
  var ticks = 0;
  var iv = setInterval(function() {
    resultEl.textContent = Math.floor(Math.random() * result.sides * result.count) + 1;
    ticks++;
    if (ticks > 10) {
      clearInterval(iv);
      resultEl.classList.remove('rolling');
      resultEl.textContent = result.total;
      var modStr = result.mod ? (result.mod > 0 ? '+' + result.mod : result.mod) : '';
      formulaEl.textContent = result.count + 'k' + result.sides + modStr + ' → [' + result.rolls.join(', ') + ']' + modStr;
      addBattleLog('🎲 Rzut ' + result.count + 'k' + result.sides + modStr + ': <b style="color:var(--gold-bright)">' + result.total + '</b>');
      renderBattleLog();
    }
  }, 50);
}

function parseAndRoll(formula) {
  var clean = formula.toLowerCase().replace(/\s/g, '');
  var match = clean.match(/(\d*)[kd](\d+)([\+\-]\d+)?/);
  if (!match) return null;
  var count = parseInt(match[1]) || 1;
  var sides = parseInt(match[2]);
  var mod = parseInt(match[3]) || 0;
  var rolls = [];
  for (var i = 0; i < count; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  var total = rolls.reduce(function(a, b) { return a + b; }, 0) + mod;
  return { count: count, sides: sides, mod: mod, rolls: rolls, total: total };
}

// ---------- MAPA HEX (canvas) ----------
function initMapCanvas() {
  var canvas = document.getElementById('battleMapCanvas');
  if (!canvas) return;
  var rect = canvas.parentElement.getBoundingClientRect();
  var width = Math.min(rect.width - 20, 500);
  canvas.width = width;
  canvas.height = width * 0.75;
  canvas.style.width = width + 'px';
  canvas.style.height = (width * 0.75) + 'px';
  
  canvas.addEventListener('mousedown', onMapMouseDown);
  canvas.addEventListener('mousemove', onMapMouseMove);
  canvas.addEventListener('mouseup', onMapMouseUp);
  canvas.addEventListener('mouseleave', onMapMouseUp);
  
  renderMap();
}

function toggleMapVisibility() {
  mapVisible = !mapVisible;
  var wrap = document.getElementById('battleMapWrap');
  var btn = document.getElementById('battleToggleMap');
  if (wrap) wrap.style.display = mapVisible ? 'block' : 'none';
  if (btn) btn.textContent = mapVisible ? 'Ukryj mapę' : 'Pokaż mapę';
  if (mapVisible) { renderMap(); renderTray(); }
  saveBattleState();
}

function renderMap() {
  var canvas = document.getElementById('battleMapCanvas');
  if (!canvas || !mapVisible) return;
  var ctx = canvas.getContext('2d');
  var w = canvas.width;
  var h = canvas.height;
  
  ctx.clearRect(0, 0, w, h);
  
  // Tło
  var grad = ctx.createRadialGradient(w/2, h/2, 10, w/2, h/2, w/2);
  grad.addColorStop(0, '#2a241a');
  grad.addColorStop(1, '#121009');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  
  // Hex
  var hexSize = Math.min(w, h) / 12;
  var cols = 9;
  var rows = 7;
  var hexW = hexSize * 1.732;
  var hexH = hexSize * 1.5;
  var offsetX = (w - (cols - 0.5) * hexW) / 2;
  var offsetY = (h - (rows - 0.5) * hexH) / 2;
  
  var positions = [];
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var x = offsetX + c * hexW + (r % 2) * hexW / 2;
      var y = offsetY + r * hexH * 0.75;
      positions.push({ x: x, y: y, col: c, row: r });
      
      var hexX = c + (r % 2) * 0.5;
      var hexY = r;
      var occupant = combatants.find(function(com) {
        return com.pos && com.pos.x === hexX && com.pos.y === hexY && com.hp > 0;
      });
      
      drawHex(ctx, x, y, hexSize * 0.85, 
        occupant ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
        occupant ? 'rgba(201,162,75,0.2)' : 'rgba(255,255,255,0.05)'
      );
      
      if (occupant) {
        var color = getCombatantColor(occupant);
        var radius = hexSize * 0.5;
        var grad2 = ctx.createRadialGradient(x - radius*0.2, y - radius*0.2, 2, x, y, radius);
        grad2.addColorStop(0, lightenColor(color, 30));
        grad2.addColorStop(1, color);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad2;
        ctx.fill();
        ctx.strokeStyle = selectedToken === occupant.id ? '#e9cd85' : 'rgba(255,255,255,0.3)';
        ctx.lineWidth = selectedToken === occupant.id ? 3 : 1.5;
        ctx.stroke();
        ctx.fillStyle = '#1b170f';
        ctx.font = (hexSize * 0.35) + 'px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(occupant.name.substring(0, 2).toUpperCase(), x, y + 1);
      }
    }
  }
  
  mapHexCache = { positions: positions, hexSize: hexSize };
}

function drawHex(ctx, x, y, size, fill, stroke) {
  ctx.beginPath();
  for (var i = 0; i < 6; i++) {
    var angle = Math.PI / 3 * i + Math.PI / 6;
    var px = x + size * Math.cos(angle);
    var py = y + size * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.5; ctx.stroke(); }
}

function lightenColor(color, amount) {
  var r = parseInt(color.slice(1,2), 16) * 17;
  var g = parseInt(color.slice(2,3), 16) * 17;
  var b = parseInt(color.slice(3,4), 16) * 17;
  if (color.length === 7) {
    r = parseInt(color.slice(1,3), 16);
    g = parseInt(color.slice(3,5), 16);
    b = parseInt(color.slice(5,7), 16);
  }
  r = Math.min(255, r + amount);
  g = Math.min(255, g + amount);
  b = Math.min(255, b + amount);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function renderTray() {
  var tray = document.getElementById('battleMapTray');
  if (!tray) return;
  var unplaced = combatants.filter(function(c) {
    return c.hp > 0 && (!c.pos || c.pos.x === undefined || c.pos.x === null);
  });
  if (unplaced.length === 0) {
    tray.innerHTML = '<span style="color:var(--ink-faint);font-size:0.7rem;font-style:italic;">Wszyscy na mapie</span>';
    return;
  }
  tray.innerHTML = unplaced.map(function(c) {
    var color = getCombatantColor(c);
    var isSelected = selectedToken === c.id;
    return '<div class="battle-tray-token ' + (isSelected ? 'selected' : '') + '" data-id="' + c.id + '" style="background:' + color + ';">' + c.name.substring(0,2).toUpperCase() + '</div>';
  }).join('');
  tray.querySelectorAll('.battle-tray-token').forEach(function(el) {
    el.addEventListener('click', function() {
      selectedToken = (selectedToken === this.dataset.id) ? null : this.dataset.id;
      renderMap();
    });
  });
}

// ---------- MAPA – EVENTY ----------
var isDragging = false;
var dragTokenId = null;
var mapHexCache = {};

function onMapMouseDown(e) {
  var canvas = document.getElementById('battleMapCanvas');
  if (!canvas) return;
  var rect = canvas.getBoundingClientRect();
  var scaleX = canvas.width / rect.width;
  var scaleY = canvas.height / rect.height;
  var mx = (e.clientX - rect.left) * scaleX;
  var my = (e.clientY - rect.top) * scaleY;
  
  var hit = findTokenAt(mx, my);
  if (hit) {
    isDragging = true;
    dragTokenId = hit.id;
    selectedToken = hit.id;
    renderMap();
    return;
  }
  
  if (selectedToken) {
    var hex = findHexAt(mx, my);
    if (hex) {
      var c = getCombatant(selectedToken);
      if (c) {
        var occ = combatants.find(function(com) {
          return com.pos && com.pos.x === hex.x && com.pos.y === hex.y && com.id !== selectedToken && com.hp > 0;
        });
        if (!occ) {
          if (!c.pos) c.pos = {};
          c.pos.x = hex.x;
          c.pos.y = hex.y;
          selectedToken = null;
          renderMap();
          saveBattleState();
        }
      }
    }
  }
}

function onMapMouseMove(e) {
  if (!isDragging || !dragTokenId) return;
  var canvas = document.getElementById('battleMapCanvas');
  if (!canvas) return;
  var rect = canvas.getBoundingClientRect();
  var scaleX = canvas.width / rect.width;
  var scaleY = canvas.height / rect.height;
  var mx = (e.clientX - rect.left) * scaleX;
  var my = (e.clientY - rect.top) * scaleY;
  
  var hex = findHexAt(mx, my);
  if (hex) {
    var c = getCombatant(dragTokenId);
    if (c) {
      var occ = combatants.find(function(com) {
        return com.pos && com.pos.x === hex.x && com.pos.y === hex.y && com.id !== dragTokenId && com.hp > 0;
      });
      if (!occ) {
        if (!c.pos) c.pos = {};
        c.pos.x = hex.x;
        c.pos.y = hex.y;
        renderMap();
      }
    }
  }
}

function onMapMouseUp(e) {
  if (isDragging) {
    isDragging = false;
    dragTokenId = null;
    saveBattleState();
    renderMap();
  }
}

function findTokenAt(mx, my) {
  var canvas = document.getElementById('battleMapCanvas');
  if (!canvas) return null;
  var hexSize = mapHexCache.hexSize || 20;
  var radius = hexSize * 0.5;
  var positions = mapHexCache.positions || [];
  for (var i = 0; i < positions.length; i++) {
    var pos = positions[i];
    var dx = mx - pos.x;
    var dy = my - pos.y;
    if (dx*dx + dy*dy < radius*radius) {
      var hexX = pos.col + (pos.row % 2) * 0.5;
      var hexY = pos.row;
      var occupant = combatants.find(function(c) {
        return c.pos && c.pos.x === hexX && c.pos.y === hexY && c.hp > 0;
      });
      if (occupant) return occupant;
    }
  }
  return null;
}

function findHexAt(mx, my) {
  var positions = mapHexCache.positions || [];
  var hexSize = mapHexCache.hexSize || 20;
  var radius = hexSize * 0.85;
  for (var i = 0; i < positions.length; i++) {
    var pos = positions[i];
    var dx = mx - pos.x;
    var dy = my - pos.y;
    if (dx*dx + dy*dy < radius*radius) {
      var hexX = pos.col + (pos.row % 2) * 0.5;
      var hexY = pos.row;
      return { x: hexX, y: hexY };
    }
  }
  return null;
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
    if (!name) { alert('Podaj nazwę!'); return; }
    combatants.push({
      id: newId(),
      name: name,
      init: parseInt(document.getElementById('bf-init').value) || 0,
      hp: parseInt(document.getElementById('bf-hp').value) || 10,
      maxHp: parseInt(document.getElementById('bf-hp').value) || 10,
      tempHp: 0,
      ac: parseInt(document.getElementById('bf-ac').value) || 10,
      role: document.getElementById('bf-role').value,
      avatar: document.getElementById('bf-avatar').value.trim() || '⚔️',
      conditions: [],
      conditionTimers: {},
      flags: { action: false, bonus: false, reaction: false, move: false },
      attacks: [],
      spells: [],
      pos: { x: null, y: null }
    });
    addBattleLog('➕ ' + name + ' dołącza do walki!');
    closeActionModal();
    renderBattle();
    saveBattleState();
    playSound('add');
  });
  document.getElementById('bf-cancel').addEventListener('click', closeActionModal);
}

function openAddFromPartyPopup() {
  if (typeof players === 'undefined' || !players || players.length === 0) {
    alert('Dodaj najpierw postacie do "Postaci"!');
    return;
  }
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  var listItems = players.map(function(p, i) {
    var initVal = Math.floor(Math.random() * 20) + 1;
    return '<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--hairline-soft);">' +
      '<input type="checkbox" class="bf-party-check" data-index="' + i + '" checked>' +
      '<span style="flex:1;font-family:var(--font-cinzel);font-size:0.85rem;color:var(--gold-bright);">' + p.name + '</span>' +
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
    if (checked.length === 0) { alert('Zaznacz co najmniej jedną postać!'); return; }
    checked.forEach(function(cb) {
      var idx = parseInt(cb.dataset.index);
      var player = players[idx];
      if (!player || player.hp <= 0) return;
      var exists = combatants.some(function(c) { return c.name === player.name && c.role === player.role; });
      if (exists) return;
      var initInput = document.querySelector('.bf-party-init[data-index="' + idx + '"]');
      var initVal = initInput ? parseInt(initInput.value) || 0 : 0;
      combatants.push({
        id: newId(),
        name: player.name,
        init: initVal,
        hp: player.hp,
        maxHp: player.maxHp,
        tempHp: 0,
        ac: player.ac || 10,
        role: player.role || 'Gracz',
        avatar: player.avatar || '🧙',
        conditions: [],
        conditionTimers: {},
        flags: { action: false, bonus: false, reaction: false, move: false },
        attacks: [],
        spells: player.spells || [],
        pos: { x: null, y: null }
      });
    });
    closeActionModal();
    renderBattle();
    saveBattleState();
    playSound('add');
  });
  document.getElementById('bf-party-cancel').addEventListener('click', closeActionModal);
}

function openAddMonsterModal() {
  if (typeof MONSTERS === 'undefined' || !MONSTERS || MONSTERS.length === 0) {
    alert('Bestiariusz jest pusty!');
    return;
  }
  var modal = document.getElementById('battleActionModal');
  var inner = document.getElementById('battleActionInner');
  if (!modal || !inner) return;
  
  var list = MONSTERS.slice(0, 25).map(function(m) {
    var crDisplay = Number.isInteger(m.cr) ? m.cr : m.cr.toFixed(1);
    return '<button class="battle-monster-btn" data-name="' + m.name.replace(/'/g, "\\'") + '" data-cr="' + m.cr + '" data-hp="' + (m.hp || 20) + '" data-ac="' + (m.ac || 10) + '" style="background:var(--panel);border:1px solid var(--hairline-soft);padding:8px 12px;cursor:pointer;text-align:left;color:inherit;font-family:inherit;transition:all 0.2s;clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px);width:100%;margin-bottom:4px;">' +
      '<div style="font-family:var(--font-cinzel);color:var(--gold-bright);font-size:0.85rem;">' + m.name + '</div>' +
      '<div style="font-size:0.7rem;color:var(--ink-dim);">CR ' + crDisplay + ' · HP ' + (m.hp || 20) + ' · KP ' + (m.ac || 10) + '</div>' +
    '</button>';
  }).join('');
  
  inner.innerHTML = `
    <div class="battle-modal-head"><h2>🐉 Dodaj potwora</h2></div>
    <div class="battle-modal-body">
      <div style="max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">${list}</div>
      <button class="battle-btn" id="monster-cancel" style="width:100%;justify-content:center;margin-top:10px;">Anuluj</button>
    </div>
  `;
  modal.classList.add('active');
  
  inner.querySelectorAll('.battle-monster-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var name = this.dataset.name;
      var hp = parseInt(this.dataset.hp) || 20;
      var ac = parseInt(this.dataset.ac) || 10;
      var cr = parseFloat(this.dataset.cr) || 1;
      var exists = combatants.some(function(c) { return c.name === name && c.role === 'Wróg'; });
      var finalName = name;
      if (exists) {
        var count = combatants.filter(function(c) { return c.name.startsWith(name); }).length + 1;
        finalName = name + ' ' + count;
      }
      var initVal = Math.floor(Math.random() * 20) + 1 + Math.floor(cr / 2);
      combatants.push({
        id: newId(),
        name: finalName,
        init: initVal,
        hp: hp,
        maxHp: hp,
        tempHp: 0,
        ac: ac,
        role: 'Wróg',
        avatar: '🐉',
        conditions: [],
        conditionTimers: {},
        flags: { action: false, bonus: false, reaction: false, move: false },
        attacks: [],
        spells: [],
        pos: { x: null, y: null }
      });
      addBattleLog('🐉 ' + finalName + ' dołącza do walki! (Inicjatywa: ' + initVal + ')');
      closeActionModal();
      renderBattle();
      saveBattleState();
      playSound('add');
    });
  });
  document.getElementById('monster-cancel').addEventListener('click', closeActionModal);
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
    return '<div class="battle-log-entry"><span class="rnd">R' + entry.round + '</span> ' + entry.msg + '</div>';
  }).join('');
}

// ---------- USUWANIE ----------
function removeCombatantById(id) {
  combatants = combatants.filter(function(c) { return c.id !== id; });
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
  } catch(e) {}
}

function loadBattleState() {
  try {
    var raw = localStorage.getItem('crux_battle_state');
    if (!raw) return false;
    var data = JSON.parse(raw);
    combatants = data.combatants || [];
    currentTurn = data.currentTurn || 0;
    round = data.round || 1;
    combatStarted = data.combatStarted || false;
    battleLog = data.battleLog || [];
    viewMode = data.viewMode || 'gm';
    controlledCharacterId = data.controlledCharacterId || null;
    uidCounter = data.uidCounter || 1;
    return true;
  } catch(e) { return false; }
}

// ====== AKTUALIZACJA BADGE'A MAPY ======
function updateMapBadge() {
    var badge = document.getElementById('battlemapBadge');
    if (!badge) return;
    var count = 0;
    if (typeof combatants !== 'undefined') {
        count = combatants.filter(function(c) { return c.hp > 0 && c.pos && c.pos.q !== null && c.pos.q !== undefined; }).length;
    }
    badge.textContent = count + ' żetonów' + (count !== 1 ? 'ów' : '');
}

// Wywołaj przy renderowaniu
var originalRenderBattle = renderBattle;
renderBattle = function() {
    if (typeof originalRenderBattle === 'function') originalRenderBattle();
    updateMapBadge();
    if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) {
        BATTLEMAP.render();
    }
};

// ---------- EKSPORT ----------
window.updateMapBadge = updateMapBadge;
window.initBattleUI = initBattleUI;
window.renderBattle = renderBattle;
window.addBattleLog = addBattleLog;
window.getCombatant = getCombatant;
window.applyDamage = applyDamage;
window.applyHeal = applyHeal;
window.removeCombatantById = removeCombatantById;
window.playSound = playSound;
window.toggleViewMode = toggleViewMode;

// ---------- AUTO-START ----------
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    initBattleUI();
  });
} else {
  initBattleUI();
}