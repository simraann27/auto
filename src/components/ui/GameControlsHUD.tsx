import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Camera,
  Compass,
  Download,
  Eye,
  Keyboard,
  Map as MapIcon,
  MapPin,
  Menu,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AVATAR_OUTFITS, useGameStore } from '../../store/gameStore';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { playerRuntime } from '../../world/playerRuntime';
import {
  BUILDING_PLACEMENTS,
  getBuildingById,
  getLocationLabel,
} from '../../world/buildingsConfig';
import { MiniMap } from './MiniMap';
import { soundEngine } from '../../audio/soundEngine';
import { triggerResumeDownload } from '../../utils/resumeDownload';

const DestinationModal = lazy(() =>
  import('../portfolio/DestinationModal').then((m) => ({
    default: m.DestinationModal,
  }))
);
const WorldMapModal = lazy(() =>
  import('./WorldMapModal').then((m) => ({
    default: m.WorldMapModal,
  }))
);

export function GameControlsHUD() {
  const gameStarted = useGameStore((s) => s.gameStarted);
  const quality = useGameStore((s) => s.quality);
  const toggleQuality = useGameStore((s) => s.toggleQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const pointerLocked = useGameStore((s) => s.pointerLocked);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const setMenuOpen = useGameStore((s) => s.setMenuOpen);
  const worldMapOpen = useGameStore((s) => s.worldMapOpen);
  const setWorldMapOpen = useGameStore((s) => s.setWorldMapOpen);
  const touchMode = useGameStore((s) => s.touchMode);
  const cycleTouchMode = useGameStore((s) => s.cycleTouchMode);
  const avatarOutfit = useGameStore((s) => s.avatarOutfit);
  const setAvatarOutfit = useGameStore((s) => s.setAvatarOutfit);
  const triggerRespawn = useGameStore((s) => s.triggerRespawn);
  const nearbyDestination = useGameStore((s) => s.nearbyDestination);
  const activeDestination = useGameStore((s) => s.activeDestination);
  const setActiveDestination = useGameStore((s) => s.setActiveDestination);

  const nearbyBuilding = nearbyDestination
    ? getBuildingById(nearbyDestination)
    : null;

  const [showCustomizer, setShowCustomizer] = useState(false);
  const [resumeStatus, setResumeStatus] = useState<string | null>(null);
  const [hudState, setHudState] = useState({
    x: 0,
    y: 2.5,
    z: 0,
    running: false,
    location: 'Spawn Plaza',
  });

  // Throttled 8Hz coordinate & location readout for HUD
  useEffect(() => {
    const id = window.setInterval(() => {
      const p = playerRuntime.position;
      setHudState({
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        z: Math.round(p.z * 10) / 10,
        running: playerRuntime.isRunning,
        location: getLocationLabel(p.x, p.z),
      });
    }, 125);
    return () => window.clearInterval(id);
  }, []);

  if (!gameStarted) return null;

  const overlayActive = menuOpen || worldMapOpen || activeDestination !== null;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          {/* Top-Left: Dedicated Compact Mobile Pill (< md) & Full Desktop Profile Badge (md+) */}
          <div className="flex min-w-0 flex-col items-start gap-2">
            {/* Mobile Profile Card (< md) + Compact Location Indicator */}
            <div className="pointer-events-auto flex max-w-[172px] items-center gap-2 rounded-2xl border border-white/20 bg-slate-950/80 px-2.5 py-1.5 shadow-xl backdrop-blur-md min-[400px]:max-w-[215px] md:hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-teal-400 font-display text-xs font-bold text-slate-950 shadow">
                ST
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-[11px] font-bold tracking-wide text-white">
                  SIMRAN TUPE
                </div>
                <p className="truncate text-[10px] text-sky-300">
                  {PORTFOLIO_DATA.profile.title}
                </p>
              </div>
            </div>

            <div className="pointer-events-auto flex max-w-[172px] items-center gap-1 rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg backdrop-blur-md min-[400px]:max-w-[215px] md:hidden">
              <MapPin className="h-3 w-3 shrink-0 text-emerald-400" />
              <span className="truncate text-emerald-300">{hudState.location}</span>
            </div>

            {/* Desktop Full Profile Badge + Location Indicator */}
            <div className="pointer-events-auto hidden items-center gap-3 rounded-2xl border border-white/20 bg-slate-950/80 px-4 py-2.5 shadow-xl backdrop-blur-md md:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-teal-400 font-display text-base font-bold text-slate-950 shadow">
                ST
              </div>
              <div>
                <h1 className="font-display text-sm font-bold tracking-wide text-white">
                  SIMRAN TUPE
                </h1>
                <p className="text-xs text-sky-300">
                  {PORTFOLIO_DATA.profile.title}
                </p>
              </div>
            </div>

            <div className="pointer-events-auto hidden items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md md:flex">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-slate-400">Location:</span>
              <span className="text-emerald-300">{hudState.location}</span>
            </div>
          </div>

          {/* Top-Right: Controls Cluster + Live Mini-Map */}
          <div className="flex shrink-0 flex-col items-end gap-2">
            <div className="pointer-events-auto relative flex items-center justify-end gap-1.5 sm:gap-2">
              {/* Camera Mode Toggle (Compact 1P/3P on Mobile, Full Label on Desktop) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  toggleCameraMode();
                }}
                title="Switch Camera Mode (V)"
                className={`flex h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold backdrop-blur-md transition sm:h-auto sm:min-w-0 sm:px-3 sm:py-2 ${
                  cameraMode === 'first-person'
                    ? 'border-sky-400/70 bg-sky-500/25 text-sky-200'
                    : 'border-white/15 bg-slate-950/80 text-slate-200 hover:bg-slate-900'
                }`}
              >
                {cameraMode === 'first-person' ? (
                  <Eye className="h-4 w-4 text-sky-300 sm:h-3.5 sm:w-3.5" />
                ) : (
                  <Camera className="h-4 w-4 text-emerald-300 sm:h-3.5 sm:w-3.5" />
                )}
                <span className="font-mono text-[11px] sm:hidden">
                  {cameraMode === 'first-person' ? '1P' : '3P'}
                </span>
                <span className="hidden sm:inline">
                  {cameraMode === 'first-person' ? '1st Person' : '3rd Person'}
                </span>
                <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 lg:inline">
                  V
                </kbd>
              </button>

              {/* World Map Button (Always visible on Mobile & Desktop) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setWorldMapOpen(true);
                }}
                title="World Map & Quick Jump (M)"
                aria-label="Open World Map"
                className="flex h-10 min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-slate-900 sm:h-auto sm:min-w-0 sm:px-3 sm:py-2"
              >
                <MapIcon className="h-4 w-4 text-sky-300 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">World Map</span>
              </button>

              {/* Sound Toggle (visible >= 400px and inside Menu for 360px) */}
              <button
                type="button"
                onClick={() => {
                  toggleSound();
                  if (!soundEnabled) {
                    window.setTimeout(() => soundEngine.playClick(), 20);
                  }
                }}
                title={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
                aria-label={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
                className="hidden h-10 min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-slate-900 min-[400px]:flex sm:h-auto sm:min-w-0 sm:py-2"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-300 sm:h-3.5 sm:w-3.5" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-400 sm:h-3.5 sm:w-3.5" />
                )}
              </button>

              {/* Avatar Customizer (Desktop/Tablet quick button; also in Menu on phones) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowCustomizer((v) => !v);
                }}
                title="Customize Character"
                className={`hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-md transition md:flex ${
                  showCustomizer
                    ? 'border-violet-400/70 bg-violet-500/25 text-violet-200'
                    : 'border-white/15 bg-slate-950/80 text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Palette className="h-3.5 w-3.5 text-violet-300" />
                <span>Avatar</span>
              </button>

              {/* Quality Toggle (Desktop quick toggle; also in Menu on mobile) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  toggleQuality();
                }}
                title="Toggle Graphics Quality"
                className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-slate-900 lg:flex"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
                <span>{quality === 'high' ? 'High' : 'Eco'}</span>
              </button>

              {/* Menu Button */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMenuOpen(true);
                }}
                title="Open Menu (ESC)"
                aria-label="Open Menu"
                className="flex h-10 min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-slate-900 sm:h-auto sm:min-w-0 sm:px-3 sm:py-2"
              >
                <Menu className="h-4 w-4 text-slate-200 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Menu</span>
              </button>

              {/* Avatar Customizer Popover */}
              {showCustomizer && (
                <div className="absolute right-0 top-12 z-20 w-60 rounded-2xl border border-white/20 bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur-md">
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <User className="h-3.5 w-3.5 text-violet-300" />
                      Character Outfit
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCustomizer(false)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {AVATAR_OUTFITS.map((outfit) => (
                      <button
                        key={outfit.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setAvatarOutfit(outfit.id);
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                          avatarOutfit === outfit.id
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: outfit.shirt }}
                        />
                        <span className="truncate font-medium">{outfit.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live Mini-Map */}
            <MiniMap />
          </div>
        </div>

        {/* Center Crosshair (First-Person) & Desktop Interaction Prompt */}
        <div className="pointer-events-none flex flex-col items-center justify-center">
          {cameraMode === 'first-person' && !overlayActive && (
            <div className="relative flex h-6 w-6 items-center justify-center">
              <div className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,0.85)]" />
              <div className="absolute -top-0.5 h-1.5 w-0.5 bg-white/80 shadow" />
              <div className="absolute -bottom-0.5 h-1.5 w-0.5 bg-white/80 shadow" />
              <div className="absolute -left-0.5 h-0.5 w-1.5 bg-white/80 shadow" />
              <div className="absolute -right-0.5 h-0.5 w-1.5 bg-white/80 shadow" />
            </div>
          )}

          {nearbyBuilding && !overlayActive && (
            <button
              type="button"
              onClick={() => {
                if (document.pointerLockElement) {
                  document.exitPointerLock?.();
                }
                soundEngine.playOpenPanel();
                setActiveDestination(nearbyBuilding.id);
              }}
              className="pointer-events-auto mt-4 hidden items-center gap-2.5 rounded-2xl border border-white/25 bg-slate-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-2xl backdrop-blur-md transition hover:scale-105 lg:flex"
              style={{ boxShadow: `0 0 24px ${nearbyBuilding.accentColor}40` }}
            >
              <kbd
                className="rounded-lg px-2 py-0.5 font-mono text-xs font-bold text-slate-950"
                style={{ backgroundColor: nearbyBuilding.accentColor }}
              >
                E
              </kbd>
              <span>Explore {nearbyBuilding.name}</span>
            </button>
          )}

          {!pointerLocked && !overlayActive && !nearbyBuilding && (
            <div className="mt-4 hidden rounded-full border border-white/15 bg-slate-950/65 px-3.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-sm lg:block">
              Click world to lock mouse look · or drag to rotate camera
            </div>
          )}
        </div>

        {/* Bottom Status & Desktop Keyboard Hint Bar (Desktop only, removed on mobile/tablet) */}
        <div className="hidden flex-wrap items-end justify-between gap-3 lg:flex">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs text-slate-200 shadow-lg backdrop-blur-md">
            <Compass className="h-4 w-4 text-sky-400" />
            <span className="font-mono text-sky-300">
              X:{hudState.x.toFixed(1)} Y:{hudState.y.toFixed(1)} Z:{hudState.z.toFixed(1)}
            </span>
            {hudState.running && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Sprint
              </span>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs text-slate-300 shadow-lg backdrop-blur-md">
            <Keyboard className="h-3.5 w-3.5 text-emerald-300" />
            <span>
              <strong className="text-white">WASD</strong> Move ·{' '}
              <strong className="text-white">Shift</strong> Run ·{' '}
              <strong className="text-white">Space</strong> Jump ·{' '}
              <strong className="text-white">E</strong> Interact ·{' '}
              <strong className="text-white">V</strong> Camera ·{' '}
              <strong className="text-white">M</strong> Map ·{' '}
              <strong className="text-white">ESC</strong> Menu
            </span>
          </div>
        </div>
      </div>

      {/* ESC / Main Navigation Menu Modal */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-5"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="animate-[fadeIn_180ms_ease-out] flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900/95 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with high-visibility Close button */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  Game Menu &amp; Quick Portfolio
                </h2>
                <p className="text-xs text-slate-400">
                  Simran&apos;s Pixel World · Settings &amp; Navigation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Menu Body */}
            <div className="flex-1 touch-pan-y space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
              {/* Quick Portfolio Section Links + Resume Access */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Quick Portfolio Jump
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BUILDING_PLACEMENTS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playOpenPanel();
                        setMenuOpen(false);
                        setActiveDestination(b.id);
                      }}
                      className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs font-semibold text-white transition hover:bg-white/15"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: b.accentColor }}
                      />
                      <span className="truncate">{b.name}</span>
                    </button>
                  ))}
                </div>

                {/* Resume Download Access from Main Navigation Menu */}
                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playClick();
                    const res = await triggerResumeDownload();
                    setResumeStatus(res.message);
                    window.setTimeout(() => setResumeStatus(null), 4000);
                  }}
                  className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-teal-400/35 bg-teal-500/15 px-3.5 py-2.5 text-xs font-bold text-teal-200 transition hover:bg-teal-500/25"
                >
                  <Download className="h-4 w-4" />
                  <span>{PORTFOLIO_DATA.profile.resume.label} (PDF)</span>
                </button>
                {resumeStatus && (
                  <p className="mt-2 rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-[11px] text-cyan-100">
                    {resumeStatus}
                  </p>
                )}
              </div>

              {/* Character Outfit Customizer */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Customize Character
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {AVATAR_OUTFITS.map((outfit) => (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setAvatarOutfit(outfit.id);
                      }}
                      className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        avatarOutfit === outfit.id
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: outfit.shirt }}
                      />
                      <span className="truncate">{outfit.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Adaptive Touch vs Desktop Controls Reference */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-sky-300 lg:hidden">
                  Touch Controls
                </h3>
                <div className="grid grid-cols-2 gap-y-1.5 text-xs text-slate-300 lg:hidden">
                  <span>Move / Sprint</span>
                  <span className="text-right font-medium text-white">Left Joystick</span>
                  <span>Look Around</span>
                  <span className="text-right font-medium text-white">Drag Screen</span>
                  <span>Jump / Explore</span>
                  <span className="text-right font-medium text-white">Right Buttons</span>
                </div>

                <h3 className="mb-2 hidden text-xs font-semibold uppercase tracking-wider text-sky-300 lg:block">
                  Desktop Controls
                </h3>
                <div className="hidden grid-cols-2 gap-y-1.5 text-xs text-slate-300 lg:grid">
                  <span>Move / Run</span>
                  <span className="text-right font-mono text-white">WASD + Shift</span>
                  <span>Jump / Interact</span>
                  <span className="text-right font-mono text-white">Space / E</span>
                  <span>Camera / Map</span>
                  <span className="text-right font-mono text-white">V / M</span>
                </div>
              </div>

              {/* Quick Settings Grid */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    toggleCameraMode();
                  }}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  Camera: {cameraMode === 'third-person' ? '3rd Person' : '1st Person'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleSound();
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>Sound: {soundEnabled ? 'On' : 'Muted'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleQuality();
                  }}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  Quality: {quality === 'high' ? 'High' : 'Eco'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cycleTouchMode();
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <Smartphone className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Touch: {touchMode.toUpperCase()}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerRespawn();
                    setMenuOpen(false);
                  }}
                  className="col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-sky-300" />
                  <span>Teleport to Spawn Plaza</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMenuOpen(false);
                }}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-3 font-display text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
              >
                Resume Exploring
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive World Map & Portfolio Modals (Lazy Loaded) */}
      <Suspense fallback={null}>
        {worldMapOpen && <WorldMapModal />}
        {activeDestination && <DestinationModal />}
      </Suspense>
    </>
  );
}
