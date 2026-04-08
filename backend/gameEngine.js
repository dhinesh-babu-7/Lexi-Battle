import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const questionsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'questions.json'), 'utf8'));

const MAX_PLAYERS = 50;
const ROUND_TIMES = {
  'Easy': 15, // Think
  'Medium': 10, // Rapid
  'Hard': 5  // Flash
};

export const rooms = new Map();

export function getRooms() {
  return rooms;
}

export function initGameEvents(io, socket) {
  socket.on('create_room', ({ roomId, playerName }) => {
    if (rooms.has(roomId)) {
      socket.emit('error', 'Room already exists.');
      return;
    }
    const newRoom = {
      id: roomId,
      host: socket.id,
      players: [{ id: socket.id, name: playerName, score: 0, hasAnswered: false }],
      status: 'waiting', 
      currentQuestionIndex: 0,
      questions: [],
      timer: 0,
      activeTimer: null
    };
    rooms.set(roomId, newRoom);
    socket.join(roomId);
    io.to(roomId).emit('room_update', getSafeRoom(newRoom));
  });

  socket.on('join_room', ({ roomId, playerName }) => {
    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('error', 'Room not found.');
      return;
    }
    if (room.players.length >= MAX_PLAYERS) {
      socket.emit('error', 'Room is full.');
      return;
    }
    if (room.status !== 'waiting') {
      socket.emit('error', 'Game already started.');
      return;
    }
    
    if (room.players.find(p => p.name === playerName)) {
        playerName = playerName + Math.floor(Math.random() * 100);
    }
    
    room.players.push({ id: socket.id, name: playerName, score: 0, hasAnswered: false });
    socket.join(roomId);
    
    io.to(roomId).emit('room_update', getSafeRoom(room));
    io.to(roomId).emit('chat_message', { type: 'system', text: `${playerName} joined the room.` });
  });

  socket.on('start_game', ({ roomId }) => {
    const room = rooms.get(roomId);
    if (room && room.host === socket.id && room.status === 'waiting') {
      room.status = 'playing';
      room.questions = questionsData.sort(() => 0.5 - Math.random()).slice(0, 5); // Pick 5 random
      room.currentQuestionIndex = 0;
      io.to(roomId).emit('game_started');
      sendNextQuestion(io, room);
    }
  });

  socket.on('submit_answer', ({ roomId, answer }) => {
    const room = rooms.get(roomId);
    if (room && room.status === 'playing') {
      const currentQ = room.questions[room.currentQuestionIndex];
      const timeRemaining = room.timer;
      const player = room.players.find(p => p.id === socket.id);
      
      if (player && !player.hasAnswered) {
        player.hasAnswered = true;
        
        if (currentQ.answer === answer) {
          const points = 10 + (timeRemaining * 2);
          player.score += points;
          socket.emit('answer_result', { correct: true, points });
        } else {
          socket.emit('answer_result', { correct: false, points: 0 });
        }
      }
    }
  });

  socket.on('chat_message', ({ roomId, text, playerName }) => {
    io.to(roomId).emit('chat_message', { type: 'user', playerName, text });
  });

  socket.on('send_reaction', ({ roomId, emoji, playerName }) => {
    io.to(roomId).emit('chat_message', { type: 'reaction', playerName, text: emoji });
  });

  socket.on('disconnecting', () => {
    for (const roomId of socket.rooms) {
      if (roomId !== socket.id) {
        const room = rooms.get(roomId);
        if (room) {
          room.players = room.players.filter(p => p.id !== socket.id);
          if (room.players.length === 0) {
            clearInterval(room.activeTimer);
            rooms.delete(roomId);
          } else {
            if (room.host === socket.id) {
              room.host = room.players[0].id;
            }
            io.to(roomId).emit('room_update', getSafeRoom(room));
          }
        }
      }
    }
  });
}

// Get safe room data without circular refs or secrets (like question answers)
function getSafeRoom(room) {
  return {
    id: room.id,
    host: room.host,
    status: room.status,
    players: room.players.map(p => ({ id: p.id, name: p.name, score: p.score, hasAnswered: p.hasAnswered }))
  };
}

function sendNextQuestion(io, room) {
  if (room.currentQuestionIndex >= room.questions.length) {
    room.status = 'finished';
    room.players.sort((a, b) => b.score - a.score);
    io.to(room.id).emit('game_over', getSafeRoom(room));
    return;
  }

  room.players.forEach(p => p.hasAnswered = false);

  const question = room.questions[room.currentQuestionIndex];
  const clientQuestion = {
    id: question.id,
    level: question.level,
    type: question.type,
    question: question.question,
    options: question.options
  };

  room.timer = ROUND_TIMES[question.level] || 10;
  
  io.to(room.id).emit('new_question', clientQuestion);

  if (room.activeTimer) clearInterval(room.activeTimer);

  room.activeTimer = setInterval(() => {
    room.timer--;
    io.to(room.id).emit('timer_update', room.timer);

    if (room.timer <= 0) {
      clearInterval(room.activeTimer);
      // Wait time: Intermission
      io.to(room.id).emit('round_result', { 
        answer: question.answer, 
        explanation: question.explanation,
        leaderboard: room.players.map(p => ({name: p.name, score: p.score})).sort((a,b) => b.score - a.score)
      });
      room.currentQuestionIndex++;
      
      setTimeout(() => {
        sendNextQuestion(io, room);
      }, 5000);
    }
  }, 1000);
}
