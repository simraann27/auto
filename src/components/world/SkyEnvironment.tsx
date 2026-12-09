import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  speed: number;
  blocks: Array<[number, number, number, number, number, number]>;
}

export function SkyEnvironment() {
  const quality = useGameStore((s) => s.quality);
  const cloudGroupRef = useRef<THREE.Group>(null);

  const clouds = useMemo<CloudCluster[]>(() => {
    const clusters: CloudCluster[] = [];
    const seeds = [
      [-32, 24, -26, 0.45],
      [18, 27, -34, 0.35],
      [-14, 29, 28, 0.4],
      [36, 25, 14, 0.5],
      [-45, 22, 6, 0.32],
      [4, 31, -4, 0.28],
    ];
    for (let i = 0; i < seeds.length; i++) {
      const [x, y, z, speed] = seeds[i];
      clusters.push({
        x,
        y,
        z,
        speed,
        blocks: [
          [0, 0, 0, 7, 1.4, 4.2],
          [2.2, 0.9, 0.4, 3.8, 1.2, 3],
          [-2.4, 0.6, -0.3, 3.4, 1.0, 2.8],
        ],
      });
    }
    return clusters;
  }, []);

  useFrame((_, delta) => {
    const group = cloudGroupRef.current;
    if (!group) return;
    group.children.forEach((child, idx) => {
      const cluster = clouds[idx];
      if (!cluster) return;
      child.position.x += cluster.speed * delta;
      if (child.position.x > 65) {
        child.position.x = -65;
      }
    });
  });

  const shadowMapSize = quality === 'high' ? 2048 : 512;
  const fogFar = quality === 'low' ? 118 : 145;

  return (
    <>
      <color attach="background" args={['#9bd7ff']} />
      <fog attach="fog" args={['#bce4ff', 56, fogFar]} />

      <Sky
        distance={4500}
        sunPosition={[60, 48, 35]}
        inclination={0.48}
        azimuth={0.22}
        turbidity={4.5}
        rayleigh={1.2}
        mieCoefficient={0.005}
        mieDirectionalG={0.78}
      />

      {/* Soft ambient sky-to-ground bounce */}
      <hemisphereLight args={['#dff4ff', '#4b6b45', 0.85]} />
      <ambientLight intensity={0.28} color="#fff7ed" />

      {/* Warm afternoon directional sun */}
      <directionalLight
        position={[42, 48, 28]}
        intensity={1.65}
        color="#fff6e3"
        castShadow={quality === 'high'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={5}
        shadow-camera-far={135}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-bias={-0.0005}
      />

      {/* Subtle cool rim light from opposite sky */}
      <directionalLight position={[-35, 22, -30]} intensity={0.35} color="#a5d8ff" />

      {/* Drifting blocky voxel clouds */}
      <group ref={cloudGroupRef}>
        {clouds.map((cloud, idx) => (
          <group key={idx} position={[cloud.x, cloud.y, cloud.z]}>
            {cloud.blocks.map(([bx, by, bz, sx, sy, sz], bIdx) => (
              <mesh key={bIdx} position={[bx, by, bz]}>
                <boxGeometry args={[sx, sy, sz]} />
                <meshStandardMaterial
                  color="#ffffff"
                  roughness={0.95}
                  metalness={0}
                  transparent
                  opacity={0.92}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Gentle atmospheric sparkles around the spawn plaza (high quality only for mobile battery) */}
      {quality === 'high' && (
        <Sparkles
          count={45}
          scale={[22, 6, 22]}
          position={[0, 5.5, 0]}
          size={2.2}
          speed={0.35}
          opacity={0.65}
          color="#fef08a"
        />
      )}
    </>
  );
}
