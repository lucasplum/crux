// ============================================================
//  BATTLEMAP - ZAAWANSOWANA MAPA HEX DLA POTYCZKI
//  Integracja z istniejącym systemem combat.js
//  Funkcje: Żetony, Ściany, Teren, Zaklęcia, Szkic, Miarka, Gumka, LoS, HP, Statusy, Aury, Zapisz/Wczytaj
// ============================================================

var BATTLEMAP = {
    // Stan mapy
    areas: [],
    drawings: [],
    drawColor: '#e9cd85',
    selectedToken: null,
    activeTool: 'token',
    isMeasuring: false,
    measureStart: null,
    measureCurrent: null,
    panX: 0,
    panY: 0,
    zoom: 1,
    pings: [],
    isSpacePressed: false,
    losEnabled: false,
    reachableHexes: [],
    lastClickedToken: null,
    lastClickTime: 0,
    editingTokenId: null,
    isDragging: false,
    isDraggingMap: false,
    isDrawing: false,
    drawPoints: [],
    startPanX: 0,
    startPanY: 0,
    startMouseX: 0,
    startMouseY: 0,
    initialized: false,

    // Stałe
    HEX_COLS: 30,
    HEX_ROWS: 20,
    HEX_SIZE: 28,

    // ====== MATEMATYKA HEX ======
    hexCenter: function(col, row) {
        var size = this.HEX_SIZE;
        var x = size * 1.5 * col + size + 4;
        var y = size * Math.sqrt(3) * (row + 0.5 * (col % 2)) + size * Math.sqrt(3) / 2 + 4;
        return { x: x, y: y };
    },

    hexPoints: function(cx, cy) {
        var size = this.HEX_SIZE;
        var pts = [];
        for (var i = 0; i < 6; i++) {
            var deg = 60 * i;
            var rad = Math.PI / 180 * deg;
            pts.push((cx + size * Math.cos(rad)).toFixed(1) + ',' + (cy + size * Math.sin(rad)).toFixed(1));
        }
        return pts.join(' ');
    },

    oddQToCube: function(q, r) {
        var x = q;
        var z = r - (q - (q & 1)) / 2;
        var y = -x - z;
        return { x: x, y: y, z: z };
    },

    cubeToOddQ: function(x, y, z) {
        var q = x;
        var r = z + (x - (x & 1)) / 2;
        return { q: q, r: r };
    },

    hexDistance: function(q1, r1, q2, r2) {
        var a = this.oddQToCube(q1, r1);
        var b = this.oddQToCube(q2, r2);
        return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z));
    },

    cubeLerp: function(a, b, t) {
        return {
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            z: a.z + (b.z - a.z) * t
        };
    },

    cubeRound: function(frac) {
        var q = Math.round(frac.x),
            r = Math.round(frac.y),
            s = Math.round(frac.z);
        var q_diff = Math.abs(q - frac.x),
            r_diff = Math.abs(r - frac.y),
            s_diff = Math.abs(s - frac.z);
        if (q_diff > r_diff && q_diff > s_diff) q = -r - s;
        else if (r_diff > s_diff) r = -q - s;
        else s = -q - r;
        return { x: q, y: r, z: s };
    },

    // ====== POMOCNICZE ======
    getCombatant: function(id) {
        if (typeof combatants === 'undefined') return null;
        return combatants.find(function(c) { return c.id === id; });
    },

    initials: function(name) {
        if (!name) return '?';
        return name.split(' ').map(function(w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
    },

    getCombatantColor: function(c) {
        if (!c) return '#7f8c8d';
        if (c.role === 'Gracz') return '#c9a24b';
        if (c.role === 'Companion') return '#4a7a5f';
        return '#8a3a3a';
    },

    // ====== LOGIKA KSZTAŁTÓW ======
    getHexesInArea: function(area) {
        var hexes = [];
        var distInHexes = Math.floor(area.size / 5);
        var originPx = this.hexCenter(area.q, area.r);
        var self = this;

        if (area.shape === 'single') {
            hexes.push({ q: area.q, r: area.r });
        } else if (area.shape === 'sphere' || area.shape === 'cylinder') {
            for (var c = 0; c < this.HEX_COLS; c++) {
                for (var r = 0; r < this.HEX_ROWS; r++) {
                    if (this.hexDistance(area.q, area.r, c, r) <= distInHexes) {
                        hexes.push({ q: c, r: r });
                    }
                }
            }
        } else if (area.shape === 'cube') {
            var halfSizePx = (area.size / 5) * (this.HEX_SIZE * 1.5);
            for (var c2 = 0; c2 < this.HEX_COLS; c2++) {
                for (var r2 = 0; r2 < this.HEX_ROWS; r2++) {
                    var hPx = this.hexCenter(c2, r2);
                    if (Math.abs(hPx.x - originPx.x) <= halfSizePx && Math.abs(hPx.y - originPx.y) <= halfSizePx) {
                        hexes.push({ q: c2, r: r2 });
                    }
                }
            }
        } else if (area.shape === 'cone') {
            var coneAngles = [-90, -30, 30, 90, 150, 210];
            var targetAngle = coneAngles[area.dir || 0] || 0;
            for (var c3 = 0; c3 < this.HEX_COLS; c3++) {
                for (var r3 = 0; r3 < this.HEX_ROWS; r3++) {
                    var dist = this.hexDistance(area.q, area.r, c3, r3);
                    if (dist > 0 && dist <= distInHexes) {
                        var hPx2 = this.hexCenter(c3, r3);
                        var angle = Math.atan2(hPx2.y - originPx.y, hPx2.x - originPx.x) * 180 / Math.PI;
                        var da = Math.abs(angle - targetAngle);
                        if (da > 180) da = 360 - da;
                        if (da <= 35) hexes.push({ q: c3, r: r3 });
                    }
                }
            }
        } else if (area.shape === 'line') {
            var lineAngles = [-90, -30, 30, 90, 150, 210];
            var targetAngle2 = lineAngles[area.dir || 0] * Math.PI / 180 || 0;
            var rayDx = Math.cos(targetAngle2);
            var rayDy = Math.sin(targetAngle2);
            for (var c4 = 0; c4 < this.HEX_COLS; c4++) {
                for (var r4 = 0; r4 < this.HEX_ROWS; r4++) {
                    var dist2 = this.hexDistance(area.q, area.r, c4, r4);
                    if (dist2 <= distInHexes) {
                        var hPx3 = this.hexCenter(c4, r4);
                        var vx = hPx3.x - originPx.x;
                        var vy = hPx3.y - originPx.y;
                        var dot = vx * rayDx + vy * rayDy;
                        if (dot >= 0) {
                            var distToRay = Math.abs(vy * rayDx - vx * rayDy);
                            if (distToRay <= this.HEX_SIZE * 0.87) {
                                hexes.push({ q: c4, r: r4 });
                            }
                        }
                    }
                }
            }
        }
        // Deduplikacja
        var seen = {};
        var unique = [];
        hexes.forEach(function(h) {
            var key = h.q + ',' + h.r;
            if (!seen[key]) {
                seen[key] = true;
                unique.push(h);
            }
        });
        return unique;
    },

    getOuterEdges: function(hexesArr) {
        var edges = new Map();
        var self = this;
        var addEdge = function(p1, p2) {
            var x1 = p1.x.toFixed(1),
                y1 = p1.y.toFixed(1);
            var x2 = p2.x.toFixed(1),
                y2 = p2.y.toFixed(1);
            var key = (x1 < x2 || (x1 === x2 && y1 < y2)) ? x1 + ',' + y1 + '-' + x2 + ',' + y2 : x2 + ',' + y2 + '-' + x1 + ',' + y1;
            if (edges.has(key)) edges.delete(key);
            else edges.set(key, { x1: x1, y1: y1, x2: x2, y2: y2 });
        };
        for (var i = 0; i < hexesArr.length; i++) {
            var h = hexesArr[i];
            var cx = self.hexCenter(h.q, h.r).x;
            var cy = self.hexCenter(h.q, h.r).y;
            var pts = [];
            for (var j = 0; j < 6; j++) {
                var deg = 60 * j;
                var rad = Math.PI / 180 * deg;
                pts.push({ x: cx + self.HEX_SIZE * Math.cos(rad), y: cy + self.HEX_SIZE * Math.sin(rad) });
            }
            for (var k = 0; k < 6; k++) {
                addEdge(pts[k], pts[(k + 1) % 6]);
            }
        }
        return Array.from(edges.values());
    },

    getTokenFootprint: function(q, r, size) {
        var footprint = [];
        var center = this.oddQToCube(q, r);
        footprint.push({ q: q, r: r });
        if (size === 2) {
            footprint.push(this.cubeToOddQ(center.x, center.y + 1, center.z - 1));
            footprint.push(this.cubeToOddQ(center.x - 1, center.y + 1, center.z));
        }
        if (size === 3) {
            var dirs = [{ x: 1, y: -1, z: 0 }, { x: 1, y: 0, z: -1 }, { x: 0, y: 1, z: -1 }, { x: -1, y: 1, z: 0 }, { x: -1, y: 0, z: 1 }, { x: 0, y: -1, z: 1 }];
            for (var i = 0; i < dirs.length; i++) {
                var d = dirs[i];
                footprint.push(this.cubeToOddQ(center.x + d.x, center.y + d.y, center.z + d.z));
            }
        }
        if (size === 4) {
            for (var dx = -2; dx <= 2; dx++) {
                for (var dy = -2; dy <= 2; dy++) {
                    var dz = -dx - dy;
                    if (Math.abs(dz) <= 2) {
                        footprint.push(this.cubeToOddQ(center.x + dx, center.y + dy, center.z + dz));
                    }
                }
            }
        }
        return footprint.filter(function(h) { return h.q >= 0 && h.q < BATTLEMAP.HEX_COLS && h.r >= 0 && h.r < BATTLEMAP.HEX_ROWS; });
    },

    // ====== PATHFINDING ======
    calculateReachableHexes: function(startQ, startR, speedFt) {
        var maxCost = speedFt || 30;
        var startCube = this.oddQToCube(startQ, startR);
        var queue = [{ x: startCube.x, y: startCube.y, z: startCube.z, cost: 0 }];
        var visited = new Map();
        visited.set(startCube.x + ',' + startCube.y + ',' + startCube.z, 0);
        var reachable = [];
        var self = this;

        var gridProps = {};
        this.areas.forEach(function(a) {
            self.getHexesInArea(a).forEach(function(h) {
                var k = h.q + ',' + h.r;
                if (!gridProps[k]) gridProps[k] = {};
                if (a.type === 'wall') gridProps[k].wall = true;
                if (a.type === 'diff') gridProps[k].diff = true;
            });
        });

        var dirs = [{ dx: 1, dy: -1, dz: 0 }, { dx: 1, dy: 0, dz: -1 }, { dx: 0, dy: 1, dz: -1 }, { dx: -1, dy: 1, dz: 0 }, { dx: -1, dy: 0, dz: 1 }, { dx: 0, dy: -1, dz: 1 }];

        while (queue.length > 0) {
            queue.sort(function(a, b) { return a.cost - b.cost; });
            var curr = queue.shift();
            reachable.push(this.cubeToOddQ(curr.x, curr.y, curr.z));

            for (var i = 0; i < dirs.length; i++) {
                var d = dirs[i];
                var nx = curr.x + d.dx,
                    ny = curr.y + d.dy,
                    nz = curr.z + d.dz;
                var key = nx + ',' + ny + ',' + nz;
                var nOddQ = this.cubeToOddQ(nx, ny, nz);

                if (nOddQ.q < 0 || nOddQ.q >= this.HEX_COLS || nOddQ.r < 0 || nOddQ.r >= this.HEX_ROWS) continue;

                var costToAdd = 5;
                var props = gridProps[nOddQ.q + ',' + nOddQ.r];
                if (props && props.wall) continue;
                if (props && props.diff) costToAdd = 10;

                var newCost = curr.cost + costToAdd;
                if (newCost <= maxCost) {
                    if (!visited.has(key) || newCost < visited.get(key)) {
                        visited.set(key, newCost);
                        queue.push({ x: nx, y: ny, z: nz, cost: newCost });
                    }
                }
            }
        }
        return reachable;
    },

    // ====== LOS ======
    checkLoS: function(startQ, startR, targetQ, targetR, walls) {
        if (startQ === targetQ && startR === targetR) return true;
        var a = this.oddQToCube(startQ, startR);
        a.x += 1e-5;
        a.y += 1e-5;
        a.z -= 2e-5;
        var b = this.oddQToCube(targetQ, targetR);
        b.x += 1e-5;
        b.y += 1e-5;
        b.z -= 2e-5;

        var dist = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z));
        for (var i = 1; i < dist; i++) {
            var t = i / dist;
            var pt = this.cubeRound(this.cubeLerp(a, b, t));
            var hex = this.cubeToOddQ(pt.x, pt.y, pt.z);
            if (walls.has(hex.q + ',' + hex.r)) return false;
        }
        return true;
    },

    // ====== POBIERANIE HEXA Z MYSZY ======
    getHexFromMouse: function(e) {
        var svg = document.getElementById('battlemapSvg');
        if (!svg) return null;

        var clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
        var clientY = e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY);
        if (clientX === undefined || clientY === undefined) return null;

        var pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;

        var ctm = svg.getScreenCTM();
        if (!ctm) return null;

        var inverse = ctm.inverse();
        if (!inverse) return null;

        var worldPt = pt.matrixTransform(inverse);

        var closest = null;
        var minDist = Infinity;
        for (var c = 0; c < this.HEX_COLS; c++) {
            for (var r = 0; r < this.HEX_ROWS; r++) {
                var pos = this.hexCenter(c, r);
                var dx = pos.x - worldPt.x;
                var dy = pos.y - worldPt.y;
                var d = dx * dx + dy * dy;
                if (d < minDist) {
                    minDist = d;
                    closest = { q: c, r: r };
                }
            }
        }
        return closest;
    },

    // ====== ZAPIS / WCZYTANIE SCENY ======
    saveScene: function() {
        try {
            var data = {
                areas: this.areas,
                drawings: this.drawings,
                combatants: typeof combatants !== 'undefined' ? combatants.map(function(c) {
                    return {
                        id: c.id,
                        name: c.name,
                        pos: c.pos ? { q: c.pos.q, r: c.pos.r } : null,
                        size: c.size || 1,
                        aura: c.aura || 0,
                        elevation: c.elevation || 0,
                        img: c.img || '',
                        hp: c.hp,
                        maxHp: c.maxHp,
                        conditions: c.conditions || []
                    };
                }) : [],
                version: '1.0',
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('battlemap_scene', JSON.stringify(data));
            if (typeof addBattleLog === 'function') addBattleLog('💾 Scena zapisana');
            alert('✅ Scena zapisana!');
        } catch (e) {
            console.error('Błąd zapisu sceny:', e);
            alert('❌ Błąd zapisu: ' + e.message);
        }
    },

    loadScene: function() {
        try {
            var raw = localStorage.getItem('battlemap_scene');
            if (!raw) {
                alert('Brak zapisanej sceny!');
                return;
            }
            var data = JSON.parse(raw);

            // Wczytaj obszary
            this.areas = data.areas || [];

            // Wczytaj szkice
            this.drawings = data.drawings || [];

            // Wczytaj pozycje żetonów
            if (data.combatants && typeof combatants !== 'undefined') {
                data.combatants.forEach(function(saved) {
                    var c = combatants.find(function(cc) { return cc.id === saved.id; });
                    if (c) {
                        if (saved.pos) {
                            if (!c.pos) c.pos = {};
                            c.pos.q = saved.pos.q;
                            c.pos.r = saved.pos.r;
                        }
                        c.size = saved.size || c.size || 1;
                        c.aura = saved.aura || c.aura || 0;
                        c.elevation = saved.elevation || c.elevation || 0;
                        c.img = saved.img || c.img || '';
                        if (saved.hp !== undefined) c.hp = saved.hp;
                        if (saved.maxHp !== undefined) c.maxHp = saved.maxHp;
                        if (saved.conditions) c.conditions = saved.conditions;
                    }
                });
                if (typeof renderBattle === 'function') renderBattle();
                if (typeof saveBattleState === 'function') saveBattleState();
            }

            this.render();
            if (typeof addBattleLog === 'function') addBattleLog('📂 Scena wczytana');
            alert('✅ Scena wczytana!');
        } catch (e) {
            console.error('Błąd odczytu sceny:', e);
            alert('❌ Błąd odczytu: ' + e.message);
        }
    },

    // ====== RENDER MAPY ======
    render: function() {
        var container = document.getElementById('battlemapContainer');
        if (!container || container.style.display === 'none') return;

        var tray = document.getElementById('battlemapTray');
        var grid = document.getElementById('battlemapGrid');
        var areaListEl = document.getElementById('battlemapAreaList');
        var self = this;

        if (typeof combatants === 'undefined') {
            if (grid) grid.innerHTML = '<div style="padding:40px;text-align:center;color:var(--ink-faint);font-family:var(--font-cinzel);">⚔️ Załaduj moduł Potyczki</div>';
            return;
        }

        // ---- TRAY ----
        var unplaced = combatants.filter(function(c) { return c.hp > 0 && (!c.pos || c.pos.q === null || c.pos.q === undefined); });
        if (tray) {
            if (unplaced.length === 0) {
                tray.innerHTML = '<span class="battlemap-tray-empty">Wszyscy uczestnicy rozstawieni na mapie.</span>';
            } else {
                tray.innerHTML = unplaced.map(function(c) {
                    var color = self.getCombatantColor(c);
                    var isSelected = self.selectedToken === c.id;
                    var imgStyle = c.img ? 'background-image:url(\'' + c.img + '\'); color:transparent;' : 'background-color:' + color + ';';
                    return '<div class="battlemap-tray-token ' + (isSelected ? 'selected' : '') + '" data-id="' + c.id + '" style="' + imgStyle + '" title="' + c.name + '">' + self.initials(c.name) + '</div>';
                }).join('');
            }
        }

        // ---- AREA LIST ----
        if (areaListEl) {
            var categories = { wall: [], diff: [], spell: [] };
            var shapeNames = { single: '1 Hex', sphere: 'Sfera', cube: 'Sześcian', cone: 'Stożek', line: 'Linia', cylinder: 'Cylinder' };
            var typeNames = { wall: 'Ściany', diff: 'Trudny Teren', spell: 'Zaklęcia' };
            var flavorNames = { undergrowth: 'Roślinność', rubble: 'Gruz', water: 'Woda/Błoto', ice: 'Lód' };

            this.areas.forEach(function(area) {
                if (categories[area.type]) categories[area.type].push(area);
            });

            var html = '';
            ['wall', 'diff', 'spell'].forEach(function(catKey) {
                if (categories[catKey].length > 0) {
                    html += '<details class="category" open><summary>' + typeNames[catKey] + ' (' + categories[catKey].length + ')</summary>';
                    categories[catKey].forEach(function(area) {
                        var name = typeNames[catKey];
                        if (area.type === 'diff') name = flavorNames[area.flavor] || 'Teren';
                        html += '<div class="area-item" data-area-id="' + area.id + '">' +
                            '<div class="area-item-info"><span class="area-item-name">' + name + '</span>' +
                            '<span class="area-item-sub">' + shapeNames[area.shape] + (area.shape !== 'single' ? ' (' + area.size + ' ft)' : '') + ' · ' + area.q + ',' + area.r + '</span></div>' +
                            '<button class="btn-delete" data-area-id="' + area.id + '">✕</button></div>';
                    });
                    html += '</details>';
                }
            });
            if (this.areas.length === 0) html = '<div style="font-size:11.5px;color:var(--ink-faint);font-style:italic;">Brak aktywnych obszarów.</div>';
            areaListEl.innerHTML = html;

            // Eventy dla przycisków usuwania
            areaListEl.querySelectorAll('.btn-delete').forEach(function(btn) {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    var id = parseInt(this.dataset.areaId);
                    self.areas = self.areas.filter(function(a) { return a.id !== id; });
                    self.render();
                    if (typeof addBattleLog === 'function') addBattleLog('🗑️ Usunięto obszar z mapy');
                });
            });
        }

        // ---- SVG ----
        if (!grid) return;

        var defs = `
            <defs>
                <pattern id="wallTex" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="#292723"/>
                    <path d="M0,15 L40,15 M0,30 L40,30 M15,0 L15,15 M25,15 L25,30 M10,30 L10,40 M30,30 L30,40" stroke="#121009" stroke-width="3"/>
                </pattern>
                <pattern id="diffTex" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
                    <rect width="30" height="30" fill="rgba(90,138,74,0.15)"/>
                    <path d="M0,30 Q15,0 30,30" fill="none" stroke="rgba(90,138,74,0.6)" stroke-width="2"/>
                    <circle cx="10" cy="15" r="2" fill="rgba(90,138,74,0.8)"/>
                </pattern>
                <pattern id="rubbleTex" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="20" height="20" fill="rgba(140,130,110,0.15)"/>
                    <path d="M2,2 L8,4 L6,8 Z M12,12 L18,10 L16,16 Z" fill="rgba(140,130,110,0.6)"/>
                </pattern>
                <pattern id="waterTex" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="rgba(58,107,140,0.25)"/>
                    <path d="M0,20 Q10,10 20,20 T40,20" fill="none" stroke="rgba(58,107,140,0.6)" stroke-width="2"/>
                </pattern>
                <pattern id="iceTex" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
                    <rect width="30" height="30" fill="rgba(160,210,230,0.2)"/>
                    <path d="M0,0 L30,30 M30,0 L0,30" stroke="rgba(160,210,230,0.5)" stroke-width="1"/>
                </pattern>
            </defs>
        `;

        // ---- HEXY ----
        var hexes = '';
        for (var col = 0; col < this.HEX_COLS; col++) {
            for (var row = 0; row < this.HEX_ROWS; row++) {
                var pos = this.hexCenter(col, row);
                hexes += '<g class="battlemap-hex-cell-group" data-col="' + col + '" data-row="' + row + '">' +
                    '<polygon class="battlemap-hex-cell" points="' + this.hexPoints(pos.x, pos.y) + '"></polygon>' +
                    '<text class="battlemap-hex-coord" x="' + pos.x + '" y="' + (pos.y + this.HEX_SIZE - 4) + '">' + col + ',' + row + '</text>' +
                    '</g>';
            }
        }

        // ---- REACH ----
        var reachSvg = '';
        if (this.selectedToken) {
            var c = this.getCombatant(this.selectedToken);
            if (c && c.pos && c.pos.q !== null && c.pos.q !== undefined) {
                this.reachableHexes = this.calculateReachableHexes(c.pos.q, c.pos.r, c.speed || 30);
                for (var ri = 0; ri < this.reachableHexes.length; ri++) {
                    var h = this.reachableHexes[ri];
                    var hp = this.hexCenter(h.q, h.r);
                    reachSvg += '<polygon class="battlemap-reach-hex" points="' + this.hexPoints(hp.x, hp.y) + '"></polygon>';
                }
            }
        }

        // ---- OBSZARY ----
        var areasSvg = '';
        for (var ai = 0; ai < this.areas.length; ai++) {
            var area = this.areas[ai];
            var affected = this.getHexesInArea(area);
            if (affected.length === 0) continue;

            var fills = '';
            for (var fi = 0; fi < affected.length; fi++) {
                var af = affected[fi];
                var afp = this.hexCenter(af.q, af.r);
                fills += '<polygon class="battlemap-area-fill" points="' + this.hexPoints(afp.x, afp.y) + '"></polygon>';
            }

            var outerEdges = this.getOuterEdges(affected);
            var borders = '';
            for (var ei = 0; ei < outerEdges.length; ei++) {
                var edge = outerEdges[ei];
                borders += '<line class="battlemap-area-border" x1="' + edge.x1 + '" y1="' + edge.y1 + '" x2="' + edge.x2 + '" y2="' + edge.y2 + '" />';
            }

            var isPulse = area.type === 'spell';
            var cls = 'battlemap-area-type-' + area.type;
            if (area.type === 'diff') cls += ' battlemap-area-type-diff-' + area.flavor;

            areasSvg += '<g class="battlemap-area-group ' + cls + (isPulse ? ' pulse' : '') + '">' + fills + borders + '</g>';
        }

        // ---- SZKICE ----
        var drawingsSvg = '';
        for (var di = 0; di < this.drawings.length; di++) {
            var d = this.drawings[di];
            var points = d.points.map(function(p) { return p.x + ',' + p.y; }).join(' ');
            drawingsSvg += '<polyline class="battlemap-sketch-path" points="' + points + '" stroke="' + d.color + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" data-id="' + d.id + '" />';
        }

        // ---- ŻETONY ----
        var tokens = '';
        var defsExtra = '';
        var auras = '';
        var footprints = '';

        var placed = combatants.filter(function(c) { return c.hp > 0 && c.pos && c.pos.q !== null && c.pos.q !== undefined; });

        for (var ti = 0; ti < placed.length; ti++) {
            var tok = placed[ti];
            var isSelected = this.selectedToken === tok.id;
            var footprint = this.getTokenFootprint(tok.pos.q, tok.pos.r, tok.size || 1);

            var cx = 0, cy = 0;
for (var fi2 = 0; fi2 < footprint.length; fi2++) {
    var fp = this.hexCenter(footprint[fi2].q, footprint[fi2].r);
    cx += fp.x;
    cy += fp.y;
    footprints += '<polygon class="battlemap-token-footprint" points="' + this.hexPoints(fp.x, fp.y) + '" fill="' + this.getCombatantColor(tok) + '"/>';
}
cx /= footprint.length;
cy /= footprint.length;

            var rBase = this.HEX_SIZE * 0.9;
            var rMap = { 1: rBase, 2: rBase * 1.5, 3: rBase * 2, 4: rBase * 3.3 };
            var r = rMap[tok.size || 1] || rBase;

            // Aura
            if (tok.aura && tok.aura > 0) {
    var auraR = (tok.aura / 5) * (this.HEX_SIZE * 1.732);
    // Używamy cx, cy jako środek żetonu (obliczony wyżej)
    auras += '<circle cx="' + cx + '" cy="' + cy + '" r="' + auraR + '" class="battlemap-token-aura" stroke="' + this.getCombatantColor(tok) + '" fill="' + this.getCombatantColor(tok) + '22" />';
}

            // Obrazek
            var imgElement = '';
            if (tok.img) {
                defsExtra += '<clipPath id="bmcp-' + tok.id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>';
                imgElement = '<image href="' + tok.img + '" x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + (r * 2) + '" height="' + (r * 2) + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#bmcp-' + tok.id + ')" pointer-events="none" />';
            }

            // Statusy
            var statusIcons = '';
            if (tok.conditions && tok.conditions.length > 0) {
                var emojiMap = { 'Blinded': '👁️', 'Charmed': '💗', 'Deafened': '🔇', 'Frightened': '😨', 'Grappled': '🤝', 'Incapacitated': '💫', 'Invisible': '👻', 'Paralyzed': '🧊', 'Petrified': '🪨', 'Poisoned': '☠️', 'Prone': '⬇️', 'Restrained': '⛓️', 'Stunned': '💥', 'Unconscious': '💀' };
                var icons = tok.conditions.map(function(cond) {
                    return emojiMap[cond] || '⚡';
                }).join(' ');
                statusIcons = '<text class="battlemap-token-status" x="' + (cx - r + 6) + '" y="' + (cy - r + 14) + '" font-size="10" pointer-events="none">' + icons + '</text>';
            }

            // Elewacja
            var elevBadge = '';
            if (tok.elevation !== 0 && tok.elevation !== undefined) {
                var isUp = tok.elevation > 0;
                var txt = isUp ? '+' + tok.elevation + "' 🪽" : tok.elevation + "' ⛏️";
                elevBadge = '<g class="battlemap-elev-badge"><rect x="' + (cx + r - 15) + '" y="' + (cy - r - 15) + '" width="42" height="14" rx="4" fill="#1b170f" stroke="' + this.getCombatantColor(tok) + '" stroke-width="1.5" pointer-events="none"/><text x="' + (cx + r + 6) + '" y="' + (cy - r - 5) + '" font-family="JetBrains Mono" font-size="8" fill="white" font-weight="bold" text-anchor="middle" pointer-events="none">' + txt + '</text></g>';
            }

            // HP Bar
            var hpPct = tok.maxHp > 0 ? Math.min(100, (tok.hp / tok.maxHp) * 100) : 0;
            var hpColor = hpPct <= 25 ? '#e74c3c' : (hpPct <= 50 ? '#f39c12' : '#4caf50');
            var hpBar = '';
            if (tok.maxHp > 0) {
                var barW = r * 1.2;
                var barX = cx - barW / 2;
                var barY = cy + r + 6;
                hpBar = '<g pointer-events="none">' +
                    '<rect class="battlemap-hp-bar-bg" x="' + barX + '" y="' + barY + '" width="' + barW + '" height="8" rx="2"/>' +
                    '<rect class="battlemap-hp-bar-fill" x="' + (barX + 1) + '" y="' + (barY + 1) + '" width="' + Math.max(0, (barW - 2) * (hpPct / 100)) + '" height="6" rx="1" fill="' + hpColor + '"/>' +
                    '<text class="battlemap-hp-bar-text" x="' + cx + '" y="' + (barY + 6) + '">' + tok.hp + '</text>' +
                    '</g>';
            }

            tokens += '<g class="battlemap-token-group ' + (isSelected ? 'selected' : '') + '" data-id="' + tok.id + '">' +
                '<circle class="battlemap-token-ring" cx="' + cx + '" cy="' + cy + '" r="' + (r + 4) + '"></circle>' +
                '<circle class="battlemap-token-disc" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + this.getCombatantColor(tok) + '"></circle>' +
                imgElement +
                '<text class="battlemap-token-label" x="' + cx + '" y="' + (cy + 1) + '" ' + (tok.img ? 'fill="transparent"' : '') + '>' + (!tok.img ? this.initials(tok.name) : '') + '</text>' +
                statusIcons +
                elevBadge +
                hpBar +
                '</g>';
        }

        // ---- MIARKA ----
        var rulerSvg = '';
        if (this.isMeasuring && this.measureStart && this.measureCurrent) {
            var p1 = this.hexCenter(this.measureStart.q, this.measureStart.r);
            var p2 = this.hexCenter(this.measureCurrent.q, this.measureCurrent.r);
            var distHex = this.hexDistance(this.measureStart.q, this.measureStart.r, this.measureCurrent.q, this.measureCurrent.r);
            var distFt = distHex * 5;
            var midX = (p1.x + p2.x) / 2;
            var midY = (p1.y + p2.y) / 2 - 14;

            rulerSvg = '<g id="measureRuler">' +
                '<line x1="' + p1.x + '" y1="' + p1.y + '" x2="' + p2.x + '" y2="' + p2.y + '" class="battlemap-ruler-line" />' +
                '<rect x="' + (midX - 30) + '" y="' + (midY - 16) + '" width="60" height="24" fill="#1b170f" rx="6" stroke="var(--gold)" stroke-width="1.5"></rect>' +
                '<text x="' + midX + '" y="' + (midY + 2) + '" class="battlemap-ruler-text">' + distFt + ' ft</text>' +
                '</g>';
        }

        // ---- PINGI ----
        var pingsSvg = '';
        for (var pi = 0; pi < this.pings.length; pi++) {
            var ping = this.pings[pi];
            pingsSvg += '<circle cx="' + ping.x + '" cy="' + ping.y + '" class="battlemap-ping-circle" />';
        }

        // ---- LOS ----
        var losSvg = '';
        if (this.losEnabled && this.selectedToken) {
            var cLos = this.getCombatant(this.selectedToken);
            if (cLos && cLos.pos && cLos.pos.q !== null && cLos.pos.q !== undefined) {
                var walls = new Set();
                for (var wi = 0; wi < this.areas.length; wi++) {
                    if (this.areas[wi].type === 'wall') {
                        var wallHexes = this.getHexesInArea(this.areas[wi]);
                        for (var wj = 0; wj < wallHexes.length; wj++) {
                            walls.add(wallHexes[wj].q + ',' + wallHexes[wj].r);
                        }
                    }
                }

                var visibleMask = '<mask id="losMask"><rect width="100%" height="100%" fill="white"/>';
                for (var cc = 0; cc < this.HEX_COLS; cc++) {
                    for (var rr = 0; rr < this.HEX_ROWS; rr++) {
                        if (this.checkLoS(cLos.pos.q, cLos.pos.r, cc, rr, walls)) {
                            var lp = this.hexCenter(cc, rr);
                            visibleMask += '<polygon points="' + this.hexPoints(lp.x, lp.y) + '" fill="black"/>';
                        }
                    }
                }
                visibleMask += '</mask>';
                var totalW = this.HEX_SIZE * 1.5 * (this.HEX_COLS - 1) + this.HEX_SIZE * 2 + 12;
                var totalH = this.HEX_SIZE * Math.sqrt(3) * (this.HEX_ROWS + 0.5) + 12;
                losSvg = visibleMask + '<rect x="-100" y="-100" width="' + (totalW + 200) + '" height="' + (totalH + 200) + '" fill="rgba(0,0,0,0.85)" mask="url(#losMask)" pointer-events="none"/>';
            }
        }

        // ---- ZŁOŻENIE ----
        grid.innerHTML = '<svg id="battlemapSvg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
            defs + defsExtra +
            '<g transform="translate(' + this.panX + ', ' + this.panY + ') scale(' + this.zoom + ')">' +
            '<g id="bmHexCells">' + hexes + '</g>' +
            '<g id="bmReachLayer">' + reachSvg + '</g>' +
            '<g id="bmFootprintLayer">' + footprints + '</g>' +
            '<g id="bmAreaLayers">' + areasSvg + '</g>' +
            '<g id="bmDrawingsLayer">' + drawingsSvg + '</g>' +
            '<g id="bmAuraLayers">' + auras + '</g>' +
            '<g id="bmTokens">' + tokens + '</g>' +
            '<g id="bmLosLayer">' + losSvg + '</g>' +
            rulerSvg +
            '<g id="bmPingsLayer">' + pingsSvg + '</g>' +
            '</g>' +
            '</svg>';

        // Aktualizacja badge'a
        this.updateBadge();
    },

    updateBadge: function() {
        var badge = document.getElementById('battlemapBadge');
        if (!badge) return;
        if (typeof combatants === 'undefined') {
            badge.textContent = '0 żetonów';
            return;
        }
        var count = combatants.filter(function(c) { return c.hp > 0 && c.pos && c.pos.q !== null && c.pos.q !== undefined; }).length;
        badge.textContent = count + ' żeton' + (count === 1 ? '' : 'ów');
    },

    // ====== ZOOM I PAN ======
    adjustZoom: function(factor, cx, cy) {
        var newZoom = Math.min(Math.max(this.zoom * factor, 0.2), 3);
        if (newZoom === this.zoom) return;

        var svg = document.getElementById('battlemapSvg');
        if (svg) {
            var rect = svg.getBoundingClientRect();
            var pt = svg.createSVGPoint();
            pt.x = cx + rect.left;
            pt.y = cy + rect.top;
            var ctm = svg.getScreenCTM();
            if (ctm) {
                var inverse = ctm.inverse();
                if (inverse) {
                    var worldPt = pt.matrixTransform(inverse);
                    this.panX = worldPt.x - (worldPt.x - this.panX) * (newZoom / this.zoom);
                    this.panY = worldPt.y - (worldPt.y - this.panY) * (newZoom / this.zoom);
                    this.zoom = newZoom;
                    this.render();
                    return;
                }
            }
        }
        this.panX = cx - (cx - this.panX) * (newZoom / this.zoom);
        this.panY = cy - (cy - this.panY) * (newZoom / this.zoom);
        this.zoom = newZoom;
        this.render();
    },

    panMap: function(dx, dy) {
        var svg = document.getElementById('battlemapSvg');
        if (svg) {
            var rect = svg.getBoundingClientRect();
            var scaleX = rect.width / (this.HEX_SIZE * 1.5 * (this.HEX_COLS - 1) + this.HEX_SIZE * 2 + 12);
            var scaleY = rect.height / (this.HEX_SIZE * Math.sqrt(3) * (this.HEX_ROWS + 0.5) + 12);
            this.panX += dx / scaleX;
            this.panY += dy / scaleY;
        } else {
            this.panX += dx;
            this.panY += dy;
        }
        this.render();
    },

    resetView: function() {
        this.panX = 0;
        this.panY = 0;
        this.zoom = 1;
        this.render();
    },

    // ====== NARZĘDZIA ======
    setTool: function(toolName) {
        this.activeTool = toolName;
        document.querySelectorAll('.battlemap-btn[data-tool]').forEach(function(b) {
            b.classList.toggle('active', b.dataset.tool === toolName);
        });

        var frame = document.getElementById('battlemapFrame');
        if (frame) {
            frame.classList.toggle('tool-ruler', toolName === 'ruler');
            frame.classList.toggle('tool-draw', toolName === 'draw');
            frame.classList.toggle('tool-erase', toolName === 'erase');
        }

        // Pokaż/ukryj konfigurację
        var isShapeTool = ['wall', 'diff', 'spell'].indexOf(toolName) !== -1;
        document.querySelectorAll('.conf-shape').forEach(function(el) {
            el.style.display = isShapeTool ? 'inline-block' : 'none';
        });
        document.querySelectorAll('.conf-diff').forEach(function(el) {
            el.style.display = toolName === 'diff' ? 'inline-block' : 'none';
        });

        // Pokaż/ukryj kolor i czyszczenie dla Draw
        document.querySelectorAll('.conf-draw').forEach(function(el) {
            el.style.display = toolName === 'draw' ? 'inline-block' : 'none';
        });

        var showDir = isShapeTool && ['cone', 'line'].indexOf(document.getElementById('battlemapShapeSelect')?.value) !== -1;
        document.querySelectorAll('.conf-dir').forEach(function(el) {
            el.style.display = showDir ? 'inline-block' : 'none';
        });
    },

    // ====== RYSOWANIE PODGLĄDU ======
    renderDrawPreview: function() {
        if (this.drawPoints.length < 2) return;
        var svg = document.getElementById('battlemapSvg');
        if (!svg) return;

        var existing = svg.querySelector('#drawPreview');
        if (existing) existing.remove();

        var ns = 'http://www.w3.org/2000/svg';
        var polyline = document.createElementNS(ns, 'polyline');
        polyline.setAttribute('id', 'drawPreview');
        var points = this.drawPoints.map(function(p) { return p.x + ',' + p.y; }).join(' ');
        polyline.setAttribute('points', points);
        polyline.setAttribute('stroke', this.drawColor);
        polyline.setAttribute('stroke-width', '3');
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('stroke-linecap', 'round');
        polyline.setAttribute('stroke-linejoin', 'round');
        polyline.setAttribute('opacity', '0.6');
        polyline.setAttribute('stroke-dasharray', '6 4');

        var g = svg.querySelector('g');
        if (g) g.appendChild(polyline);
    },

    // ====== OBSŁUGA ZDARZEŃ ======
    initEvents: function() {
        var self = this;
        var frame = document.getElementById('battlemapFrame');

        // ---- Kliknięcia na mapie ----
        document.getElementById('battlemapGrid')?.addEventListener('click', function(e) {
            if (self.isDraggingMap || self.isMeasuring || self.activeTool === 'ruler' || self.isSpacePressed) return;

            var h = self.getHexFromMouse(e);
            if (!h) return;
            var q = h.q,
                r = h.r;

            // Narzędzia obszarów
            if (['wall', 'diff', 'spell'].indexOf(self.activeTool) !== -1) {
                var shape = document.getElementById('battlemapShapeSelect')?.value || 'single';
                var size = parseInt(document.getElementById('battlemapSizeSelect')?.value) || 20;
                var dir = parseInt(document.getElementById('battlemapDirSelect')?.value) || 0;
                var flavor = document.getElementById('battlemapDiffSelect')?.value || 'undergrowth';

                if (self.activeTool === 'wall' && shape === 'single') {
                    var occupied = combatants.some(function(c) { return c.pos && c.pos.q === q && c.pos.r === r && c.hp > 0; });
                    if (occupied) {
                        alert('Nie można postawić ściany na zajętym polu!');
                        return;
                    }
                }
                self.areas.push({ id: Date.now(), type: self.activeTool, flavor: flavor, shape: shape, size: size, dir: dir, q: q, r: r });
                if (typeof addBattleLog === 'function') addBattleLog('🏗️ Dodano obszar: ' + self.activeTool + ' na ' + q + ',' + r);
                self.render();
                return;
            }

            // Gumka
            if (self.activeTool === 'erase') {
                // Sprawdź czy kliknięto na szkic
                var target = e.target;
                if (target.classList && target.classList.contains('battlemap-sketch-path')) {
                    var id = parseInt(target.dataset.id);
                    self.drawings = self.drawings.filter(function(d) { return d.id !== id; });
                    if (typeof addBattleLog === 'function') addBattleLog('🧹 Usunięto szkic');
                    self.render();
                    return;
                }

                var beforeCount = self.areas.length;
                self.areas = self.areas.filter(function(area) {
                    return !self.getHexesInArea(area).some(function(hex) { return hex.q === q && hex.r === r; });
                });
                if (self.areas.length !== beforeCount) {
                    if (typeof addBattleLog === 'function') addBattleLog('🧹 Usunięto obszar z ' + q + ',' + r);
                    self.render();
                }
                return;
            }

            // Żetony
            if (self.activeTool === 'token') {
                var tokGroup = e.target.closest('.battlemap-token-group');
                if (tokGroup) {
                    var id = tokGroup.dataset.id;
                    var now = Date.now();
                    if (self.lastClickedToken === id && now - self.lastClickTime < 350) {
                        self.openTokenEditor(id);
                        return;
                    }
                    self.lastClickedToken = id;
                    self.lastClickTime = now;

                    self.selectedToken = self.selectedToken === id ? null : id;
                    self.render();
                    // Synchronizacja z listą inicjatywy
                    if (typeof renderBattle === 'function') renderBattle();
                    return;
                }

                // Przesunięcie żetonu
                if (self.selectedToken) {
                    var c = self.getCombatant(self.selectedToken);
                    if (c) {
                        var footprint = self.getTokenFootprint(q, r, c.size || 1);
                        var hitWall = footprint.some(function(fp) {
                            return self.areas.some(function(a) { return a.type === 'wall' && a.shape === 'single' && a.q === fp.q && a.r === fp.r; });
                        });
                        if (hitWall) {
                            alert('Brak miejsca (Ściana)!');
                            return;
                        }

                        var isReachable = self.reachableHexes.some(function(h) { return h.q === q && h.r === r; });
                        if (!isReachable && c.pos && c.pos.q !== null && c.pos.q !== undefined) {
                            alert('To pole jest poza zasięgiem ruchu!');
                            return;
                        }

                        if (!c.pos) c.pos = {};
                        c.pos.q = q;
                        c.pos.r = r;
                        if (typeof addBattleLog === 'function') addBattleLog('🚶 ' + c.name + ' przesuwa się na ' + q + ',' + r);
                        self.selectedToken = null;
                        self.render();
                        if (typeof renderBattle === 'function') renderBattle();
                        if (typeof saveBattleState === 'function') saveBattleState();
                    }
                }
            }
        });

        // ---- Rysowanie (Draw) ----
        document.getElementById('battlemapGrid')?.addEventListener('mousedown', function(e) {
            if (self.activeTool !== 'draw' || self.isSpacePressed) return;
            self.isDrawing = true;
            var h = self.getHexFromMouse(e);
            if (h) {
                var pos = self.hexCenter(h.q, h.r);
                self.drawPoints = [{ x: pos.x, y: pos.y }];
            }
        });

        document.addEventListener('mousemove', function(e) {
            if (!self.isDrawing || self.activeTool !== 'draw') return;
            var h = self.getHexFromMouse(e);
            if (h) {
                var pos = self.hexCenter(h.q, h.r);
                var last = self.drawPoints[self.drawPoints.length - 1];
                if (last.x !== pos.x || last.y !== pos.y) {
                    self.drawPoints.push({ x: pos.x, y: pos.y });
                    self.renderDrawPreview();
                }
            }
        });

        document.addEventListener('mouseup', function(e) {
            if (self.isDrawing && self.activeTool === 'draw') {
                self.isDrawing = false;
                if (self.drawPoints.length > 1) {
                    var color = document.getElementById('battlemapDrawColor')?.value || '#e9cd85';
                    self.drawings.push({
                        id: Date.now(),
                        points: self.drawPoints.slice(),
                        color: color
                    });
                    if (typeof addBattleLog === 'function') addBattleLog('✏️ Dodano szkic');
                }
                self.drawPoints = [];
                self.render();
            }
        });

        // ---- Podwójne kliknięcie ----
        document.getElementById('battlemapGrid')?.addEventListener('dblclick', function(e) {
            var tokGroup = e.target.closest('.battlemap-token-group');
            if (tokGroup) {
                self.openTokenEditor(tokGroup.dataset.id);
            }
        });

        // ---- TRAY ----
        document.getElementById('battlemapTray')?.addEventListener('click', function(e) {
            var tok = e.target.closest('.battlemap-tray-token');
            if (!tok) return;
            self.setTool('token');
            self.selectedToken = self.selectedToken === tok.dataset.id ? null : tok.dataset.id;
            self.render();
        });

        // ---- TOOLBAR ----
        document.querySelectorAll('.battlemap-btn[data-tool]').forEach(function(btn) {
            btn.addEventListener('click', function() {
                self.setTool(this.dataset.tool);
            });
        });

        // ---- Kolor szkicu ----
        document.getElementById('battlemapDrawColor')?.addEventListener('input', function() {
            self.drawColor = this.value;
        });

        // ---- Czyszczenie szkiców ----
        document.getElementById('battlemapClearDrawings')?.addEventListener('click', function() {
            if (!confirm('Usunąć wszystkie szkice?')) return;
            self.drawings = [];
            self.render();
            if (typeof addBattleLog === 'function') addBattleLog('🧹 Wszystkie szkice usunięte');
        });

        // ---- Zoom ----
        document.getElementById('battlemapZoomIn')?.addEventListener('click', function() {
            var r = frame?.getBoundingClientRect();
            self.adjustZoom(1.2, r ? r.width / 2 : 100, r ? r.height / 2 : 100);
        });
        document.getElementById('battlemapZoomOut')?.addEventListener('click', function() {
            var r = frame?.getBoundingClientRect();
            self.adjustZoom(0.8, r ? r.width / 2 : 100, r ? r.height / 2 : 100);
        });
        document.getElementById('battlemapZoomReset')?.addEventListener('click', function() {
            self.resetView();
        });

        // ---- Pan (przyciski strzałek) ----
        document.getElementById('battlemapPanUp')?.addEventListener('click', function() {
            self.panMap(0, -80);
        });
        document.getElementById('battlemapPanDown')?.addEventListener('click', function() {
            self.panMap(0, 80);
        });
        document.getElementById('battlemapPanLeft')?.addEventListener('click', function() {
            self.panMap(-80, 0);
        });
        document.getElementById('battlemapPanRight')?.addEventListener('click', function() {
            self.panMap(80, 0);
        });

        // ---- Shape/Dir/Diff ----
        document.getElementById('battlemapShapeSelect')?.addEventListener('change', function() {
            self.setTool(self.activeTool);
        });
        document.getElementById('battlemapDirSelect')?.addEventListener('change', function() {
            self.setTool(self.activeTool);
        });

        // ---- LOS ----
        document.getElementById('battlemapToggleLos')?.addEventListener('click', function() {
            self.losEnabled = !self.losEnabled;
            this.classList.toggle('toggle-on', self.losEnabled);
            self.render();
        });

        // ---- Wyczyść ----
        document.getElementById('battlemapClearMap')?.addEventListener('click', function() {
            if (!confirm('Zdjąć wszystkie żetony z mapy?')) return;
            combatants.forEach(function(c) { if (c.pos) { c.pos.q = null;
                    c.pos.r = null; } });
            self.selectedToken = null;
            self.render();
            if (typeof renderBattle === 'function') renderBattle();
            if (typeof addBattleLog === 'function') addBattleLog('🗑️ Wszystkie żetony zdjęte z mapy');
        });

        document.getElementById('battlemapClearTerrain')?.addEventListener('click', function() {
            if (!confirm('Usunąć wszystkie obszary z mapy?')) return;
            self.areas = [];
            self.render();
            if (typeof addBattleLog === 'function') addBattleLog('🗑️ Wszystkie obszary usunięte z mapy');
        });

        // ---- Zapisz / Wczytaj scenę ----
        document.getElementById('battlemapSaveScene')?.addEventListener('click', function() {
            self.saveScene();
        });
        document.getElementById('battlemapLoadScene')?.addEventListener('click', function() {
            self.loadScene();
        });

        // ---- Klawisze ----
        document.addEventListener('keydown', function(e) {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
            var key = e.key.toLowerCase();

            if (key === 't' || key === '1') self.setTool('token');
            if (key === 'w' || key === '2') self.setTool('wall');
            if (key === 'd' || key === '3') self.setTool('diff');
            if (key === 's' || key === '4') self.setTool('spell');
            if (key === 'r' || key === '5') self.setTool('ruler');
            if (key === 'e' || key === '6') self.setTool('erase');

            if (key === '+' || key === '=') {
                var r2 = frame?.getBoundingClientRect();
                self.adjustZoom(1.2, r2 ? r2.width / 2 : 100, r2 ? r2.height / 2 : 100);
            }
            if (key === '-') {
                var r3 = frame?.getBoundingClientRect();
                self.adjustZoom(0.8, r3 ? r3.width / 2 : 100, r3 ? r3.height / 2 : 100);
            }

            // Strzałki do przesuwania mapy
            if (key === 'arrowup') { e.preventDefault();
                self.panMap(0, -80); }
            if (key === 'arrowdown') { e.preventDefault();
                self.panMap(0, 80); }
            if (key === 'arrowleft') { e.preventDefault();
                self.panMap(-80, 0); }
            if (key === 'arrowright') { e.preventDefault();
                self.panMap(80, 0); }

            if (e.code === 'Space') {
                self.isSpacePressed = true;
                e.preventDefault();
                if (frame) frame.classList.add('tool-ping');
            }

            if (key === 'escape') {
                self.selectedToken = null;
                self.render();
                if (typeof renderBattle === 'function') renderBattle();
            }
        });

        document.addEventListener('keyup', function(e) {
            if (e.code === 'Space') {
                self.isSpacePressed = false;
                if (frame) frame.classList.remove('tool-ping');
            }
        });

        // ---- Przeciąganie ----
        var dragStart = function(e) {
            if (self.isSpacePressed) {
                var h = self.getHexFromMouse(e);
                if (h) {
                    var p = self.hexCenter(h.q, h.r);
                    self.pings.push({ id: Date.now(), x: p.x, y: p.y });
                    self.render();
                    setTimeout(function() { self.pings.shift();
                        self.render(); }, 1200);
                }
                return;
            }
            if (self.activeTool === 'ruler') {
                self.isMeasuring = true;
                var h2 = self.getHexFromMouse(e);
                self.measureStart = h2;
                self.measureCurrent = h2;
                self.render();
                return;
            }
            self.isDragging = true;
            self.isDraggingMap = false;
            self.startMouseX = e.pageX || (e.touches && e.touches[0] && e.touches[0].pageX);
            self.startMouseY = e.pageY || (e.touches && e.touches[0] && e.touches[0].pageY);
            self.startPanX = self.panX;
            self.startPanY = self.panY;
        };

        var dragEnd = function() {
            self.isDragging = false;
            if (self.isMeasuring) {
                self.isMeasuring = false;
                self.render();
            }
        };

        var dragMove = function(e) {
            if (self.isMeasuring && self.activeTool === 'ruler') {
                self.measureCurrent = self.getHexFromMouse(e);
                self.render();
                return;
            }
            if (!self.isDragging) return;
            e.preventDefault();
            var pageX = e.pageX || (e.touches && e.touches[0] && e.touches[0].pageX);
            var pageY = e.pageY || (e.touches && e.touches[0] && e.touches[0].pageY);

            var walkX = pageX - self.startMouseX;
            var walkY = pageY - self.startMouseY;
            if (Math.abs(walkX) > 5 || Math.abs(walkY) > 5) self.isDraggingMap = true;

            var svg = document.getElementById('battlemapSvg');
            if (svg) {
                var rect = svg.getBoundingClientRect();
                var scaleX = rect.width / (self.HEX_SIZE * 1.5 * (self.HEX_COLS - 1) + self.HEX_SIZE * 2 + 12);
                var scaleY = rect.height / (self.HEX_SIZE * Math.sqrt(3) * (self.HEX_ROWS + 0.5) + 12);
                self.panX = self.startPanX + walkX / scaleX;
                self.panY = self.startPanY + walkY / scaleY;
            } else {
                self.panX = self.startPanX + walkX;
                self.panY = self.startPanY + walkY;
            }
            self.render();
        };

        if (frame) {
            frame.addEventListener('mousedown', dragStart);
            frame.addEventListener('touchstart', dragStart, { passive: false });
        }
        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);
        document.addEventListener('mousemove', dragMove);
        document.addEventListener('touchmove', dragMove, { passive: false });

        if (frame) {
            frame.addEventListener('wheel', function(e) {
                e.preventDefault();
                var rect = frame.getBoundingClientRect();
                var mouseX = e.clientX - rect.left;
                var mouseY = e.clientY - rect.top;
                self.adjustZoom(e.deltaY < 0 ? 1.1 : 0.9, mouseX, mouseY);
            }, { passive: false });
        }
    },

    // ====== EDYTOR ŻETONU ======
    openTokenEditor: function(id) {
        var c = this.getCombatant(id);
        if (!c) return;
        this.editingTokenId = id;

        var modal = document.getElementById('battlemapTokenModal');
        if (!modal) return;

        document.getElementById('bmEditImg').value = c.img || '';
        document.getElementById('bmEditSize').value = c.size || 1;
        document.getElementById('bmEditAura').value = c.aura || 0;
        document.getElementById('bmEditElev').value = c.elevation || 0;
        document.getElementById('bmEditHP').value = c.hp || 0;
        document.getElementById('bmEditMaxHP').value = c.maxHp || 0;

        // Statusy
        var statusMap = { '☠️': 'Zatruty', '🔥': 'Płonący', '🛡️': 'Tarcza', '💤': 'Nieprzytomny', '👁️': 'Niewidzialny', '🕸️': 'Unieruchomiony', '🩸': 'Krwawiący', '✨': 'Błogosławieństwo' };
        document.querySelectorAll('.status-chip').forEach(function(chip) {
            var val = chip.dataset.val;
            var condName = statusMap[val] || val;
            chip.classList.toggle('active', c.conditions && c.conditions.includes(condName));
        });

        modal.style.display = 'flex';
    },

    closeTokenEditor: function() {
        document.getElementById('battlemapTokenModal').style.display = 'none';
        this.editingTokenId = null;
    },

    saveTokenEditor: function() {
        var c = this.getCombatant(this.editingTokenId);
        if (c) {
            c.img = document.getElementById('bmEditImg').value.trim() || '';
            c.size = parseInt(document.getElementById('bmEditSize').value) || 1;
            c.aura = parseInt(document.getElementById('bmEditAura').value) || 0;
            c.elevation = parseInt(document.getElementById('bmEditElev').value) || 0;
            c.hp = parseInt(document.getElementById('bmEditHP').value) || c.hp || 0;
            c.maxHp = parseInt(document.getElementById('bmEditMaxHP').value) || c.maxHp || c.hp || 10;

            // Statusy
            var statusMap = { '☠️': 'Zatruty', '🔥': 'Płonący', '🛡️': 'Tarcza', '💤': 'Nieprzytomny', '👁️': 'Niewidzialny', '🕸️': 'Unieruchomiony', '🩸': 'Krwawiący', '✨': 'Błogosławieństwo' };
            if (!c.conditions) c.conditions = [];
            document.querySelectorAll('.status-chip.active').forEach(function(chip) {
                var condName = statusMap[chip.dataset.val] || chip.dataset.val;
                if (!c.conditions.includes(condName)) c.conditions.push(condName);
            });
            document.querySelectorAll('.status-chip:not(.active)').forEach(function(chip) {
                var condName = statusMap[chip.dataset.val] || chip.dataset.val;
                c.conditions = c.conditions.filter(function(cond) { return cond !== condName; });
            });

            if (typeof renderBattle === 'function') renderBattle();
            if (typeof saveBattleState === 'function') saveBattleState();
            if (typeof addBattleLog === 'function') addBattleLog('✎ Zaktualizowano żeton: ' + c.name);
            this.render();
        }
        this.closeTokenEditor();
    },

    // ====== INICJALIZACJA ======
    init: function() {
        if (this.initialized) return;
        this.initialized = true;

        // Ustaw domyślny stan
        this.setTool('token');

        // Eventy
        this.initEvents();

        // Przyciski modala
        document.getElementById('bmSaveToken')?.addEventListener('click', function() {
            BATTLEMAP.saveTokenEditor();
        });
        document.getElementById('bmCancelToken')?.addEventListener('click', function() {
            BATTLEMAP.closeTokenEditor();
        });

        // Zamknięcie modala kliknięciem tła
        document.getElementById('battlemapTokenModal')?.addEventListener('click', function(e) {
            if (e.target === this) BATTLEMAP.closeTokenEditor();
        });

        // ESC zamyka modal
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                var modal = document.getElementById('battlemapTokenModal');
                if (modal && modal.style.display === 'flex') {
                    BATTLEMAP.closeTokenEditor();
                }
            }
        });

        // Pierwszy render
        this.render();
        console.log('🗺️ Battlemap zainicjalizowany');
    }
};

