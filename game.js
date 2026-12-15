(() => {
  'use strict';

  // Logical arena coordinates (portrait 9:13 ratio)
  const WORLD_W = 360;
  const WORLD_H = 520;
  const WALL_BORDER = 14;

  const PLAYER_RADIUS = 13;
  const TARGET_RADIUS = 15;
  const BULLET_RADIUS = 5.5;
  const BASE_BULLET_SPEED = 430; // logical units / second
  const MAX_FLIGHT_SECONDS = 60.0;
  const DRAG_DEADZONE = 10;
  const EPS = 1e-4;

  // 10 clean, simple architectural mazes
  const LEVELS = [
    {
      name: '01',
      player: { x: 86, y: 424 },
      target: { x: 274, y: 98 },
      walls: [
        { x: 14, y: 244, w: 214, h: 16 },
        { x: 168, y: 156, w: 178, h: 16 }
      ]
    },
    {
      name: '02',
      player: { x: 180, y: 432 },
      target: { x: 180, y: 88 },
      walls: [
        { x: 84, y: 248, w: 192, h: 16 },
        { x: 14, y: 148, w: 112, h: 16 },
        { x: 234, y: 348, w: 112, h: 16 }
      ]
    },
    {
      name: '03',
      player: { x: 76, y: 438 },
      target: { x: 282, y: 92 },
      walls: [
        { x: 156, y: 14, w: 16, h: 204 },
        { x: 156, y: 300, w: 16, h: 206 },
        { x: 14, y: 248, w: 86, h: 16 }
      ]
    },
    {
      name: '04',
      player: { x: 278, y: 430 },
      target: { x: 84, y: 96 },
      walls: [
        { x: 108, y: 164, w: 238, h: 16 },
        { x: 14, y: 326, w: 238, h: 16 },
        { x: 172, y: 232, w: 16, h: 48 }
      ]
    },
    {
      name: '05',
      player: { x: 88, y: 426 },
      target: { x: 88, y: 96 },
      walls: [
        { x: 14, y: 252, w: 240, h: 16 },
        { x: 174, y: 120, w: 16, h: 132 },
        { x: 174, y: 348, w: 16, h: 158 }
      ]
    },
    {
      name: '06',
      player: { x: 180, y: 444 },
      target: { x: 276, y: 86 },
      walls: [
        { x: 96, y: 122, w: 16, h: 224 },
        { x: 248, y: 174, w: 16, h: 224 },
        { x: 112, y: 248, w: 68, h: 16 }
      ]
    },
    {
      name: '07',
      player: { x: 78, y: 432 },
      target: { x: 282, y: 432 },
      walls: [
        { x: 172, y: 150, w: 16, h: 356 },
        { x: 86, y: 150, w: 86, h: 16 },
        { x: 188, y: 268, w: 86, h: 16 }
      ]
    },
    {
      name: '08',
      player: { x: 280, y: 436 },
      target: { x: 180, y: 88 },
      walls: [
        { x: 14, y: 176, w: 130, h: 16 },
        { x: 216, y: 176, w: 130, h: 16 },
        { x: 98, y: 318, w: 164, h: 16 },
        { x: 172, y: 176, w: 16, h: 86 }
      ]
    },
    {
      name: '09',
      player: { x: 84, y: 438 },
      target: { x: 274, y: 92 },
      walls: [
        { x: 112, y: 14, w: 16, h: 184 },
        { x: 232, y: 322, w: 16, h: 184 },
        { x: 112, y: 252, w: 136, h: 16 }
      ]
    },
    {
      name: '10',
      player: { x: 180, y: 434 },
      target: { x: 180, y: 86 },
      walls: [
        { x: 74, y: 176, w: 212, h: 16 },
        { x: 74, y: 324, w: 212, h: 16 },
        { x: 74, y: 192, w: 16, h: 74 },
        { x: 270, y: 250, w: 16, h: 74 }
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
      // Already inside or touching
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

  // Exact ray vs axis-aligned segment (vertical or horizontal)
  // Minkowski-expanded AABB (rounded rectangle of radius r)
  function rayRoundedRect(ox, oy, dx, dy, rect, r, maxDist) {
    let bestT = maxDist;
    let bestNx = 0;
    let bestNy = 0;
    let hit = false;

    const x1 = rect.x;
    const y1 = rect.y;
    const x2 = rect.x + rect.w;
    const y2 = rect.y + rect.h;

    // Top face: y = y1 - r, x in [x1, x2]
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
    // Bottom face: y = y2 + r, x in [x1, x2]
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
    // Left face: x = x1 - r, y in [y1, y2]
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
    // Right face: x = x2 + r, y in [y1, y2]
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

    // 4 corner circles of radius r (only needed when r > 0)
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
          // Ensure approaching the corner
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

  // Distance from point (px, py) to segment (ax, ay)-(bx, by)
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

  // Subtle multi-bounce trajectory bias applied imperceptibly at each wall reflection
  function computeReflectedVelocity(hx, hy, vx, vy, nx, ny, walls, player, target, bounceCount) {
    const dot = vx * nx + vy * ny;
    const rvx = vx - 2 * dot * nx;
    const rvy = vy - 2 * dot * ny;
    const baseAngle = Math.atan2(rvy, rvx);

    // Subtle angular envelope: completely natural per bounce (4.2 deg -> 6.5 deg max)
    const maxNudgeDeg = Math.min(6.5, 4.2 + bounceCount * 0.32);
    const maxNudge = (maxNudgeDeg * Math.PI) / 180;

    // Candidate offsets
    const samples = 17;
    const candidates = [];
    for (let i = 0; i < samples; i++) {
      const frac = (i / (samples - 1)) * 2 - 1;
      candidates.push(baseAngle + frac * maxNudge);
    }

    // If direct angle to player lies within our subtle cone, include exact lock candidate
    const directPlayerAngle = Math.atan2(player.y - hy, player.x - hx);
    const diffToPlayer = normalizeAngleDiff(directPlayerAngle, baseAngle);
    if (Math.abs(diffToPlayer) <= maxNudge) {
      candidates.push(directPlayerAngle);
    }

    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;
    const lookaheadDepth = 4;

    let bestAngle = baseAngle;
    let bestScore = -Infinity;

    for (let c = 0; c < candidates.length; c++) {
      const ang = candidates[c];
      const cdx = Math.cos(ang);
      const cdy = Math.sin(ang);

      // Keep reflection strictly on the valid side of the wall normal
      if (cdx * nx + cdy * ny < 0.14) continue;

      let sx = hx + nx * 0.6;
      let sy = hy + ny * 0.6;
      let sdx = cdx;
      let sdy = cdy;

      let minPlayerDist = Infinity;
      let hitPlayerAt = -1;
      let hitTargetFirst = false;
      let totalDist = 0;

      for (let step = 0; step < lookaheadDepth; step++) {
        const wHit = raycastWalls(sx, sy, sdx, sdy, walls, BULLET_RADIUS, 1600);
        const segLen = wHit ? wHit.t : 1600;

        const pHit = rayCircle(sx, sy, sdx, sdy, player.x, player.y, hitPlayerR * 0.96, segLen);
        const tHit = rayCircle(sx, sy, sdx, sdy, target.x, target.y, hitTargetR * 1.04, segLen);

        if (tHit && (!pHit || tHit.t < pHit.t)) {
          hitTargetFirst = true;
          break;
        }
        if (pHit) {
          hitPlayerAt = step;
          totalDist += pHit.t;
          minPlayerDist = 0;
          break;
        }

        const ex = sx + sdx * segLen;
        const ey = sy + sdy * segLen;
        const dSeg = pointToSegmentDist(player.x, player.y, sx, sy, ex, ey);
        if (dSeg < minPlayerDist) minPlayerDist = dSeg;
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

      const nudgeCost = Math.abs(normalizeAngleDiff(ang, baseAngle)) * 18;
      let score = -minPlayerDist * 1.6 - nudgeCost;

      if (hitPlayerAt >= 0) {
        score = 12000 - hitPlayerAt * 1400 - totalDist * 0.35 - nudgeCost * 10;
      } else if (hitTargetFirst) {
        score -= 900;
      }

      // Discourage near-perpendicular infinite wall-to-wall loops
      if (Math.abs(cdx * nx + cdy * ny) > 0.996 && hitPlayerAt < 0) {
        score -= 120;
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
      const pitch = Math.min(760, 290 + bounceCount * 16);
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

    state.bullet = {
      x: startX,
      y: startY,
      dx,
      dy,
      bounces: 0,
      flightTime: 0,
      leftPlayer: false,
      trail: [{ x: startX, y: startY }]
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
    const maxSubsteps = 48;
    let sub = 0;
    const hitPlayerR = PLAYER_RADIUS + BULLET_RADIUS;
    const hitTargetR = TARGET_RADIUS + BULLET_RADIUS;

    while (remaining > 1e-5 && sub < maxSubsteps) {
      sub++;

      // Check if bullet has cleared player hitbox after leaving spawn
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

      // Check target vs player priority by earliest impact time
      if (tHit && (!pHit || tHit.t <= pHit.t)) {
        b.x += b.dx * tHit.t;
        b.y += b.dy * tHit.t;
        b.trail.push({ x: b.x, y: b.y });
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
        b.trail.push({ x: b.x, y: b.y });
        addRipple(b.x, b.y, '#DC2626');
        const msg = b.bounces === 1
          ? '僅反彈 1 次便精準回到自己身上。'
          : `反彈 ${b.bounces} 次後精準命中自己。`;
        showResult('lose', '擊中自己', msg, b.bounces);
        return;
      }

      if (wHit) {
        b.x += b.dx * wHit.t;
        b.y += b.dy * wHit.t;
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 90) b.trail.shift();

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
          b.bounces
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

    // Record trail point for smooth rendering
    const lastPt = b.trail[b.trail.length - 1];
    if (!lastPt || Math.hypot(b.x - lastPt.x, b.y - lastPt.y) > 4) {
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 90) b.trail.shift();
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
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#1E2024';
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      drawRoundedRect(w.x, w.y, w.w, w.h, 5);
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
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Clean terminal dot at first wall hit
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.restore();
    }

    // Bullet trail (keep visible even on win/lose overlay so player sees the trajectory)
    if (state.bullet && state.bullet.trail.length > 1) {
      const tr = state.bullet.trail;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < tr.length; i++) {
        const frac = i / tr.length;
        ctx.beginPath();
        ctx.moveTo(tr[i - 1].x, tr[i - 1].y);
        ctx.lineTo(tr[i].x, tr[i].y);
        ctx.strokeStyle = state.phase === 'lose'
          ? `rgba(220, 38, 38, ${(frac * 0.42).toFixed(3)})`
          : `rgba(24, 24, 27, ${(frac * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.2 + frac * 2.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Target (refined teal concentric rings)
    const tgt = state.level.target;
    const pulse = 1 + Math.sin(state.time * 3.0) * 0.05;
    ctx.save();
    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, TARGET_RADIUS * pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.12)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, TARGET_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#0D9488';
    ctx.fill();
    ctx.restore();

    // Player (deep charcoal architectural token)
    const pl = state.level.player;
    ctx.save();
    ctx.beginPath();
    ctx.arc(pl.x, pl.y, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#18181B';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pl.x, pl.y, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Directional tick on player when aiming
    if (state.phase === 'aim' && state.drag.active && state.drag.valid) {
      const ix = pl.x + Math.cos(state.drag.angle) * (PLAYER_RADIUS + 4);
      const iy = pl.y + Math.sin(state.drag.angle) * (PLAYER_RADIUS + 4);
      ctx.beginPath();
      ctx.arc(ix, iy, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
    }
    ctx.restore();

    // Bullet
    if (state.bullet) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(state.bullet.x, state.bullet.y, BULLET_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#18181B';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(state.bullet.x, state.bullet.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    // Subtle drag-origin virtual anchor (helps clarify drag-start-centered aiming)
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

  // Pointer controls (drag anywhere on the board, direction from drag start)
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
