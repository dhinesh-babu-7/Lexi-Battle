import React, { useState, useEffect } from 'react';
import { socket } from './socket';

import Landing from './components/Landing';
import RoomLobby from './components/RoomLobby';
import GameArena from './components/GameArena';
import Leaderboard from './components/Leaderboard';
import './index.css';

function App() {
  const [appState, setAppState] = useState('landing'); // landing, lobby, playing, finished
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [roomData, setRoomData] = useState(null);

  useEffect(() => {
    socket.connect();

    socket.on('room_update', (data) => {
      setRoomData(data);
      if (data.status === 'waiting') {
        setAppState('lobby');
      } else if (data.status === 'playing') {
        setAppState('playing');
      }
    });

    socket.on('game_started', () => {
      setAppState('playing');
    });

    socket.on('game_over', (data) => {
      setRoomData(data);
      setAppState('finished');
    });

    socket.on('error', (msg) => {
      alert(msg); // simple error handling for now
    });

    return () => {
      socket.off('room_update');
      socket.off('game_started');
      socket.off('game_over');
      socket.off('error');
    };
  }, []);

  const handleJoinOrCreate = (action, id, name) => {
    setRoomId(id);
    setPlayerName(name);
    if (action === 'create') {
      socket.emit('create_room', { roomId: id, playerName: name });
    } else {
      socket.emit('join_room', { roomId: id, playerName: name });
    }
  };

  return (
    <div className="w-full h-full p-4" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {appState === 'landing' && <Landing onJoinOrCreate={handleJoinOrCreate} />}
      {appState === 'lobby' && <RoomLobby roomData={roomData} playerName={playerName} socket={socket} roomId={roomId} />}
      {appState === 'playing' && <GameArena roomData={roomData} socket={socket} roomId={roomId} playerName={playerName} />}
      {appState === 'finished' && <Leaderboard roomData={roomData} setAppState={setAppState} />}
    </div>
  );
}

export default App;
