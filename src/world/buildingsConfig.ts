import { DESTINATIONS } from '../data/portfolioData';
import type { DestinationId } from '../types/portfolio';

export interface BuildingPlacement {
  id: DestinationId;
  name: string;
  subtitle: string;
  accentColor: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  colliderHalfW: number;
  colliderCenterZ: number;
  colliderHalfD: number;
  interactRadius: number;
}

export const BUILDING_PLACEMENTS: BuildingPlacement[] = DESTINATIONS.map((d) => {
  const padY = d.id === 'university' || d.id === 'achievements' ? 3.5 : 2.5;
  const x = d.position[0];
  const z = d.position[2];
  // Rotate local +Z facade directly toward the central spawn plaza (0, 0)
  const rotationY = Math.atan2(-x, -z);

  return {
    id: d.id,
    name: d.name,
    subtitle: d.subtitle,
    accentColor: d.accentColor,
    x,
    y: padY,
    z,
    rotationY,
    colliderHalfW: 3.1,
    colliderCenterZ: -0.6,
    colliderHalfD: 2.3,
    interactRadius: 6.4,
  };
});

export function getBuildingById(id: DestinationId): BuildingPlacement | undefined {
  return BUILDING_PLACEMENTS.find((b) => b.id === id);
}

/**
 * Computes a safe entrance plaza teleport position and facing yaw toward the building door.
 */
export function getEntranceTeleportTarget(id: DestinationId): {
  x: number;
  y: number;
  z: number;
  yaw: number;
} {
  const b = getBuildingById(id);
  if (!b) return { x: 0, y: 2.5, z: 0, yaw: 0 };

  const distFromCenter = 3.8;
  const x = b.x + Math.sin(b.rotationY) * distFromCenter;
  const z = b.z + Math.cos(b.rotationY) * distFromCenter;
  // Look toward the building facade
  const yaw = b.rotationY + Math.PI;
  return { x, y: b.y, z, yaw };
}

/**
 * Returns the nearest interactive building if the player is within interaction range.
 */
export function findNearbyBuilding(px: number, pz: number): DestinationId | null {
  let closestId: DestinationId | null = null;
  let closestDist = Infinity;

  for (const b of BUILDING_PLACEMENTS) {
    const entranceX = b.x + Math.sin(b.rotationY) * 2.4;
    const entranceZ = b.z + Math.cos(b.rotationY) * 2.4;
    const dEntrance = Math.hypot(px - entranceX, pz - entranceZ);
    const dCenter = Math.hypot(px - b.x, pz - b.z);
    const effDist = Math.min(dEntrance, dCenter);

    if (effDist <= b.interactRadius && effDist < closestDist) {
      closestDist = effDist;
      closestId = b.id;
    }
  }

  return closestId;
}

/**
 * Computes a friendly current-location label for the HUD.
 */
export function getLocationLabel(px: number, pz: number): string {
  const nearby = findNearbyBuilding(px, pz);
  if (nearby) {
    const b = getBuildingById(nearby);
    if (b) return b.name;
  }

  if (Math.hypot(px, pz) <= 6.8) {
    return 'Spawn Plaza';
  }

  const riverX = 11.5 + Math.sin(pz * 0.11) * 2.4 + Math.cos(pz * 0.05) * 0.8;
  if (Math.abs(px - riverX) <= 3.5 && pz >= -28 && pz <= 30) {
    return 'River & Bridges';
  }

  if (pz < -16 && px < -8) {
    return 'Northern Highlands';
  }

  if (Math.hypot(px, pz) > 28) {
    return 'Island Cliffs';
  }

  return 'Voxel Meadow';
}
