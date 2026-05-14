const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Paddle properties
const paddleWidth = 10;
const paddleHeight = 85;
let paddleSpeed = 6;

// Ball properties
const ballSize = 10;
let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballSpeedX = 5;
let ballSpeedY = 5;

// Paddles
let leftPaddleY = canvas.height / 2 - paddleHeight / 2;
let rightPaddleY = canvas.height / 2 - paddleHeight / 2;

// Scores
let leftScore = 0;
let rightScore = 0;

let paused = false;
let gameStarted = false;
let aiDifficulty = 'easy';
let gameStartTime = 0;
let lastSpeedIncreaseTime = 0;
let baseBallSpeed = 5;

const leftScoreEl = document.getElementById('leftScore');
const rightScoreEl = document.getElementById('rightScore');
const pauseBtn = document.getElementById('pauseBtn');
const quitBtn = document.getElementById('quitBtn');
const startScreen = document.getElementById('startScreen');
const endScreen = document.getElementById('endScreen');
const endTitle = document.getElementById('endTitle');
const endMessage = document.getElementById('endMessage');
const startBtn = document.getElementById('startBtn');
const rematchBtn = document.getElementById('rematchBtn');
const endQuitBtn = document.getElementById('endQuitBtn');
const difficultyOptions = Array.from(document.querySelectorAll('.difficulty-option'));
const secretBtn = document.getElementById('secretBtn');
const passwordScreen = document.getElementById('passwordScreen');
const passwordInput = document.getElementById('passwordInput');
const passwordSubmitBtn = document.getElementById('passwordSubmitBtn');
const passwordCancelBtn = document.getElementById('passwordCancelBtn');
const passwordMessage = document.getElementById('passwordMessage');
const devToolsPanel = document.getElementById('devToolsPanel');
const speedRange = document.getElementById('speedRange');
const leftScoreInput = document.getElementById('leftScoreInput');
const rightScoreInput = document.getElementById('rightScoreInput');
const applyScoreBtn = document.getElementById('applyScoreBtn');
const resetDefaultsBtn = document.getElementById('resetDefaultsBtn');
const disableDevToolsBtn = document.getElementById('disableDevToolsBtn');
const setImpossibleBtn = document.getElementById('setImpossibleBtn');
const charlieKirkBtn = document.getElementById('charlieKirkBtn');
const paddleSpeedInput = document.getElementById('paddleSpeedInput');
const applyPaddleSpeedBtn = document.getElementById('applyPaddleSpeedBtn');
const explodeAIPaddleBtn = document.getElementById('explodeAIPaddleBtn');
const autoAimBtn = document.getElementById('autoAimBtn');
const paddleColorInput = document.getElementById('paddleColorInput');
const bgColorInput = document.getElementById('bgColorInput');
const devOpenBtn = document.getElementById('devOpenBtn');
const devBar = document.getElementById('devBar');
const devCloseBtn = document.getElementById('devCloseBtn');

const devPassword = 'Charlie Charlie Kirkey';
let devModeUnlocked = false;
let gameSpeedScale = 1;
let paddleColor = '#fff';
let backgroundColor = '#000';
let charlieKirkFlashing = false;
let charlieKirkInterval = null;
let aiPaddleExploded = false;
let autoAimEnabled = false;
let charlieKirkBgInterval = null;

function setPauseButtonState() {
  pauseBtn.disabled = !gameStarted;
  quitBtn.disabled = !gameStarted;
  if (!gameStarted) {
    paused = false;
    pauseBtn.textContent = 'Pause';
  }
}

function resetRound() {
  leftPaddleY = canvas.height / 2 - paddleHeight / 2;
  rightPaddleY = canvas.height / 2 - paddleHeight / 2;
  ballX = canvas.width / 2;
  ballY = canvas.height / 2;
  ballSpeedX = baseBallSpeed * (Math.sign(ballSpeedX) || 1);
  ballSpeedY = baseBallSpeed;
}

