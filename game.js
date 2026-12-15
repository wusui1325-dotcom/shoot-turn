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

  // 10 progressive architectural mazes:
  // Stages 01-05: progressively structured and fair/beatable (Stage 01 includes clear visual guidance).
  // Stages 06-10: complex multi-corridor mazes with subtle, low-amplitude bounce steering.
  const LEVELS = [
    {
      name: '01',
      rigStrength: 0.0,
      minKillBounces: 99,
      player: { x: 96, y: 422 },
      target: { x: 264, y: 112 },
      guide: { bankX: 341, bankY: 186 },
      walls: [
        { x: 14, y: 254, w: 210, h: 12 }
      ]
    },
    {
      name: '02',
      rigStrength: 0.14,
      minKillBounces: 12,
      player: { x: 180, y: 434 },
      target: { x: 180, y: 94 },
      walls: [
        { x: 88, y: 254, w: 184, h: 12 },
        { x: 14, y: 158, w: 96, h: 12 },
        { x: 250, y: 348, w: 96, h: 12 }
      ]
    },
    {
      name: '03',
      rigStrength: 0.28,
      minKillBounces: 10,
      player: { x: 78, y: 438 },
      target: { x: 282, y: 96 },
      walls: [
        { x: 14, y: 332, w: 196, h: 12 },
        { x: 156, y: 220, w: 190, h: 12 },
        { x: 14, y: 124, w: 96, h: 12 },
        { x: 156, y: 124, w: 12, h: 96 }
      ]
    },
    {
      name: '04',
      rigStrength: 0.44,
      minKillBounces: 9,
      player: { x: 282, y: 440 },
      target: { x: 78, y: 88 },
      walls: [
        { x: 14, y: 356, w: 196, h: 12 },
        { x: 210, y: 274, w: 12, h: 94 },
        { x: 98, y: 274, w: 112, h: 12 },
        { x: 150, y: 176, w: 196, h: 12 },
        { x: 150, y: 96, w: 12, h: 80 }
      ]
    },
    {
      name: '05',
      rigStrength: 0.60,
      minKillBounces: 8,
      player: { x: 74, y: 444 },
      target: { x: 74, y: 82 },
      walls: [
        { x: 14, y: 360, w: 230, h: 12 },
        { x: 232, y: 278, w: 12, h: 82 },
        { x: 124, y: 278, w: 108, h: 12 },
        { x: 14, y: 204, w: 178, h: 12 },
        { x: 244, y: 138, w: 102, h: 12 },
        { x: 152, y: 14, w: 12, h: 108 }
      ]
    },
    {
      name: '06',
      rigStrength: 0.78,
      minKillBounces: 8,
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
      rigStrength: 1.05,
      maxDeg: 4.8,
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
      rigStrength: 1.22,
      maxDeg: 5.6,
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
      rigStrength: 1.38,
      maxDeg: 6.4,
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
      rigStrength: 1.55,
      maxDeg: 7.4,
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

  // Ultra-subtle multi-bounce trajectory steering:
  // Keeps single-bounce deflection tiny (<= 1.4 deg early, <= 3.3 deg max) and prefers
  // the smallest effective adjustment so every reflection reads as pure physics.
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

    // Pure specular reflection when rigStrength is 0 (Stage 01)
    if (rigStrength <= 0.001) {
      return { vx: Math.cos(baseAngle), vy: Math.sin(baseAngle) };
    }

    // Smoothly ramp angular budget with bounce depth & stage difficulty
    const bounceRamp = Math.min(1.0, 0.35 + bounceCount * 0.11);
    const capDeg = maxDegOverride || 3.3;
    const baseMinDeg = maxDegOverride ? Math.min(2.6, capDeg * 0.42) : 1.35;
    const growthDeg = Math.min(capDeg - baseMinDeg, bounceCount * (maxDegOverride ? 0.28 : 0.13));
    const maxNudgeDeg = (baseMinDeg + growthDeg) * Math.min(1.0, rigStrength) * bounceRamp;
    const maxNudge = (maxNudgeDeg * Math.PI) / 180;

    if (maxNudge < 0.002) {
      return { vx: Math.cos(baseAngle), vy: Math.sin(baseAngle) };
    }

    const killMode = (bounceCount >= minKillBounces && teasedTarget) || bounceCount >= (minKillBounces + 9);

    const samples = 17;
    const candidates = [];
    for (let i = 0; i < samples; i++) {
      const frac = (i / (samples - 1)) * 2 - 1;
      candidates.push(baseAngle + frac * maxNudge);
    }

    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;
    const idealGrazeDist = hitTargetR + 4.0;

    if (killMode) {
      const directPlayerAngle = Math.atan2(player.y - hy, player.x - hx);
      if (Math.abs(normalizeAngleDiff(directPlayerAngle, baseAngle)) <= maxNudge) {
        candidates.push(directPlayerAngle);
      }
    } else if (!teasedTarget && rigStrength >= 0.4) {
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

    // Deeper 5-bounce lookahead lets tiny 1.5-3.3 deg nudges compound invisibly
    const lookaheadDepth = maxDegOverride ? 6 : 5;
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
        const tHit = rayCircle(sx, sy, sdx, sdy, target.x, target.y, hitTargetR * 1.05, segLen);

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

      // Quadratic preference for minimal deflection (high stealth)
      const absDiff = Math.abs(normalizeAngleDiff(ang, baseAngle));
      const normDiff = absDiff / maxNudge;
      const stealthPenalty = normDiff * normDiff * 95;

      let score = -stealthPenalty;

      if (killMode) {
        score += -minPlayerGeo * 2.4;
        if (hitPlayerAt >= 0) {
          score = 16000 - hitPlayerAt * 1400 - totalDist * 0.25 - stealthPenalty * 6;
        } else if (hitTargetAt >= 0 && rigStrength >= 0.55) {
          score -= 1800 * rigStrength;
        }
      } else {
        // Early stages (rigStrength < 0.5): don't aggressively block legitimate target hits
        if (hitTargetAt >= 0 && rigStrength >= 0.55) {
          score -= 3600 * rigStrength;
        }
        if (hitPlayerAt >= 0) {
          score -= 5200 - hitPlayerAt * 600;
        } else {
          score += Math.min(totalDist, 900) * 0.06;
        }

        if (!teasedTarget && hitTargetAt < 0 && rigStrength >= 0.4) {
          if (minTargetEuc >= hitTargetR + 1.5 && minTargetEuc <= hitTargetR + 16) {
            const grazeQuality = 1 - Math.abs(minTargetEuc - idealGrazeDist) / 14;
            score += (4600 + grazeQuality * 1800) * rigStrength;
          } else {
            score -= minTargetGeo * 2.4 * rigStrength;
          }
        } else if (teasedTarget && hitTargetAt < 0) {
          score -= minPlayerGeo * 1.4 * rigStrength;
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

    playSelfHit() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Low impact thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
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
    phase: 'aim', // 'aim' | 'flying' | 'recover' | 'win' | 'lose'
    recoverTimer: 0,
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
    ripples: [],
    particles: [],
    floatingTexts: [],
    shakeTime: 0,
    shakeMag: 0,
    hitFlash: 0,
    playerRecoil: 0,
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
    state.recoverTimer = 0;
    state.speedMultiplier = 1;
    state.hasShotInLevel = false;
    state.statusNote = '';
    state.bullet = null;
    state.ripples = [];
    state.particles = [];
    state.floatingTexts = [];
    state.shakeTime = 0;
    state.shakeMag = 0;
    state.hitFlash = 0;
    state.playerRecoil = 0;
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
      btnPrimary.textContent = '回到第 01 關';
      btnSecondary.classList.add('hidden');
      sound.playFail();
    }

    updateHUD();
    resultOverlay.classList.remove('hidden');
  }

  function triggerSelfHitEffect(x, y) {
    state.shakeTime = 0.34;
    state.shakeMag = 6.5;
    state.hitFlash = 1.0;
    state.playerRecoil = 1.0;

    // Double crimson shockwave rings
    state.ripples.push({ x, y, r: 8, alpha: 0.9, color: '#DC2626', speed: 120, width: 2.2 });
    state.ripples.push({ x, y, r: 4, alpha: 0.65, color: '#18181B', speed: 78, width: 1.4 });

    // Crisp geometric impact shards
    const count = 16;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 75 + Math.random() * 145;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 4 + Math.random() * 5,
        alpha: 1,
        life: 0.38 + Math.random() * 0.2,
        maxLife: 0.58,
        color: i % 2 === 0 ? '#DC2626' : '#18181B'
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

    sound.playShoot();
    updateHUD();
  }

  function addRipple(x, y, color) {
    state.ripples.push({ x, y, r: 4, alpha: 0.55, color, speed: 72, width: 1.4 });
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
        color: '#52525B'
      });
    }

    if (state.ammo <= 0) {
      const title = reason === 'self' ? '擊中自己 · 彈藥歸零' : '彈藥耗盡';
      const desc = reason === 'self'
        ? `反彈 ${finalBounces} 次後擊中自己，剩餘子彈歸零，將回到第 01 關。`
        : '子彈飛行逾時，3 顆子彈已全部耗盡，將回到第 01 關。';
      // Short delay on self-hit so the impact effect is clearly visible before the card appears
      if (reason === 'self') {
        state.phase = 'recover';
        state.recoverTimer = 0.48;
        state.pendingLose = { title, desc, bounces: finalBounces };
        updateHUD();
      } else {
        showResult('lose', title, desc, finalBounces);
      }
    } else {
      state.statusNote = reason === 'self'
        ? `擊中自己，扣除 1 顆子彈（剩餘 ${state.ammo} 顆）`
        : `子彈逾時，扣除 1 顆子彈（剩餘 ${state.ammo} 顆）`;
      state.phase = 'recover';
      state.recoverTimer = reason === 'self' ? 0.55 : 0.25;
      state.pendingLose = null;
      updateHUD();
    }
  }

  function stepBullet(realDt) {
    const b = state.bullet;
    if (!b || state.phase !== 'flying') return;

    // Flight timer scales synchronously with bullet speed multiplier (1x / 3x / 10x)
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

  // Stage 01 subtle architectural onboarding guidance
  function drawStageOneGuide(time) {
    const lv = state.level;
    if (!lv.guide || state.hasShotInLevel || state.drag.active || state.phase !== 'aim') return;

    const pl = lv.player;
    const tgt = lv.target;
    const bx = lv.guide.bankX;
    const by = lv.guide.bankY;

    ctx.save();

    // Subtle dashed bank-shot suggestion path (Player -> Right Wall -> Target)
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 18;
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pl.x, pl.y);
    ctx.lineTo(bx, by);
    ctx.lineTo(tgt.x, tgt.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle bank-point indicator on the wall
    const pulse = 1 + Math.sin(time * 3.5) * 0.16;
    ctx.beginPath();
    ctx.arc(bx, by, 5.5 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Animated drag gesture hint in open lower-right area
    const gx = 248;
    const gy = 408;
    const cycle = (time * 0.65) % 1;
    const ease = cycle < 0.7 ? (1 - Math.pow(1 - cycle / 0.7, 3)) : 1;
    const alpha = cycle < 0.85 ? 1 : (1 - (cycle - 0.85) / 0.15);
    const dragAng = Math.atan2(by - pl.y, bx - pl.x);
    const dist = 36 * ease;
    const tx = gx + Math.cos(dragAng) * dist;
    const ty = gy + Math.sin(dragAng) * dist;

    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.arc(gx, gy, 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();

    // Clean minimal text label
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#52525B';
    ctx.font = '500 11px "Inter", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('按住並朝此方向拖動', gx, gy + 34);

    ctx.restore();
  }

  // Precision optical reticle target
  function drawPrecisionTarget(x, y, time) {
    const R = TARGET_RADIUS;
    ctx.save();
    ctx.translate(x, y);

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.08)';
    ctx.fill();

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

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.28, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.1;
    ctx.stroke();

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

    ctx.shadowColor = 'rgba(24, 24, 27, 0.22)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1.5;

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

    ctx.shadowColor = 'transparent';

    ctx.fillStyle = '#A1A1AA';
    ctx.fillRect(-5.0, -3.1, 1.8, 6.2);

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

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle damped screen shake on self-hit
    let sx = 0;
    let sy = 0;
    if (state.shakeTime > 0) {
      const mag = state.shakeMag * (state.shakeTime / 0.34);
      sx = (Math.random() - 0.5) * 2 * mag;
      sy = (Math.random() - 0.5) * 2 * mag;
    }

    ctx.save();
    ctx.translate(offsetX + sx, offsetY + sy);
    ctx.scale(renderScale, renderScale);

    // Subtle architectural dot grid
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

    ctx.strokeStyle = '#D8D8D2';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      WALL_BORDER + 0.5,
      WALL_BORDER + 0.5,
      WORLD_W - WALL_BORDER * 2 - 1,
      WORLD_H - WALL_BORDER * 2 - 1
    );

    // Stage 01 onboarding visual guide
    drawStageOneGuide(state.time);

    // Interior walls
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

    // Geometric self-hit shard particles
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const ang = Math.atan2(p.vy, p.vx);
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * p.len, p.y - Math.sin(ang) * p.len);
      ctx.stroke();
      ctx.restore();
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

    // Player token with self-hit recoil & crimson flash
    const pl = state.level.player;
    const recoilScale = 1 + state.playerRecoil * 0.24;
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.scale(recoilScale, recoilScale);

    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = state.playerRecoil > 0.2 ? '#DC2626' : '#18181B';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 5.0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
      const ix = pl.x + Math.cos(state.drag.angle) * (PLAYER_RADIUS + 4);
      const iy = pl.y + Math.sin(state.drag.angle) * (PLAYER_RADIUS + 4);
      ctx.beginPath();
      ctx.arc(ix, iy, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
    }

    // Pointed bullet (no trail)
    if (state.bullet) {
      drawPointedBullet(state.bullet.x, state.bullet.y, state.bullet.dx, state.bullet.dy);
    }

    // Floating status callouts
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

    // Subtle drag-origin virtual anchor
    if (state.phase === 'aim' && state.drag.active) {
      const sx0 = state.drag.startX;
      const sy0 = state.drag.startY;
      const cx0 = state.drag.currX;
      const cy0 = state.drag.currY;

      ctx.save();
      ctx.beginPath();
      ctx.arc(sx0, sy0, 18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx0, sy0, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(24, 24, 27, 0.32)';
      ctx.fill();

      if (state.drag.valid) {
        const dist = Math.min(44, Math.hypot(cx0 - sx0, cy0 - sy0));
        const tx = sx0 + Math.cos(state.drag.angle) * dist;
        const ty = sy0 + Math.sin(state.drag.angle) * dist;

        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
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

    // Subtle crimson board edge flash on self-hit
    if (state.hitFlash > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${(state.hitFlash * 0.45).toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, WORLD_W - 6, WORLD_H - 6);
      ctx.fillStyle = `rgba(220, 38, 38, ${(state.hitFlash * 0.08).toFixed(3)})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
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
    } else if (state.phase === 'recover') {
      state.recoverTimer -= dt;
      if (state.recoverTimer <= 0) {
        if (state.pendingLose) {
          const pl = state.pendingLose;
          state.pendingLose = null;
          showResult('lose', pl.title, pl.desc, pl.bounces);
        } else {
          state.phase = 'aim';
          updateHUD();
        }
      }
    }

    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt * 3.2);
    if (state.playerRecoil > 0) state.playerRecoil = Math.max(0, state.playerRecoil - dt * 3.4);

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.r += (rp.speed || 72) * dt;
      rp.alpha -= 1.8 * dt;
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
    loadLevel(0);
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
      // Defeat (0 bullets left) returns to Stage 01
      loadLevel(0);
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
