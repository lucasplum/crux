// ============================================================
//  MONSTER API - lista potworów z D&D 5e API
// ============================================================
var MONSTER_API = {
  apiUrl: 'https://www.dnd5eapi.co/api/2014/monsters',
  monsterList: [],
  isLoading: false
};

function fetchMonsterList(callback) {
  if (MONSTER_API.monsterList.length > 0) {
    if (callback) callback(MONSTER_API.monsterList);
    return;
  }
  if (MONSTER_API.isLoading) {
    setTimeout(function() { fetchMonsterList(callback); }, 200);
    return;
  }
  MONSTER_API.isLoading = true;
  fetch(MONSTER_API.apiUrl)
    .then(function(response) {
      if (!response.ok) throw new Error('Błąd pobierania listy potworów');
      return response.json();
    })
    .then(function(data) {
      MONSTER_API.monsterList = data.results || [];
      MONSTER_API.isLoading = false;
      if (callback) callback(MONSTER_API.monsterList);
    })
    .catch(function(error) {
      console.error('Błąd pobierania listy potworów:', error);
      MONSTER_API.isLoading = false;
      if (callback) callback([]);
    });
}

window.MONSTER_API = MONSTER_API;
window.fetchMonsterList = fetchMonsterList;