function resetMatch() {
  leftScore = 0;
  rightScore = 0;
  leftScoreEl.textContent = leftScore;
  rightScoreEl.textContent = rightScore;
  resetRound();
}

function showStartScreen() {
  gameStarted = false;
  paused = false;
  startScreen.style.display = 'flex';
  endScreen.style.display = 'none';
  resetMatch();
  setPauseButtonState();
  updateDevBarVisibility();
  // Select current difficulty
  difficultyOptions.forEach((option) => {
    if (option.dataset.value === aiDifficulty) {
      option.classList.add('selected');
    } else {
      option.classList.remove('selected');
    }
  });
  // Show impossible if unlocked
  const impossibleOption = document.querySelector('.difficulty-option[data-value="impossible"]');
  if (devModeUnlocked) {
    impossibleOption.style.display = 'block';
  } else {
    impossibleOption.style.display = 'none';
  }
}

function showEndScreen(playerWon) {
  gameStarted = false;
  paused = false;
  baseBallSpeed = 5;
  endTitle.textContent = playerWon ? 'Winner!' : 'You Lose';
  endMessage.textContent = playerWon ? 'You reached 5 points first!' : 'The AI reached 5 points first.';
  endScreen.style.display = 'flex';
  setPauseButtonState();
}

function startGame(resetScores = true) {
  if (resetScores) resetMatch();
  gameStarted = true;
  paused = false;
  gameStartTime = Date.now();
  lastSpeedIncreaseTime = Date.now();
  baseBallSpeed = 5;
  ballSpeedX = 5 * (Math.sign(ballSpeedX) || 1);
  ballSpeedY = 5;
  startScreen.style.display = 'none';
  endScreen.style.display = 'none';
  setPauseButtonState();
  updateDevBarVisibility();
}

pauseBtn.addEventListener('click', () => {
  if (!gameStarted) return;
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
});

quitBtn.addEventListener('click', () => {
  if (!gameStarted) return;
  showStartScreen();
});

difficultyOptions.forEach((option) => {
  option.addEventListener('click', () => {
    difficultyOptions.forEach((item) => item.classList.remove('selected'));
    option.classList.add('selected');
    aiDifficulty = option.dataset.value;
  });
});

secretBtn.addEventListener('click', () => {
  if (devModeUnlocked) {
    toggleDevToolsPanel(devToolsPanel.style.display !== 'flex');
  } else {
    togglePasswordScreen(true);
  }
});

passwordSubmitBtn.addEventListener('click', () => {
  const value = passwordInput.value.trim();
  if (value === devPassword) {
    devModeUnlocked = true;
    passwordMessage.textContent = 'Access granted. Developer tools unlocked.';
    passwordMessage.style.color = '#0f9';
    applyDevSettings();
    togglePasswordScreen(false);
    toggleDevToolsPanel(true);
    updateDevBarVisibility();
  } else {
    togglePasswordScreen(false);
    const failScreen = document.createElement('div');
    failScreen.id = 'failureScreen';
    failScreen.style.position = 'fixed';
    failScreen.style.top = '0';
    failScreen.style.left = '0';
    failScreen.style.width = '100%';
    failScreen.style.height = '100%';
    failScreen.style.display = 'flex';
    failScreen.style.justifyContent = 'center';
    failScreen.style.alignItems = 'center';
    failScreen.style.background = '#000';
    failScreen.style.color = '#0f9';
    failScreen.style.fontFamily = 'Orbitron, Arial, sans-serif';
    failScreen.style.fontSize = '42px';
    failScreen.style.zIndex = '9999';
    failScreen.innerText = 'Nice try Wyatt';
    document.body.appendChild(failScreen);
    setTimeout(() => {
      window.location.href = 'about:blank';
    }, 4000);
  }
});

passwordCancelBtn.addEventListener('click', () => {
  togglePasswordScreen(false);
});

