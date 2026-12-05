import { registerRoomHandlers, leaveRoom } from "./handlers/roomHandlers.js";
import { registerCanvasHandlers } from "./handlers/canvasHandlers.js";
import { registerChatHandlers } from "./handlers/chatHandlers.js";
import { registerVoiceHandlers, leaveVoice } from "./handlers/voiceHandlers.js";

export function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    // Per-connection state shared between handler modules.
    const session = { roomId: null, voiceRoomId: null };

    registerRoomHandlers(io, socket, session);
    registerCanvasHandlers(io, socket);
    registerChatHandlers(io, socket);
    registerVoiceHandlers(io, socket, session);

    socket.on("disconnect", async () => {
      await leaveRoom(socket, session.roomId);
      if (session.voiceRoomId) {
        leaveVoice(socket, session.voiceRoomId);
      }
    });
  });
}
