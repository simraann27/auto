import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createBannerTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, 62);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 22px "Space Grotesk", sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 106);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function SpawnBeacon() {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const bannerTex = useMemo(
    () => createBannerTexture('SPAWN PLAZA', 'Center of Simran’s Pixel World'),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.9;
      crystalRef.current.position.y = 6.2 + Math.sin(t * 2.1) * 0.22;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.5;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Glowing ground ring marking exact spawn point */}
      <mesh ref={ringRef} position={[0, 2.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.95, 4]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.2}
          roughness={0.3}
        />
      </mesh>

      {/* Hovering spawn crystal above player */}
      <mesh ref={crystalRef} position={[0, 6.2, 0]} castShadow>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={1.1}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>

      <pointLight position={[0, 5.8, 0]} color="#38bdf8" intensity={3} distance={11} decay={2} />

      {/* Crisp floating signboard above spawn */}
      <mesh position={[0, 7.6, 0]}>
        <planeGeometry args={[3.4, 0.95]} />
        <meshBasicMaterial map={bannerTex} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
