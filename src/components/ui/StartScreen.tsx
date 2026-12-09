import { useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../audio/soundEngine';

export function StartScreen() {
  const gameStarted = useGameStore((s) => s.gameStarted);
  const startGame = useGameStore((s) => s.startGame);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const [exiting, setExiting] = useState(false);

  if (gameStarted) return null;

  const handleEnterWorld = () => {
    if (exiting) return;
    setExiting(true);
    soundEngine.playStartGame();
    window.setTimeout(() => {
      startGame();
    }, 360);
  };

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col justify-between bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/65 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] transition-opacity duration-500 sm:p-8 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top Bar: Minimal Sound Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            toggleSound();
            if (!soundEnabled) {
              window.setTimeout(() => soundEngine.playClick(), 20);
            }
          }}
          aria-label={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-white/25 bg-slate-950/55 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-slate-950/80"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-teal-300" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-slate-300" />
              <span className="hidden sm:inline">Muted</span>
            </>
          )}
        </button>
      </div>

      {/* Upper Introduction above the centered voxel character */}
      <div className="mx-auto mt-1 text-center sm:mt-4">
        <p className="font-display text-[11px] font-semibold uppercase tracking-[0.32em] text-teal-200 drop-shadow-[0_2px_8px_rgba(2,6,23,0.9)] sm:text-sm">
          Welcome
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(2,6,23,0.95)] sm:mt-2 sm:text-5xl md:text-6xl">
          Hey, I&apos;m Simran!
        </h1>
      </div>

      {/* Spacer keeping the centered 3D female avatar unobstructed */}
      <div className="flex-1" />

      {/* Bottom Adventure Entry CTA */}
      <div className="mx-auto mb-2 flex flex-col items-center gap-2.5 text-center sm:mb-8 sm:gap-3">
        <button
          type="button"
          onClick={handleEnterWorld}
          className="group flex min-h-[48px] items-center gap-3 rounded-full border border-teal-300/60 bg-slate-950/75 px-7 py-3.5 font-display text-sm font-bold tracking-widest text-white shadow-[0_12px_40px_rgba(2,6,23,0.6)] backdrop-blur-md transition hover:scale-[1.03] hover:border-cyan-300 hover:bg-teal-500 hover:text-slate-950 active:scale-[0.98] sm:px-10 sm:py-4 sm:text-base"
        >
          <Play className="h-4 w-4 fill-current transition-transform group-hover:translate-x-0.5" />
          <span>ENTER WORLD</span>
        </button>

        <p className="text-xs font-medium tracking-wide text-slate-100 drop-shadow-[0_2px_8px_rgba(2,6,23,0.95)] sm:text-sm">
          Your journey starts here.
        </p>
      </div>
    </div>
  );
}
