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

const app = express();
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
    res.send('API is running')
});

app.use('/uploads', express.static(path.join(__dirname, '/uploads')));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chat', chatRoutes);
// Allow your Render frontend URL (and localhost for local testing)
// const allowedOrigins = [
//   process.env.FRONTEND_URL,
//   'https://dilipdam-socialmediaapplication-guvi.onrender.com', // or http://localhost:5173 for Vite
// ];
// 2. Serve static files from the React frontend build folder
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// 3. Catch-all route to let React Router handle client-side navigation
app.get("*", (req, res) => {
  res.sendFile(path.resolve(__dirname, "../frontend/dist", "index.html"));
});
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});
app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true // Include this only if you send cookies or auth headers
}));
io.on('connection', (socket) => {
    console.log('New client connected');
  
    socket.on('joinChat', (chatId) => {
      socket.join(chatId);
      console.log(`User joined chat ${chatId}`);
    });
  
    socket.on('sendMessage', (message) => {
      console.log(`Message received from client: ${message.content}`);
      io.to(message.chatId).emit('receiveMessage', message);
      console.log(`Message sent to chat ${message.chatId}: ${message.content}`);
    });
  
    socket.on('disconnect', () => {
      console.log('Client disconnected');
    });
  });
  

const PORT = process.env.PORT || 10000;
server.listen(PORT,'0.0.0.0',() =>{ console.log(`Server is running at PORT ${PORT}`);
                                  });
