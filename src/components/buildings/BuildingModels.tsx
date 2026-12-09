import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * A. UNIVERSITY — Classical sandstone & brick campus hall with columns & bell tower.
 */
export function UniversityModel() {
  return (
    <group>
      {/* Stepped stone plinth */}
      <mesh position={[0, 0.25, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.5, 4.8]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.88} />
      </mesh>
      {/* Front steps */}
      <mesh position={[0, 0.15, 2.15]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.3, 0.7]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {/* Main academic brick hall */}
      <mesh position={[0, 2.0, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 3.0, 4.0]} />
        <meshStandardMaterial color="#b45341" roughness={0.85} />
      </mesh>
      {/* White stone front portico columns */}
      {[-2.2, -1.1, 1.1, 2.2].map((cx, i) => (
        <mesh key={i} position={[cx, 2.0, 1.55]} castShadow>
          <boxGeometry args={[0.38, 3.0, 0.38]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
        </mesh>
      ))}
      {/* Glowing arched entrance door */}
      <mesh position={[0, 1.45, 1.42]}>
        <boxGeometry args={[1.3, 2.0, 0.15]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.45}
          roughness={0.4}
        />
      </mesh>
      {/* Side windows */}
      {[-1.7, 1.7].map((wx, i) => (
        <mesh key={i} position={[wx, 2.2, 1.42]}>
          <boxGeometry args={[0.7, 1.1, 0.12]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
      {/* Pitched slate-indigo roof layers */}
      <mesh position={[0, 3.7, -0.5]} castShadow>
        <boxGeometry args={[6.4, 0.45, 4.8]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.15, -0.5]} castShadow>
        <boxGeometry args={[5.0, 0.45, 3.6]} />
        <meshStandardMaterial color="#172554" roughness={0.8} />
      </mesh>
      {/* Central Clock/Bell Tower Cupola */}
      <mesh position={[0, 4.95, -0.5]} castShadow>
        <boxGeometry args={[1.7, 1.2, 1.7]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.75} />
      </mesh>
      <mesh position={[0, 5.1, 0.37]}>
        <boxGeometry args={[0.7, 0.7, 0.06]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#f59e0b"
          emissiveIntensity={0.7}
        />
      </mesh>
      <mesh position={[0, 5.85, -0.5]} castShadow>
        <boxGeometry args={[1.1, 0.6, 1.1]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 6.4, -0.5]}>
        <boxGeometry args={[0.22, 0.6, 0.22]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

/**
 * B. SKILLS LIBRARY — Warm timber & cyan stained-glass voxel archive.
 */
export function SkillsLibraryModel() {
  return (
    <group>
      {/* Stone base */}
      <mesh position={[0, 0.2, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.4, 4.6]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} />
      </mesh>
      {/* Main warm timber library walls */}
      <mesh position={[0, 1.85, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.9, 3.9]} />
        <meshStandardMaterial color="#784b2a" roughness={0.85} />
      </mesh>
      {/* Cream plaster upper story */}
      <mesh position={[0, 2.9, -0.55]} castShadow>
        <boxGeometry args={[5.6, 1.1, 4.1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      {/* Cyan stained-glass tall windows */}
      {[-1.7, 1.7].map((wx, i) => (
        <mesh key={i} position={[wx, 2.0, 1.44]}>
          <boxGeometry args={[0.85, 1.6, 0.1]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={0.65}
            roughness={0.25}
          />
        </mesh>
      ))}
      {/* Glowing double archive doors */}
      <mesh position={[0, 1.35, 1.44]}>
        <boxGeometry args={[1.25, 1.9, 0.12]} />
        <meshStandardMaterial color="#3b2618" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.6, 1.52]}>
        <boxGeometry args={[0.45, 0.55, 0.05]} />
        <meshStandardMaterial color="#67e8f9" emissive="#06b6d4" emissiveIntensity={0.8} />
      </mesh>
      {/* Tiered teal shingle roof */}
      <mesh position={[0, 3.7, -0.55]} castShadow>
        <boxGeometry args={[6.2, 0.5, 4.7]} />
        <meshStandardMaterial color="#0f766e" roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.2, -0.55]} castShadow>
        <boxGeometry args={[4.8, 0.5, 3.5]} />
        <meshStandardMaterial color="#115e59" roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.65, -0.55]} castShadow>
        <boxGeometry args={[2.4, 0.45, 2.0]} />
        <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.45} />
      </mesh>
      {/* Outdoor book pedestal lanterns */}
      {[-1.6, 1.6].map((lx, i) => (
        <group key={i} position={[lx, 0.4, 2.1]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.45, 0.9, 0.45]} />
            <meshStandardMaterial color="#57534e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.55, 0.25, 0.38]} />
            <meshStandardMaterial color="#cffafe" emissive="#06b6d4" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * C. TECHNOLOGY LAB — Futuristic quartz & slate AI engineering lab with spinning holo-core.
 */
export function TechnologyLabModel() {
  const holoRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!holoRef.current) return;
    const t = clock.getElapsedTime();
    holoRef.current.rotation.y = t * 1.1;
    holoRef.current.rotation.x = t * 0.4;
    holoRef.current.position.y = 5.2 + Math.sin(t * 2.2) * 0.18;
  });

  return (
    <group>
      {/* Sleek dark-slate tech platform */}
      <mesh position={[0, 0.2, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.4, 4.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.2} />
      </mesh>
      {/* White quartz & steel lab structure */}
      <mesh position={[0, 1.9, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 3.0, 4.0]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.1} />
      </mesh>
      {/* Panoramic glowing violet-cyan glass bay */}
      <mesh position={[0, 2.0, 1.44]}>
        <boxGeometry args={[4.4, 2.0, 0.14]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#6d28d9"
          emissiveIntensity={0.55}
          roughness={0.2}
          metalness={0.25}
        />
      </mesh>
      {/* Entrance doorway frame */}
      <mesh position={[0, 1.3, 1.54]}>
        <boxGeometry args={[1.35, 2.0, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.3, 1.62]}>
        <boxGeometry args={[0.95, 1.7, 0.06]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.9} />
      </mesh>
      {/* Stepped tech roof */}
      <mesh position={[0, 3.65, -0.6]} castShadow>
        <boxGeometry args={[5.9, 0.5, 4.4]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, 4.1, -0.6]} castShadow>
        <boxGeometry args={[3.4, 0.4, 2.8]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.5} />
      </mesh>
      {/* Spinning holographic AI core on roof */}
      <mesh ref={holoRef} position={[0, 5.2, -0.6]}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#9333ea"
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
      {/* Front energy pillars */}
      {[-2.3, 2.3].map((px, i) => (
        <mesh key={i} position={[px, 1.5, 1.75]} castShadow>
          <boxGeometry args={[0.45, 2.6, 0.45]} />
          <meshStandardMaterial
            color="#334155"
            emissive="#7c3aed"
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * D. EXPERIENCE OFFICE — Modern creative studio with glass curtain & rooftop terrace.
 */
export function ExperienceOfficeModel() {
  return (
    <group>
      {/* Foundation */}
      <mesh position={[0, 0.2, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.4, 4.6]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      {/* Lower studio floor */}
      <mesh position={[0, 1.35, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 1.9, 3.9]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.75} />
      </mesh>
      {/* Upper cantilevered studio floor */}
      <mesh position={[0.25, 2.95, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[5.7, 1.4, 4.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      {/* Pink/rose accent fascia stripe */}
      <mesh position={[0.25, 2.32, -0.35]}>
        <boxGeometry args={[5.82, 0.22, 4.32]} />
        <meshStandardMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.45} />
      </mesh>
      {/* Upper glass curtain wall */}
      <mesh position={[0.25, 3.0, 1.78]}>
        <boxGeometry args={[4.4, 0.9, 0.1]} />
        <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.4} />
      </mesh>
      {/* Glass lobby door */}
      <mesh position={[0, 1.25, 1.42]}>
        <boxGeometry args={[1.4, 1.7, 0.1]} />
        <meshStandardMaterial color="#fbcfe8" emissive="#ec4899" emissiveIntensity={0.45} />
      </mesh>
      {/* Rooftop garden planters & solar panels */}
      <mesh position={[-1.4, 3.85, -0.3]} castShadow>
        <boxGeometry args={[1.8, 0.4, 2.2]} />
        <meshStandardMaterial color="#22c55e" roughness={0.9} />
      </mesh>
      <mesh position={[1.3, 3.82, -0.3]} rotation={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[1.8, 0.15, 2.0]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.25} metalness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * E. ACHIEVEMENT HALL — Grand marble & gold trophy pavilion with floating crown crystal.
 */
export function AchievementHallModel() {
  const trophyRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!trophyRef.current) return;
    const t = clock.getElapsedTime();
    trophyRef.current.rotation.y = t * 1.2;
    trophyRef.current.position.y = 5.45 + Math.sin(t * 2.4) * 0.16;
  });

  return (
    <group>
      {/* Wide ceremonial stepped podium */}
      <mesh position={[0, 0.2, -0.4]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.4, 4.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.5, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.35, 4.1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>
      {/* Inner sanctuary wall */}
      <mesh position={[0, 2.1, -0.8]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 2.8, 3.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.72} />
      </mesh>
      {/* Four golden-trimmed marble pillars */}
      {[-2.2, -1.0, 1.0, 2.2].map((cx, i) => (
        <mesh key={i} position={[cx, 2.1, 1.3]} castShadow>
          <boxGeometry args={[0.42, 2.8, 0.42]} />
          <meshStandardMaterial color="#fef9c3" roughness={0.6} />
        </mesh>
      ))}
      {/* Golden doorway arch */}
      <mesh position={[0, 1.5, 0.85]}>
        <boxGeometry args={[1.35, 2.0, 0.14]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#eab308"
          emissiveIntensity={0.65}
          roughness={0.3}
          metalness={0.35}
        />
      </mesh>
      {/* Tiered gold & marble roof */}
      <mesh position={[0, 3.75, -0.45]} castShadow>
        <boxGeometry args={[6.0, 0.5, 4.6]} />
        <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, 4.25, -0.45]} castShadow>
        <boxGeometry args={[4.0, 0.5, 3.0]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.38} metalness={0.4} />
      </mesh>
      {/* Floating Trophy Crystal */}
      <mesh ref={trophyRef} position={[0, 5.45, -0.45]}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#eab308"
          emissiveIntensity={1.2}
          roughness={0.18}
          metalness={0.4}
        />
      </mesh>
      {/* Twin entrance braziers */}
      {[-1.8, 1.8].map((bx, i) => (
        <group key={i} position={[bx, 0.4, 2.0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.45, 0.7, 0.45]} />
            <meshStandardMaterial color="#475569" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[0.36, 0.36, 0.36]} />
            <meshStandardMaterial color="#fde047" emissive="#f97316" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * F. MY HOME — Cozy timber-and-cream voxel cottage with pitched roof, flower boxes, and chimney.
 */
export function MyHomeModel() {
  const smokeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!smokeRef.current) return;
    const t = clock.getElapsedTime();
    const cycle = (t * 0.7) % 1;
    smokeRef.current.position.y = 4.9 + cycle * 1.4;
    smokeRef.current.scale.setScalar(0.5 + cycle * 0.65);
  });

  return (
    <group>
      {/* Stone cottage foundation */}
      <mesh position={[0, 0.2, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.4, 4.4]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      {/* Warm cream walls */}
      <mesh position={[0, 1.65, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 2.5, 3.7]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      {/* Timber corner beams */}
      {[
        [-2.5, 1.3],
        [2.5, 1.3],
        [-2.5, -2.35],
        [2.5, -2.35],
      ].map(([bx, bz], i) => (
        <mesh key={i} position={[bx, 1.65, bz]} castShadow>
          <boxGeometry args={[0.35, 2.55, 0.35]} />
          <meshStandardMaterial color="#5b3d25" roughness={0.9} />
        </mesh>
      ))}
      {/* Warm wooden front door */}
      <mesh position={[0, 1.25, 1.34]}>
        <boxGeometry args={[1.05, 1.75, 0.12]} />
        <meshStandardMaterial color="#7c4a27" roughness={0.85} />
      </mesh>
      {/* Cozy glowing amber windows + flower boxes */}
      {[-1.55, 1.55].map((wx, i) => (
        <group key={i} position={[wx, 1.7, 1.34]}>
          <mesh>
            <boxGeometry args={[0.85, 0.85, 0.1]} />
            <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, -0.55, 0.15]} castShadow>
            <boxGeometry args={[1.0, 0.25, 0.32]} />
            <meshStandardMaterial color="#5b3d25" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.38, 0.15]}>
            <boxGeometry args={[0.85, 0.2, 0.24]} />
            <meshStandardMaterial color="#10b981" roughness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Layered emerald-sage shingled pitched roof */}
      <mesh position={[0, 3.15, -0.55]} castShadow>
        <boxGeometry args={[5.9, 0.55, 4.4]} />
        <meshStandardMaterial color="#059669" roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.68, -0.55]} castShadow>
        <boxGeometry args={[4.6, 0.52, 3.2]} />
        <meshStandardMaterial color="#047857" roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.15, -0.55]} castShadow>
        <boxGeometry args={[2.8, 0.45, 1.9]} />
        <meshStandardMaterial color="#065f46" roughness={0.82} />
      </mesh>
      {/* Brick Chimney + rising voxel smoke puff */}
      <mesh position={[1.8, 4.1, -1.2]} castShadow>
        <boxGeometry args={[0.75, 1.5, 0.75]} />
        <meshStandardMaterial color="#9f1239" roughness={0.9} />
      </mesh>
      <mesh ref={smokeRef} position={[1.8, 5.1, -1.2]}>
        <boxGeometry args={[0.45, 0.45, 0.45]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.65} roughness={1} />
      </mesh>
    </group>
  );
}
