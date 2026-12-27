'use strict';

const assert = require('node:assert/strict');
const ChessEngine = require('../js/engine.js');
const ChessAI = require('../js/ai.js');

const { ChessGame, INITIAL_FEN } = ChessEngine;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
  }
}

function sq(algebraic) {
  const col = algebraic.charCodeAt(0) - 97;
  const row = 8 - parseInt(algebraic[1], 10);
  return { row, col };
}

function moveAlg(game, fromAlg, toAlg, promo) {
  const f = sq(fromAlg);
  const t = sq(toAlg);
  return game.makeMove(f.row, f.col, t.row, t.col, promo);
}

function perft(game, depth) {
  if (depth === 0) return 1;
  const moves = game.getAllLegalMoves(game.turn);
  if (depth === 1) return moves.length;
  let nodes = 0;
  for (const m of moves) {
    game.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
    nodes += perft(game, depth - 1);
    game.undo();
  }
  return nodes;
}

console.log('\n=== Chess Engine Tests ===');

test('Initial board has 32 pieces, White to move, and 20 legal moves', () => {
  const game = new ChessGame();
  let pieceCount = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (game.board[r][c]) pieceCount++;
    }
  }
  assert.equal(pieceCount, 32);
  assert.equal(game.turn, 'w');
  assert.equal(game.status, 'playing');
  assert.equal(game.winner, null);
  assert.equal(game.getAllLegalMoves('w').length, 20);
});

test('Perft(1)=20, Perft(2)=400, Perft(3)=8902 from initial position', () => {
  const game = new ChessGame();
  assert.equal(perft(game, 1), 20);
  assert.equal(perft(game, 2), 400);
  assert.equal(perft(game, 3), 8902);
  assert.equal(game.turn, 'w');
  assert.equal(game.history.length, 0);
});

test('Sliding pieces are blocked by own pieces while Knights jump over them', () => {
  const game = new ChessGame();
  assert.equal(game.getLegalMoves(7, 0).length, 0); // a1 Rook blocked
  assert.equal(game.getLegalMoves(7, 2).length, 0); // c1 Bishop blocked
  assert.equal(game.getLegalMoves(7, 1).length, 2); // b1 Knight -> a3, c3
});

test('Absolute pin prevents moving pinned piece off the pin file', () => {
  const game = new ChessGame();
  game.loadFEN('4k3/8/8/8/4r3/8/4R3/4K3 w - - 0 1');
  const rookMoves = game.getLegalMoves(6, 4); // e2 Rook
  assert.ok(rookMoves.length > 0);
  assert.ok(rookMoves.every((m) => m.to.col === 4));
  assert.equal(moveAlg(game, 'e2', 'd2'), null);
  assert.ok(moveAlg(game, 'e2', 'e4')); // capturing pinner is legal
});

test('Castling kingside and queenside work and move the Rook properly', () => {
  const g1 = new ChessGame();
  g1.loadFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const resK = moveAlg(g1, 'e1', 'g1');
  assert.ok(resK);
  assert.equal(resK.flags.castling, 'K');
  assert.deepEqual(g1.board[7][6], { color: 'w', type: 'k' });
  assert.deepEqual(g1.board[7][5], { color: 'w', type: 'r' });
  assert.equal(g1.board[7][7], null);
  assert.equal(g1.castling.wK, false);
  assert.equal(g1.castling.wQ, false);

  const g2 = new ChessGame();
  g2.loadFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const resQ = moveAlg(g2, 'e1', 'c1');
  assert.ok(resQ);
  assert.equal(resQ.flags.castling, 'Q');
  assert.deepEqual(g2.board[7][2], { color: 'w', type: 'k' });
  assert.deepEqual(g2.board[7][3], { color: 'w', type: 'r' });
  assert.equal(g2.board[7][0], null);
});

