
import React from 'react';
import { Piece as PieceProps } from '../types';
import { PIECE_CHAR_MAP } from '../constants';

const Piece: React.FC<{ piece: PieceProps }> = ({ piece }) => {
  const isPromoted = piece.type.startsWith('+');
  const isGote = piece.player === 'gote';

  const pieceClass = `
    w-full h-full flex items-center justify-center 
    font-bold text-gray-900 text-lg md:text-xl
    select-none cursor-pointer
    transition-transform duration-200
    ${isGote ? 'transform rotate-180' : ''}
    ${isPromoted ? 'text-red-500' : 'text-gray-800'}
  `;

  return (
    <div className={pieceClass}>
      <span>{PIECE_CHAR_MAP[piece.type]}</span>
    </div>
  );
};

export default Piece;
