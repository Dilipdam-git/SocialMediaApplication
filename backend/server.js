const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const chatRoutes = require('./routes/chatRoutes');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

// 1. Setup CORS before routes
const allowedOrigins = [
  process.env.FRONTEND_URL,
  
  'http://localhost:5173',
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());

// 2. Static uploads & API routes
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chat', chatRoutes);

// 3. Serve React frontend (Update 'frontend' if your folder has a different name)
// 3. Serve React frontend from frontend/npxcreateapp/build
// const frontendBuildPath = path.join(__dirname, '../frontend/build');
// app.use(express.static(frontendBuildPath));


// app.get('*', (req, res) => {
//   res.sendFile(path.resolve(frontendBuildPath, 'index.html'));
// });

// 4. Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log('New client connected');

  socket.on('joinChat', (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat ${chatId}`);
  });

  socket.on('sendMessage', (message) => {
    io.to(message.chatId).emit('receiveMessage', message);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running at PORT ${PORT}`);
});
