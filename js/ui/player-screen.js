// ============================================================
//  PLAYER SCREEN - druga strona ekranu dla graczy (gracze.html)
//  Tylko wyświetla stan przysłany z okna MG. Niczego nie zapisuje.
// ============================================================
var combatants = [];
var conditionIcons = {};
var view = null;

function getStateEmoji(name) { return conditionIcons[name] || '⚡'; }

function showView(state) {
  view = state;
  conditionIcons = {};
  state.combatants.forEach(function(c) { c.conditions.forEach(function(x) { conditionIcons[x.name] = x.icon; }); });
  // Mapa rysuje pasek PW tylko przy maxHp > 0, a wrogowie nie mają tu żadnych PW
  combatants = state.combatants.map(function(c) {
    return Object.assign({}, c, { hp: c.maxHp ? c.hp : (c.alive ? 1 : 0), maxHp: c.maxHp || 0, conditions: c.conditions.map(function(x) { return x.name; }) });
  });
  BATTLEMAP.areas = state.areas;
  BATTLEMAP.drawings = state.drawings;
  renderView();
}

function renderView() {
  if (!view) return;
  var active = view.combatants.find(function(c) { return c.id === view.turnId; });
  document.getElementById('pvRound').textContent = view.started ? 'Runda ' + view.round : '⬡ CRUX';
  document.getElementById('pvTurn').textContent = !view.started ? (view.combatants.length ? 'Szykujcie się do walki' : 'Chwila spokoju')
    : active ? 'Tura: ' + active.name : view.turnHidden ? 'Coś się porusza w ciemności…' : '';

  document.getElementById('pvList').innerHTML = view.combatants.map(function(c) {
    var pct = c.maxHp ? Math.max(0, Math.min(100, c.hp / c.maxHp * 100)) : 0;
    return '<li class="pv-row ' + (c.maxHp ? 'hero' : 'enemy') + (c.id === view.turnId ? ' active' : '') + (c.alive ? '' : ' down') + '">' +
      '<span class="pv-avatar" aria-hidden="true">' + escapeHtml(c.avatar) + '</span>' +
      '<div class="pv-info"><div class="pv-name">' + escapeHtml(c.name) + '</div>' +
      '<div class="pv-state">' + (c.maxHp ? c.hp + '/' + c.maxHp + ' PW' + (c.tempHp ? ' (+' + c.tempHp + ')' : '') : escapeHtml(c.status)) + '</div>' +
      (c.maxHp ? '<div class="pv-bar"><i style="width:' + pct + '%" class="' + (pct <= 25 ? 'bad' : pct <= 50 ? 'warn' : '') + '"></i></div>' : '') +
      (c.conditions.length ? '<div class="pv-conds">' + c.conditions.map(function(x) { return '<span>' + escapeHtml(x.icon + ' ' + x.name) + '</span>'; }).join('') + '</div>' : '') +
      '</div></li>';
  }).join('');

  var hasMap = view.areas.length > 0 || view.drawings.length > 0 || view.combatants.some(function(c) { return c.pos; });
  document.getElementById('pvMain').classList.toggle('no-map', !hasMap);
  if (hasMap) renderMap();
  var row = document.querySelector('.pv-row.active');
  if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
}

// Cała mapa wpasowana w ekran
function renderMap() {
  var frame = document.getElementById('battlemapFrame');
  var size = BATTLEMAP.HEX_SIZE;
  var w = size * 1.5 * (BATTLEMAP.HEX_COLS - 1) + size * 2 + 8;
  var h = size * Math.sqrt(3) * (BATTLEMAP.HEX_ROWS + 0.5) + 8;
  var zoom = Math.min(frame.clientWidth / w, frame.clientHeight / h);
  BATTLEMAP.zoom = zoom;
  BATTLEMAP.panX = (frame.clientWidth - w * zoom) / 2;
  BATTLEMAP.panY = (frame.clientHeight - h * zoom) / 2;
  BATTLEMAP.render();
  document.querySelectorAll('.battlemap-token-group').forEach(function(t) {
    t.classList.toggle('selected', t.dataset.id === view.turnId);
  });
}

var channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('crux-player-view') : null;
if (channel) {
  channel.onmessage = function(e) {
    if (e.data && e.data.type === 'gm-ready') channel.postMessage({ type: 'hello' });
    if (e.data && e.data.type === 'state') showView(e.data.state);
  };
  channel.postMessage({ type: 'hello' });
}
setTimeout(function() {
  if (!view) document.getElementById('pvTurn').textContent = 'Otwórz CRUX w tej samej przeglądarce i kliknij „📺 Gracze” w Potyczce.';
}, 3000);

var resizeTimer = null;
window.addEventListener('resize', function() { clearTimeout(resizeTimer); resizeTimer = setTimeout(renderView, 120); });
document.getElementById('pvFull').addEventListener('click', function() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
});
