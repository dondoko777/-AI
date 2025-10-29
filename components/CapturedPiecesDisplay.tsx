
import React from 'react';
import { CapturedPieces, Player, UnpromotedPieceType } from '../types';
import { PIECE_CHAR_MAP } from '../constants';

interface CapturedPiecesDisplayProps {
  pieces: CapturedPieces;
  player: Player;
  onPieceSelect: (pieceType: UnpromotedPieceType) => void;
  isPlayerTurn: boolean;
  isFlipped: boolean;
}

const CapturedPiecesDisplay: React.FC<CapturedPiecesDisplayProps> = ({ pieces, player, onPieceSelect, isPlayerTurn, isFlipped }) => {
  const sortedPieces = (Object.keys(pieces) as UnpromotedPieceType[]).sort();

  return (
    <div className={`bg-gray-800 p-2 rounded-lg h-full transition-all duration-300 ${isPlayerTurn ? 'shadow-lg shadow-yellow-400/30 ring-2 ring-yellow-400' : 'opacity-70'}`}>
      <h3 className={`text-sm font-bold mb-2 text-center ${isFlipped ? 'transform rotate-180' : ''}`}>
        {player === 'sente' ? 'Player' : 'AI'} Hand
      </h3>
      <div className={`flex flex-wrap gap-1 justify-center ${isFlipped ? 'transform rotate-180' : ''}`}>
        {sortedPieces.map((pieceType) => {
          const count = pieces[pieceType];
          if (!count || count === 0) return null;
          
          return (
            <button
              key={pieceType}
              onClick={() => onPieceSelect(pieceType)}
              disabled={!isPlayerTurn}
              className="bg-amber-200 text-gray-900 rounded-md px-1.5 py-0.5 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 hover:bg-amber-300 transition-colors"
            >
              <span className="font-bold text-lg">{PIECE_CHAR_MAP[pieceType]}</span>
              {count > 1 && <span className="text-xs font-mono">{count}</span>}
            </button>
          );
        })}
        {sortedPieces.length === 0 && <span className="text-xs text-gray-400 italic">Empty</span>}
      </div>
    </div>
  );
};

export default CapturedPiecesDisplay;
