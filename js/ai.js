(function (root) {
  'use strict';

  const LEVELS = {
    easy: 'easy',
    medium: 'medium',
    hard: 'hard',
  };

  const MATE_SCORE = 100000;

  const PIECE_CP = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000,
  };

  // Piece-Square Tables (White's perspective: row 0 = rank 8, row 7 = rank 1)
  const PST = {
    p: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5, 5, 10, 25, 25, 10, 5, 5],
      [0, 0, 0, 22, 22, 0, 0, 0],
      [5, -5, -10, 0, 0, -10, -5, 5],
      [5, 10, 10, -20, -20, 10, 10, 5],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    n: [
      [-50, -40, -30, -30, -30, -30, -40, -50],
      [-40, -20, 0, 0, 0, 0, -20, -40],
      [-30, 0, 10, 15, 15, 10, 0, -30],
      [-30, 5, 15, 20, 20, 15, 5, -30],
      [-30, 0, 15, 20, 20, 15, 0, -30],
      [-30, 5, 10, 15, 15, 10, 5, -30],
      [-40, -20, 0, 5, 5, 0, -20, -40],
      [-50, -40, -30, -30, -30, -30, -40, -50],
    ],
    b: [
      [-20, -10, -10, -10, -10, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 10, 10, 5, 0, -10],
      [-10, 5, 5, 10, 10, 5, 5, -10],
      [-10, 0, 10, 10, 10, 10, 0, -10],
      [-10, 10, 10, 10, 10, 10, 10, -10],
      [-10, 5, 0, 0, 0, 0, 5, -10],
      [-20, -10, -10, -10, -10, -10, -10, -20],
    ],
    r: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [5, 10, 10, 10, 10, 10, 10, 5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [0, 0, 0, 5, 5, 0, 0, 0],
    ],
    q: [
      [-20, -10, -10, -5, -5, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 5, 5, 5, 0, -10],
      [-5, 0, 5, 5, 5, 5, 0, -5],
      [0, 0, 5, 5, 5, 5, 0, -5],
      [-10, 5, 5, 5, 5, 5, 0, -10],
      [-10, 0, 5, 0, 0, 0, 0, -10],
      [-20, -10, -10, -5, -5, -10, -10, -20],
    ],
    kMid: [
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-20, -30, -30, -40, -40, -30, -30, -20],
      [-10, -20, -20, -20, -20, -20, -20, -10],
      [20, 20, 0, 0, 0, 0, 20, 20],
      [20, 30, 10, 0, 0, 10, 30, 20],
    ],
    kEnd: [
      [-50, -40, -30, -20, -20, -30, -40, -50],
      [-30, -20, -10, 0, 0, -10, -20, -30],
      [-30, -10, 20, 30, 30, 20, -10, -30],
      [-30, -10, 30, 40, 40, 30, -10, -30],
      [-30, -10, 30, 40, 40, 30, -10, -30],
      [-30, -10, 20, 30, 30, 20, -10, -30],
      [-30, -30, 0, 0, 0, 0, -30, -30],
      [-50, -30, -30, -30, -30, -30, -30, -50],
    ],
  };

  function evaluateTerminal(game, ply) {
    if (game.status === 'checkmate') {
      return game.winner === 'w' ? MATE_SCORE - ply : -MATE_SCORE + ply;
    }
    return 0; // Stalemate or any FIDE draw
  }

  function evaluateBoard(game) {
    if (game.isGameOver()) {
      return evaluateTerminal(game, 0);
    }

    const board = game.board;
    let nonKingMaterial = 0;
    let hasQueen = false;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.type === 'k') continue;
        if (p.type === 'q') hasQueen = true;
        nonKingMaterial += PIECE_CP[p.type];
      }
    }

    const isEndgame = !hasQueen || nonKingMaterial <= 2600;
    let score = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const table = p.type === 'k' ? (isEndgame ? PST.kEnd : PST.kMid) : PST[p.type];
        const pstRow = p.color === 'w' ? r : 7 - r;
        const value = PIECE_CP[p.type] + table[pstRow][c];
        score += p.color === 'w' ? value : -value;
      }
    }

    return score;
  }

  function scoreMoveForOrdering(move) {
    let score = 0;
    if (move.captured) {
      score += 1000 + PIECE_CP[move.captured.type] * 10 - PIECE_CP[move.piece.type];
    }
    if (move.promotion) {
      score += PIECE_CP[move.promotion] || 900;
    }
    if (move.flags && move.flags.castling) {
      score += 60;
    }
    return score;
  }

  function orderMoves(moves) {
    moves.sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));
    return moves;
  }

  function quiescence(game, alpha, beta, maximizing, qDepth, ply, ctx) {
    ctx.nodes++;
    if (game.isGameOver()) {
      return evaluateTerminal(game, ply);
    }

    const standPat = evaluateBoard(game);

    if (maximizing) {
      let best = standPat;
      if (best >= beta) return best;
      if (best > alpha) alpha = best;
      if (qDepth <= 0 || ctx.nodes > ctx.nodeLimit) return best;

      const tactical = orderMoves(
        game.getAllLegalMoves(game.turn).filter((m) => m.captured || m.promotion)
      );

      for (let i = 0; i < tactical.length; i++) {
        const m = tactical[i];
        game.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
        const evalScore = quiescence(game, alpha, beta, false, qDepth - 1, ply + 1, ctx);
        game.undo();

        if (evalScore > best) best = evalScore;
        if (best >= beta) return best;
        if (best > alpha) alpha = best;
      }
      return best;
    }

    let best = standPat;
    if (best <= alpha) return best;
    if (best < beta) beta = best;
    if (qDepth <= 0 || ctx.nodes > ctx.nodeLimit) return best;

    const tactical = orderMoves(
      game.getAllLegalMoves(game.turn).filter((m) => m.captured || m.promotion)
    );

    for (let i = 0; i < tactical.length; i++) {
      const m = tactical[i];
      game.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
      const evalScore = quiescence(game, alpha, beta, true, qDepth - 1, ply + 1, ctx);
      game.undo();

      if (evalScore < best) best = evalScore;
      if (best <= alpha) return best;
      if (best < beta) beta = best;
    }
    return best;
  }

  function minimax(game, depth, alpha, beta, maximizing, ply, useQuiescence, ctx) {
    ctx.nodes++;
    if (game.isGameOver()) {
      return evaluateTerminal(game, ply);
    }

    if (depth === 0) {
      if (useQuiescence) {
        return quiescence(game, alpha, beta, maximizing, 3, ply, ctx);
      }
      return evaluateBoard(game);
    }

    const moves = orderMoves(game.getAllLegalMoves(game.turn));
    if (moves.length === 0) {
      return evaluateTerminal(game, ply);
    }

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        game.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
        const score = minimax(game, depth - 1, alpha, beta, false, ply + 1, useQuiescence, ctx);
        game.undo();
        if (score > best) best = score;
        if (best > alpha) alpha = best;
        if (beta <= alpha) break;
      }
      return best;
    }

    let best = Infinity;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      game.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
      const score = minimax(game, depth - 1, alpha, beta, true, ply + 1, useQuiescence, ctx);
      game.undo();
      if (score < best) best = score;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }

  function toCleanMove(move) {
    const out = {
      from: { row: move.from.row, col: move.from.col },
      to: { row: move.to.row, col: move.to.col },
    };
    if (move.promotion) {
      out.promotion = move.promotion;
    }
    return out;
  }

  function chooseEasyMove(sim, moves, maximizing) {
    const scored = [];
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      sim.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
      const rawScore = sim.isGameOver() ? evaluateTerminal(sim, 1) : evaluateBoard(sim);
      sim.undo();
      scored.push({ move: m, score: maximizing ? rawScore : -rawScore });
    }

    scored.sort((a, b) => b.score - a.score);

    // If mate-in-1 exists, play it 70% of the time
    if (scored[0].score > MATE_SCORE - 1000 && Math.random() < 0.7) {
      return toCleanMove(scored[0].move);
    }

    // Mix between top 5 plausible moves and broader moves so beginners can enjoy winning
    const poolSize = Math.random() < 0.75 ? Math.min(scored.length, 5) : scored.length;
    const pickIndex = Math.floor(Math.random() * poolSize);
    return toCleanMove(scored[pickIndex].move);
  }

  function chooseSearchMove(sim, moves, maximizing, depth, useQuiescence, jitter) {
    orderMoves(moves);
    const ctx = { nodes: 0, nodeLimit: 25000 };

    let bestExact = maximizing ? -Infinity : Infinity;
    const scored = [];

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const alpha = maximizing && bestExact > -Infinity ? bestExact - jitter - 1 : -Infinity;
      const beta = !maximizing && bestExact < Infinity ? bestExact + jitter + 1 : Infinity;

      sim.makeMove(m.from.row, m.from.col, m.to.row, m.to.col, m.promotion);
      const score = minimax(sim, depth - 1, alpha, beta, !maximizing, 1, useQuiescence, ctx);
      sim.undo();

      if (maximizing) {
        if (score > bestExact) {
          bestExact = score;
        }
        if (score >= bestExact - jitter) {
          scored.push({ move: m, score });
        }
      } else {
        if (score < bestExact) {
          bestExact = score;
        }
        if (score <= bestExact + jitter) {
          scored.push({ move: m, score });
        }
      }
    }

    const isMate = Math.abs(bestExact) > MATE_SCORE - 1000;
    const tolerance = isMate ? 0 : jitter;
    const topMoves = scored.filter((item) =>
      maximizing ? item.score >= bestExact - tolerance : item.score <= bestExact + tolerance
    );

    const picked = topMoves[Math.floor(Math.random() * topMoves.length)] || scored[0];
    return toCleanMove(picked.move);
  }

  function chooseBestMove(game, level = LEVELS.medium) {
    if (!game || game.isGameOver()) return null;

    const sim = game.clone();
    const moves = sim.getAllLegalMoves(sim.turn);
    if (moves.length === 0) return null;
    if (moves.length === 1) return toCleanMove(moves[0]);

    const maximizing = sim.turn === 'w';

    if (level === LEVELS.easy) {
      return chooseEasyMove(sim, moves, maximizing);
    }
    if (level === LEVELS.hard) {
      return chooseSearchMove(sim, moves, maximizing, 3, true, 3);
    }
    // Default: medium
    return chooseSearchMove(sim, moves, maximizing, 2, false, 8);
  }

  const api = {
    LEVELS,
    PIECE_CP,
    evaluateBoard,
    chooseBestMove,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.ChessAI = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
