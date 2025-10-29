
import React, { useState, useEffect, useCallback } from 'react';
import {
  GameState, Player, Position, PieceType, UnpromotedPieceType, Move,
  isPieceMove, isPieceDrop, Piece, Board
} from './types';
import { INITIAL_GAME_STATE } from './constants';
import { getAIMove } from './services/geminiService';
import ShogiBoard from './components/ShogiBoard';
import CapturedPiecesDisplay from './components/CapturedPiecesDisplay';

// A simple game logic utility, as full shogi rules are too complex for a single file.
// This handles basic move application. Validation is offloaded to the user/AI.
const ShogiLogic = {
  applyMove: (gameState: GameState, move: Move): GameState => {
    const newGameState = JSON.parse(JSON.stringify(gameState));
    let capturedPiece: UnpromotedPieceType | null = null;

    if (isPieceMove(move)) {
      const piece = newGameState.board[move.from.row][move.from.col];
      if (!piece) return gameState;

      const targetSquare = newGameState.board[move.to.row][move.to.col];
      if (targetSquare) {
        capturedPiece = targetSquare.type.replace('+', '') as UnpromotedPieceType;
      }

      newGameState.board[move.to.row][move.to.col] = piece;
      newGameState.board[move.from.row][move.from.col] = null;

      // Handle promotion
      if (move.promotion) {
        const promotedType = ('+' + piece.type) as PieceType;
        newGameState.board[move.to.row][move.to.col]!.type = promotedType;
      }
    } else if (isPieceDrop(move)) {
      const pieceToDrop: Piece = { type: move.pieceType, player: newGameState.currentPlayer };
      newGameState.board[move.to.row][move.to.col] = pieceToDrop;
      
      const capturedStore = newGameState.currentPlayer === Player.Sente ? newGameState.capturedBySente : newGameState.capturedByGote;
      capturedStore[move.pieceType] = (capturedStore[move.pieceType] || 0) - 1;
    }

    if (capturedPiece) {
      const capturedStore = newGameState.currentPlayer === Player.Sente ? newGameState.capturedBySente : newGameState.capturedByGote;
      capturedStore[capturedPiece] = (capturedStore[capturedPiece] || 0) + 1;
    }
    
    newGameState.moveHistory.push(move);
    newGameState.currentPlayer = newGameState.currentPlayer === Player.Sente ? Player.Gote : Player.Sente;
    if (newGameState.currentPlayer === Player.Sente) {
      newGameState.moveNumber++;
    }

    return newGameState;
  }
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null);
  const [selectedDropPiece, setSelectedDropPiece] = useState<UnpromotedPieceType | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Welcome to Shogi AI Arena!");

  const lastMove = gameState.moveHistory.length > 0 ? gameState.moveHistory[gameState.moveHistory.length - 1] : null;
  const lastMovePositions = lastMove && isPieceMove(lastMove) ? { from: lastMove.from, to: lastMove.to } : null;

  const handleNewGame = () => {
    setGameState(INITIAL_GAME_STATE);
    setSelectedSquare(null);
    setSelectedDropPiece(null);
    setIsAiThinking(false);
    setStatusMessage("New game started. Your turn!");
  };

  const triggerAiMove = useCallback(async (currentState: GameState) => {
    setIsAiThinking(true);
    setStatusMessage("AI is thinking...");
    const aiResponse = await getAIMove(currentState);

    if (aiResponse) {
      const { move, isCheck, isCheckmate, winner } = aiResponse;
      const newState = ShogiLogic.applyMove(currentState, move);
      
      newState.isCheck = isCheck;
      newState.isCheckmate = isCheckmate;
      newState.winner = winner;
      
      setGameState(newState);

      if (isCheckmate) {
        setStatusMessage(`Checkmate! ${winner === 'gote' ? 'AI' : 'Player'} wins!`);
      } else if (isCheck) {
        setStatusMessage("Check! Your turn.");
      } else {
        setStatusMessage("Your turn.");
      }
    } else {
      setStatusMessage("AI failed to move. Your turn.");
    }
    setIsAiThinking(false);
  }, []);
  
  useEffect(() => {
    if (gameState.currentPlayer === Player.Gote && !gameState.winner) {
      const timer = setTimeout(() => triggerAiMove(gameState), 500);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.currentPlayer, gameState.winner, triggerAiMove]);

  const handleSquareClick = (row: number, col: number) => {
    if (gameState.currentPlayer !== Player.Sente || isAiThinking || gameState.winner) return;

    if (selectedDropPiece) {
      // Logic for dropping a piece
      const move: Move = { pieceType: selectedDropPiece, to: { row, col } };
      // Simple validation: check if square is empty
      if (gameState.board[row][col] === null) {
        const newState = ShogiLogic.applyMove(gameState, move);
        setGameState(newState);
        setSelectedDropPiece(null);
      } else {
        setStatusMessage("Cannot drop on an occupied square.");
      }
    } else if (selectedSquare) {
      // Logic for moving a piece
      const piece = gameState.board[selectedSquare.row][selectedSquare.col];
      if (!piece) return;
      
      const isPromotionZone = (piece.player === Player.Sente && row <= 2) || (piece.player === Player.Gote && row >= 6);
      const canPromote = piece.type !== PieceType.King && piece.type !== PieceType.Gold && !piece.type.startsWith('+');
      
      let promotion = false;
      if (canPromote && isPromotionZone) {
        if(window.confirm("Promote this piece?")) {
          promotion = true;
        }
      }

      const move: Move = { from: selectedSquare, to: { row, col }, promotion };
      const newState = ShogiLogic.applyMove(gameState, move);
      setGameState(newState);
      setSelectedSquare(null);
    } else {
      // Logic for selecting a piece
      const piece = gameState.board[row][col];
      if (piece && piece.player === Player.Sente) {
        setSelectedSquare({ row, col });
        setStatusMessage("Piece selected. Choose destination.");
      }
    }
  };

  const handleDropPieceSelect = (pieceType: UnpromotedPieceType) => {
    if (gameState.currentPlayer !== Player.Sente || isAiThinking) return;
    setSelectedSquare(null);
    setSelectedDropPiece(pieceType);
    setStatusMessage(`Selected ${pieceType} to drop. Choose a square.`);
  };


  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 md:p-8">
      <header className="w-full max-w-5xl text-center mb-4">
        <h1 className="text-3xl md:text-4xl font-bold text-amber-300">将棋 AI 対戦</h1>
        <p className="text-gray-400">Shogi AI Arena</p>
      </header>
      
      <main className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-4">
        <div className="w-full lg:w-1/5 order-2 lg:order-1">
          <CapturedPiecesDisplay
            pieces={gameState.capturedByGote}
            player={Player.Gote}
            onPieceSelect={() => {}} // AI doesn't use UI
            isPlayerTurn={gameState.currentPlayer === Player.Gote}
            isFlipped={true}
          />
        </div>

        <div className="w-full lg:w-3/5 order-1 lg:order-2 flex flex-col items-center">
           <div className="w-full bg-gray-800 rounded-t-lg p-2 text-center">
            <p className={`font-bold text-lg transition-colors duration-300 ${isAiThinking ? 'text-blue-400 animate-pulse' : 'text-yellow-300'}`}>
              {statusMessage}
            </p>
           </div>
          <ShogiBoard 
            board={gameState.board}
            onSquareClick={handleSquareClick}
            selectedSquare={selectedSquare}
            lastMove={lastMovePositions}
          />
          <div className="w-full bg-gray-800 rounded-b-lg p-2 flex justify-center">
             <button onClick={handleNewGame} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105">
               New Game
             </button>
           </div>
        </div>

        <div className="w-full lg:w-1/5 order-3 lg:order-3">
          <CapturedPiecesDisplay
            pieces={gameState.capturedBySente}
            player={Player.Sente}
            onPieceSelect={handleDropPieceSelect}
            isPlayerTurn={gameState.currentPlayer === Player.Sente}
            isFlipped={false}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
