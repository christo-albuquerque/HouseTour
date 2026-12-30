import * as THREE from 'three';
import { levelBase, PLAYER_HEIGHT, PLAYER_RADIUS } from './geometry.js';

const EYE_HEIGHT = 1.62;

export class Navigation {
  constructor(canvas, world, state) {
    this.canvas = canvas;
    this.world = world;
    this.state = state;
    this.mode = 'walk'; // 'walk' | 'edit'
    this.keys = new Set();
    this.onLockChange = null;
    this.activeRoomId = null;
    this.activeLevel = 0;

    this.walkCamera = new THREE.PerspectiveCamera(70, 1, 0.05, 140);
    this.editCamera = new THREE.PerspectiveCamera(45, 1, 0.05, 160);
    this.yaw = 0;
    this.pitch = 0;
    this.editTarget = new THREE.Vector3(4, 0, 4);
    this.editAzimuth = Math.PI * 0.25;
    this.editPolar = 0.85; // radians from +Y axis
    this.editDistance = 11;

    this.bindEvents();
    this.focusRoom(state.rooms[0], true);
    this.updateEditCamera();
    this.updateWalkCamera();
  }

  get camera() {
    return this.mode === 'walk' ? this.walkCamera : this.editCamera;
  }

  get baseY() {
    return levelBase(this.activeLevel);
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    document.addEventListener('mousemove', (e) => {
      if (this.mode !== 'walk' || document.pointerLockElement !== this.canvas) return;
      this.yaw -= e.movementX * 0.0022;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.35, 1.35);
      this.updateWalkCamera();
    });

