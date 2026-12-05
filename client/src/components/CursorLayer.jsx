import { MousePointer2 } from "lucide-react";

const CURSOR_COLORS = ["#7C5CFF", "#22D3EE", "#FF6B8A", "#FFB547", "#34D399"];

function colorFromId(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }

  return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length];
}

export function CursorLayer({ cursors }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Object.entries(cursors).map(([socketId, cursor]) => {
        const color = colorFromId(socketId);

        return (
          <div
            key={socketId}
            className="absolute flex items-start gap-1"
            style={{ left: cursor.x, top: cursor.y, color, transform: "translate(-2px, -2px)" }}
          >
            <MousePointer2 size={18} fill="currentColor" strokeWidth={1.5} />
            <span
              className="mt-3 rounded-full px-2 py-0.5 text-[10px] font-semibold text-ink shadow"
              style={{ backgroundColor: color }}
            >
              {socketId.slice(0, 6)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
