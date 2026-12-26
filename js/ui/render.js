// ============================================================
//  RENDER / VIEWPORT HELPERS
// ============================================================
var canvasState = {
  size: { zoom: 1, panX: 0, panY: 0 },
  spell: { zoom: 1, panX: 0, panY: 0 }
};

var canvasDimensions = {
  size: { width: 0, height: 0, zoom: 1 },
  spell: { width: 0, height: 0, zoom: 1 }
};

function getCanvasDPR() {
  // Zawsze świeża wartość - page-zoom i przenoszenie okna między ekranami
  // zmieniają devicePixelRatio, a stary cache psuł wtedy renderowanie.
  return Math.min(window.devicePixelRatio || 1, 2);
}

function isMobile() {
  return window.innerWidth <= 768 || 'ontouchstart' in window;
}

function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function getCanvasDimensions(type) {
  var container = document.getElementById(type + 'CanvasContainer');
  if (!container) return { width: 0, height: 0, baseW: 0, baseH: 0, dpr: 1 };

  // clientWidth/Height = wnętrze bez ramki. offsetWidth (z ramką 2px)
  // wpisywany z powrotem w canvas dawał wzrost +2px przy KAŻDYM renderze.
  var dpr = getCanvasDPR();
  var baseW = container.clientWidth;
  var baseH = Math.max(280, container.clientHeight || 300);

  canvasDimensions[type].width = baseW;
  canvasDimensions[type].height = baseH;
  canvasDimensions[type].zoom = canvasState[type].zoom;

  return { width: baseW, height: baseH, baseW: baseW, baseH: baseH, dpr: dpr };
}

function clampPan(type) {
  var state = canvasState[type];
  var maxPan = Math.max(800, 400 * state.zoom);
  state.panX = Math.max(-maxPan, Math.min(maxPan, state.panX));
  state.panY = Math.max(-maxPan, Math.min(maxPan, state.panY));
}

function zoomCanvas(type, direction) {
  var state = canvasState[type];
  state.zoom = direction > 0 ? Math.min(3, state.zoom + 0.25) : Math.max(0.5, state.zoom - 0.25);
  clampPan(type);
  
  var zd = document.getElementById(type + 'ZoomLevel');
  if (zd) zd.textContent = Math.round(state.zoom * 100) + '%';
  
  canvasDimensions[type].zoom = state.zoom;
  
  if (type === 'size' && typeof renderSizeCanvas === 'function') renderSizeCanvas();
  else if (type === 'spell' && typeof renderSpellCanvas === 'function') renderSpellCanvas();
}

function resetCanvas(type) {
  var state = canvasState[type];
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  canvasDimensions[type].zoom = 1;
  
  var zd = document.getElementById(type + 'ZoomLevel');
  if (zd) zd.textContent = '100%';
  
  if (type === 'size' && typeof renderSizeCanvas === 'function') renderSizeCanvas();
  else if (type === 'spell' && typeof renderSpellCanvas === 'function') renderSpellCanvas();
}

function initCanvasPanZoom() {
  ['size', 'spell'].forEach(function(type) {
    var container = document.getElementById(type + 'CanvasContainer');
    if (!container) return;
    
    var state = canvasState[type];
    var isDragging = false, lastX = 0, lastY = 0;
    
    container.addEventListener('mousedown', function(e) {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      container.style.cursor = 'grabbing';
      e.preventDefault();
    });
    
    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      state.panX += e.clientX - lastX;
      state.panY += e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      clampPan(type);
      
      if (type === 'size' && typeof renderSizeCanvas === 'function') renderSizeCanvas();
      else if (type === 'spell' && typeof renderSpellCanvas === 'function') renderSpellCanvas();
    });
    
    document.addEventListener('mouseup', function() {
      if (isDragging) {
        isDragging = false;
        container.style.cursor = 'grab';
      }
    });
    
    container.addEventListener('touchstart', function(e) {
      if (e.touches.length === 1) {
        isDragging = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    }, { passive: true });
    
    container.addEventListener('touchmove', function(e) {
      if (!isDragging || e.touches.length !== 1) return;
      state.panX += e.touches[0].clientX - lastX;
      state.panY += e.touches[0].clientY - lastY;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
      clampPan(type);
      
      if (type === 'size' && typeof renderSizeCanvas === 'function') renderSizeCanvas();
      else if (type === 'spell' && typeof renderSpellCanvas === 'function') renderSpellCanvas();
      
      e.preventDefault();
    }, { passive: false });
    
    container.addEventListener('touchend', function() {
      isDragging = false;
    });
    
    container.addEventListener('wheel', function(e) {
      e.preventDefault();
      var direction = e.deltaY < 0 ? 1 : -1;
      zoomCanvas(type, direction);
    }, { passive: false });
    
    container.addEventListener('dblclick', function() {
      resetCanvas(type);
    });
  });
  
  var rerenderTimeout;
  function rerenderCanvases() {
    clearTimeout(rerenderTimeout);
    rerenderTimeout = setTimeout(function() {
      if (typeof renderSizeCanvas === 'function') renderSizeCanvas();
      if (typeof renderSpellCanvas === 'function') renderSpellCanvas();
    }, 120);
  }

  // ResizeObserver: canvas sam dopasowuje się do zmian rozmiaru kontenera
  if (typeof ResizeObserver !== 'undefined') {
    ['size', 'spell'].forEach(function(type) {
      var container = document.getElementById(type + 'CanvasContainer');
      if (!container) return;
      new ResizeObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.contentRect.width > 0) rerenderCanvases();
        });
      }).observe(container);
    });
  }

  window.addEventListener('resize', rerenderCanvases);
  
  window.addEventListener('orientationchange', function() {
    setTimeout(function() {
      var sizeContainer = document.getElementById('sizeCanvasContainer');
      var spellContainer = document.getElementById('spellCanvasContainer');
      
      if (sizeContainer && sizeContainer.offsetWidth > 0) {
        canvasDimensions.size.width = sizeContainer.offsetWidth;
        canvasDimensions.size.height = Math.max(280, sizeContainer.offsetHeight);
      }
      if (spellContainer && spellContainer.offsetWidth > 0) {
        canvasDimensions.spell.width = spellContainer.offsetWidth;
        canvasDimensions.spell.height = Math.max(280, spellContainer.offsetHeight);
      }
      
      if (typeof renderSizeCanvas === 'function') renderSizeCanvas();
      if (typeof renderSpellCanvas === 'function') renderSpellCanvas();
    }, 400);
  });
}

window.zoomCanvas = zoomCanvas;
window.resetCanvas = resetCanvas;
window.getCanvasDPR = getCanvasDPR;
window.getCanvasDimensions = getCanvasDimensions;
window.canvasDimensions = canvasDimensions;