test('Castling is blocked while in check, through attacked transit square, or onto attacked square', () => {
  // King in check on e1 from e8 Rook
  const inCheck = new ChessGame();
  inCheck.loadFEN('4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1');
  assert.equal(moveAlg(inCheck, 'e1', 'g1'), null);
  assert.equal(moveAlg(inCheck, 'e1', 'c1'), null);

  // Transit square f1 attacked by f8 Rook
  const transit = new ChessGame();
  transit.loadFEN('5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1');
  assert.equal(moveAlg(transit, 'e1', 'g1'), null);
  assert.ok(moveAlg(transit, 'e1', 'c1')); // queenside still legal

  // Destination square g1 attacked by g8 Rook
  const dest = new ChessGame();
  dest.loadFEN('6rk/8/8/8/8/8/8/R3K2R w KQ - 0 1');
  assert.equal(moveAlg(dest, 'e1', 'g1'), null);
});

test('Capturing an unmoved corner Rook permanently clears that castling right', () => {
  const game = new ChessGame();
  game.loadFEN('r3k2r/8/8/8/8/8/1B6/4K3 w kq - 0 1');
  assert.equal(game.castling.bK, true);
  assert.equal(game.castling.bQ, true);
  assert.ok(moveAlg(game, 'b2', 'h8'));
  assert.equal(game.castling.bK, false);
  assert.equal(game.castling.bQ, true);
});

test('En passant captures adjacent pawn and expires after one turn', () => {
  const game = new ChessGame();
  moveAlg(game, 'e2', 'e4');
  moveAlg(game, 'a7', 'a6');
  moveAlg(game, 'e4', 'e5');
  moveAlg(game, 'd7', 'd5');
  assert.deepEqual(game.enPassant, sq('d6'));
  const epMove = moveAlg(game, 'e5', 'd6');
  assert.ok(epMove);
  assert.equal(epMove.flags.enPassant, true);
  assert.equal(game.board[3][3], null); // d5 Black pawn removed
  assert.deepEqual(game.board[2][3], { color: 'w', type: 'p' }); // White pawn on d6

  // Expiry check
  const g2 = new ChessGame();
  moveAlg(g2, 'e2', 'e4');
  moveAlg(g2, 'a7', 'a6');
  moveAlg(g2, 'e4', 'e5');
  moveAlg(g2, 'd7', 'd5');
  moveAlg(g2, 'a2', 'a3');
  moveAlg(g2, 'a6', 'a5');
  assert.equal(moveAlg(g2, 'e5', 'd6'), null);
});

test('En passant is rejected when it causes horizontal discovered check on King', () => {
  const game = new ChessGame();
  game.loadFEN('8/8/8/K2pP2r/8/8/8/4k3 w - d6 0 1');
  assert.equal(moveAlg(game, 'e5', 'd6'), null);
  const pawnMoves = game.getLegalMoves(3, 4);
  assert.equal(pawnMoves.some((m) => m.flags.enPassant), false);
});

