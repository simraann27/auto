import { getWorldInstance } from './worldInstance';
import { BUILDING_PLACEMENTS } from './buildingsConfig';

const PLAYER_RADIUS = 0.32;
const PLAYER_HEIGHT = 1.75;
const MAX_STEP_HEIGHT = 1.05;

function key3(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/**
 * Checks if any solid voxel overlaps the player's horizontal footprint
 * at integer voxel height y.
 */
function hasSolidAtFootprint(x: number, z: number, voxelY: number): boolean {
  const { solidCoords } = getWorldInstance();
  const minX = Math.round(x - PLAYER_RADIUS);
  const maxX = Math.round(x + PLAYER_RADIUS);
  const minZ = Math.round(z - PLAYER_RADIUS);
  const maxZ = Math.round(z + PLAYER_RADIUS);

  for (let gx = minX; gx <= maxX; gx++) {
    for (let gz = minZ; gz <= maxZ; gz++) {
      if (solidCoords.has(key3(gx, voxelY, gz))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Returns the highest walkable surface Y beneath (or up to stepHeight above)
 * the player's current feet Y, or null if over open void.
 */
export function getSupportHeight(x: number, z: number, currentY: number): number | null {
  const maxCheckY = Math.floor(currentY + MAX_STEP_HEIGHT);
  const minCheckY = -12;

  for (let gy = maxCheckY; gy >= minCheckY; gy--) {
    if (hasSolidAtFootprint(x, z, gy)) {
      return gy + 0.5;
    }
  }
  return null;
}

function isInsideBuildingCollider(x: number, feetY: number, z: number): boolean {
  for (const b of BUILDING_PLACEMENTS) {
    if (feetY >= b.y + 5.5) continue;
    const dx = x - b.x;
    const dz = z - b.z;
    const cosR = Math.cos(b.rotationY);
    const sinR = Math.sin(b.rotationY);
    const localX = dx * cosR - dz * sinR;
    const localZ = dx * sinR + dz * cosR;

    if (
      Math.abs(localX) < b.colliderHalfW + PLAYER_RADIUS &&
      Math.abs(localZ - b.colliderCenterZ) < b.colliderHalfD + PLAYER_RADIUS
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Returns whether the player's body (from feetY + 0.05 up to feetY + PLAYER_HEIGHT)
 * is unobstructed at position (x, feetY, z).
 */
export function canOccupy(x: number, feetY: number, z: number): boolean {
  if (isInsideBuildingCollider(x, feetY, z)) {
    return false;
  }
  const startY = Math.round(feetY + 0.6);
  const endY = Math.round(feetY + PLAYER_HEIGHT - 0.15);

  for (let gy = startY; gy <= endY; gy++) {
    if (hasSolidAtFootprint(x, z, gy)) {
      return false;
    }
  }
  return true;
}

/**
 * Resolves horizontal movement with axis-separated sliding and automatic
 * 1-voxel step-up on stairs, pathways, and arched wooden bridges.
 */
export function resolveHorizontalMove(
  x: number,
  y: number,
  z: number,
  dx: number,
  dz: number,
  grounded: boolean
): { x: number; y: number; z: number } {
  let nextX = x;
  let nextY = y;
  let nextZ = z;

  const tryAxis = (candX: number, candZ: number): { ok: boolean; steppedY: number } => {
    if (canOccupy(candX, nextY, candZ)) {
      return { ok: true, steppedY: nextY };
    }
    // Try stepping up 1 voxel when grounded (allows walking up slopes & bridges)
    if (grounded) {
      const support = getSupportHeight(candX, candZ, nextY);
      if (support !== null && support > nextY && support - nextY <= MAX_STEP_HEIGHT) {
        if (canOccupy(candX, support, candZ)) {
          return { ok: true, steppedY: support };
        }
      }
    }
    return { ok: false, steppedY: nextY };
  };

  if (dx !== 0) {
    const resX = tryAxis(nextX + dx, nextZ);
    if (resX.ok) {
      nextX += dx;
      nextY = resX.steppedY;
    }
  }

  if (dz !== 0) {
    const resZ = tryAxis(nextX, nextZ + dz);
    if (resZ.ok) {
      nextZ += dz;
      nextY = resZ.steppedY;
    }
  }

  return { x: nextX, y: nextY, z: nextZ };
}

/**
 * Queries the top ground Y at world (x, z) for camera terrain clamping.
 */
export function getCameraTerrainCeiling(x: number, z: number): number {
  const { heightMap } = getWorldInstance();
  const h = heightMap.get(`${Math.round(x)},${Math.round(z)}`);
  return h !== undefined ? h : -20;
}
