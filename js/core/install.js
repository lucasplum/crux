// ============================================================
//  INSTALL - praca offline (sw.js) i przycisk instalacji
// ============================================================
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('sw.js').catch(function(err) { console.warn('Tryb offline niedostępny:', err); });
  });
}

var installPrompt = null;

window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  installPrompt = e;
  var btn = document.getElementById('installBtn');
  if (btn) btn.hidden = false;
});

window.addEventListener('appinstalled', function() {
  installPrompt = null;
  var btn = document.getElementById('installBtn');
  if (btn) btn.hidden = true;
  // Prosimy przeglądarkę, żeby nie usuwała zapisów, gdy brakuje miejsca
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
});

function installApp() {
  if (!installPrompt) return;
  installPrompt.prompt();
  installPrompt = null;
  document.getElementById('installBtn').hidden = true;
}
