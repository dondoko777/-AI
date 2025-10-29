import { GameState, Piece, Player, UnpromotedPieceType, Move, isPieceMove, isPieceDrop, Position, PieceType } from '../types';

// FIX: Use PieceType enum members instead of string literals to satisfy the UnpromotedPieceType type.
const SFEN_PIECE_MAP: { [key: string]: { type: UnpromotedPieceType; promoted: boolean } } = {
  'K': { type: PieceType.King, promoted: false }, 'R': { type: PieceType.Rook, promoted: false }, 'B': { type: PieceType.Bishop, promoted: false },
  'G': { type: PieceType.Gold, promoted: false }, 'S': { type: PieceType.Silver, promoted: false }, 'N': { type: PieceType.Knight, promoted: false },
  'L': { type: PieceType.Lance, promoted: false }, 'P': { type: PieceType.Pawn, promoted: false },
  '+R': { type: PieceType.Rook, promoted: true }, '+B': { type: PieceType.Bishop, promoted: true }, '+S': { type: PieceType.Silver, promoted: true },
  '+N': { type: PieceType.Knight, promoted: true }, '+L': { type: PieceType.Lance, promoted: true }, '+P': { type: PieceType.Pawn, promoted: true },
};

export function gameStateToSfen(gameState: GameState): string {
  let sfen = '';

  // 1. Board state
  for (let row = 0; row < 9; row++) {
    let emptyCount = 0;
    for (let col = 0; col < 9; col++) {
      const piece = gameState.board[row][col];
      if (piece) {
        if (emptyCount > 0) {
          sfen += emptyCount;
          emptyCount = 0;
        }
        let pieceChar = Object.entries(SFEN_PIECE_MAP).find(
          ([, val]) => val.type === piece.type.replace('+', '') && val.promoted === piece.type.startsWith('+')
        )?.[0] as string;

        if (piece.player === Player.Gote) {
          pieceChar = pieceChar.toLowerCase();
        }
        sfen += pieceChar;
      } else {
        emptyCount++;
      }
    }
    if (emptyCount > 0) {
      sfen += emptyCount;
    }
    if (row < 8) {
      sfen += '/';
    }
  }

  // 2. Current player
  sfen += gameState.currentPlayer === Player.Sente ? ' b' : ' w';

  // 3. Captured pieces
  let capturedStr = '';
  for (const pieceType of ['R', 'B', 'G', 'S', 'N', 'L', 'P'] as UnpromotedPieceType[]) {
      const senteCount = gameState.capturedBySente[pieceType] || 0;
      if (senteCount > 1) capturedStr += senteCount;
      if (senteCount > 0) capturedStr += pieceType;
      
      const goteCount = gameState.capturedByGote[pieceType] || 0;
      if (goteCount > 1) capturedStr += goteCount;
      if (goteCount > 0) capturedStr += pieceType.toLowerCase();
  }
  sfen += ` ${capturedStr || '-'}`;

  // 4. Move number
  sfen += ` ${gameState.moveNumber}`;

  return sfen;
}

export function usiToMove(usi: string, board: GameState['board']): Move {
  if (usi.includes('*')) {
    // Drop move: e.g., P*5e
    const [pieceChar, pos] = usi.split('*');
    const pieceType = pieceChar.toUpperCase() as UnpromotedPieceType;
    const to = usiPosToPosition(pos);
    return { pieceType, to };
  } else {
    // Piece move: e.g., 7g7f or 2b7h+
    const from = usiPosToPosition(usi.substring(0, 2));
    const to = usiPosToPosition(usi.substring(2, 4));
    const promotion = usi.length === 5 && usi[4] === '+';
    return { from, to, promotion };
  }
}

function usiPosToPosition(usiPos: string): Position {
    const col = 9 - parseInt(usiPos[0]);
    const row = 'abcdefghi'.indexOf(usiPos[1]);
    return { row, col };
}
