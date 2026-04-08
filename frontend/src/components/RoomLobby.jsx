import React from 'react';
import { Users } from 'lucide-react';

export default function RoomLobby({ roomData, playerName, socket, roomId }) {
  if (!roomData) return null;

  const isHost = roomData.host === socket.id;

  const startGame = () => {
    socket.emit('start_game', { roomId });
  };

  return (
    <div className="glass-panel" style={{ width: '100%', maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 className="text-gradient">Room Lobby: {roomId.toUpperCase()}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Users color="#66fcf1" />
          <span style={{ fontSize: '1.2rem', color: '#c5c6c7' }}>{roomData.players?.length} / 50</span>
        </div>
      </div>
      
      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '10px', minHeight: '200px', display: 'flex', alignContent: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
        {roomData.players?.map(p => (
          <div key={p.id} style={{ 
            padding: '10px 15px', 
            background: p.name === playerName ? 'var(--accent-cyan-dark)' : 'rgba(255,255,255,0.1)',
            borderRadius: '20px',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            {p.name} {roomData.host === p.id && '👑'}
          </div>
        ))}
      </div>

      <div style={{ marginTop: '30px', textAlign: 'center' }}>
        {isHost ? (
          <button className="neon-btn magenta animate-pulse-glow" onClick={startGame}>
            Start Game
          </button>
        ) : (
          <p style={{ fontSize: '1.2rem', fontStyle: 'italic', color: '#c5c6c7' }}>
            Waiting for host to start the game...
          </p>
        )}
      </div>
    </div>
  );
}
