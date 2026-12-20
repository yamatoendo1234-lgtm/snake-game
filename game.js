
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const COLS = 25;
const ROWS = 17;
const CELL = 30;

const SPEED = 65;

let snake = [];
let food = null;
let score = 0;
let running = false;
let gameOver = false;

let timer = null;
let restartTimer = null;

let best = Number(localStorage.getItem("snakeBest") || 0);

document.getElementById("best").textContent = best;


// ===================================
// MAZE GENERATION
// ===================================

function makeWalls() {
  const walls = new Set();

  for (let y = 1; y < 16; y++) {
    if (y !== 3 && y !== 4 && y !== 11 && y !== 12) {
      walls.add("6," + y);
    }
  }

  for (let y = 1; y < 16; y++) {
    if (y !== 5 && y !== 6 && y !== 13 && y !== 14) {
      walls.add("12," + y);
    }
  }

  for (let y = 1; y < 16; y++) {
    if (y !== 2 && y !== 3 && y !== 9 && y !== 10) {
      walls.add("18," + y);
    }
  }

  return walls;
}

const walls = makeWalls();

function key(x, y) {
  return x + "," + y;
}

function isWall(x, y) {
  return (
    x < 0 ||
    x >= COLS ||
    y < 0 ||
    y >= ROWS ||
    walls.has(key(x, y))
  );
}


// ===================================
// FOOD GENERATION
// ===================================

function freeCell(x, y) {
  return (
    !isWall(x, y) &&
    !snake.some(s => s.x === x && s.y === y)
  );
}

function placeFood() {
  const free = [];

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (freeCell(x, y)) {
        free.push({ x, y });
      }
    }
  }

  if (free.length === 0) {
    finish("BOARD CLEARED!");
    return;
  }

  food = free[Math.floor(Math.random() * free.length)];
}


// ===================================
// GAME RESET
// ===================================

function reset() {
  stopTimer();

  if (restartTimer !== null) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }

  snake = [
    { x: 2, y: 8 },
    { x: 1, y: 8 },
    { x: 0, y: 8 }
  ];

  score = 0;
  running = false;
  gameOver = false;

  food = null;

  document.getElementById("score").textContent = score;

  document.getElementById("status").textContent =
    "AI READY — WAITING TO START";

  placeFood();
  draw();
}


// ===================================
// DRAW GAME
// ===================================

function draw() {
  ctx.fillStyle = "#050a06";

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  // Grid

  ctx.strokeStyle = "#14251a";
  ctx.lineWidth = 1;

  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL, 0);
    ctx.lineTo(x * CELL, ROWS * CELL);
    ctx.stroke();
  }

  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL);
    ctx.lineTo(COLS * CELL, y * CELL);
    ctx.stroke();
  }

  // Maze walls

  ctx.fillStyle = "#526c51";

  for (const w of walls) {
    const [x, y] = w.split(",").map(Number);

    ctx.fillRect(
      x * CELL + 2,
      y * CELL + 2,
      CELL - 4,
      CELL - 4
    );
  }

  // Food

  if (food) {
    ctx.fillStyle = "#ff4242";

    ctx.beginPath();

    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      10,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  // Snake

  snake.forEach((part, i) => {
    ctx.fillStyle =
      i === 0 ? "#d2ff77" : "#48d65a";

    ctx.fillRect(
      part.x * CELL + 2,
      part.y * CELL + 2,
      CELL - 4,
      CELL - 4
    );
  });
}


// ===================================
// GAME OVER
// ===================================

function finish(message) {
  if (gameOver) return;

  running = false;
  gameOver = true;

  stopTimer();

  document.getElementById("status").textContent =
    "GAME OVER — " + message + " — RESTARTING...";

  restartTimer = setTimeout(() => {
    restartTimer = null;

    reset();
    startGame();

  }, 1200);
}


// ===================================
// SNAKE MOVEMENT
// ===================================

function moveSnake(direction) {
  if (!running || gameOver) return;

  const head = snake[0];

  const next = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  const eating =
    food &&
    next.x === food.x &&
    next.y === food.y;

  const collisionBody = eating
    ? snake
    : snake.slice(0, -1);

  // Collision detection

  if (
    isWall(next.x, next.y) ||
    collisionBody.some(
      s => s.x === next.x && s.y === next.y
    )
  ) {
    finish("COLLISION");
    return;
  }

  // Move snake

  snake.unshift(next);

  if (eating) {
    score += 10;

    document.getElementById("score").textContent =
      score;

    // Update best score

    if (score > best) {
      best = score;

      localStorage.setItem(
        "snakeBest",
        best
      );

      document.getElementById("best").textContent =
        best;
    }

    placeFood();

  } else {
    snake.pop();
  }

  draw();
}


// ===================================
// TIMER CONTROL
// ===================================

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}


// ===================================
// START GAME
// ===================================

function startGame() {
  if (running) return;

  if (restartTimer !== null) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }

  if (gameOver) {
    reset();
  }

  running = true;

  document.getElementById("status").textContent =
    "AI PLAYING — AUTONOMOUS MODE";

  stopTimer();

  timer = setInterval(() => {

    if (!window.SnakeAI) {
      finish("AI NOT FOUND");
      return;
    }

    const direction = SnakeAI.nextMove(
      snake,
      food,
      walls,
      COLS,
      ROWS
    );

    if (direction) {
      moveSnake(direction);
    } else {
      finish("NO SAFE MOVE");
    }

  }, SPEED);
}


// ===================================
// PAUSE GAME
// ===================================

function pauseGame() {
  if (!running) return;

  running = false;

  stopTimer();

  document.getElementById("status").textContent =
    "PAUSED";
}


// ===================================
// BUTTON EVENTS
// ===================================

document.getElementById("start").onclick =
  startGame;

document.getElementById("pause").onclick =
  pauseGame;

document.getElementById("restart").onclick =
  () => {
    reset();
    startGame();
  };


// ===================================
// INITIALIZE GAME
// ===================================

reset();
