import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function GameArena({ roomData, socket, roomId, playerName }) {
  const [question, setQuestion] = useState(null);
  const [timer, setTimer] = useState(0);
  const [roundResult, setRoundResult] = useState(null);
  const [myAnswer, setMyAnswer] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    socket.on('new_question', (q) => {
      setQuestion(q);
      setRoundResult(null);
      setMyAnswer(null);
      setAnswerResult(null);
    });

    socket.on('timer_update', (time) => setTimer(time));

    socket.on('round_result', (res) => {
      setRoundResult(res);
    });

    socket.on('answer_result', (res) => {
      setAnswerResult(res);
    });

    socket.on('chat_message', (msg) => {
      setChat(prev => [...prev, msg]);
    });

    return () => {
      socket.off('new_question');
      socket.off('timer_update');
      socket.off('round_result');
      socket.off('answer_result');
      socket.off('chat_message');
    };
  }, [socket]);

  const submitAnswer = (ans) => {
    if (myAnswer) return;
    setMyAnswer(ans);
    socket.emit('submit_answer', { roomId, answer: ans });
  };

  const sendChat = (e) => {
    e.preventDefault();
    if(chatInput.trim()) {
      socket.emit('chat_message', { roomId, text: chatInput, playerName });
      setChatInput('');
    }
  };
  
  const sendReaction = (emoji) => {
    socket.emit('send_reaction', { roomId, emoji, playerName });
  };

  if (!question && !roundResult) return <div className="glass-panel text-center"><h2 className="animate-pulse-glow">Loading Match...</h2></div>;

  return (
    <div style={{ display: 'flex', width: '100%', maxWidth: '1200px', gap: '20px', height: '85vh', flexDirection: 'row' }} className="flex-col-mobile">
      
      {/* LEFT: Game Content */}
      <div className="glass-panel" style={{ flex: 3, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', padding: '40px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ background: 'var(--accent-magenta)', padding: '4px 10px', borderRadius: '15px', color: '#fff', fontSize: '0.8rem', fontWeight: 'bold' }}>
              {question?.level || 'Round'}
            </span>
            <span style={{ marginLeft: '10px', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{question?.type?.replace(/_/g, ' ').toUpperCase()}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: timer <= 3 && !roundResult ? 'var(--accent-red)' : 'var(--accent-cyan)', fontSize: '1.5rem', fontWeight: 'bold' }}>
            <Clock /> 
            <span className={timer <= 3 && !roundResult ? 'animate-pulse-glow' : ''}>{timer}s</span>
          </div>
        </div>

        {/* Action Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop: '20px' }}>
          
          <AnimatePresence mode="wait">
            {!roundResult ? (
              <motion.div key="question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} style={{ width: '100%' }}>
                <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '40px', textTransform: 'none', lineHeight: '1.4' }}>
                  {question?.question}
                </h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                  {question?.options.map(opt => (
                    <button 
                      key={opt}
                      className={`neon-btn ${myAnswer === opt ? 'magenta' : ''}`}
                      style={{ padding: '20px', fontSize: '1.3rem', whiteSpace: 'normal', height: 'auto' }}
                      onClick={() => submitAnswer(opt)}
                      disabled={!!myAnswer}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                
                {answerResult && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ marginTop: '40px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: answerResult.correct ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {answerResult.correct ? <><CheckCircle style={{display:'inline', marginBottom:'-5px'}}/> +{answerResult.points} points!</> : <><XCircle style={{display:'inline', marginBottom:'-5px'}}/> Incorrect</>}
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }} style={{ width: '100%', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', color: 'var(--accent-cyan)' }}>Round Over!</h2>
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '30px', borderRadius: '15px', marginTop: '30px' }}>
                  <p style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '10px' }}>Correct Answer:</p>
                  <h3 style={{ fontSize: '2.5rem', color: 'var(--accent-green)', marginBottom: '20px' }}>{roundResult.answer}</h3>
                  <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', lineHeight: '1.6' }}>{roundResult.explanation}</p>
                </div>
                <p style={{ marginTop: '30px', color: 'var(--accent-magenta)', fontSize: '1.2rem' }} className="animate-pulse-glow">Next round starting soon...</p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* RIGHT: Sidebar Leaderboard & Chat */}
      <div className="glass-panel sidebar-mobile" style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column' }}>
        <h3 className="text-gradient" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '15px' }}>Live Ranks</h3>
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px' }}>
          {(roundResult?.leaderboard || roomData?.players || []).map((p, idx) => (
            <div key={p.id || p.name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', padding: '8px', background: p.name === playerName ? 'rgba(102, 252, 241, 0.1)' : 'transparent', borderRadius: '5px' }}>
              <span>{idx + 1}. {p.name} {p.name === playerName ? '(You)' : ''}</span>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{p.score}</span>
            </div>
          ))}
        </div>

        <h3 className="text-gradient" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '15px' }}>Chat</h3>
        <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '10px', marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {chat.map((msg, i) => (
            <div key={i} style={{ fontSize: '0.9rem' }}>
              {msg.type === 'system' ? (
                <span style={{ color: 'var(--accent-magenta)', fontStyle: 'italic' }}>{msg.text}</span>
              ) : msg.type === 'user' ? (
                <span><strong style={{ color: msg.playerName === playerName ? 'var(--accent-cyan)' : '#fff' }}>{msg.playerName}:</strong> {msg.text}</span>
              ) : (
                <span><strong style={{ color: msg.playerName === playerName ? 'var(--accent-cyan)' : '#fff' }}>{msg.playerName}</strong> reacted {msg.text}</span>
              )}
            </div>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: '5px', marginBottom: '10px', flexWrap: 'wrap' }}>
          {['🔥', '😂', '🤯', '💡'].map(emoji => (
            <button key={emoji} onClick={() => sendReaction(emoji)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontSize: '1.2rem', flex: 1 }}>{emoji}</button>
          ))}
        </div>

        <form onSubmit={sendChat} style={{ display: 'flex', gap: '5px' }}>
          <input 
            className="neon-input" 
            style={{ marginBottom: 0, padding: '8px 12px', flex: 1 }} 
            placeholder="Aa" 
            value={chatInput} 
            onChange={e => setChatInput(e.target.value)} 
          />
          <button type="submit" className="neon-btn" style={{ padding: '8px 15px' }}>Send</button>
        </form>
      </div>

    </div>
  );
}
