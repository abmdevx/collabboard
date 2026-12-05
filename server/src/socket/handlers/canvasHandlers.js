import { getRoomElements, setRoomElements } from "../../utils/memoryStore.js";
import { upsertElement, persistElements } from "../../services/canvasService.js";
import { EVENTS } from "../events.js";

export function registerCanvasHandlers(io, socket) {
  const commit = async (roomId, elements) => {
    setRoomElements(roomId, elements);
    await persistElements(roomId, elements);
  };

  socket.on(EVENTS.DRAW, async ({ roomId, element } = {}) => {
    if (!roomId || !element) return;
    await commit(roomId, upsertElement(getRoomElements(roomId), element));
    socket.to(roomId).emit(EVENTS.SYNC_DRAW, { element });
  });

  socket.on(EVENTS.UPDATE_ELEMENT, async ({ roomId, element } = {}) => {
    if (!roomId || !element) return;
    await commit(roomId, upsertElement(getRoomElements(roomId), element));
    socket.to(roomId).emit(EVENTS.SYNC_UPDATE, { element });
  });

  socket.on(EVENTS.DELETE_ELEMENT, async ({ roomId, elementId } = {}) => {
    if (!roomId || !elementId) return;
    await commit(roomId, getRoomElements(roomId).filter((item) => item.id !== elementId));
    socket.to(roomId).emit(EVENTS.SYNC_DELETE, { elementId });
  });

  socket.on(EVENTS.CLEAR_CANVAS, async ({ roomId } = {}) => {
    if (!roomId) return;
    await commit(roomId, []);
    io.to(roomId).emit(EVENTS.SYNC_CLEAR);
  });

  socket.on(EVENTS.SCENE_CHANGE, async ({ roomId, elements } = {}) => {
    if (!roomId || !Array.isArray(elements)) return;
    await commit(roomId, elements);
    socket.to(roomId).emit(EVENTS.SYNC_SCENE, { elements });
  });

  // UNDO and REDO both replace the whole scene and rebroadcast it.
  for (const event of [EVENTS.UNDO, EVENTS.REDO]) {
    socket.on(event, async ({ roomId, elements } = {}) => {
      if (!roomId || !Array.isArray(elements)) return;
      await commit(roomId, elements);
      socket.to(roomId).emit(EVENTS.SYNC_DRAW, { elements });
    });
  }
}
