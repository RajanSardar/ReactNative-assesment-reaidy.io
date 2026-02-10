const Board = require('../models/Board');

const socketService = (io) => {
    io.on('connection', (socket) => {
        console.log('User Connected:', socket.id);

        // 1. When a user joins, find the board and send existing strokes
        socket.on('join-room', async (roomId) => {
            socket.join(roomId);
            try {
                const board = await Board.findOne({ roomId });
                if (board && board.strokes.length > 0) {
                    socket.emit('load-board', board.strokes);
                }
            } catch (err) {
                console.error("Error loading board:", err);
            }
        });

        // 2. Real-time broadcast
        socket.on('draw-stroke', (data) => {
            socket.to(data.roomId).emit('draw-stroke', data.stroke);
        });

        // 3. PERSISTENCE: Save to MongoDB
        socket.on('save-drawing', async (data) => {
    try {
        const updatedBoard = await Board.findOneAndUpdate(
            { roomId: data.roomId.toString() }, // Ensure roomId is a string
            { 
                $push: { strokes: data.stroke }, 
                $set: { lastUpdated: Date.now() } 
            },
            { upsert: true, new: true } 
        );
        console.log(`Saved to DB. Room ${data.roomId} now has ${updatedBoard.strokes.length} strokes.`);
    } catch (err) {
        console.error("DB Save Error:", err);
    }
});

        socket.on('disconnect', () => console.log('User Disconnected'));
    });
};

module.exports = socketService;