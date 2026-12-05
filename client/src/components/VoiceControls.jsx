import { useEffect, useRef } from "react";
import { MessageCircle, Mic, MicOff, PhoneOff, UsersRound } from "lucide-react";

function RemoteAudio({ stream }) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.srcObject = stream;
  }, [stream]);

  return <audio ref={audioRef} autoPlay playsInline />;
}

export function VoiceControls({
  isJoining,
  isInVoice,
  isMuted,
  isSpeaking,
  activeSpeakerIds,
  participantCount,
  onJoin,
  onLeave,
  onToggleMute,
  remotePeers,
  error,
  isChatVisible,
  onChatToggle,
}) {
  return (
    <>
      <div className="absolute bottom-4 left-1/2 z-30 -translate-x-1/2">
        <div className="panel-in flex items-center gap-1.5 rounded-full border border-white/10 bg-ink/90 p-1.5 shadow-2xl shadow-black/40 backdrop-blur">
          {!isInVoice ? (
            <button
              type="button"
              onClick={onJoin}
              disabled={isJoining}
              className="inline-flex items-center gap-2 rounded-full bg-brand-violet px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-lavender hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
              aria-label={isJoining ? "Joining voice" : "Join voice"}
              title={isJoining ? "Joining voice" : "Join voice"}
            >
              <Mic size={16} aria-hidden="true" />
              {isJoining ? "Joining..." : "Join voice"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleMute}
                className={`rounded-full p-2.5 transition ${
                  isMuted ? "bg-brand-pink/20 text-brand-pink" : "bg-white/10 text-white hover:bg-white/20"
                }`}
                aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                title={isMuted ? "Unmute microphone" : "Mute microphone"}
              >
                {isMuted ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={onLeave}
                className="rounded-full bg-brand-pink p-2.5 text-white transition hover:bg-brand-pink/80"
                aria-label="Leave voice"
                title="Leave voice"
              >
                <PhoneOff size={16} aria-hidden="true" />
              </button>
            </>
          )}

          <span
            className="flex items-center gap-1.5 px-2 text-xs text-slate-300"
            title={`Voice participants: ${participantCount}`}
          >
            <UsersRound size={14} aria-hidden="true" />
            {participantCount}
          </span>

          <span className="h-5 w-px bg-white/10" />

          <button
            type="button"
            onClick={onChatToggle}
            className={`rounded-full p-2.5 transition ${
              isChatVisible ? "bg-brand-cyan text-ink" : "bg-white/10 text-white hover:bg-white/20"
            }`}
            aria-pressed={isChatVisible}
            aria-label={isChatVisible ? "Close chat" : "Open chat"}
            title={isChatVisible ? "Close chat" : "Open chat"}
          >
            <MessageCircle size={16} aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <p className="absolute bottom-full left-1/2 mb-2 w-max max-w-[280px] -translate-x-1/2 rounded-lg bg-brand-pink/15 px-3 py-1.5 text-center text-xs text-brand-pink">
            {error}
          </p>
        ) : null}

        <div className="hidden">
          {remotePeers.map((peer) => (
            <RemoteAudio key={peer.socketId} stream={peer.stream} />
          ))}
        </div>
      </div>

      {(isSpeaking || activeSpeakerIds.length > 0) && (
        <div className="pointer-events-none absolute bottom-20 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
          {isSpeaking ? (
            <span className="rounded-full border border-brand-cyan/40 bg-brand-cyan/15 px-3 py-1.5 text-xs font-medium text-brand-cyan shadow-lg">
              You are speaking
            </span>
          ) : null}
          {activeSpeakerIds.map((socketId) => (
            <span
              key={socketId}
              className="rounded-full border border-brand-lavender/40 bg-brand-violet/20 px-3 py-1.5 text-xs font-medium text-brand-lavender shadow-lg"
            >
              {`User ${socketId.slice(0, 6)} speaking`}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