test('Pawn promotion supports Q/R/B/N, capture promotion, and checkmate promotion', () => {
  for (const promo of ['q', 'r', 'b', 'n']) {
    const g = new ChessGame();
    g.loadFEN('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    const m = moveAlg(g, 'a7', 'a8', promo);
    assert.ok(m);
    assert.equal(m.flags.promotion, promo);
    assert.deepEqual(g.board[0][0], { color: 'w', type: promo });
  }

  // Capture-promotion delivering checkmate
  const cm = new ChessGame();
  cm.loadFEN('1r5k/P5pp/8/8/8/8/8/4K3 w - - 0 1');
  const m = moveAlg(cm, 'a7', 'b8', 'q');
  assert.ok(m);
  assert.equal(cm.status, 'checkmate');
  assert.equal(cm.winner, 'w');
});

test('Checkmates (Fool\'s Mate, Scholar\'s Mate, Back-rank Mate) set status and winner', () => {
  const fools = new ChessGame();
  moveAlg(fools, 'f2', 'f3');
  moveAlg(fools, 'e7', 'e5');
  moveAlg(fools, 'g2', 'g4');
  moveAlg(fools, 'd8', 'h4');
  assert.equal(fools.status, 'checkmate');
  assert.equal(fools.winner, 'b');
  assert.equal(fools.isGameOver(), true);

  const scholars = new ChessGame();
  moveAlg(scholars, 'e2', 'e4');
  moveAlg(scholars, 'e7', 'e5');
  moveAlg(scholars, 'f1', 'c4');
  moveAlg(scholars, 'b8', 'c6');
  moveAlg(scholars, 'd1', 'h5');
  moveAlg(scholars, 'g8', 'f6');
  moveAlg(scholars, 'h5', 'f7');
  assert.equal(scholars.status, 'checkmate');
  assert.equal(scholars.winner, 'w');

  const backRank = new ChessGame();
  backRank.loadFEN('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
  moveAlg(backRank, 'a1', 'a8');
  assert.equal(backRank.status, 'checkmate');
  assert.equal(backRank.winner, 'w');
});

test('Stalemate sets draw status stalemate with null winner', () => {
  const game = new ChessGame();
  game.loadFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(game.status, 'stalemate');
  assert.equal(game.winner, null);
  assert.equal(game.isGameOver(), true);
});

test('Insufficient material follows exact FIDE rules (positive and negative cases)', () => {
  const drawFens = [
    '4k3/8/8/8/8/8/8/4K3 w - - 0 1',       // K vs K
    '4k3/8/8/8/8/8/4N3/4K3 w - - 0 1',      // K+N vs K
    '4k3/8/8/8/8/8/4B3/4K3 w - - 0 1',      // K+B vs K
    '4k2b/8/8/8/8/8/8/B3K3 w - - 0 1',      // K+B(dark a1) vs K+B(dark h8)
  ];
  for (const fen of drawFens) {
    const g = new ChessGame();
    g.loadFEN(fen);
    assert.equal(g.status, 'draw_insufficient', `Expected draw_insufficient for ${fen}`);
    assert.equal(g.winner, null);
  }

  const playableFens = [
    '4k1b1/8/8/8/8/8/8/B3K3 w - - 0 1',     // K+B(dark a1) vs K+B(light g8) -> playable
    '4k3/8/8/8/8/8/3NN3/4K3 w - - 0 1',     // K+N+N vs K -> playable
  ];
  for (const fen of playableFens) {
    const g = new ChessGame();
    g.loadFEN(fen);
    assert.equal(g.status, 'playing', `Expected playing for ${fen}`);
  }
});

test('Threefold repetition detects draw even when first position had non-executable en passant', () => {
  const game = new ChessGame();
  // 1. e4 sets raw en passant e3, which Black cannot legally capture
  moveAlg(game, 'e2', 'e4');
  // Repeat exact position twice more via Knight shuffles
  moveAlg(game, 'g8', 'f6');
  moveAlg(game, 'g1', 'f3');
  moveAlg(game, 'f6', 'g8');
  moveAlg(game, 'f3', 'g1');
  assert.equal(game.status, 'playing'); // 2nd occurrence

  moveAlg(game, 'g8', 'f6');
  moveAlg(game, 'g1', 'f3');
  moveAlg(game, 'f6', 'g8');
  moveAlg(game, 'f3', 'g1');
  assert.equal(game.status, 'draw_threefold'); // 3rd occurrence
  assert.equal(game.winner, null);
});

test('50-move rule triggers draw_fifty_move at halfMoveClock === 100 and resets on pawn move/capture', () => {
  const game = new ChessGame();
  game.loadFEN('4k2r/8/8/8/8/8/4P3/4K2R w - - 99 60');
  assert.equal(game.status, 'playing');
  moveAlg(game, 'h1', 'g1');
  assert.equal(game.halfMoveClock, 100);
  assert.equal(game.status, 'draw_fifty_move');

  // Undo and play a pawn move instead -> halfMoveClock resets to 0
  assert.equal(game.undo(), true);
  assert.equal(game.halfMoveClock, 99);
  assert.equal(game.status, 'playing');
  moveAlg(game, 'e2', 'e3');
  assert.equal(game.halfMoveClock, 0);
  assert.equal(game.status, 'playing');
});

test('Undo restores full state across capture, castling, en passant, promotion, and draw', () => {
  // 1. Capture + full rollback to start
  const game = new ChessGame();
  moveAlg(game, 'e2', 'e4');
  moveAlg(game, 'd7', 'd5');
  moveAlg(game, 'e4', 'd5');
  assert.deepEqual(game.capturedByWhite, ['p']);
  assert.equal(game.getMaterialBalance(), 1);

  assert.equal(game.undo(), true);
  assert.deepEqual(game.capturedByWhite, []);
  assert.equal(game.getMaterialBalance(), 0);
  assert.equal(game.turn, 'w');
  assert.deepEqual(game.board[3][3], { color: 'b', type: 'p' });
  assert.deepEqual(game.board[4][4], { color: 'w', type: 'p' });
  assert.equal(game.undo(), true);
  assert.equal(game.undo(), true);
  assert.equal(game.undo(), false);
  assert.equal(game.lastMove, null);
  assert.equal(game.history.length, 0);

  // 2. Castling & corner rook capture castling-right restoration
  const castleGame = new ChessGame();
  castleGame.loadFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.ok(moveAlg(castleGame, 'e1', 'g1'));
  assert.equal(castleGame.castling.wK, false);
  assert.equal(castleGame.castling.wQ, false);
  assert.equal(castleGame.undo(), true);
  assert.equal(castleGame.castling.wK, true);
  assert.equal(castleGame.castling.wQ, true);
  assert.deepEqual(castleGame.board[7][4], { color: 'w', type: 'k' });
  assert.deepEqual(castleGame.board[7][7], { color: 'w', type: 'r' });
  assert.equal(castleGame.board[7][5], null);
  assert.equal(castleGame.board[7][6], null);

  const rookCapGame = new ChessGame();
  rookCapGame.loadFEN('r3k2r/8/8/8/8/8/1B6/4K3 w kq - 0 1');
  assert.ok(moveAlg(rookCapGame, 'b2', 'h8'));
  assert.equal(rookCapGame.castling.bK, false);
  assert.equal(rookCapGame.undo(), true);
  assert.equal(rookCapGame.castling.bK, true);
  assert.equal(rookCapGame.castling.bQ, true);
  assert.deepEqual(rookCapGame.board[0][7], { color: 'b', type: 'r' });

  // 3. En passant restoration (victim pawn + enPassant target square)
  const epGame = new ChessGame();
  moveAlg(epGame, 'e2', 'e4');
  moveAlg(epGame, 'a7', 'a6');
  moveAlg(epGame, 'e4', 'e5');
  moveAlg(epGame, 'd7', 'd5');
  assert.ok(moveAlg(epGame, 'e5', 'd6'));
  assert.equal(epGame.board[3][3], null);
  assert.equal(epGame.undo(), true);
  assert.deepEqual(epGame.board[3][3], { color: 'b', type: 'p' });
  assert.deepEqual(epGame.board[3][4], { color: 'w', type: 'p' });
  assert.equal(epGame.board[2][3], null);
  assert.deepEqual(epGame.enPassant, sq('d6'));
  assert.deepEqual(epGame.capturedByWhite, []);

  // 4. Promotion restoration back to Pawn
  const promoGame = new ChessGame();
  promoGame.loadFEN('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  assert.ok(moveAlg(promoGame, 'a7', 'a8', 'q'));
  assert.deepEqual(promoGame.board[0][0], { color: 'w', type: 'q' });
  assert.equal(promoGame.undo(), true);
  assert.deepEqual(promoGame.board[1][0], { color: 'w', type: 'p' });
  assert.equal(promoGame.board[0][0], null);

  // 5. Stalemate draw rollback back to playable state
  const drawGame = new ChessGame();
  drawGame.loadFEN('7k/5Q2/8/6K1/8/8/8/8 w - - 0 1');
  assert.ok(moveAlg(drawGame, 'g5', 'g6'));
  assert.equal(drawGame.status, 'stalemate');
  assert.equal(drawGame.isGameOver(), true);
  assert.equal(drawGame.undo(), true);
  assert.equal(drawGame.status, 'playing');
  assert.equal(drawGame.isGameOver(), false);
});

test('Captured lists stay sorted Q > R > B > N > P even when lower-value piece is captured first', () => {
  const game = new ChessGame();
  game.loadFEN('4k3/8/8/4q3/4R3/8/4p3/4K3 w - - 0 1');
  assert.ok(moveAlg(game, 'e4', 'e2')); // Capture Pawn (1) FIRST
  assert.deepEqual(game.capturedByWhite, ['p']);
  assert.ok(moveAlg(game, 'e8', 'd8'));
  assert.ok(moveAlg(game, 'e2', 'e5')); // Capture Queen (9) SECOND
  assert.deepEqual(game.capturedByWhite, ['q', 'p']); // Must re-sort Q before P
  assert.equal(game.getMaterialBalance(), 5); // White has R(5), Black has nothing
});

test('Kiwipete stress position matches Perft(1)=48 and Perft(2)=2039', () => {
  const game = new ChessGame();
  game.loadFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
  assert.equal(perft(game, 1), 48);
  assert.equal(perft(game, 2), 2039);
});

console.log('\n=== Chess AI Tests ===');

test('AI returns a legal move for easy, medium, and hard across opening, in-check, and promotion', () => {
  const fens = [
    INITIAL_FEN,
    'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    '4k3/8/8/8/8/8/4Q3/4K3 b - - 0 1',       // Black in check
    '8/4P3/8/8/8/8/k7/4K3 w - - 0 1',         // Pawn promotion available
  ];

  for (const level of ['easy', 'medium', 'hard']) {
    for (const fen of fens) {
      const game = new ChessGame();
      game.loadFEN(fen);
      const beforeKey = game.getPositionKey();
      const move = ChessAI.chooseBestMove(game, level);
      assert.ok(move, `AI (${level}) should return a move for ${fen}`);
      assert.equal(game.getPositionKey(), beforeKey, 'AI must not mutate caller game state');
      assert.equal(game.history.length, 0, 'AI must not mutate caller history');

      const applied = game.makeMove(
        move.from.row,
        move.from.col,
        move.to.row,
        move.to.col,
        move.promotion
      );
      assert.ok(applied, `AI (${level}) returned illegal move on ${fen}`);
    }
  }
});

test('AI returns null on checkmate and stalemate positions', () => {
  const mate = new ChessGame();
  mate.loadFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'); // stalemate
  assert.equal(ChessAI.chooseBestMove(mate, 'hard'), null);

  const cm = new ChessGame();
  cm.loadFEN('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'); // Fool's Mate
  assert.equal(ChessAI.chooseBestMove(cm, 'medium'), null);
});

test('AI medium and hard find immediate mate-in-1 for Black and White', () => {
  for (const level of ['medium', 'hard']) {
    // White mate in 1: Ra8#
    const wMate = new ChessGame();
    wMate.loadFEN('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    const wm = ChessAI.chooseBestMove(wMate, level);
    assert.ok(wm);
    wMate.makeMove(wm.from.row, wm.from.col, wm.to.row, wm.to.col, wm.promotion);
    assert.equal(wMate.status, 'checkmate', `${level} should deliver White mate-in-1`);

    // Black mate in 1: ...Ra1#
    const bMate = new ChessGame();
    bMate.loadFEN('r3k3/8/8/8/8/8/5PPP/6K1 b - - 0 1');
    const bm = ChessAI.chooseBestMove(bMate, level);
    assert.ok(bm);
    bMate.makeMove(bm.from.row, bm.from.col, bm.to.row, bm.to.col, bm.promotion);
    assert.equal(bMate.status, 'checkmate', `${level} should deliver Black mate-in-1`);
  }
});

test('AI medium and hard capture an undefended free Queen', () => {
  for (const level of ['medium', 'hard']) {
    const game = new ChessGame();
    game.loadFEN('4k3/8/8/4q3/8/8/4R3/4K3 w - - 0 1');
    const move = ChessAI.chooseBestMove(game, level);
    assert.ok(move);
    assert.deepEqual(move.from, sq('e2'));
    assert.deepEqual(move.to, sq('e5'));
  }
});

test('AI hard completes a rich midgame search promptly (< 2000ms)', () => {
  const game = new ChessGame();
  game.loadFEN('r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 6');
  const start = Date.now();
  const move = ChessAI.chooseBestMove(game, 'hard');
  const elapsed = Date.now() - start;
  assert.ok(move);
  assert.ok(elapsed < 2000, `Expected hard AI < 2000ms, took ${elapsed}ms`);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
