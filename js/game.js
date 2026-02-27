// ---- GAME STATE ----
let currentLevel = 0;
const TOTAL_LEVELS = 3;

function startGame() {
  document.getElementById('intro').classList.add('hidden');
  document.getElementById('gameArea').classList.remove('hidden');
  currentLevel = 0;
  renderLevelDots();
  loadLevel(0);
}

function renderLevelDots() {
  const c = document.getElementById('levelDots');
  c.innerHTML = '';
  for (let i = 0; i < TOTAL_LEVELS; i++) {
    const d = document.createElement('div');
    d.className = 'level-dot' +
      (i < currentLevel ? ' completed' : '') +
      (i === currentLevel ? ' active' : '');
    c.appendChild(d);
  }
}

function loadLevel(n) {
  currentLevel = n;
  renderLevelDots();
  if (n === 0) levelMemory();
  else if (n === 1) levelMath();
  else if (n === 2) levelReaction();
}

function nextLevel() {
  currentLevel++;
  if (currentLevel >= TOTAL_LEVELS) {
    showWin();
  } else {
    renderLevelDots();
    setTimeout(() => loadLevel(currentLevel), 600);
  }
}

// ---- LEVEL 1: MEMORY MATCH ----
function levelMemory() {
  const box = document.getElementById('challengeBox');
  const emojis = ['\u{1F525}', '\u{1F48E}', '\u{1F680}', '\u2B50', '\u{1F525}', '\u{1F48E}', '\u{1F680}', '\u2B50'];
  const shuffled = emojis.sort(() => Math.random() - 0.5);

  let flippedCards = [];
  let matchedCount = 0;
  let locked = false;

  box.innerHTML = `
    <div class="challenge-title">Level 1 \u2014 Memory Match</div>
    <div class="challenge-desc">Find all 4 matching pairs!</div>
    <div class="cards-grid" id="cardsGrid"></div>
    <div class="score-display">Pairs found: <span id="pairsFound">0</span> / 4</div>
  `;

  const grid = document.getElementById('cardsGrid');
  shuffled.forEach((emoji) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">${emoji}</div>
      </div>`;
    card.addEventListener('click', () => {
      if (locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
      card.classList.add('flipped');
      flippedCards.push({ el: card, emoji });

      if (flippedCards.length === 2) {
        locked = true;
        if (flippedCards[0].emoji === flippedCards[1].emoji) {
          flippedCards.forEach(c => c.el.classList.add('matched'));
          matchedCount++;
          document.getElementById('pairsFound').textContent = matchedCount;
          flippedCards = [];
          locked = false;
          if (matchedCount === 4) setTimeout(nextLevel, 700);
        } else {
          setTimeout(() => {
            flippedCards.forEach(c => c.el.classList.remove('flipped'));
            flippedCards = [];
            locked = false;
          }, 800);
        }
      }
    });
    grid.appendChild(card);
  });
}

// ---- LEVEL 2: SPEED MATH ----
function levelMath() {
  const box = document.getElementById('challengeBox');
  let score = 0;
  let round = 0;
  const ROUNDS = 5;

  function genQ() {
    const a = Math.floor(Math.random() * 12) + 2;
    const b = Math.floor(Math.random() * 12) + 2;
    const ops = ['+', '-', '\u00D7'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let ans;
    if (op === '+') ans = a + b;
    else if (op === '-') ans = a - b;
    else ans = a * b;

    const options = new Set([ans]);
    while (options.size < 4) {
      options.add(ans + Math.floor(Math.random() * 11) - 5);
    }
    return { q: `${a} ${op} ${b}`, ans, options: [...options].sort(() => Math.random() - 0.5) };
  }

  function showQuestion() {
    if (round >= ROUNDS) {
      setTimeout(nextLevel, 600);
      return;
    }
    const { q, ans, options } = genQ();
    box.innerHTML = `
      <div class="challenge-title">Level 2 \u2014 Speed Math</div>
      <div class="challenge-desc">Solve ${ROUNDS} problems!</div>
      <div class="math-display">${q} = ?</div>
      <div class="math-options" id="mathOpts"></div>
      <div class="score-display">Score: <span>${score}</span> / ${ROUNDS} &nbsp;|&nbsp; Round <span>${round + 1}</span>/${ROUNDS}</div>
    `;
    const opts = document.getElementById('mathOpts');
    options.forEach(o => {
      const btn = document.createElement('button');
      btn.className = 'math-btn';
      btn.textContent = o;
      btn.onclick = () => {
        document.querySelectorAll('.math-btn').forEach(b => (b.style.pointerEvents = 'none'));
        if (o === ans) {
          btn.classList.add('correct');
          score++;
        } else {
          btn.classList.add('wrong');
          document.querySelectorAll('.math-btn').forEach(b => {
            if (parseInt(b.textContent) === ans) b.classList.add('correct');
          });
        }
        round++;
        setTimeout(showQuestion, 700);
      };
      opts.appendChild(btn);
    });
  }

  showQuestion();
}

// ---- LEVEL 3: REACTION TEST ----
function levelReaction() {
  const box = document.getElementById('challengeBox');
  let best = Infinity;
  let attempts = 0;
  let timeout;
  const MAX_ATTEMPTS = 3;

  function setupReaction() {
    box.innerHTML = `
      <div class="challenge-title">Level 3 \u2014 Reaction Test</div>
      <div class="challenge-desc">Click when it turns GREEN! (${MAX_ATTEMPTS - attempts} tries left) \u2014 Get under 400ms!</div>
      <div class="reaction-zone waiting" id="rZone">Wait for green...</div>
      <div class="score-display">Best time: <span id="bestTime">${best === Infinity ? '---' : best + 'ms'}</span></div>
    `;

    const zone = document.getElementById('rZone');
    let startT;

    const delay = Math.random() * 3000 + 1500;
    timeout = setTimeout(() => {
      zone.classList.remove('waiting');
      zone.classList.add('ready');
      zone.textContent = 'CLICK NOW!';
      startT = Date.now();
    }, delay);

    zone.addEventListener('click', function handler() {
      zone.removeEventListener('click', handler);
      clearTimeout(timeout);

      if (!startT) {
        zone.textContent = 'Too early! \u{1F605}';
        zone.style.background = 'linear-gradient(135deg, #e65100, #ff6d00)';
        attempts++;
        setTimeout(setupReaction, 1000);
        return;
      }

      const time = Date.now() - startT;
      if (time < best) best = time;
      attempts++;

      if (time <= 400) {
        zone.textContent = `${time}ms \u2014 GREAT! \u2705`;
        zone.style.background = 'linear-gradient(135deg, #1b5e20, #43a047)';
        setTimeout(nextLevel, 900);
      } else if (attempts < MAX_ATTEMPTS) {
        zone.textContent = `${time}ms \u2014 Try faster!`;
        zone.style.background = 'linear-gradient(135deg, #e65100, #ff6d00)';
        setTimeout(setupReaction, 1200);
      } else {
        zone.textContent = `${time}ms \u2014 Close enough! \u{1F389}`;
        zone.style.background = 'linear-gradient(135deg, #1b5e20, #43a047)';
        setTimeout(nextLevel, 900);
      }

      document.getElementById('bestTime').textContent = best + 'ms';
    });
  }

  setupReaction();
}

// ---- WIN SCREEN ----
function showWin() {
  document.getElementById('gameArea').classList.add('hidden');
  const win = document.getElementById('winScreen');
  win.classList.remove('hidden');

  const prize = 'M\u1EF9 tr\u1EAFng!';
  const el = document.getElementById('prizeText');
  el.textContent = '';
  let i = 0;
  function type() {
    if (i < prize.length) {
      el.textContent += prize[i];
      i++;
      setTimeout(type, 150);
    }
  }
  setTimeout(type, 800);

  launchConfetti();
}

function launchConfetti() {
  const colors = ['#ffd200', '#f7971e', '#00e676', '#ff3d00', '#2979ff', '#e040fb'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.style.cssText = `
      position:fixed; z-index:999;
      width:${Math.random() * 10 + 5}px; height:${Math.random() * 10 + 5}px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      left:${Math.random() * 100}vw; top:-20px;
      animation: confettiFall ${Math.random() * 2 + 2}s ease-out forwards;
      opacity: ${Math.random() * 0.5 + 0.5};
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  if (!document.getElementById('confetti-style')) {
    const style = document.createElement('style');
    style.id = 'confetti-style';
    style.textContent = `
      @keyframes confettiFall {
        to {
          transform: translateY(110vh) rotate(720deg);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
}
