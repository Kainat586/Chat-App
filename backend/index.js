const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`✅ Connected: ${socket.id}`);

  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`📌 ${socket.id} joined room: ${room}`);
  });

  socket.on('send_message', (data) => {
    io.in(data.room).emit('receive_message', data);
    console.log(`📤 Message from ${data.name}: ${data.message}`);
  });

  socket.on('typing', (data) => {
    socket.to(data.room).emit('user_typing', data.name);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Disconnected: ${socket.id}`);
  });
});

server.listen(3001, () => {
  console.log('🚀 Server running on http://localhost:3001');
});
