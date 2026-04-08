import React, { useState } from 'react';

export default function Landing({ onJoinOrCreate }) {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');

  const submit = (action) => {
    if (!name.trim() || !room.trim()) {
      alert('Please enter a name and room ID');
      return;
    }
    onJoinOrCreate(action, room, name);
  };

  return (
    <div className="glass-panel text-center animate-pulse-glow" style={{ animationDuration: '4s' }}>
      <h1 className="text-gradient" style={{ fontSize: '3.5rem', marginBottom: '10px' }}>LexiBattle</h1>
      <p style={{ marginBottom: '30px', fontSize: '1.2rem' }}>Battle Words. Master English.</p>
      
      <input 
        className="neon-input" 
        placeholder="Your Name (e.g. John Doe)" 
        value={name} 
        onChange={e => setName(e.target.value)} 
        maxLength={15}
      />
      <input 
        className="neon-input" 
        placeholder="Room ID (e.g. ROOM123)" 
        value={room} 
        onChange={e => setRoom(e.target.value)} 
        maxLength={10}
        style={{ textTransform: 'uppercase' }}
      />
      
      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '10px' }}>
        <button className="neon-btn" onClick={() => submit('join')}>Join Room</button>
        <button className="neon-btn magenta" onClick={() => submit('create')}>Create Room</button>
      </div>
    </div>
  );
}
