
import React from 'react';
import { Card } from '../lib/poker';
import { cn } from '../lib/utils';
import { SuitIcon } from './SuitIcon';

interface PlayingCardProps {
  card?: Card;
  isSelected?: boolean;
  isBack?: boolean;
  onClick?: () => void;
  className?: string;
  scale?: number;
}

const RankPips: React.FC<{ rank: number; suit: string }> = ({ rank, suit }) => {
  const pipCount = rank <= 10 ? rank : (rank === 14 ? 1 : (rank === 15 ? 2 : 0));
  
  const getPips = (count: number) => {
    const pips: { t: number; l: number; i?: boolean }[] = [];
    const colL = 25;
    const colC = 50;
    const colR = 75;
    
    const row1 = 15;
    const row2 = 30;
    const row3 = 50;
    const row4 = 70;
    const row5 = 85;

    switch (count) {
      case 1:
        pips.push({ t: 50, l: 50 });
        break;
      case 2:
        pips.push({ t: row1, l: colC });
        pips.push({ t: row5, l: colC, i: true });
        break;
      case 3:
        pips.push({ t: row1, l: colC });
        pips.push({ t: row3, l: colC });
        pips.push({ t: row5, l: colC, i: true });
        break;
      case 4:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 5:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: row3, l: colC });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 6:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: row3, l: colL });
        pips.push({ t: row3, l: colR });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 7:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: 32, l: colC });
        pips.push({ t: row3, l: colL });
        pips.push({ t: row3, l: colR });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 8:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: 32, l: colC });
        pips.push({ t: row3, l: colL });
        pips.push({ t: row3, l: colR });
        pips.push({ t: 68, l: colC, i: true });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 9:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: 33, l: colL });
        pips.push({ t: 33, l: colR });
        pips.push({ t: row3, l: colC });
        pips.push({ t: 67, l: colL, i: true });
        pips.push({ t: 67, l: colR, i: true });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
      case 10:
        pips.push({ t: row1, l: colL });
        pips.push({ t: row1, l: colR });
        pips.push({ t: 25, l: colC });
        pips.push({ t: 37, l: colL });
        pips.push({ t: 37, l: colR });
        pips.push({ t: 63, l: colL, i: true });
        pips.push({ t: 63, l: colR, i: true });
        pips.push({ t: 75, l: colC, i: true });
        pips.push({ t: row5, l: colL, i: true });
        pips.push({ t: row5, l: colR, i: true });
        break;
    }
    return pips;
  };

  const pips = getPips(pipCount);
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const colorClass = isRed ? 'text-red-600' : 'text-gray-900';

  return (
    <div className="absolute inset-8 w-[calc(100%-4rem)] h-[calc(100%-4rem)] pointer-events-none">
      {pips.map((p, i) => (
        <div 
          key={i}
          className={cn("absolute transform -translate-x-1/2 -translate-y-1/2", colorClass)}
          style={{ 
            top: `${p.t}%`, 
            left: `${p.l}%`, 
            transform: `translate(-50%, -50%) ${p.i ? 'rotate(180deg)' : ''}` 
          }}
        >
           <div className="w-4 h-4 sm:w-5 sm:h-5">
              <SuitIcon suit={suit} />
           </div>
        </div>
      ))}
    </div>
  );
};

const FaceCard: React.FC<{ rank: number; suit: string }> = ({ rank, suit }) => {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const colorClass = isRed ? 'text-red-600' : 'text-gray-900';
  // Simple representation for J, Q, K
  // Maybe a border box with the letter in center?
  // Or a large Suit icon?
  // User requested "人物插画". Since we don't have images, we can use a large centered Emoji or just the letter with decoration.
  // Using Emoji for now as placeholder for illustration.
  const emoji = rank === 11 ? '💂' : (rank === 12 ? '👸' : '🤴'); // J=Guard, Q=Queen, K=King
  
  return (
    <div className={cn("absolute inset-6 border-2 border-opacity-20 rounded flex items-center justify-center", colorClass, 
        rank === 11 ? "border-blue-500" : (rank === 12 ? "border-red-500" : "border-yellow-600")
    )}>
       <div className="text-6xl sm:text-7xl opacity-90 filter drop-shadow-sm">{emoji}</div>
       {/* Corner decorations */}
       <div className="absolute top-1 left-1 opacity-50"><SuitIcon suit={suit} className="w-4 h-4" /></div>
       <div className="absolute bottom-1 right-1 opacity-50 rotate-180"><SuitIcon suit={suit} className="w-4 h-4" /></div>
    </div>
  );
};