applyScoreBtn.addEventListener('click', () => {
  leftScore = Math.max(0, Math.min(99, parseInt(leftScoreInput.value, 10) || 0));
  rightScore = Math.max(0, Math.min(99, parseInt(rightScoreInput.value, 10) || 0));
  leftScoreEl.textContent = leftScore;
  rightScoreEl.textContent = rightScore;
});

speedRange.addEventListener('input', () => {
  gameSpeedScale = parseFloat(speedRange.value);
  applySpeedMultiplier();
});

paddleColorInput.addEventListener('input', applyDevSettings);
bgColorInput.addEventListener('input', applyDevSettings);
resetDefaultsBtn.addEventListener('click', resetDevDefaults);
disableDevToolsBtn.addEventListener('click', disableDevTools);
setImpossibleBtn.addEventListener('click', () => {
  aiDifficulty = 'impossible';
  showStartScreen();
});
charlieKirkBtn.addEventListener('click', toggleCharlieKirkFlashing);
applyPaddleSpeedBtn.addEventListener('click', () => {
  const speedValue = parseFloat(paddleSpeedInput.value) || 1;
  paddleSpeed = 6 * speedValue;
});
explodeAIPaddleBtn.addEventListener('click', createAIPaddleExplosion);
autoAimBtn.addEventListener('click', () => {
  autoAimEnabled = !autoAimEnabled;
  autoAimBtn.textContent = autoAimEnabled ? 'Auto-Aim: ON' : 'Auto-Aim: OFF';
});
devOpenBtn.addEventListener('click', () => {
  toggleDevToolsPanel(true);
});

devCloseBtn.addEventListener('click', () => {
  toggleDevToolsPanel(false);
});

startBtn.addEventListener('click', () => {
  startGame(true);
});

rematchBtn.addEventListener('click', () => {
  startGame(true);
});

endQuitBtn.addEventListener('click', () => {
  showStartScreen();
});

showStartScreen();

// Keys
let upPressed = false;
let downPressed = false;

// Event listeners
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp') upPressed = true;
  if (e.key === 'ArrowDown') downPressed = true;
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp') upPressed = false;
  if (e.key === 'ArrowDown') downPressed = false;
});

// Draw functions
function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawText(text, x, y, color) {
  ctx.fillStyle = color;
  ctx.font = '30px Arial';
  ctx.fillText(text, x, y);
}

