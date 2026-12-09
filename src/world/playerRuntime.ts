import * as THREE from 'three';

/**
 * Shared mutable runtime state updated inside useFrame at 60fps
 * without triggering React re-renders on every animation tick.
 */
export const playerRuntime = {
  position: new THREE.Vector3(0, 2.5, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  facingYaw: 0,
  cameraYaw: 0,
  cameraPitch: 0.28,
  isGrounded: true,
  isMoving: false,
  isRunning: false,
  touchInput: {
    moveX: 0,
    moveY: 0,
    sprint: false,
    jumpQueued: false,
  },
};

export function teleportPlayer(x: number, y: number, z: number, yaw = 0) {
  playerRuntime.position.set(x, y, z);
  playerRuntime.velocity.set(0, 0, 0);
  playerRuntime.facingYaw = yaw;
  playerRuntime.cameraYaw = yaw;
  playerRuntime.cameraPitch = 0.26;
  playerRuntime.isGrounded = true;
}