export const PlayingCard: React.FC<PlayingCardProps> = ({ 
  card, 
  isSelected, 
  isBack, 
  onClick, 
  className,
  scale = 1
}) => {
  const BASE_WIDTH = 100;
  const BASE_HEIGHT = 140;

  // Outer container: Layout & Interaction
  // Removed inline transform to allow className transforms (hover effects) to work
  const outerStyle: React.CSSProperties = {
    width: `${BASE_WIDTH * scale}px`,
    height: `${BASE_HEIGHT * scale}px`,
    marginTop: isSelected ? `${-20 * scale}px` : '0', 
    transition: 'margin-top 0.2s',
    position: 'relative',
  };

  // Inner container: Visuals & Scaling
  // Fixed size content scaled down/up
  const innerStyle: React.CSSProperties = {
    width: `${BASE_WIDTH}px`,
    height: `${BASE_HEIGHT}px`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    position: 'absolute',
    top: 0,
    left: 0,
  };

  if (isBack) {
    return (
      <div 
        className={cn("select-none", className)}
        style={outerStyle}
        onClick={onClick}
      >
        <div 
            style={innerStyle}
            className="bg-blue-700 border-2 border-white rounded-[6px] shadow-sm relative overflow-hidden"
        >
            <div className="w-full h-full opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-300 via-blue-600 to-blue-800"></div>
            <div className="absolute inset-2 border border-white/30 rounded-[4px]"></div>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds' || (card.suit === 'joker' && card.label === '大王');
  const isJoker = card.suit === 'joker';
  const textColor = isRed ? 'text-red-600' : 'text-gray-900';
  
  let displayLabel = card.label;
  if (card.rank === 14) displayLabel = 'A';
  if (card.rank === 15) displayLabel = '2';

  return (
    <div 
      className={cn("select-none cursor-pointer", className)}
      style={outerStyle}
      onClick={onClick}
    >
      <div 
        style={innerStyle}
        className={cn(
          "bg-white border rounded-[6px] relative overflow-hidden hover:brightness-95",
          isSelected ? "border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]" : "border-gray-300 shadow-sm"
        )}
      >
          {/* Top Left Corner */}
          <div className="absolute top-0.5 left-0.5 flex flex-col items-center w-5">
            <span className={cn("font-bold font-serif leading-none", textColor, isJoker ? "writing-vertical text-xs my-0.5" : (displayLabel === '10' ? "text-lg" : "text-xl"))}>
              {isJoker ? (card.label === '大王' ? '大' : '小') : displayLabel}
            </span>
            {!isJoker && (
              <div className="w-3 h-3">
                  <SuitIcon suit={card.suit} />
              </div>
            )}
          </div>

          {/* Bottom Right Corner (Rotated) */}
          <div className="absolute bottom-0.5 right-0.5 flex flex-col items-center rotate-180 w-5">
            <span className={cn("font-bold font-serif leading-none", textColor, isJoker ? "writing-vertical text-xs my-0.5" : (displayLabel === '10' ? "text-lg" : "text-xl"))}>
              {isJoker ? (card.label === '大王' ? '王' : '王') : displayLabel}
            </span>
            {!isJoker && (
              <div className="w-3 h-3">
                  <SuitIcon suit={card.suit} />
              </div>
            )}
          </div>

          {/* Central Area */}
          {isJoker ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className={cn("text-3xl font-serif writing-vertical font-bold opacity-20", 
                  card.label === '大王' ? 'text-red-600' : 'text-gray-500'
              )}>
                  JOKER
              </span>
              <div className="absolute text-5xl">
                  {card.label === '大王' ? '🃏' : '🃏'}
              </div>
            </div>
          ) : (card.rank >= 11 && card.rank <= 13) ? (
            <FaceCard rank={card.rank} suit={card.suit} />
          ) : (
            <RankPips rank={card.rank} suit={card.suit} />
          )}
      </div>
    </div>
  );
};
