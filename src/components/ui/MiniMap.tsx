import { useEffect, useRef } from 'react';
import { Map as MapIcon } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { BUILDING_PLACEMENTS } from '../../world/buildingsConfig';
import { playerRuntime } from '../../world/playerRuntime';

const WORLD_SPAN = 38;

export function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setWorldMapOpen = useGameStore((s) => s.setWorldMapOpen);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const half = size / 2;
    const scale = (half - 8) / WORLD_SPAN;

    const toCanvas = (wx: number, wz: number): [number, number] => [
      half + wx * scale,
      half + wz * scale,
    ];

    const draw = () => {
      ctx.clearRect(0, 0, size, size);

      // Sky/void backdrop
      ctx.fillStyle = '#09111e';
      ctx.fillRect(0, 0, size, size);

      // Island silhouette
      ctx.beginPath();
      ctx.arc(half, half, 33 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#2d6a3e';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#5eb85c';
      ctx.stroke();

      // River curve
      ctx.beginPath();
      for (let z = -29; z <= 31; z += 2) {
        const rx = 11.5 + Math.sin(z * 0.11) * 2.4 + Math.cos(z * 0.05) * 0.8;
        const [cx, cy] = toCanvas(rx, z);
        if (z === -29) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Pathways from center to buildings
      ctx.strokeStyle = 'rgba(213, 203, 184, 0.5)';
      ctx.lineWidth = 1.5;
      for (const b of BUILDING_PLACEMENTS) {
        const [bx, by] = toCanvas(b.x, b.z);
        ctx.beginPath();
        ctx.moveTo(half, half);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      // Spawn Plaza center marker
      ctx.beginPath();
      ctx.arc(half, half, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();

      // Building pins
      for (const b of BUILDING_PLACEMENTS) {
        const [bx, by] = toCanvas(b.x, b.z);
        ctx.fillStyle = b.accentColor;
        ctx.fillRect(bx - 3, by - 3, 6, 6);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 3, by - 3, 6, 6);
      }

      // Player dot + facing directional cone
      const [px, py] = toCanvas(playerRuntime.position.x, playerRuntime.position.z);
      const dirX = -Math.sin(playerRuntime.cameraYaw);
      const dirY = -Math.cos(playerRuntime.cameraYaw);

      ctx.beginPath();
      ctx.moveTo(px + dirX * 9, py + dirY * 9);
      ctx.lineTo(px - dirY * 4.5, py + dirX * 4.5);
      ctx.lineTo(px + dirY * 4.5, py - dirX * 4.5);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
    };

    draw();
    const id = window.setInterval(draw, 80);
    return () => window.clearInterval(id);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setWorldMapOpen(true)}
      title="Open Interactive World Map (M)"
      className="landscape-hide group pointer-events-auto relative overflow-hidden rounded-2xl border border-white/25 bg-slate-950/85 p-1 shadow-2xl backdrop-blur-md transition hover:border-sky-400/70"
    >
      <canvas
        ref={canvasRef}
        width={112}
        height={112}
        className="h-[68px] w-[68px] rounded-xl sm:h-24 sm:w-24 md:h-28 md:w-28"
      />
      <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[9px] font-semibold text-slate-200 sm:bottom-1.5 sm:left-1.5 sm:right-1.5 sm:rounded-lg sm:text-[10px]">
        <span className="flex items-center gap-1">
          <MapIcon className="h-2.5 w-2.5 text-sky-400" />
          Map
        </span>
        <kbd className="hidden font-mono text-[9px] text-slate-400 md:inline">
          M
        </kbd>
      </div>
    </button>
  );
}
