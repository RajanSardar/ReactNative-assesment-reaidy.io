// Path: backend/services/socketService.js

const Board = require("../models/Board");

const socketService = (io) => {
  io.on("connection", (socket) => {
    console.log("New Device Connected:", socket.id);

    socket.on("join-room", async (roomId) => {
      const roomStr = String(roomId);

      //TO LEAVE PREVIOUS ROOM 
      const currentRooms = Array.from(socket.rooms);
      currentRooms.forEach((room) => {
        if (room !== socket.id) socket.leave(room);
      });

      //TO JOIN NEW ROOM 
      socket.join(roomStr);
      console.log(`Socket ${socket.id} joined Room: ${roomStr}`);

      try {
        const board = await Board.findOne({ roomId: roomStr });

        if (board && board.strokes) {
          console.log(`Sending ${board.strokes.length} strokes to ${socket.id}`);
          socket.emit("load-board", { strokes: board.strokes });
        } else {
          console.log("No previous board data found");
          socket.emit("load-board", { strokes: [] });
        }
      } catch (err) {
        console.error("Join Error:", err.message);
      }
    });

    socket.on("draw-stroke", async (data) => {
      const { roomId, stroke } = data;

      if (!roomId || !stroke) {
        console.log("Invalid stroke data received");
        return;
      }

      const roomStr = String(roomId);

      //Send object (not raw string)
      socket.to(roomStr).emit("draw-stroke", {
        stroke: stroke,
      });

      console.log(`Stroke broadcasted from ${socket.id} to Room ${roomStr}`);

      try {
        await Board.findOneAndUpdate(
          { roomId: roomStr },
          { $push: { strokes: stroke } },
          { upsert: true }
        );
      } catch (err) {
        console.error("Persistence Error:", err.message);
      }
    });

    socket.on("disconnect", () => {
      console.log("Device Disconnected:", socket.id);
    });
  });
};

module.exports = socketService;