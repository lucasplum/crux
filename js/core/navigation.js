// ============================================================
//  NAVIGATION - zakładki + hash-routing (#combat, #monsters...)
// ============================================================

var navigationInitialized = false;

function switchTab(targetTab) {
    if (!targetTab) return;

    document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach(function(b) {
        b.classList.toggle('active', b.dataset.tab === targetTab);
        if (b.dataset.tab === targetTab) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
    });

    document.querySelectorAll('.tab-section').forEach(function(section) {
        var isActive = section.dataset.tab === targetTab;
        section.classList.toggle('active', isActive);
        section.style.display = isActive ? 'block' : 'none';
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Odśwież canvasy i stany modułów po przejściu (ukryte sekcje mogły ulec zmianie)
    if (targetTab === 'spells') {
        setTimeout(function() {
            if (typeof renderSizeCanvas === 'function') renderSizeCanvas();
            if (typeof renderSpellCanvas === 'function') renderSpellCanvas();
        }, 100);
    }
    if (targetTab === 'players') {
        if (typeof syncToCombat === 'function') syncToCombat();
        if (typeof renderPlayers === 'function') renderPlayers();
    }
    if (targetTab === 'combat') {
        if (typeof renderBattle === 'function') renderBattle();
        setTimeout(function() {
            if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) BATTLEMAP.render();
        }, 100);
    }
    if (targetTab === 'battlemap') {
        setTimeout(function() {
            if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) BATTLEMAP.render();
        }, 100);
    }
}

function initNavigation() {
    if (navigationInitialized) return;
    navigationInitialized = true;

    document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var targetTab = btn.dataset.tab;
            if (history.replaceState) history.replaceState(null, '', '#' + targetTab);
            switchTab(targetTab);
        });
    });

    // Zakładka z hasha URL (np. index.html#combat), domyślnie pierwsza
    var validTabs = Array.prototype.map.call(document.querySelectorAll('.tab-section'), function(s) { return s.dataset.tab; });
    var hashTab = (location.hash || '').replace('#', '');
    switchTab(validTabs.indexOf(hashTab) > -1 ? hashTab : validTabs[0]);
}
