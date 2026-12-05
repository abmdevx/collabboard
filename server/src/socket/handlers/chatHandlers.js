import Room from "../../models/Room.js";
import { isDbConnected } from "../../config/db.js";
import { addRoomMessage } from "../../utils/memoryStore.js";
import { EVENTS } from "../events.js";

const CHAT_HISTORY_LIMIT = 100;

export function registerChatHandlers(io, socket) {
  socket.on(EVENTS.SEND_CHAT_MESSAGE, async ({ roomId, message } = {}) => {
    if (!roomId || !message) return;

    const text = typeof message.text === "string" ? message.text.trim() : "";
    if (!text) return;

    const userId =
      typeof message.userId === "string" && message.userId.trim() ? message.userId.trim() : "anonymous";

    const normalizedMessage = {
      id: message.id || `msg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      text,
      userId,
      createdAt: message.createdAt || new Date().toISOString(),
    };

    const messages = addRoomMessage(roomId, normalizedMessage, CHAT_HISTORY_LIMIT);

    if (isDbConnected()) {
      await Room.findOneAndUpdate(
        { roomId },
        { chatMessages: messages },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
    }

    io.to(roomId).emit(EVENTS.SYNC_CHAT_MESSAGE, { message: normalizedMessage });
  });
}
