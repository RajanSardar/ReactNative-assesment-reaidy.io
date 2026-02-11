// Path: backend/services/socketService.js
const Board = require("../models/Board"); 

const socketService = (io) => {
  io.on("connection", (socket) => {
    console.log("✔ New Device Connected:", socket.id);

    socket.on("join-room", async (roomId) => {
      const roomStr = String(roomId);

      // Force isolation: Leave old rooms
      const currentRooms = Array.from(socket.rooms);
      currentRooms.forEach((room) => {
        if (room !== socket.id) socket.leave(room);
      });

      socket.join(roomStr);
      console.log(`👤 Socket ${socket.id} joined Room: ${roomStr}`);

      try {
        const board = await Board.findOne({ roomId: roomStr });
        if (board) {
          socket.emit("load-board", { strokes: board.strokes }); 
        }
      } catch (err) {
        console.error("❌ Join Error:", err.message);
      }
    });

    // CRITICAL: THE COLLABORATION TRIGGER
    // Path: backend/services/socketService.js

socket.on("draw-stroke", async (data) => {
  const { roomId, stroke } = data;
  if (!roomId || !stroke) return;

  const roomStr = String(roomId);

  // BROADCAST: Use 'socket.to' to send to everyone in the room EXCEPT the sender
  socket.to(roomStr).emit("draw-stroke", stroke);
  
  console.log(`📡 Stroke broadcasted from ${socket.id} to Room ${roomStr}`);

  // PERSIST: Keep this for later once collaboration is verified
  try {
    await Board.findOneAndUpdate(
      { roomId: roomStr },
      { $push: { strokes: stroke } },
      { upsert: true }
    );
  } catch (err) {
    console.error("❌ Persistence Error:", err.message);
  }
});

    socket.on("disconnect", () => console.log("🔌 Device Disconnected"));
  });
};

module.exports = socketService;