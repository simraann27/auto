import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { type VoxelBlock } from '../../world/islandGenerator';
import { getWorldInstance } from '../../world/worldInstance';
import { createVoxelBlockTexture, createWaterTexture } from '../../world/voxelTextures';

function applyInstances(mesh: THREE.InstancedMesh | null, blocks: VoxelBlock[]) {
  if (!mesh) return;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    dummy.position.set(b.x, b.y, b.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.set(b.color);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
}

export function VoxelIsland() {
  const world = useMemo(() => getWorldInstance(), []);
  const blockTexture = useMemo(() => createVoxelBlockTexture(), []);
  const waterTexture = useMemo(() => createWaterTexture(), []);

  const solidMeshRef = useRef<THREE.InstancedMesh>(null);
  const foliageMeshRef = useRef<THREE.InstancedMesh>(null);
  const waterMeshRef = useRef<THREE.InstancedMesh>(null);
  const flowerMeshRef = useRef<THREE.InstancedMesh>(null);
  const lanternMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    return () => {
      blockTexture.dispose();
      waterTexture.dispose();
    };
  }, [blockTexture, waterTexture]);

  useEffect(() => {
    applyInstances(solidMeshRef.current, world.solidBlocks);
    applyInstances(foliageMeshRef.current, world.foliageBlocks);
    applyInstances(waterMeshRef.current, world.waterBlocks);

    // Flowers are smaller decorative voxel tufts sitting on top of grass
    if (flowerMeshRef.current) {
      const dummy = new THREE.Object3D();
      const color = new THREE.Color();
      world.flowerBlocks.forEach((f, i) => {
        dummy.position.set(f.x, f.y - 0.28, f.z);
        dummy.scale.set(0.36, 0.42, 0.36);
        dummy.rotation.set(0, ((f.x + f.z) % 4) * 0.4, 0);
        dummy.updateMatrix();
        flowerMeshRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(f.color);
        flowerMeshRef.current!.setColorAt(i, color);
      });
      flowerMeshRef.current.instanceMatrix.needsUpdate = true;
      if (flowerMeshRef.current.instanceColor) {
        flowerMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // Glowing lanterns
    if (lanternMeshRef.current) {
      const dummy = new THREE.Object3D();
      world.lanterns.forEach((l, i) => {
        dummy.position.set(l.x, l.y, l.z);
        dummy.scale.set(0.56, 0.68, 0.56);
        dummy.updateMatrix();
        lanternMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lanternMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [world]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterMeshRef.current) {
      waterMeshRef.current.position.y = Math.sin(t * 1.6) * 0.04 - 0.08;
    }
    waterTexture.offset.y = (t * 0.08) % 1;
  });

  return (
    <group>
      {/* Solid terrain, stone paths, bridges, trunks, floating islands */}
      <instancedMesh
        ref={solidMeshRef}
        args={[undefined, undefined, world.solidBlocks.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={blockTexture}
          color="#ffffff"
          roughness={0.88}
          metalness={0.02}
        />
      </instancedMesh>

      {/* Tree leaves & blossom canopies */}
      <instancedMesh
        ref={foliageMeshRef}
        args={[undefined, undefined, world.foliageBlocks.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={blockTexture}
          color="#ffffff"
          roughness={0.92}
          metalness={0}
        />
      </instancedMesh>

      {/* Translucent animated river water */}
      <instancedMesh
        ref={waterMeshRef}
        args={[undefined, undefined, world.waterBlocks.length]}
        frustumCulled={false}
        receiveShadow
      >
        <boxGeometry args={[1, 0.85, 1]} />
        <meshStandardMaterial
          map={waterTexture}
          color="#38bdf8"
          roughness={0.18}
          metalness={0.1}
          transparent
          opacity={0.78}
        />
      </instancedMesh>

      {/* Scattered colorful meadow flowers */}
      {world.flowerBlocks.length > 0 && (
        <instancedMesh
          ref={flowerMeshRef}
          args={[undefined, undefined, world.flowerBlocks.length]}
          frustumCulled={false}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.85} />
        </instancedMesh>
      )}

      {/* Pathway & plaza warm lanterns */}
      {world.lanterns.length > 0 && (
        <instancedMesh
          ref={lanternMeshRef}
          args={[undefined, undefined, world.lanterns.length]}
          frustumCulled={false}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={1.6}
            roughness={0.3}
          />
        </instancedMesh>
      )}

    </group>
  );
}
