import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../audio/soundEngine';
import { playerRuntime } from '../../world/playerRuntime';
import {
  getCameraTerrainCeiling,
  getSupportHeight,
  resolveHorizontalMove,
} from '../../world/physics';

const WALK_SPEED = 5.6;
const RUN_SPEED = 9.4;
const GRAVITY = -25;
const JUMP_VELOCITY = 8.8;
const COYOTE_TIME = 0.11;

function shortestAngleDiff(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function PlayerController() {
  const { camera, gl } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);
  const gameStarted = useGameStore((s) => s.gameStarted);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const worldMapOpen = useGameStore((s) => s.worldMapOpen);
  const activeDestination = useGameStore((s) => s.activeDestination);
  const respawnNonce = useGameStore((s) => s.respawnNonce);

  const keysRef = useRef<Set<string>>(new Set());
  const coyoteTimerRef = useRef(0);
  const jumpBufferRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const thirdPersonDistRef = useRef(7.2);
  const camLookTargetRef = useRef(new THREE.Vector3(0, 3.85, 0));
  const camPosRef = useRef(new THREE.Vector3(0, 6.5, 7));

  // Smooth camera transition from start-screen orbital view into spawn plaza
  useEffect(() => {
    if (gameStarted) {
      camPosRef.current.copy(camera.position);
      camLookTargetRef.current.set(0, 3.85, 0);
    }
  }, [gameStarted, camera]);

  // Respawn at central plaza when requested
  useEffect(() => {
    if (respawnNonce === 0) return;
    playerRuntime.position.set(0, 2.5, 0);
    playerRuntime.velocity.set(0, 0, 0);
    playerRuntime.facingYaw = 0;
    playerRuntime.cameraYaw = 0;
    playerRuntime.cameraPitch = 0.25;
    playerRuntime.isGrounded = true;
  }, [respawnNonce]);

  // Unlock pointer if menu, world map, or destination panel opens
  useEffect(() => {
    if (
      (menuOpen || worldMapOpen || activeDestination) &&
      document.pointerLockElement === gl.domElement
    ) {
      document.exitPointerLock?.();
    }
  }, [menuOpen, worldMapOpen, activeDestination, gl.domElement]);

  // Keyboard & Pointer controls
  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const state = useGameStore.getState();
      if (!state.gameStarted) return;

      if (code === 'KeyV' && !e.repeat) {
        state.toggleCameraMode();
        soundEngine.playClick();
        return;
      }

      if (code === 'KeyM' && !e.repeat) {
        if (document.pointerLockElement === dom) {
          document.exitPointerLock?.();
        }
        state.toggleWorldMapOpen();
        soundEngine.playClick();
        return;
      }

      if (code === 'Escape' && !e.repeat) {
        if (state.activeDestination) {
          state.setActiveDestination(null);
          soundEngine.playClosePanel();
          return;
        }
        if (state.worldMapOpen) {
          state.setWorldMapOpen(false);
          soundEngine.playClosePanel();
          return;
        }
        // When pointer lock isn't active, ESC toggles the menu cleanly
        if (document.pointerLockElement !== dom) {
          state.toggleMenuOpen();
          soundEngine.playClick();
        }
        return;
      }

      if (state.menuOpen || state.worldMapOpen || state.activeDestination) return;

      if (code === 'Space') {
        e.preventDefault();
        jumpBufferRef.current = 0.14;
      }
      keysRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
      isDraggingRef.current = false;
    };

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      useGameStore.getState().setPointerLocked(locked);
    };

    const onMouseDown = (e: MouseEvent) => {
      const state = useGameStore.getState();
      if (!state.gameStarted || state.menuOpen || state.worldMapOpen || state.activeDestination) return;
      if (e.button === 0) {
        isDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };

        // Request pointer lock on canvas click for seamless desktop look
        if (
          document.pointerLockElement !== dom &&
          typeof dom.requestPointerLock === 'function'
        ) {
          try {
            const res = dom.requestPointerLock() as unknown as Promise<void> | undefined;
            if (res && typeof res.catch === 'function') {
              res.catch(() => {});
            }
          } catch {
            // Drag-look fallback remains active
          }
        }
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      const state = useGameStore.getState();
      if (!state.gameStarted || state.menuOpen || state.worldMapOpen || state.activeDestination) return;
      const locked = document.pointerLockElement === dom;
      if (!locked && !isDraggingRef.current) return;

      const dx = locked ? e.movementX : e.clientX - lastMouseRef.current.x;
      const dy = locked ? e.movementY : e.clientY - lastMouseRef.current.y;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0028;
      playerRuntime.cameraYaw -= dx * sensitivity;

      const mode = useGameStore.getState().cameraMode;
      const minPitch = mode === 'first-person' ? -1.3 : -0.35;
      const maxPitch = mode === 'first-person' ? 1.3 : 1.15;
      playerRuntime.cameraPitch = THREE.MathUtils.clamp(
        playerRuntime.cameraPitch + dy * sensitivity * (mode === 'first-person' ? -1 : 1),
        minPitch,
        maxPitch
      );
    };

    const onWheel = (e: WheelEvent) => {
      if (useGameStore.getState().cameraMode === 'third-person') {
        thirdPersonDistRef.current = THREE.MathUtils.clamp(
          thirdPersonDistRef.current + e.deltaY * 0.004,
          4.2,
          14
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement]);

  // Clamp pitch immediately when toggling between first-person and third-person
  useEffect(() => {
    if (cameraMode === 'first-person') {
      playerRuntime.cameraPitch = THREE.MathUtils.clamp(
        -Math.abs(playerRuntime.cameraPitch) * 0.25,
        -0.8,
        0.8
      );
    } else {
      playerRuntime.cameraPitch = 0.3;
    }
  }, [cameraMode]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const state = useGameStore.getState();

    // Immersive Start Screen camera: frames the female voxel character center-stage across portrait & landscape
    if (!state.gameStarted) {
      const perspCam = camera as THREE.PerspectiveCamera;
      const isPortrait = perspCam.aspect < 0.85;
      const startFov = isPortrait ? 60 : 55;
      if (Math.abs(perspCam.fov - startFov) > 0.1) {
        perspCam.fov = startFov;
        perspCam.updateProjectionMatrix();
      }
      const t = clock.getElapsedTime() * 0.32;
      const camZ = isPortrait ? 5.5 : 4.7;
      camera.position.set(Math.sin(t) * 0.5, 3.95, camZ);
      camera.lookAt(0, 3.55, 0);
      return;
    }

    const isPaused =
      state.menuOpen || state.worldMapOpen || state.activeDestination !== null;

    // 1. Input vector (Keyboard + Mobile Virtual Joystick)
    let inputForward = 0;
    let inputRight = 0;
    let touchSprint = false;
    if (!isPaused) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputForward += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputForward -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;

      const touch = playerRuntime.touchInput;
      if (Math.abs(touch.moveX) > 0.05 || Math.abs(touch.moveY) > 0.05) {
        inputRight += touch.moveX;
        inputForward += touch.moveY;
        touchSprint = touch.sprint;
      }
      if (touch.jumpQueued) {
        jumpBufferRef.current = 0.14;
        touch.jumpQueued = false;
      }
    }

    const inputMag = Math.hypot(inputForward, inputRight);
    const hasMove = inputMag > 0.05;
    const isRunning =
      hasMove &&
      (keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSprint);
    playerRuntime.isMoving = hasMove;
    playerRuntime.isRunning = isRunning;

    // 2. Camera-relative horizontal velocity
    const yaw = playerRuntime.cameraYaw;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    let moveX = forwardX * inputForward + rightX * inputRight;
    let moveZ = forwardZ * inputForward + rightZ * inputRight;
    const len = Math.hypot(moveX, moveZ);
    if (len > 0) {
      moveX /= len;
      moveZ /= len;
    }

    const speed = isRunning ? RUN_SPEED : WALK_SPEED;
    const targetVx = moveX * speed;
    const targetVz = moveZ * speed;
    const accel = playerRuntime.isGrounded ? 16 : 8;
    const blend = 1 - Math.exp(-accel * dt);

    playerRuntime.velocity.x = THREE.MathUtils.lerp(
      playerRuntime.velocity.x,
      targetVx,
      blend
    );
    playerRuntime.velocity.z = THREE.MathUtils.lerp(
      playerRuntime.velocity.z,
      targetVz,
      blend
    );

    // Rotate character toward travel direction (or camera in first-person)
    if (cameraMode === 'first-person') {
      playerRuntime.facingYaw = playerRuntime.cameraYaw;
    } else if (len > 0.05) {
      const targetFacing = Math.atan2(-moveX, -moveZ);
      playerRuntime.facingYaw +=
        shortestAngleDiff(playerRuntime.facingYaw, targetFacing) *
        Math.min(1, dt * 12);
    }

    // 3. Horizontal collision + 1-voxel step-up
    const pos = playerRuntime.position;
    const moved = resolveHorizontalMove(
      pos.x,
      pos.y,
      pos.z,
      playerRuntime.velocity.x * dt,
      playerRuntime.velocity.z * dt,
      playerRuntime.isGrounded
    );
    pos.x = moved.x;
    pos.y = moved.y;
    pos.z = moved.z;

    // 4. Vertical gravity & jump with coyote time
    if (playerRuntime.isGrounded) {
      coyoteTimerRef.current = COYOTE_TIME;
    } else {
      coyoteTimerRef.current = Math.max(0, coyoteTimerRef.current - dt);
    }

    if (jumpBufferRef.current > 0) {
      jumpBufferRef.current = Math.max(0, jumpBufferRef.current - dt);
    }

    if (jumpBufferRef.current > 0 && coyoteTimerRef.current > 0) {
      playerRuntime.velocity.y = JUMP_VELOCITY;
      playerRuntime.isGrounded = false;
      coyoteTimerRef.current = 0;
      jumpBufferRef.current = 0;
      soundEngine.playJump();
    }

    playerRuntime.velocity.y += GRAVITY * dt;
    pos.y += playerRuntime.velocity.y * dt;

    const supportY = getSupportHeight(pos.x, pos.z, pos.y);
    if (supportY !== null && pos.y <= supportY + 0.02 && playerRuntime.velocity.y <= 0) {
      pos.y = supportY;
      playerRuntime.velocity.y = 0;
      playerRuntime.isGrounded = true;
    } else {
      playerRuntime.isGrounded = false;
    }

    // Respawn if fallen off the floating island
    if (pos.y < -12) {
      pos.set(0, 2.5, 0);
      playerRuntime.velocity.set(0, 0, 0);
      playerRuntime.isGrounded = true;
    }

    // 5. Camera positioning (First-Person vs Third-Person)
    const perspCam = camera as THREE.PerspectiveCamera;
    const baseFov = perspCam.aspect < 0.85 ? 62 : 55;
    const targetFov = isRunning ? baseFov + 7 : baseFov;
    if (Math.abs(perspCam.fov - targetFov) > 0.05) {
      perspCam.fov = THREE.MathUtils.lerp(perspCam.fov, targetFov, dt * 8);
      perspCam.updateProjectionMatrix();
    }

    if (cameraMode === 'first-person') {
      const eyeY = pos.y + 1.54;
      perspCam.position.set(pos.x, eyeY, pos.z);
      const lookDist = 10;
      const cosPitch = Math.cos(playerRuntime.cameraPitch);
      const lx = pos.x - Math.sin(yaw) * cosPitch * lookDist;
      const ly = eyeY + Math.sin(playerRuntime.cameraPitch) * lookDist;
      const lz = pos.z - Math.cos(yaw) * cosPitch * lookDist;
      perspCam.lookAt(lx, ly, lz);
    } else {
      const dist = thirdPersonDistRef.current;
      const pitch = playerRuntime.cameraPitch;
      const horizDist = Math.cos(pitch) * dist;
      const vertDist = Math.sin(pitch) * dist;

      const desiredTarget = new THREE.Vector3(pos.x, pos.y + 1.35, pos.z);
      const desiredCamX = pos.x + Math.sin(yaw) * horizDist;
      const desiredCamZ = pos.z + Math.cos(yaw) * horizDist;
      const terrainFloor = getCameraTerrainCeiling(desiredCamX, desiredCamZ) + 0.75;
      const desiredCamY = Math.max(pos.y + 1.35 + vertDist, terrainFloor);

      const camSmooth = 1 - Math.exp(-14 * dt);
      camLookTargetRef.current.lerp(desiredTarget, camSmooth);
      camPosRef.current.lerp(
        new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ),
        camSmooth
      );

      perspCam.position.copy(camPosRef.current);
      perspCam.lookAt(camLookTargetRef.current);
    }
  });

  return null;
}