// Update game
function update() {
  // Update explosion particles
  updateExplosionParticles();
  
  // Ball speed escalation every 10 seconds
  if (gameStarted && !paused) {
    const currentTime = Date.now();
    const timeSinceIncrease = (currentTime - lastSpeedIncreaseTime) / 1000;
    
    if (timeSinceIncrease >= 10) {
      baseBallSpeed += 1;
      const signX = Math.sign(ballSpeedX) || 1;
      const signY = Math.sign(ballSpeedY) || 1;
      ballSpeedX = signX * baseBallSpeed * gameSpeedScale;
      ballSpeedY = signY * baseBallSpeed * gameSpeedScale;
      lastSpeedIncreaseTime = currentTime;
    }
  }
  
  // Move left paddle
  if (autoAimEnabled) {
    // Auto-aim: track the ball perfectly
    const paddleCenter = leftPaddleY + paddleHeight / 2;
    if (paddleCenter < ballY) {
      if (leftPaddleY < canvas.height - paddleHeight) {
        leftPaddleY += paddleSpeed;
      }
    } else if (paddleCenter > ballY) {
      if (leftPaddleY > 0) {
        leftPaddleY -= paddleSpeed;
      }
    }
  } else {
    // Manual control
    if (upPressed && leftPaddleY > 0) {
      leftPaddleY -= paddleSpeed;
    }
    if (downPressed && leftPaddleY < canvas.height - paddleHeight) {
      leftPaddleY += paddleSpeed;
    }
  }

  // AI for right paddle
  if (!aiPaddleExploded) {
    const paddleCenter = rightPaddleY + paddleHeight / 2;
    let reactionMargin = 10;
    let aiSpeed = paddleSpeed;

    if (aiDifficulty === 'easy') {
      reactionMargin = 40;
      aiSpeed = paddleSpeed * 0.65;
    } else if (aiDifficulty === 'intermediate') {
      reactionMargin = 15;
      aiSpeed = paddleSpeed * 0.9;
    } else if (aiDifficulty === 'hard') {
      reactionMargin = 3;
      aiSpeed = paddleSpeed * 1.05;
    } else if (aiDifficulty === 'impossible') {
      reactionMargin = 0;
      aiSpeed = paddleSpeed * 1.15;
    }

    if (paddleCenter < ballY - reactionMargin) {
      rightPaddleY += aiSpeed;
    } else if (paddleCenter > ballY + reactionMargin) {
      rightPaddleY -= aiSpeed;
    }

    // Keep AI paddle in bounds
    if (rightPaddleY < 0) rightPaddleY = 0;
    if (rightPaddleY > canvas.height - paddleHeight) rightPaddleY = canvas.height - paddleHeight;
  }

  // Move ball
  ballX += ballSpeedX;
  ballY += ballSpeedY;

  // Ball collision with top and bottom
  if (ballY - ballSize / 2 <= 0 || ballY + ballSize / 2 >= canvas.height) {
    ballSpeedY = -ballSpeedY;
  }

  // Ball collision with paddles
  if (ballX - ballSize / 2 <= paddleWidth && ballY >= leftPaddleY && ballY <= leftPaddleY + paddleHeight) {
    ballSpeedX = -ballSpeedX;
  }
  if (!aiPaddleExploded && ballX + ballSize / 2 >= canvas.width - paddleWidth && ballY >= rightPaddleY && ballY <= rightPaddleY + paddleHeight) {
    ballSpeedX = -ballSpeedX;
  }

  // Score
  if (ballX < 0) {
    rightScore++;
    rightScoreEl.textContent = rightScore;
    if (rightScore >= 5) {
      showEndScreen(false);
      return;
    }
    resetBall();
  }
  if (ballX > canvas.width) {
    leftScore++;
    leftScoreEl.textContent = leftScore;
    if (leftScore >= 5) {
      showEndScreen(true);
      return;
    }
    resetBall();
  }
}

function resetBall() {
  ballX = canvas.width / 2;
  ballY = canvas.height / 2;
  ballSpeedX = -ballSpeedX; // Change direction
  applySpeedMultiplier();
}

function applySpeedMultiplier() {
  const signX = Math.sign(ballSpeedX) || 1;
  const signY = Math.sign(ballSpeedY) || 1;
  ballSpeedX = signX * baseBallSpeed * gameSpeedScale;
  ballSpeedY = signY * baseBallSpeed * gameSpeedScale;
}

function togglePasswordScreen(show) {
  passwordScreen.style.display = show ? 'flex' : 'none';
  if (show) {
    passwordInput.focus();
    passwordMessage.textContent = '';
  }
}

function toggleDevToolsPanel(show) {
  devToolsPanel.style.display = show ? 'flex' : 'none';
}

function updateDevBarVisibility() {
  devBar.style.display = devModeUnlocked && gameStarted ? 'flex' : 'none';
}

function resetDevDefaults() {
  gameSpeedScale = 1;
  baseBallSpeed = 5;
  paddleColorInput.value = '#ffffff';
  bgColorInput.value = '#000000';
  speedRange.value = '1';
  applyDevSettings();
  applySpeedMultiplier();
}

function disableDevTools() {
  devModeUnlocked = false;
  autoAimEnabled = false;
  baseBallSpeed = 5;
  charlieKirkFlashing = false;
  if (charlieKirkInterval) {
    clearInterval(charlieKirkInterval);
    charlieKirkInterval = null;
  }
  const textElement = document.getElementById('charlieKirkText');
  if (textElement) {
    textElement.style.opacity = '0';
  }
  toggleDevToolsPanel(false);
  updateDevBarVisibility();
  passwordInput.value = '';
  passwordMessage.textContent = '';
  togglePasswordScreen(true);
}

