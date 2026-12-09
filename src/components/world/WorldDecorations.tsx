import { useMemo } from 'react';
import * as THREE from 'three';

function createDirectionalPostTexture(lines: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5b3d25';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#9e6d43';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 21px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 128, 42 + idx * 34);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function WoodenBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.16, 0.6]} />
        <meshStandardMaterial color="#9e6d43" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.7, -0.24]} castShadow>
        <boxGeometry args={[1.6, 0.5, 0.14]} />
        <meshStandardMaterial color="#7c4a27" roughness={0.88} />
      </mesh>
      <mesh position={[-0.65, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.35, 0.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[0.65, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.35, 0.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function WorldDecorations() {
  const northSignTex = useMemo(
    () => createDirectionalPostTexture(['↑ UNIVERSITY', '↗ SKILLS  ↖ OFFICE']),
    []
  );
  const southSignTex = useMemo(
    () => createDirectionalPostTexture(['↓ MY HOME', '↙ AWARDS  ↘ TECH LAB']),
    []
  );

  const lilyPads: Array<[number, number, number]> = [
    [11.2, 1.48, 0.5],
    [12.8, 1.48, 2.2],
    [10.5, 1.48, 3.4],
    [13.4, 1.48, -1.2],
  ];

  return (
    <group>
      {/* Spawn Plaza directional signposts */}
      <group position={[-2.6, 2.5, -5.2]} rotation={[0, 0.22, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.24, 1.7, 0.24]} />
          <meshStandardMaterial color="#5b3d25" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.8, 0.88, 0.14]} />
          <meshStandardMaterial color="#452c19" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0.08]}>
          <planeGeometry args={[1.7, 0.82]} />
          <meshBasicMaterial map={northSignTex} />
        </mesh>
      </group>

      <group position={[2.6, 2.5, 5.2]} rotation={[0, Math.PI + 0.22, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.24, 1.7, 0.24]} />
          <meshStandardMaterial color="#5b3d25" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.8, 0.88, 0.14]} />
          <meshStandardMaterial color="#452c19" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0.08]}>
          <planeGeometry args={[1.7, 0.82]} />
          <meshBasicMaterial map={southSignTex} />
        </mesh>
      </group>

      {/* Scenic Wooden Benches near Spawn Plaza & River Overlook */}
      <WoodenBench position={[5.6, 2.5, -1.2]} rotationY={-Math.PI / 2} />
      <WoodenBench position={[-5.6, 2.5, 1.2]} rotationY={Math.PI / 2} />
      <WoodenBench position={[8.3, 2.5, 3.2]} rotationY={-Math.PI / 2.4} />

      {/* Lily pads on calm river pond */}
      {lilyPads.map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <boxGeometry args={[0.65, 0.08, 0.65]} />
          <meshStandardMaterial color="#22c55e" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
