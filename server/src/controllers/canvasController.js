import CanvasState from "../models/CanvasState.js";
import { isDbConnected } from "../config/db.js";
import { getRoomElements, setRoomElements } from "../utils/memoryStore.js";
import { persistElements } from "../services/canvasService.js";

export async function saveCanvas(req, res) {
  try {
    const { roomId, elements } = req.body;

    if (!roomId || !Array.isArray(elements)) {
      return res.status(400).json({ message: "roomId and elements are required" });
    }

    await persistElements(roomId, elements);
    setRoomElements(roomId, elements);

    return res.status(200).json({ message: "Canvas saved" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to save canvas", error: error.message });
  }
}

export async function getCanvas(req, res) {
  try {
    const { roomId } = req.params;
    const canvas = isDbConnected() ? await CanvasState.findOne({ roomId }).lean() : null;

    if (!canvas) {
      return res.status(200).json({ roomId, elements: getRoomElements(roomId) });
    }

    const elements = canvas.elements || [];
    setRoomElements(roomId, elements);
    return res.status(200).json({ roomId, elements });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch canvas", error: error.message });
  }
}