    document.addEventListener('pointerlockchange', () => {
      this.onLockChange?.(document.pointerLockElement === this.canvas);
    });
  }

  requestWalkLock() {
    if (this.mode === 'walk' && document.pointerLockElement !== this.canvas) {
      this.canvas.requestPointerLock?.();
    }
  }

  exitWalkLock() {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === 'edit') {
      this.exitWalkLock();
      this.world.setCeilings(false);
      this.focusRoom(this.currentRoom, false);
    } else {
      this.world.setCeilings(true);
    }
  }

  get currentRoom() {
    return this.state.rooms.find((r) => r.id === this.activeRoomId) ?? this.state.rooms[0];
  }

  roomsOnLevel(level) {
    return this.state.rooms.filter((r) => (r.level ?? 0) === level);
  }

  focusRoom(room, snapWalk = true) {
    this.activeRoomId = room.id;
    this.activeLevel = room.level ?? 0;
    this.world.setLevel(this.activeLevel);
    const baseY = this.baseY;
    const { x, z, w, d } = room.bounds;
    const cx = x + w / 2;
    const cz = z + d / 2;

    // Edit camera target & fit distance
    this.editTarget.set(cx, baseY + 0.4, cz);
    this.editDistance = Math.max(w, d) * 1.55 + 2.2;
    this.updateEditCamera();

    if (snapWalk) {
      const spot = room.spawn
        ? { x: room.spawn.x, z: room.spawn.z }
        : this.findFreeSpot(cx, cz);
      this.walkCamera.position.set(spot.x, baseY + EYE_HEIGHT, spot.z);
      this.yaw = room.spawn?.yaw ?? Math.PI;
      this.pitch = -0.08;
      this.updateWalkCamera();
    } else {
      // Keep the camera on the same floor height when just switching camera modes.
      const p = this.walkCamera.position;
      p.y = baseY + EYE_HEIGHT;
    }
  }

  blockedAt(x, z, radius = PLAYER_RADIUS) {
    const base = this.baseY;
    for (const c of this.world.colliders) {
      if (c.maxY <= base + 0.05 || c.minY >= base + PLAYER_HEIGHT) continue;
      if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) return true;
    }
    return false;
  }

  findFreeSpot(x, z) {
    if (!this.blockedAt(x, z, PLAYER_RADIUS + 0.08)) return { x, z };
    for (let r = 0.4; r <= 2.8; r += 0.4) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;
        if (!this.blockedAt(px, pz, PLAYER_RADIUS + 0.08)) return { x: px, z: pz };
      }
    }
    return { x, z };
  }

  updateWalkCamera() {
    this.walkCamera.rotation.order = 'YXZ';
    this.walkCamera.rotation.y = this.yaw;
    this.walkCamera.rotation.x = this.pitch;
  }

  updateEditCamera() {
    const sinP = Math.sin(this.editPolar);
    this.editCamera.position.set(
      this.editTarget.x + Math.sin(this.editAzimuth) * sinP * this.editDistance,
      this.editTarget.y + Math.cos(this.editPolar) * this.editDistance,
      this.editTarget.z + Math.cos(this.editAzimuth) * sinP * this.editDistance
    );
    this.editCamera.lookAt(this.editTarget);
  }

  orbitEdit(dx, dy) {
    this.editAzimuth -= dx * 0.006;
    this.editPolar = THREE.MathUtils.clamp(this.editPolar - dy * 0.006, 0.18, 1.38);
    this.updateEditCamera();
  }

  panEdit(dx, dy) {
    const scale = this.editDistance * 0.0016;
    const right = new THREE.Vector3(Math.cos(this.editAzimuth), 0, -Math.sin(this.editAzimuth));
    const forward = new THREE.Vector3(-Math.sin(this.editAzimuth), 0, -Math.cos(this.editAzimuth));
    this.editTarget.addScaledVector(right, -dx * scale);
    this.editTarget.addScaledVector(forward, -dy * scale);
    this.updateEditCamera();
  }

  zoomEdit(delta) {
    this.editDistance = THREE.MathUtils.clamp(this.editDistance * (1 + delta * 0.001), 1.8, 40);
    this.updateEditCamera();
  }

  /** Pan the edit camera across the floor with WASD / arrow keys. */
  panEditByKeys(dt) {
    let forward = 0;
    let strafe = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
    if (!forward && !strafe) return;

    const len = Math.hypot(forward, strafe);
    forward /= len;
    strafe /= len;
    const fast = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const speed = (fast ? 2.2 : 1.0) * Math.max(this.editDistance * 0.55, 1.6);
    const step = speed * Math.min(dt, 0.05);

    const fwdX = -Math.sin(this.editAzimuth);
    const fwdZ = -Math.cos(this.editAzimuth);
    const rightX = Math.cos(this.editAzimuth);
    const rightZ = -Math.sin(this.editAzimuth);
    this.editTarget.x = THREE.MathUtils.clamp(
      this.editTarget.x + (fwdX * forward + rightX * strafe) * step, -6, 18
    );
    this.editTarget.z = THREE.MathUtils.clamp(
      this.editTarget.z + (fwdZ * forward + rightZ * strafe) * step, -10, 18
    );
    this.updateEditCamera();
  }

  update(dt) {
    if (this.mode === 'edit') {
      this.panEditByKeys(dt);
      return;
    }
    if (document.pointerLockElement !== this.canvas) return;

    let forward = 0;
    let strafe = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
    if (!forward && !strafe) return;

    const len = Math.hypot(forward, strafe);
    forward /= len;
    strafe /= len;
    const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 3.8 : 2.3;
    const step = speed * Math.min(dt, 0.05);

    const cos = Math.cos(this.yaw);
    const sin = Math.sin(this.yaw);
    const dx = (-sin * forward + cos * strafe) * step;
    const dz = (-cos * forward - sin * strafe) * step;

    const p = this.walkCamera.position;
    p.y = this.baseY + EYE_HEIGHT;
    if (!this.blockedAt(p.x + dx, p.z)) p.x += dx;
    if (!this.blockedAt(p.x, p.z + dz)) p.z += dz;
  }

  resize(width, height) {
    for (const cam of [this.walkCamera, this.editCamera]) {
      cam.aspect = width / height;
      cam.updateProjectionMatrix();
    }
  }
}
