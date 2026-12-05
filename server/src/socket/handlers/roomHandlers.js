import Room from "../../models/Room.js";
import CanvasState from "../../models/CanvasState.js";
import { isDbConnected } from "../../config/db.js";
import { ensureRoom } from "../../services/roomService.js";
import {
  getRoomUsers,
  setRoomUsers,
  getRoomElements,
  setRoomElements,
  getRoomMessages,
  setRoomMessages,
} from "../../utils/memoryStore.js";
import { EVENTS } from "../events.js";

export function registerRoomHandlers(io, socket, session) {
  socket.on(EVENTS.JOIN_ROOM, async ({ roomId, userId } = {}) => {
    if (!roomId) return;

    try {
      await ensureRoom(roomId);
      socket.join(roomId);
      session.roomId = roomId;

      const users = Array.from(new Set([...getRoomUsers(roomId), socket.id]));
      setRoomUsers(roomId, users);

      let room = null;
      let canvas = null;
      if (isDbConnected()) {
        await Room.findOneAndUpdate({ roomId }, { users }, { returnDocument: "after" });
        room = await Room.findOne({ roomId }).lean();
        canvas = await CanvasState.findOne({ roomId }).lean();
      }

      const elements = canvas?.elements || getRoomElements(roomId);
      setRoomElements(roomId, elements);

      const chatMessages = room?.chatMessages || getRoomMessages(roomId);
      setRoomMessages(roomId, chatMessages);

      socket.emit(EVENTS.SYNC_DRAW, { elements });
      socket.emit(EVENTS.SYNC_CHAT_HISTORY, { messages: chatMessages });
      socket.to(roomId).emit(EVENTS.USER_JOINED, { socketId: socket.id, userId: userId || socket.id });
    } catch (error) {
      console.error("JOIN_ROOM failed:", error.message);
    }
  });

  socket.on(EVENTS.CURSOR_MOVE, ({ roomId, cursor } = {}) => {
    if (!roomId || !cursor) return;
    socket.to(roomId).emit(EVENTS.SYNC_CURSOR, { socketId: socket.id, cursor });
  });
}

/** Called from the central disconnect handler. */
export async function leaveRoom(socket, roomId) {
  if (!roomId) return;

  try {
    const users = getRoomUsers(roomId).filter((id) => id !== socket.id);
    setRoomUsers(roomId, users);

    if (isDbConnected()) {
      await Room.findOneAndUpdate({ roomId }, { users }, { returnDocument: "after" });
    }

    socket.to(roomId).emit(EVENTS.USER_LEFT, { socketId: socket.id });
  } catch (error) {
    console.error("disconnect cleanup failed:", error.message);
  }
}
