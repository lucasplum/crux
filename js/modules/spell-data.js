// ============================================================
//  SPELL DATA - współdzielony loader czarów (jeden fetch na plik)
//  Używany przez grimoire.js (Księga) i spells.js (Obszary).
// ============================================================
var SpellData = {
  spells: [],      // surowe rekordy z data/spells/level-*.json (deduplikowane)
  ready: false,
  _loading: false,
  _callbacks: [],

  load: function(callback) {
    if (this.ready) {
      if (callback) callback(this.spells);
      return;
    }
    if (callback) this._callbacks.push(callback);
    if (this._loading) return;
    this._loading = true;

    var self = this;
    var levels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    var loaded = 0;
    var results = [];

    levels.forEach(function(level) {
      fetch('data/spells/level-' + level + '.json')
        .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function(data) {
          if (Array.isArray(data)) results = results.concat(data);
        })
        .catch(function() { /* brak pliku poziomu - pomijamy */ })
        .then(function() {
          loaded++;
          if (loaded < levels.length) return;
          self.spells = SpellData.dedupe(results);
          self.ready = true;
          self._loading = false;
          self._callbacks.forEach(function(cb) { cb(self.spells); });
          self._callbacks = [];
        });
    });
  },

  // Duplikaty po nazwie EN (albo PL, gdy brak EN); zachowuje rekord z dłuższym opisem
  dedupe: function(list) {
    var best = {};
    var order = [];
    list.forEach(function(s) {
      var key = (s.name_en || s.name_pl || '').toLowerCase();
      if (!best[key]) {
        best[key] = s;
        order.push(key);
      } else {
        var cur = best[key];
        if ((s.desc_pl || '').length > (cur.desc_pl || '').length) best[key] = s;
      }
    });
    var out = order.map(function(k) { return best[k]; });
    out.sort(function(a, b) {
      return (a.name_pl || '').localeCompare(b.name_pl || '', 'pl');
    });
    return out;
  }
};

window.SpellData = SpellData;
