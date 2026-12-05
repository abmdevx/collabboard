import { createServer } from "node:http";
import { Server } from "socket.io";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import app from "./app.js";
import { registerSocketHandlers } from "./socket/index.js";

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: env.clientOrigin,
    methods: ["GET", "POST"],
  },
});

registerSocketHandlers(io);

httpServer.listen(env.port, async () => {
  await connectDatabase();
  console.log(`Server listening on port ${env.port}`);
});
