
export enum Player {
  Sente = 'sente', // Black, first player
  Gote = 'gote',   // White, second player
}

export enum PieceType {
  King = 'K',
  Rook = 'R',
  Bishop = 'B',
  Gold = 'G',
  Silver = 'S',
  Knight = 'N',
  Lance = 'L',
  Pawn = 'P',
  PromotedRook = '+R',
  PromotedBishop = '+B',
  PromotedSilver = '+S',
  PromotedKnight = '+N',
  PromotedLance = '+L',
  PromotedPawn = '+P',
}

export type UnpromotedPieceType =
  | PieceType.King
  | PieceType.Rook
  | PieceType.Bishop
  | PieceType.Gold
  | PieceType.Silver
  | PieceType.Knight
  | PieceType.Lance
  | PieceType.Pawn;

export interface Piece {
  type: PieceType;
  player: Player;
}

export type Square = Piece | null;

export type Board = Square[][];

export type CapturedPieces = {
  [key in UnpromotedPieceType]?: number;
};

export interface GameState {
  board: Board;
  currentPlayer: Player;
  capturedBySente: CapturedPieces;
  capturedByGote: CapturedPieces;
  moveHistory: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  winner: Player | null;
  moveNumber: number;
}

export type Position = { row: number; col: number };

export interface PieceMove {
  from: Position;
  to: Position;
  promotion: boolean;
}

export interface PieceDrop {
  pieceType: UnpromotedPieceType;
  to: Position;
}

export type Move = PieceMove | PieceDrop;

export function isPieceMove(move: Move): move is PieceMove {
  return (move as PieceMove).from !== undefined;
}

export function isPieceDrop(move: Move): move is PieceDrop {
  return (move as PieceDrop).pieceType !== undefined;
}
