const roomUsers = new Map();
const roomElements = new Map();
const roomMessages = new Map();
const roomVoiceUsers = new Map();
const roomMeta = new Map();

export function ensureRoomMeta(roomId) {
  if (!roomMeta.has(roomId)) {
    roomMeta.set(roomId, { roomId, createdAt: new Date() });
  }
  return roomMeta.get(roomId);
}

export const getRoomMeta = (roomId) => roomMeta.get(roomId) || null;

export const getRoomUsers = (roomId) => roomUsers.get(roomId) || [];

export function setRoomUsers(roomId, users) {
  roomUsers.set(roomId, users);
  ensureRoomMeta(roomId);
}

export const getRoomElements = (roomId) => roomElements.get(roomId) || [];

export function setRoomElements(roomId, elements) {
  roomElements.set(roomId, elements);
  ensureRoomMeta(roomId);
}

export const getRoomMessages = (roomId) => roomMessages.get(roomId) || [];

export function setRoomMessages(roomId, messages) {
  roomMessages.set(roomId, messages);
  ensureRoomMeta(roomId);
}

export function addRoomMessage(roomId, message, limit = 100) {
  const next = [...getRoomMessages(roomId), message].slice(-limit);
  setRoomMessages(roomId, next);
  return next;
}

export const getRoomVoiceUsers = (roomId) => roomVoiceUsers.get(roomId) || new Set();

export const setRoomVoiceUsers = (roomId, users) => {
  roomVoiceUsers.set(roomId, users);
};
