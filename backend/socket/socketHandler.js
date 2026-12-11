const { Server } = require("socket.io");

const socketHandler = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("join-room", (roomId) => {
      socket.join(roomId);
      socket.to(roomId).emit("user-joined", socket.id);
    });

    socket.on("call-user", (data) => {
      socket.to(data.to).emit("call-user", { signal: data.signal, from: socket.id });
    });

    socket.on("answer-call", (data) => {
      io.to(data.to).emit("call-accepted", data.signal);
    });

    // Whiteboard Event Add Pannirukkom
    socket.on("draw", (data) => {
      socket.to(data.roomId).emit("draw", data);
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;