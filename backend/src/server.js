

import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import { registerWatchPartySocket } from "./socket/watchPartySocket.js";

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

registerWatchPartySocket(io);

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Stream-Lite backend running on port ${PORT}`);
});
