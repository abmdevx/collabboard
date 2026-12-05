import { getRoomVoiceUsers, setRoomVoiceUsers } from "../../utils/memoryStore.js";
import { EVENTS } from "../events.js";

export function registerVoiceHandlers(io, socket, session) {
  socket.on(EVENTS.VOICE_JOIN, ({ roomId, userId } = {}) => {
    if (!roomId) return;

    const users = new Set(getRoomVoiceUsers(roomId));
    users.add(socket.id);
    setRoomVoiceUsers(roomId, users);
    session.voiceRoomId = roomId;

    socket.emit(EVENTS.VOICE_PARTICIPANTS, {
      participants: Array.from(users).filter((id) => id !== socket.id),
    });
    socket.to(roomId).emit(EVENTS.VOICE_USER_JOINED, {
      socketId: socket.id,
      userId: userId || socket.id,
    });
  });

  socket.on(EVENTS.VOICE_SIGNAL, ({ roomId, targetSocketId, signal } = {}) => {
    if (!roomId || !targetSocketId || !signal) return;
    io.to(targetSocketId).emit(EVENTS.VOICE_SIGNAL, { roomId, fromSocketId: socket.id, signal });
  });

  socket.on(EVENTS.VOICE_LEAVE, ({ roomId } = {}) => {
    if (!roomId) return;
    leaveVoice(socket, roomId);
    session.voiceRoomId = null;
  });

  socket.on(EVENTS.VOICE_ACTIVITY, ({ roomId, isSpeaking } = {}) => {
    if (!roomId || typeof isSpeaking !== "boolean") return;
    socket.to(roomId).emit(EVENTS.VOICE_ACTIVITY, { socketId: socket.id, isSpeaking });
  });
}

export function leaveVoice(socket, roomId) {
  const users = new Set(getRoomVoiceUsers(roomId));
  users.delete(socket.id);
  setRoomVoiceUsers(roomId, users);
  socket.to(roomId).emit(EVENTS.VOICE_USER_LEFT, { socketId: socket.id });
}
