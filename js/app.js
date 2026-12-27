(function () {
  'use strict';

  const { ChessGame } = window.ChessEngine;
  const ChessAI = window.ChessAI;
  const ChessPieces = window.ChessPieces;

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const DRAG_THRESHOLD_PX = 6;
  const AI_DELAY_MS = 220;

  // DOM elements
  const boardEl = document.getElementById('chessboard');
  const modeSelectEl = document.getElementById('mode-select');
  const undoBtn = document.getElementById('undo-btn');
  const newGameBtn = document.getElementById('new-game-btn');
  const statusBarEl = document.getElementById('status-bar');
  const turnIndicatorEl = document.getElementById('turn-indicator');
  const statusTextEl = document.getElementById('status-text');
  const labelBlackEl = document.getElementById('label-black');
  const labelWhiteEl = document.getElementById('label-white');
  const capturedBlackEl = document.getElementById('captured-black-pieces');
  const capturedWhiteEl = document.getElementById('captured-white-pieces');
  const advantageBlackEl = document.getElementById('advantage-black');
  const advantageWhiteEl = document.getElementById('advantage-white');
  const promoModalEl = document.getElementById('promotion-modal');
  const promoChoicesEl = document.getElementById('promotion-choices');

  // Application state
  const game = new ChessGame();
  const squareEls = Array.from({ length: 8 }, () => new Array(8));

  let mode = modeSelectEl.value; // 'pvp' | 'ai-easy' | 'ai-medium' | 'ai-hard'
  let selected = null;           // { row, col } | null
  let legalTargets = [];         // Legal moves from `selected`
  let pendingPromotion = null;   // { fromRow, fromCol, toRow, toCol, color } | null
  let dragState = null;          // Active pointer drag object | null

  let aiTimerId = null;
  let aiRequestId = 0;
  let isAiThinking = false;

  function isAiMode() {
    return mode.startsWith('ai-');
  }

  function getAiLevel() {
    if (mode === 'ai-easy') return ChessAI.LEVELS.easy;
    if (mode === 'ai-hard') return ChessAI.LEVELS.hard;
    return ChessAI.LEVELS.medium;
  }

  function canHumanMoveColor(color) {
    if (game.isGameOver() || isAiThinking || pendingPromotion) return false;
    if (color !== game.turn) return false;
    if (isAiMode() && color !== 'w') return false;
    return true;
  }

  function cancelPendingAI() {
    aiRequestId++;
    if (aiTimerId !== null) {
      clearTimeout(aiTimerId);
      aiTimerId = null;
    }
    isAiThinking = false;
  }

  function clearSelection() {
    selected = null;
    legalTargets = [];
  }

  function selectSquare(row, col) {
    selected = { row, col };
    legalTargets = game.getLegalMoves(row, col, false);
  }

  function findLegalTarget(row, col) {
    return legalTargets.find((m) => m.to.row === row && m.to.col === col) || null;
  }

  function buildBoardDOM() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = document.createElement('div');
        sq.className = 'square ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        sq.dataset.row = String(r);
        sq.dataset.col = String(c);
        sq.setAttribute('role', 'gridcell');
        sq.tabIndex = 0;

        if (c === 0) {
          const rankLabel = document.createElement('span');
          rankLabel.className = 'coord coord-rank';
          rankLabel.textContent = String(8 - r);
          sq.appendChild(rankLabel);
        }
        if (r === 7) {
          const fileLabel = document.createElement('span');
          fileLabel.className = 'coord coord-file';
          fileLabel.textContent = FILES[c];
          sq.appendChild(fileLabel);
        }

        const pieceWrap = document.createElement('div');
        pieceWrap.className = 'piece-wrap';
        sq.appendChild(pieceWrap);

        sq.addEventListener('pointerdown', onSquarePointerDown);
        sq.addEventListener('keydown', onSquareKeyDown);

        boardEl.appendChild(sq);
        squareEls[r][c] = sq;
      }
    }
  }

  function getStatusInfo() {
    if (isAiThinking) {
      return { text: 'Máy đang suy nghĩ...', dot: 'turn-black', stateClass: '' };
    }

    const turnName = game.turn === 'w' ? 'Trắng' : 'Đen';
    const turnDot = game.turn === 'w' ? 'turn-white' : 'turn-black';

    switch (game.status) {
      case 'check':
        return {
          text: `Chiếu! Lượt quân ${turnName}`,
          dot: turnDot,
          stateClass: 'is-check',
        };
      case 'checkmate': {
        const winnerName = game.winner === 'w' ? 'Trắng' : 'Đen';
        const winnerDot = game.winner === 'w' ? 'turn-white' : 'turn-black';
        return {
          text: `Chiếu hết! Quân ${winnerName} thắng`,
          dot: winnerDot,
          stateClass: 'is-gameover',
        };
      }
      case 'stalemate':
        return { text: 'Hòa cờ — Hòa Pat (hết nước đi)', dot: 'turn-none', stateClass: 'is-gameover' };
      case 'draw_insufficient':
        return { text: 'Hòa cờ — Không đủ lực lượng chiếu hết', dot: 'turn-none', stateClass: 'is-gameover' };
      case 'draw_threefold':
        return { text: 'Hòa cờ — Lặp lại thế cờ 3 lần', dot: 'turn-none', stateClass: 'is-gameover' };
      case 'draw_fifty_move':
        return { text: 'Hòa cờ — Luật 50 nước đi', dot: 'turn-none', stateClass: 'is-gameover' };
      default:
        return { text: `Lượt quân ${turnName}`, dot: turnDot, stateClass: '' };
    }
  }

  function renderCapturedStrip(containerEl, badgeEl, capturedTypes, capturedColor, advantage) {
    containerEl.innerHTML = '';
    for (let i = 0; i < capturedTypes.length; i++) {
      const icon = document.createElement('span');
      icon.className = 'captured-icon';
      icon.title = ChessPieces.getPieceName(capturedTypes[i]);
      icon.innerHTML = ChessPieces.getSVG(capturedColor, capturedTypes[i]);
      containerEl.appendChild(icon);
    }

    if (advantage > 0) {
      badgeEl.textContent = `+${advantage}`;
      badgeEl.hidden = false;
    } else {
      badgeEl.textContent = '';
      badgeEl.hidden = true;
    }
  }

  function render() {
    const checkKingPos =
      game.status === 'check' || game.status === 'checkmate'
        ? game.findKing(game.turn)
        : null;

    const targetMap = new Map();
    for (let i = 0; i < legalTargets.length; i++) {
      const m = legalTargets[i];
      targetMap.set(`${m.to.row},${m.to.col}`, m);
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = squareEls[r][c];
        const piece = game.board[r][c];
        const pieceWrap = sq.querySelector('.piece-wrap');

        sq.classList.remove(
          'selected',
          'last-move',
          'legal-move',
          'legal-capture',
          'in-check',
          'has-own-piece',
          'drag-over'
        );

        if (
          game.lastMove &&
          ((game.lastMove.from.row === r && game.lastMove.from.col === c) ||
            (game.lastMove.to.row === r && game.lastMove.to.col === c))
        ) {
          sq.classList.add('last-move');
        }

        if (selected && selected.row === r && selected.col === c) {
          sq.classList.add('selected');
        }

        if (checkKingPos && checkKingPos.row === r && checkKingPos.col === c) {
          sq.classList.add('in-check');
        }

        const legalMove = targetMap.get(`${r},${c}`);
        if (legalMove) {
          sq.classList.add(legalMove.captured ? 'legal-capture' : 'legal-move');
        }

        if (piece && canHumanMoveColor(piece.color)) {
          sq.classList.add('has-own-piece');
        }

        const pieceCode = piece ? piece.color + piece.type : '';
        if (pieceWrap.dataset.piece !== pieceCode) {
          pieceWrap.dataset.piece = pieceCode;
          pieceWrap.innerHTML = piece ? ChessPieces.getSVG(piece.color, piece.type) : '';
        }

        const isDraggingOrigin =
          dragState &&
          dragState.moved &&
          dragState.fromRow === r &&
          dragState.fromCol === c;
        pieceWrap.classList.toggle('dragging', Boolean(isDraggingOrigin));

        const coordName = FILES[c] + (8 - r);
        const pieceLabel = piece
          ? `${ChessPieces.getPieceName(piece.type)} ${piece.color === 'w' ? 'Trắng' : 'Đen'}`
          : 'Ô trống';
        sq.setAttribute('aria-label', `${coordName}, ${pieceLabel}`);
      }
    }

    // Status bar
    const statusInfo = getStatusInfo();
    statusTextEl.textContent = statusInfo.text;
    turnIndicatorEl.className = 'turn-dot ' + statusInfo.dot;
    statusBarEl.className = 'status-bar' + (statusInfo.stateClass ? ' ' + statusInfo.stateClass : '');

    // Player labels & captured pieces
    if (isAiMode()) {
      labelBlackEl.textContent = 'Quân Đen (Máy)';
      labelWhiteEl.textContent = 'Quân Trắng (Bạn)';
    } else {
      labelBlackEl.textContent = 'Quân Đen';
      labelWhiteEl.textContent = 'Quân Trắng';
    }

    const balance = game.getMaterialBalance();
    renderCapturedStrip(
      capturedBlackEl,
      advantageBlackEl,
      game.capturedByBlack,
      'w',
      balance < 0 ? -balance : 0
    );
    renderCapturedStrip(
      capturedWhiteEl,
      advantageWhiteEl,
      game.capturedByWhite,
      'b',
      balance > 0 ? balance : 0
    );

    undoBtn.disabled = game.history.length === 0;
  }

  function scheduleAiTurn() {
    if (!isAiMode() || game.isGameOver() || game.turn !== 'b') return;

    cancelPendingAI();
    const reqId = ++aiRequestId;
    isAiThinking = true;
    render();

    aiTimerId = setTimeout(() => {
      if (reqId !== aiRequestId) return;
      aiTimerId = null;

      const aiMove = ChessAI.chooseBestMove(game, getAiLevel());
      if (reqId !== aiRequestId) return;

      isAiThinking = false;
      if (aiMove) {
        game.makeMove(
          aiMove.from.row,
          aiMove.from.col,
          aiMove.to.row,
          aiMove.to.col,
          aiMove.promotion
        );
      }
      clearSelection();
      render();
    }, AI_DELAY_MS);
  }

  function commitMove(fromRow, fromCol, toRow, toCol, promotionType) {
    const moved = game.makeMove(fromRow, fromCol, toRow, toCol, promotionType);
    if (!moved) return false;

    clearSelection();
    render();

    if (isAiMode() && !game.isGameOver() && game.turn === 'b') {
      scheduleAiTurn();
    }
    return true;
  }

  function openPromotionModal(fromRow, fromCol, toRow, toCol, color) {
    pendingPromotion = { fromRow, fromCol, toRow, toCol, color };
    promoChoicesEl.innerHTML = '';

    const options = ['q', 'r', 'b', 'n'];
    for (let i = 0; i < options.length; i++) {
      const type = options[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-btn';
      btn.dataset.promo = type;
      btn.innerHTML = `${ChessPieces.getSVG(color, type)}<span>${ChessPieces.getPieceName(type)}</span>`;
      btn.addEventListener('click', () => {
        if (!pendingPromotion) return;
        const p = pendingPromotion;
        closePromotionModal();
        commitMove(p.fromRow, p.fromCol, p.toRow, p.toCol, type);
      });
      promoChoicesEl.appendChild(btn);
    }

    promoModalEl.hidden = false;
    const firstBtn = promoChoicesEl.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }

  function closePromotionModal() {
    pendingPromotion = null;
    promoModalEl.hidden = true;
    promoChoicesEl.innerHTML = '';
  }

  function executeOrPromptMove(move) {
    if (move.flags.promotion) {
      openPromotionModal(move.from.row, move.from.col, move.to.row, move.to.col, move.piece.color);
    } else {
      commitMove(move.from.row, move.from.col, move.to.row, move.to.col);
    }
  }

  function getSquareFromPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const sqEl = el.closest('.square');
    if (!sqEl || !boardEl.contains(sqEl)) return null;
    return {
      row: parseInt(sqEl.dataset.row, 10),
      col: parseInt(sqEl.dataset.col, 10),
      el: sqEl,
    };
  }

  function clearDragOverHighlight() {
    if (dragState && dragState.hoverEl) {
      dragState.hoverEl.classList.remove('drag-over');
      dragState.hoverEl = null;
    }
  }

  function finishDrag() {
    if (!dragState) return;
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerUp);
    window.removeEventListener('pointercancel', onWindowPointerCancel);

    clearDragOverHighlight();
    if (dragState.ghostEl && dragState.ghostEl.parentNode) {
      dragState.ghostEl.parentNode.removeChild(dragState.ghostEl);
    }
    const prevDrag = dragState;
    dragState = null;

    if (prevDrag.moved) {
      const originWrap = squareEls[prevDrag.fromRow][prevDrag.fromCol].querySelector('.piece-wrap');
      if (originWrap) originWrap.classList.remove('dragging');
    }
  }

  function onWindowPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    if (!dragState.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

      dragState.moved = true;
      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.style.width = `${dragState.squareSize * 0.92}px`;
      ghost.style.height = `${dragState.squareSize * 0.92}px`;
      ghost.innerHTML = ChessPieces.getSVG(dragState.piece.color, dragState.piece.type);
      document.body.appendChild(ghost);
      dragState.ghostEl = ghost;

      const originWrap = squareEls[dragState.fromRow][dragState.fromCol].querySelector('.piece-wrap');
      if (originWrap) originWrap.classList.add('dragging');
    }

    dragState.ghostEl.style.left = `${e.clientX}px`;
    dragState.ghostEl.style.top = `${e.clientY}px`;

    const hit = getSquareFromPoint(e.clientX, e.clientY);
    if (hit && findLegalTarget(hit.row, hit.col)) {
      if (dragState.hoverEl !== hit.el) {
        clearDragOverHighlight();
        hit.el.classList.add('drag-over');
        dragState.hoverEl = hit.el;
      }
    } else {
      clearDragOverHighlight();
    }
  }

  function onWindowPointerUp(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    const { moved, fromRow, fromCol, wasAlreadySelected } = dragState;
    finishDrag();

    if (moved) {
      const hit = getSquareFromPoint(e.clientX, e.clientY);
      if (hit) {
        const legal = findLegalTarget(hit.row, hit.col);
        if (legal) {
          executeOrPromptMove(legal);
          return;
        }
        if (hit.row === fromRow && hit.col === fromCol) {
          render();
          return;
        }
      }
      clearSelection();
      render();
      return;
    }

    // Pure click/tap on own piece: toggle off if it was already selected before pointerdown
    if (wasAlreadySelected) {
      clearSelection();
      render();
    }
  }

  function onWindowPointerCancel(e) {
    if (!dragState || (e && e.pointerId !== undefined && e.pointerId !== dragState.pointerId)) return;
    finishDrag();
    render();
  }

  function onSquarePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (game.isGameOver() || isAiThinking || pendingPromotion) return;

    const sqEl = e.currentTarget;
    const row = parseInt(sqEl.dataset.row, 10);
    const col = parseInt(sqEl.dataset.col, 10);

    // 1. Clicking a legal destination of currently selected piece executes move
    if (selected) {
      const legal = findLegalTarget(row, col);
      if (legal) {
        e.preventDefault();
        executeOrPromptMove(legal);
        return;
      }
    }

    // 2. Pressing a movable own piece selects it and primes drag-and-drop
    const piece = game.board[row][col];
    if (piece && canHumanMoveColor(piece.color)) {
      e.preventDefault();
      finishDrag();

      const wasAlreadySelected = Boolean(selected && selected.row === row && selected.col === col);
      selectSquare(row, col);
      render();

      const rect = sqEl.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        fromRow: row,
        fromCol: col,
        piece,
        startX: e.clientX,
        startY: e.clientY,
        squareSize: rect.width,
        moved: false,
        wasAlreadySelected,
        ghostEl: null,
        hoverEl: null,
      };

      window.addEventListener('pointermove', onWindowPointerMove);
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerCancel);
      return;
    }

    // 3. Otherwise deselect
    if (selected) {
      clearSelection();
      render();
    }
  }

  function onSquareKeyDown(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (game.isGameOver() || isAiThinking || pendingPromotion) return;

    const sqEl = e.currentTarget;
    const row = parseInt(sqEl.dataset.row, 10);
    const col = parseInt(sqEl.dataset.col, 10);

    if (selected) {
      const legal = findLegalTarget(row, col);
      if (legal) {
        executeOrPromptMove(legal);
        return;
      }
      if (selected.row === row && selected.col === col) {
        clearSelection();
        render();
        return;
      }
    }

    const piece = game.board[row][col];
    if (piece && canHumanMoveColor(piece.color)) {
      selectSquare(row, col);
      render();
    } else if (selected) {
      clearSelection();
      render();
    }
  }

  function handleUndo() {
    if (game.history.length === 0) return;

    finishDrag();
    closePromotionModal();
    clearSelection();

    const wasThinking = isAiThinking;
    cancelPendingAI();

    if (isAiMode()) {
      if (wasThinking || (game.isGameOver() && game.turn === 'b')) {
        game.undo();
      } else if (game.turn === 'w' && game.history.length >= 2) {
        game.undo();
        game.undo();
      } else {
        game.undo();
      }
    } else {
      game.undo();
    }

    render();
  }

  function handleNewGame() {
    finishDrag();
    closePromotionModal();
    cancelPendingAI();
    clearSelection();
    game.reset();
    render();
  }

  function handleModeChange() {
    const nextMode = modeSelectEl.value;
    if (nextMode === mode) return;

    mode = nextMode;
    finishDrag();
    closePromotionModal();
    cancelPendingAI();
    clearSelection();

    if (game.history.length > 0) {
      game.reset();
    }
    render();
  }

  // Event listeners
  undoBtn.addEventListener('click', handleUndo);
  newGameBtn.addEventListener('click', handleNewGame);
  modeSelectEl.addEventListener('change', handleModeChange);

  promoModalEl.addEventListener('click', (e) => {
    if (e.target === promoModalEl) {
      closePromotionModal();
      clearSelection();
      render();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dragState) {
        finishDrag();
        clearSelection();
        render();
      } else if (pendingPromotion) {
        closePromotionModal();
        clearSelection();
        render();
      } else if (selected) {
        clearSelection();
        render();
      }
    }
  });

  window.addEventListener('blur', () => {
    if (dragState) {
      finishDrag();
      render();
    }
  });

  // Boot
  buildBoardDOM();
  render();
})();
