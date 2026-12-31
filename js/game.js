// Pure rules for noughts and crosses. No DOM, no timers.
// The board is an array of 9 entries, each null, "X" or "O",
// numbered 0..8 like this:
//   0 | 1 | 2
//   ---------
//   3 | 4 | 5
//   ---------
//   6 | 7 | 8
// Used by js/app.js and tested by tests/test_game.html.

(function (exports) {
  'use strict';

  // The eight winning lines: three rows, three columns, two diagonals.
  var LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  // Looks at a board and returns:
  //   { winner: "X"|"O", line: [i, j, k] }  if that player has three in a row
  //   { winner: "draw",  line: null }       if the board is full and nobody won
  //   null                                  if the game is unfinished
  function winner(board) {
    for (var i = 0; i < LINES.length; i++) {
      var line = LINES[i];
      var a = board[line[0]];
      if (a !== null && a === board[line[1]] && a === board[line[2]]) {
        return { winner: a, line: line.slice() };
      }
    }
    for (var j = 0; j < 9; j++) {
      if (board[j] === null) return null; // a free square means unfinished
    }
    return { winner: 'draw', line: null };
  }

  // Returns the list of empty square indices.
  function emptySquares(board) {
    var out = [];
    for (var i = 0; i < 9; i++) {
      if (board[i] === null) out.push(i);
    }
    return out;
  }

  function other(player) {
    return player === 'X' ? 'O' : 'X';
  }

  // Minimax value of `board` with `turn` to move, measured from
  // `player`'s point of view: +10 if `player` wins, -10 if `player`
  // loses, 0 for a draw. `player` maximises on their own turns,
  // the opponent minimises.
  function minimax(board, turn, player) {
    var result = winner(board);
    if (result !== null) {
      if (result.winner === 'draw') return 0;
      return result.winner === player ? 10 : -10;
    }
    var maximizing = turn === player;
    var best = maximizing ? -Infinity : Infinity;
    var squares = emptySquares(board);
    for (var i = 0; i < squares.length; i++) {
      board[squares[i]] = turn;
      var value = minimax(board, other(turn), player);
      board[squares[i]] = null;
      best = maximizing ? Math.max(best, value) : Math.min(best, value);
    }
    return best;
  }

  // Returns the index 0-8 of the best move for `player` on `board`,
  // using minimax over the whole remaining game tree. Ties are broken
  // by the lowest square index. Returns null if the game is over.
  function bestMove(board, player) {
    if (winner(board) !== null) return null;
    var best = null;
    var bestScore = -Infinity;
    var squares = emptySquares(board);
    for (var i = 0; i < squares.length; i++) {
      var move = squares[i];
      board[move] = player;
      var value = minimax(board, other(player), player);
      board[move] = null;
      if (value > bestScore) {
        bestScore = value;
        best = move;
      }
    }
    return best;
  }

  // A square where `who` would complete three in a row now, or null.
  function finishingSquare(board, who) {
    var squares = emptySquares(board);
    for (var i = 0; i < squares.length; i++) {
      var copy = board.slice();
      copy[squares[i]] = who;
      var w = winner(copy);
      if (w && w.winner === who) return squares[i];
    }
    return null;
  }

  // Returns the index 0-8 of the move `player` should play on `board`
  // at the given difficulty:
  //   'hard'   always plays bestMove and can never be beaten;
  //   'medium' always takes a win, blocks yours 7 times in 10, otherwise
  //            plays a random square 60% of the time and the best move 40%;
  //   'easy'   plays a random empty square 60% of the time, else the best move.
  // `rand` returns a number from 0 up to 1 (default Math.random); it is
  // a parameter so tests can control it. Returns null if the game is over.
  function computerMove(board, player, difficulty, rand) {
    if (typeof rand !== 'function') rand = Math.random;
    var best = bestMove(board, player);
    if (best === null) return null;
    var randomChance = 0;
    if (difficulty === 'easy') randomChance = 0.6;
    if (difficulty === 'medium') {
      var other = player === 'X' ? 'O' : 'X';
      var win = finishingSquare(board, player);
      if (win !== null) return win;
      var block = finishingSquare(board, other);
      if (block !== null && rand() < 0.7) return block;
      randomChance = 0.6;
    }
    if (rand() < randomChance) {
      var squares = emptySquares(board);
      var pick = Math.floor(rand() * squares.length);
      if (pick >= squares.length) pick = squares.length - 1;
      return squares[pick];
    }
    return best;
  }

  exports.LINES = LINES;
  exports.winner = winner;
  exports.emptySquares = emptySquares;
  exports.bestMove = bestMove;
  exports.computerMove = computerMove;
})(typeof window !== 'undefined' ? window : globalThis);