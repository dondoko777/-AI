
import { PieceType, Player, Board, GameState } from './types';

const { Sente, Gote } = Player;
const { Lance, Knight, Silver, Gold, King, Bishop, Rook, Pawn } = PieceType;

const INITIAL_BOARD: Board = [
  [{type: Lance, player: Gote}, {type: Knight, player: Gote}, {type: Silver, player: Gote}, {type: Gold, player: Gote}, {type: King, player: Gote}, {type: Gold, player: Gote}, {type: Silver, player: Gote}, {type: Knight, player: Gote}, {type: Lance, player: Gote}],
  [null, {type: Rook, player: Gote}, null, null, null, null, null, {type: Bishop, player: Gote}, null],
  [{type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}, {type: Pawn, player: Gote}],
  [null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null],
  [{type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}, {type: Pawn, player: Sente}],
  [null, {type: Bishop, player: Sente}, null, null, null, null, null, {type: Rook, player: Sente}, null],
  [{type: Lance, player: Sente}, {type: Knight, player: Sente}, {type: Silver, player: Sente}, {type: Gold, player: Sente}, {type: King, player: Sente}, {type: Gold, player: Sente}, {type: Silver, player: Sente}, {type: Knight, player: Sente}, {type: Lance, player: Sente}],
];

export const INITIAL_GAME_STATE: GameState = {
  board: JSON.parse(JSON.stringify(INITIAL_BOARD)), // Deep copy
  currentPlayer: Player.Sente,
  capturedBySente: {},
  capturedByGote: {},
  moveHistory: [],
  isCheck: false,
  isCheckmate: false,
  winner: null,
  moveNumber: 1,
};

export const PIECE_CHAR_MAP: Record<PieceType, string> = {
  [PieceType.King]: '玉',
  [PieceType.Rook]: '飛',
  [PieceType.Bishop]: '角',
  [PieceType.Gold]: '金',
  [PieceType.Silver]: '銀',
  [PieceType.Knight]: '桂',
  [PieceType.Lance]: '香',
  [PieceType.Pawn]: '歩',
  [PieceType.PromotedRook]: '竜',
  [PieceType.PromotedBishop]: '馬',
  [PieceType.PromotedSilver]: '成銀',
  [PieceType.PromotedKnight]: '成桂',
  [PieceType.PromotedLance]: '成香',
  [PieceType.PromotedPawn]: 'と',
};
