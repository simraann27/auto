import { DESTINATIONS } from '../data/portfolioData';
import type { DestinationId } from '../types/portfolio';

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  color: string;
}

export interface LanternNode {
  x: number;
  y: number;
  z: number;
}

export interface DestinationPadInfo {
  id: DestinationId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  accentColor: string;
}

export interface GeneratedWorld {
  solidBlocks: VoxelBlock[];
  foliageBlocks: VoxelBlock[];
  waterBlocks: VoxelBlock[];
  flowerBlocks: VoxelBlock[];
  lanterns: LanternNode[];
  destinationPads: DestinationPadInfo[];
  spawnPoint: [number, number, number];
  heightMap: Map<string, number>;
  solidCoords: Set<string>;
}

const ISLAND_RADIUS = 33;

function hash2D(x: number, z: number): number {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;

  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm(x: number, z: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    value += amp * smoothNoise(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function key3(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function key2(x: number, z: number): string {
  return `${x},${z}`;
}

function dist2D(x1: number, z1: number, x2: number, z2: number): number {
  return Math.hypot(x1 - x2, z1 - z2);
}

/**
 * Computes the river centerline x coordinate for a given z.
 */
function getRiverCenterX(z: number): number {
  return 11.5 + Math.sin(z * 0.11) * 2.4 + Math.cos(z * 0.05) * 0.8;
}

function isRiverAt(x: number, z: number): boolean {
  if (z < -29 || z > 32) return false;
  const rx = getRiverCenterX(z);
  // Widen slightly into a calm pond near z = 0..4
  const pondExtra = Math.exp(-Math.pow((z - 1) / 4.5, 2)) * 1.4;
  return Math.abs(x - rx) <= 1.85 + pondExtra;
}

interface PadSpec {
  id: DestinationId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  accentColor: string;
}

const PAD_SPECS: PadSpec[] = DESTINATIONS.map((d) => ({
  id: d.id,
  name: d.name,
  subtitle: d.subtitle,
  x: d.position[0],
  y: d.id === 'university' || d.id === 'achievements' ? 3 : 2,
  z: d.position[2],
  radius: d.id === 'university' || d.id === 'projects' ? 6 : 5.5,
  accentColor: d.accentColor,
}));

const GRASS_PALETTE = ['#5eb85c', '#54ad53', '#66c263', '#4da34d'];
const SOIL_PALETTE = ['#7c5838', '#704e31', '#855f3d'];
const STONE_PALETTE = ['#6f7885', '#646d7a', '#7b8491'];
const MOSS_STONE_PALETTE = ['#5d7864', '#637f69', '#566f5c'];
const PATH_PALETTE = ['#b6afa0', '#a9a293', '#c2baa9'];
const PLAZA_PALETTE = ['#d5cbb8', '#c8bea9', '#dfd6c5'];
const PLANK_PALETTE = ['#9e6d43', '#92633b', '#aa774b'];
const LOG_PALETTE = ['#5b3d25', '#523620'];

function pickPalette(palette: string[], x: number, y: number, z: number): string {
  const idx = Math.floor(hash2D(x + y * 13, z - y * 7) * palette.length) % palette.length;
  return palette[idx];
}

/**
 * Generates the complete Phase 1 voxel island, river, bridges, pathways,
 * trees, flora, mountain peaks, and floating sky islands.
 */
export function generatePixelWorld(): GeneratedWorld {
  const solidMap = new Map<string, VoxelBlock>();
  const foliageMap = new Map<string, VoxelBlock>();
  const waterMap = new Map<string, VoxelBlock>();
  const flowerBlocks: VoxelBlock[] = [];
  const lanterns: LanternNode[] = [];
  const heightMap = new Map<string, number>();

  const setSolid = (x: number, y: number, z: number, color: string) => {
    solidMap.set(key3(x, y, z), { x, y, z, color });
  };

  const setFoliage = (x: number, y: number, z: number, color: string) => {
    const k = key3(x, y, z);
    if (!solidMap.has(k)) {
      foliageMap.set(k, { x, y, z, color });
    }
  };

  // 1. Determine base island footprint and surface height per (x, z)
  const surfaceY = new Map<string, number>();
  const isInsideIsland = (x: number, z: number): boolean => {
    const angle = Math.atan2(z, x);
    const organicEdge =
      Math.sin(angle * 3 + 0.4) * 2.1 +
      Math.cos(angle * 5 - 1.1) * 1.4 +
      (fbm(x * 0.08 + 10, z * 0.08 + 10) - 0.5) * 3.5;
    return Math.hypot(x, z) <= ISLAND_RADIUS + organicEdge;
  };

  // Collect pathway segments from spawn (0,0) to each pad
  const pathCells = new Set<string>();
  const bridgeCells = new Set<string>();
  const lanternCandidates: Array<{ x: number; z: number }> = [];

  for (const pad of PAD_SPECS) {
    const steps = Math.ceil(Math.hypot(pad.x, pad.z) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Gentle natural S-curve along path except very close to center/pad
      const bend = Math.sin(t * Math.PI) * 1.5;
      const nx = -pad.z / Math.max(1, Math.hypot(pad.x, pad.z));
      const nz = pad.x / Math.max(1, Math.hypot(pad.x, pad.z));
      const px = pad.x * t + nx * bend;
      const pz = pad.z * t + nz * bend;

      const rx = Math.round(px);
      const rz = Math.round(pz);

      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 1) {
            const cx = rx + dx;
            const cz = rz + dz;
            pathCells.add(key2(cx, cz));
            if (isRiverAt(cx, cz)) {
              bridgeCells.add(key2(cx, cz));
            }
          }
        }
      }

      if (i > 12 && i < steps - 10 && i % 16 === 0 && !isRiverAt(rx, rz)) {
        lanternCandidates.push({ x: rx + Math.round(nx * 2), z: rz + Math.round(nz * 2) });
      }
    }
  }

  // Generate island terrain columns
  for (let x = -38; x <= 38; x++) {
    for (let z = -38; z <= 38; z++) {
      if (!isInsideIsland(x, z)) continue;

      const distCenter = Math.hypot(x, z);
      const k2 = key2(x, z);

      // Base rolling hills
      let h = Math.round(2 + (fbm(x * 0.07 + 3, z * 0.07 + 3) - 0.45) * 3.2);

      // Scenic northern & western mountain ridges near outer rim
      const nwPeak = Math.exp(-Math.pow(dist2D(x, z, -21, -24) / 6.2, 2)) * 6.8;
      const nePeak = Math.exp(-Math.pow(dist2D(x, z, 22, -25) / 5.5, 2)) * 5.6;
      const wRidge = Math.exp(-Math.pow(dist2D(x, z, -29, 2) / 5.0, 2)) * 4.5;
      h = Math.max(h, Math.round(2 + nwPeak + nePeak + wRidge));

      // Flatten central spawn plaza
      if (distCenter <= 6.3) {
        h = 2;
      }

      // Flatten destination pads with smooth apron
      for (const pad of PAD_SPECS) {
        const pd = dist2D(x, z, pad.x, pad.z);
        if (pd <= pad.radius) {
          h = pad.y;
        } else if (pd <= pad.radius + 2.2) {
          const blend = (pd - pad.radius) / 2.2;
          h = Math.round(pad.y * (1 - blend) + h * blend);
        }
      }

      // Smooth pathway heights so walkways are easy to climb
      if (pathCells.has(k2)) {
        h = Math.min(Math.max(h, 2), 3);
      }

      // Carve river channel
      const inRiver = isRiverAt(x, z);
      if (inRiver) {
        h = 0; // riverbed
      }

      // Taper floating island underside thickness
      const edgeDist = Math.max(0, ISLAND_RADIUS - distCenter);
      const depth = -Math.max(
        2,
        Math.round(3 + edgeDist * 0.24 + fbm(x * 0.14, z * 0.14) * 3.5)
      );

      for (let y = depth; y <= h; y++) {
        let color: string;
        if (y === h) {
          if (inRiver) {
            color = hash2D(x, z) > 0.4 ? '#d9c59b' : '#c9b489';
          } else if (distCenter <= 5.4) {
            // Patterned central spawn plaza
            const isRing = Math.abs(Math.round(distCenter) - 4) === 0;
            const isCross = x === 0 || z === 0;
            if (x === 0 && z === 0) {
              color = '#38bdf8';
            } else if (isRing) {
              color = '#94a3b8';
            } else if (isCross && distCenter <= 4.2) {
              color = '#e2e8f0';
            } else {
              color = pickPalette(PLAZA_PALETTE, x, y, z);
            }
          } else if (pathCells.has(k2)) {
            color = pickPalette(PATH_PALETTE, x, y, z);
          } else if (h >= 8) {
            // High mountain snow/quartz cap
            color = '#eef4f8';
          } else if (h >= 5) {
            color = pickPalette(MOSS_STONE_PALETTE, x, y, z);
          } else {
            // Check if on destination pad
            let onPadColor: string | null = null;
            for (const pad of PAD_SPECS) {
              const pd = dist2D(x, z, pad.x, pad.z);
              if (pd <= pad.radius - 0.5) {
                onPadColor =
                  pd >= pad.radius - 1.5
                    ? pad.accentColor
                    : pickPalette(PLAZA_PALETTE, x, y, z);
                break;
              }
            }
            color = onPadColor ?? pickPalette(GRASS_PALETTE, x, y, z);
          }
        } else if (y >= h - 2 && !inRiver && h < 5) {
          color = pickPalette(SOIL_PALETTE, x, y, z);
        } else {
          color = pickPalette(STONE_PALETTE, x, y, z);
        }
        setSolid(x, y, z, color);
      }

      if (inRiver) {
        waterMap.set(key3(x, 1, z), { x, y: 1, z, color: '#38bdf8' });
        surfaceY.set(k2, 1);
      } else {
        surfaceY.set(k2, h);
      }
    }
  }

  // 2. Build wooden bridges where pathways cross the river
  for (const cellKey of bridgeCells) {
    const [bx, bz] = cellKey.split(',').map(Number);
    const rx = getRiverCenterX(bz);
    const distFromCenter = Math.abs(bx - rx);
    const bridgeY = distFromCenter < 1.2 ? 3 : 2;
    setSolid(bx, bridgeY, bz, pickPalette(PLANK_PALETTE, bx, bridgeY, bz));
    surfaceY.set(cellKey, bridgeY);

    // Bridge side rail posts along northern/southern edges of bridge
    const hasNorth = bridgeCells.has(key2(bx, bz - 1));
    const hasSouth = bridgeCells.has(key2(bx, bz + 1));
    if (!hasNorth || !hasSouth) {
      if (Math.round(distFromCenter) === 2) {
        setSolid(bx, bridgeY + 1, bz, LOG_PALETTE[0]);
        lanterns.push({ x: bx, y: bridgeY + 2, z: bz });
      }
    }
  }

  // 3. Central Spawn Plaza Corner Lantern Pillars
  const plazaPillars = [
    [4, 4],
    [-4, 4],
    [4, -4],
    [-4, -4],
  ];
  for (const [px, pz] of plazaPillars) {
    setSolid(px, 3, pz, '#7c8594');
    setSolid(px, 4, pz, '#5b3d25');
    lanterns.push({ x: px, y: 5, z: pz });
  }

  // Add pathway lanterns
  for (const cand of lanternCandidates) {
    const k2 = key2(cand.x, cand.z);
    const baseY = surfaceY.get(k2);
    if (baseY !== undefined && !pathCells.has(k2) && !isRiverAt(cand.x, cand.z)) {
      setSolid(cand.x, baseY + 1, cand.z, LOG_PALETTE[0]);
      setSolid(cand.x, baseY + 2, cand.z, LOG_PALETTE[1]);
      lanterns.push({ x: cand.x, y: baseY + 3, z: cand.z });
    }
  }

  // 4. Add Destination Plot Signposts (marking each future building site in Phase 1)
  const destinationPads: DestinationPadInfo[] = [];
  for (const pad of PAD_SPECS) {
    destinationPads.push({
      id: pad.id,
      name: pad.name,
      subtitle: pad.subtitle,
      x: pad.x,
      y: pad.y,
      z: pad.z,
      accentColor: pad.accentColor,
    });
  }

  // 5. Place handcrafted Voxel Trees (Oak, Blossom, Pine)
  const isClearForTree = (tx: number, tz: number): boolean => {
    const h = surfaceY.get(key2(tx, tz));
    if (h === undefined || h < 2 || h >= 6) return false;
    if (isRiverAt(tx, tz) || Math.abs(tx - getRiverCenterX(tz)) < 3.4) return false;
    if (Math.hypot(tx, tz) < 8.5) return false;
    for (const pad of PAD_SPECS) {
      if (dist2D(tx, tz, pad.x, pad.z) < pad.radius + 3.2) return false;
    }
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (pathCells.has(key2(tx + dx, tz + dz))) return false;
      }
    }
    return true;
  };

  const placedTrees: Array<{ x: number; z: number }> = [];
  for (let x = -30; x <= 30; x += 2) {
    for (let z = -30; z <= 30; z += 2) {
      const n = hash2D(x * 1.7 + 9, z * 2.3 - 4);
      if (n < 0.86) continue;
      if (!isClearForTree(x, z)) continue;
      if (placedTrees.some((t) => dist2D(x, z, t.x, t.z) < 5.2)) continue;

      placedTrees.push({ x, z });
      const baseY = surfaceY.get(key2(x, z))!;
      const styleRoll = hash2D(x - 17, z + 31);

      if (z < -8 && styleRoll > 0.45) {
        // Alpine Pine
        for (let ty = 1; ty <= 5; ty++) {
          setSolid(x, baseY + ty, z, LOG_PALETTE[1]);
        }
        const layers = [
          { y: 3, r: 2 },
          { y: 4, r: 2 },
          { y: 5, r: 1 },
          { y: 6, r: 1 },
          { y: 7, r: 0 },
        ];
        for (const layer of layers) {
          for (let dx = -layer.r; dx <= layer.r; dx++) {
            for (let dz = -layer.r; dz <= layer.r; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= layer.r + (layer.r === 2 ? 1 : 0)) {
                setFoliage(
                  x + dx,
                  baseY + layer.y,
                  z + dz,
                  hash2D(x + dx, z + dz) > 0.5 ? '#2f6e49' : '#398055'
                );
              }
            }
          }
        }
      } else if (styleRoll < 0.28) {
        // Blossom Tree
        for (let ty = 1; ty <= 4; ty++) {
          setSolid(x, baseY + ty, z, '#5a3a29');
        }
        for (let dy = 3; dy <= 5; dy++) {
          const r = dy === 4 ? 2 : 1;
          for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
              if (dy === 4 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
              setFoliage(
                x + dx,
                baseY + dy,
                z + dz,
                hash2D(x + dx + dy, z + dz) > 0.45 ? '#f472b6' : '#f9a8d4'
              );
            }
          }
        }
      } else {
        // Lush Oak Tree
        const trunkH = 3 + (hash2D(x, z) > 0.5 ? 1 : 0);
        for (let ty = 1; ty <= trunkH; ty++) {
          setSolid(x, baseY + ty, z, LOG_PALETTE[0]);
        }
        for (let dy = trunkH; dy <= trunkH + 2; dy++) {
          const r = dy === trunkH + 2 ? 1 : 2;
          for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
              if (r === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
              setFoliage(
                x + dx,
                baseY + dy,
                z + dz,
                hash2D(x + dx * 3, z + dz + dy) > 0.5 ? '#3e9c49' : '#4fb856'
              );
            }
          }
        }
      }
    }
  }

  // 6. Scatter Flowers & Tall Grass on grass surfaces
  const flowerColors = ['#fbbf24', '#f87171', '#60a5fa', '#f472b6', '#fef08a'];
  for (let x = -30; x <= 30; x++) {
    for (let z = -30; z <= 30; z++) {
      const k2 = key2(x, z);
      const h = surfaceY.get(k2);
      if (h === undefined || h < 2 || h >= 5) continue;
      if (pathCells.has(k2) || isRiverAt(x, z) || Math.hypot(x, z) <= 6.5) continue;
      if (PAD_SPECS.some((p) => dist2D(x, z, p.x, p.z) <= p.radius + 1)) continue;
      if (solidMap.has(key3(x, h + 1, z)) || foliageMap.has(key3(x, h + 1, z))) continue;

      const roll = hash2D(x * 3.1 + 5, z * 4.7 - 2);
      if (roll > 0.91) {
        const fc = flowerColors[Math.floor(roll * 100) % flowerColors.length];
        flowerBlocks.push({ x, y: h + 1, z, color: fc });
      }
    }
  }

  // 7. Add 4 Floating Sky Islands around the main island
  const skyIslands = [
    { cx: 41, cy: 10, cz: -17, r: 4, blossom: false },
    { cx: -40, cy: 12, cz: 16, r: 4, blossom: true },
    { cx: 33, cy: 13, cz: 29, r: 3, blossom: false },
    { cx: -35, cy: 9, cz: -27, r: 3, blossom: false },
  ];

  for (const isl of skyIslands) {
    for (let dx = -isl.r; dx <= isl.r; dx++) {
      for (let dz = -isl.r; dz <= isl.r; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > isl.r + 0.3) continue;
        const x = isl.cx + dx;
        const z = isl.cz + dz;
        const depth = Math.max(1, Math.round(isl.r + 1 - d));
        setSolid(x, isl.cy, z, pickPalette(GRASS_PALETTE, x, isl.cy, z));
        for (let dy = 1; dy <= depth; dy++) {
          setSolid(
            x,
            isl.cy - dy,
            z,
            dy === 1 ? SOIL_PALETTE[0] : pickPalette(STONE_PALETTE, x, isl.cy - dy, z)
          );
        }
      }
    }
    // Mini tree on each floating island
    for (let ty = 1; ty <= 3; ty++) {
      setSolid(isl.cx, isl.cy + ty, isl.cz, LOG_PALETTE[0]);
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = 3; dy <= 4; dy++) {
          setFoliage(
            isl.cx + dx,
            isl.cy + dy,
            isl.cz + dz,
            isl.blossom ? '#f472b6' : '#4fb856'
          );
        }
      }
    }
  }

  // 8. Cull completely enclosed interior solid blocks for high FPS
  const solidBlocks: VoxelBlock[] = [];
  const dirs = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];

  for (const block of solidMap.values()) {
    let exposed = false;
    for (const [dx, dy, dz] of dirs) {
      if (!solidMap.has(key3(block.x + dx, block.y + dy, block.z + dz))) {
        exposed = true;
        break;
      }
    }
    if (exposed) {
      solidBlocks.push(block);
    }
  }

  // Build final heightMap for future Phase 2 player ground collision
  for (const [k, y] of surfaceY.entries()) {
    heightMap.set(k, y + 0.5);
  }

  const solidCoords = new Set<string>(solidMap.keys());

  return {
    solidBlocks,
    foliageBlocks: Array.from(foliageMap.values()),
    waterBlocks: Array.from(waterMap.values()),
    flowerBlocks,
    lanterns,
    destinationPads,
    spawnPoint: [0, 2.5, 0],
    heightMap,
    solidCoords,
  };
}
