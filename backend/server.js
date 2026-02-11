require("dotenv").config();
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

// UPDATED: Path corrected to look inside the 'services' folder
const socketService = require("./services/socketService"); 

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // Allows your mobile app to connect
  },
});

// Robust connection check to prevent 'app crashed' on DB failure
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1); 
  });

// Initialize Socket logic
socketService(io);

const PORT = process.env.PORT || 3000;

// "0.0.0.0" is critical for allowing your Android emulator/phone to find the server
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Access via Wi-Fi at: http://192.168.0.109:${PORT}`);
});