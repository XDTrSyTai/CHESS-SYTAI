(function (root) {
  'use strict';

  const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const PIECE_VALUES = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 0,
  };

  const CAPTURED_SORT_RANK = {
    q: 5,
    r: 4,
    b: 3,
    n: 2,
    p: 1,
  };

  const PROMOTION_TYPES = ['q', 'r', 'b', 'n'];

  const KNIGHT_OFFSETS = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];

  const KING_OFFSETS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const QUEEN_DIRS = ROOK_DIRS.concat(BISHOP_DIRS);

  function inBounds(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }

  function opponent(color) {
    return color === 'w' ? 'b' : 'w';
  }

  function cloneBoard(board) {
    const copy = new Array(8);
    for (let r = 0; r < 8; r++) {
      const row = new Array(8);
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        row[c] = cell ? { color: cell.color, type: cell.type } : null;
      }
      copy[r] = row;
    }
    return copy;
  }

  function sortCaptured(list) {
    list.sort((a, b) => (CAPTURED_SORT_RANK[b] || 0) - (CAPTURED_SORT_RANK[a] || 0));
  }

  function isSquareAttackedOnBoard(board, row, col, byColor) {
    // 1. Pawn attacks
    const pawnSourceRow = byColor === 'w' ? row + 1 : row - 1;
    if (inBounds(pawnSourceRow, col - 1)) {
      const p = board[pawnSourceRow][col - 1];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
    if (inBounds(pawnSourceRow, col + 1)) {
      const p = board[pawnSourceRow][col + 1];
      if (p && p.color === byColor && p.type === 'p') return true;
    }

    // 2. Knight attacks
    for (let i = 0; i < KNIGHT_OFFSETS.length; i++) {
      const nr = row + KNIGHT_OFFSETS[i][0];
      const nc = col + KNIGHT_OFFSETS[i][1];
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'n') return true;
      }
    }

    // 3. King attacks
    for (let i = 0; i < KING_OFFSETS.length; i++) {
      const kr = row + KING_OFFSETS[i][0];
      const kc = col + KING_OFFSETS[i][1];
      if (inBounds(kr, kc)) {
        const p = board[kr][kc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }

    // 4. Orthogonal sliding (Rook / Queen)
    for (let i = 0; i < ROOK_DIRS.length; i++) {
      const dr = ROOK_DIRS[i][0];
      const dc = ROOK_DIRS[i][1];
      let r = row + dr;
      let c = col + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    // 5. Diagonal sliding (Bishop / Queen)
    for (let i = 0; i < BISHOP_DIRS.length; i++) {
      const dr = BISHOP_DIRS[i][0];
      const dc = BISHOP_DIRS[i][1];
      let r = row + dr;
      let c = col + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  function findKingOnBoard(board, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'k') {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  function isKingInCheckOnBoard(board, color) {
    const kingPos = findKingOnBoard(board, color);
    if (!kingPos) return false;
    return isSquareAttackedOnBoard(board, kingPos.row, kingPos.col, opponent(color));
  }

  class ChessGame {
    constructor() {
      this.reset();
    }

    reset() {
      this.loadFEN(INITIAL_FEN);
    }

    loadFEN(fen) {
      const parts = fen.trim().split(/\s+/);
      if (parts.length < 4) {
        throw new Error('FEN không hợp lệ: ' + fen);
      }

      const [placement, activeColor, castlingStr, epStr, halfStr, fullStr] = parts;
      const rows = placement.split('/');
      if (rows.length !== 8) {
        throw new Error('FEN thiếu hàng: ' + fen);
      }

      const board = new Array(8);
      for (let r = 0; r < 8; r++) {
        board[r] = new Array(8).fill(null);
        let c = 0;
        for (let i = 0; i < rows[r].length; i++) {
          const ch = rows[r][i];
          if (ch >= '1' && ch <= '8') {
            c += parseInt(ch, 10);
          } else {
            const isWhite = ch === ch.toUpperCase();
            const type = ch.toLowerCase();
            board[r][c] = { color: isWhite ? 'w' : 'b', type };
            c++;
          }
        }
      }

      this.board = board;
      this.turn = activeColor === 'b' ? 'b' : 'w';
      this.castling = {
        wK: castlingStr.includes('K'),
        wQ: castlingStr.includes('Q'),
        bK: castlingStr.includes('k'),
        bQ: castlingStr.includes('q'),
      };

      if (epStr && epStr !== '-') {
        const epCol = epStr.charCodeAt(0) - 97;
        const epRow = 8 - parseInt(epStr[1], 10);
        this.enPassant = inBounds(epRow, epCol) ? { row: epRow, col: epCol } : null;
      } else {
        this.enPassant = null;
      }

      this.halfMoveClock = halfStr ? parseInt(halfStr, 10) || 0 : 0;
      this.fullMoveNumber = fullStr ? parseInt(fullStr, 10) || 1 : 1;
      this.capturedByWhite = [];
      this.capturedByBlack = [];
      this.lastMove = null;
      this.history = [];
      this.positionCounts = {};

      const initialKey = this.getPositionKey();
      this.positionCounts[initialKey] = 1;
      this._updateStatus(initialKey);
    }

    clone() {
      const copy = Object.create(ChessGame.prototype);
      copy.board = cloneBoard(this.board);
      copy.turn = this.turn;
      copy.castling = {
        wK: this.castling.wK,
        wQ: this.castling.wQ,
        bK: this.castling.bK,
        bQ: this.castling.bQ,
      };
      copy.enPassant = this.enPassant ? { row: this.enPassant.row, col: this.enPassant.col } : null;
      copy.halfMoveClock = this.halfMoveClock;
      copy.fullMoveNumber = this.fullMoveNumber;
      copy.capturedByWhite = this.capturedByWhite.slice();
      copy.capturedByBlack = this.capturedByBlack.slice();
      copy.lastMove = this.lastMove
        ? {
            from: { row: this.lastMove.from.row, col: this.lastMove.from.col },
            to: { row: this.lastMove.to.row, col: this.lastMove.to.col },
          }
        : null;
      copy.history = [];
      copy.positionCounts = Object.assign({}, this.positionCounts);
      copy.status = this.status;
      copy.winner = this.winner;
      return copy;
    }

    isSquareAttacked(row, col, byColor) {
      return isSquareAttackedOnBoard(this.board, row, col, byColor);
    }

    findKing(color) {
      return findKingOnBoard(this.board, color);
    }

    isKingInCheck(color) {
      return isKingInCheckOnBoard(this.board, color);
    }

    isGameOver() {
      return this.status !== 'playing' && this.status !== 'check';
    }

    _wouldLeaveKingInCheck(move) {
      const { from, to, piece, flags } = move;
      const b = this.board;
      const savedFrom = b[from.row][from.col];
      const savedTo = b[to.row][to.col];
      let savedEpVictim = null;
      let savedRookFrom = null;
      let rookFromCol = -1;
      let rookToCol = -1;

      b[from.row][from.col] = null;
      b[to.row][to.col] = savedFrom;

      if (flags.enPassant) {
        savedEpVictim = b[from.row][to.col];
        b[from.row][to.col] = null;
      } else if (flags.castling) {
        const homeRow = piece.color === 'w' ? 7 : 0;
        rookFromCol = flags.castling === 'K' ? 7 : 0;
        rookToCol = flags.castling === 'K' ? 5 : 3;
        savedRookFrom = b[homeRow][rookFromCol];
        b[homeRow][rookFromCol] = null;
        b[homeRow][rookToCol] = savedRookFrom;
      }

      const inCheck = isKingInCheckOnBoard(b, piece.color);

      // Restore board cleanly
      b[from.row][from.col] = savedFrom;
      b[to.row][to.col] = savedTo;
      if (flags.enPassant) {
        b[from.row][to.col] = savedEpVictim;
      } else if (flags.castling) {
        const homeRow = piece.color === 'w' ? 7 : 0;
        b[homeRow][rookFromCol] = savedRookFrom;
        b[homeRow][rookToCol] = null;
      }

      return inCheck;
    }

    _hasExecutableEnPassant() {
      if (!this.enPassant) return false;
      const { row: epRow, col: epCol } = this.enPassant;
      const color = this.turn;
      const pawnRow = color === 'w' ? epRow + 1 : epRow - 1;
      if (!inBounds(pawnRow, 0)) return false;

      const candidateCols = [epCol - 1, epCol + 1];
      for (let i = 0; i < candidateCols.length; i++) {
        const pc = candidateCols[i];
        if (!inBounds(pawnRow, pc)) continue;
        const p = this.board[pawnRow][pc];
        if (p && p.color === color && p.type === 'p') {
          const testMove = {
            from: { row: pawnRow, col: pc },
            to: { row: epRow, col: epCol },
            piece: p,
            captured: { color: opponent(color), type: 'p' },
            flags: { castling: null, enPassant: true, promotion: false },
          };
          if (!this._wouldLeaveKingInCheck(testMove)) {
            return true;
          }
        }
      }
      return false;
    }

    getPositionKey() {
      let key = '';
      for (let r = 0; r < 8; r++) {
        let empty = 0;
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p) {
            empty++;
          } else {
            if (empty > 0) {
              key += empty;
              empty = 0;
            }
            key += p.color === 'w' ? p.type.toUpperCase() : p.type;
          }
        }
        if (empty > 0) key += empty;
        if (r < 7) key += '/';
      }

      const cStr =
        (this.castling.wK ? 'K' : '') +
        (this.castling.wQ ? 'Q' : '') +
        (this.castling.bK ? 'k' : '') +
        (this.castling.bQ ? 'q' : '');

      const epStr =
        this.enPassant && this._hasExecutableEnPassant()
          ? String.fromCharCode(97 + this.enPassant.col) + (8 - this.enPassant.row)
          : '-';

      return `${key} ${this.turn} ${cStr || '-'} ${epStr}`;
    }

    _generatePseudoLegalMoves(row, col) {
      const piece = this.board[row][col];
      if (!piece) return [];

      const moves = [];
      const color = piece.color;
      const enemy = opponent(color);

      const pushMove = (toRow, toCol, captured, flags) => {
        moves.push({
          from: { row, col },
          to: { row: toRow, col: toCol },
          piece: { color: piece.color, type: piece.type },
          captured: captured ? { color: captured.color, type: captured.type } : null,
          flags: {
            castling: flags && flags.castling ? flags.castling : null,
            enPassant: Boolean(flags && flags.enPassant),
            promotion: Boolean(flags && flags.promotion),
          },
        });
      };

      if (piece.type === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const oneStep = row + dir;
        if (inBounds(oneStep, col) && !this.board[oneStep][col]) {
          pushMove(oneStep, col, null, { promotion: oneStep === promoRow });

          const twoStep = row + dir * 2;
          if (row === startRow && inBounds(twoStep, col) && !this.board[twoStep][col]) {
            pushMove(twoStep, col, null, null);
          }
        }

        // Diagonal captures + en passant
        for (const dc of [-1, 1]) {
          const tc = col + dc;
          if (!inBounds(oneStep, tc)) continue;
          const target = this.board[oneStep][tc];
          if (target && target.color === enemy) {
            pushMove(oneStep, tc, target, { promotion: oneStep === promoRow });
          } else if (
            this.enPassant &&
            this.enPassant.row === oneStep &&
            this.enPassant.col === tc
          ) {
            const epVictim = this.board[row][tc];
            if (epVictim && epVictim.color === enemy && epVictim.type === 'p') {
              pushMove(oneStep, tc, epVictim, { enPassant: true });
            }
          }
        }
      } else if (piece.type === 'n') {
        for (let i = 0; i < KNIGHT_OFFSETS.length; i++) {
          const nr = row + KNIGHT_OFFSETS[i][0];
          const nc = col + KNIGHT_OFFSETS[i][1];
          if (!inBounds(nr, nc)) continue;
          const target = this.board[nr][nc];
          if (!target || target.color === enemy) {
            pushMove(nr, nc, target, null);
          }
        }
      } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
        const dirs =
          piece.type === 'b' ? BISHOP_DIRS : piece.type === 'r' ? ROOK_DIRS : QUEEN_DIRS;
        for (let i = 0; i < dirs.length; i++) {
          const dr = dirs[i][0];
          const dc = dirs[i][1];
          let nr = row + dr;
          let nc = col + dc;
          while (inBounds(nr, nc)) {
            const target = this.board[nr][nc];
            if (!target) {
              pushMove(nr, nc, null, null);
            } else {
              if (target.color === enemy) {
                pushMove(nr, nc, target, null);
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (piece.type === 'k') {
        for (let i = 0; i < KING_OFFSETS.length; i++) {
          const nr = row + KING_OFFSETS[i][0];
          const nc = col + KING_OFFSETS[i][1];
          if (!inBounds(nr, nc)) continue;
          const target = this.board[nr][nc];
          if (!target || target.color === enemy) {
            pushMove(nr, nc, target, null);
          }
        }

        // Castling
        const homeRow = color === 'w' ? 7 : 0;
        const canK = color === 'w' ? this.castling.wK : this.castling.bK;
        const canQ = color === 'w' ? this.castling.wQ : this.castling.bQ;

        if (row === homeRow && col === 4 && !isSquareAttackedOnBoard(this.board, homeRow, 4, enemy)) {
          if (canK) {
            const rookK = this.board[homeRow][7];
            if (
              rookK &&
              rookK.color === color &&
              rookK.type === 'r' &&
              !this.board[homeRow][5] &&
              !this.board[homeRow][6] &&
              !isSquareAttackedOnBoard(this.board, homeRow, 5, enemy) &&
              !isSquareAttackedOnBoard(this.board, homeRow, 6, enemy)
            ) {
              pushMove(homeRow, 6, null, { castling: 'K' });
            }
          }
          if (canQ) {
            const rookQ = this.board[homeRow][0];
            if (
              rookQ &&
              rookQ.color === color &&
              rookQ.type === 'r' &&
              !this.board[homeRow][1] &&
              !this.board[homeRow][2] &&
              !this.board[homeRow][3] &&
              !isSquareAttackedOnBoard(this.board, homeRow, 3, enemy) &&
              !isSquareAttackedOnBoard(this.board, homeRow, 2, enemy)
            ) {
              pushMove(homeRow, 2, null, { castling: 'Q' });
            }
          }
        }
      }

      return moves;
    }

    getLegalMoves(row, col, expandPromotions = false) {
      if (!inBounds(row, col)) return [];
      const piece = this.board[row][col];
      if (!piece) return [];

      const pseudo = this._generatePseudoLegalMoves(row, col);
      const legal = [];
      for (let i = 0; i < pseudo.length; i++) {
        const m = pseudo[i];
        if (!this._wouldLeaveKingInCheck(m)) {
          if (expandPromotions && m.flags.promotion) {
            for (let pIdx = 0; pIdx < PROMOTION_TYPES.length; pIdx++) {
              const promo = PROMOTION_TYPES[pIdx];
              legal.push({
                from: m.from,
                to: m.to,
                piece: m.piece,
                captured: m.captured,
                promotion: promo,
                flags: { castling: null, enPassant: false, promotion: promo },
              });
            }
          } else {
            legal.push(m);
          }
        }
      }
      return legal;
    }

    getAllLegalMoves(color = this.turn) {
      const moves = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.color === color) {
            const pieceMoves = this.getLegalMoves(r, c, true);
            for (let i = 0; i < pieceMoves.length; i++) {
              moves.push(pieceMoves[i]);
            }
          }
        }
      }
      return moves;
    }

    _hasAnyLegalMove(color) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.color === color) {
            const pseudo = this._generatePseudoLegalMoves(r, c);
            for (let i = 0; i < pseudo.length; i++) {
              if (!this._wouldLeaveKingInCheck(pseudo[i])) {
                return true;
              }
            }
          }
        }
      }
      return false;
    }

    _isInsufficientMaterial() {
      const minors = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p || p.type === 'k') continue;
          if (p.type === 'p' || p.type === 'r' || p.type === 'q') {
            return false;
          }
          minors.push({ color: p.color, type: p.type, squareColor: (r + c) % 2 });
        }
      }

      if (minors.length <= 1) {
        // K vs K, K+N vs K, K+B vs K
        return true;
      }

      if (minors.length === 2) {
        // K+B vs K+B with both bishops on the same square color
        const [a, b] = minors;
        if (
          a.type === 'b' &&
          b.type === 'b' &&
          a.color !== b.color &&
          a.squareColor === b.squareColor
        ) {
          return true;
        }
      }

      return false;
    }

    _updateStatus(currentPosKey) {
      const hasMove = this._hasAnyLegalMove(this.turn);
      const inCheck = this.isKingInCheck(this.turn);

      if (!hasMove) {
        if (inCheck) {
          this.status = 'checkmate';
          this.winner = opponent(this.turn);
        } else {
          this.status = 'stalemate';
          this.winner = null;
        }
        return;
      }

      if (this._isInsufficientMaterial()) {
        this.status = 'draw_insufficient';
        this.winner = null;
        return;
      }

      if ((this.positionCounts[currentPosKey] || 0) >= 3) {
        this.status = 'draw_threefold';
        this.winner = null;
        return;
      }

      if (this.halfMoveClock >= 100) {
        this.status = 'draw_fifty_move';
        this.winner = null;
        return;
      }

      this.status = inCheck ? 'check' : 'playing';
      this.winner = null;
    }

    makeMove(fromRow, fromCol, toRow, toCol, promotionType = 'q') {
      if (this.isGameOver()) return null;
      if (!inBounds(fromRow, fromCol) || !inBounds(toRow, toCol)) return null;

      const movingPiece = this.board[fromRow][fromCol];
      if (!movingPiece || movingPiece.color !== this.turn) return null;

      const legalMoves = this.getLegalMoves(fromRow, fromCol, false);
      const chosen = legalMoves.find((m) => m.to.row === toRow && m.to.col === toCol);
      if (!chosen) return null;

      let promo = null;
      if (chosen.flags.promotion) {
        promo = PROMOTION_TYPES.includes(promotionType) ? promotionType : 'q';
      }

      // Save snapshot for exact O(1) Undo
      const snapshot = {
        board: cloneBoard(this.board),
        turn: this.turn,
        castling: {
          wK: this.castling.wK,
          wQ: this.castling.wQ,
          bK: this.castling.bK,
          bQ: this.castling.bQ,
        },
        enPassant: this.enPassant ? { row: this.enPassant.row, col: this.enPassant.col } : null,
        halfMoveClock: this.halfMoveClock,
        fullMoveNumber: this.fullMoveNumber,
        capturedByWhite: this.capturedByWhite.slice(),
        capturedByBlack: this.capturedByBlack.slice(),
        lastMove: this.lastMove,
        status: this.status,
        winner: this.winner,
        addedPositionKey: null,
      };

      // Execute move on board
      this.board[fromRow][fromCol] = null;
      this.board[toRow][toCol] = {
        color: movingPiece.color,
        type: promo || movingPiece.type,
      };

      if (chosen.flags.enPassant) {
        this.board[fromRow][toCol] = null;
      } else if (chosen.flags.castling) {
        const homeRow = movingPiece.color === 'w' ? 7 : 0;
        if (chosen.flags.castling === 'K') {
          this.board[homeRow][5] = this.board[homeRow][7];
          this.board[homeRow][7] = null;
        } else {
          this.board[homeRow][3] = this.board[homeRow][0];
          this.board[homeRow][0] = null;
        }
      }

      // Track captured piece
      if (chosen.captured) {
        if (movingPiece.color === 'w') {
          this.capturedByWhite.push(chosen.captured.type);
          sortCaptured(this.capturedByWhite);
        } else {
          this.capturedByBlack.push(chosen.captured.type);
          sortCaptured(this.capturedByBlack);
        }
      }

      // Update castling rights (moving King, moving Rook, or capturing corner Rook)
      if (movingPiece.type === 'k') {
        if (movingPiece.color === 'w') {
          this.castling.wK = false;
          this.castling.wQ = false;
        } else {
          this.castling.bK = false;
          this.castling.bQ = false;
        }
      }
      if ((fromRow === 7 && fromCol === 7) || (toRow === 7 && toCol === 7)) this.castling.wK = false;
      if ((fromRow === 7 && fromCol === 0) || (toRow === 7 && toCol === 0)) this.castling.wQ = false;
      if ((fromRow === 0 && fromCol === 7) || (toRow === 0 && toCol === 7)) this.castling.bK = false;
      if ((fromRow === 0 && fromCol === 0) || (toRow === 0 && toCol === 0)) this.castling.bQ = false;

      // Update en passant square
      if (movingPiece.type === 'p' && Math.abs(toRow - fromRow) === 2) {
        this.enPassant = { row: (fromRow + toRow) / 2, col: fromCol };
      } else {
        this.enPassant = null;
      }

      // Update clocks
      if (movingPiece.type === 'p' || chosen.captured) {
        this.halfMoveClock = 0;
      } else {
        this.halfMoveClock++;
      }

      if (movingPiece.color === 'b') {
        this.fullMoveNumber++;
      }

      // Switch turn & update repetition count + status
      this.turn = opponent(this.turn);
      this.lastMove = {
        from: { row: fromRow, col: fromCol },
        to: { row: toRow, col: toCol },
      };

      const posKey = this.getPositionKey();
      this.positionCounts[posKey] = (this.positionCounts[posKey] || 0) + 1;
      snapshot.addedPositionKey = posKey;
      this.history.push(snapshot);

      this._updateStatus(posKey);

      return {
        from: { row: fromRow, col: fromCol },
        to: { row: toRow, col: toCol },
        piece: chosen.piece,
        captured: chosen.captured,
        flags: {
          castling: chosen.flags.castling,
          enPassant: chosen.flags.enPassant,
          promotion: promo,
        },
      };
    }

    undo() {
      if (this.history.length === 0) return false;
      const snap = this.history.pop();

      if (snap.addedPositionKey) {
        const current = this.positionCounts[snap.addedPositionKey] || 0;
        if (current <= 1) {
          delete this.positionCounts[snap.addedPositionKey];
        } else {
          this.positionCounts[snap.addedPositionKey] = current - 1;
        }
      }

      this.board = snap.board;
      this.turn = snap.turn;
      this.castling = snap.castling;
      this.enPassant = snap.enPassant;
      this.halfMoveClock = snap.halfMoveClock;
      this.fullMoveNumber = snap.fullMoveNumber;
      this.capturedByWhite = snap.capturedByWhite;
      this.capturedByBlack = snap.capturedByBlack;
      this.lastMove = snap.lastMove;
      this.status = snap.status;
      this.winner = snap.winner;
      return true;
    }

    getMaterialBalance() {
      let score = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p) continue;
          const val = PIECE_VALUES[p.type] || 0;
          score += p.color === 'w' ? val : -val;
        }
      }
      return score;
    }
  }

  const api = {
    ChessGame,
    INITIAL_FEN,
    PIECE_VALUES,
    PROMOTION_TYPES,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.ChessEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
