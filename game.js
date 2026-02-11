// ============================================
// OFFICE PRANKS - Game Engine
// ============================================

(() => {
  'use strict';

  // Polyfill roundRect for older browsers
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
      if (typeof r === 'number') r = [r, r, r, r];
      const [tl, tr, br, bl] = r;
      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + tr);
      this.lineTo(x + w, y + h - br);
      this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      this.lineTo(x + bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - bl);
      this.lineTo(x, y + tl);
      this.quadraticCurveTo(x, y, x + tl, y);
      this.closePath();
    };
  }

  // ---- CONSTANTS ----
  const TILE_W = 64;
  const TILE_H = 32;
  const TILE_DEPTH = 16;
  const HALF_W = TILE_W / 2;
  const HALF_H = TILE_H / 2;
  const MOVE_SPEED = 3; // tiles per second
  const OUTLINE_COLOR = '#2A2520';
  const OUTLINE_WIDTH = 1.5;

  // Tile type enum
  const T = {
    EMPTY: 0,
    FLOOR: 1,
    DESK: 2,
    WALL: 3,
    PLANT: 4,
    WATERCOOLER: 5,
    PRINTER: 6,
    RUG: 7,
    DOOR: 8
  };

  // Colors
  const COLORS = {
    floorTop: '#C4A882',
    floorLeft: '#9B7B5A',
    floorRight: '#A8895E',
    carpetTop: '#8B9EAF',
    carpetLeft: '#6B7E8F',
    carpetRight: '#7A8D9F',
    rugTop: '#7B8E9F',
    rugLeft: '#5B6E7F',
    rugRight: '#6A7D8F',
    wallTop: '#D4C8B8',
    wallLeft: '#A09080',
    wallRight: '#B0A090',
    wallHeight: 32,
    deskTop: '#8B7355',
    deskShadow: '#6B5B45',
    monitorScreen: '#4A90D9',
    monitorBorder: '#357ABD',
    monitorGlow: 'rgba(74, 144, 217, 0.15)',
    keyboard: '#555555',
    chairSeat: '#444444',
    chairBack: '#333333',
    plantPot: '#8B5E3C',
    plantGreen1: '#4ADE80',
    plantGreen2: '#22C55E',
    plantGreen3: '#16A34A',
    coolerBody: '#E8E8E8',
    coolerWater: '#60A5FA',
    coolerBase: '#AAAAAA',
    printerBody: '#D0D0D0',
    printerSlot: '#333333',
    printerTray: '#BBBBBB',
    paperWhite: '#F5F5F0'
  };

  // 10x10 office map - Y is row, X is col: MAP[y][x]
  // 0=empty, 1=floor, 2=desk, 3=wall, 4=plant, 5=watercooler, 6=printer, 7=rug, 8=door
  const MAP = [
    [0, 0, 3, 3, 3, 3, 3, 3, 0, 0],
    [0, 3, 1, 1, 7, 7, 1, 1, 3, 0],
    [3, 1, 2, 1, 1, 1, 2, 1, 1, 3],
    [3, 1, 1, 1, 4, 1, 1, 1, 1, 3],
    [3, 7, 1, 1, 1, 1, 1, 1, 7, 3],
    [3, 7, 1, 5, 1, 1, 2, 1, 7, 3],
    [3, 1, 2, 1, 1, 1, 1, 2, 1, 3],
    [3, 1, 1, 1, 1, 4, 1, 6, 1, 3],
    [0, 3, 1, 1, 7, 7, 1, 1, 3, 0],
    [0, 0, 3, 3, 8, 3, 3, 3, 0, 0]
  ];

  const MAP_ROWS = MAP.length;
  const MAP_COLS = MAP[0].length;

  // NPC data - deskX/Y = desk tile pos (MAP[deskY][deskX] === T.DESK), sitX/Y = where char stands
  const NPCS = [
    { name: 'SAAR', headColor: '#4ADE80', bodyColor: '#A78BFA', status: 'offline', deskX: 2, deskY: 2, sitX: 3, sitY: 2 },
    { name: 'LIAD', headColor: '#FB923C', bodyColor: '#FF6B9D', status: 'online', deskX: 6, deskY: 2, sitX: 5, sitY: 2 },
    { name: 'YONI', headColor: '#60A5FA', bodyColor: '#4ADE80', status: 'away', deskX: 6, deskY: 5, sitX: 5, sitY: 5 },
    { name: 'DANA', headColor: '#FF6B9D', bodyColor: '#FFD93D', status: 'offline', deskX: 2, deskY: 6, sitX: 3, sitY: 6 },
    { name: 'OMER', headColor: '#A78BFA', bodyColor: '#FB923C', status: 'online', deskX: 7, deskY: 6, sitX: 7, sitY: 7 }
  ];

  // Pranks data
  const PRANKS = [
    { id: 'flip', name: 'Flip Monitor', emoji: '\uD83D\uDDA5\uFE0F', risk: 'low', reward: 10, taps: 5, desc: 'Turn their screen upside down', tier: 'Quick' },
    { id: 'mouse', name: 'Mouse Swap', emoji: '\uD83C\uDF4C', risk: 'low', reward: 25, taps: 12, desc: 'Swap mouse buttons around', tier: 'Easy' },
    { id: 'sticky', name: 'Sticky Note Flood', emoji: '\uD83D\uDCDD', risk: 'med', reward: 60, taps: 30, desc: 'Cover entire desk with stickies', tier: 'Medium' },
    { id: 'keyboard', name: 'Keyboard Rewire', emoji: '\u2328\uFE0F', risk: 'high', reward: 120, taps: 50, desc: 'Rearrange all their keys', tier: 'Hard' },
    { id: 'desk', name: 'Full Desk Disassembly', emoji: '\uD83D\uDCA3', risk: 'extreme', reward: 300, taps: 80, desc: 'Take apart EVERYTHING', tier: 'Legendary', locked: true }
  ];

  // Leaderboard
  const LEADERBOARD = [
    { name: 'BEN', score: 1420, color: '#FFD93D', isPlayer: true },
    { name: 'SAAR', score: 1180, color: '#4ADE80' },
    { name: 'LIAD', score: 980, color: '#FB923C' },
    { name: 'YONI', score: 850, color: '#60A5FA' },
    { name: 'DANA', score: 720, color: '#FF6B9D' },
    { name: 'OMER', score: 640, color: '#A78BFA' }
  ];

  // Shop items
  const SHOP = {
    'Celebrations': [
      { name: 'Air Horn', emoji: '\uD83D\uDCE2', price: 200, currency: 'token' },
      { name: 'Confetti Blast', emoji: '\uD83C\uDF89', price: 350, currency: 'token' },
      { name: 'Victory Dance', emoji: '\uD83D\uDD7A', price: 5, currency: 'diamond' }
    ],
    'Desk Items': [
      { name: 'Exec Chair', emoji: '\uD83D\uDCBA', price: 500, currency: 'token' },
      { name: 'Ultra Monitor', emoji: '\uD83D\uDCBB', price: 3, currency: 'diamond' },
      { name: 'Cactus', emoji: '\uD83C\uDF35', price: 150, currency: 'token' },
      { name: 'Rubber Duck', emoji: '\uD83E\uDD86', price: 100, currency: 'token' }
    ],
    'Character': [
      { name: 'Sunglasses', emoji: '\uD83D\uDD76\uFE0F', price: 180, currency: 'token' },
      { name: 'Crown', emoji: '\uD83D\uDC51', price: 8, currency: 'diamond' }
    ]
  };

  // ---- STATE ----
  let canvas, ctx;
  let cameraX = 0, cameraY = 0;
  let canvasWidth = 0, canvasHeight = 0;
  let dpr = 1;
  let gameStarted = false;
  let currentScreen = 'office';

  // Player state
  const player = {
    gridX: 4,
    gridY: 8,
    screenX: 0,
    screenY: 0,
    path: [],
    pathIndex: 0,
    moving: false,
    moveProgress: 0,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    headColor: '#FFD93D',
    bodyColor: '#60A5FA',
    bobPhase: 0,
    facingLeft: false
  };

  // Interaction
  let nearbyNPC = null;
  let prankTarget = null;
  let tapIndicator = null;
  let lastTimestamp = 0;

  // Mini-game
  let miniGameActive = false;
  let miniGamePrank = null;
  let miniGameNPC = null;
  let stealthLevel = 0;
  let progressLevel = 0;

  // Incoming prank timer
  let incomingPrankTimer = null;
  let hasShownIncomingPrank = false;

  // Score
  let playerScore = 1420;
  let playerTokens = 1240;

  // ---- DOM REFS ----
  const $splash = document.getElementById('splash-screen');
  const $canvas = document.getElementById('game-canvas');
  const $topBar = document.getElementById('top-bar');
  const $bottomNav = document.getElementById('bottom-nav');
  const $prankPrompt = document.getElementById('prank-prompt');
  const $prankModal = document.getElementById('prank-modal');
  const $prankModalTitle = document.getElementById('prank-modal-title');
  const $prankModalSubtitle = document.getElementById('prank-modal-subtitle');
  const $prankList = document.getElementById('prank-list');
  const $prankModalClose = document.getElementById('prank-modal-close');
  const $minigame = document.getElementById('minigame-overlay');
  const $minigameTitle = document.getElementById('minigame-title');
  const $minigameTarget = document.getElementById('minigame-target');
  const $minigameEmoji = document.getElementById('minigame-emoji');
  const $stealthFill = document.getElementById('stealth-fill');
  const $stealthValue = document.getElementById('stealth-value');
  const $progressFill = document.getElementById('progress-fill');
  const $progressValue = document.getElementById('progress-value');
  const $tapButton = document.getElementById('tap-button');
  const $minigameCancel = document.getElementById('minigame-cancel');
  const $successOverlay = document.getElementById('success-overlay');
  const $successEmoji = document.getElementById('success-emoji');
  const $successPoints = document.getElementById('success-points');
  const $successOk = document.getElementById('success-ok');
  const $bustedOverlay = document.getElementById('busted-overlay');
  const $bustedName = document.getElementById('busted-name');
  const $bustedOk = document.getElementById('busted-ok');
  const $prankToast = document.getElementById('prank-toast');
  const $toastTitle = document.getElementById('toast-title');
  const $toastDesc = document.getElementById('toast-desc');
  const $prankReplay = document.getElementById('prank-replay');
  const $replayEmoji = document.getElementById('replay-emoji');
  const $replayDesc = document.getElementById('replay-desc');
  const $revengeBtn = document.getElementById('revenge-btn');
  const $laterBtn = document.getElementById('later-btn');
  const $ranksScreen = document.getElementById('ranks-screen');
  const $leaderboard = document.getElementById('leaderboard');
  const $shopScreen = document.getElementById('shop-screen');
  const $shopContent = document.getElementById('shop-content');
  const $profileScreen = document.getElementById('profile-screen');
  const $tokenAmount = document.getElementById('token-amount');
  const $confetti = document.getElementById('confetti-container');

  // ---- INIT ----
  function init() {
    canvas = $canvas;
    ctx = canvas.getContext('2d');
    dpr = window.devicePixelRatio || 1;
    resize();
    window.addEventListener('resize', resize);

    setupCanvasInput();
    setupSplash();
    setupNavigation();
    setupPrankModal();
    setupMiniGame();
    setupResultScreens();
    setupReplayScreen();
    populateLeaderboard();
    populateShop();
    createSplashParticles();

    // Position player
    const pos = gridToScreen(player.gridX, player.gridY);
    player.screenX = pos.x;
    player.screenY = pos.y;

    // Start game loop
    requestAnimationFrame(gameLoop);
  }

  function resize() {
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---- COORDINATE CONVERSION ----
  function gridToScreen(gx, gy) {
    const x = (gx - gy) * HALF_W;
    const y = (gx + gy) * HALF_H;
    return { x, y };
  }

  function screenToGrid(sx, sy) {
    const x = sx - cameraX;
    const y = sy - cameraY;
    const gx = (x / HALF_W + y / HALF_H) / 2;
    const gy = (y / HALF_H - x / HALF_W) / 2;
    return { x: Math.round(gx), y: Math.round(gy) };
  }

  // ---- PATHFINDING (BFS) ----
  function isWalkable(x, y) {
    if (x < 0 || y < 0 || x >= MAP_COLS || y >= MAP_ROWS) return false;
    const t = MAP[y][x];
    return t === T.FLOOR || t === T.RUG || t === T.DOOR;
  }

  function findPath(sx, sy, ex, ey) {
    if (!isWalkable(ex, ey)) return [];
    if (sx === ex && sy === ey) return [];

    const visited = new Set();
    const queue = [{ x: sx, y: sy, path: [] }];
    visited.add(`${sx},${sy}`);

    const dirs = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 }
    ];

    while (queue.length > 0) {
      const current = queue.shift();
      for (const d of dirs) {
        const nx = current.x + d.dx;
        const ny = current.y + d.dy;
        const key = `${nx},${ny}`;
        if (!visited.has(key) && isWalkable(nx, ny)) {
          const newPath = [...current.path, { x: nx, y: ny }];
          if (nx === ex && ny === ey) return newPath;
          visited.add(key);
          queue.push({ x: nx, y: ny, path: newPath });
        }
      }
    }
    return [];
  }

  // ---- DRAWING HELPERS ----
  function drawDiamond(cx, cy, w, h, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2);
    ctx.lineTo(cx - w / 2, cy);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
  }

  function drawIsoBlock(cx, cy, topColor, leftColor, rightColor, depth) {
    depth = depth || TILE_DEPTH;
    // Left face
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W, cy);
    ctx.lineTo(cx, cy + HALF_H);
    ctx.lineTo(cx, cy + HALF_H + depth);
    ctx.lineTo(cx - HALF_W, cy + depth);
    ctx.closePath();
    ctx.fillStyle = leftColor;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = OUTLINE_WIDTH;
    ctx.stroke();

    // Right face
    ctx.beginPath();
    ctx.moveTo(cx + HALF_W, cy);
    ctx.lineTo(cx, cy + HALF_H);
    ctx.lineTo(cx, cy + HALF_H + depth);
    ctx.lineTo(cx + HALF_W, cy + depth);
    ctx.closePath();
    ctx.fillStyle = rightColor;
    ctx.fill();
    ctx.stroke();

    // Top face
    drawDiamond(cx, cy, TILE_W, TILE_H, topColor, OUTLINE_COLOR);
  }

  // ---- OBJECT DRAWING ----
  function drawDesk(cx, cy) {
    // Desk surface (parallelogram on top of tile)
    const dx = cx;
    const dy = cy - 6;
    const dw = 40;
    const dh = 20;

    // Desk top surface
    ctx.beginPath();
    ctx.moveTo(dx, dy - dh / 2);
    ctx.lineTo(dx + dw / 2, dy);
    ctx.lineTo(dx, dy + dh / 2);
    ctx.lineTo(dx - dw / 2, dy);
    ctx.closePath();
    ctx.fillStyle = COLORS.deskTop;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Desk front face (depth)
    ctx.beginPath();
    ctx.moveTo(dx - dw / 2, dy);
    ctx.lineTo(dx, dy + dh / 2);
    ctx.lineTo(dx, dy + dh / 2 + 10);
    ctx.lineTo(dx - dw / 2, dy + 10);
    ctx.closePath();
    ctx.fillStyle = COLORS.deskShadow;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(dx, dy + dh / 2);
    ctx.lineTo(dx + dw / 2, dy);
    ctx.lineTo(dx + dw / 2, dy + 10);
    ctx.lineTo(dx, dy + dh / 2 + 10);
    ctx.closePath();
    ctx.fillStyle = '#7B6B55';
    ctx.fill();
    ctx.stroke();

    // Monitor
    const mx = dx + 2;
    const my = dy - 16;
    // Screen glow
    ctx.fillStyle = COLORS.monitorGlow;
    ctx.fillRect(mx - 10, my - 8, 20, 14);
    // Monitor body
    ctx.fillStyle = COLORS.monitorBorder;
    ctx.fillRect(mx - 8, my - 12, 16, 14);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - 8, my - 12, 16, 14);
    // Screen
    ctx.fillStyle = COLORS.monitorScreen;
    ctx.fillRect(mx - 6, my - 10, 12, 10);
    // Screen shine
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(mx - 5, my - 9, 4, 3);
    // Stand
    ctx.fillStyle = '#555';
    ctx.fillRect(mx - 2, my + 2, 4, 3);
    ctx.fillRect(mx - 4, my + 5, 8, 2);

    // Keyboard
    ctx.fillStyle = COLORS.keyboard;
    ctx.fillRect(dx - 8, dy - 2, 14, 6);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(dx - 8, dy - 2, 14, 6);
    // Key dots
    ctx.fillStyle = '#777';
    for (let kr = 0; kr < 2; kr++) {
      for (let kc = 0; kc < 4; kc++) {
        ctx.fillRect(dx - 6 + kc * 3, dy - 1 + kr * 3, 2, 1.5);
      }
    }

    // Coffee mug
    ctx.fillStyle = '#E8E0D0';
    ctx.beginPath();
    ctx.arc(dx + 14, dy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#8B6914';
    ctx.beginPath();
    ctx.arc(dx + 14, dy + 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Chair (to the front-left)
    const chx = cx - 14;
    const chy = cy + 6;
    // Chair seat
    ctx.fillStyle = COLORS.chairSeat;
    ctx.beginPath();
    ctx.moveTo(chx, chy - 4);
    ctx.lineTo(chx + 8, chy);
    ctx.lineTo(chx, chy + 4);
    ctx.lineTo(chx - 8, chy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.stroke();
    // Chair back
    ctx.fillStyle = COLORS.chairBack;
    ctx.fillRect(chx - 6, chy - 10, 4, 8);
    ctx.strokeRect(chx - 6, chy - 10, 4, 8);
  }

  function drawPlant(cx, cy) {
    // Pot
    const px = cx;
    const py = cy + 2;

    ctx.fillStyle = COLORS.plantPot;
    ctx.beginPath();
    ctx.moveTo(px - 7, py - 6);
    ctx.lineTo(px + 7, py - 6);
    ctx.lineTo(px + 5, py + 4);
    ctx.lineTo(px - 5, py + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Dirt
    ctx.fillStyle = '#5A3A1A';
    ctx.beginPath();
    ctx.ellipse(px, py - 6, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Leaves
    const leaves = [
      { dx: 0, dy: -18, r: 6, c: COLORS.plantGreen1 },
      { dx: -8, dy: -14, r: 5, c: COLORS.plantGreen2 },
      { dx: 8, dy: -14, r: 5, c: COLORS.plantGreen3 },
      { dx: -4, dy: -22, r: 4, c: COLORS.plantGreen2 },
      { dx: 5, dy: -20, r: 4.5, c: COLORS.plantGreen1 },
      { dx: 0, dy: -26, r: 3.5, c: COLORS.plantGreen3 }
    ];

    for (const l of leaves) {
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.arc(px + l.dx, py + l.dy, l.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1A7A3A';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Stem
    ctx.strokeStyle = '#2D8B4A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py - 6);
    ctx.lineTo(px, py - 18);
    ctx.stroke();
  }

  function drawWaterCooler(cx, cy) {
    const wx = cx;
    const wy = cy - 4;

    // Base stand
    ctx.fillStyle = '#888';
    ctx.fillRect(wx - 6, wy + 4, 12, 8);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(wx - 6, wy + 4, 12, 8);

    // Body
    ctx.fillStyle = COLORS.coolerBody;
    ctx.fillRect(wx - 8, wy - 14, 16, 18);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.strokeRect(wx - 8, wy - 14, 16, 18);

    // Water jug on top
    ctx.fillStyle = COLORS.coolerWater;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(wx - 5, wy - 14);
    ctx.lineTo(wx - 4, wy - 28);
    ctx.quadraticCurveTo(wx, wy - 32, wx + 4, wy - 28);
    ctx.lineTo(wx + 5, wy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#357ABD';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Spout
    ctx.fillStyle = '#AAA';
    ctx.fillRect(wx - 2, wy - 2, 4, 4);

    // Water drop
    ctx.fillStyle = COLORS.coolerWater;
    ctx.beginPath();
    ctx.arc(wx, wy + 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPrinter(cx, cy) {
    const px = cx;
    const py = cy - 2;

    // Body
    ctx.fillStyle = COLORS.printerBody;
    ctx.fillRect(px - 14, py - 8, 28, 14);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(px - 14, py - 8, 28, 14);

    // Top cover darker
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(px - 14, py - 8, 28, 5);
    ctx.strokeRect(px - 14, py - 8, 28, 5);

    // Paper slot
    ctx.fillStyle = COLORS.printerSlot;
    ctx.fillRect(px - 8, py - 6, 16, 2);

    // Paper tray
    ctx.fillStyle = COLORS.printerTray;
    ctx.fillRect(px - 10, py + 4, 20, 4);
    ctx.strokeRect(px - 10, py + 4, 20, 4);

    // Paper sticking out
    ctx.fillStyle = COLORS.paperWhite;
    ctx.save();
    ctx.translate(px, py - 8);
    ctx.rotate(-0.1);
    ctx.fillRect(-6, -8, 12, 10);
    ctx.strokeStyle = '#CCC';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(-6, -8, 12, 10);
    // Text lines on paper
    ctx.fillStyle = '#CCC';
    ctx.fillRect(-4, -5, 8, 1);
    ctx.fillRect(-4, -3, 6, 1);
    ctx.fillRect(-4, -1, 7, 1);
    ctx.restore();

    // LED
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(px + 10, py - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWall(cx, cy) {
    drawIsoBlock(cx, cy - 20, COLORS.wallTop, COLORS.wallLeft, COLORS.wallRight, TILE_DEPTH + 20);
    // Wall line detail
    ctx.strokeStyle = '#C4B8A8';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 4, cy - 10);
    ctx.lineTo(cx, cy - 10 + HALF_H - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10 + HALF_H - 2);
    ctx.lineTo(cx + HALF_W - 4, cy - 10);
    ctx.stroke();
  }

  function drawDoor(cx, cy) {
    // Draw as floor but with a welcome mat look
    drawIsoBlock(cx, cy, '#B8A070', '#907850', '#A08860', TILE_DEPTH);
    // Mat lines
    ctx.strokeStyle = '#C8B888';
    ctx.lineWidth = 0.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 8 + i * 4, cy + i * 2 - 2);
      ctx.lineTo(cx + 8 + i * 4, cy + i * 2 + 2);
      ctx.stroke();
    }
  }

  // ---- CHARACTER DRAWING ----
  function drawCharacter(cx, cy, headColor, bodyColor, name, status, bob, facingLeft) {
    bob = bob || 0;
    const x = cx;
    const y = cy - 14 + bob;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const bw = 12;
    const bh = 12;
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y - 2, bw, bh, 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Head
    const hw = 14;
    const hh = 12;
    ctx.fillStyle = headColor;
    ctx.beginPath();
    ctx.roundRect(x - hw / 2, y - hh - 2, hw, hh, 3);
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Eyes
    const eyeY = y - hh / 2 - 1;
    const eyeOffX = facingLeft ? -1 : 1;
    ctx.fillStyle = '#2A2520';
    ctx.fillRect(x - 3 + eyeOffX, eyeY, 2, 2);
    ctx.fillRect(x + 2 + eyeOffX, eyeY, 2, 2);

    // Mouth (tiny line)
    ctx.fillStyle = '#2A2520';
    ctx.fillRect(x - 1 + eyeOffX, eyeY + 4, 3, 1);

    // Name label
    if (name) {
      ctx.font = '7px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillText(name, x + 1, y - hh - 6);
      // Text
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(name, x, y - hh - 7);

      // Status dot
      if (status) {
        const dotColor = status === 'online' ? '#4ADE80' : status === 'away' ? '#FB923C' : '#888';
        const nameW = ctx.measureText(name).width;
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(x + nameW / 2 + 6, y - hh - 11, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1A1B2E';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  // ---- TAP INDICATOR ----
  function drawTapIndicator(cx, cy, time) {
    if (!tapIndicator) return;
    const pulse = Math.sin(time * 0.005) * 0.3 + 0.7;
    ctx.globalAlpha = pulse * 0.5;
    ctx.strokeStyle = '#FFD93D';
    ctx.lineWidth = 2;
    drawDiamond(cx, cy, TILE_W * 0.8, TILE_H * 0.8, null, '#FFD93D');
    ctx.globalAlpha = pulse * 0.2;
    drawDiamond(cx, cy, TILE_W * 0.6, TILE_H * 0.6, 'rgba(255, 217, 61, 0.3)', null);
    ctx.globalAlpha = 1;
  }

  // ---- SMALL DECORATIVE OBJECTS ----
  function drawSmallPapers(cx, cy, seed) {
    // Scattered papers on floor
    const rng = mulberry32(seed);
    for (let i = 0; i < 3; i++) {
      const px = cx + (rng() - 0.5) * 20;
      const py = cy + (rng() - 0.5) * 8;
      const rot = (rng() - 0.5) * 0.5;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = COLORS.paperWhite;
      ctx.fillRect(-3, -2, 6, 4);
      ctx.strokeStyle = '#DDD';
      ctx.lineWidth = 0.3;
      ctx.strokeRect(-3, -2, 6, 4);
      ctx.fillStyle = '#CCC';
      ctx.fillRect(-2, -1, 4, 0.5);
      ctx.fillRect(-2, 0, 3, 0.5);
      ctx.restore();
    }
  }

  // Simple seeded RNG
  function mulberry32(a) {
    return function() {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ---- MAIN RENDER ----
  function render(timestamp) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    if (!gameStarted) return;

    // Calculate camera to center on player
    const playerScreen = gridToScreen(player.gridX, player.gridY);
    if (player.moving) {
      const fromS = gridToScreen(player.fromX, player.fromY);
      const toS = gridToScreen(player.toX, player.toY);
      const t = player.moveProgress;
      playerScreen.x = fromS.x + (toS.x - fromS.x) * t;
      playerScreen.y = fromS.y + (toS.y - fromS.y) * t;
    }

    const targetCamX = canvasWidth / 2 - playerScreen.x;
    const targetCamY = canvasHeight / 2 - playerScreen.y - 20;
    // Smooth camera follow
    cameraX += (targetCamX - cameraX) * 0.08;
    cameraY += (targetCamY - cameraY) * 0.08;

    ctx.save();
    ctx.translate(cameraX, cameraY);

    // Background subtle gradient beneath tiles
    const mapCenterX = gridToScreen(MAP_COLS / 2, MAP_ROWS / 2).x;
    const mapCenterY = gridToScreen(MAP_COLS / 2, MAP_ROWS / 2).y;
    const bgGrad = ctx.createRadialGradient(mapCenterX, mapCenterY, 50, mapCenterX, mapCenterY, 400);
    bgGrad.addColorStop(0, 'rgba(42, 43, 74, 0.3)');
    bgGrad.addColorStop(1, 'rgba(26, 27, 46, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(mapCenterX - 500, mapCenterY - 400, 1000, 800);

    // Collect all renderable entities with their depth
    const entities = [];

    // Add tiles and objects
    for (let gy = 0; gy < MAP_ROWS; gy++) {
      for (let gx = 0; gx < MAP_COLS; gx++) {
        const tileType = MAP[gy][gx];
        if (tileType === T.EMPTY) continue;

        const pos = gridToScreen(gx, gy);
        const depth = gx + gy;

        // All non-empty tiles get a floor drawn first at base depth
        entities.push({
          type: 'tile',
          tileType,
          gx, gy,
          x: pos.x,
          y: pos.y,
          depth: depth - 0.1 // slightly behind objects on same tile
        });

        // Objects on top of tiles
        if (tileType === T.DESK || tileType === T.PLANT || tileType === T.WATERCOOLER || tileType === T.PRINTER) {
          entities.push({
            type: 'object',
            tileType,
            gx, gy,
            x: pos.x,
            y: pos.y,
            depth: depth
          });
        }
      }
    }

    // Add NPCs
    for (const npc of NPCS) {
      const pos = gridToScreen(npc.sitX, npc.sitY);
      const bob = Math.sin(timestamp * 0.002 + NPCS.indexOf(npc) * 1.5) * 1;
      entities.push({
        type: 'npc',
        npc,
        x: pos.x,
        y: pos.y,
        depth: npc.sitX + npc.sitY,
        bob
      });
    }

    // Add player
    const pPos = { x: playerScreen.x, y: playerScreen.y };
    const playerDepth = player.moving
      ? (player.fromX + player.fromY) + ((player.toX + player.toY) - (player.fromX + player.fromY)) * player.moveProgress
      : player.gridX + player.gridY;
    const playerBob = player.moving ? Math.sin(timestamp * 0.01) * 2 : 0;
    entities.push({
      type: 'player',
      x: pPos.x,
      y: pPos.y,
      depth: playerDepth,
      bob: playerBob
    });

    // Add tap indicator
    if (tapIndicator) {
      const tiPos = gridToScreen(tapIndicator.x, tapIndicator.y);
      entities.push({
        type: 'tapIndicator',
        x: tiPos.x,
        y: tiPos.y,
        depth: tapIndicator.x + tapIndicator.y - 0.2,
        time: timestamp
      });
    }

    // Sort by depth
    entities.sort((a, b) => a.depth - b.depth);

    // Draw all entities
    for (const ent of entities) {
      switch (ent.type) {
        case 'tile': {
          const tt = ent.tileType;
          if (tt === T.WALL) {
            drawWall(ent.x, ent.y);
          } else if (tt === T.DOOR) {
            drawDoor(ent.x, ent.y);
          } else if (tt === T.RUG) {
            drawIsoBlock(ent.x, ent.y, COLORS.rugTop, COLORS.rugLeft, COLORS.rugRight, TILE_DEPTH);
          } else if (tt === T.FLOOR || tt === T.DESK || tt === T.PLANT || tt === T.WATERCOOLER || tt === T.PRINTER) {
            // Alternate carpet and regular floor for visual interest
            if ((ent.gx + ent.gy) % 3 === 0) {
              drawIsoBlock(ent.x, ent.y, COLORS.carpetTop, COLORS.carpetLeft, COLORS.carpetRight, TILE_DEPTH);
            } else {
              drawIsoBlock(ent.x, ent.y, COLORS.floorTop, COLORS.floorLeft, COLORS.floorRight, TILE_DEPTH);
            }
            // Occasional paper scattering
            if ((ent.gx * 7 + ent.gy * 13) % 11 === 0 && tt === T.FLOOR) {
              drawSmallPapers(ent.x, ent.y, ent.gx * 100 + ent.gy);
            }
          }
          break;
        }
        case 'object': {
          if (ent.tileType === T.DESK) drawDesk(ent.x, ent.y);
          else if (ent.tileType === T.PLANT) drawPlant(ent.x, ent.y);
          else if (ent.tileType === T.WATERCOOLER) drawWaterCooler(ent.x, ent.y);
          else if (ent.tileType === T.PRINTER) drawPrinter(ent.x, ent.y);
          break;
        }
        case 'npc':
          drawCharacter(ent.x, ent.y, ent.npc.headColor, ent.npc.bodyColor, ent.npc.name, ent.npc.status, ent.bob, false);
          break;
        case 'player':
          drawCharacter(ent.x, ent.y, player.headColor, player.bodyColor, null, null, ent.bob, player.facingLeft);
          break;
        case 'tapIndicator':
          drawTapIndicator(ent.x, ent.y, ent.time);
          break;
      }
    }

    ctx.restore();

    // Update prank prompt position
    updatePrankPrompt();
  }

  // ---- UPDATE LOGIC ----
  function update(timestamp) {
    if (!gameStarted) return;
    const dt = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0;
    lastTimestamp = timestamp;

    // Player movement
    if (player.moving) {
      player.moveProgress += MOVE_SPEED * dt;
      if (player.moveProgress >= 1) {
        player.moveProgress = 0;
        player.gridX = player.toX;
        player.gridY = player.toY;
        player.pathIndex++;

        if (player.pathIndex < player.path.length) {
          startNextPathStep();
        } else {
          player.moving = false;
          player.path = [];
          tapIndicator = null;
        }
      }
    }

    // Check NPC proximity
    checkNPCProximity();
  }

  function startNextPathStep() {
    const next = player.path[player.pathIndex];
    player.fromX = player.gridX;
    player.fromY = player.gridY;
    player.toX = next.x;
    player.toY = next.y;
    player.moveProgress = 0;
    player.facingLeft = next.x < player.gridX || next.y > player.gridY;
  }

  function movePlayerTo(gx, gy) {
    if (!isWalkable(gx, gy)) return;
    // If clicking on an NPC's desk, move adjacent
    const path = findPath(player.gridX, player.gridY, gx, gy);
    if (path.length === 0) return;

    player.path = path;
    player.pathIndex = 0;
    player.moving = true;
    tapIndicator = { x: gx, y: gy };
    startNextPathStep();
  }

  function checkNPCProximity() {
    nearbyNPC = null;
    for (const npc of NPCS) {
      const dx = Math.abs(player.gridX - npc.deskX);
      const dy = Math.abs(player.gridY - npc.deskY);
      if (dx + dy <= 1) {
        nearbyNPC = npc;
        break;
      }
    }
  }

  function updatePrankPrompt() {
    if (nearbyNPC && !player.moving && currentScreen === 'office') {
      const deskPos = gridToScreen(nearbyNPC.deskX, nearbyNPC.deskY);
      const sx = deskPos.x + cameraX;
      const sy = deskPos.y + cameraY - 50;
      $prankPrompt.classList.remove('hidden');
      $prankPrompt.style.left = sx + 'px';
      $prankPrompt.style.top = sy + 'px';
      $prankPrompt.style.transform = 'translate(-50%, -100%)';
    } else {
      $prankPrompt.classList.add('hidden');
    }
  }

  // ---- GAME LOOP ----
  function gameLoop(timestamp) {
    update(timestamp);
    render(timestamp);
    requestAnimationFrame(gameLoop);
  }

  // ---- INPUT HANDLING ----
  function handleCanvasInput(e) {
    if (!gameStarted || miniGameActive || currentScreen !== 'office') return;
    e.preventDefault();

    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const grid = screenToGrid(clientX, clientY);
    if (grid.x >= 0 && grid.x < MAP_COLS && grid.y >= 0 && grid.y < MAP_ROWS) {
      movePlayerTo(grid.x, grid.y);
    }
  }

  function setupCanvasInput() {
    canvas.addEventListener('mousedown', handleCanvasInput);
    canvas.addEventListener('touchstart', handleCanvasInput, { passive: false });
    // Prevent scrolling/zooming
    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  // ---- SPLASH SCREEN ----
  function setupSplash() {
    $splash.addEventListener('click', startGame);
    $splash.addEventListener('touchstart', startGame);
  }

  function startGame() {
    $splash.style.transition = 'opacity 0.5s ease-out';
    $splash.style.opacity = '0';
    setTimeout(() => {
      $splash.classList.add('hidden');
      gameStarted = true;
      // Start incoming prank timer
      incomingPrankTimer = setTimeout(triggerIncomingPrank, 10000);
    }, 500);
  }

  function createSplashParticles() {
    const container = document.getElementById('splash-particles');
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'splash-particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (3 + Math.random() * 4) + 's';
      p.style.animationDelay = Math.random() * 5 + 's';
      const colors = ['#FFD93D', '#FF6B9D', '#4A90D9', '#4ADE80', '#A78BFA'];
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      container.appendChild(p);
    }
  }

  // ---- NAVIGATION ----
  function setupNavigation() {
    const tabs = $bottomNav.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        switchScreen(target);
      });
    });
  }

  function switchScreen(screen) {
    currentScreen = screen;

    // Hide all screens
    $ranksScreen.classList.add('hidden');
    $shopScreen.classList.add('hidden');
    $profileScreen.classList.add('hidden');

    // Show/hide canvas UI
    const isOffice = screen === 'office';
    $topBar.style.display = isOffice ? 'flex' : 'flex';
    canvas.style.display = isOffice ? 'block' : 'none';

    if (screen === 'ranks') $ranksScreen.classList.remove('hidden');
    else if (screen === 'shop') $shopScreen.classList.remove('hidden');
    else if (screen === 'profile') $profileScreen.classList.remove('hidden');
  }

  // ---- PRANK MODAL ----
  function setupPrankModal() {
    $prankPrompt.addEventListener('click', openPrankModal);
    $prankPrompt.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openPrankModal();
    });
    $prankModalClose.addEventListener('click', closePrankModal);
    $prankModal.querySelector('.modal-backdrop').addEventListener('click', closePrankModal);
  }

  function openPrankModal() {
    if (!nearbyNPC) return;
    prankTarget = nearbyNPC;

    $prankModalTitle.textContent = `PRANK: ${prankTarget.name}`;
    const statusText = prankTarget.status === 'online' ? 'Online - High catch risk!'
      : prankTarget.status === 'away' ? 'Away - Moderate risk'
      : 'Offline - Low risk';
    $prankModalSubtitle.textContent = `Status: ${statusText}`;

    $prankList.innerHTML = '';
    for (const p of PRANKS) {
      const card = document.createElement('div');
      card.className = 'prank-card' + (p.locked ? ' locked' : '');
      const riskClass = `badge-risk-${p.risk}`;
      card.innerHTML = `
        <div class="prank-icon">${p.emoji}</div>
        <div class="prank-info">
          <div class="prank-name">${p.name}</div>
          <div class="prank-desc">${p.desc}</div>
          <div class="prank-badges">
            <span class="prank-badge ${riskClass}">${p.risk.toUpperCase()}</span>
            <span class="prank-badge badge-reward">+${p.reward}</span>
            <span class="prank-badge">${p.taps} TAPS</span>
            ${p.locked ? '<span class="prank-badge badge-locked">LOCKED</span>' : ''}
          </div>
        </div>
      `;
      if (!p.locked) {
        card.addEventListener('click', () => startMiniGame(p, prankTarget));
      }
      $prankList.appendChild(card);
    }

    $prankModal.classList.remove('hidden');
  }

  function closePrankModal() {
    $prankModal.classList.add('hidden');
    prankTarget = null;
  }

  // ---- MINI-GAME ----
  function setupMiniGame() {
    $tapButton.addEventListener('mousedown', handleTap);
    $tapButton.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleTap(e);
    });
    $minigameCancel.addEventListener('click', cancelMiniGame);
  }

  function startMiniGame(prank, npc) {
    closePrankModal();
    miniGameActive = true;
    miniGamePrank = prank;
    miniGameNPC = npc;
    stealthLevel = 0;
    progressLevel = 0;

    $minigameTitle.textContent = prank.name.toUpperCase();
    $minigameTarget.textContent = `Target: ${npc.name}`;
    $minigameEmoji.textContent = prank.emoji;
    updateMiniGameUI();

    $minigame.classList.remove('hidden');

    // Start stealth timer
    const stealthSpeed = npc.status === 'online' ? 3 : npc.status === 'away' ? 1.5 : 0.8;
    miniGameInterval = setInterval(() => {
      if (!miniGameActive) return;
      stealthLevel = Math.min(100, stealthLevel + stealthSpeed * 0.2);
      updateMiniGameUI();

      // Random catch check when stealth > 70
      if (stealthLevel > 70 && Math.random() < (stealthLevel - 70) * 0.005) {
        endMiniGame(false);
      }
    }, 100);
  }

  let miniGameInterval = null;

  function handleTap(e) {
    if (!miniGameActive) return;

    // Vibrate
    if (navigator.vibrate) navigator.vibrate(10);

    // Ripple effect
    const ripple = document.createElement('div');
    ripple.className = 'tap-ripple';
    $tapButton.appendChild(ripple);
    setTimeout(() => ripple.remove(), 400);

    // Progress
    const increment = 100 / miniGamePrank.taps;
    progressLevel = Math.min(100, progressLevel + increment);
    updateMiniGameUI();

    if (progressLevel >= 100) {
      endMiniGame(true);
    }
  }

  function updateMiniGameUI() {
    $stealthFill.style.width = stealthLevel + '%';
    $stealthValue.textContent = Math.round(stealthLevel) + '%';
    $progressFill.style.width = progressLevel + '%';
    $progressValue.textContent = Math.round(progressLevel) + '%';
  }

  function endMiniGame(success) {
    miniGameActive = false;
    clearInterval(miniGameInterval);
    $minigame.classList.add('hidden');

    if (success) {
      showSuccess();
    } else {
      showBusted();
    }
  }

  function cancelMiniGame() {
    miniGameActive = false;
    clearInterval(miniGameInterval);
    $minigame.classList.add('hidden');
  }

  function showSuccess() {
    $successEmoji.textContent = miniGamePrank.emoji;
    $successPoints.textContent = `+${miniGamePrank.reward} POINTS`;

    playerScore += miniGamePrank.reward;
    playerTokens += miniGamePrank.reward;
    $tokenAmount.textContent = playerTokens.toLocaleString();

    $successOverlay.classList.remove('hidden');
    spawnConfetti();
  }

  function showBusted() {
    $bustedName.textContent = miniGameNPC.name;
    playerScore -= 15;
    playerTokens = Math.max(0, playerTokens - 15);
    $tokenAmount.textContent = playerTokens.toLocaleString();

    $bustedOverlay.classList.remove('hidden');
  }

  function spawnConfetti() {
    $confetti.innerHTML = '';
    const colors = ['#FFD93D', '#FF6B9D', '#4A90D9', '#4ADE80', '#A78BFA', '#FB923C'];
    for (let i = 0; i < 50; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
      piece.style.animationDelay = Math.random() * 0.5 + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      piece.style.width = (4 + Math.random() * 6) + 'px';
      piece.style.height = (4 + Math.random() * 6) + 'px';
      $confetti.appendChild(piece);
    }
    setTimeout(() => { $confetti.innerHTML = ''; }, 3000);
  }

  // ---- RESULT SCREENS ----
  function setupResultScreens() {
    $successOk.addEventListener('click', () => {
      $successOverlay.classList.add('hidden');
    });
    $bustedOk.addEventListener('click', () => {
      $bustedOverlay.classList.add('hidden');
    });
  }

  // ---- INCOMING PRANK ----
  function triggerIncomingPrank() {
    if (hasShownIncomingPrank) return;
    hasShownIncomingPrank = true;

    const pranker = NPCS[Math.floor(Math.random() * NPCS.length)];
    const prank = PRANKS[Math.floor(Math.random() * 3)];

    $toastDesc.textContent = `${pranker.name} pulled ${prank.name} on your desk!`;
    $prankToast.classList.remove('hidden');

    // Vibrate
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

    setTimeout(() => {
      $prankToast.classList.add('hidden');
      // Show replay
      $replayEmoji.textContent = prank.emoji;
      $replayDesc.textContent = `${pranker.name} ${prank.desc.toLowerCase()} on your desk!`;
      $prankReplay.classList.remove('hidden');
    }, 3000);
  }

  function setupReplayScreen() {
    $revengeBtn.addEventListener('click', () => {
      $prankReplay.classList.add('hidden');
    });
    $laterBtn.addEventListener('click', () => {
      $prankReplay.classList.add('hidden');
    });
  }

  // ---- POPULATE SCREENS ----
  function populateLeaderboard() {
    $leaderboard.innerHTML = '';
    const sorted = [...LEADERBOARD].sort((a, b) => b.score - a.score);
    sorted.forEach((entry, i) => {
      const rankClass = i === 0 ? 'rank-gold' : i === 1 ? 'rank-silver' : i === 2 ? 'rank-bronze' : '';
      const rankSymbol = i === 0 ? '\u2660' : i === 1 ? '\u2660' : i === 2 ? '\u2660' : (i + 1);
      const row = document.createElement('div');
      row.className = 'leader-row' + (entry.isPlayer ? ' is-player' : '');
      row.innerHTML = `
        <span class="leader-rank ${rankClass}">${i < 3 ? ['1st', '2nd', '3rd'][i] : (i + 1) + 'th'}</span>
        <div class="leader-avatar" style="background:${entry.color}20">
          <div class="leader-avatar-head" style="background:${entry.color}"></div>
        </div>
        <span class="leader-name">${entry.name}${entry.isPlayer ? ' (YOU)' : ''}</span>
        <span class="leader-score">${entry.score.toLocaleString()}</span>
      `;
      $leaderboard.appendChild(row);
    });
  }

  function populateShop() {
    $shopContent.innerHTML = '';
    for (const [section, items] of Object.entries(SHOP)) {
      const title = document.createElement('h3');
      title.className = 'shop-section-title';
      title.textContent = section;
      $shopContent.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'shop-grid';
      for (const item of items) {
        const el = document.createElement('div');
        el.className = 'shop-item';
        const isDiamond = item.currency === 'diamond';
        el.innerHTML = `
          <div class="shop-item-icon">${item.emoji}</div>
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-price ${isDiamond ? 'price-diamond' : 'price-token'}">
            <span class="price-dot ${isDiamond ? 'price-dot-diamond' : 'price-dot-token'}"></span>
            ${item.price}
          </div>
        `;
        grid.appendChild(el);
      }
      $shopContent.appendChild(grid);
    }
  }

  // ---- PROFILE AVATAR (draw on canvas) ----
  function drawProfileAvatar() {
    const avatarEl = document.getElementById('profile-avatar');
    const c = document.createElement('canvas');
    c.width = 80;
    c.height = 80;
    const ac = c.getContext('2d');

    // Background
    ac.fillStyle = '#232440';
    ac.beginPath();
    ac.arc(40, 40, 38, 0, Math.PI * 2);
    ac.fill();

    // Body
    ac.fillStyle = '#60A5FA';
    ac.beginPath();
    ac.roundRect(28, 46, 24, 22, 3);
    ac.fill();
    ac.strokeStyle = '#2A2520';
    ac.lineWidth = 2;
    ac.stroke();

    // Head
    ac.fillStyle = '#FFD93D';
    ac.beginPath();
    ac.roundRect(26, 24, 28, 24, 6);
    ac.fill();
    ac.stroke();

    // Eyes
    ac.fillStyle = '#2A2520';
    ac.fillRect(34, 34, 4, 4);
    ac.fillRect(42, 34, 4, 4);

    // Mouth
    ac.fillRect(37, 42, 6, 2);

    avatarEl.style.backgroundImage = `url(${c.toDataURL()})`;
    avatarEl.style.backgroundSize = 'cover';
  }

  // ---- START ----
  init();
  drawProfileAvatar();

})();
