// ============================================================
//  DICE - uniwersalny rzut kośćmi (notacja PL: 2k6+3 lub EN: 2d6+3)
//  Animację rysuje js/core/dice-3d.js
// ============================================================
function rollDice(sides) {
  return Math.floor(Math.random() * sides) + 1;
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
  if (!d || !d.sides) return null;
  var rolls = [];
  var total = d.mod;
  for (var i = 0; i < d.count; i++) {
    var x = rollDice(d.sides);
    rolls.push(x);
    total += x;
  }
  var label = d.count + 'k' + d.sides + (d.mod ? (d.mod > 0 ? '+' + d.mod : d.mod) : '');
  return { label: label, rolls: rolls, sides: d.sides, mod: d.mod, total: total };
}

// k20 z przewagą (advantage = true) lub utrudnieniem
function rollTwoD20(advantage) {
  var rolls = [rollDice(20), rollDice(20)];
  var total = advantage ? Math.max(rolls[0], rolls[1]) : Math.min(rolls[0], rolls[1]);
  return {
    label: advantage ? 'Przewaga' : 'Utrudnienie',
    rolls: rolls, sides: 20, mod: 0, total: total, dropped: [rolls[0] === total ? 1 : 0]
  };
}

// Pokazuje kości, Promise kończy się po zamknięciu animacji
function animateRoll(result) {
  return DICE3D.show(result.label, result.total, result);
}

window.rollDice = rollDice;
window.rollNotation = rollNotation;
window.rollTwoD20 = rollTwoD20;
window.animateRoll = animateRoll;
