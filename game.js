(() => {
  'use strict';

  // Logical arena coordinates (portrait 9:13 ratio)
  const WORLD_W = 360;
  const WORLD_H = 520;
  const WALL_BORDER = 14;

  const PLAYER_RADIUS = 13;
  const TARGET_RADIUS = 16;
  const BULLET_RADIUS = 5.2;
  const BASE_BULLET_SPEED = 445; // logical units / second
  const MAX_FLIGHT_SECONDS = 60.0;
  const DRAG_DEADZONE = 10;

  // 10 complex architectural mazes (12px crisp walls, generous ricochet corridors)
  const LEVELS = [
    {
      name: '01',
      player: { x: 64, y: 454 },
      target: { x: 292, y: 74 },
      walls: [
        { x: 14, y: 368, w: 176, h: 12 },
        { x: 244, y: 368, w: 102, h: 12 },
        { x: 120, y: 276, w: 12, h: 92 },
        { x: 120, y: 276, w: 158, h: 12 },
        { x: 266, y: 186, w: 12, h: 102 },
        { x: 74, y: 186, w: 140, h: 12 },
        { x: 74, y: 98, w: 12, h: 88 },
        { x: 156, y: 14, w: 12, h: 112 },
        { x: 222, y: 108, w: 124, h: 12 }
      ]
    },
    {
      name: '02',
      player: { x: 180, y: 454 },
      target: { x: 180, y: 70 },
      walls: [
        { x: 84, y: 382, w: 192, h: 12 },
        { x: 84, y: 304, w: 12, h: 90 },
        { x: 264, y: 304, w: 12, h: 90 },
        { x: 14, y: 256, w: 118, h: 12 },
        { x: 228, y: 256, w: 118, h: 12 },
        { x: 152, y: 196, w: 56, h: 12 },
        { x: 84, y: 128, w: 12, h: 128 },
        { x: 264, y: 128, w: 12, h: 128 },
        { x: 128, y: 128, w: 104, h: 12 }
      ]
    },
    {
      name: '03',
      player: { x: 64, y: 452 },
      target: { x: 294, y: 78 },
      walls: [
        { x: 118, y: 392, w: 12, h: 114 },
        { x: 14, y: 320, w: 162, h: 12 },
        { x: 228, y: 320, w: 118, h: 12 },
        { x: 228, y: 320, w: 12, h: 112 },
        { x: 176, y: 236, w: 12, h: 96 },
        { x: 76, y: 236, w: 112, h: 12 },
        { x: 76, y: 146, w: 12, h: 90 },
        { x: 142, y: 158, w: 142, h: 12 },
        { x: 272, y: 158, w: 12, h: 96 },
        { x: 196, y: 14, w: 12, h: 94 }
      ]
    },
    {
      name: '04',
      player: { x: 294, y: 452 },
      target: { x: 66, y: 76 },
      walls: [
        { x: 14, y: 400, w: 204, h: 12 },
        { x: 218, y: 326, w: 12, h: 86 },
        { x: 96, y: 326, w: 122, h: 12 },
        { x: 96, y: 242, w: 12, h: 84 },
        { x: 160, y: 242, w: 186, h: 12 },
        { x: 160, y: 158, w: 12, h: 84 },
        { x: 14, y: 158, w: 94, h: 12 },
        { x: 226, y: 94, w: 12, h: 96 },
        { x: 132, y: 94, w: 94, h: 12 }
      ]
    },
    {
      name: '05',
      player: { x: 70, y: 448 },
      target: { x: 70, y: 76 },
      walls: [
        { x: 14, y: 368, w: 246, h: 12 },
        { x: 248, y: 294, w: 12, h: 86 },
        { x: 138, y: 294, w: 110, h: 12 },
        { x: 14, y: 224, w: 184, h: 12 },
        { x: 256, y: 158, w: 90, h: 12 },
        { x: 186, y: 158, w: 12, h: 78 },
        { x: 86, y: 148, w: 100, h: 12 },
        { x: 156, y: 14, w: 12, h: 84 },
        { x: 248, y: 78, w: 12, h: 92 },
        { x: 138, y: 422, w: 12, h: 84 }
      ]
    },
    {
      name: '06',
      player: { x: 180, y: 454 },
      target: { x: 292, y: 76 },
      walls: [
        { x: 96, y: 396, w: 12, h: 110 },
        { x: 252, y: 396, w: 12, h: 110 },
        { x: 96, y: 330, w: 102, h: 12 },
        { x: 252, y: 256, w: 12, h: 92 },
        { x: 14, y: 256, w: 154, h: 12 },
        { x: 156, y: 176, w: 12, h: 80 },
        { x: 156, y: 176, w: 124, h: 12 },
        { x: 76, y: 104, w: 12, h: 96 },
        { x: 76, y: 104, w: 142, h: 12 },
        { x: 218, y: 14, w: 12, h: 102 }
      ]
    },
    {
      name: '07',
      player: { x: 64, y: 450 },
      target: { x: 294, y: 450 },
      walls: [
        { x: 174, y: 292, w: 12, h: 214 },
        { x: 14, y: 368, w: 102, h: 12 },
        { x: 244, y: 368, w: 102, h: 12 },
        { x: 96, y: 280, w: 90, h: 12 },
        { x: 174, y: 204, w: 104, h: 12 },
        { x: 96, y: 126, w: 12, h: 154 },
        { x: 266, y: 126, w: 12, h: 166 },
        { x: 174, y: 14, w: 12, h: 126 },
        { x: 14, y: 196, w: 42, h: 12 },
        { x: 304, y: 196, w: 42, h: 12 }
      ]
    },
    {
      name: '08',
      player: { x: 292, y: 452 },
      target: { x: 180, y: 74 },
      walls: [
        { x: 14, y: 386, w: 196, h: 12 },
        { x: 198, y: 314, w: 12, h: 84 },
        { x: 262, y: 314, w: 84, h: 12 },
        { x: 82, y: 314, w: 66, h: 12 },
        { x: 82, y: 228, w: 12, h: 86 },
        { x: 82, y: 228, w: 196, h: 12 },
        { x: 266, y: 146, w: 12, h: 94 },
        { x: 14, y: 146, w: 126, h: 12 },
        { x: 186, y: 146, w: 92, h: 12 },
        { x: 112, y: 14, w: 12, h: 78 },
        { x: 236, y: 14, w: 12, h: 78 }
      ]
    },
    {
      name: '09',
      player: { x: 66, y: 452 },
      target: { x: 294, y: 74 },
      walls: [
        { x: 126, y: 388, w: 12, h: 118 },
        { x: 126, y: 388, w: 154, h: 12 },
        { x: 268, y: 298, w: 12, h: 102 },
        { x: 14, y: 310, w: 66, h: 12 },
        { x: 136, y: 298, w: 132, h: 12 },
        { x: 74, y: 214, w: 12, h: 108 },
        { x: 74, y: 214, w: 144, h: 12 },
        { x: 274, y: 214, w: 72, h: 12 },
        { x: 206, y: 128, w: 12, h: 98 },
        { x: 14, y: 128, w: 134, h: 12 },
        { x: 148, y: 14, w: 12, h: 72 }
      ]
    },
    {
      name: '10',
      player: { x: 180, y: 456 },
      target: { x: 180, y: 70 },
      walls: [
        { x: 68, y: 392, w: 224, h: 12 },
        { x: 68, y: 318, w: 12, h: 86 },
        { x: 280, y: 318, w: 12, h: 86 },
        { x: 136, y: 318, w: 88, h: 12 },
        { x: 14, y: 248, w: 122, h: 12 },
        { x: 224, y: 248, w: 122, h: 12 },
        { x: 174, y: 188, w: 12, h: 130 },
        { x: 68, y: 128, w: 12, h: 80 },
        { x: 280, y: 128, w: 12, h: 80 },
        { x: 68, y: 128, w: 224, h: 12 }
      ]
    }
  ];

  // Build full obstacle list (outer frame + interior walls)
  function buildAllWalls(interiorWalls) {
    return [
      { x: 0, y: 0, w: WORLD_W, h: WALL_BORDER },
      { x: 0, y: WORLD_H - WALL_BORDER, w: WORLD_W, h: WALL_BORDER },
      { x: 0, y: 0, w: WALL_BORDER, h: WORLD_H },
      { x: WORLD_W - WALL_BORDER, y: 0, w: WALL_BORDER, h: WORLD_H },
      ...interiorWalls
    ];
  }

  // Exact ray vs circle intersection: returns earliest t in [0, maxDist] or null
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


  // Precomputed maze geodesic distance fields (10px grid, <1ms per level)
  const GRID_STEP = 10;
  const GRID_COLS = Math.ceil(WORLD_W / GRID_STEP);
  const GRID_ROWS = Math.ceil(WORLD_H / GRID_STEP);

  function rectPointDist(px, py, r) {
    const cx = Math.max(r.x, Math.min(px, r.x + r.w));
    const cy = Math.max(r.y, Math.min(py, r.y + r.h));
    return Math.hypot(px - cx, py - cy);
  }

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

  // Subtle multi-bounce trajectory bias:
  // Phase 1 (Tease): loop around the maze & skim past the target's hairline without hitting it or the player.
  // Phase 2 (Kill): after looping enough bounces and/or teasing the target, quietly guide back into the player.
  function computeReflectedVelocity(
    hx, hy, vx, vy, nx, ny,
    walls, player, target,
    bounceCount, teasedTarget, minKillBounces,
    playerField, targetField
  ) {
    const dot = vx * nx + vy * ny;
    const rvx = vx - 2 * dot * nx;
    const rvy = vy - 2 * dot * ny;
    const baseAngle = Math.atan2(rvy, rvx);

    // Imperceptible angular envelope per bounce (4.8 deg -> 7.0 deg max)
    const maxNudgeDeg = Math.min(7.0, 4.8 + bounceCount * 0.22);
    const maxNudge = (maxNudgeDeg * Math.PI) / 180;

    const killMode = (bounceCount >= minKillBounces && teasedTarget) || bounceCount >= (minKillBounces + 9);

    const samples = 19;
    const candidates = [];
    for (let i = 0; i < samples; i++) {
      const frac = (i / (samples - 1)) * 2 - 1;
      candidates.push(baseAngle + frac * maxNudge);
    }

    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;
    const idealGrazeDist = hitTargetR + 4.0; // Shave right past the target's outer edge

    if (killMode) {
      const directPlayerAngle = Math.atan2(player.y - hy, player.x - hx);
      if (Math.abs(normalizeAngleDiff(directPlayerAngle, baseAngle)) <= maxNudge) {
        candidates.push(directPlayerAngle);
      }
    } else if (!teasedTarget) {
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

    const lookaheadDepth = 4;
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
        const tHit = rayCircle(sx, sy, sdx, sdy, target.x, target.y, hitTargetR * 1.08, segLen);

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

        // Sample geodesic distance along segment midpoint and endpoint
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

      const nudgeCost = Math.abs(normalizeAngleDiff(ang, baseAngle)) * 14;
      let score = -nudgeCost;

      if (killMode) {
        score += -minPlayerGeo * 2.4;
        if (hitPlayerAt >= 0) {
          score = 16000 - hitPlayerAt * 1500 - totalDist * 0.3 - nudgeCost * 10;
        } else if (hitTargetAt >= 0) {
          score -= 2200;
        }
      } else {
        if (hitTargetAt >= 0) {
          score -= 4200;
        }
        if (hitPlayerAt >= 0) {
          score -= 5500 - hitPlayerAt * 600;
        } else {
          score += Math.min(totalDist, 900) * 0.08;
        }

        if (!teasedTarget && hitTargetAt < 0) {
          if (minTargetEuc >= hitTargetR + 1.5 && minTargetEuc <= hitTargetR + 16) {
            const grazeQuality = 1 - Math.abs(minTargetEuc - idealGrazeDist) / 14;
            score += 5200 + grazeQuality * 2000;
          } else {
            score -= minTargetGeo * 2.8;
          }
        } else if (teasedTarget && hitTargetAt < 0) {
          score -= minPlayerGeo * 1.4;
        }
      }

      if (Math.abs(cdx * nx + cdy * ny) > 0.992 && hitPlayerAt < 0) {
        score -= 260;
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

    playShoot() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    playBounce(bounceCount) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = Math.min(780, 280 + bounceCount * 14);
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.045);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    playWin() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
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
      [220, 155].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.23);
      });
    }
  }

  // DOM references
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const boardFrame = document.getElementById('boardFrame');
  const stageLabel = document.getElementById('stageLabel');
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
  const resultOverlay = document.getElementById('resultOverlay');
  const resultTag = document.getElementById('resultTag');
  const resultTitle = document.getElementById('resultTitle');
  const resultDesc = document.getElementById('resultDesc');
  const statBounces = document.getElementById('statBounces');
  const statAmmo = document.getElementById('statAmmo');
  const btnPrimary = document.getElementById('btnPrimary');
  const btnSecondary = document.getElementById('btnSecondary');

  const sound = new SoundEngine();

  // Game state
  const state = {
    levelIndex: 0,
    level: null,
    allWalls: [],
    playerField: null,
    targetField: null,
    ammo: 3,
    phase: 'aim', // 'aim' | 'flying' | 'win' | 'lose'
    speedMultiplier: 1,
    hasEverShot: false,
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
    ripples: [],
    lastResult: null,
    time: 0
  };

  // Viewport scaling metrics
  let renderScale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let dpr = 1;

  function resizeCanvas() {
    const rect = boardFrame.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    const sx = rect.width / WORLD_W;
    const sy = rect.height / WORLD_H;
    renderScale = Math.min(sx, sy);
    offsetX = (rect.width - WORLD_W * renderScale) * 0.5;
    offsetY = (rect.height - WORLD_H * renderScale) * 0.5;
  }

  function clientToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - offsetX) / renderScale,
      y: (clientY - rect.top - offsetY) / renderScale
    };
  }

  function loadLevel(index) {
    state.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    state.level = LEVELS[state.levelIndex];
    state.allWalls = buildAllWalls(state.level.walls);
    state.playerField = buildDistanceField(state.level.player.x, state.level.player.y, state.allWalls);
    state.targetField = buildDistanceField(state.level.target.x, state.level.target.y, state.allWalls);
    state.ammo = 3;
    state.phase = 'aim';
    state.speedMultiplier = 1;
    state.bullet = null;
    state.ripples = [];
    state.lastResult = null;
    state.drag.active = false;
    state.drag.valid = false;
    state.drag.pointerId = null;

    stageLabel.textContent = `${state.level.name} / ${String(LEVELS.length).padStart(2, '0')}`;
    resultOverlay.classList.add('hidden');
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
      if (!state.hasEverShot) {
        hintText.textContent = '拖動螢幕瞄準方向，放開即可射擊';
      } else if (state.phase === 'aim') {
        hintText.textContent = `剩餘 ${state.ammo} 顆子彈，拖動任意位置射擊`;
      } else {
        hintText.textContent = '';
      }
    }
  }

  function showResult(type, title, desc, bounces) {
    state.phase = type;
    state.lastResult = type;
    resultTag.textContent = type === 'win' ? 'CLEARED' : 'DEFEAT';
    resultTag.classList.toggle('win', type === 'win');
    resultTitle.textContent = title;
    resultDesc.textContent = desc;
    statBounces.textContent = String(bounces);
    statAmmo.textContent = String(state.ammo);

    if (type === 'win') {
      const isLast = state.levelIndex === LEVELS.length - 1;
      btnPrimary.textContent = isLast ? '回到第 01 關' : '下一關';
      btnSecondary.classList.remove('hidden');
      sound.playWin();
    } else {
      btnPrimary.textContent = '重新開始';
      btnSecondary.classList.add('hidden');
      sound.playFail();
    }

    updateHUD();
    resultOverlay.classList.remove('hidden');
  }

  function fireBullet(angle) {
    if (state.phase !== 'aim' || state.ammo <= 0) return;
    state.ammo -= 1;
    state.hasEverShot = true;
    state.phase = 'flying';
    state.speedMultiplier = 1;
    updateSpeedButtons();

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const startX = state.level.player.x;
    const startY = state.level.player.y;

    // Require 6 to 9 bounces of suspenseful looping before closing in
    const minKillBounces = 6 + Math.floor(Math.random() * 4);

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

    sound.playShoot();
    updateHUD();
  }

  function addRipple(x, y, color) {
    state.ripples.push({ x, y, r: 4, alpha: 0.55, color });
  }

  function stepBullet(realDt) {
    const b = state.bullet;
    if (!b || state.phase !== 'flying') return;

    b.flightTime += realDt;
    if (b.flightTime >= MAX_FLIGHT_SECONDS) {
      const finalBounces = b.bounces;
      state.bullet = null;
      if (state.ammo <= 0) {
        showResult('lose', '彈藥耗盡', '子彈飛行逾時，3 顆子彈已全部耗盡。', finalBounces);
      } else {
        state.phase = 'aim';
        updateHUD();
      }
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

      // Track whether the bullet has skimmed closely past the target's outer edge
      if (!b.teasedTarget && !tHit) {
        const ex = b.x + b.dx * stepLimit;
        const ey = b.y + b.dy * stepLimit;
        const dT = pointToSegmentDist(state.level.target.x, state.level.target.y, b.x, b.y, ex, ey);
        if (dT <= hitTargetR + 22) {
          b.teasedTarget = true;
        }
      }

      if (tHit && (!pHit || tHit.t <= pHit.t)) {
        b.x += b.dx * tHit.t;
        b.y += b.dy * tHit.t;
        addRipple(b.x, b.y, '#0D9488');
        const msg = b.bounces === 0
          ? '直線命中目標。'
          : `經過 ${b.bounces} 次反彈成功命中目標。`;
        showResult('win', '目標命中', msg, b.bounces);
        return;
      }

      if (pHit) {
        b.x += b.dx * pHit.t;
        b.y += b.dy * pHit.t;
        addRipple(b.x, b.y, '#DC2626');
        const msg = b.teasedTarget
          ? `擦過目標邊緣後，於第 ${b.bounces} 次反彈精準命中自己。`
          : `反彈 ${b.bounces} 次後精準命中自己。`;
        showResult('lose', '擊中自己', msg, b.bounces);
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
          state.playerField,
          state.targetField
        );
        b.dx = nextVel.vx;
        b.dy = nextVel.vy;
        b.x += wHit.nx * 0.45;
        b.y += wHit.ny * 0.45;

        addRipple(b.x, b.y, '#18181B');
        if (state.speedMultiplier <= 3 || b.bounces % 2 === 1) {
          sound.playBounce(b.bounces);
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

  // Drawing helpers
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

  // Precision optical reticle target
  function drawPrecisionTarget(x, y, time) {
    const R = TARGET_RADIUS;
    ctx.save();
    ctx.translate(x, y);

    // Subtle soft field fill
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.08)';
    ctx.fill();

    // Slowly rotating outer vernier degree ring (12 calibrated ticks)
    ctx.save();
    ctx.rotate(time * 0.18);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.48)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const isMajor = i % 3 === 0;
      const rIn = isMajor ? R - 3.6 : R - 2.2;
      const rOut = R + 0.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.restore();

    // Outer calibrated ring
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Middle precision ring
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.stroke();

    // Inner bullseye ring
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.28, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Cardinal precision crosshairs with clean center gap
    const gap = 4.6;
    const ext = R + 4.2;
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-ext, 0); ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0); ctx.lineTo(ext, 0);
    ctx.moveTo(0, -ext); ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap); ctx.lineTo(0, ext);
    ctx.stroke();

    // Center point
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#0D9488';
    ctx.fill();

    ctx.restore();
  }

  // Sleek modern pointed projectile oriented along velocity
  function drawPointedBullet(x, y, dx, dy) {
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Subtle contact shadow
    ctx.shadowColor = 'rgba(24, 24, 27, 0.22)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1.5;

    // Pointed ogive silhouette: tip at +8.5, flat base at -6.5, half-width 3.8
    ctx.beginPath();
    ctx.moveTo(8.5, 0);
    ctx.quadraticCurveTo(4.5, -3.7, -1.2, -3.8);
    ctx.lineTo(-6.2, -3.4);
    ctx.lineTo(-6.2, 3.4);
    ctx.lineTo(-1.2, 3.8);
    ctx.quadraticCurveTo(4.5, 3.7, 8.5, 0);
    ctx.closePath();
    ctx.fillStyle = '#18181B';
    ctx.fill();

    // Clear shadow for fine details
    ctx.shadowColor = 'transparent';

    // Crisp metallic casing band near the base
    ctx.fillStyle = '#A1A1AA';
    ctx.fillRect(-5.0, -3.1, 1.8, 6.2);

    // Fine specular ridge along upper ogive
    ctx.beginPath();
    ctx.moveTo(5.8, -0.7);
    ctx.quadraticCurveTo(2.4, -2.0, -1.4, -2.0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  function render() {
    const rect = boardFrame.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background fill
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(renderScale, renderScale);

    // Subtle architectural dot grid inside playable area
    ctx.fillStyle = '#E8E8E4';
    for (let gx = 36; gx < WORLD_W - 24; gx += 24) {
      for (let gy = 36; gy < WORLD_H - 24; gy += 24) {
        ctx.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5);
      }
    }

    // Outer boundary frame
    ctx.fillStyle = '#EAEAE6';
    ctx.fillRect(0, 0, WORLD_W, WALL_BORDER);
    ctx.fillRect(0, WORLD_H - WALL_BORDER, WORLD_W, WALL_BORDER);
    ctx.fillRect(0, 0, WALL_BORDER, WORLD_H);
    ctx.fillRect(WORLD_W - WALL_BORDER, 0, WALL_BORDER, WORLD_H);

    // Inner hairline border
    ctx.strokeStyle = '#D8D8D2';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      WALL_BORDER + 0.5,
      WALL_BORDER + 0.5,
      WORLD_W - WALL_BORDER * 2 - 1,
      WORLD_H - WALL_BORDER * 2 - 1
    );

    // Interior walls with clean elevation shadow
    const walls = state.level.walls;
    ctx.save();
    ctx.shadowColor = 'rgba(24, 24, 27, 0.10)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 2.5;
    ctx.fillStyle = '#1E2024';
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      drawRoundedRect(w.x, w.y, w.w, w.h, 4);
      ctx.fill();
    }
    ctx.restore();

    // Impact ripples
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Red aiming ray (no reflection preview)
    if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
      const px = state.level.player.x;
      const py = state.level.player.y;
      const dx = Math.cos(state.drag.angle);
      const dy = Math.sin(state.drag.angle);
      const hit = raycastWalls(px, py, dx, dy, state.allWalls, 0, 1200);
      const dist = hit ? hit.t : 1200;
      const ex = px + dx * dist;
      const ey = py + dy * dist;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 1.75;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex, ey, 3.0, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.restore();
    }

    // Precision target
    drawPrecisionTarget(state.level.target.x, state.level.target.y, state.time);

    // Player (deep charcoal architectural token)
    const pl = state.level.player;
    ctx.save();
    ctx.beginPath();
    ctx.arc(pl.x, pl.y, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#18181B';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pl.x, pl.y, 5.0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
      const ix = pl.x + Math.cos(state.drag.angle) * (PLAYER_RADIUS + 4);
      const iy = pl.y + Math.sin(state.drag.angle) * (PLAYER_RADIUS + 4);
      ctx.beginPath();
      ctx.arc(ix, iy, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
    }
    ctx.restore();

    // Pointed bullet (no trail)
    if (state.bullet) {
      drawPointedBullet(state.bullet.x, state.bullet.y, state.bullet.dx, state.bullet.dy);
    }

    // Subtle drag-origin virtual anchor
    if (state.phase === 'aim' && state.drag.active) {
      const sx = state.drag.startX;
      const sy = state.drag.startY;
      const cx = state.drag.currX;
      const cy = state.drag.currY;

      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(24, 24, 27, 0.32)';
      ctx.fill();

      if (state.drag.valid) {
        const dist = Math.min(44, Math.hypot(cx - sx, cy - sy));
        const tx = sx + Math.cos(state.drag.angle) * dist;
        const ty = sy + Math.sin(state.drag.angle) * dist;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tx, ty, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Main animation loop
  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    state.time += dt;

    if (state.phase === 'flying') {
      stepBullet(dt);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.r += 72 * dt;
      rp.alpha -= 1.8 * dt;
      if (rp.alpha <= 0) state.ripples.splice(i, 1);
    }

    render();
    requestAnimationFrame(tick);
  }

  // Pointer controls
  function onPointerDown(e) {
    if (state.phase !== 'aim') return;
    if (e.button !== undefined && e.button !== 0) return;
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
  }

  function onPointerMove(e) {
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
    if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
    e.preventDefault();
    const shouldFire = state.drag.valid && state.phase === 'aim';
    const fireAngle = state.drag.angle;
    state.drag.active = false;
    state.drag.valid = false;
    state.drag.pointerId = null;
    if (shouldFire) {
      fireBullet(fireAngle);
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', onPointerUp, { passive: false });
  canvas.addEventListener('pointercancel', onPointerUp, { passive: false });

  // UI events
  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.speedMultiplier = Number(btn.dataset.speed);
      updateSpeedButtons();
    });
  });

  btnRestart.addEventListener('click', () => {
    loadLevel(state.levelIndex);
  });

  btnSound.addEventListener('click', () => {
    sound.enabled = !sound.enabled;
    iconSoundOn.classList.toggle('hidden', !sound.enabled);
    iconSoundOff.classList.toggle('hidden', sound.enabled);
  });

  btnPrimary.addEventListener('click', () => {
    if (state.lastResult === 'win') {
      loadLevel(state.levelIndex + 1);
    } else {
      loadLevel(state.levelIndex);
    }
  });

  btnSecondary.addEventListener('click', () => {
    loadLevel(state.levelIndex);
  });

  window.addEventListener('resize', resizeCanvas);

  // Auto-start immediately on load
  resizeCanvas();
  loadLevel(0);
  requestAnimationFrame(tick);
})();
