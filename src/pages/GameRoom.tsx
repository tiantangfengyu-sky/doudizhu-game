
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../db/supabase';
import { useStore, Player } from '../store/useStore';
import { PlayingCard } from '../components/PlayingCard';
import { getFullDeck, sortCards, analyzeHand, canBeat, findMoves, Card, HandType } from '../lib/poker';
import { cn } from '../lib/utils';

export const GameRoom: React.FC = () => {
  const { id: roomNumber } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { player, room, setRoom, myCards, setMyCards, selectedCards, setSelectedCards, toggleCardSelection, resetSelection } = useStore();
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [isLandscape, setIsLandscape] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [windowHeight, setWindowHeight] = useState(window.innerHeight);

  // Check orientation on mount and resize
  useEffect(() => {
    const checkOrientation = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Only update isLandscape on initial load or if purely reactive behavior is desired.
        // But here isLandscape is also toggled manually.
        // Logic: If user hasn't toggled manually, follow device? 
        // For now, let's keep existing logic: auto-detect on resize sets the "default" mode.
        // If we want to persist manual toggle, we need more state.
        // But simpler: just update vars.
        setWindowWidth(w);
        setWindowHeight(h);
        // Note: We might NOT want to overwrite isLandscape if user toggled it?
        // But previous code did overwrite it. Let's stick to previous behavior for now
        // but fix the render logic.
        setIsLandscape(w > h);
    };
    window.addEventListener('resize', checkOrientation);
    checkOrientation();
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  const toggleOrientation = () => {
      // Toggle logic for manual override (css class based)
      // If we use CSS rotation, state is needed.
      // But if we use responsive layout, state is derived.
      // The previous implementation used state to toggle a class.
      // I will keep the state toggle for manual override, 
      // but also listen to actual orientation for initial state.
      setIsLandscape(prev => !prev);
  };

  // Fetch and Subscribe
  useEffect(() => {
    if (!player || !roomNumber) return;

    const fetchRoom = async () => {
      // Get Room
      const { data: roomData, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_number', roomNumber)
        .single();
      
      if (error || !roomData) {
        setMsg('房间不存在');
        return;
      }
      
      // Get Players
      const { data: playersData } = await supabase
        .from('room_players')
        .select('*, player:players(nickname)')
        .eq('room_id', roomData.id);

      const players = playersData?.map((p: any) => ({
        id: p.player_id,
        nickname: p.player?.nickname || 'Unknown',
        seat_index: p.seat_index,
        status: p.status,
        score: p.total_score,
        card_count: p.cards?.length || 0,
        is_host: p.player_id === roomData.host_id
      })) || [];

      // Find my seat
      const mySeat = players.find(p => p.id === player.id)?.seat_index;
      
      // My Cards
      const myPlayerData = playersData?.find((p: any) => p.player_id === player.id);
      if (myPlayerData?.cards) {
        setMyCards(sortCards(myPlayerData.cards));
      }

      setRoom({ ...roomData, players, my_seat: mySeat });
      setLoading(false);
    };

    fetchRoom();

    // Subscribe
    const channel = supabase
      .channel(`room_${roomNumber}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `room_number=eq.${roomNumber}` }, 
        (payload: any) => {
            if (payload.new) {
                const currentRoom = useStore.getState().room;
                if (currentRoom) {
                    setRoom({ ...currentRoom, ...payload.new });
                    
                    if (payload.new.status === 'bidding' && currentRoom.status === 'finished') {
                        // Reset selection
                        resetSelection();
                        // Reset myCards immediately to empty to avoid flickering old cards?
                        // Wait for room_players update to bring new cards.
                        // Actually, if we rely on room_players subscription, it will come shortly.
                    }
                }
            }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players' }, 
        async () => {
           // Reload players to get full info (joined/left/cards update)
           // Optimization: just update specific player if possible, but full fetch is safer for consistency
           const { data: roomData } = await supabase.from('rooms').select('id').eq('room_number', roomNumber).single();
           if (!roomData) return;

           const { data: playersData } = await supabase
            .from('room_players')
            .select('*, player:players(nickname)')
            .eq('room_id', roomData.id);
            
           if (playersData) {
               const players = playersData.map((p: any) => ({
                id: p.player_id,
                nickname: p.player?.nickname || 'Unknown',
                seat_index: p.seat_index,
                status: p.status,
                score: p.total_score,
                card_count: p.cards?.length || 0,
                // is_host logic needs roomData which we might not have fresh here, 
                // but usually host doesn't change often. 
                // We can preserve it or fetch room again.
              }));
              
              const currentRoom = useStore.getState().room;
              if (currentRoom) {
                  setRoom({ ...currentRoom, players, my_seat: players.find((p: any) => p.id === player?.id)?.seat_index });
              }
              
              const myP = playersData.find((p: any) => p.player_id === player?.id);
              if (myP?.cards) {
                  setMyCards(sortCards(myP.cards));
              }
           }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomNumber, player, setRoom, setMyCards]);

  // Derived State
  const mySeat = room?.my_seat ?? -1;
  const rightSeat = (mySeat + 1) % 3;
  const leftSeat = (mySeat + 2) % 3;
  
  const rightPlayer = room?.players.find(p => p.seat_index === rightSeat);
  const leftPlayer = room?.players.find(p => p.seat_index === leftSeat);
  const myPlayer = room?.players.find(p => p.id === player?.id);
  
  const isHost = room?.host_id === player?.id;
  const isMyTurn = room?.game_state?.turn_player_id === player?.id;
  const landlordId = room?.game_state?.landlord_id;
  
  // Calculate current max bid
  const currentMaxScore = useMemo(() => {
      if (!room?.game_state?.bids) return 0;
      const values = Object.values(room.game_state.bids).map(v => Number(v));
      return values.length > 0 ? Math.max(...values) : 0;
  }, [room?.game_state?.bids]);

  // Layout calculation for played cards
  const playedCards = room?.game_state?.last_played_cards || [];
  const playedScale = 0.9;
  const cardWidth = 100 * playedScale; // Base width * scale
  const containerWidth = Math.min(windowWidth * 0.9, 800); // 90% width, max 800px
  const defaultVisibleWidth = 35 * playedScale; // Standard visible strip ~30px

  let visibleWidth = defaultVisibleWidth;
  if (playedCards.length > 1) {
      const totalWidthStandard = cardWidth + (playedCards.length - 1) * defaultVisibleWidth;
      if (totalWidthStandard > containerWidth) {
          visibleWidth = (containerWidth - cardWidth) / (playedCards.length - 1);
      }
  }
  const marginLeft = visibleWidth - cardWidth;
  // If visibleWidth is very small (e.g. < 15px), we might want to scale down cards further, 
  // but for now overlapping more is simpler.
  // Actually, if visibleWidth < 15px, maybe clamp it and enable scaling on container?
  // Let's stick to dynamic overlap for now.

  // Actions
  const startGame = async () => {
    if (!room || room.players.length !== 3) return;
    
    // Reset cards and update status for all
    for (const p of room.players) {
         await supabase.from('room_players').update({
             cards: [],
             status: 'ready'
         }).eq('room_id', room.id).eq('player_id', p.id);
    }

    // 1. Shuffle
    const deck = getFullDeck();
    // Random shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    // 2. Deal
    const p1Cards = deck.slice(0, 17);
    const p2Cards = deck.slice(17, 34);
    const p3Cards = deck.slice(34, 51);
    const dipai = deck.slice(51);
    
    // 3. Update DB
    // Update players
    const seats = room.players.map(p => p.seat_index).sort(); // Should be 0,1,2
    // Map seat to cards
    const seatCards = { [seats[0]]: p1Cards, [seats[1]]: p2Cards, [seats[2]]: p3Cards };

    // Reset status to playing and set cards
    for (const p of room.players) {
        if (p.seat_index !== undefined) {
             await supabase.from('room_players').update({
                 cards: seatCards[p.seat_index],
                 status: 'playing'
             }).eq('room_id', room.id).eq('player_id', p.id);
        }
    }
    
    // Update Room
    // Random first bidder
    const firstBidder = room.players[Math.floor(Math.random() * 3)].id;
    
    await supabase.from('rooms').update({
        status: 'bidding',
        game_state: {
            turn_player_id: firstBidder,
            dipai: dipai, // Hide initially? Yes.
            bids: {},
            base_score: 0,
            multiplier: 1,
            history: [],
            last_played_cards: [],
            last_player_id: null,
            landlord_id: null,
            winner_id: null,
            score_deltas: null
        }
    }).eq('id', room.id);
  };

  const handleBid = async (score: number) => {
     if (!room || !player) return;
     
     const currentBids = room.game_state.bids || {};
     const newBids = { ...currentBids, [player.id]: score };
     
     // Determine next
     // Simple logic: 3 players bid. Max score wins.
     // If all 3 bid, check results.
     const bidCount = Object.keys(newBids).length;
     
     let nextTurn = null;
     let nextStatus = 'bidding';
     let landlord = null;
     let finalDipai = room.game_state.dipai;
     let newBaseScore = room.game_state.base_score;
     
     // 1. Instant Win (3 points)
     if (score === 3) {
         landlord = player.id;
         newBaseScore = 3;
         nextStatus = 'playing';
         nextTurn = landlord;
         
         // Give dipai to landlord
         // Fetch landlord current cards
         const { data: lp } = await supabase.from('room_players').select('cards').eq('room_id', room.id).eq('player_id', landlord).single();
         if (lp && finalDipai) {
             const newHand = [...lp.cards, ...finalDipai];
             await supabase.from('room_players').update({ cards: newHand }).eq('room_id', room.id).eq('player_id', landlord);
         }
     } else if (bidCount < 3) {
         // Next player
         nextTurn = room.players.find(p => p.seat_index === (mySeat + 1) % 3)?.id;
     } else {
         // All bid
         // Find max
         let maxScore = 0;
         let winnerId = null;
         for (const pid in newBids) {
             if (newBids[pid] > maxScore) {
                 maxScore = newBids[pid];
                 winnerId = pid;
             }
         }
         
         if (maxScore === 0) {
             // Re-deal (Restart)
             // For simplicity, just reset or force someone.
             // Let's just set P1 as landlord with 1 score if everyone passes (0).
             // Or restart game. simpler: restart.
             // await startGame(); return;
             // Let's force P1
             await startGame();
             return;
         }
         
         landlord = winnerId;
         newBaseScore = maxScore;
         nextStatus = 'playing';
         nextTurn = landlord;
         
         // Give dipai to landlord
         if (landlord) {
             // Fetch landlord current cards
             const { data: lp } = await supabase.from('room_players').select('cards').eq('room_id', room.id).eq('player_id', landlord).single();
             if (lp && finalDipai) {
                 const newHand = [...lp.cards, ...finalDipai];
                 await supabase.from('room_players').update({ cards: newHand }).eq('room_id', room.id).eq('player_id', landlord);
             }
         }
     }
     
     await supabase.from('rooms').update({
         status: nextStatus as any,
         game_state: {
             ...room.game_state,
             bids: newBids,
             turn_player_id: nextTurn,
             landlord_id: landlord || room.game_state.landlord_id,
             base_score: newBaseScore,
             last_played_cards: [], // Clear table
             last_player_id: null
         }
     }).eq('id', room.id);
  };
  
  const handlePlay = async () => {
      // Validate
      const selected = myCards.filter(c => selectedCards.includes(c.id));
      if (selected.length === 0) return;
      
      const lastPlayed = room?.game_state?.last_played_cards || [];
      const lastPlayer = room?.game_state?.last_player_id;
      
      // If last player was me (or new round), any valid hand
      const isNewRound = !lastPlayer || lastPlayer === player?.id;
      
      if (isNewRound) {
          const analysis = analyzeHand(selected);
          if (analysis.type === HandType.INVALID) {
              alert('牌型不合法');
              return;
          }
      } else {
          // Must beat lastPlayed
          if (!canBeat(selected, lastPlayed)) {
              alert('打不过上家');
              return;
          }
      }
      
      // Execute Play
      // Remove cards
      const newHand = myCards.filter(c => !selectedCards.includes(c.id));
      await supabase.from('room_players').update({ cards: newHand }).eq('room_id', room!.id).eq('player_id', player!.id);
      
      // Update History
      const move = { player_id: player!.id, cards: selected, type: 'play' };
      const newHistory = [...(room!.game_state.history || []), move];

      // Check Win
      if (newHand.length === 0) {
          // Finished
          // Calc scores
          let multiplier = room!.game_state.multiplier || 1;
          const isLandlord = player!.id === room!.game_state.landlord_id;
          
          // Spring / Anti-Spring Check
          // Count moves per player from history
          const moves = newHistory.filter(m => m.type === 'play');
          const landlordMoves = moves.filter(m => m.player_id === room!.game_state.landlord_id).length;
          const farmerMoves = moves.filter(m => m.player_id !== room!.game_state.landlord_id).length;
          
          let isSpring = false;
          let isAntiSpring = false;
          
          if (isLandlord) {
              if (farmerMoves === 0) { isSpring = true; multiplier *= 2; }
          } else {
              if (landlordMoves === 1) { isAntiSpring = true; multiplier *= 2; }
          }

          // Calc bomb multiplier (from history or analyze cards?)
          // Check all played cards for bombs?
          // Simplification: Check current history for bombs?
          // Or just assume user logic handled it?
          // Let's count bombs in history
          // ... (Skip complex bomb check for now, or assume multiplier updated during play?)
          // Actually, standard rule: Bomb * 2 immediately when played.
          // I missed updating multiplier on Bomb play.
          // Let's add Bomb check here.
          const handType = analyzeHand(selected);
          let finalMult = multiplier;
          if (handType.type === HandType.BOMB_4 || handType.type === HandType.ROCKET) {
              finalMult *= 2;
          }

          // Update Score
          const baseScore = room!.game_state.base_score || 0;
          const score = baseScore * finalMult;
          
          // Calculate deltas
          const landlordId = room!.game_state.landlord_id;
          const winnerId = player!.id;
          const isWinnerLandlord = winnerId === landlordId;
          
          // Map of score updates
          const scoreUpdates: Record<string, number> = {};
          
          room!.players.forEach(p => {
              if (p.id === landlordId) {
                  scoreUpdates[p.id] = isWinnerLandlord ? score * 2 : -score * 2;
              } else {
                  scoreUpdates[p.id] = isWinnerLandlord ? -score : score;
              }
          });
          
          // Update total scores in DB
          for (const p of room!.players) {
              const delta = scoreUpdates[p.id];
              const newTotal = (p.score || 0) + delta; // p.score in local state is confusing with total_score
              // The `score` field in DB room_players is typically used for "current game score" or "total"?
              // Schema says: score int default 0, total_score int default 0
              // Let's use total_score for accumulation.
              await supabase.from('room_players').update({
                  total_score: (p.score || 0) + delta // Assuming p.score mapped from total_score or we fetch it?
                  // Wait, in fetchRoom mapping: score: p.total_score (let's verify mapping)
              }).eq('room_id', room!.id).eq('player_id', p.id);
          }

          await supabase.from('rooms').update({
              status: 'finished',
              game_state: {
                  ...room!.game_state,
                  last_played_cards: selected,
                  last_player_id: player!.id,
                  winner_id: player!.id,
                  history: newHistory,
                  multiplier: finalMult,
                  score_deltas: scoreUpdates
              }
          }).eq('id', room!.id);
          return;
      }
      
      // Check Bomb for Multiplier Update (Mid-game)
      let currentMult = room!.game_state.multiplier || 1;
      const handAnalysis = analyzeHand(selected);
      if (handAnalysis.type === HandType.BOMB_4 || handAnalysis.type === HandType.ROCKET) {
          currentMult *= 2;
      }

      // Next Turn
      const nextTurn = room!.players.find(p => p.seat_index === (mySeat + 1) % 3)?.id;
      
      await supabase.from('rooms').update({
          game_state: {
              ...room!.game_state,
              last_played_cards: selected,
              last_player_id: player!.id,
              turn_player_id: nextTurn,
              history: newHistory,
              multiplier: currentMult
          }
      }).eq('id', room!.id);
      
      resetSelection();
  };
  
  const handlePass = async () => {
      // Cannot pass if new round
      const lastPlayer = room?.game_state?.last_player_id;
      if (!lastPlayer || lastPlayer === player?.id) {
          alert('必须出牌');
          return;
      }
      
      const nextTurn = room!.players.find(p => p.seat_index === (mySeat + 1) % 3)?.id;
      const newHistory = [...(room!.game_state.history || []), { player_id: player!.id, type: 'pass' }];
      
      await supabase.from('rooms').update({
          game_state: {
              ...room!.game_state,
              turn_player_id: nextTurn,
              history: newHistory
              // Keep last_played_cards and last_player_id same
          }
      }).eq('id', room!.id);
      
      resetSelection();
  };

  const canPlay = isMyTurn && room?.status === 'playing';

  const handleReady = async () => {
    if (!room || !player) return;
    
    // Reset local selection just in case
    resetSelection();
    
    // Set status to ready
    await supabase.from('room_players').update({
        status: 'ready',
        cards: [], // Clear cards
        // score: room.players.find(p => p.id === player.id)?.score // Keep total score, no need to update
    }).eq('room_id', room.id).eq('player_id', player.id);
  };

  const handleHint = () => {
      // Find Moves
      const lastPlayed = room?.game_state?.last_played_cards || [];
      const lastPlayer = room?.game_state?.last_player_id;
      // If last player was me, I can play any hand (so I treat lastPlayed as null/empty)
      const isNewRound = !lastPlayer || lastPlayer === player?.id;
      
      const hints = findMoves(myCards, isNewRound ? [] : lastPlayed);
      if (hints.length > 0) {
          setSelectedCards(hints);
      } else {
          // You might want to show a message "没有能管住的牌"
          // Using alert for simplicity as requested/or standard fallback
          alert('没有能管住的牌');
      }
  };

  const handleRestart = async () => {
      // Logic to restart game from finished state
      // Similar to startGame but needs to reset everything
      if (!room || !isHost) return;
      
      // Reset logic:
      // Reset players status
      await supabase.from('room_players').update({ status: 'ready', cards: [] }).eq('room_id', room.id);
      
      // Call startGame
      await startGame();
  };

  const isReady = room?.players.find(p => p.id === player?.id)?.status === 'ready';

  // Render Helpers
  const renderPlayer = (p?: any, position?: string) => {
    if (!p) return <div className="w-24 h-32 bg-gray-200 rounded flex items-center justify-center">Empty</div>;
    return (
      <div className={cn("flex flex-col items-center p-2 rounded-lg transition-all", 
          room?.game_state?.turn_player_id === p.id ? "bg-yellow-100 ring-2 ring-yellow-500" : "bg-white/80"
      )}>
        <div className="font-bold">{p.nickname}</div>
        <div className="text-sm">剩余: {p.card_count} 张</div>
        {p.id === landlordId && <div className="text-red-600 font-bold">地主</div>}
        {p.id === room?.game_state?.last_player_id && <div className="text-blue-600 text-xs mt-1">刚刚出牌</div>}
      </div>
    );
  };

  if (loading) return <div className="text-white text-center mt-20">加载中...</div>;
  if (!room) return <div className="text-white text-center mt-20">{msg}</div>;

  const isPhysicalLandscape = windowWidth > windowHeight;
  const isLargeScreen = windowWidth >= 1024;
  // Only rotate if device is vertical AND we want landscape mode (isLandscape=true)
  const shouldForceRotate = !isPhysicalLandscape && isLandscape;

  return (
    <div className={cn(
        "bg-green-800 flex flex-col overflow-hidden relative transition-all duration-300", 
        shouldForceRotate ? "force-landscape" : "h-screen w-screen"
    )}>
        {/* Header */}
        <div className="h-10 bg-green-900 text-white flex justify-between items-center px-4 shrink-0 text-xs sm:text-base z-50">
            <div className="flex items-center gap-2">
                <span className="font-mono">#{room.room_number}</span>
                <span className="hidden sm:inline">底分:{room.game_state.base_score}</span>
            </div>
             <div className="flex gap-2">
                <button onClick={toggleOrientation} className="bg-gray-700/80 px-2 py-1 rounded text-xs hidden sm:block md:hidden lg:hidden xl:hidden mobile-only-show">
                    {isLandscape ? '⟳ 竖屏' : '⟲ 横屏'}
                </button>
                <button onClick={() => navigate('/')} className="bg-red-600/80 px-2 py-1 rounded hover:bg-red-700">退出</button>
             </div>
        </div>

        {/* Top Area: Dipai & Opponents */}
        <div className="flex-1 relative w-full h-full">
            {/* Center Column: Dipai & Played Cards (Flex Layout to prevent overlap) */}
            <div className="absolute inset-0 flex flex-col items-center pointer-events-none z-10">
                {/* Dipai */}
                <div className={cn(
                    "transition-all duration-300 flex gap-1 justify-center shrink-0",
                    isLargeScreen 
                        ? "mt-4 scale-100" 
                        : (isLandscape ? "mt-1 scale-[0.6]" : "mt-8 scale-110")
                )}>
                    {room.status !== 'waiting' && room.game_state.dipai?.map((c: Card, i: number) => (
                        <PlayingCard 
                            key={i} 
                            card={room.status === 'bidding' ? undefined : c} 
                            isBack={room.status === 'bidding'} 
                            scale={isLargeScreen ? 0.8 : (isLandscape ? 0.5 : 0.55)} 
                        />
                    ))}
                </div>

                {/* Spacer / Center Table Area */}
                <div className="flex-1 flex items-center justify-center w-full min-h-0">
                    {playedCards.length > 0 && (
                        <div className={cn(
                            "flex justify-center transition-all duration-300",
                            isLandscape ? "scale-90" : "scale-100"
                        )}>
                            {playedCards.map((c: Card, i: number) => (
                                <div 
                                    key={c.id} 
                                    style={{ 
                                        marginLeft: i === 0 ? 0 : `${visibleWidth - cardWidth}px`,
                                        transition: 'margin-left 0.2s',
                                        // Ensure z-index order if overlapping
                                        zIndex: i
                                    }}
                                >
                                    <PlayingCard card={c} scale={playedScale} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            
            {/* Left Player */}
            <div className={cn(
                "absolute transition-all z-0 flex flex-col items-center",
                isLandscape 
                    ? "top-1/2 -translate-y-1/2 left-4 origin-left scale-75" 
                    : "top-20 left-2 origin-top-left scale-75"
            )}>
                {renderPlayer(leftPlayer, 'left')}
            </div>
            
            {/* Right Player */}
            <div className={cn(
                "absolute transition-all z-0 flex flex-col items-center",
                isLandscape 
                    ? "top-1/2 -translate-y-1/2 right-4 origin-right scale-75" 
                    : "top-20 right-2 origin-top-right scale-75"
            )}>
                {renderPlayer(rightPlayer, 'right')}
            </div>
        </div>

        {/* Bottom Area: Controls & My Hand */}
        <div className={cn(
            "relative flex flex-col justify-end pb-2 shrink-0 bg-gradient-to-t from-green-900/80 to-transparent",
            isLandscape ? "h-40" : "h-56 sm:h-64"
        )}>
            {/* Action Bar */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-2 w-full justify-center px-2 z-20 pointer-events-auto">
                {room.status === 'waiting' && isHost && (
                    <button onClick={startGame} className="bg-blue-600 text-white px-6 py-2 rounded-full shadow-lg font-bold text-sm animate-pulse">开始游戏</button>
                )}
                {room.status === 'waiting' && !isHost && (
                    <div className="text-white text-sm bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">等待房主开始... ({room.players.length}/3)</div>
                )}
                
                {room.status === 'bidding' && isMyTurn && (
                    <div className="flex gap-3 bg-black/30 p-2 rounded-full backdrop-blur-sm">
                        <button onClick={() => handleBid(0)} className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors">不叫</button>
                        <button disabled={currentMaxScore >= 1} onClick={() => handleBid(1)} className="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed">1分</button>
                        <button disabled={currentMaxScore >= 2} onClick={() => handleBid(2)} className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed">2分</button>
                        <button disabled={currentMaxScore >= 3} onClick={() => handleBid(3)} className="bg-red-600 hover:bg-red-500 text-white px-4 py-1.5 rounded-full text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">3分</button>
                    </div>
                )}

                {room.status === 'playing' && isMyTurn && (
                    <div className="flex gap-3 bg-black/30 p-2 rounded-full backdrop-blur-sm">
                         <button onClick={handlePass} className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors">不出</button>
                         <button onClick={handleHint} className="bg-blue-500 hover:bg-blue-400 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors">提示</button>
                         <button onClick={handlePlay} className="bg-green-500 hover:bg-green-400 text-white px-6 py-1.5 rounded-full font-bold text-sm shadow-lg transform active:scale-95 transition-all">出牌</button>
                    </div>
                )}
                
                {room.status === 'finished' && (
                     <div className={cn(
                         "absolute left-1/2 -translate-x-1/2 bg-black/90 text-white rounded-xl text-center z-50 shadow-2xl border border-gray-600 animate-in fade-in zoom-in duration-300 flex flex-col",
                         isLandscape 
                            ? "top-1/2 -translate-y-1/2 p-2 max-h-[85vh] w-[480px] max-w-[90vw]" 
                            : "bottom-20 p-6 min-w-[280px] max-h-[70vh]"
                     )}>
                         <div className={cn("font-bold text-yellow-400 mb-2 drop-shadow-md shrink-0", isLandscape ? "text-xl" : "text-3xl")}>
                             {room.game_state.winner_id === player?.id ? '🎉 胜利 🎉' : '💔 失败 💔'}
                         </div>
                         
                         {/* Scrollable Content Area */}
                         <div className="flex-1 overflow-y-auto custom-scrollbar text-left mb-2 px-2">
                             {/* Round Details */}
                             <div className="mb-2">
                                 <div className="text-gray-400 mb-1 text-xs flex justify-between border-b border-gray-700 pb-1 sticky top-0 bg-black/90 z-10">
                                     <span>玩家</span>
                                     <span>本局(倍数:{room.game_state.multiplier})</span>
                                 </div>
                                 {room.players.map((p: any) => {
                                     const delta = (room.game_state.score_deltas || {})[p.id];
                                     return (
                                         <div key={p.id} className="flex justify-between mb-1 text-sm items-center">
                                             <span className="flex items-center gap-1 min-w-0 flex-1">
                                                 {p.id === room.game_state.landlord_id && <span className="text-[10px] bg-yellow-600 px-1 rounded text-white shrink-0">地</span>}
                                                 <span className="truncate max-w-[120px]">{p.nickname}</span>
                                             </span>
                                             <span className={cn("font-mono font-bold shrink-0 ml-2", delta > 0 ? 'text-green-400' : 'text-red-400')}>
                                                 {delta > 0 ? '+' : ''}{delta}
                                             </span>
                                         </div>
                                     );
                                 })}
                             </div>

                             {/* Total Score */}
                             <div className="pt-2 border-t border-gray-700">
                                 <div className="text-gray-400 mb-1 text-xs flex justify-between sticky top-0 bg-black/90 z-10">
                                     <span>总榜</span>
                                     <span>积分</span>
                                 </div>
                                 {room.players.map((p: any) => (
                                     <div key={p.id} className="flex justify-between mb-1 text-xs">
                                         <span className="truncate max-w-[120px]">{p.nickname}</span>
                                         <span className="font-mono text-gray-300">{p.score}</span>
                                     </div>
                                 ))}
                             </div>
                         </div>
                         
                         {/* Footer Buttons */}
                         <div className="shrink-0 pt-2 border-t border-gray-700">
                             {isHost ? (
                                 <button onClick={handleRestart} className={cn("bg-blue-600 hover:bg-blue-500 text-white w-full rounded-lg font-bold shadow-lg transition-colors", isLandscape ? "py-2 text-xs" : "py-3 text-sm")}>
                                     开始下一局
                                 </button>
                             ) : (
                                 <button onClick={handleReady} disabled={isReady} 
                                    className={cn("bg-green-600 hover:bg-green-500 text-white w-full rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-colors", isLandscape ? "py-2 text-xs" : "py-3 text-sm")}>
                                     {isReady ? '等待房主开始...' : '准备下一局'}
                                 </button>
                             )}
                         </div>
                     </div>
                )}
            </div>

            {/* My Hand */}
            <div className={cn(
                "flex justify-center px-4 overflow-visible pb-2 pt-8 select-none touch-pan-x",
                isLandscape ? "-space-x-10 scale-90 origin-bottom" : "-space-x-12 sm:-space-x-14 scale-100 origin-bottom"
            )}>
                {myCards.map((c, i) => (
                    <PlayingCard 
                        key={c.id} 
                        card={c} 
                        isSelected={selectedCards.includes(c.id)} 
                        onClick={() => toggleCardSelection(c.id)}
                        scale={isLandscape ? 0.85 : 1.0} // Dynamic scaling
                        className="shadow-xl transition-transform hover:-translate-y-2 active:scale-95"
                    />
                ))}
            </div>
            
            {/* My Info */}
             <div className="absolute bottom-1 right-2 text-white/80 font-bold bg-black/40 px-2 py-0.5 rounded text-xs backdrop-blur-sm pointer-events-none">
                {myPlayer?.nickname} {myPlayer?.id === landlordId ? '(地主)' : '(农民)'}
            </div>
        </div>
    </div>
  );
};
