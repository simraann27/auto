import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { SkyEnvironment } from './SkyEnvironment';
import { VoxelIsland } from './VoxelIsland';
import { SpawnBeacon } from './SpawnBeacon';
import { WorldDecorations } from './WorldDecorations';
import { DestinationBuildings } from '../buildings/DestinationBuildings';
import { VoxelAvatar } from '../player/VoxelAvatar';
import { PlayerController } from '../player/PlayerController';

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function WorldCanvas() {
  const quality = useGameStore((s) => s.quality);
  const webglSupported = useMemo(() => isWebGLAvailable(), []);

  if (!webglSupported) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 p-6 text-center">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
          <h1 className="font-display text-2xl font-bold text-sky-400">
            WebGL Required
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Simran&apos;s Pixel World requires WebGL to render the interactive 3D
            voxel island. Please enable hardware acceleration or use a modern
            browser with WebGL support.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-sky-300">
      <Canvas
        shadows={quality === 'high'}
        dpr={quality === 'low' ? 1 : [1, 2]}
        camera={{
          position: [0, 6.5, 7],
          fov: 55,
          near: 0.15,
          far: quality === 'low' ? 165 : 250,
        }}
        gl={{
          antialias: quality === 'high',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          powerPreference: quality === 'low' ? 'default' : 'high-performance',
        }}
      >
        <SkyEnvironment />
        <VoxelIsland />
        <SpawnBeacon />
        <WorldDecorations />
        <DestinationBuildings />
        <VoxelAvatar />
        <PlayerController />
      </Canvas>
    </div>
  );
}
