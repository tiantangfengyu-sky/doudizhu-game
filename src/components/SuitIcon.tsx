
import React from 'react';

export const SuitIcon = ({ suit, className }: { suit: string; className?: string }) => {
  const color = ['hearts', 'diamonds', 'joker'].includes(suit) 
    ? (suit === 'joker' ? '#d32f2f' : '#d32f2f') 
    : '#212121';
    
  // Simple SVG paths for suits
  switch (suit) {
    case 'hearts':
      return (
        <svg viewBox="0 0 24 24" fill={color} className={className}>
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'diamonds':
      return (
        <svg viewBox="0 0 24 24" fill={color} className={className}>
          <path d="M19 12L12 22 5 12 12 2z" />
        </svg>
      );
    case 'clubs':
      return (
        <svg viewBox="0 0 24 24" fill={color} className={className}>
          <path d="M19.5 13c-2.48 0-4.5 2.02-4.5 4.5 0 1.05.36 2.02.97 2.8L12 22l-3.97-1.7c.61-.78.97-1.75.97-2.8 0-2.48-2.02-4.5-4.5-4.5S0 15.02 0 17.5C0 19.98 2.02 22 4.5 22c1.2 0 2.29-.47 3.09-1.23L12 24l4.41-3.23c.8.76 1.89 1.23 3.09 1.23 2.48 0 4.5-2.02 4.5-4.5S21.98 13 19.5 13z M12 2C9.24 2 7 4.24 7 7c0 2.76 2.24 5 5 5s5-2.24 5-5c0-2.76-2.24-5-5-5z" />
        </svg>
      );
    case 'spades':
      return (
        <svg viewBox="0 0 24 24" fill={color} className={className}>
          <path d="M12 2C8 2 4 5 4 9c0 2.5 2 4.5 4.5 4.5C9.5 13.5 10 13 12 13s2.5.5 3.5.5c2.5 0 4.5-2 4.5-4.5 0-4-4-7-8-7zM5 15c-1.5 0-3 1.5-3 3 0 2 2 3 4 3 1.5 0 3-.5 4-2-1-1.5-3-4-5-4zm14 0c-2 0-4 2.5-5 4 1 1.5 2.5 2 4 2 2 0 4-1 4-3 0-1.5-1.5-3-3-3z M12 14c-1 1-1 3-1 3h2s0-2-1-3z" transform="translate(0, 2) scale(1, 0.9)" /> 
          {/* Spades path is tricky, simplified */}
          <path d="M12,0 C7,0 3,5 3,9 C3,11.76 5.24,14 8,14 C9.1,14 10.1,13.6 10.9,13 C10.4,14.6 10,17 10,17 L14,17 C14,17 13.6,14.6 13.1,13 C13.9,13.6 14.9,14 16,14 C18.76,14 21,11.76 21,9 C21,5 17,0 12,0 Z" />
        </svg>
      );
    case 'joker':
      return (
        <svg viewBox="0 0 24 24" fill={color} className={className}>
          <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" /> {/* Placeholder Star/Crown */}
          <text x="12" y="16" fontSize="10" textAnchor="middle" fill="white">★</text>
        </svg>
      );
    default:
      return null;
  }
};