function applyDevSettings() {
  paddleColor = paddleColorInput.value;
  backgroundColor = bgColorInput.value;
  document.body.style.background = backgroundColor;
}

function getRandomColor() {
  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff6600', '#ff0099', '#00ff99', '#9900ff'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function flashCharlieKirk() {
  let textElement = document.getElementById('charlieKirkText');
  
  if (!textElement) {
    textElement = document.createElement('div');
    textElement.id = 'charlieKirkText';
    document.body.appendChild(textElement);
  }
  
  // Random position within canvas bounds
  const gameArea = document.getElementById('gameArea');
  const rect = gameArea.getBoundingClientRect();
  const randomX = rect.left + Math.random() * (canvas.width - 150);
  const randomY = rect.top + Math.random() * (canvas.height - 60);
  
  textElement.textContent = 'Charlie Kirk';
  textElement.style.left = randomX + 'px';
  textElement.style.top = randomY + 'px';
  textElement.style.color = getRandomColor();
  textElement.style.opacity = '1';
  
  // Flash for 200ms
  setTimeout(() => {
    textElement.style.opacity = '0';
  }, 200);
}

function toggleCharlieKirkFlashing() {
  charlieKirkFlashing = !charlieKirkFlashing;
  
  if (charlieKirkFlashing) {
    // Start flashing every 2 seconds
    charlieKirkInterval = setInterval(() => {
      if (gameStarted && !paused) {
        flashCharlieKirk();
      }
    }, 2000);
    // Initial flash
    flashCharlieKirk();
  } else {
    // Stop flashing
    if (charlieKirkInterval) {
      clearInterval(charlieKirkInterval);
      charlieKirkInterval = null;
    }
    const textElement = document.getElementById('charlieKirkText');
    if (textElement) {
      textElement.style.opacity = '0';
    }
  }
}

let explosionParticles = [];

function createAIPaddleExplosion() {
  if (!gameStarted) return;
  
  aiPaddleExploded = true;
  const paddleCenterX = canvas.width - paddleWidth / 2;
  const paddleCenterY = rightPaddleY + paddleHeight / 2;
  
  // Create explosion particles
  for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20;
    const velocity = 3 + Math.random() * 3;
    explosionParticles.push({
      x: paddleCenterX,
      y: paddleCenterY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 1,
      decay: 0.02 + Math.random() * 0.02,
      size: 3 + Math.random() * 4,
      color: ['#ff6600', '#ff3300', '#ffff00'][Math.floor(Math.random() * 3)]
    });
  }
}

function updateExplosionParticles() {
  explosionParticles = explosionParticles.filter(p => p.life > 0);
  
  for (let p of explosionParticles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.2; // gravity
    p.life -= p.decay;
  }
}

function drawExplosionParticles() {
  for (let p of explosionParticles) {
    ctx.globalAlpha = p.life;
    drawCircle(p.x, p.y, p.size, p.color);
    ctx.globalAlpha = 1;
  }
}

// Draw game
function draw() {
  // Clear canvas
  drawRect(0, 0, canvas.width, canvas.height, backgroundColor);

  // Draw borders
  drawRect(0, 0, canvas.width, 5, '#fff'); // top
  drawRect(0, canvas.height - 5, canvas.width, 5, '#fff'); // bottom

  // Draw paddles
  drawRect(0, leftPaddleY, paddleWidth, paddleHeight, paddleColor);
  if (!aiPaddleExploded) {
    drawRect(canvas.width - paddleWidth, rightPaddleY, paddleWidth, paddleHeight, paddleColor);
  }

  // Draw ball
  drawCircle(ballX, ballY, ballSize / 2, '#fff');
  
  // Draw explosion particles
  drawExplosionParticles();
}

// Game loop
function gameLoop() {
  if (gameStarted && !paused) update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();