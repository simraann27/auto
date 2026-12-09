import { useEffect, useRef, useState } from 'react';
import { ArrowUp, DoorOpen } from 'lucide-react';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { playerRuntime } from '../../world/playerRuntime';
import { getBuildingById } from '../../world/buildingsConfig';
import { soundEngine } from '../../audio/soundEngine';

function detectTouchEnabled(touchMode: 'auto' | 'always' | 'off'): boolean {
  if (touchMode === 'always') return true;
  if (touchMode === 'off') return false;
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth < 1024
  );
}

export function MobileControls() {
  const gameStarted = useGameStore((s) => s.gameStarted);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const worldMapOpen = useGameStore((s) => s.worldMapOpen);
  const activeDestination = useGameStore((s) => s.activeDestination);
  const nearbyDestination = useGameStore((s) => s.nearbyDestination);
  const touchMode = useGameStore((s) => s.touchMode);
  const setActiveDestination = useGameStore((s) => s.setActiveDestination);

  const [enabled, setEnabled] = useState(() => detectTouchEnabled(touchMode));
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [joystickActive, setJoystickActive] = useState(false);

  const joystickRef = useRef<HTMLDivElement>(null);
  const joystickTouchIdRef = useRef<number | null>(null);
  const lookTouchIdRef = useRef<number | null>(null);
  const lastLookPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const update = () => setEnabled(detectTouchEnabled(touchMode));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, [touchMode]);

  // Reset touch state whenever overlay opens or controls turn off
  useEffect(() => {
    if (!enabled || !gameStarted || menuOpen || worldMapOpen || activeDestination) {
      playerRuntime.touchInput.moveX = 0;
      playerRuntime.touchInput.moveY = 0;
      playerRuntime.touchInput.sprint = false;
      setKnobOffset({ x: 0, y: 0 });
      setJoystickActive(false);
      joystickTouchIdRef.current = null;
      lookTouchIdRef.current = null;
    }
  }, [enabled, gameStarted, menuOpen, worldMapOpen, activeDestination]);

  if (!enabled || !gameStarted || menuOpen || worldMapOpen || activeDestination) {
    return null;
  }

  const nearbyBuilding = nearbyDestination
    ? getBuildingById(nearbyDestination)
    : null;

  const updateJoystickFromClient = (clientX: number, clientY: number) => {
    const el = joystickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxRadius = Math.max(34, rect.width * 0.4);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });
    const normX = dx / maxRadius;
    const normY = -dy / maxRadius; // Up on joystick = +forward
    playerRuntime.touchInput.moveX = normX;
    playerRuntime.touchInput.moveY = normY;
    playerRuntime.touchInput.sprint = Math.min(dist, maxRadius) / maxRadius > 0.78;
  };

  const handleJoystickTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joystickTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    joystickTouchIdRef.current = touch.identifier;
    setJoystickActive(true);
    updateJoystickFromClient(touch.clientX, touch.clientY);
  };

  const handleJoystickTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joystickTouchIdRef.current) {
        updateJoystickFromClient(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleJoystickTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joystickTouchIdRef.current) {
        joystickTouchIdRef.current = null;
        setJoystickActive(false);
        setKnobOffset({ x: 0, y: 0 });
        playerRuntime.touchInput.moveX = 0;
        playerRuntime.touchInput.moveY = 0;
        playerRuntime.touchInput.sprint = false;
        break;
      }
    }
  };

  // Independent multi-touch camera drag surface
  const handleLookTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    lookTouchIdRef.current = touch.identifier;
    lastLookPosRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchIdRef.current) {
        const dx = t.clientX - lastLookPosRef.current.x;
        const dy = t.clientY - lastLookPosRef.current.y;
        lastLookPosRef.current = { x: t.clientX, y: t.clientY };

        const sensitivity = 0.0055;
        playerRuntime.cameraYaw -= dx * sensitivity;

        const mode = useGameStore.getState().cameraMode;
        const minPitch = mode === 'first-person' ? -1.3 : -0.25;
        const maxPitch = mode === 'first-person' ? 1.3 : 1.15;
        playerRuntime.cameraPitch = THREE.MathUtils.clamp(
          playerRuntime.cameraPitch +
            dy * sensitivity * (mode === 'first-person' ? -1 : 1),
          minPitch,
          maxPitch
        );
        break;
      }
    }
  };

  const handleLookTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  return (
    <>
      {/* Full-screen touch camera drag zone */}
      <div
        className="fixed inset-0 z-[5] touch-none select-none"
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
      />

      {/* Bottom-Left Virtual Joystick */}
      <div className="fixed bottom-4 left-4 z-20 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:left-6">
        <div
          ref={joystickRef}
          onTouchStart={handleJoystickTouchStart}
          onTouchMove={handleJoystickTouchMove}
          onTouchEnd={handleJoystickTouchEnd}
          onTouchCancel={handleJoystickTouchEnd}
          aria-label="Movement joystick"
          className={`relative flex h-24 w-24 touch-none items-center justify-center rounded-full border backdrop-blur-md transition sm:h-28 sm:w-28 ${
            joystickActive
              ? 'border-cyan-400/80 bg-slate-950/70'
              : 'border-white/25 bg-slate-950/45'
          }`}
        >
          <div className="h-14 w-14 rounded-full border border-white/10 sm:h-16 sm:w-16" />
          <div
            className="absolute h-11 w-11 rounded-full border border-white/45 bg-gradient-to-br from-cyan-400/90 to-teal-400/90 shadow-lg sm:h-12 sm:w-12"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>
      </div>

      {/* Bottom-Right Stacked Action Cluster (Interact stacked above Jump to prevent 360px overlap) */}
      <div className="fixed bottom-4 right-4 z-20 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6">
        {nearbyBuilding && (
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
            }}
            onClick={() => {
              soundEngine.playOpenPanel();
              setActiveDestination(nearbyBuilding.id);
            }}
            className="flex min-h-[48px] touch-none items-center gap-2 rounded-2xl border border-white/35 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-2xl active:scale-95 sm:min-h-[52px] sm:text-sm"
            style={{ backgroundColor: nearbyBuilding.accentColor }}
          >
            <DoorOpen className="h-4 w-4 shrink-0" />
            <span>Explore {nearbyBuilding.name}</span>
          </button>
        )}

        <button
          type="button"
          onTouchStart={(e) => {
            e.stopPropagation();
            playerRuntime.touchInput.jumpQueued = true;
          }}
          onClick={() => {
            playerRuntime.touchInput.jumpQueued = true;
          }}
          aria-label="Jump"
          className="flex h-16 w-16 touch-none flex-col items-center justify-center rounded-full border border-white/30 bg-slate-950/75 text-white shadow-xl backdrop-blur-md active:scale-95 active:bg-cyan-500/40 sm:h-[72px] sm:w-[72px]"
        >
          <ArrowUp className="h-6 w-6 text-cyan-300" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Jump</span>
        </button>
      </div>
    </>
  );
}
