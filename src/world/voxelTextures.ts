import * as THREE from 'three';

/**
 * Generates a crisp 16x16 nearest-neighbor pixel texture that gives
 * voxel blocks subtle indie-game grain and soft bevel edges while
 * multiplying cleanly with per-instance colors.
 */
export function createVoxelBlockTexture(): THREE.CanvasTexture {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base neutral white so vertex/instance color tints accurately
    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(0, 0, size, size);

    // Deterministic subtle pixel grain
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const shade = Math.floor(236 + frac * 19);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Subtle crisp border bevel so adjacent blocks stay visually readable
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(0, 0, size, 1);
    ctx.fillRect(0, 0, 1, size);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, size - 1, size, 1);
    ctx.fillRect(size - 1, 0, 1, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle rippled pixel texture for water blocks.
 */
export function createWaterTexture(): THREE.CanvasTexture {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#d9f5ff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 3, 5, 1);
    ctx.fillRect(9, 7, 4, 1);
    ctx.fillRect(4, 12, 6, 1);
    ctx.fillStyle = '#bce8fa';
    ctx.fillRect(1, 8, 4, 1);
    ctx.fillRect(10, 14, 4, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
