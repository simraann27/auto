import { Compass, ExternalLink, MapPin, Navigation, X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import {
  BUILDING_PLACEMENTS,
  getEntranceTeleportTarget,
} from '../../world/buildingsConfig';
import { teleportPlayer } from '../../world/playerRuntime';
import { soundEngine } from '../../audio/soundEngine';
import type { DestinationId } from '../../types/portfolio';

export function WorldMapModal() {
  const worldMapOpen = useGameStore((s) => s.worldMapOpen);
  const setWorldMapOpen = useGameStore((s) => s.setWorldMapOpen);
  const setActiveDestination = useGameStore((s) => s.setActiveDestination);

  if (!worldMapOpen) return null;

  const handleClose = () => {
    soundEngine.playClosePanel();
    setWorldMapOpen(false);
  };

  const handleTeleport = (id: DestinationId) => {
    const target = getEntranceTeleportTarget(id);
    teleportPlayer(target.x, target.y, target.z, target.yaw);
    soundEngine.playOpenPanel();
    setWorldMapOpen(false);
  };

  const handleOpenSection = (id: DestinationId) => {
    soundEngine.playOpenPanel();
    setWorldMapOpen(false);
    setActiveDestination(id);
  };

  const handleTeleportSpawn = () => {
    teleportPlayer(0, 2.5, 0, 0);
    soundEngine.playClick();
    setWorldMapOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-5"
      onClick={handleClose}
    >
      <div
        className="animate-[fadeIn_180ms_ease-out] flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-base font-bold text-white sm:text-xl">
                World Map &amp; Quick Travel
              </h2>
              <p className="truncate text-xs text-slate-400">
                Teleport to any building or open portfolio sections
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
            aria-label="Close world map"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="grid flex-1 touch-pan-y gap-4 overflow-y-auto overscroll-contain p-4 sm:gap-5 sm:p-6 lg:grid-cols-12">
          {/* Interactive SVG Island Map */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/75 p-4 lg:col-span-5">
            <svg viewBox="-40 -40 80 80" className="h-48 w-full max-w-[240px] sm:h-64 sm:max-w-[280px]">
              {/* Island Circle */}
              <circle
                cx="0"
                cy="0"
                r="33"
                fill="#1e462d"
                stroke="#4fb856"
                strokeWidth="1.2"
              />
              {/* River */}
              <path
                d="M 11 -29 Q 15 -14 11 0 T 14 31"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.85"
              />
              {/* Pathways */}
              {BUILDING_PLACEMENTS.map((b) => (
                <line
                  key={`path-${b.id}`}
                  x1="0"
                  y1="0"
                  x2={b.x}
                  y2={b.z}
                  stroke="#c2baa9"
                  strokeWidth="1.6"
                  strokeDasharray="2 1.5"
                  opacity="0.7"
                />
              ))}
              {/* Spawn Plaza */}
              <g
                onClick={handleTeleportSpawn}
                className="cursor-pointer"
              >
                <circle cx="0" cy="0" r="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="1.6" fill="#38bdf8" />
                <text
                  x="0"
                  y="7.5"
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize="3.1"
                  fontWeight="bold"
                >
                  SPAWN
                </text>
              </g>
              {/* 6 Interactive Building Pins */}
              {BUILDING_PLACEMENTS.map((b) => (
                <g
                  key={b.id}
                  onClick={() => handleTeleport(b.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={b.x}
                    cy={b.z}
                    r="4.2"
                    fill="#0f172a"
                    stroke={b.accentColor}
                    strokeWidth="1.3"
                  />
                  <circle cx={b.x} cy={b.z} r="1.8" fill={b.accentColor} />
                  <text
                    x={b.x}
                    y={b.z + (b.z < 0 ? -6 : 7.5)}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="3"
                    fontWeight="bold"
                  >
                    {b.name.toUpperCase()}
                  </text>
                </g>
              ))}
            </svg>
            <button
              type="button"
              onClick={handleTeleportSpawn}
              className="mt-3 flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              <MapPin className="h-3.5 w-3.5" />
              Teleport to Spawn Plaza
            </button>
          </div>

          {/* Destination Directory (Teleport or Open Section Directly) */}
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {BUILDING_PLACEMENTS.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950/70 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: b.accentColor }}
                    />
                    <h3 className="font-display text-sm font-bold text-white">
                      {b.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{b.subtitle}</p>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleTeleport(b.id)}
                    className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                  >
                    <Navigation className="h-3.5 w-3.5 text-sky-300" />
                    Teleport
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenSection(b.id)}
                    className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
                    style={{ backgroundColor: b.accentColor }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Info
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
