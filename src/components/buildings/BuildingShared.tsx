import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createBuildingSignTexture(
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    ctx.fillStyle = accent;
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), canvas.width / 2, 62);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 106);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function BuildingSignboard({
  title,
  subtitle,
  accent,
  y = 4.3,
  z = 2.05,
}: {
  title: string;
  subtitle: string;
  accent: string;
  y?: number;
  z?: number;
}) {
  const tex = useMemo(
    () => createBuildingSignTexture(title, subtitle, accent),
    [title, subtitle, accent]
  );

  return (
    <group position={[0, y, z]}>
      <mesh castShadow>
        <boxGeometry args={[3.4, 1.0, 0.16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[3.24, 0.88]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

export function EntranceBeaconRing({
  accent,
  active,
  z = 2.6,
}: {
  accent: string;
  active: boolean;
  z?: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = clock.getElapsedTime();
    const scale = active ? 1.12 + Math.sin(t * 4) * 0.08 : 0.95;
    ringRef.current.scale.set(scale, scale, 1);
  });

  return (
    <mesh
      ref={ringRef}
      position={[0, 0.04, z]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[0.85, 1.15, 4]} />
      <meshStandardMaterial
        color={accent}
        emissive={accent}
        emissiveIntensity={active ? 1.8 : 0.6}
        roughness={0.3}
      />
    </mesh>
  );
}
