
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../db/supabase';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export const Lobby: React.FC = () => {
  const navigate = useNavigate();
  const { setPlayer, player } = useStore();
  const [nickname, setNickname] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check local storage for player ID
    let storedId = localStorage.getItem('ddz_player_id');
    const storedName = localStorage.getItem('ddz_player_name');
    
    if (!storedId) {
      storedId = uuidv4();
      localStorage.setItem('ddz_player_id', storedId);
    }
    
    if (storedName) {
      setNickname(storedName);
      setPlayer({ id: storedId, nickname: storedName });
    } else {
      setPlayer({ id: storedId, nickname: '' });
    }
  }, [setPlayer]);

  const handleUpdateProfile = async () => {
    if (!nickname.trim()) return;
    setLoading(true);
    
    try {
      const id = localStorage.getItem('ddz_player_id') || uuidv4();
      localStorage.setItem('ddz_player_id', id);
      localStorage.setItem('ddz_player_name', nickname);
      
      // Update or insert player in DB
      const { error } = await supabase
        .from('players')
        .upsert({ id, nickname, last_seen: new Date().toISOString() });
        
      if (error) throw error;
      
      setPlayer({ id, nickname });
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createRoom = async () => {
    if (!player || !player.nickname) {
      setError('请输入昵称');
      return;
    }
    setLoading(true);
    
    try {
      // Generate 6 digit room code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      const { data, error } = await supabase
        .from('rooms')
        .insert({
          room_number: code,
          host_id: player.id,
          status: 'waiting',
          config: { max_rounds: 10, mode: 'call' }, // Default
          password: password || null
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Add host to room_players
      const { error: joinError } = await supabase
        .from('room_players')
        .insert({
          room_id: data.id,
          player_id: player.id,
          seat_index: 0, // Host is seat 0
          status: 'ready'
        });
        
      if (joinError) throw joinError;
      
      navigate(`/room/${code}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!player || !player.nickname) {
      setError('请输入昵称');
      return;
    }
    if (!roomCode || roomCode.length !== 6) {
        setError('请输入6位房间号');
        return;
    }
    setLoading(true);
    
    try {
      // Find room
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_number', roomCode)
        .single();
        
      if (roomError || !room) throw new Error('房间不存在');
      
      if (room.password && room.password !== password) {
          throw new Error('密码错误');
      }

      // Check if full
      const { count } = await supabase
        .from('room_players')
        .select('*', { count: 'exact', head: true })
        .eq('room_id', room.id);
        
      if (count && count >= 3) {
          // Check if already joined (reconnect)
           const { data: existing } = await supabase
            .from('room_players')
            .select('*')
            .eq('room_id', room.id)
            .eq('player_id', player.id)
            .single();
            
           if (existing) {
               navigate(`/room/${roomCode}`);
               return;
           }
           throw new Error('房间已满');
      }

      // Check if I am already in
      const { data: existing } = await supabase
        .from('room_players')
        .select('*')
        .eq('room_id', room.id)
        .eq('player_id', player.id)
        .maybeSingle();

      if (!existing) {
          // Join
          // Find empty seat
          const { data: players } = await supabase.from('room_players').select('seat_index').eq('room_id', room.id);
          const takenSeats = players?.map(p => p.seat_index) || [];
          let seat = 0;
          while (takenSeats.includes(seat)) seat++;
          
          if (seat > 2) throw new Error('找不到座位');

          await supabase.from('room_players').insert({
              room_id: room.id,
              player_id: player.id,
              seat_index: seat,
              status: 'ready'
          });
      }
      
      navigate(`/room/${roomCode}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-800 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-green-900">斗地主</h1>
        
        {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
            </div>
        )}

        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">昵称</label>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="请输入昵称"
                    />
                    <button 
                        onClick={handleUpdateProfile}
                        disabled={loading || !nickname}
                        className="mt-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        保存
                    </button>
                </div>
            </div>

            <div className="border-t pt-4">
                <h2 className="text-lg font-semibold mb-2">创建房间</h2>
                 <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full border border-gray-300 rounded-md shadow-sm p-2 mb-2"
                        placeholder="房间密码 (可选)"
                    />
                <button 
                    onClick={createRoom}
                    disabled={loading || !player?.nickname}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                    {loading ? '处理中...' : '创建新房间'}
                </button>
            </div>

            <div className="border-t pt-4">
                <h2 className="text-lg font-semibold mb-2">加入房间</h2>
                <div className="flex gap-2 mb-2">
                     <input 
                        type="text" 
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        className="block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="输入6位房间号"
                        maxLength={6}
                    />
                </div>
                <input 
                        type="password" 
                        value={password} // Reusing password state for join
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full border border-gray-300 rounded-md shadow-sm p-2 mb-2"
                        placeholder="房间密码 (如有)"
                    />
                <button 
                    onClick={joinRoom}
                    disabled={loading || !player?.nickname || roomCode.length !== 6}
                    className="w-full bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 disabled:opacity-50"
                >
                    加入房间
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
