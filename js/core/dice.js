// ============================================================
//  DICE - uniwersalny rzut kośćmi (notacja PL: 2k6+3 lub EN: 2d6+3)
// ============================================================
var diceHistory = [];

function rollDice(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

// ---------- ANIMOWANA KOŚĆ 3D (rzut, obrót w przestrzeni → wynik) ----------
function animateDie(label, finalText) {
  return new Promise(function(resolve) {
    var old = document.getElementById('diceAnimOverlay');
    if (old) old.remove();

    var overlay = document.createElement('div');
    overlay.id = 'diceAnimOverlay';
    overlay.className = 'dice-3d-overlay';

    var isCrit = (String(finalText) === '20');
    var isFumble = (String(finalText) === '1');
    var critClass = isCrit ? 'is-crit' : (isFumble ? 'is-fumble' : '');

    overlay.innerHTML = `
      <div class="dice-3d-stage">
        <div class="dice-3d-shadow"></div>
        <div class="dice-3d-cube tumbling ${critClass}">
          <div class="dice-face face-front"><span class="dice-num">?</span></div>
          <div class="dice-face face-back"><span class="dice-num">1</span></div>
          <div class="dice-face face-right"><span class="dice-num">6</span></div>
          <div class="dice-face face-left"><span class="dice-num">8</span></div>
          <div class="dice-face face-top"><span class="dice-num">12</span></div>
          <div class="dice-face face-bottom"><span class="dice-num">20</span></div>
        </div>
        <div class="dice-3d-tag">
          <span class="dice-tag-label">${escapeHtml(label)}</span>
          <span class="dice-tag-status">Rzut kośćmi w toku...</span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    var cube = overlay.querySelector('.dice-3d-cube');
    var frontNum = overlay.querySelector('.face-front .dice-num');
    var tagStatus = overlay.querySelector('.dice-tag-status');
    var allNums = overlay.querySelectorAll('.dice-num');

    var scramble = setInterval(function() {
      allNums.forEach(function(el) {
        el.textContent = Math.floor(Math.random() * 20) + 1;
      });
    }, 60);

    setTimeout(function() {
      clearInterval(scramble);
      cube.classList.remove('tumbling');
      cube.classList.add('settle');
      frontNum.textContent = finalText;

      if (isCrit) {
        tagStatus.textContent = '🌟 KRYTYCZNY SUKCES (20)!';
      } else if (isFumble) {
        tagStatus.textContent = '💀 PECH / PUDŁO (1)!';
      } else {
        tagStatus.textContent = 'Wynik: ' + finalText;
      }

      if (typeof playSound === 'function') playSound('dice');
      setTimeout(function() {
        overlay.classList.add('fade-out');
        setTimeout(function() {
          overlay.remove();
          resolve();
        }, 280);
      }, 900);
    }, 850);
  });
}

// Parsuje "2k8+3", "1d20-2", "k20", "4d6" -> { count, sides, mod } | null
function parseDiceNotation(str) {
  var m = String(str || '').trim().match(/^(\d*)\s*[kd]\s*(\d+)\s*([+-]\s*\d+)?$/i);
  if (!m) return null;
  return {
    count: Math.min(parseInt(m[1] || '1') || 1, 100),
    sides: Math.min(parseInt(m[2]), 1000),
    mod: m[3] ? parseInt(m[3].replace(/\s/g, '')) : 0
  };
}

function rollNotation(str) {
  var d = parseDiceNotation(str);
  if (!d) return null;
  var rolls = [];
  var total = d.mod;
  for (var i = 0; i < d.count; i++) {
    var x = rollDice(d.sides);
    rolls.push(x);
    total += x;
  }
  var label = d.count + 'k' + d.sides + (d.mod ? (d.mod > 0 ? '+' + d.mod : d.mod) : '');
  return { label: label, rolls: rolls, mod: d.mod, total: total };
}

function recordRoll(text) {
  diceHistory.unshift(text);
  if (diceHistory.length > 10) diceHistory.pop();
}

function renderDiceHistory() {
  var el = document.getElementById('diceHistory');
  if (!el) return;
  el.innerHTML = diceHistory.length === 0
    ? '<span style="color:var(--ink-faint);">Brak rzutów</span>'
    : diceHistory.map(function(h) { return '<span>' + escapeHtml(h) + '</span>'; }).join('');
}

function showDiceResult(big, desc) {
  var resultEl = document.getElementById('diceResult');
  var descEl = document.getElementById('diceDesc');
  if (resultEl) resultEl.textContent = big;
  if (descEl) descEl.textContent = desc;
  recordRoll(desc);
  renderDiceHistory();
}

function openDice() {
  var existing = document.getElementById('dicePopup');
  if (existing) existing.remove();
  var popup = document.createElement('div');
  popup.className = 'popup-overlay';
  popup.id = 'dicePopup';
  popup.style.display = 'flex';
  popup.innerHTML = '<div class="popup-content dice-popup-content">' +
    '<div class="popup-title">🎲 Rzut kośćmi</div>' +
    '<div class="dice-result" id="diceResult">🎲</div>' +
    '<div class="dice-desc" id="diceDesc">Wybierz kość lub wpisz własną</div>' +
    '<div class="dice-btns">' +
      '<button onclick="rollAndShow(4)">k4</button>' +
      '<button onclick="rollAndShow(6)">k6</button>' +
      '<button onclick="rollAndShow(8)">k8</button>' +
      '<button onclick="rollAndShow(10)">k10</button>' +
      '<button onclick="rollAndShow(12)">k12</button>' +
      '<button class="d20" onclick="rollAndShow(20)">k20</button>' +
      '<button onclick="rollAndShow(100)">k100</button>' +
    '</div>' +
    '<div class="dice-btns">' +
      '<button onclick="rollAdvantage()">⚡ Przewaga</button>' +
      '<button onclick="rollDisadvantage()">🔻 Utrudnienie</button>' +
    '</div>' +
    '<div class="dice-custom">' +
      '<input type="text" id="customDice" placeholder="np. 2k6+3" onkeydown="if(event.key===\'Enter\')rollCustom()">' +
      '<button onclick="rollCustom()">Rzuć</button>' +
    '</div>' +
    '<div class="dice-history" id="diceHistory" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:10px;font-size:0.62rem;color:var(--ink-dim);font-family:var(--font-mono);"></div>' +
    '<button class="popup-close" onclick="closeDicePopup()">✕ Zamknij</button>' +
  '</div>';
  document.body.appendChild(popup);
  popup.addEventListener('mousedown', function(e) {
    if (e.target === popup) closeDicePopup();
  });
  renderDiceHistory();
}

function closeDicePopup() {
  var p = document.getElementById('dicePopup');
  if (p) p.remove();
}

// Rzut z animacją kości, potem wynik w popupie
function rollAndShowAnimated(big, desc) {
  var m = desc.match(/→ (-?\d+)$/);
  var final = m ? m[1] : big;
  var label = desc.split('→')[0].replace('🎲 ', '').trim();
  return animateDie(label, final).then(function() { showDiceResult(big, desc); });
}

function rollAndShow(sides) {
  var r = rollNotation('1k' + sides);
  if (r) rollAndShowAnimated(r.total, '🎲 ' + r.label + ' → ' + r.rolls.join(', ') + ' = ' + r.total);
}

function rollAdvantage() {
  var r1 = rollDice(20);
  var r2 = rollDice(20);
  var best = Math.max(r1, r2);
  rollAndShowAnimated(best, '🎲 Przewaga: ' + r1 + ' / ' + r2 + ' → ' + best);
}

function rollDisadvantage() {
  var r1 = rollDice(20);
  var r2 = rollDice(20);
  var worst = Math.min(r1, r2);
  rollAndShowAnimated(worst, '🎲 Utrudnienie: ' + r1 + ' / ' + r2 + ' → ' + worst);
}

function rollCustom() {
  var input = document.getElementById('customDice');
  if (!input) return;
  var r = rollNotation(input.value);
  if (r) {
    var modStr = r.mod ? (r.mod > 0 ? ' + ' + r.mod : ' − ' + Math.abs(r.mod)) : '';
    rollAndShowAnimated(r.total, '🎲 ' + r.label + ' → ' + r.rolls.join(' + ') + modStr + ' = ' + r.total);
  } else {
    var descEl = document.getElementById('diceDesc');
    if (descEl) descEl.textContent = '❌ Użyj formatu: 2k6+3, k20, 4d8';
  }
}

window.openDice = openDice;
window.closeDicePopup = closeDicePopup;
window.rollAndShow = rollAndShow;
window.rollAdvantage = rollAdvantage;
window.rollDisadvantage = rollDisadvantage;
window.rollCustom = rollCustom;
window.rollDice = rollDice;
window.rollNotation = rollNotation;
