// ============================================================
//  AUDIO - syntezowane dźwięki (WebAudio, jeden wspólny kontekst)
// ============================================================

var audioCtx = null;

var isSoundMuted = false;
try {
  isSoundMuted = localStorage.getItem('crux_sound_muted') === 'true';
} catch (e) {}

function toggleSound() {
  isSoundMuted = !isSoundMuted;
  try {
    localStorage.setItem('crux_sound_muted', isSoundMuted);
  } catch (e) {}
  updateSoundButton();
  return isSoundMuted;
}

function updateSoundButton() {
  var btn = document.getElementById('soundToggleBtn');
  if (btn) {
    btn.textContent = isSoundMuted ? '🔇' : '🔊';
    btn.title = isSoundMuted ? 'Dźwięk wyciszony (kliknij, aby włączyć)' : 'Dźwięk włączony (kliknij, aby wyciszyć)';
    btn.classList.toggle('muted', isSoundMuted);
  }
}

document.addEventListener('DOMContentLoaded', updateSoundButton);

function initAudio() {
  if (isSoundMuted) return null;
  if (!audioCtx) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch (e) { audioCtx = null; }
  }
  // Przeglądarka może wstrzymać kontekst (polityka autoplay) - wznow przy odgrywaniu
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(function() {});
  }
  return audioCtx;
}

// Kontekst wznowiony dopiero po geście użytkownika (wymóg przeglądarek)
document.addEventListener('pointerdown', function() { if (!isSoundMuted) initAudio(); }, { once: true });

function playSound(type) {
  if (isSoundMuted) return;
  try {
    var ctx = initAudio();
    if (!ctx) return;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    var now = ctx.currentTime;

    switch (type) {
      case 'hit':
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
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
      case 'crit':
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now); osc.stop(now + 0.15);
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
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now); osc.stop(now + 0.5);
        break;
      case 'turn':
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(700, now + 0.04);
        osc.frequency.setValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
        break;
      case 'add':
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now); osc.stop(now + 0.08);
        break;
      case 'dice':
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.setValueAtTime(400, now + 0.03);
        osc.frequency.setValueAtTime(500, now + 0.06);
        osc.frequency.setValueAtTime(600, now + 0.09);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
        break;
      case 'state':
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(700, now + 0.05);
        osc.frequency.setValueAtTime(600, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
        break;
    }
  } catch (e) { /* dźwięk jest opcjonalny - błędy ignorujemy */ }
}

window.playSound = playSound;
window.initAudio = initAudio;
window.toggleSound = toggleSound;
window.updateSoundButton = updateSoundButton;
