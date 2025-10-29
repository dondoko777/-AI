
import React from 'react';
import { Board, Position } from '../types';
import Piece from './Piece';

interface ShogiBoardProps {
  board: Board;
  onSquareClick: (row: number, col: number) => void;
  selectedSquare: Position | null;
  lastMove: { from: Position; to: Position } | null;
}

const ShogiBoard: React.FC<ShogiBoardProps> = ({ board, onSquareClick, selectedSquare, lastMove }) => {
  return (
    <div className="aspect-square w-full max-w-lg lg:max-w-xl mx-auto grid grid-cols-9 grid-rows-9 bg-amber-400 border-4 border-amber-600 shadow-2xl">
      {board.map((row, rowIndex) =>
        row.map((square, colIndex) => {
          const isSelected = selectedSquare?.row === rowIndex && selectedSquare?.col === colIndex;
          const isLastMoveFrom = lastMove?.from.row === rowIndex && lastMove?.from.col === colIndex;
          const isLastMoveTo = lastMove?.to.row === rowIndex && lastMove?.to.col === colIndex;

          const squareClass = `
            flex items-center justify-center 
            border border-amber-600 
            bg-amber-200
            transition-all duration-200
            relative
            ${isSelected ? 'bg-yellow-400 ring-2 ring-blue-500 z-10' : ''}
            ${isLastMoveFrom ? 'bg-yellow-400/50' : ''}
            ${isLastMoveTo ? 'bg-yellow-400/80' : ''}
          `;

          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={squareClass}
              onClick={() => onSquareClick(rowIndex, colIndex)}
            >
              <div className="absolute text-amber-600/50 font-mono text-xs top-0 left-0.5">{9 - colIndex}{'abcdefghi'[rowIndex]}</div>
              {square && <Piece piece={square} />}
            </div>
          );
        })
      )}
    </div>
  );
};

export default ShogiBoard;
