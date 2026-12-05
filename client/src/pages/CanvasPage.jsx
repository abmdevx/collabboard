import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Hash, UserRound, UsersRound } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { WhiteboardCanvas } from "../canvas/WhiteboardCanvas";
import { ChatPanel } from "../components/ChatPanel";
import { CursorLayer } from "../components/CursorLayer";
import { Logo } from "../components/Logo";
import { Toolbar } from "../components/Toolbar";
import { VoiceControls } from "../components/VoiceControls";
import { useRoomSocket } from "../hooks/useRoomSocket";
import { useVoiceChat } from "../hooks/useVoiceChat";
import { useBoardStore } from "../store/useBoardStore";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function CanvasPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [copyState, setCopyState] = useState("idle");
  const [isChatVisible, setIsChatVisible] = useState(false);

  const {
    userId,
    socket,
    users,
    elements,
    messages,
    cursors,
    setRoomId,
    setUsers,
    setMessages,
    addUser,
    addMessage,
    removeUser,
    setCursor,
    setElements,
    addOrUpdateElement,
    deleteElement,
    clearElements,
    selectedTool,
    color,
    strokeWidth,
    setSelectedTool,
    setColor,
    setStrokeWidth,
    undo,
    redo,
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
  } = useBoardStore();

  useEffect(() => {
    if (!roomId) {
      navigate("/");
      return;
    }

    setRoomId(roomId);
  }, [navigate, roomId, setRoomId]);

  useEffect(() => {
    async function bootstrap() {
      if (!roomId) {
        return;
      }

      const [roomResponse, canvasResponse] = await Promise.all([
        fetch(`${API_BASE}/room/${roomId}`),
        fetch(`${API_BASE}/canvas/${roomId}`),
      ]);

      if (roomResponse.ok) {
        const room = await roomResponse.json();
        setUsers(room.users || []);
        setMessages(room.chatMessages || []);
      }

      if (canvasResponse.ok) {
        const canvas = await canvasResponse.json();
        setElements(canvas.elements || [], { record: false });
      }
    }

    bootstrap();
  }, [roomId, setElements, setMessages, setUsers]);

  const handlers = useMemo(
    () => ({
      onUserJoined: ({ socketId }) => addUser(socketId),
      onUserLeft: ({ socketId }) => removeUser(socketId),
      onSyncDraw: ({ element, elements: incomingElements }) => {
        if (Array.isArray(incomingElements)) {
          setElements(incomingElements, { record: false });
          return;
        }

        if (element) {
          addOrUpdateElement(element, { record: false });
        }
      },
      onSyncUpdate: ({ element }) => {
        if (element) {
          addOrUpdateElement(element, { record: false });
        }
      },
      onSyncDelete: ({ elementId }) => {
        if (elementId) {
          deleteElement(elementId, { record: false });
        }
      },
      onSyncCursor: ({ socketId, cursor }) => {
        setCursor(socketId, cursor);
      },
      onSyncClear: () => {
        clearElements({ record: false });
      },
      onSyncScene: ({ elements: incomingElements }) => {
        if (Array.isArray(incomingElements)) {
          setElements(incomingElements, { record: false });
        }
      },
      onSyncChatHistory: ({ messages: incomingMessages }) => {
        if (Array.isArray(incomingMessages)) {
          setMessages(incomingMessages);
        }
      },
      onSyncChatMessage: ({ message }) => {
        if (message) {
          addMessage(message);
        }
      },
    }),
    [addMessage, addOrUpdateElement, addUser, clearElements, deleteElement, removeUser, setCursor, setElements, setMessages]
  );

  useRoomSocket(roomId, handlers);

  const {
    joinVoice,
    leaveVoice,
    toggleMute,
    isJoining,
    isInVoice,
    isMuted,
    isSpeaking,
    activeSpeakerIds,
    participantCount,
    remotePeers,
    error: voiceError,
  } = useVoiceChat({ roomId, socket, userId });

  async function handleSave() {
    await fetch(`${API_BASE}/canvas/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, elements }),
    });
  }

  function handleClear() {
    clearElements();
    socket?.emit("CLEAR_CANVAS", { roomId });
  }

  function handleSendMessage(text) {
    socket?.emit("SEND_CHAT_MESSAGE", {
      roomId,
      message: {
        id: `msg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        userId,
        text,
        createdAt: new Date().toISOString(),
      },
    });
  }

  async function handleCopyRoomCode() {
    if (!roomId) {
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(roomId);
      } else {
        const input = document.createElement("input");
        input.value = roomId;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }

      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1400);
    } catch {
      setCopyState("error");
      window.setTimeout(() => setCopyState("idle"), 1800);
    }
  }

  return (
    <main className="flex h-screen flex-col bg-ink text-white">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-ink px-4 py-2.5">
        <button type="button" onClick={() => navigate("/")} className="rounded-lg" aria-label="Back to home">
          <Logo markClassName="h-8 w-8" textClassName="hidden text-lg sm:inline" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          {copyState === "copied" ? (
            <span className="rounded-md bg-brand-cyan/15 px-2 py-1 text-xs text-brand-cyan" role="status">
              Room code copied
            </span>
          ) : null}
          {copyState === "error" ? (
            <span className="rounded-md bg-brand-pink/15 px-2 py-1 text-xs text-brand-pink" role="alert">
              Copy failed
            </span>
          ) : null}

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-ink-700 py-1 pl-2.5 pr-1">
            <Hash size={14} className="text-slate-400" aria-hidden="true" />
            <span className="font-mono text-xs text-slate-200" title="Room code">
              {roomId}
            </span>
            <button
              type="button"
              onClick={handleCopyRoomCode}
              className="ml-1 rounded-md bg-brand-violet p-1.5 text-white transition hover:bg-brand-lavender hover:text-ink"
              aria-label={copyState === "copied" ? "Room code copied" : "Copy room code"}
              title={copyState === "copied" ? "Room code copied" : "Copy room code"}
            >
              {copyState === "copied" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            </button>
          </div>

          <span
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-700 px-2.5 py-1.5 text-xs text-slate-200"
            title="People in this room"
            aria-label={`Total users ${users.length + 1}`}
          >
            <UsersRound size={14} className="text-brand-cyan" aria-hidden="true" />
            {users.length + 1}
          </span>

          <span
            className="hidden max-w-[150px] items-center gap-1.5 rounded-lg border border-white/10 bg-ink-700 px-2.5 py-1.5 text-xs text-slate-200 md:flex"
            title="Your user ID"
            aria-label={`Your user ID ${userId}`}
          >
            <UserRound size={14} className="shrink-0 text-brand-pink" aria-hidden="true" />
            <span className="truncate">{userId}</span>
          </span>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <WhiteboardCanvas
          elements={elements}
          roomId={roomId}
          socket={socket}
          setElements={setElements}
          selectedTool={selectedTool}
          color={color}
          strokeWidth={strokeWidth}
          userId={userId}
          fontFamily={fontFamily}
          fontSize={fontSize}
        />
        <CursorLayer cursors={cursors} />

        <div className="pointer-events-none absolute inset-x-3 top-3 z-40 flex justify-center">
          <div className="pointer-events-auto max-w-full">
            <Toolbar
              onClear={handleClear}
              onSave={handleSave}
              selectedTool={selectedTool}
              onToolChange={setSelectedTool}
              color={color}
              onColorChange={setColor}
              strokeWidth={strokeWidth}
              onStrokeWidthChange={setStrokeWidth}
              onUndo={() => {
                const nextElements = undo();
                socket?.emit("SCENE_CHANGE", { roomId, elements: nextElements });
              }}
              onRedo={() => {
                const nextElements = redo();
                socket?.emit("SCENE_CHANGE", { roomId, elements: nextElements });
              }}
              fontFamily={fontFamily}
              onFontFamilyChange={setFontFamily}
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
            />
          </div>
        </div>

        <VoiceControls
          isJoining={isJoining}
          isInVoice={isInVoice}
          isMuted={isMuted}
          isSpeaking={isSpeaking}
          activeSpeakerIds={activeSpeakerIds}
          participantCount={participantCount}
          onJoin={joinVoice}
          onLeave={leaveVoice}
          onToggleMute={toggleMute}
          remotePeers={remotePeers}
          error={voiceError}
          isChatVisible={isChatVisible}
          onChatToggle={() => setIsChatVisible((visible) => !visible)}
        />

        {isChatVisible ? (
          <ChatPanel
            userId={userId}
            messages={messages}
            onSendMessage={handleSendMessage}
            onClose={() => setIsChatVisible(false)}
          />
        ) : null}
      </div>
    </main>
  );
}
