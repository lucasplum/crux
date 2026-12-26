// ============================================================
//  PLAYER VIEW - wysyła na ekran graczy (gracze.html) to, co wolno im widzieć
//  Ta sama przeglądarka, drugie okno: BroadcastChannel, bez serwera.
// ============================================================
var PLAYER_CHANNEL = 'crux-player-view';
var playerChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(PLAYER_CHANNEL) : null;
var playerViewTimer = null;
var playerViewWatched = false; // wysyłamy dopiero, gdy jakiś ekran się zgłosi

// Bez PW, KP i statystyk wrogów, bez ukrytych przeciwników i dziennika MG
function buildPlayerView() {
  var active = combatStarted ? combatants[currentTurn] : null;
  return {
    started: combatStarted,
    round: round,
    turnId: active && !active.hidden ? active.id : null,
    turnHidden: !!(active && active.hidden),
    combatants: combatants.filter(function(c) { return !c.hidden; }).map(function(c) {
      var hero = isHero(c);
      var view = {
        id: c.id, name: c.name, role: c.role, avatar: c.avatar, img: c.img || '',
        size: c.size || 1, aura: c.aura || 0, elevation: c.elevation || 0,
        pos: c.pos && c.pos.q !== null && c.pos.q !== undefined ? { q: c.pos.q, r: c.pos.r } : null,
        alive: c.hp > 0,
        status: !hero && c.hp <= 0 ? 'Pokonany' : getHPStatus(c),
        conditions: (c.conditions || []).map(function(name) { return { name: name, icon: getStateEmoji(name) }; })
      };
      if (hero) { view.hp = c.hp; view.maxHp = c.maxHp; view.tempHp = c.tempHp || 0; }
      return view;
    }),
    areas: typeof BATTLEMAP !== 'undefined' ? BATTLEMAP.areas : [],
    drawings: typeof BATTLEMAP !== 'undefined' ? BATTLEMAP.drawings : []
  };
}

function publishPlayerView() {
  if (!playerChannel || !playerViewWatched) return;
  clearTimeout(playerViewTimer);
  playerViewTimer = setTimeout(function() {
    playerChannel.postMessage({ type: 'state', state: JSON.parse(JSON.stringify(buildPlayerView())) });
  }, 40);
}

function openPlayerScreen() {
  if (!playerChannel) {
    if (typeof showToast === 'function') showToast('Ta przeglądarka nie obsługuje ekranu dla graczy.', 'warn');
    return;
  }
  playerViewWatched = true;
  var win = window.open('gracze.html', 'crux-gracze');
  if (!win && typeof showToast === 'function') showToast('Przeglądarka zablokowała nowe okno. Zezwól na wyskakujące okna dla tej strony.', 'warn');
  publishPlayerView();
}

if (playerChannel) {
  playerChannel.onmessage = function(e) {
    if (!e.data || e.data.type !== 'hello') return;
    playerViewWatched = true;
    publishPlayerView();
  };
  // Otwarty ekran graczy zgłosi się ponownie po odświeżeniu strony MG
  playerChannel.postMessage({ type: 'gm-ready' });
}

window.openPlayerScreen = openPlayerScreen;
window.publishPlayerView = publishPlayerView;