// Eksport
window.BATTLEMAP = BATTLEMAP;

// Auto-inicjalizacja po załadowaniu
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        if (typeof BATTLEMAP !== 'undefined' && !BATTLEMAP.initialized) {
            BATTLEMAP.init();
        }
    }, 500);

     // ====== INICJALIZACJA Z OPOŹNIENIEM ======
    init: function() {
        if (this.initialized) return;
        
        // Sprawdź czy combatants istnieje
        if (typeof combatants === 'undefined') {
            console.warn('🗺️ Battlemap: combatants nie istnieje, próbuję ponownie za 500ms');
            var self = this;
            setTimeout(function() {
                self.init();
            }, 500);
            return;
        }
        
        // Sprawdź czy kontener istnieje
        var grid = document.getElementById('battlemapGrid');
        if (!grid) {
            console.warn('🗺️ Battlemap: kontener battlemapGrid nie istnieje, próbuję ponownie za 300ms');
            var self2 = this;
            setTimeout(function() {
                self2.init();
            }, 300);
            return;
        }
        
        this.initialized = true;
        console.log('🗺️ Battlemap inicjalizacja...');
        
        // Ustaw domyślny stan
        this.setTool('token');
        
        // Eventy
        this.initEvents();
        
        // Przyciski modala
        document.getElementById('bmSaveToken')?.addEventListener('click', function() {
            BATTLEMAP.saveTokenEditor();
        });
        document.getElementById('bmCancelToken')?.addEventListener('click', function() {
            BATTLEMAP.closeTokenEditor();
        });
        
        // Zamknięcie modala kliknięciem tła
        document.getElementById('battlemapTokenModal')?.addEventListener('click', function(e) {
            if (e.target === this) BATTLEMAP.closeTokenEditor();
        });
        
        // ESC zamyka modal
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                var modal = document.getElementById('battlemapTokenModal');
                if (modal && modal.style.display === 'flex') {
                    BATTLEMAP.closeTokenEditor();
                }
            }
        });
        
        // Pierwszy render z opóźnieniem (czekamy aż DOM się w pełni załaduje)
        var self3 = this;
        setTimeout(function() {
            self3.render();
            console.log('🗺️ Battlemap: pierwszy render wykonany');
        }, 100);
        
        // Drugi render po dłuższym czasie (na wszelki wypadek)
        setTimeout(function() {
            self3.render();
        }, 500);
    }
};

// Eksport
window.BATTLEMAP = BATTLEMAP;

// Auto-inicjalizacja po załadowaniu
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        if (typeof BATTLEMAP !== 'undefined' && !BATTLEMAP.initialized) {
            BATTLEMAP.init();
        }
    }, 300);
});

// Dodatkowa inicjalizacja po pełnym załadowaniu
window.addEventListener('load', function() {
    setTimeout(function() {
        if (typeof BATTLEMAP !== 'undefined' && !BATTLEMAP.initialized) {
            BATTLEMAP.init();
        }
        if (typeof BATTLEMAP !== 'undefined' && BATTLEMAP.initialized) {
            BATTLEMAP.render();
        }
    }, 200);
});