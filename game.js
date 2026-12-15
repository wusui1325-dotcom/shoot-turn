(() => {
  'use strict';

  // Logical coordinates
  const CLASSIC_W = 360;
  const CLASSIC_H = 520;
  const ARENA_W = 460;
  const ARENA_H = 650;
  const WALL_BORDER = 14;

  // Classic mode constants
  const PLAYER_RADIUS = 13;
  const TARGET_RADIUS = 14.5;
  const BULLET_RADIUS = 5.2;
  const BASE_BULLET_SPEED = 470;
  const MAX_FLIGHT_SECONDS = 60.0;
  const DRAG_DEADZONE = 10;

  // Arena mode constants (complex maze 1v5 free-for-all)
  const ARENA_FIGHTER_RADIUS = 11.5;
  const ARENA_BULLET_RADIUS = 4.4;
  const ARENA_BULLET_SPEED = 415;
  const ARENA_BULLET_MAX_BOUNCES = 5;
  const ARENA_BULLET_MAX_LIFE = 6.5;
  const ARENA_PLAYER_SPEED = 142;
  const ARENA_AI_SPEED = 114;
  const ARENA_MAX_AMMO = 3;
  const ARENA_RELOAD_TIME = 1.35;
  const ARENA_SHOOT_COOLDOWN = 0.24;
  const ARENA_GRID_STEP = 14;

  // 10 globally elevated architectural mazes for Classic Mode:
  // Stage 01: clean guided bank-shot onboarding (pure specular).
  // Stages 02-05: tighter multi-baffle corridors with gradually rising stealth deflection.
  // Stages 06-10: dense multi-room labyrinths with stronger tease-and-hunt steering.
  const LEVELS = [
    {
      name: '01',
      rigStrength: 0.0,
      maxDeg: 0.0,
      minKillBounces: 99,
      player: { x: 96, y: 422 },
      target: { x: 264, y: 112 },
      guide: { bankX: 341, bankY: 186 },
      walls: [
        { x: 14, y: 254, w: 214, h: 12 },
        { x: 14, y: 138, w: 126, h: 12 }
      ]
    },
    {
      name: '02',
      rigStrength: 0.36,
      maxDeg: 2.6,
      minKillBounces: 10,
      player: { x: 180, y: 440 },
      target: { x: 180, y: 84 },
      walls: [
        { x: 82, y: 350, w: 196, h: 12 },
        { x: 14, y: 258, w: 130, h: 12 },
        { x: 216, y: 258, w: 130, h: 12 },
        { x: 112, y: 168, w: 136, h: 12 },
        { x: 174, y: 168, w: 12, h: 62 }
      ]
    },
    {
      name: '03',
      rigStrength: 0.54,
      maxDeg: 3.4,
      minKillBounces: 9,
      player: { x: 72, y: 446 },
      target: { x: 288, y: 86 },
      walls: [
        { x: 14, y: 356, w: 204, h: 12 },
        { x: 206, y: 282, w: 12, h: 86 },
        { x: 142, y: 242, w: 204, h: 12 },
        { x: 72, y: 168, w: 12, h: 118 },
        { x: 72, y: 168, w: 146, h: 12 },
        { x: 206, y: 86, w: 12, h: 94 },
        { x: 14, y: 98, w: 106, h: 12 }
      ]
    },
    {
      name: '04',
      rigStrength: 0.72,
      maxDeg: 4.2,
      minKillBounces: 8,
      player: { x: 286, y: 448 },
      target: { x: 72, y: 80 },
      walls: [
        { x: 14, y: 378, w: 210, h: 12 },
        { x: 212, y: 300, w: 12, h: 90 },
        { x: 96, y: 300, w: 116, h: 12 },
        { x: 96, y: 218, w: 12, h: 94 },
        { x: 158, y: 218, w: 188, h: 12 },
        { x: 158, y: 136, w: 12, h: 94 },
        { x: 14, y: 148, w: 94, h: 12 },
        { x: 224, y: 74, w: 12, h: 88 }
      ]
    },
    {
      name: '05',
      rigStrength: 0.88,
      maxDeg: 4.8,
      minKillBounces: 8,
      player: { x: 68, y: 450 },
      target: { x: 68, y: 76 },
      walls: [
        { x: 14, y: 376, w: 244, h: 12 },
        { x: 246, y: 298, w: 12, h: 90 },
        { x: 132, y: 298, w: 114, h: 12 },
        { x: 14, y: 226, w: 188, h: 12 },
        { x: 254, y: 162, w: 92, h: 12 },
        { x: 184, y: 162, w: 12, h: 76 },
        { x: 84, y: 148, w: 100, h: 12 },
        { x: 154, y: 14, w: 12, h: 82 },
        { x: 248, y: 78, w: 12, h: 96 },
        { x: 138, y: 426, w: 12, h: 80 }
      ]
    },
    {
      name: '06',
      rigStrength: 1.0,
      maxDeg: 5.4,
      minKillBounces: 9,
      player: { x: 180, y: 456 },
      target: { x: 294, y: 72 },
      walls: [
        { x: 96, y: 396, w: 12, h: 110 },
        { x: 252, y: 396, w: 12, h: 110 },
        { x: 96, y: 330, w: 104, h: 12 },
        { x: 252, y: 256, w: 12, h: 92 },
        { x: 14, y: 256, w: 154, h: 12 },
        { x: 156, y: 176, w: 12, h: 80 },
        { x: 156, y: 176, w: 124, h: 12 },
        { x: 76, y: 104, w: 12, h: 96 },
        { x: 76, y: 104, w: 142, h: 12 },
        { x: 218, y: 14, w: 12, h: 102 },
        { x: 294, y: 218, w: 52, h: 12 },
        { x: 14, y: 330, w: 42, h: 12 }
      ]
    },
    {
      name: '07',
      rigStrength: 1.15,
      maxDeg: 6.0,
      minKillBounces: 9,
      player: { x: 58, y: 458 },
      target: { x: 300, y: 458 },
      walls: [
        { x: 174, y: 276, w: 12, h: 230 },
        { x: 14, y: 404, w: 102, h: 12 },
        { x: 244, y: 404, w: 102, h: 12 },
        { x: 104, y: 334, w: 70, h: 12 },
        { x: 186, y: 334, w: 70, h: 12 },
        { x: 58, y: 264, w: 12, h: 82 },
        { x: 290, y: 264, w: 12, h: 82 },
        { x: 58, y: 264, w: 80, h: 12 },
        { x: 222, y: 264, w: 80, h: 12 },
        { x: 126, y: 192, w: 108, h: 12 },
        { x: 14, y: 188, w: 54, h: 12 },
        { x: 292, y: 188, w: 54, h: 12 },
        { x: 94, y: 106, w: 12, h: 98 },
        { x: 254, y: 106, w: 12, h: 98 },
        { x: 174, y: 14, w: 12, h: 122 }
      ]
    },
    {
      name: '08',
      rigStrength: 1.3,
      maxDeg: 6.6,
      minKillBounces: 10,
      player: { x: 298, y: 460 },
      target: { x: 180, y: 66 },
      walls: [
        { x: 14, y: 406, w: 222, h: 12 },
        { x: 224, y: 338, w: 12, h: 80 },
        { x: 282, y: 338, w: 64, h: 12 },
        { x: 126, y: 338, w: 98, h: 12 },
        { x: 64, y: 266, w: 12, h: 84 },
        { x: 64, y: 266, w: 214, h: 12 },
        { x: 266, y: 196, w: 12, h: 82 },
        { x: 14, y: 196, w: 184, h: 12 },
        { x: 186, y: 128, w: 12, h: 80 },
        { x: 248, y: 128, w: 98, h: 12 },
        { x: 74, y: 128, w: 112, h: 12 },
        { x: 122, y: 14, w: 12, h: 68 },
        { x: 226, y: 14, w: 12, h: 68 },
        { x: 122, y: 446, w: 12, h: 60 }
      ]
    },
    {
      name: '09',
      rigStrength: 1.45,
      maxDeg: 7.4,
      minKillBounces: 10,
      player: { x: 58, y: 460 },
      target: { x: 300, y: 66 },
      walls: [
        { x: 112, y: 404, w: 12, h: 102 },
        { x: 112, y: 404, w: 174, h: 12 },
        { x: 274, y: 332, w: 12, h: 84 },
        { x: 14, y: 344, w: 54, h: 12 },
        { x: 132, y: 332, w: 142, h: 12 },
        { x: 68, y: 262, w: 12, h: 94 },
        { x: 68, y: 262, w: 156, h: 12 },
        { x: 282, y: 262, w: 64, h: 12 },
        { x: 212, y: 192, w: 12, h: 82 },
        { x: 14, y: 192, w: 134, h: 12 },
        { x: 136, y: 122, w: 12, h: 82 },
        { x: 136, y: 122, w: 150, h: 12 },
        { x: 68, y: 68, w: 12, h: 72 },
        { x: 224, y: 14, w: 12, h: 66 },
        { x: 192, y: 444, w: 12, h: 62 }
      ]
    },
    {
      name: '10',
      rigStrength: 1.65,
      maxDeg: 8.2,
      minKillBounces: 11,
      player: { x: 180, y: 462 },
      target: { x: 180, y: 62 },
      walls: [
        { x: 62, y: 406, w: 236, h: 12 },
        { x: 62, y: 338, w: 12, h: 80 },
        { x: 286, y: 338, w: 12, h: 80 },
        { x: 124, y: 338, w: 112, h: 12 },
        { x: 14, y: 278, w: 110, h: 12 },
        { x: 236, y: 278, w: 110, h: 12 },
        { x: 174, y: 204, w: 12, h: 134 },
        { x: 62, y: 204, w: 66, h: 12 },
        { x: 232, y: 204, w: 66, h: 12 },
        { x: 62, y: 134, w: 12, h: 82 },
        { x: 286, y: 134, w: 12, h: 82 },
        { x: 118, y: 134, w: 124, h: 12 },
        { x: 14, y: 134, w: 48, h: 12 },
        { x: 298, y: 134, w: 48, h: 12 },
        { x: 112, y: 14, w: 12, h: 68 },
        { x: 236, y: 14, w: 12, h: 68 }
      ]
    }
  ];

  // Complex Architectural Labyrinth for Arena Mode (460 x 650, 6 fighters: You + 5 AI)
  const ARENA_MAP = {
    walls: [
      // Upper chambers
      { x: 118, y: 14, w: 12, h: 92 },
      { x: 330, y: 14, w: 12, h: 92 },
      { x: 176, y: 108, w: 108, h: 12 },
      { x: 14, y: 164, w: 92, h: 12 },
      { x: 354, y: 164, w: 92, h: 12 },
      { x: 146, y: 164, w: 12, h: 78 },
      { x: 302, y: 164, w: 12, h: 78 },
      // Central tactical hall
      { x: 74, y: 242, w: 84, h: 12 },
      { x: 302, y: 242, w: 84, h: 12 },
      { x: 204, y: 256, w: 52, h: 12 },
      { x: 196, y: 318, w: 68, h: 14 },
      { x: 204, y: 382, w: 52, h: 12 },
      { x: 74, y: 304, w: 12, h: 102 },
      { x: 374, y: 304, w: 12, h: 102 },
      // Lower chambers
      { x: 146, y: 408, w: 12, h: 78 },
      { x: 302, y: 408, w: 12, h: 78 },
      { x: 14, y: 474, w: 92, h: 12 },
      { x: 354, y: 474, w: 92, h: 12 },
      { x: 176, y: 530, w: 108, h: 12 },
      { x: 118, y: 544, w: 12, h: 92 },
      { x: 330, y: 544, w: 12, h: 92 }
    ],
    spawns: [
      { id: 'player', name: '你', isPlayer: true, x: 230, y: 592, color: '#17181C', light: '#3A3D47', ring: 'rgba(23, 24, 28, 0.16)' },
      { id: 'ai1', name: 'A1', isPlayer: false, x: 230, y: 58, color: '#2563EB', light: '#3B82F6', ring: 'rgba(37, 99, 235, 0.22)' },
      { id: 'ai2', name: 'A2', isPlayer: false, x: 64, y: 88, color: '#D97706', light: '#F59E0B', ring: 'rgba(217, 119, 6, 0.22)' },
      { id: 'ai3', name: 'A3', isPlayer: false, x: 396, y: 88, color: '#7C3AED', light: '#8B5CF6', ring: 'rgba(124, 58, 237, 0.22)' },
      { id: 'ai4', name: 'A4', isPlayer: false, x: 64, y: 562, color: '#EA580C', light: '#F97316', ring: 'rgba(234, 88, 12, 0.22)' },
      { id: 'ai5', name: 'A5', isPlayer: false, x: 396, y: 562, color: '#0D9488', light: '#14B8A6', ring: 'rgba(13, 148, 136, 0.22)' }
    ]
  };

  // Build full obstacle list (outer frame + interior walls)
  function buildAllWalls(interiorWalls, w, h) {
    return [
      { x: 0, y: 0, w: w, h: WALL_BORDER },
      { x: 0, y: h - WALL_BORDER, w: w, h: WALL_BORDER },
      { x: 0, y: 0, w: WALL_BORDER, h: h },
      { x: w - WALL_BORDER, y: 0, w: WALL_BORDER, h: h },
      ...interiorWalls
    ];
  }

  // Exact ray vs circle intersection
  function rayCircle(ox, oy, dx, dy, cx, cy, r, maxDist) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    if (c <= 0) {
      return { t: 0, nx: fx, ny: fy };
    }
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) * 0.5;
    if (t < 0 || t > maxDist) return null;
    const hx = ox + dx * t;
    const hy = oy + dy * t;
    const len = Math.hypot(hx - cx, hy - cy) || 1;
    return { t, nx: (hx - cx) / len, ny: (hy - cy) / len };
  }

  // Exact ray vs Minkowski-expanded AABB (rounded rectangle of radius r)
  function rayRoundedRect(ox, oy, dx, dy, rect, r, maxDist) {
    let bestT = maxDist;
    let bestNx = 0;
    let bestNy = 0;
    let hit = false;

    const x1 = rect.x;
    const y1 = rect.y;
    const x2 = rect.x + rect.w;
    const y2 = rect.y + rect.h;

    if (dy > 1e-9) {
      const t = (y1 - r - oy) / dy;
      if (t >= 0 && t < bestT) {
        const hx = ox + dx * t;
        if (hx >= x1 && hx <= x2) {
          bestT = t;
          bestNx = 0;
          bestNy = -1;
          hit = true;
        }
      }
    }
    if (dy < -1e-9) {
      const t = (y2 + r - oy) / dy;
      if (t >= 0 && t < bestT) {
        const hx = ox + dx * t;
        if (hx >= x1 && hx <= x2) {
          bestT = t;
          bestNx = 0;
          bestNy = 1;
          hit = true;
        }
      }
    }
    if (dx > 1e-9) {
      const t = (x1 - r - ox) / dx;
      if (t >= 0 && t < bestT) {
        const hy = oy + dy * t;
        if (hy >= y1 && hy <= y2) {
          bestT = t;
          bestNx = -1;
          bestNy = 0;
          hit = true;
        }
      }
    }
    if (dx < -1e-9) {
      const t = (x2 + r - ox) / dx;
      if (t >= 0 && t < bestT) {
        const hy = oy + dy * t;
        if (hy >= y1 && hy <= y2) {
          bestT = t;
          bestNx = 1;
          bestNy = 0;
          hit = true;
        }
      }
    }

    if (r > 0) {
      const corners = [
        [x1, y1],
        [x2, y1],
        [x1, y2],
        [x2, y2]
      ];
      for (let i = 0; i < 4; i++) {
        const cHit = rayCircle(ox, oy, dx, dy, corners[i][0], corners[i][1], r, bestT);
        if (cHit && cHit.t < bestT && cHit.t > 1e-7) {
          if (dx * cHit.nx + dy * cHit.ny < 0) {
            bestT = cHit.t;
            bestNx = cHit.nx;
            bestNy = cHit.ny;
            hit = true;
          }
        }
      }
    }

    return hit ? { t: bestT, nx: bestNx, ny: bestNy } : null;
  }

  function raycastWalls(ox, oy, dx, dy, walls, r, maxDist) {
    let best = null;
    let limit = maxDist;
    for (let i = 0; i < walls.length; i++) {
      const h = rayRoundedRect(ox, oy, dx, dy, walls[i], r, limit);
      if (h && h.t < limit) {
        limit = h.t;
        best = h;
      }
    }
    return best;
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-9) return Math.hypot(px - ax, py - ay);
    let u = ((px - ax) * abx + (py - ay) * aby) / lenSq;
    if (u < 0) u = 0;
    else if (u > 1) u = 1;
    return Math.hypot(px - (ax + abx * u), py - (ay + aby * u));
  }

  function normalizeAngleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function rectPointDist(px, py, r) {
    const cx = Math.max(r.x, Math.min(px, r.x + r.w));
    const cy = Math.max(r.y, Math.min(py, r.y + r.h));
    return Math.hypot(px - cx, py - cy);
  }

  // Smooth circle-vs-AABB sliding collision resolution for Arena fighters
  function resolveCircleWalls(entity, radius, walls, worldW, worldH) {
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const cx = Math.max(w.x, Math.min(entity.x, w.x + w.w));
        const cy = Math.max(w.y, Math.min(entity.y, w.y + w.h));
        const dx = entity.x - cx;
        const dy = entity.y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            entity.x += (dx / dist) * push;
            entity.y += (dy / dist) * push;
          } else {
            const left = entity.x - w.x;
            const right = w.x + w.w - entity.x;
            const top = entity.y - w.y;
            const bottom = w.y + w.h - entity.y;
            const minPen = Math.min(left, right, top, bottom);
            if (minPen === left) entity.x = w.x - radius;
            else if (minPen === right) entity.x = w.x + w.w + radius;
            else if (minPen === top) entity.y = w.y - radius;
            else entity.y = w.y + w.h + radius;
          }
        }
      }
    }
    const pad = WALL_BORDER + radius + 0.5;
    entity.x = Math.max(pad, Math.min(worldW - pad, entity.x));
    entity.y = Math.max(pad, Math.min(worldH - pad, entity.y));
  }

  // Precomputed maze geodesic distance fields for Classic Mode (10px grid, <1ms per level)
  const GRID_STEP = 10;
  const GRID_COLS = Math.ceil(CLASSIC_W / GRID_STEP);
  const GRID_ROWS = Math.ceil(CLASSIC_H / GRID_STEP);

  function buildDistanceField(goalX, goalY, walls) {
    const total = GRID_COLS * GRID_ROWS;
    const dist = new Float32Array(total);
    dist.fill(1e6);
    const blocked = new Uint8Array(total);
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      const py = gy * GRID_STEP + GRID_STEP * 0.5;
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const px = gx * GRID_STEP + GRID_STEP * 0.5;
        for (let i = 0; i < walls.length; i++) {
          if (rectPointDist(px, py, walls[i]) < BULLET_RADIUS) {
            blocked[gy * GRID_COLS + gx] = 1;
            break;
          }
        }
      }
    }
    const sx = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(goalX / GRID_STEP)));
    const sy = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(goalY / GRID_STEP)));
    const sIdx = sy * GRID_COLS + sx;
    dist[sIdx] = 0;
    const queue = [sIdx];
    let head = 0;
    const dirs = [
      [1, 0, GRID_STEP], [-1, 0, GRID_STEP],
      [0, 1, GRID_STEP], [0, -1, GRID_STEP],
      [1, 1, GRID_STEP * 1.414], [-1, 1, GRID_STEP * 1.414],
      [1, -1, GRID_STEP * 1.414], [-1, -1, GRID_STEP * 1.414]
    ];
    while (head < queue.length) {
      const cur = queue[head++];
      const cx = cur % GRID_COLS;
      const cy = (cur - cx) / GRID_COLS;
      const cd = dist[cur];
      for (let d = 0; d < dirs.length; d++) {
        const nx = cx + dirs[d][0];
        const ny = cy + dirs[d][1];
        if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
        const nIdx = ny * GRID_COLS + nx;
        if (blocked[nIdx]) continue;
        const nd = cd + dirs[d][2];
        if (nd < dist[nIdx]) {
          dist[nIdx] = nd;
          queue.push(nIdx);
        }
      }
    }
    return dist;
  }

  function sampleField(field, x, y) {
    const gx = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(x / GRID_STEP)));
    const gy = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(y / GRID_STEP)));
    return field[gy * GRID_COLS + gx];
  }

  // Arena navigation grid & lightweight BFS pathfinder for AI bots
  const ARENA_GRID_COLS = Math.ceil(ARENA_W / ARENA_GRID_STEP);
  const ARENA_GRID_ROWS = Math.ceil(ARENA_H / ARENA_GRID_STEP);

  function buildArenaNavGrid(walls) {
    const total = ARENA_GRID_COLS * ARENA_GRID_ROWS;
    const blocked = new Uint8Array(total);
    const clearance = ARENA_FIGHTER_RADIUS + 3.0;
    for (let gy = 0; gy < ARENA_GRID_ROWS; gy++) {
      const py = gy * ARENA_GRID_STEP + ARENA_GRID_STEP * 0.5;
      for (let gx = 0; gx < ARENA_GRID_COLS; gx++) {
        const px = gx * ARENA_GRID_STEP + ARENA_GRID_STEP * 0.5;
        for (let i = 0; i < walls.length; i++) {
          if (rectPointDist(px, py, walls[i]) < clearance) {
            blocked[gy * ARENA_GRID_COLS + gx] = 1;
            break;
          }
        }
      }
    }
    return blocked;
  }

  function nearestWalkableCell(blocked, x, y) {
    const gx0 = Math.max(0, Math.min(ARENA_GRID_COLS - 1, Math.floor(x / ARENA_GRID_STEP)));
    const gy0 = Math.max(0, Math.min(ARENA_GRID_ROWS - 1, Math.floor(y / ARENA_GRID_STEP)));
    if (!blocked[gy0 * ARENA_GRID_COLS + gx0]) return gy0 * ARENA_GRID_COLS + gx0;
    for (let r = 1; r <= 4; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = gx0 + dx;
          const ny = gy0 + dy;
          if (nx < 0 || nx >= ARENA_GRID_COLS || ny < 0 || ny >= ARENA_GRID_ROWS) continue;
          const idx = ny * ARENA_GRID_COLS + nx;
          if (!blocked[idx]) return idx;
        }
      }
    }
    return gy0 * ARENA_GRID_COLS + gx0;
  }

  // Returns next world waypoint from (sx, sy) toward (tx, ty) along shortest walkable path
  function findArenaNextWaypoint(blocked, sx, sy, tx, ty) {
    const startIdx = nearestWalkableCell(blocked, sx, sy);
    const goalIdx = nearestWalkableCell(blocked, tx, ty);
    if (startIdx === goalIdx) return { x: tx, y: ty };

    const total = ARENA_GRID_COLS * ARENA_GRID_ROWS;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total);
    parent.fill(-1);

    const queue = [startIdx];
    visited[startIdx] = 1;
    let head = 0;
    let found = false;
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];

    while (head < queue.length) {
      const cur = queue[head++];
      if (cur === goalIdx) {
        found = true;
        break;
      }
      const cx = cur % ARENA_GRID_COLS;
      const cy = (cur - cx) / ARENA_GRID_COLS;
      for (let d = 0; d < dirs.length; d++) {
        const nx = cx + dirs[d][0];
        const ny = cy + dirs[d][1];
        if (nx < 0 || nx >= ARENA_GRID_COLS || ny < 0 || ny >= ARENA_GRID_ROWS) continue;
        const nIdx = ny * ARENA_GRID_COLS + nx;
        if (visited[nIdx] || blocked[nIdx]) continue;
        // Prevent diagonal corner cutting
        if (d >= 4) {
          if (blocked[cy * ARENA_GRID_COLS + nx] || blocked[ny * ARENA_GRID_COLS + cx]) continue;
        }
        visited[nIdx] = 1;
        parent[nIdx] = cur;
        queue.push(nIdx);
      }
    }

    if (!found) return { x: tx, y: ty };

    const path = [];
    let node = goalIdx;
    while (node !== -1 && node !== startIdx) {
      path.push(node);
      node = parent[node];
    }
    if (path.length === 0) return { x: tx, y: ty };

    // Pick 2nd or 3rd step ahead for smooth natural steering
    const pick = path[Math.max(0, path.length - Math.min(3, path.length))];
    const px = (pick % ARENA_GRID_COLS) * ARENA_GRID_STEP + ARENA_GRID_STEP * 0.5;
    const py = Math.floor(pick / ARENA_GRID_COLS) * ARENA_GRID_STEP + ARENA_GRID_STEP * 0.5;
    return { x: px, y: py };
  }

  // Multi-bounce stealth trajectory bias for Classic Mode
  function computeReflectedVelocity(
    hx, hy, vx, vy, nx, ny,
    walls, player, target,
    bounceCount, teasedTarget, minKillBounces, rigStrength, maxDegOverride,
    playerField, targetField
  ) {
    const dot = vx * nx + vy * ny;
    const rvx = vx - 2 * dot * nx;
    const rvy = vy - 2 * dot * ny;
    const baseAngle = Math.atan2(rvy, rvx);

    if (rigStrength <= 0.001 || !maxDegOverride) {
      return { vx: Math.cos(baseAngle), vy: Math.sin(baseAngle) };
    }

    const bounceRamp = Math.min(1.0, 0.4 + bounceCount * 0.12);
    const capDeg = maxDegOverride;
    const baseMinDeg = Math.min(2.8, capDeg * 0.44);
    const growthDeg = Math.min(capDeg - baseMinDeg, bounceCount * 0.28);
    const maxNudgeDeg = (baseMinDeg + growthDeg) * Math.min(1.0, rigStrength) * bounceRamp;
    const maxNudge = (maxNudgeDeg * Math.PI) / 180;

    if (maxNudge < 0.002) {
      return { vx: Math.cos(baseAngle), vy: Math.sin(baseAngle) };
    }

    const killMode = (bounceCount >= minKillBounces && teasedTarget) || bounceCount >= (minKillBounces + 8);

    const samples = 17;
    const candidates = [];
    for (let i = 0; i < samples; i++) {
      const frac = (i / (samples - 1)) * 2 - 1;
      candidates.push(baseAngle + frac * maxNudge);
    }

    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;
    const idealGrazeDist = hitTargetR + 3.8;

    if (killMode) {
      const directPlayerAngle = Math.atan2(player.y - hy, player.x - hx);
      if (Math.abs(normalizeAngleDiff(directPlayerAngle, baseAngle)) <= maxNudge) {
        candidates.push(directPlayerAngle);
      }
    } else if (!teasedTarget && rigStrength >= 0.35) {
      const dxT = target.x - hx;
      const dyT = target.y - hy;
      const distT = Math.hypot(dxT, dyT);
      if (distT > idealGrazeDist + 2) {
        const centerAng = Math.atan2(dyT, dxT);
        const tangentOff = Math.asin(Math.min(0.99, idealGrazeDist / distT));
        const candL = centerAng + tangentOff;
        const candR = centerAng - tangentOff;
        if (Math.abs(normalizeAngleDiff(candL, baseAngle)) <= maxNudge) candidates.push(candL);
        if (Math.abs(normalizeAngleDiff(candR, baseAngle)) <= maxNudge) candidates.push(candR);
      }
    }

    const lookaheadDepth = rigStrength >= 0.85 ? 6 : 5;
    let bestAngle = baseAngle;
    let bestScore = -Infinity;

    for (let c = 0; c < candidates.length; c++) {
      const ang = candidates[c];
      const cdx = Math.cos(ang);
      const cdy = Math.sin(ang);

      if (cdx * nx + cdy * ny < 0.14) continue;

      let sx = hx + nx * 0.6;
      let sy = hy + ny * 0.6;
      let sdx = cdx;
      let sdy = cdy;

      let minPlayerGeo = sampleField(playerField, sx, sy);
      let minTargetGeo = sampleField(targetField, sx, sy);
      let minTargetEuc = Infinity;
      let hitPlayerAt = -1;
      let hitTargetAt = -1;
      let totalDist = 0;

      for (let step = 0; step < lookaheadDepth; step++) {
        const wHit = raycastWalls(sx, sy, sdx, sdy, walls, BULLET_RADIUS, 1400);
        const segLen = wHit ? wHit.t : 1400;

        const pHit = rayCircle(sx, sy, sdx, sdy, player.x, player.y, hitPlayerR * 0.98, segLen);
        const tHit = rayCircle(sx, sy, sdx, sdy, target.x, target.y, hitTargetR * 1.07, segLen);

        if (tHit && (!pHit || tHit.t < pHit.t)) {
          hitTargetAt = step;
          minTargetEuc = 0;
          break;
        }
        if (pHit) {
          hitPlayerAt = step;
          totalDist += pHit.t;
          minPlayerGeo = 0;
          break;
        }

        const ex = sx + sdx * segLen;
        const ey = sy + sdy * segLen;
        const dT = pointToSegmentDist(target.x, target.y, sx, sy, ex, ey);
        if (dT < minTargetEuc) minTargetEuc = dT;

        const mx = (sx + ex) * 0.5;
        const my = (sy + ey) * 0.5;
        const gpM = sampleField(playerField, mx, my);
        const gpE = sampleField(playerField, ex, ey);
        const gtM = sampleField(targetField, mx, my);
        const gtE = sampleField(targetField, ex, ey);
        if (gpM < minPlayerGeo) minPlayerGeo = gpM;
        if (gpE < minPlayerGeo) minPlayerGeo = gpE;
        if (gtM < minTargetGeo) minTargetGeo = gtM;
        if (gtE < minTargetGeo) minTargetGeo = gtE;

        totalDist += segLen;

        if (!wHit) break;
        const dDot = sdx * wHit.nx + sdy * wHit.ny;
        sdx = sdx - 2 * dDot * wHit.nx;
        sdy = sdy - 2 * dDot * wHit.ny;
        const nLen = Math.hypot(sdx, sdy) || 1;
        sdx /= nLen;
        sdy /= nLen;
        sx = ex + wHit.nx * 0.6;
        sy = ey + wHit.ny * 0.6;
      }

      const absDiff = Math.abs(normalizeAngleDiff(ang, baseAngle));
      const normDiff = absDiff / maxNudge;
      const stealthPenalty = normDiff * normDiff * 85;

      let score = -stealthPenalty;

      if (killMode) {
        score += -minPlayerGeo * 2.5;
        if (hitPlayerAt >= 0) {
          score = 16500 - hitPlayerAt * 1400 - totalDist * 0.25 - stealthPenalty * 5;
        } else if (hitTargetAt >= 0 && rigStrength >= 0.45) {
          score -= 2200 * rigStrength;
        }
      } else {
        if (hitTargetAt >= 0 && rigStrength >= 0.45) {
          score -= 3900 * rigStrength;
        }
        if (hitPlayerAt >= 0) {
          score -= 5200 - hitPlayerAt * 600;
        } else {
          score += Math.min(totalDist, 900) * 0.06;
        }

        if (!teasedTarget && hitTargetAt < 0 && rigStrength >= 0.35) {
          if (minTargetEuc >= hitTargetR + 1.5 && minTargetEuc <= hitTargetR + 16) {
            const grazeQuality = 1 - Math.abs(minTargetEuc - idealGrazeDist) / 14;
            score += (4800 + grazeQuality * 1900) * rigStrength;
          } else {
            score -= minTargetGeo * 2.5 * rigStrength;
          }
        } else if (teasedTarget && hitTargetAt < 0) {
          score -= minPlayerGeo * 1.5 * rigStrength;
        }
      }

      if (Math.abs(cdx * nx + cdy * ny) > 0.992 && hitPlayerAt < 0) {
        score -= 220;
      }

      if (score > bestScore) {
        bestScore = score;
        bestAngle = ang;
      }
    }

    return {
      vx: Math.cos(bestAngle),
      vy: Math.sin(bestAngle)
    };
  }

  // Minimalist Web Audio tactile sound synthesizer
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.lastBounceAudio = 0;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playShoot(soft) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(soft ? 300 : 360, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.075);
      gain.gain.setValueAtTime(soft ? 0.045 : 0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    }

    playBounce(bounceCount, soft) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (soft && now - this.lastBounceAudio < 0.06) return;
      this.lastBounceAudio = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = Math.min(800, 290 + bounceCount * 14);
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.042);
      gain.gain.setValueAtTime(soft ? 0.025 : 0.052, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.052);
    }

    playSelfHit() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(46, now + 0.19);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playElim(isPlayerKill) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isPlayerKill ? 560 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(isPlayerKill ? 240 : 120, now + 0.13);
      gain.gain.setValueAtTime(isPlayerKill ? 0.1 : 0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playWin() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    }

    playFail() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [210, 140].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
  }

  // DOM references
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const boardFrame = document.getElementById('boardFrame');
  const stageLabel = document.getElementById('stageLabel');
  const progressTrack = document.getElementById('progressTrack');
  const btnModeClassic = document.getElementById('btnModeClassic');
  const btnModeArena = document.getElementById('btnModeArena');
  const ammoPips = Array.from(document.querySelectorAll('.ammo-pip'));
  const btnSound = document.getElementById('btnSound');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const iconSoundOff = document.getElementById('iconSoundOff');
  const btnRestart = document.getElementById('btnRestart');
  const hintBar = document.getElementById('hintBar');
  const hintText = document.getElementById('hintText');
  const flightBar = document.getElementById('flightBar');
  const timerText = document.getElementById('timerText');
  const bounceText = document.getElementById('bounceText');
  const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
  const arenaBar = document.getElementById('arenaBar');
  const arenaAliveText = document.getElementById('arenaAliveText');
  const arenaKillText = document.getElementById('arenaKillText');
  const arenaTip = document.getElementById('arenaTip');
  const resultOverlay = document.getElementById('resultOverlay');
  const resultTag = document.getElementById('resultTag');
  const resultTitle = document.getElementById('resultTitle');
  const resultDesc = document.getElementById('resultDesc');
  const statLabel1 = document.getElementById('statLabel1');
  const statLabel2 = document.getElementById('statLabel2');
  const statBounces = document.getElementById('statBounces');
  const statAmmo = document.getElementById('statAmmo');
  const btnPrimary = document.getElementById('btnPrimary');
  const btnSecondary = document.getElementById('btnSecondary');

  const sound = new SoundEngine();

  // Build 10 segmented progress bars for Classic Mode
  const progressSegs = [];
  for (let i = 0; i < LEVELS.length; i++) {
    const seg = document.createElement('span');
    seg.className = 'progress-seg';
    progressTrack.appendChild(seg);
    progressSegs.push(seg);
  }

  // Shared game state
  const state = {
    mode: 'classic', // 'classic' | 'arena'
    // Classic fields
    levelIndex: 0,
    level: null,
    allWalls: [],
    playerField: null,
    targetField: null,
    ammo: 3,
    phase: 'aim', // Classic: 'aim' | 'flying' | 'recover' | 'win' | 'lose'; Arena: 'playing' | 'win' | 'lose'
    recoverTimer: 0,
    pendingOutcome: null,
    speedMultiplier: 1,
    hasShotInLevel: false,
    statusNote: '',
    drag: {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      currX: 0,
      currY: 0,
      valid: false,
      angle: 0
    },
    bullet: null,
    // Shared VFX
    ripples: [],
    particles: [],
    wallFlashes: [],
    floatingTexts: [],
    shakeTime: 0,
    shakeMag: 0,
    hitFlash: 0,
    playerRecoil: 0,
    targetPulse: 0,
    lastResult: null,
    time: 0,
    // Arena fields
    arena: {
      allWalls: [],
      navBlocked: null,
      fighters: [],
      bullets: [],
      elapsed: 0,
      playerKills: 0,
      guideFade: 4.0,
      moveStick: {
        active: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        currX: 0,
        currY: 0,
        vx: 0,
        vy: 0
      },
      keys: {
        up: false,
        down: false,
        left: false,
        right: false
      }
    }
  };

  function getWorldSize() {
    if (state.mode === 'arena') {
      return { w: ARENA_W, h: ARENA_H };
    }
    return { w: CLASSIC_W, h: CLASSIC_H };
  }

  // Viewport scaling metrics
  let renderScale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let dpr = 1;

  function resizeCanvas() {
    const rect = boardFrame.getBoundingClientRect();
    const { w, h } = getWorldSize();
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    const sx = rect.width / w;
    const sy = rect.height / h;
    renderScale = Math.min(sx, sy);
    offsetX = (rect.width - w * renderScale) * 0.5;
    offsetY = (rect.height - h * renderScale) * 0.5;
  }

  function clientToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - offsetX) / renderScale,
      y: (clientY - rect.top - offsetY) / renderScale
    };
  }

  function clearVFX() {
    state.ripples = [];
    state.particles = [];
    state.wallFlashes = [];
    state.floatingTexts = [];
    state.shakeTime = 0;
    state.shakeMag = 0;
    state.hitFlash = 0;
    state.playerRecoil = 0;
    state.targetPulse = 0;
  }

  function resetInputs() {
    state.drag.active = false;
    state.drag.valid = false;
    state.drag.pointerId = null;
    state.arena.moveStick.active = false;
    state.arena.moveStick.pointerId = null;
    state.arena.moveStick.vx = 0;
    state.arena.moveStick.vy = 0;
    state.arena.keys.up = false;
    state.arena.keys.down = false;
    state.arena.keys.left = false;
    state.arena.keys.right = false;
  }

  function updateModeButtons() {
    const isClassic = state.mode === 'classic';
    btnModeClassic.classList.toggle('active', isClassic);
    btnModeClassic.setAttribute('aria-selected', String(isClassic));
    btnModeArena.classList.toggle('active', !isClassic);
    btnModeArena.setAttribute('aria-selected', String(!isClassic));
    progressTrack.classList.toggle('hidden', !isClassic);
    btnRestart.setAttribute('aria-label', isClassic ? '從第 01 關重新開始' : '重新開始混戰');
    btnRestart.setAttribute('title', isClassic ? '從第 01 關重來' : '重新開始混戰');
  }

  function switchMode(newMode) {
    if (state.mode === newMode && (newMode === 'classic' ? state.level : state.arena.fighters.length > 0)) {
      return;
    }
    state.mode = newMode;
    updateModeButtons();
    resetInputs();
    clearVFX();
    resultOverlay.classList.add('hidden');
    if (newMode === 'classic') {
      loadLevel(state.levelIndex || 0);
    } else {
      startArenaMatch();
    }
    resizeCanvas();
  }

  // ==================== CLASSIC MODE ====================

  function updateProgressTrack() {
    progressSegs.forEach((seg, idx) => {
      seg.classList.remove('done', 'current');
      if (idx < state.levelIndex) seg.classList.add('done');
      else if (idx === state.levelIndex) seg.classList.add('current');
    });
  }

  function loadLevel(index) {
    state.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    state.level = LEVELS[state.levelIndex];
    state.allWalls = buildAllWalls(state.level.walls, CLASSIC_W, CLASSIC_H);
    state.playerField = buildDistanceField(state.level.player.x, state.level.player.y, state.allWalls);
    state.targetField = buildDistanceField(state.level.target.x, state.level.target.y, state.allWalls);
    state.ammo = 3;
    state.phase = 'aim';
    state.recoverTimer = 0;
    state.pendingOutcome = null;
    state.speedMultiplier = 1;
    state.hasShotInLevel = false;
    state.statusNote = '';
    state.bullet = null;
    state.lastResult = null;
    clearVFX();
    resetInputs();

    stageLabel.textContent = `${state.level.name} / ${String(LEVELS.length).padStart(2, '0')}`;
    resultOverlay.classList.add('hidden');
    updateProgressTrack();
    updateSpeedButtons();
    updateHUD();
  }

  function updateSpeedButtons() {
    speedBtns.forEach((btn) => {
      const sp = Number(btn.dataset.speed);
      btn.classList.toggle('active', sp === state.speedMultiplier);
    });
  }

  function updateHUD() {
    if (state.mode === 'arena') {
      hintBar.classList.add('hidden');
      flightBar.classList.add('hidden');
      arenaBar.classList.remove('hidden');

      const player = state.arena.fighters[0];
      const curAmmo = player && player.alive ? player.ammo : 0;
      ammoPips.forEach((pip, idx) => {
        pip.classList.remove('spent', 'active-flight');
        if (idx >= curAmmo) {
          pip.classList.add('spent');
        }
      });

      let aliveCount = 0;
      for (let i = 0; i < state.arena.fighters.length; i++) {
        if (state.arena.fighters[i].alive) aliveCount++;
      }
      arenaAliveText.textContent = `${aliveCount} / ${state.arena.fighters.length}`;
      arenaKillText.textContent = String(state.arena.playerKills);
      return;
    }

    arenaBar.classList.add('hidden');
    const flying = state.phase === 'flying';

    ammoPips.forEach((pip, idx) => {
      pip.classList.remove('spent', 'active-flight');
      if (flying && idx === state.ammo) {
        pip.classList.add('active-flight');
      } else if (idx >= state.ammo) {
        pip.classList.add('spent');
      }
    });

    if (flying) {
      hintBar.classList.add('hidden');
      flightBar.classList.remove('hidden');
      const elapsed = state.bullet ? state.bullet.flightTime : 0;
      const secs = Math.min(60, Math.floor(elapsed));
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      timerText.textContent = `${mm}:${ss} / 01:00`;
      bounceText.textContent = String(state.bullet ? state.bullet.bounces : 0);
    } else {
      flightBar.classList.add('hidden');
      hintBar.classList.remove('hidden');
      if (state.statusNote) {
        hintText.textContent = state.statusNote;
      } else if (state.levelIndex === 0 && !state.hasShotInLevel) {
        hintText.textContent = '按住任意處拖動瞄準，利用右側牆面反彈命中目標';
      } else if (state.phase === 'aim') {
        hintText.textContent = `剩餘 ${state.ammo} 顆子彈，拖動任意位置射擊`;
      } else {
        hintText.textContent = '';
      }
    }
  }

  function showResult(type, title, desc, stat1Val, stat2Val) {
    state.phase = type;
    state.lastResult = type;
    resultTag.textContent = type === 'win'
      ? (state.mode === 'arena' ? 'VICTORY' : 'CLEARED')
      : 'DEFEAT';
    resultTag.classList.toggle('win', type === 'win');
    resultTitle.textContent = title;
    resultDesc.textContent = desc;

    if (state.mode === 'arena') {
      statLabel1.textContent = '擊敗人數';
      statLabel2.textContent = '存活時間';
      statBounces.textContent = String(stat1Val);
      statAmmo.textContent = String(stat2Val);
      btnPrimary.textContent = '再來一局';
      btnSecondary.classList.add('hidden');
    } else {
      statLabel1.textContent = '反彈次數';
      statLabel2.textContent = '剩餘子彈';
      statBounces.textContent = String(stat1Val);
      statAmmo.textContent = String(state.ammo);
      if (type === 'win') {
        const isLast = state.levelIndex === LEVELS.length - 1;
        btnPrimary.textContent = isLast ? '回到第 01 關' : '下一關';
        btnSecondary.classList.remove('hidden');
      } else {
        btnPrimary.textContent = '回到第 01 關';
        btnSecondary.classList.add('hidden');
      }
    }

    if (type === 'win') sound.playWin();
    else sound.playFail();

    updateHUD();
    resultOverlay.classList.remove('hidden');
  }

  function spawnBounceEffect(x, y, nx, ny, accentColor) {
    state.ripples.push({ x, y, r: 3, alpha: 0.42, color: '#17181C', speed: 64, width: 1.15 });
    state.wallFlashes.push({ x, y, alpha: 0.8, r: 6.0 });
    const baseAng = Math.atan2(ny, nx);
    const count = 4;
    for (let i = 0; i < count; i++) {
      const ang = baseAng + (Math.random() - 0.5) * 1.4;
      const spd = 48 + Math.random() * 72;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 2.8 + Math.random() * 2.6,
        alpha: 0.75,
        life: 0.18 + Math.random() * 0.12,
        maxLife: 0.3,
        color: i === 0 ? (accentColor || '#DC2626') : '#52545C'
      });
    }
  }

  function triggerTargetHitEffect(x, y) {
    state.targetPulse = 1.0;
    state.ripples.push({ x, y, r: 8, alpha: 0.92, color: '#0D9488', speed: 125, width: 2.2 });
    state.ripples.push({ x, y, r: 4, alpha: 0.6, color: '#17181C', speed: 80, width: 1.3 });
    const count = 14;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = 70 + Math.random() * 115;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 4 + Math.random() * 4.5,
        alpha: 1,
        life: 0.38 + Math.random() * 0.18,
        maxLife: 0.56,
        color: i % 2 === 0 ? '#0D9488' : '#17181C'
      });
    }
  }

  function triggerSelfHitEffect(x, y) {
    state.shakeTime = 0.36;
    state.shakeMag = 7.0;
    state.hitFlash = 1.0;
    state.playerRecoil = 1.0;

    state.ripples.push({ x, y, r: 8, alpha: 0.95, color: '#DC2626', speed: 128, width: 2.4 });
    state.ripples.push({ x, y, r: 4, alpha: 0.7, color: '#17181C', speed: 82, width: 1.5 });

    const count = 18;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
      const spd = 80 + Math.random() * 155;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 4.5 + Math.random() * 5.2,
        alpha: 1,
        life: 0.4 + Math.random() * 0.2,
        maxLife: 0.6,
        color: i % 2 === 0 ? '#DC2626' : '#17181C'
      });
    }

    state.floatingTexts.push({
      x,
      y: y - 22,
      text: '擊中自己  -1',
      alpha: 1,
      life: 0.95,
      maxLife: 0.95,
      color: '#DC2626'
    });

    sound.playSelfHit();
  }

  function triggerFighterElimEffect(victim, killer) {
    const isPlayerVictim = victim.isPlayer;
    const isPlayerKiller = killer && killer.isPlayer && !isPlayerVictim;
    const accent = isPlayerVictim ? '#DC2626' : victim.color;

    if (isPlayerVictim) {
      state.shakeTime = 0.38;
      state.shakeMag = 7.5;
      state.hitFlash = 1.0;
    } else if (isPlayerKiller) {
      state.shakeTime = 0.18;
      state.shakeMag = 3.2;
    }

    state.ripples.push({ x: victim.x, y: victim.y, r: 7, alpha: 0.95, color: accent, speed: 120, width: 2.2 });
    state.ripples.push({ x: victim.x, y: victim.y, r: 4, alpha: 0.65, color: '#17181C', speed: 78, width: 1.3 });

    const count = 16;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = 72 + Math.random() * 138;
      state.particles.push({
        x: victim.x,
        y: victim.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 4 + Math.random() * 4.5,
        alpha: 1,
        life: 0.38 + Math.random() * 0.18,
        maxLife: 0.56,
        color: i % 2 === 0 ? accent : '#17181C'
      });
    }

    let label = '';
    if (killer && killer.id === victim.id) {
      label = `${victim.name} 自傷淘汰`;
    } else if (killer) {
      label = `${killer.name} 擊敗 ${victim.name}`;
    } else {
      label = `${victim.name} 淘汰`;
    }

    state.floatingTexts.push({
      x: Math.max(58, Math.min(ARENA_W - 58, victim.x)),
      y: Math.max(42, victim.y - 20),
      text: label,
      alpha: 1,
      life: 1.15,
      maxLife: 1.15,
      color: isPlayerVictim ? '#DC2626' : (isPlayerKiller ? '#0D9488' : '#17181C')
    });

    if (isPlayerVictim) sound.playSelfHit();
    else sound.playElim(isPlayerKiller);
  }

  function fireBullet(angle) {
    if (state.phase !== 'aim' || state.ammo <= 0) return;
    state.ammo -= 1;
    state.hasShotInLevel = true;
    state.statusNote = '';
    state.phase = 'flying';
    state.speedMultiplier = 1;
    updateSpeedButtons();

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const startX = state.level.player.x;
    const startY = state.level.player.y;

    const baseMin = state.level.minKillBounces;
    const minKillBounces = baseMin + Math.floor(Math.random() * 3);

    state.bullet = {
      x: startX,
      y: startY,
      dx,
      dy,
      bounces: 0,
      flightTime: 0,
      leftPlayer: false,
      teasedTarget: false,
      minKillBounces
    };

    sound.playShoot(false);
    updateHUD();
  }

  function handleBulletLost(reason, finalBounces, hitX, hitY) {
    state.bullet = null;
    if (reason === 'self') {
      triggerSelfHitEffect(hitX, hitY);
    } else if (reason === 'timeout') {
      state.floatingTexts.push({
        x: state.level.player.x,
        y: state.level.player.y - 22,
        text: '子彈逾時  -1',
        alpha: 1,
        life: 0.95,
        maxLife: 0.95,
        color: '#52545C'
      });
    }

    if (state.ammo <= 0) {
      const title = reason === 'self' ? '擊中自己 · 彈藥歸零' : '彈藥耗盡';
      const desc = reason === 'self'
        ? `反彈 ${finalBounces} 次後擊中自己，剩餘子彈歸零，將回到第 01 關。`
        : '子彈飛行逾時，3 顆子彈已全部耗盡，將回到第 01 關。';
      if (reason === 'self') {
        state.phase = 'recover';
        state.recoverTimer = 0.5;
        state.pendingOutcome = { type: 'lose', title, desc, stat1: finalBounces, stat2: 0 };
        updateHUD();
      } else {
        showResult('lose', title, desc, finalBounces, 0);
      }
    } else {
      state.statusNote = reason === 'self'
        ? `擊中自己，扣除 1 顆子彈（剩餘 ${state.ammo} 顆）`
        : `子彈逾時，扣除 1 顆子彈（剩餘 ${state.ammo} 顆）`;
      state.phase = 'recover';
      state.recoverTimer = reason === 'self' ? 0.55 : 0.25;
      state.pendingOutcome = null;
      updateHUD();
    }
  }

  function stepClassicBullet(realDt) {
    const b = state.bullet;
    if (!b || state.phase !== 'flying') return;

    b.flightTime += realDt * state.speedMultiplier;
    if (b.flightTime >= MAX_FLIGHT_SECONDS) {
      handleBulletLost('timeout', b.bounces, b.x, b.y);
      return;
    }

    let remaining = BASE_BULLET_SPEED * state.speedMultiplier * realDt;
    const maxSubsteps = 56;
    let sub = 0;
    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;

    while (remaining > 1e-5 && sub < maxSubsteps) {
      sub++;

      if (!b.leftPlayer) {
        const distP = Math.hypot(b.x - state.level.player.x, b.y - state.level.player.y);
        if (distP > hitPlayerR + 4) {
          b.leftPlayer = true;
        }
      }

      const wHit = raycastWalls(b.x, b.y, b.dx, b.dy, state.allWalls, BULLET_RADIUS, remaining);
      const stepLimit = wHit ? wHit.t : remaining;

      const tHit = rayCircle(
        b.x,
        b.y,
        b.dx,
        b.dy,
        state.level.target.x,
        state.level.target.y,
        hitTargetR,
        stepLimit
      );

      let pHit = null;
      if (b.leftPlayer || b.bounces >= 1) {
        pHit = rayCircle(
          b.x,
          b.y,
          b.dx,
          b.dy,
          state.level.player.x,
          state.level.player.y,
          hitPlayerR,
          stepLimit
        );
      }

      if (!b.teasedTarget && !tHit) {
        const ex = b.x + b.dx * stepLimit;
        const ey = b.y + b.dy * stepLimit;
        const dT = pointToSegmentDist(state.level.target.x, state.level.target.y, b.x, b.y, ex, ey);
        if (dT <= hitTargetR + 20) {
          b.teasedTarget = true;
          state.targetPulse = 0.85;
          state.ripples.push({
            x: state.level.target.x,
            y: state.level.target.y,
            r: TARGET_RADIUS,
            alpha: 0.45,
            color: '#0D9488',
            speed: 54,
            width: 1.2
          });
        }
      }

      if (tHit && (!pHit || tHit.t <= pHit.t)) {
        const hx = b.x + b.dx * tHit.t;
        const hy = b.y + b.dy * tHit.t;
        const finalBounces = b.bounces;
        state.bullet = null;
        triggerTargetHitEffect(hx, hy);
        const msg = finalBounces === 0
          ? '直線命中目標。'
          : `經過 ${finalBounces} 次反彈成功命中目標。`;
        state.phase = 'recover';
        state.recoverTimer = 0.34;
        state.pendingOutcome = { type: 'win', title: '目標命中', desc: msg, stat1: finalBounces, stat2: state.ammo };
        updateHUD();
        return;
      }

      if (pHit) {
        const hx = b.x + b.dx * pHit.t;
        const hy = b.y + b.dy * pHit.t;
        handleBulletLost('self', b.bounces, hx, hy);
        return;
      }

      if (wHit) {
        b.x += b.dx * wHit.t;
        b.y += b.dy * wHit.t;
        b.bounces += 1;
        b.leftPlayer = true;

        const nextVel = computeReflectedVelocity(
          b.x,
          b.y,
          b.dx,
          b.dy,
          wHit.nx,
          wHit.ny,
          state.allWalls,
          state.level.player,
          state.level.target,
          b.bounces,
          b.teasedTarget,
          b.minKillBounces,
          state.level.rigStrength,
          state.level.maxDeg || 0,
          state.playerField,
          state.targetField
        );
        b.dx = nextVel.vx;
        b.dy = nextVel.vy;
        b.x += wHit.nx * 0.45;
        b.y += wHit.ny * 0.45;

        spawnBounceEffect(b.x, b.y, wHit.nx, wHit.ny, '#DC2626');
        if (state.speedMultiplier <= 3 || b.bounces % 2 === 1) {
          sound.playBounce(b.bounces, false);
        }

        remaining = Math.max(0, remaining - wHit.t);
      } else {
        b.x += b.dx * remaining;
        b.y += b.dy * remaining;
        remaining = 0;
      }
    }

    updateHUD();
  }

  // ==================== ARENA MODE (1v5 COMPLEX MAZE) ====================

  function startArenaMatch() {
    const ar = state.arena;
    ar.allWalls = buildAllWalls(ARENA_MAP.walls, ARENA_W, ARENA_H);
    ar.navBlocked = buildArenaNavGrid(ar.allWalls);
    ar.bullets = [];
    ar.elapsed = 0;
    ar.playerKills = 0;
    ar.guideFade = 4.2;

    ar.fighters = ARENA_MAP.spawns.map((sp) => ({
      id: sp.id,
      name: sp.name,
      isPlayer: sp.isPlayer,
      color: sp.color,
      light: sp.light,
      ring: sp.ring,
      x: sp.x,
      y: sp.y,
      vx: 0,
      vy: 0,
      angle: sp.isPlayer ? -Math.PI / 2 : Math.PI / 2,
      alive: true,
      ammo: ARENA_MAX_AMMO,
      reloadTimer: 0,
      shootCooldown: sp.isPlayer ? 0 : (0.65 + Math.random() * 0.85),
      recoil: 0,
      kills: 0,
      waypoint: null,
      repathTimer: Math.random() * 0.35,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      strafeTimer: 0.7 + Math.random() * 1.1
    }));

    state.phase = 'playing';
    state.recoverTimer = 0;
    state.pendingOutcome = null;
    state.lastResult = null;
    clearVFX();
    resetInputs();

    stageLabel.textContent = '混戰 1v5';
    arenaTip.textContent = '左半移動 · 右半瞄準射擊';
    resultOverlay.classList.add('hidden');
    updateHUD();
  }

  function fireArenaBullet(fighter, angle) {
    if (!fighter.alive || fighter.ammo <= 0 || fighter.shootCooldown > 0) return false;
    fighter.ammo -= 1;
    fighter.shootCooldown = fighter.isPlayer ? ARENA_SHOOT_COOLDOWN : (0.72 + Math.random() * 0.55);
    fighter.angle = angle;
    fighter.recoil = 0.85;

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const spawnDist = ARENA_FIGHTER_RADIUS + ARENA_BULLET_RADIUS + 1.5;
    let sx = fighter.x + dx * spawnDist;
    let sy = fighter.y + dy * spawnDist;

    // If muzzle is right against a wall, start from fighter center so bullet bounces cleanly
    const wallCheck = raycastWalls(fighter.x, fighter.y, dx, dy, state.arena.allWalls, ARENA_BULLET_RADIUS, spawnDist);
    if (wallCheck) {
      sx = fighter.x;
      sy = fighter.y;
    }

    state.arena.bullets.push({
      ownerId: fighter.id,
      color: fighter.isPlayer ? '#17181C' : fighter.color,
      accent: fighter.isPlayer ? '#DC2626' : fighter.light,
      x: sx,
      y: sy,
      dx,
      dy,
      bounces: 0,
      life: 0,
      leftOwner: !wallCheck
    });

    sound.playShoot(!fighter.isPlayer);
    if (fighter.isPlayer) updateHUD();
    return true;
  }

  function hasClearShot(ox, oy, tx, ty, walls) {
    const dx = tx - ox;
    const dy = ty - oy;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-3) return false;
    const hit = raycastWalls(ox, oy, dx / dist, dy / dist, walls, ARENA_BULLET_RADIUS, dist);
    return !hit;
  }

  function findBankShotAngle(ai, enemies, walls) {
    const sampleCount = 18;
    const baseOffset = Math.random() * Math.PI * 2;
    const hitR = ARENA_FIGHTER_RADIUS + ARENA_BULLET_RADIUS;

    for (let i = 0; i < sampleCount; i++) {
      const ang = baseOffset + (i / sampleCount) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const wHit = raycastWalls(ai.x, ai.y, dx, dy, walls, ARENA_BULLET_RADIUS, 340);
      if (!wHit || wHit.t < 24) continue;

      const bx = ai.x + dx * wHit.t + wHit.nx * 0.5;
      const by = ai.y + dy * wHit.t + wHit.ny * 0.5;
      const dot = dx * wHit.nx + dy * wHit.ny;
      const rdx = dx - 2 * dot * wHit.nx;
      const rdy = dy - 2 * dot * wHit.ny;

      // Avoid immediate self-hit on bounce
      const selfHit = rayCircle(bx, by, rdx, rdy, ai.x, ai.y, hitR + 6, 220);
      if (selfHit) continue;

      const wHit2 = raycastWalls(bx, by, rdx, rdy, walls, ARENA_BULLET_RADIUS, 360);
      const segLen = wHit2 ? wHit2.t : 360;

      for (let e = 0; e < enemies.length; e++) {
        const en = enemies[e];
        const eHit = rayCircle(bx, by, rdx, rdy, en.x, en.y, hitR * 0.92, segLen);
        if (eHit) {
          return ang;
        }
      }
    }
    return null;
  }

  function updateArenaAI(ai, dt, fighters, bullets, walls, navBlocked) {
    const enemies = [];
    let nearestEnemy = null;
    let nearestDist = Infinity;

    for (let i = 0; i < fighters.length; i++) {
      const f = fighters[i];
      if (!f.alive || f.id === ai.id) continue;
      enemies.push(f);
      const d = Math.hypot(f.x - ai.x, f.y - ai.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestEnemy = f;
      }
    }

    if (!nearestEnemy) return;

    // 1. Dodge incoming bullets within 145px
    let dodgeX = 0;
    let dodgeY = 0;
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      if (b.ownerId === ai.id && b.bounces === 0) continue;
      const rx = ai.x - b.x;
      const ry = ai.y - b.y;
      const dist = Math.hypot(rx, ry);
      if (dist > 145 || dist < 1) continue;
      const proj = rx * b.dx + ry * b.dy;
      if (proj < 0) continue;
      const perpX = rx - b.dx * proj;
      const perpY = ry - b.dy * proj;
      const perpDist = Math.hypot(perpX, perpY);
      if (perpDist < ARENA_FIGHTER_RADIUS + 26) {
        const urgency = (1 - dist / 145) * 1.9;
        if (perpDist > 0.5) {
          dodgeX += (perpX / perpDist) * urgency;
          dodgeY += (perpY / perpDist) * urgency;
        } else {
          dodgeX += -b.dy * ai.strafeDir * urgency;
          dodgeY += b.dx * ai.strafeDir * urgency;
        }
      }
    }

    // 2. Corridor-aware pathing toward nearest enemy
    ai.repathTimer -= dt;
    ai.strafeTimer -= dt;
    if (ai.strafeTimer <= 0) {
      ai.strafeDir = -ai.strafeDir;
      ai.strafeTimer = 0.8 + Math.random() * 1.2;
    }

    const canSeeNearest = hasClearShot(ai.x, ai.y, nearestEnemy.x, nearestEnemy.y, walls);
    let moveX = 0;
    let moveY = 0;

    if (canSeeNearest && nearestDist < 190) {
      // Tactical strafing at mid-range
      const toX = (nearestEnemy.x - ai.x) / (nearestDist || 1);
      const toY = (nearestEnemy.y - ai.y) / (nearestDist || 1);
      const perpX = -toY * ai.strafeDir;
      const perpY = toX * ai.strafeDir;
      if (nearestDist < 95) {
        moveX = perpX * 0.8 - toX * 0.6;
        moveY = perpY * 0.8 - toY * 0.6;
      } else {
        moveX = perpX * 0.85 + toX * 0.35;
        moveY = perpY * 0.85 + toY * 0.35;
      }
    } else {
      if (ai.repathTimer <= 0 || !ai.waypoint) {
        ai.waypoint = findArenaNextWaypoint(navBlocked, ai.x, ai.y, nearestEnemy.x, nearestEnemy.y);
        ai.repathTimer = 0.38 + Math.random() * 0.22;
      }
      const wx = ai.waypoint.x - ai.x;
      const wy = ai.waypoint.y - ai.y;
      const wd = Math.hypot(wx, wy);
      if (wd > 4) {
        moveX = wx / wd;
        moveY = wy / wd;
      } else {
        ai.waypoint = null;
      }
    }

    let steerX = moveX + dodgeX * 1.65;
    let steerY = moveY + dodgeY * 1.65;
    const steerLen = Math.hypot(steerX, steerY);
    if (steerLen > 1e-4) {
      steerX /= steerLen;
      steerY /= steerLen;
      ai.x += steerX * ARENA_AI_SPEED * dt;
      ai.y += steerY * ARENA_AI_SPEED * dt;
      resolveCircleWalls(ai, ARENA_FIGHTER_RADIUS, walls, ARENA_W, ARENA_H);
      ai.angle = Math.atan2(steerY, steerX);
    }

    // 3. Shooting decision (direct LOS first, then 1-bounce bank shot)
    if (ai.shootCooldown <= 0 && ai.ammo > 0) {
      let visibleTarget = null;
      let visDist = Infinity;
      for (let i = 0; i < enemies.length; i++) {
        const en = enemies[i];
        const d = Math.hypot(en.x - ai.x, en.y - ai.y);
        if (d > 26 && d < visDist && hasClearShot(ai.x, ai.y, en.x, en.y, walls)) {
          visDist = d;
          visibleTarget = en;
        }
      }

      if (visibleTarget) {
        const aimAng = Math.atan2(visibleTarget.y - ai.y, visibleTarget.x - ai.x);
        const spread = ((Math.random() - 0.5) * 5.6 * Math.PI) / 180;
        fireArenaBullet(ai, aimAng + spread);
      } else if (Math.random() < dt * 2.2) {
        const bankAng = findBankShotAngle(ai, enemies, walls);
        if (bankAng !== null) {
          fireArenaBullet(ai, bankAng);
        }
      }
    }
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function stepArena(dt) {
    const ar = state.arena;
    if (state.phase === 'recover') {
      state.recoverTimer -= dt;
      if (state.recoverTimer <= 0 && state.pendingOutcome) {
        const out = state.pendingOutcome;
        state.pendingOutcome = null;
        showResult(out.type, out.title, out.desc, out.stat1, out.stat2);
      }
      return;
    }

    if (state.phase !== 'playing') return;

    ar.elapsed += dt;
    if (ar.guideFade > 0) ar.guideFade = Math.max(0, ar.guideFade - dt);

    const player = ar.fighters[0];

    // Reload & cooldowns for all living fighters
    for (let i = 0; i < ar.fighters.length; i++) {
      const f = ar.fighters[i];
      if (!f.alive) continue;
      if (f.shootCooldown > 0) f.shootCooldown = Math.max(0, f.shootCooldown - dt);
      if (f.recoil > 0) f.recoil = Math.max(0, f.recoil - dt * 4.5);
      if (f.ammo < ARENA_MAX_AMMO) {
        f.reloadTimer += dt;
        if (f.reloadTimer >= ARENA_RELOAD_TIME) {
          f.reloadTimer -= ARENA_RELOAD_TIME;
          f.ammo += 1;
          if (f.isPlayer) updateHUD();
        }
      } else {
        f.reloadTimer = 0;
      }
    }

    // Player movement (virtual stick + keyboard combined)
    if (player && player.alive) {
      let mvx = ar.moveStick.active ? ar.moveStick.vx : 0;
      let mvy = ar.moveStick.active ? ar.moveStick.vy : 0;
      if (ar.keys.left) mvx -= 1;
      if (ar.keys.right) mvx += 1;
      if (ar.keys.up) mvy -= 1;
      if (ar.keys.down) mvy += 1;

      const mLen = Math.hypot(mvx, mvy);
      if (mLen > 1) {
        mvx /= mLen;
        mvy /= mLen;
      }
      if (mLen > 0.04) {
        player.x += mvx * ARENA_PLAYER_SPEED * dt;
        player.y += mvy * ARENA_PLAYER_SPEED * dt;
        resolveCircleWalls(player, ARENA_FIGHTER_RADIUS, ar.allWalls, ARENA_W, ARENA_H);
        if (!state.drag.active || !state.drag.valid) {
          player.angle = Math.atan2(mvy, mvx);
        }
      }
      if (state.drag.active && state.drag.valid) {
        player.angle = state.drag.angle;
      }
    }

    // AI updates
    for (let i = 1; i < ar.fighters.length; i++) {
      const ai = ar.fighters[i];
      if (!ai.alive) continue;
      updateArenaAI(ai, dt, ar.fighters, ar.bullets, ar.allWalls, ar.navBlocked);
    }

    // Subtle fighter-vs-fighter separation so pawns never overlap
    const minSep = ARENA_FIGHTER_RADIUS * 2 + 1;
    for (let i = 0; i < ar.fighters.length; i++) {
      const a = ar.fighters[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < ar.fighters.length; j++) {
        const b = ar.fighters[j];
        if (!b.alive) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.001 && d < minSep) {
          const push = (minSep - d) * 0.5;
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
          resolveCircleWalls(a, ARENA_FIGHTER_RADIUS, ar.allWalls, ARENA_W, ARENA_H);
          resolveCircleWalls(b, ARENA_FIGHTER_RADIUS, ar.allWalls, ARENA_W, ARENA_H);
        }
      }
    }

    // Step all arena bullets
    const hitR = ARENA_FIGHTER_RADIUS + ARENA_BULLET_RADIUS;
    for (let i = ar.bullets.length - 1; i >= 0; i--) {
      const b = ar.bullets[i];
      b.life += dt;
      if (b.life >= ARENA_BULLET_MAX_LIFE) {
        ar.bullets.splice(i, 1);
        continue;
      }

      let remaining = ARENA_BULLET_SPEED * dt;
      let sub = 0;
      let removed = false;

      while (remaining > 1e-5 && sub < 12) {
        sub++;

        if (!b.leftOwner) {
          const owner = ar.fighters.find((f) => f.id === b.ownerId);
          if (!owner || !owner.alive || Math.hypot(b.x - owner.x, b.y - owner.y) > hitR + 3) {
            b.leftOwner = true;
          }
        }

        const wHit = raycastWalls(b.x, b.y, b.dx, b.dy, ar.allWalls, ARENA_BULLET_RADIUS, remaining);
        const stepLimit = wHit ? wHit.t : remaining;

        // Check hit against any living fighter
        let hitFighter = null;
        let bestHitT = stepLimit;
        for (let k = 0; k < ar.fighters.length; k++) {
          const f = ar.fighters[k];
          if (!f.alive) continue;
          if (f.id === b.ownerId && !b.leftOwner && b.bounces === 0) continue;
          const fHit = rayCircle(b.x, b.y, b.dx, b.dy, f.x, f.y, hitR, bestHitT);
          if (fHit && fHit.t < bestHitT) {
            bestHitT = fHit.t;
            hitFighter = f;
          }
        }

        if (hitFighter) {
          hitFighter.alive = false;
          const killer = ar.fighters.find((f) => f.id === b.ownerId) || null;
          if (killer && killer.id !== hitFighter.id) {
            killer.kills += 1;
            if (killer.isPlayer) ar.playerKills += 1;
          }
          triggerFighterElimEffect(hitFighter, killer);
          ar.bullets.splice(i, 1);
          removed = true;
          updateHUD();

          // Check match end conditions
          if (hitFighter.isPlayer) {
            const byText = killer && killer.id === hitFighter.id
              ? '你被自己的反彈子彈擊中。'
              : (killer ? `你被 ${killer.name} 擊敗。` : '你已被淘汰。');
            state.phase = 'recover';
            state.recoverTimer = 0.55;
            state.pendingOutcome = {
              type: 'lose',
              title: '你已被淘汰',
              desc: byText,
              stat1: ar.playerKills,
              stat2: formatDuration(ar.elapsed)
            };
          } else {
            let aliveCount = 0;
            for (let m = 0; m < ar.fighters.length; m++) {
              if (ar.fighters[m].alive) aliveCount++;
            }
            if (aliveCount === 1 && player && player.alive) {
              state.phase = 'recover';
              state.recoverTimer = 0.45;
              state.pendingOutcome = {
                type: 'win',
                title: '混戰勝利',
                desc: '你是迷宮中最後一位存活者。',
                stat1: ar.playerKills,
                stat2: formatDuration(ar.elapsed)
              };
            }
          }
          break;
        }

        if (wHit) {
          b.x += b.dx * wHit.t;
          b.y += b.dy * wHit.t;
          b.bounces += 1;
          b.leftOwner = true;

          if (b.bounces > ARENA_BULLET_MAX_BOUNCES) {
            spawnBounceEffect(b.x, b.y, wHit.nx, wHit.ny, b.accent);
            ar.bullets.splice(i, 1);
            removed = true;
            break;
          }

          const dot = b.dx * wHit.nx + b.dy * wHit.ny;
          b.dx = b.dx - 2 * dot * wHit.nx;
          b.dy = b.dy - 2 * dot * wHit.ny;
          const nLen = Math.hypot(b.dx, b.dy) || 1;
          b.dx /= nLen;
          b.dy /= nLen;
          b.x += wHit.nx * 0.45;
          b.y += wHit.ny * 0.45;

          spawnBounceEffect(b.x, b.y, wHit.nx, wHit.ny, b.accent);
          sound.playBounce(b.bounces, true);

          remaining = Math.max(0, remaining - wHit.t);
        } else {
          b.x += b.dx * remaining;
          b.y += b.dy * remaining;
          remaining = 0;
        }
      }
      if (removed) continue;
    }
  }

  // ==================== RENDERING ====================

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawDraftingBoard(w, h) {
    ctx.fillStyle = '#FCFBF9';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#E5E4DF';
    for (let gx = 36; gx < w - 24; gx += 24) {
      for (let gy = 36; gy < h - 24; gy += 24) {
        if ((gx - 36) % 72 === 0 && (gy - 36) % 72 === 0) {
          ctx.fillRect(gx - 2.2, gy - 0.5, 4.4, 1);
          ctx.fillRect(gx - 0.5, gy - 2.2, 1, 4.4);
        } else {
          ctx.fillRect(gx - 0.7, gy - 0.7, 1.4, 1.4);
        }
      }
    }

    ctx.fillStyle = '#EAE9E4';
    ctx.fillRect(0, 0, w, WALL_BORDER);
    ctx.fillRect(0, h - WALL_BORDER, w, WALL_BORDER);
    ctx.fillRect(0, 0, WALL_BORDER, h);
    ctx.fillRect(w - WALL_BORDER, 0, WALL_BORDER, h);

    ctx.strokeStyle = '#D4D3CC';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      WALL_BORDER + 0.5,
      WALL_BORDER + 0.5,
      w - WALL_BORDER * 2 - 1,
      h - WALL_BORDER * 2 - 1
    );

    ctx.strokeStyle = 'rgba(23, 24, 28, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = 36; x <= w - 36; x += 24) {
      const len = (x - 36) % 72 === 0 ? 4.5 : 2.5;
      ctx.moveTo(x, WALL_BORDER - len);
      ctx.lineTo(x, WALL_BORDER);
      ctx.moveTo(x, h - WALL_BORDER);
      ctx.lineTo(x, h - WALL_BORDER + len);
    }
    for (let y = 36; y <= h - 36; y += 24) {
      const len = (y - 36) % 72 === 0 ? 4.5 : 2.5;
      ctx.moveTo(WALL_BORDER - len, y);
      ctx.lineTo(WALL_BORDER, y);
      ctx.moveTo(w - WALL_BORDER, y);
      ctx.lineTo(w - WALL_BORDER + len, y);
    }
    ctx.stroke();
  }

  function drawArchitecturalWalls(walls) {
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      ctx.save();
      ctx.shadowColor = 'rgba(20, 22, 28, 0.15)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 3.5;

      const grad = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      grad.addColorStop(0, '#2A2D35');
      grad.addColorStop(1, '#17191E');
      ctx.fillStyle = grad;
      drawRoundedRect(w.x, w.y, w.w, w.h, 3.8);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w.x + 3.5, w.y + 0.9);
      ctx.lineTo(w.x + w.w - 3.5, w.y + 0.9);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawStageOneGuide(time) {
    const lv = state.level;
    if (!lv.guide || state.hasShotInLevel || state.drag.active || state.phase !== 'aim') return;

    const pl = lv.player;
    const tgt = lv.target;
    const bx = lv.guide.bankX;
    const by = lv.guide.bankY;

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 18;
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.30)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pl.x, pl.y);
    ctx.lineTo(bx, by);
    ctx.lineTo(tgt.x, tgt.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const pulse = 1 + Math.sin(time * 3.5) * 0.16;
    ctx.beginPath();
    ctx.arc(bx, by, 5.5 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.50)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const gx = 248;
    const gy = 408;
    const cycle = (time * 0.65) % 1;
    const ease = cycle < 0.7 ? (1 - Math.pow(1 - cycle / 0.7, 3)) : 1;
    const alpha = cycle < 0.85 ? 1 : (1 - (cycle - 0.85) / 0.15);
    const dragAng = Math.atan2(by - pl.y, bx - pl.x);
    const dist = 36 * ease;
    const tx = gx + Math.cos(dragAng) * dist;
    const ty = gy + Math.sin(dragAng) * dist;

    ctx.globalAlpha = alpha * 0.88;
    ctx.beginPath();
    ctx.arc(gx, gy, 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(23, 24, 28, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = 'rgba(23, 24, 28, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();

    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#52545C';
    ctx.font = '500 11px "Inter", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('按住並朝此方向拖動', gx, gy + 34);
    ctx.restore();
  }

  function drawPrecisionTarget(x, y, time) {
    const R = TARGET_RADIUS;
    const pulseScale = 1 + state.targetPulse * 0.16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulseScale, pulseScale);

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = state.targetPulse > 0.05
      ? `rgba(13, 148, 136, ${(0.09 + state.targetPulse * 0.14).toFixed(3)})`
      : 'rgba(13, 148, 136, 0.08)';
    ctx.fill();

    ctx.save();
    ctx.rotate(time * 0.18);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.52)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const isMajor = i % 3 === 0;
      const rIn = isMajor ? R - 3.4 : R - 2.0;
      const rOut = R + 0.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.65;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.28, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.05;
    ctx.stroke();

    const gap = 4.2;
    const ext = R + 4.0;
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-ext, 0); ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0); ctx.lineTo(ext, 0);
    ctx.moveTo(0, -ext); ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap); ctx.lineTo(0, ext);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = '#0D9488';
    ctx.fill();

    ctx.restore();
  }

  function drawAimRay(px, py, angle, walls) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const hit = raycastWalls(px, py, dx, dy, walls, 0, 1200);
    const dist = hit ? hit.t : 1200;
    const ex = px + dx * dist;
    const ey = py + dy * dist;

    ctx.save();
    const grad = ctx.createLinearGradient(px, py, ex, ey);
    grad.addColorStop(0, 'rgba(220, 38, 38, 0.95)');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0.58)');

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.stroke();

    const perpX = -dy;
    const perpY = dx;
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let d = 36; d < dist - 10; d += 36) {
      const tx = px + dx * d;
      const ty = py + dy * d;
      ctx.moveTo(tx - perpX * 2.5, ty - perpY * 2.5);
      ctx.lineTo(tx + perpX * 2.5, ty + perpY * 2.5);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();
    ctx.restore();
  }

  function drawClassicPlayer(pl) {
    const recoilScale = 1 + state.playerRecoil * 0.24;
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.scale(recoilScale, recoilScale);

    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS + 3.2, 0, Math.PI * 2);
    ctx.strokeStyle = state.playerRecoil > 0.2
      ? 'rgba(220, 38, 38, 0.4)'
      : 'rgba(23, 24, 28, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = 'rgba(20, 22, 28, 0.22)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2.5;
    const bodyGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, PLAYER_RADIUS);
    if (state.playerRecoil > 0.2) {
      bodyGrad.addColorStop(0, '#EF4444');
      bodyGrad.addColorStop(1, '#B91C1C');
    } else {
      bodyGrad.addColorStop(0, '#32353E');
      bodyGrad.addColorStop(1, '#141519');
    }
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FCFBF9';
    ctx.fill();

    if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
      ctx.save();
      ctx.rotate(state.drag.angle);
      ctx.beginPath();
      ctx.moveTo(PLAYER_RADIUS + 6.5, 0);
      ctx.lineTo(PLAYER_RADIUS + 1.5, -2.8);
      ctx.lineTo(PLAYER_RADIUS + 1.5, 2.8);
      ctx.closePath();
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawArenaFighter(f) {
    if (!f.alive) return;
    const R = ARENA_FIGHTER_RADIUS;
    const recoilScale = 1 + f.recoil * 0.12;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(recoilScale, recoilScale);

    // Outer collar ring
    ctx.beginPath();
    ctx.arc(0, 0, R + 3.0, 0, Math.PI * 2);
    ctx.strokeStyle = f.ring;
    ctx.lineWidth = f.isPlayer ? 1.3 : 1.0;
    ctx.stroke();

    // Player reload progress arc when regenerating ammo
    if (f.isPlayer && f.ammo < ARENA_MAX_AMMO && f.reloadTimer > 0) {
      const frac = Math.min(1, f.reloadTimer / ARENA_RELOAD_TIME);
      ctx.beginPath();
      ctx.arc(0, 0, R + 3.0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Contact shadow + machined body
    ctx.save();
    ctx.shadowColor = 'rgba(20, 22, 28, 0.22)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2.2;
    const bodyGrad = ctx.createRadialGradient(-2.5, -2.5, 1.5, 0, 0, R);
    bodyGrad.addColorStop(0, f.light);
    bodyGrad.addColorStop(1, f.color);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.restore();

    // Inner core or AI tag
    if (f.isPlayer) {
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FCFBF9';
      ctx.fill();
    } else {
      ctx.fillStyle = '#FCFBF9';
      ctx.font = '700 8.5px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.name, 0, 0.5);
    }

    // Directional indicator wedge
    ctx.save();
    ctx.rotate(f.angle);
    ctx.beginPath();
    ctx.moveTo(R + 5.5, 0);
    ctx.lineTo(R + 1.2, -2.5);
    ctx.lineTo(R + 1.2, 2.5);
    ctx.closePath();
    ctx.fillStyle = f.isPlayer ? '#DC2626' : f.color;
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawPointedBullet(x, y, dx, dy, bodyColor, bandColor, scale) {
    const angle = Math.atan2(dy, dx);
    const sc = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(sc, sc);

    ctx.shadowColor = 'rgba(20, 22, 28, 0.24)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 1.6;

    ctx.beginPath();
    ctx.moveTo(8.8, 0);
    ctx.quadraticCurveTo(4.6, -3.7, -1.2, -3.8);
    ctx.lineTo(-6.2, -3.4);
    ctx.lineTo(-6.2, 3.4);
    ctx.lineTo(-1.2, 3.8);
    ctx.quadraticCurveTo(4.6, 3.7, 8.8, 0);
    ctx.closePath();
    ctx.fillStyle = bodyColor || '#17181C';
    ctx.fill();

    ctx.shadowColor = 'transparent';

    ctx.fillStyle = bandColor || '#B4B5BD';
    ctx.fillRect(-5.0, -3.1, 1.8, 6.2);

    ctx.beginPath();
    ctx.moveTo(6.0, -0.7);
    ctx.quadraticCurveTo(2.4, -2.0, -1.4, -2.0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  function drawSharedVFX() {
    for (let i = 0; i < state.wallFlashes.length; i++) {
      const wf = state.wallFlashes[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, wf.alpha);
      ctx.beginPath();
      ctx.arc(wf.x, wf.y, wf.r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < state.ripples.length; i++) {
      const rp = state.ripples[i];
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = rp.width || 1.4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const ang = Math.atan2(p.vy, p.vx);
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * p.len, p.y - Math.sin(ang) * p.len);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFloatingTexts() {
    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.fillStyle = ft.color;
      ctx.font = '600 12px "Inter", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawAimAnchor() {
    const sx0 = state.drag.startX;
    const sy0 = state.drag.startY;
    const cx0 = state.drag.currX;
    const cy0 = state.drag.currY;

    ctx.save();
    ctx.beginPath();
    ctx.arc(sx0, sy0, 18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(23, 24, 28, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx0, sy0, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 24, 28, 0.34)';
    ctx.fill();

    if (state.drag.valid) {
      const dist = Math.min(44, Math.hypot(cx0 - sx0, cy0 - sy0));
      const tx = sx0 + Math.cos(state.drag.angle) * dist;
      const ty = sy0 + Math.sin(state.drag.angle) * dist;

      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = 'rgba(23, 24, 28, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tx, ty, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMoveStick() {
    const ms = state.arena.moveStick;
    if (!ms.active) return;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ms.startX, ms.startY, 34, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(23, 24, 28, 0.16)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ms.startX, ms.startY, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 24, 28, 0.26)';
    ctx.fill();

    const kx = ms.startX + ms.vx * 28;
    const ky = ms.startY + ms.vy * 28;
    ctx.beginPath();
    ctx.arc(kx, ky, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 24, 28, 0.24)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(23, 24, 28, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    const rect = boardFrame.getBoundingClientRect();
    const { w, h } = getWorldSize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#FCFBF9';
    ctx.fillRect(0, 0, rect.width, rect.height);

    let sx = 0;
    let sy = 0;
    if (state.shakeTime > 0) {
      const mag = state.shakeMag * (state.shakeTime / 0.36);
      sx = (Math.random() - 0.5) * 2 * mag;
      sy = (Math.random() - 0.5) * 2 * mag;
    }

    ctx.save();
    ctx.translate(offsetX + sx, offsetY + sy);
    ctx.scale(renderScale, renderScale);

    drawDraftingBoard(w, h);

    if (state.mode === 'classic') {
      drawStageOneGuide(state.time);
      drawArchitecturalWalls(state.level.walls);
      drawSharedVFX();

      if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
        drawAimRay(state.level.player.x, state.level.player.y, state.drag.angle, state.allWalls);
      }

      drawPrecisionTarget(state.level.target.x, state.level.target.y, state.time);
      drawClassicPlayer(state.level.player);

      if (state.bullet) {
        drawPointedBullet(state.bullet.x, state.bullet.y, state.bullet.dx, state.bullet.dy, '#17181C', '#B4B5BD', 1);
      }

      drawFloatingTexts();

      if (state.phase === 'aim' && state.drag.active) {
        drawAimAnchor();
      }
    } else {
      const ar = state.arena;

      // Subtle opening zone guide (fades cleanly after 4 seconds)
      if (ar.guideFade > 0.05 && state.phase === 'playing') {
        const a = Math.min(1, ar.guideFade / 1.5) * 0.28;
        ctx.save();
        ctx.strokeStyle = `rgba(23, 24, 28, ${a.toFixed(3)})`;
        ctx.setLineDash([5, 6]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ARENA_W * 0.5, WALL_BORDER + 18);
        ctx.lineTo(ARENA_W * 0.5, ARENA_H - WALL_BORDER - 18);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(82, 84, 92, ${(a * 2.2).toFixed(3)})`;
        ctx.font = '600 11px "Inter", "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('左側拖動移動', ARENA_W * 0.25, ARENA_H - 26);
        ctx.fillText('右側拖動射擊', ARENA_W * 0.75, ARENA_H - 26);
        ctx.restore();
      }

      drawArchitecturalWalls(ARENA_MAP.walls);
      drawSharedVFX();

      const player = ar.fighters[0];
      if (state.phase === 'playing' && player && player.alive && state.drag.active && state.drag.valid) {
        drawAimRay(player.x, player.y, state.drag.angle, ar.allWalls);
      }

      // Draw all 6 fighters
      for (let i = ar.fighters.length - 1; i >= 0; i--) {
        drawArenaFighter(ar.fighters[i]);
      }

      // Draw all active bullets
      for (let i = 0; i < ar.bullets.length; i++) {
        const b = ar.bullets[i];
        drawPointedBullet(b.x, b.y, b.dx, b.dy, b.color, b.accent, 0.86);
      }

      drawFloatingTexts();
      drawMoveStick();
      if (state.phase === 'playing' && state.drag.active) {
        drawAimAnchor();
      }
    }

    // Crimson board edge flash on hit
    if (state.hitFlash > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${(state.hitFlash * 0.48).toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = `rgba(220, 38, 38, ${(state.hitFlash * 0.09).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== MAIN LOOP ====================

  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    state.time += dt;

    if (state.mode === 'classic') {
      if (state.phase === 'flying') {
        stepClassicBullet(dt);
      } else if (state.phase === 'recover') {
        state.recoverTimer -= dt;
        if (state.recoverTimer <= 0) {
          if (state.pendingOutcome) {
            const out = state.pendingOutcome;
            state.pendingOutcome = null;
            showResult(out.type, out.title, out.desc, out.stat1, out.stat2);
          } else {
            state.phase = 'aim';
            updateHUD();
          }
        }
      }
    } else {
      stepArena(dt);
    }

    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt * 3.1);
    if (state.playerRecoil > 0) state.playerRecoil = Math.max(0, state.playerRecoil - dt * 3.3);
    if (state.targetPulse > 0) state.targetPulse = Math.max(0, state.targetPulse - dt * 3.2);

    for (let i = state.wallFlashes.length - 1; i >= 0; i--) {
      const wf = state.wallFlashes[i];
      wf.alpha -= 5.5 * dt;
      wf.r += 14 * dt;
      if (wf.alpha <= 0) state.wallFlashes.splice(i, 1);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.r += (rp.speed || 72) * dt;
      rp.alpha -= 1.85 * dt;
      if (rp.alpha <= 0) state.ripples.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.06, dt);
      p.vy *= Math.pow(0.06, dt);
      p.life -= dt;
      p.alpha = p.life / p.maxLife;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      ft.alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    render();
    requestAnimationFrame(tick);
  }

  // ==================== CONTROLS ====================

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;

    if (state.mode === 'classic') {
      if (state.phase !== 'aim') return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const pt = clientToWorld(e.clientX, e.clientY);
      state.drag.active = true;
      state.drag.pointerId = e.pointerId;
      state.drag.startX = pt.x;
      state.drag.startY = pt.y;
      state.drag.currX = pt.x;
      state.drag.currY = pt.y;
      state.drag.valid = false;
      return;
    }

    // Arena mode multi-touch controls
    if (state.phase !== 'playing') return;
    const player = state.arena.fighters[0];
    if (!player || !player.alive) return;

    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const pt = clientToWorld(e.clientX, e.clientY);
    const ms = state.arena.moveStick;

    // Mouse always aims/shoots (desktop uses WASD/Arrows to move);
    // Touch/pen on left half binds virtual move stick, right half binds aim & fire.
    const isTouchLike = e.pointerType !== 'mouse';
    if (isTouchLike && pt.x < ARENA_W * 0.5 && !ms.active) {
      ms.active = true;
      ms.pointerId = e.pointerId;
      ms.startX = pt.x;
      ms.startY = pt.y;
      ms.currX = pt.x;
      ms.currY = pt.y;
      ms.vx = 0;
      ms.vy = 0;
    } else if (!state.drag.active) {
      state.drag.active = true;
      state.drag.pointerId = e.pointerId;
      state.drag.startX = pt.x;
      state.drag.startY = pt.y;
      state.drag.currX = pt.x;
      state.drag.currY = pt.y;
      state.drag.valid = false;
    }
  }

  function onPointerMove(e) {
    const ms = state.arena.moveStick;
    if (state.mode === 'arena' && ms.active && e.pointerId === ms.pointerId) {
      e.preventDefault();
      const pt = clientToWorld(e.clientX, e.clientY);
      ms.currX = pt.x;
      ms.currY = pt.y;
      const dx = pt.x - ms.startX;
      const dy = pt.y - ms.startY;
      const dist = Math.hypot(dx, dy);
      const maxR = 40;
      if (dist > 4) {
        const mag = Math.min(1, dist / maxR);
        ms.vx = (dx / dist) * mag;
        ms.vy = (dy / dist) * mag;
      } else {
        ms.vx = 0;
        ms.vy = 0;
      }
      return;
    }

    if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
    e.preventDefault();
    const pt = clientToWorld(e.clientX, e.clientY);
    state.drag.currX = pt.x;
    state.drag.currY = pt.y;
    const dx = pt.x - state.drag.startX;
    const dy = pt.y - state.drag.startY;
    const dist = Math.hypot(dx, dy);
    if (dist >= DRAG_DEADZONE) {
      state.drag.valid = true;
      state.drag.angle = Math.atan2(dy, dx);
    } else {
      state.drag.valid = false;
    }
  }

  function onPointerUp(e) {
    const ms = state.arena.moveStick;
    if (state.mode === 'arena' && ms.active && e.pointerId === ms.pointerId) {
      e.preventDefault();
      ms.active = false;
      ms.pointerId = null;
      ms.vx = 0;
      ms.vy = 0;
      return;
    }

    if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
    e.preventDefault();
    const fireAngle = state.drag.angle;
    const isValid = state.drag.valid;
    state.drag.active = false;
    state.drag.valid = false;
    state.drag.pointerId = null;

    if (state.mode === 'classic') {
      if (isValid && state.phase === 'aim') {
        fireBullet(fireAngle);
      }
    } else if (isValid && state.phase === 'playing') {
      const player = state.arena.fighters[0];
      if (player && player.alive) {
        fireArenaBullet(player, fireAngle);
      }
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', onPointerUp, { passive: false });
  canvas.addEventListener('pointercancel', onPointerUp, { passive: false });

  // Keyboard movement for desktop / tablet in Arena Mode
  function setKeyState(code, pressed) {
    const k = state.arena.keys;
    if (code === 'KeyW' || code === 'ArrowUp') k.up = pressed;
    else if (code === 'KeyS' || code === 'ArrowDown') k.down = pressed;
    else if (code === 'KeyA' || code === 'ArrowLeft') k.left = pressed;
    else if (code === 'KeyD' || code === 'ArrowRight') k.right = pressed;
  }

  window.addEventListener('keydown', (e) => {
    if (state.mode !== 'arena') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      setKeyState(e.code, true);
    }
  });

  window.addEventListener('keyup', (e) => {
    setKeyState(e.code, false);
  });

  window.addEventListener('blur', () => {
    state.arena.keys.up = false;
    state.arena.keys.down = false;
    state.arena.keys.left = false;
    state.arena.keys.right = false;
  });

  // UI events
  btnModeClassic.addEventListener('click', () => switchMode('classic'));
  btnModeArena.addEventListener('click', () => switchMode('arena'));

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.speedMultiplier = Number(btn.dataset.speed);
      updateSpeedButtons();
    });
  });

  btnRestart.addEventListener('click', () => {
    if (state.mode === 'arena') {
      startArenaMatch();
    } else {
      loadLevel(0);
    }
  });

  btnSound.addEventListener('click', () => {
    sound.enabled = !sound.enabled;
    iconSoundOn.classList.toggle('hidden', !sound.enabled);
    iconSoundOff.classList.toggle('hidden', sound.enabled);
  });

  btnPrimary.addEventListener('click', () => {
    if (state.mode === 'arena') {
      startArenaMatch();
    } else if (state.lastResult === 'win') {
      loadLevel(state.levelIndex + 1);
    } else {
      loadLevel(0);
    }
  });

  btnSecondary.addEventListener('click', () => {
    if (state.mode === 'classic') {
      loadLevel(state.levelIndex);
    }
  });

  window.addEventListener('resize', resizeCanvas);

  // Auto-start immediately in Classic Mode
  updateModeButtons();
  resizeCanvas();
  loadLevel(0);
  requestAnimationFrame(tick);
})();
