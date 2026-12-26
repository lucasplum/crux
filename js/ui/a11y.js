// ============================================================
//  A11Y - etykiety pól, nazwy przycisków z samą ikoną, okna dialogowe
//  i obsługa list rozwijanych (.grimoire-select) z klawiatury.
//  Działa też dla elementów dorysowywanych później przez moduły.
// ============================================================
(function() {
  var DIALOGS = '.popup-overlay, .battle-modal, .grimoire-modal, .battlemap-modal-backdrop, ' +
    '.character-detail-overlay, .monster-detail-overlay, .crux-confirm-overlay';
  var FIELDS = 'input:not([type="hidden"]), select, textarea';
  var nextId = 0;

  function idOf(el) {
    if (!el.id) el.id = 'a11y-' + (++nextId);
    return el.id;
  }

  function linkLabels() {
    document.querySelectorAll('label:not([for]):not([data-a11y])').forEach(function(label) {
      label.dataset.a11y = '1';
      if (label.querySelector(FIELDS)) return;
      var box = label.parentElement;
      var select = box.querySelector('.grimoire-select');
      if (select) {
        select.dataset.labelId = idOf(label);
        return;
      }
      var field = label.nextElementSibling;
      if (field && !field.matches(FIELDS)) field = field.querySelector(FIELDS);
      if (field) label.htmlFor = idOf(field);
    });
    document.querySelectorAll('input:not([aria-label]), select:not([aria-label]), textarea:not([aria-label])').forEach(function(field) {
      if (field.labels && field.labels.length) return;
      var name = field.title || field.placeholder;
      if (name) field.setAttribute('aria-label', name);
    });
  }

  // Przycisk "✕" lub "▲" czytnik odczytuje jako znak, więc nazwę bierzemy z title
  function nameIconButtons() {
    document.querySelectorAll('button:not([aria-label])').forEach(function(btn) {
      var text = btn.textContent.trim();
      if (/[\p{L}\p{N}]/u.test(text)) return;
      if (btn.title) btn.setAttribute('aria-label', btn.title);
      else if (text === '✕' || text === '×') btn.setAttribute('aria-label', 'Zamknij');
    });
  }

  function markDialogs() {
    document.querySelectorAll(DIALOGS).forEach(function(box) {
      if (!box.hasAttribute('role')) {
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
      }
      var title = box.querySelector('.popup-title, .modal-title, h2, h3');
      if (title && box.getAttribute('aria-labelledby') !== title.id) box.setAttribute('aria-labelledby', idOf(title));
    });
  }

  function markSelects() {
    document.querySelectorAll('.grimoire-select').forEach(function(select) {
      var trigger = select.querySelector('.select-trigger');
      var list = select.querySelector('.select-options');
      if (!trigger || !list) return;
      if (trigger.getAttribute('role') !== 'combobox') {
        trigger.setAttribute('role', 'combobox');
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-controls', idOf(list));
        trigger.tabIndex = 0;
        list.setAttribute('role', 'listbox');
        if (select.dataset.labelId) {
          trigger.setAttribute('aria-labelledby', select.dataset.labelId + ' ' + idOf(trigger.querySelector('.trigger-content')));
          list.setAttribute('aria-labelledby', select.dataset.labelId);
        }
      }
      trigger.setAttribute('aria-expanded', String(select.classList.contains('open')));
      list.querySelectorAll('.option').forEach(function(opt) {
        opt.setAttribute('role', 'option');
        opt.tabIndex = -1;
        opt.setAttribute('aria-selected', String(opt.classList.contains('selected')));
      });
    });
  }

  function refresh() {
    linkLabels();
    nameIconButtons();
    markDialogs();
    markSelects();
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function() { pending = null; refresh(); }, 60);
  }

  function onSelectKey(e) {
    var select = e.target.closest && e.target.closest('.grimoire-select');
    if (!select) return;
    var trigger = select.querySelector('.select-trigger');
    var options = Array.prototype.slice.call(select.querySelectorAll('.option'));
    var at = options.indexOf(e.target);
    var key = e.key, move = null;

    if (e.target === trigger) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].indexOf(key) === -1) return;
      if (!select.classList.contains('open')) trigger.click();
      move = select.querySelector('.option.selected') || options[0];
    } else if (at > -1) {
      if (key === 'ArrowDown') move = options[Math.min(at + 1, options.length - 1)];
      else if (key === 'ArrowUp') move = options[Math.max(at - 1, 0)];
      else if (key === 'Home') move = options[0];
      else if (key === 'End') move = options[options.length - 1];
      else if (key === 'Enter' || key === ' ') { options[at].click(); move = trigger; }
      else if (key === 'Escape') { trigger.click(); move = trigger; }
      else if (key === 'Tab') { trigger.click(); return; }
      else return;
    } else return;

    e.preventDefault();
    e.stopPropagation();
    if (move) move.focus();
  }

  document.addEventListener('DOMContentLoaded', function() {
    refresh();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(schedule).observe(document.querySelector('.app') || document.body,
      { attributes: true, attributeFilter: ['class'], subtree: true });
    document.addEventListener('keydown', onSelectKey, true);
  });
})();
