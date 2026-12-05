import CanvasState from "../models/CanvasState.js";
import { isDbConnected } from "../config/db.js";

export function upsertElement(elements, incoming) {
  const index = elements.findIndex((item) => item.id === incoming.id);
  if (index === -1) return [...elements, incoming];

  const updated = [...elements];
  updated[index] = incoming;
  return updated;
}

export async function persistElements(roomId, elements) {
  if (!isDbConnected()) return;

  await CanvasState.findOneAndUpdate(
    { roomId },
    { roomId, elements },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
}
