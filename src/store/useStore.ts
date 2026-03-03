
import { create } from 'zustand';
import { Card } from '../lib/poker';

export interface Player {
  id: string;
  nickname: string;
  avatar?: string;
  seat_index?: number;
  status?: string;
  score?: number;
  card_count?: number;
  is_host?: boolean;
}

export interface RoomState {
  id: string;
  room_number: string;
  host_id: string;
  status: 'waiting' | 'bidding' | 'playing' | 'finished';
  config: {
    max_rounds: number;
    mode: 'call' | 'rob';
  };
  game_state: {
    turn_player_id?: string;
    landlord_id?: string;
    base_score?: number;
    multiplier?: number;
    last_played_cards?: Card[];
    last_player_id?: string;
    dipai?: Card[];
    history?: any[];
    bids?: Record<string, number>;
    winner_id?: string;
    score_deltas?: Record<string, number>;
  };
  players: Player[];
  my_seat?: number;
}

interface AppState {
  player: { id: string; nickname: string } | null;
  room: RoomState | null;
  myCards: Card[];
  selectedCards: number[]; // Indices of selected cards
  
  setPlayer: (p: { id: string; nickname: string }) => void;
  setRoom: (r: RoomState | null) => void;
  setMyCards: (cards: Card[]) => void;
  setSelectedCards: (indices: number[]) => void;
  toggleCardSelection: (index: number) => void;
  resetSelection: () => void;
}

export const useStore = create<AppState>((set) => ({
  player: null,
  room: null,
  myCards: [],
  selectedCards: [],

  setPlayer: (p) => set({ player: p }),
  setRoom: (r) => set({ room: r }),
  setMyCards: (cards) => set({ myCards: cards }),
  setSelectedCards: (indices) => set({ selectedCards: indices }),
  
  toggleCardSelection: (index) => set((state) => {
    const isSelected = state.selectedCards.includes(index);
    if (isSelected) {
      return { selectedCards: state.selectedCards.filter(i => i !== index) };
    } else {
      return { selectedCards: [...state.selectedCards, index] };
    }
  }),
  
  resetSelection: () => set({ selectedCards: [] }),
}));
