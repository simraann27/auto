import { generatePixelWorld, type GeneratedWorld } from './islandGenerator';

let cachedWorld: GeneratedWorld | null = null;

export function getWorldInstance(): GeneratedWorld {
  if (!cachedWorld) {
    cachedWorld = generatePixelWorld();
  }
  return cachedWorld;
}
