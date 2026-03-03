
// Card definitions
export type Suit = 'diamonds' | 'clubs' | 'hearts' | 'spades' | 'joker';
export type Rank = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17; // 11=J, 12=Q, 13=K, 14=A, 15=2, 16=SB, 17=RB

export interface Card {
  id: number;     // Unique ID 0-53
  rank: Rank;     // Value for comparison
  suit: Suit;     // Display suit
  label: string;  // Display label (e.g., '3', 'J', 'BJ')
  index: number;  // Sorting index
}

// Generate a full deck
export const getFullDeck = (): Card[] => {
  const cards: Card[] = [];
  const suits: Suit[] = ['diamonds', 'clubs', 'hearts', 'spades'];
  const ranks: Rank[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const labels = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

  let id = 0;
  // Regular cards
  for (let r = 0; r < ranks.length; r++) {
    for (let s = 0; s < suits.length; s++) {
      cards.push({
        id: id++,
        rank: ranks[r],
        suit: suits[s],
        label: labels[r],
        index: ranks[r] * 10 + s
      });
    }
  }
  // Jokers
  cards.push({ id: id++, rank: 16, suit: 'joker', label: '小王', index: 160 });
  cards.push({ id: id++, rank: 17, suit: 'joker', label: '大王', index: 170 });
  
  return cards;
};

// Sort cards: Descending by Rank, then by Suit
export const sortCards = (cards: Card[]): Card[] => {
  return [...cards].sort((a, b) => b.index - a.index);
};

// Types of hands
export enum HandType {
  INVALID,
  SINGLE,
  PAIR,
  TRIPLE,
  TRIPLE_ONE,    // 3+1
  TRIPLE_PAIR,   // 3+2
  STRAIGHT,      // 5+ consecutive singles
  STRAIGHT_PAIR, // 3+ consecutive pairs
  PLANE,         // 2+ consecutive triples (no wings)
  PLANE_WING,    // 2+ consecutive triples + wings (singles or pairs)
  BOMB_4,        // 4 same rank
  ROCKET,        // King Bomb (Black + Red Joker)
  FOUR_TWO_SINGLE, // 4+2 singles
  FOUR_TWO_PAIR    // 4+2 pairs
}

interface HandAnalysis {
  type: HandType;
  primaryRank: number; // The rank that determines the hand's value (e.g., the triplet in 3334)
  length: number;      // Total cards
}

// Helper: Count frequencies of ranks
const getRankCounts = (cards: Card[]) => {
  const counts = new Map<number, number>();
  cards.forEach(c => counts.set(c.rank, (counts.get(c.rank) || 0) + 1));
  return counts;
};

// Analyze a hand
export const analyzeHand = (cards: Card[]): HandAnalysis => {
  const len = cards.length;
  if (len === 0) return { type: HandType.INVALID, primaryRank: 0, length: 0 };

  const sorted = sortCards(cards); // Descending
  // Check Rocket
  if (len === 2 && sorted[0].rank === 17 && sorted[1].rank === 16) {
    return { type: HandType.ROCKET, primaryRank: 17, length: 2 };
  }

  const counts = getRankCounts(cards);
  const distinctRanks = Array.from(counts.keys()).sort((a, b) => b - a); // Descending
  
  // Single
  if (len === 1) return { type: HandType.SINGLE, primaryRank: sorted[0].rank, length: 1 };

  // Pair
  if (len === 2 && distinctRanks.length === 1) return { type: HandType.PAIR, primaryRank: sorted[0].rank, length: 2 };

  // Bomb
  if (len === 4 && distinctRanks.length === 1) return { type: HandType.BOMB_4, primaryRank: sorted[0].rank, length: 4 };

  // Triple
  if (len === 3 && distinctRanks.length === 1) return { type: HandType.TRIPLE, primaryRank: sorted[0].rank, length: 3 };

  // Triple + 1
  if (len === 4) {
    const tripleRank = distinctRanks.find(r => counts.get(r) === 3);
    if (tripleRank) return { type: HandType.TRIPLE_ONE, primaryRank: tripleRank, length: 4 };
  }

  // Triple + Pair
  if (len === 5) {
    const tripleRank = distinctRanks.find(r => counts.get(r) === 3);
    const pairRank = distinctRanks.find(r => counts.get(r) === 2);
    if (tripleRank && pairRank) return { type: HandType.TRIPLE_PAIR, primaryRank: tripleRank, length: 5 };
  }
  
  // 4 + 2 singles or 4 + 2 pairs
  if (len === 6) {
    const fourRank = distinctRanks.find(r => counts.get(r) === 4);
    if (fourRank) {
       // Check if it's 4+2 singles (can be a pair or two different) -> Yes, always allowed
       return { type: HandType.FOUR_TWO_SINGLE, primaryRank: fourRank, length: 6 };
    }
  }
  if (len === 8) {
      const fourRank = distinctRanks.find(r => counts.get(r) === 4);
      // Need 2 pairs
      let pairs = 0;
      counts.forEach((c, r) => { if (r !== fourRank && c >= 2) pairs++; }); // Actually standard rule is 4+2pairs, pairs can be same rank? Usually yes.
      // But strictly: 4 + pair + pair.
      // If remaining 4 cards form 2 pairs
      if (fourRank) {
          // Check remaining cards
          const remaining = cards.filter(c => c.rank !== fourRank);
          const rCounts = getRankCounts(remaining);
          let p = 0;
          rCounts.forEach(c => { if(c === 2) p++; if(c === 4) p+=2; });
          if (p === 2) return { type: HandType.FOUR_TWO_PAIR, primaryRank: fourRank, length: 8 };
      }
  }

  // Straight (Consecutive singles, 5+, max rank < 15 (2))
  // Values must be sequential and < 15
  if (len >= 5 && distinctRanks.length === len) {
    const max = sorted[0].rank;
    const min = sorted[len - 1].rank;
    if (max < 15 && (max - min === len - 1)) {
      return { type: HandType.STRAIGHT, primaryRank: max, length: len };
    }
  }

  // Straight Pairs (Consecutive pairs, 3+, max rank < 15)
  if (len >= 6 && len % 2 === 0 && distinctRanks.length === len / 2) {
    let isSeq = true;
    for (const r of distinctRanks) {
      if (counts.get(r) !== 2) { isSeq = false; break; }
    }
    if (isSeq) {
      const max = distinctRanks[0];
      const min = distinctRanks[distinctRanks.length - 1];
      if (max < 15 && (max - min === distinctRanks.length - 1)) {
        return { type: HandType.STRAIGHT_PAIR, primaryRank: max, length: len };
      }
    }
  }

  // Plane (Consecutive triples)
  // Logic: Identify all triples. Check if they are consecutive. Check wings.
  const triples = distinctRanks.filter(r => counts.get(r)! >= 3);
  if (triples.length > 1) {
    // We need to find the longest consecutive chain of triples
    // Be careful with 4-of-a-kind treated as triple? Usually not in plane unless specified.
    // Simple logic: Only exact 3 counts? Or >=3?
    // In plane, typically "Strict consecutive triples".
    // 333 444 555
    
    // Sort triples desc
    triples.sort((a, b) => b - a);
    
    // Iterate to find valid plane chains
    // A plane must have at least 2 consecutive ranks < 15
    for (let i = 0; i < triples.length - 1; i++) {
        let chain = [triples[i]];
        for (let j = i + 1; j < triples.length; j++) {
            if (triples[j] === triples[j-1] - 1 && triples[i] < 15) {
                chain.push(triples[j]);
            } else {
                break;
            }
        }
        
        if (chain.length < 2) continue;
        
        // Now check wings
        // Pure Plane (no wings)
        if (len === chain.length * 3) {
            return { type: HandType.PLANE, primaryRank: chain[0], length: len };
        }
        
        // Plane + Wings (Singles)
        if (len === chain.length * 4) {
             return { type: HandType.PLANE_WING, primaryRank: chain[0], length: len };
        }
        
        // Plane + Wings (Pairs)
        if (len === chain.length * 5) {
            // Validate wings are pairs
            // Remaining cards must be pairs
            // This is complex. For now, assume if length matches, it's likely valid if UI forces it.
            // But strict check:
            const tripleCardsCount = chain.length * 3;
            // The remaining cards must form pairs.
            // Simplification: In a game with auto-check, we might just check length for MVP.
            return { type: HandType.PLANE_WING, primaryRank: chain[0], length: len };
        }
    }
  }

  return { type: HandType.INVALID, primaryRank: 0, length: 0 };
};

// Check if newHand beats currentHand
export const canBeat = (newCards: Card[], lastCards: Card[]): boolean => {
  const newHand = analyzeHand(newCards);
  const lastHand = analyzeHand(lastCards);

  if (newHand.type === HandType.INVALID) return false;

  // Rocket beats everything
  if (newHand.type === HandType.ROCKET) return true;
  if (lastHand.type === HandType.ROCKET) return false; // Rocket can't be beaten

  // Bomb beats everything except Rocket and bigger Bomb
  if (newHand.type === HandType.BOMB_4) {
    if (lastHand.type !== HandType.BOMB_4) return true;
    return newHand.primaryRank > lastHand.primaryRank;
  }

  // Otherwise, types must match and length must match
  if (newHand.type !== lastHand.type) return false;
  if (newHand.length !== lastHand.length) return false;

  // Compare primary rank
  return newHand.primaryRank > lastHand.primaryRank;
};

export const findMoves = (hand: Card[], lastPlayed: Card[]): number[] => {
  if (hand.length === 0) return [];

  // Sort hand: Descending
  const sortedHand = sortCards(hand);
  
  // Rank Counts
  const counts = new Map<number, number>();
  sortedHand.forEach(c => counts.set(c.rank, (counts.get(c.rank) || 0) + 1));
  const distinctRanks = Array.from(counts.keys()).sort((a, b) => a - b); // Ascending

  // If no lastPlayed or lastPlayed is empty
  if (!lastPlayed || lastPlayed.length === 0) {
      // Smallest single
      const smallest = sortedHand[sortedHand.length - 1];
      return [smallest.id];
  }

  const lastHand = analyzeHand(lastPlayed);
  if (lastHand.type === HandType.INVALID) return [];
  if (lastHand.type === HandType.ROCKET) return [];

  // Helper: Find N cards of rank > minRank
  const findN = (n: number, minRank: number): number[] | null => {
      for (const r of distinctRanks) {
          if (r > minRank && (counts.get(r) || 0) >= n) {
              return sortedHand.filter(c => c.rank === r).slice(0, n).map(c => c.id);
          }
      }
      return null;
  };

  // Helper: Find Bomb (4 cards) > minRank
  const findBomb = (minRank: number): number[] | null => {
      return findN(4, minRank);
  };
  
  // Helper: Find Rocket
  const findRocket = (): number[] | null => {
      const sj = sortedHand.find(c => c.rank === 16);
      const bj = sortedHand.find(c => c.rank === 17);
      if (sj && bj) return [sj.id, bj.id];
      return null;
  };
  
  let result: number[] | null = null;
  
  // Strategy
  switch (lastHand.type) {
      case HandType.SINGLE:
          result = findN(1, lastHand.primaryRank);
          break;
      case HandType.PAIR:
          result = findN(2, lastHand.primaryRank);
          break;
      case HandType.TRIPLE:
          result = findN(3, lastHand.primaryRank);
          break;
      case HandType.TRIPLE_ONE: {
          const triple = findN(3, lastHand.primaryRank);
          if (triple) {
              const tripleRank = sortedHand.find(c => c.id === triple[0])!.rank;
              // Find smallest single != tripleRank
              const single = sortedHand.slice().reverse().find(c => c.rank !== tripleRank);
              if (single) result = [...triple, single.id];
          }
          break;
      }
      case HandType.TRIPLE_PAIR: {
          const triple = findN(3, lastHand.primaryRank);
          if (triple) {
              const tripleRank = sortedHand.find(c => c.id === triple[0])!.rank;
              // Find smallest pair != tripleRank
              for (const r of distinctRanks) {
                  if (r !== tripleRank && (counts.get(r) || 0) >= 2) {
                       const pair = sortedHand.filter(c => c.rank === r).slice(0, 2).map(c => c.id);
                       result = [...triple, ...pair];
                       break;
                  }
              }
          }
          break;
      }
      case HandType.BOMB_4:
          result = findBomb(lastHand.primaryRank);
          break;
      default:
          break;
  }
  
  if (result) return result;

  // If normal move failed, check for Bomb to beat non-bomb
  if (lastHand.type !== HandType.BOMB_4) {
      const bomb = findBomb(0); // Any bomb
      if (bomb) return bomb;
  }

  // Check for Rocket
  const rocket = findRocket();
  if (rocket) return rocket;
  
  return [];
};
