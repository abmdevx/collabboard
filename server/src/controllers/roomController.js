import Room from "../models/Room.js";
import { isDbConnected } from "../config/db.js";
import { generateRoomId } from "../utils/roomId.js";
import {
  getRoomUsers,
  ensureRoomMeta,
  getRoomMeta,
  getRoomMessages,
  setRoomMessages,
} from "../utils/memoryStore.js";

export async function createRoom(req, res) {
  try {
    const roomId = generateRoomId();

    if (isDbConnected()) {
      const room = await Room.create({ roomId, users: [] });
      return res.status(201).json({ roomId: room.roomId, createdAt: room.createdAt });
    }

    const room = ensureRoomMeta(roomId);
    return res.status(201).json({ roomId: room.roomId, createdAt: room.createdAt });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create room", error: error.message });
  }
}

export async function getRoom(req, res) {
  try {
    const { roomId } = req.params;
    const dbConnected = isDbConnected();
    const room = dbConnected ? await Room.findOne({ roomId }).lean() : getRoomMeta(roomId);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    let messages = getRoomMessages(roomId);
    if (dbConnected) {
      messages = room.chatMessages || [];
      setRoomMessages(roomId, messages);
    }

    return res.status(200).json({
      roomId,
      users: getRoomUsers(roomId),
      chatMessages: messages,
      createdAt: room.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch room", error: error.message });
  }
}
