// Noughts and crosses: the page logic. The player is X (gold),
// the computer is O (light blue). Depends on js/game.js for the rules.

(function () {
  'use strict';

  var HUMAN = 'X';
  var COMPUTER = 'O';
  var THINKING_MS = 400; // the computer pauses before replying
  var SCORE_KEY = 'noughts-and-crosses-score';

  var boardEl = document.getElementById('board');
  var cells = Array.prototype.slice.call(boardEl.querySelectorAll('.cell'));
  var winLineSvg = document.getElementById('win-line');
  var winLine = winLineSvg.querySelector('line');
  var messageEl = document.getElementById('message');
  var newGameButton = document.getElementById('new-game');
  var difficultyButtons = {
    easy: document.getElementById('difficulty-easy'),
    medium: document.getElementById('difficulty-medium'),
    hard: document.getElementById('difficulty-hard')
  };
  var firstButtons = {
    me: document.getElementById('first-me'),
    computer: document.getElementById('first-computer')
  };
  var scoreEls = {
    you: document.getElementById('score-you'),
    computer: document.getElementById('score-computer'),
    draws: document.getElementById('score-draws')
  };
  var resetScoreLink = document.getElementById('reset-score');

  // Centre point of each square in the 300x300 viewBox of #win-line.
  var CENTRES = [
    [50, 50], [150, 50], [250, 50],
    [50, 150], [150, 150], [250, 150],
    [50, 250], [150, 250], [250, 250]
  ];

  var board;
  var difficulty = 'easy'; // 'easy', 'medium' or 'hard'
  var firstPlayer = HUMAN; // 'X' or 'O'
  var thinking = false;
  var over = false;
  var thinkTimer = null;
  var score = loadScore();

  // --- score, kept in localStorage so it survives a reload ---

  function loadScore() {
    try {
      var saved = JSON.parse(localStorage.getItem(SCORE_KEY));
      if (saved && typeof saved.you === 'number' &&
          typeof saved.computer === 'number' && typeof saved.draws === 'number') {
        return saved;
      }
    } catch (e) { /* fall through to a fresh score */ }
    return { you: 0, computer: 0, draws: 0 };
  }

  function saveScore() {
    try {
      localStorage.setItem(SCORE_KEY, JSON.stringify(score));
    } catch (e) { /* storage unavailable; keep playing anyway */ }
  }

  function renderScore() {
    scoreEls.you.textContent = score.you;
    scoreEls.computer.textContent = score.computer;
    scoreEls.draws.textContent = score.draws;
  }

  // --- game setup ---

  function newGame() {
    if (thinkTimer !== null) {
      clearTimeout(thinkTimer);
      thinkTimer = null;
    }
    board = [null, null, null, null, null, null, null, null, null];
    thinking = false;
    over = false;
    winLineSvg.setAttribute('hidden', '');
    messageEl.textContent = '';
    renderBoard();
    if (firstPlayer === COMPUTER) {
      scheduleComputerMove();
    }
  }

  function renderBoard() {
    for (var i = 0; i < 9; i++) {
      var cell = cells[i];
      var mark = board[i];
      cell.textContent = mark === null ? '' : (mark === 'X' ? 'X' : 'O');
      cell.classList.toggle('o', mark === COMPUTER);
      cell.disabled = mark !== null || over || thinking;
    }
  }

  // --- playing ---

  function onCellTap(index) {
    if (over || thinking || board[index] !== null) return;
    board[index] = HUMAN;
    renderBoard();
    if (!finishIfOver()) scheduleComputerMove();
  }

  function scheduleComputerMove() {
    thinking = true;
    renderBoard(); // taps on the board are ignored while thinking
    thinkTimer = setTimeout(function () {
      thinkTimer = null;
      thinking = false;
      var move = window.computerMove(board, COMPUTER, difficulty);
      if (move !== null) board[move] = COMPUTER;
      renderBoard();
      finishIfOver();
    }, THINKING_MS);
  }

  // If the game has just ended, show the message and the winning line
  // and update the score. Returns true if the game is over.
  function finishIfOver() {
    var result = window.winner(board);
    if (result === null) return false;
    over = true;
    if (result.winner === 'draw') {
      score.draws++;
      messageEl.textContent = "It's a draw";
    } else if (result.winner === HUMAN) {
      score.you++;
      messageEl.textContent = 'You win!';
      drawWinLine(result.line, '#facc15');
    } else {
      score.computer++;
      messageEl.textContent = 'Computer wins';
      drawWinLine(result.line, '#7dd3fc');
    }
    saveScore();
    renderScore();
    renderBoard();
    return true;
  }

  // Draws a line through the centres of the three winning squares.
  // The line takes the winner's colour: gold for X, light blue for O.
  function drawWinLine(line, colour) {
    winLine.style.stroke = colour;
    var a = CENTRES[line[0]];
    var b = CENTRES[line[2]];
    winLine.setAttribute('x1', a[0]);
    winLine.setAttribute('y1', a[1]);
    winLine.setAttribute('x2', b[0]);
    winLine.setAttribute('y2', b[1]);
    winLineSvg.removeAttribute('hidden');
  }

  // --- settings ---

  function setDifficulty(name) {
    if (difficulty === name) return;
    difficulty = name;
    setPressed(difficultyButtons.easy, name === 'easy');
    setPressed(difficultyButtons.medium, name === 'medium');
    setPressed(difficultyButtons.hard, name === 'hard');
    newGame();
  }

  function setFirst(player) {
    if (firstPlayer === player) return;
    firstPlayer = player;
    setPressed(firstButtons.me, player === HUMAN);
    setPressed(firstButtons.computer, player === COMPUTER);
    newGame();
  }

  function setPressed(button, pressed) {
    button.classList.toggle('selected', pressed);
    button.setAttribute('aria-pressed', pressed ? 'true' : 'false');
  }

  // --- wiring ---

  cells.forEach(function (cell, index) {
    cell.addEventListener('click', function () { onCellTap(index); });
  });
  newGameButton.addEventListener('click', newGame);
  difficultyButtons.easy.addEventListener('click', function () { setDifficulty('easy'); });
  difficultyButtons.medium.addEventListener('click', function () { setDifficulty('medium'); });
  difficultyButtons.hard.addEventListener('click', function () { setDifficulty('hard'); });
  firstButtons.me.addEventListener('click', function () { setFirst(HUMAN); });
  firstButtons.computer.addEventListener('click', function () { setFirst(COMPUTER); });
  resetScoreLink.addEventListener('click', function (event) {
    event.preventDefault();
    score = { you: 0, computer: 0, draws: 0 };
    saveScore();
    renderScore();
  });

  renderScore();
  newGame();
})();