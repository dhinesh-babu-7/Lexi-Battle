import React from 'react';
import { Trophy, RefreshCcw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Leaderboard({ roomData, setAppState }) {
  if (!roomData) return null;

  const sortedPlayers = [...roomData.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  return (
    <div className="glass-panel text-center" style={{ width: '100%', maxWidth: '800px', padding: '40px' }}>
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }}>
        <Trophy size={80} color="var(--accent-yellow)" style={{ margin: '0 auto', marginBottom: '20px' }} />
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '10px' }}>Lexi Champion 👑</h1>
        <h2 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '5px' }}>{winner?.name}</h2>
        <p style={{ color: 'var(--accent-cyan)', fontSize: '1.5rem', marginBottom: '40px', fontWeight: 'bold' }}>{winner?.score} Points</p>
      </motion.div>

      <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '15px', padding: '20px', textAlign: 'left', marginBottom: '30px' }}>
        <h3 style={{ color: '#fff', marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Final Ranks</h3>
        {sortedPlayers.slice(0, 5).map((p, i) => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'transparent', borderRadius: '8px' }}>
            <span style={{ fontSize: '1.2rem', color: i === 0 ? 'var(--accent-yellow)' : '#fff', fontWeight: i === 0 ? 'bold' : 'normal' }}>
              {i + 1}. {p.name}
            </span>
            <span style={{ fontSize: '1.2rem', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{p.score}</span>
          </div>
        ))}
      </div>

      <button className="neon-btn magenta" onClick={() => setAppState('landing')} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
        <RefreshCcw size={20} /> Play Again
      </button>
    </div>
  );
}
