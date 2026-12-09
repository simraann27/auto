import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AVATAR_OUTFITS, useGameStore } from '../../store/gameStore';
import { playerRuntime } from '../../world/playerRuntime';

export function VoxelAvatar() {
  const cameraMode = useGameStore((s) => s.cameraMode);
  const outfitId = useGameStore((s) => s.avatarOutfit);

  const outfit = useMemo(
    () => AVATAR_OUTFITS.find((o) => o.id === outfitId) ?? AVATAR_OUTFITS[0],
    [outfitId]
  );

  const rootRef = useRef<THREE.Group>(null);
  const bodyTiltRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const backHairRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const walkPhaseRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const root = rootRef.current;
    if (!root) return;

    const { gameStarted } = useGameStore.getState();

    root.position.copy(playerRuntime.position);
    root.rotation.y = gameStarted ? playerRuntime.facingYaw : Math.PI;

    // Hide character body in first-person so camera inside head never clips
    root.visible = !gameStarted || cameraMode === 'third-person';
    if (!root.visible) return;

    const { isMoving, isRunning, isGrounded } = playerRuntime;
    const targetSpeed = isMoving ? (isRunning ? 14 : 9) : 2.2;
    walkPhaseRef.current += dt * targetSpeed;
    const t = walkPhaseRef.current;

    if (!isGrounded) {
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          -0.65,
          dt * 12
        );
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -0.65,
          dt * 12
        );
      }
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          0.35,
          dt * 12
        );
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          -0.25,
          dt * 12
        );
      }
      if (backHairRef.current) {
        backHairRef.current.rotation.x = THREE.MathUtils.lerp(
          backHairRef.current.rotation.x,
          0.32,
          dt * 10
        );
      }
      if (bodyTiltRef.current) {
        bodyTiltRef.current.position.y = THREE.MathUtils.lerp(
          bodyTiltRef.current.position.y,
          0.04,
          dt * 10
        );
      }
      return;
    }

    if (isMoving) {
      const swing = isRunning ? 0.85 : 0.55;
      const limbAngle = Math.sin(t) * swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = limbAngle;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -limbAngle;
      if (leftLegRef.current) leftLegRef.current.rotation.x = -limbAngle;
      if (rightLegRef.current) rightLegRef.current.rotation.x = limbAngle;

      if (backHairRef.current) {
        backHairRef.current.rotation.x = THREE.MathUtils.lerp(
          backHairRef.current.rotation.x,
          (isRunning ? 0.28 : 0.14) + Math.abs(Math.sin(t)) * 0.08,
          dt * 10
        );
      }

      if (bodyTiltRef.current) {
        bodyTiltRef.current.position.y =
          Math.abs(Math.cos(t)) * (isRunning ? 0.06 : 0.03);
        bodyTiltRef.current.rotation.x = THREE.MathUtils.lerp(
          bodyTiltRef.current.rotation.x,
          isRunning ? 0.1 : 0.04,
          dt * 10
        );
      }
      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(
          headRef.current.rotation.y,
          0,
          dt * 8
        );
      }
    } else {
      const breathe = Math.sin(t) * 0.04;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          breathe,
          dt * 8
        );
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -breathe,
          dt * 8
        );
      }
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          0,
          dt * 10
        );
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          0,
          dt * 10
        );
      }
      if (backHairRef.current) {
        backHairRef.current.rotation.x = THREE.MathUtils.lerp(
          backHairRef.current.rotation.x,
          0.03 + Math.sin(t * 0.8) * 0.02,
          dt * 8
        );
      }
      if (bodyTiltRef.current) {
        bodyTiltRef.current.position.y = Math.sin(t) * 0.018;
        bodyTiltRef.current.rotation.x = THREE.MathUtils.lerp(
          bodyTiltRef.current.rotation.x,
          0,
          dt * 10
        );
      }
      if (headRef.current) {
        headRef.current.rotation.y = !gameStarted
          ? Math.sin(t * 0.5) * 0.1
          : THREE.MathUtils.lerp(headRef.current.rotation.y, 0, dt * 8);
      }
    }
  });

  const skinColor = '#f6cbb0';

  return (
    <group ref={rootRef} position={[0, 2.5, 0]}>
      <group ref={bodyTiltRef}>
        {/* Left Leg + Sneaker */}
        <group ref={leftLegRef} position={[-0.12, 0.56, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.19, 0.44, 0.2]} />
            <meshStandardMaterial color={outfit.pants} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.49, -0.02]} castShadow>
            <boxGeometry args={[0.2, 0.11, 0.24]} />
            <meshStandardMaterial color={outfit.shoes} roughness={0.75} />
          </mesh>
        </group>

        {/* Right Leg + Sneaker */}
        <group ref={rightLegRef} position={[0.12, 0.56, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.19, 0.44, 0.2]} />
            <meshStandardMaterial color={outfit.pants} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.49, -0.02]} castShadow>
            <boxGeometry args={[0.2, 0.11, 0.24]} />
            <meshStandardMaterial color={outfit.shoes} roughness={0.75} />
          </mesh>
        </group>

        {/* Fitted Modern Casual Torso */}
        <mesh position={[0, 0.87, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.58, 0.25]} />
          <meshStandardMaterial color={outfit.shirt} roughness={0.75} />
        </mesh>
        {/* Layered pastel hem / jacket trim */}
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.47, 0.1, 0.27]} />
          <meshStandardMaterial color={outfit.accent} roughness={0.7} />
        </mesh>
        {/* Collar / scarf neckline detail */}
        <mesh position={[0, 1.13, -0.02]} castShadow>
          <boxGeometry args={[0.32, 0.1, 0.28]} />
          <meshStandardMaterial color={outfit.accent} roughness={0.65} />
        </mesh>

        {/* Sleek Mini-Backpack */}
        <mesh position={[0, 0.84, 0.15]} castShadow>
          <boxGeometry args={[0.28, 0.34, 0.06]} />
          <meshStandardMaterial color={outfit.pants} roughness={0.8} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.32, 1.12, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <boxGeometry args={[0.16, 0.36, 0.17]} />
            <meshStandardMaterial color={outfit.shirt} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <boxGeometry args={[0.17, 0.06, 0.18]} />
            <meshStandardMaterial color={outfit.accent} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.43, 0]} castShadow>
            <boxGeometry args={[0.15, 0.14, 0.15]} />
            <meshStandardMaterial color={skinColor} roughness={0.8} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.32, 1.12, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <boxGeometry args={[0.16, 0.36, 0.17]} />
            <meshStandardMaterial color={outfit.shirt} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <boxGeometry args={[0.17, 0.06, 0.18]} />
            <meshStandardMaterial color={outfit.accent} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.43, 0]} castShadow>
            <boxGeometry args={[0.15, 0.14, 0.15]} />
            <meshStandardMaterial color={skinColor} roughness={0.8} />
          </mesh>
        </group>

        {/* Head & Long Dark Hair */}
        <group ref={headRef} position={[0, 1.43, 0]}>
          {/* Face block */}
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.48, 0.48]} />
            <meshStandardMaterial color={skinColor} roughness={0.76} />
          </mesh>

          {/* Hair Crown */}
          <mesh position={[0, 0.23, 0.03]} castShadow>
            <boxGeometry args={[0.56, 0.14, 0.56]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Solid Upper Back-of-Head Block (covers entire back of skull seamlessly) */}
          <mesh position={[0, 0.0, 0.23]} castShadow>
            <boxGeometry args={[0.56, 0.5, 0.16]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Side Hair Blocks (Left & Right, visible from both sides and connecting to back hair) */}
          <mesh position={[-0.25, 0.01, 0.06]} castShadow>
            <boxGeometry args={[0.1, 0.5, 0.48]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0.25, 0.01, 0.06]} castShadow>
            <boxGeometry args={[0.1, 0.5, 0.48]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Lower Side-Shoulder Hair Layers (connects side profile into mid-back cascade) */}
          <mesh position={[-0.24, -0.34, 0.1]} castShadow>
            <boxGeometry args={[0.1, 0.36, 0.38]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0.24, -0.34, 0.1]} castShadow>
            <boxGeometry args={[0.1, 0.36, 0.38]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Front-Framing Side Locks */}
          <mesh position={[-0.23, -0.18, -0.13]} castShadow>
            <boxGeometry args={[0.09, 0.34, 0.14]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0.23, -0.18, -0.13]} castShadow>
            <boxGeometry args={[0.09, 0.34, 0.14]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Styled Front Bangs */}
          <mesh position={[-0.1, 0.17, -0.23]} castShadow>
            <boxGeometry args={[0.26, 0.11, 0.06]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0.14, 0.18, -0.23]} castShadow>
            <boxGeometry args={[0.18, 0.09, 0.06]} />
            <meshStandardMaterial color={outfit.hair} roughness={0.88} />
          </mesh>

          {/* Long, Thick Mid-Back Flowing Hair Cascade */}
          <group ref={backHairRef} position={[0, -0.12, 0.24]}>
            <mesh position={[0, -0.26, 0.015]} castShadow>
              <boxGeometry args={[0.56, 0.56, 0.15]} />
              <meshStandardMaterial color={outfit.hair} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.56, 0.015]} castShadow>
              <boxGeometry args={[0.48, 0.14, 0.13]} />
              <meshStandardMaterial color={outfit.hair} roughness={0.88} />
            </mesh>
          </group>

          {/* Expressive Eyes + Lashes */}
          <mesh position={[-0.12, 0.03, -0.244]}>
            <boxGeometry args={[0.08, 0.09, 0.015]} />
            <meshStandardMaterial color="#18121e" roughness={0.25} />
          </mesh>
          <mesh position={[0.12, 0.03, -0.244]}>
            <boxGeometry args={[0.08, 0.09, 0.015]} />
            <meshStandardMaterial color="#18121e" roughness={0.25} />
          </mesh>
          {/* Upper lash accent */}
          <mesh position={[-0.12, 0.082, -0.246]}>
            <boxGeometry args={[0.095, 0.02, 0.015]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0.12, 0.082, -0.246]}>
            <boxGeometry args={[0.095, 0.02, 0.015]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {/* Eye Highlights */}
          <mesh position={[-0.1, 0.055, -0.253]}>
            <boxGeometry args={[0.028, 0.028, 0.01]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.14, 0.055, -0.253]}>
            <boxGeometry args={[0.028, 0.028, 0.01]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Soft Cheek Blush */}
          <mesh position={[-0.17, -0.04, -0.243]}>
            <boxGeometry args={[0.07, 0.038, 0.01]} />
            <meshStandardMaterial color="#fda4af" roughness={0.9} />
          </mesh>
          <mesh position={[0.17, -0.04, -0.243]}>
            <boxGeometry args={[0.07, 0.038, 0.01]} />
            <meshStandardMaterial color="#fda4af" roughness={0.9} />
          </mesh>

          {/* Subtle Smile */}
          <mesh position={[0, -0.1, -0.243]}>
            <boxGeometry args={[0.1, 0.024, 0.01]} />
            <meshStandardMaterial color="#c97a63" roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
