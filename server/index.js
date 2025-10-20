const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

let waitingUsers = [];
const engagedUsers = new Set();

app.get("/", (_req, res) => {
  console.log("server connected");
  res.send("GlobalConnect server is running");
});

io.on("connection", (socket) => {
  console.log("a user connected:", socket.id);

  socket.on("chat:message", (payload) => {
    try {
      const sanitized = {
        username: String(payload?.username || "Anon").slice(0, 32),
        text: String(payload?.text || "").slice(0, 1000),
        id: socket.id,
      };
      if (!sanitized.text) return;

      io.emit("chat:message", sanitized);
    } catch (error) {
      console.error("Failed to handle chat:message", error);
    }
  });

  socket.on('stranger:find', () => {
    if (engagedUsers.has(socket.id)) {
      console.log(`${socket.id} is already chatting`);
      return;
    }

    waitingUsers = waitingUsers.filter(s => s.id !== socket.id);

    const partnerIndex = waitingUsers.findIndex(s => s.id !== socket.id && s.connected && !engagedUsers.has(s.id));

    if (partnerIndex !== -1) {
      const partner = waitingUsers.splice(partnerIndex, 1)[0];

      const roomId = `room-${socket.id}-${partner.id}`;
      socket.join(roomId);
      partner.join(roomId);

      socket.data.roomId = roomId;
      partner.data.roomId = roomId;

      engagedUsers.add(socket.id);
      engagedUsers.add(partner.id);

      console.log(`Paired ${socket.id} with ${partner.id} in ${roomId}`);
      socket.emit('stranger:found', { roomId });
      partner.emit('stranger:found', { roomId });
    } else {
      waitingUsers.push(socket);
      socket.emit('stranger:waiting');
      console.log(`${socket.id} waiting for partner`);
    }
  });

  socket.on('stranger:message', (payload) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    const msg = {
      text: String(payload?.text || '').slice(0, 1000),
      id: socket.id,
      createdAt: new Date().toISOString(),
    };

    io.to(roomId).emit('stranger:message', msg);
  });

  socket.on('stranger:next', () => {
    leaveRoom(socket);
    socket.emit('stranger:find');
  });

  socket.on('disconnect', () => {
    console.log('Disconnected:', socket.id);
    removeFromQueue(socket);
    leaveRoom(socket);
  });

  function removeFromQueue(socket) {
    waitingUsers = waitingUsers.filter(s => s.id !== socket.id);
  }

  function leaveRoom(socket) {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    const clients = Array.from(io.sockets.adapter.rooms.get(roomId) || []);
    for (const clientId of clients) {
      const clientSocket = io.sockets.sockets.get(clientId);
      if (clientSocket) {
        clientSocket.leave(roomId);
        engagedUsers.delete(clientSocket.id);
        clientSocket.data.roomId = null;

        if (clientSocket.id !== socket.id) {
          clientSocket.emit('stranger:left');
        }
      }
    }

    socket.data.roomId = null;
    engagedUsers.delete(socket.id);
  }
});

async function start() {
  const port = Number(process.env.PORT || 5000);
  try {
    server.listen(port, () => console.log(`Server listening on port ${port}`));
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();
