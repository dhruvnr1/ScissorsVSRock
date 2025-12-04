const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restart');

let player, obstacles, speed, gravity, gameOver, lastTime, score;
let keys = { space: false };

const scissorsEmoji = "✂️"; // player overlay

function resize() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
}
window.addEventListener('resize', resize);

function reset() {
  resize();

  player = {
    x: canvas.clientWidth * 0.2,
    y: 0,
    w: 50,
    h: 50,
    vy: 0,
    rot: 0
  };

  obstacles = [];
  speed = 0.3;
  gravity = 0.0054;
  score = 0;
  gameOver = false;
  lastTime = performance.now();

  spawnObstacle();
  requestAnimationFrame(loop);
  restartBtn.classList.add('hidden');
}

function spawnObstacle() {
  const size = 40 + Math.random() * 30;
  const y = canvas.clientHeight * 0.8 - size;
  const x = canvas.clientWidth + 250 + Math.random() * 350;

  obstacles.push({
    x,
    y,
    w: size,
    h: size,
    rot: 0
  });
}

function update(dt) {
  const groundY = canvas.clientHeight * 0.8;

  player.vy += gravity * dt;
  player.y += player.vy * dt;

  if (player.y + player.h >= groundY) {
    player.y = groundY - player.h;
    player.vy = 0;
  }

  player.rot += 0.004 * dt;

  speed += dt * 0.00005;

  obstacles.forEach(o => {
    o.x -= speed * dt;
    o.rot += 0.005 * dt;
  });

  if (obstacles.length > 0 && obstacles[0].x + obstacles[0].w < 0) {
    obstacles.shift();
    spawnObstacle();
  }

  for (let o of obstacles) {
    if (
      player.x < o.x + o.w &&
      player.x + player.w > o.x &&
      player.y < o.y + o.h &&
      player.y + player.h > o.y
    ) {
      gameOver = true;
    }
  }

  score += dt * 0.01;
}

function drawBoulder(x, y, size, rotation) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(rotation);
  ctx.fillStyle = '#6b6b6b';
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.restore();
}

function drawRock(x, y, size, rotation) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(rotation);
  ctx.fillStyle = '#444444ff';
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayerEmoji() {
  ctx.font = `${player.w * 1.2}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(scissorsEmoji, player.x + player.w/2, player.y + player.h/2);
}

function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  const gy = canvas.clientHeight * 0.8;
  ctx.fillStyle = '#d8f0f6';
  ctx.fillRect(0, gy, w, h - gy);

  drawBoulder(player.x, player.y, player.w, player.rot);

  drawPlayerEmoji(); // overlay scissors

  obstacles.forEach(o => {
    drawRock(o.x, o.y, o.w, o.rot);
  });

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', w / 2, h / 2 - 10);
    ctx.font = '16px sans-serif';
    ctx.fillText('Press Restart', w / 2, h / 2 + 20);
  }
}

function loop(now) {
  const dt = Math.min(now - lastTime, 100);
  lastTime = now;

  if (!gameOver) update(dt);

  draw();
  scoreEl.textContent = Math.floor(score);

  if (!gameOver) {
    requestAnimationFrame(loop);
  } else {
    restartBtn.classList.remove('hidden');
  }
}

window.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    if (player.y + player.h >= canvas.clientHeight * 0.8) {
      player.vy = -1.5;
    }
  }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') keys.space = false;
});

restartBtn.addEventListener('click', reset);

reset();
