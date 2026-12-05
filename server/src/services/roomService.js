import Room from "../models/Room.js";
import { isDbConnected } from "../config/db.js";
import { ensureRoomMeta } from "../utils/memoryStore.js";

/** Make sure a room exists in memory and, when connected, in MongoDB. */
export async function ensureRoom(roomId) {
  ensureRoomMeta(roomId);
  if (!isDbConnected()) return;

  const exists = await Room.exists({ roomId });
  if (!exists) {
    await Room.create({ roomId, users: [] });
  }
}
