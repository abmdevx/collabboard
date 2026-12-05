import { useState } from "react";
import { ArrowRight, Check, MessageCircle, Mic, MousePointer2, Pencil, Plus, UsersRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FEATURES = [
  { icon: Pencil, title: "Draw and shape", text: "Pencil, lines, shapes, arrows and text with undo and redo." },
  { icon: UsersRound, title: "Live cursors", text: "See every teammate move and sketch the moment they do." },
  { icon: Mic, title: "Voice and chat", text: "Talk it through in the room or drop a quick message." },
];

export function HomePage() {
  const navigate = useNavigate();
  const [roomInput, setRoomInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateRoom() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/room/create`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to create room");
      }

      const data = await response.json();
      navigate(`/room/${data.roomId}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleJoinRoom(event) {
    event.preventDefault();

    if (!roomInput.trim()) {
      setError("Enter a room id to join.");
      return;
    }

    navigate(`/room/${roomInput.trim()}`);
  }

  return (
    <main className="dot-grid relative min-h-screen overflow-hidden bg-ink px-5 py-5 text-white md:px-10 md:py-7">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-violet/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-1/3 h-[24rem] w-[24rem] rounded-full bg-brand-cyan/10 blur-3xl" />

      <nav className="relative mx-auto flex max-w-7xl items-center justify-between">
        <Logo />
        <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Realtime, no sign-up
        </span>
      </nav>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 pb-12 pt-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:pt-20">
        <div>
          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Sketch ideas.
            <br />
            <span className="bg-gradient-to-r from-brand-lavender via-brand-violet to-brand-cyan bg-clip-text text-transparent">
              Together, live.
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-400 md:text-lg">
            A shared whiteboard for teams. Open a room, send the code, and start drawing side by side.
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={handleCreateRoom}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-violet px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-violet/30 transition hover:bg-brand-lavender hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={18} />
              {loading ? "Creating..." : "Start a new board"}
              <ArrowRight size={17} />
            </button>
          </div>

          <form
            onSubmit={handleJoinRoom}
            className="mt-4 flex max-w-md rounded-xl border border-white/10 bg-ink-800/80 p-1.5 focus-within:border-brand-violet"
          >
            <input
              value={roomInput}
              onChange={(event) => setRoomInput(event.target.value)}
              placeholder="Paste a room code"
              aria-label="Room code"
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Join
              <ArrowRight size={15} />
            </button>
          </form>
          {error ? <p className="mt-3 text-sm text-brand-pink">{error}</p> : null}

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
            {["Live cursors", "Shapes and text", "Voice rooms"].map((feature) => (
              <span key={feature} className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-brand-cyan" />
                {feature}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="relative rounded-2xl border border-white/10 bg-ink-800 p-3 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between px-2 pb-3">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-pink" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-amber" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-cyan" />
              </div>
              <span className="rounded-md bg-ink-600 px-2 py-0.5 text-[11px] text-slate-400">room / a3f9c21e</span>
              <div className="flex -space-x-2">
                <span className="h-6 w-6 rounded-full border-2 border-ink-800 bg-brand-pink" />
                <span className="h-6 w-6 rounded-full border-2 border-ink-800 bg-brand-cyan" />
                <span className="h-6 w-6 rounded-full border-2 border-ink-800 bg-brand-amber" />
              </div>
            </div>

            <div className="relative h-[290px] overflow-hidden rounded-xl bg-white sm:h-[360px]">
              <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-1 rounded-xl bg-ink px-2 py-1.5 shadow-lg">
                <span className="rounded-md bg-brand-violet p-1.5 text-white">
                  <Pencil size={13} />
                </span>
                <span className="rounded-md p-1.5 text-slate-400">
                  <MousePointer2 size={13} />
                </span>
                <span className="mx-1 h-4 w-px bg-white/10" />
                {["bg-brand-violet", "bg-brand-cyan", "bg-brand-pink", "bg-brand-amber"].map((swatch) => (
                  <span key={swatch} className={`h-4 w-4 rounded-full ${swatch}`} />
                ))}
              </div>

              <div className="absolute left-[10%] top-[26%] h-24 w-36 -rotate-3 rounded-xl border-[3px] border-brand-violet bg-brand-violet/10 sm:h-28 sm:w-48" />
              <span className="absolute left-[13%] top-[33%] text-sm font-bold text-brand-violet">Ideas</span>
              <div className="absolute right-[12%] top-[28%] h-20 w-20 rounded-full border-[3px] border-brand-amber bg-brand-amber/15 sm:h-24 sm:w-24" />
              <div className="absolute bottom-[20%] left-[34%] h-16 w-40 rotate-2 rounded-lg border-[3px] border-brand-cyan bg-brand-cyan/10 sm:h-20 sm:w-52" />

              <span className="absolute right-[22%] top-[56%] flex items-center gap-1 text-brand-pink">
                <MousePointer2 size={20} fill="currentColor" />
                <span className="rounded-full bg-brand-pink px-2 py-0.5 text-[10px] font-semibold text-white">Sara</span>
              </span>
              <span className="absolute bottom-[12%] left-[18%] flex items-center gap-1 text-brand-cyan">
                <MousePointer2 size={20} fill="currentColor" />
                <span className="rounded-full bg-brand-cyan px-2 py-0.5 text-[10px] font-semibold text-ink">Ali</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-7xl gap-4 pb-12 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-white/10 bg-ink-800/70 p-5">
            <span className="mb-4 inline-flex rounded-lg bg-brand-violet/15 p-2.5 text-brand-lavender">
              <Icon size={18} />
            </span>
            <h3 className="font-display text-lg font-bold">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-400">{text}</p>
          </div>
        ))}
      </section>

      <footer className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle size={13} />
          Built for ideas that move fast.
        </span>
        <span>Open a room. Share the code. Create together.</span>
      </footer>
    </main>
  );
}
