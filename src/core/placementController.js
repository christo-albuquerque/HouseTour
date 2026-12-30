import * as THREE from 'three';
import { getDef } from '../catalog/index.js';
import { nearestWall, pointOnWall, wallMetrics, levelBase } from './geometry.js';

const SNAP = 0.1;
const WALL_SNAP = 0.05;
const snap = (v, step) => Math.round(v / step) * step;

export class PlacementController {
  constructor(canvas, world, state, nav, onChange) {
    this.canvas = canvas;
    this.world = world;
    this.state = state;
    this.nav = nav;
    this.onChange = onChange;
    this.snapEnabled = true;
    this.drag = null;
    this.bindEvents();
  }

  bindEvents() {
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.canvas.addEventListener('wheel', (e) => {
      if (this.nav.mode !== 'edit') return;
      e.preventDefault();
      this.nav.zoomEdit(e.deltaY);
    }, { passive: false });

    // Drag-and-drop from the palette onto the canvas.
    this.canvas.addEventListener('dragover', (e) => {
      if (this.nav.mode !== 'edit') return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
    this.canvas.addEventListener('drop', (e) => {
      if (this.nav.mode !== 'edit') return;
      e.preventDefault();
      const type = e.dataTransfer.getData('text/plain');
      if (!type || !getDef(type)) return;
      this.spawnAtPointer(type, e.clientX, e.clientY);
    });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (this.nav.mode !== 'edit') return;
      const sel = this.state.selected;
      if (!sel) return;
      const def = getDef(sel.type);
      if (e.code === 'Delete' || e.code === 'Backspace') {
        e.preventDefault();
        this.state.remove(sel.id);
      } else if (e.code === 'KeyR' || e.code === 'KeyQ' || e.code === 'KeyE') {
        if (def.mount === 'floor') {
          const delta = e.code === 'KeyR' ? (e.shiftKey ? -Math.PI / 2 : Math.PI / 2)
            : e.code === 'KeyQ' ? -Math.PI / 12 : Math.PI / 12;
          this.state.update(sel.id, { rotation: (sel.rotation ?? 0) + delta });
        } else if (e.code === 'KeyR') {
          this.state.update(sel.id, { side: sel.side === 1 ? -1 : 1 });
        }
      }
    });
  }

  rect() {
    return this.canvas.getBoundingClientRect();
  }

  wallPlane(wall) {
    const m = wallMetrics(wall);
    return new THREE.Plane(
      new THREE.Vector3(m.nx, 0, m.nz),
      -(m.nx * wall.a.x + m.nz * wall.a.z)
    );
  }

  hitWallPlane(wall, clientX, clientY) {
    this.world.mouse.x = ((clientX - this.rect().left) / this.rect().width) * 2 - 1;
    this.world.mouse.y = -((clientY - this.rect().top) / this.rect().height) * 2 + 1;
    this.world.raycaster.setFromCamera(this.world.mouse, this.nav.camera);
    return this.world.raycaster.ray.intersectPlane(this.wallPlane(wall), new THREE.Vector3());
  }

  wallCoordinates(wall, point) {
    const m = wallMetrics(wall);
    return {
      offset: (point.x - wall.a.x) * m.tx + (point.z - wall.a.z) * m.tz,
      side: ((point.x - wall.a.x) * m.nx + (point.z - wall.a.z) * m.nz) >= 0 ? 1 : -1,
      y: point.y - levelBase(wall.level ?? 0),
    };
  }

  activeRooms() {
    const level = this.nav.activeLevel ?? 0;
    return this.state.rooms.filter((r) => (r.level ?? 0) === level);
  }

  activeWalls() {
    const level = this.nav.activeLevel ?? 0;
    return this.state.walls.filter((w) => (w.level ?? 0) === level);
  }

  bounds() {
    const rooms = this.activeRooms();
    return {
      minX: Math.min(...rooms.map((r) => r.bounds.x)),
      maxX: Math.max(...rooms.map((r) => r.bounds.x + r.bounds.w)),
      minZ: Math.min(...rooms.map((r) => r.bounds.z)),
      maxZ: Math.max(...rooms.map((r) => r.bounds.z + r.bounds.d)),
    };
  }

  clampFloor(x, z, def) {
    const b = this.bounds();
    const pad = Math.min(Math.max(def.dimensions.w, def.dimensions.d) / 2, 1.2);
    return {
      x: THREE.MathUtils.clamp(x, b.minX + pad, b.maxX - pad),
      z: THREE.MathUtils.clamp(z, b.minZ + pad, b.maxZ - pad),
    };
  }

  wallPatch(wall, offset, elevation, def, p, fineSnap) {
    const m = wallMetrics(wall);
    const halfW = def.dimensions.w / 2;
    const useSnap = this.snapEnabled && !fineSnap;
    let o = THREE.MathUtils.clamp(offset, halfW + 0.02, Math.max(halfW + 0.02, m.length - halfW - 0.02));
    if (useSnap) o = THREE.MathUtils.clamp(snap(o, WALL_SNAP), halfW + 0.02, m.length - halfW - 0.02);
    let e = def.opening && p.type === 'door' ? 0 : elevation;
    const minE = def.opening || def.category === 'Window' || def.category === 'Door' ? 0.25 : 0.05;
    e = THREE.MathUtils.clamp(e, minE, Math.max(minE, wall.height - def.dimensions.h - 0.05));
    if (useSnap) e = snap(e, WALL_SNAP);
    const pt = pointOnWall(wall, o);
    return { wallId: wall.id, x: pt.x, z: pt.z, elevation: e };
  }

  spawnAtPointer(type, clientX, clientY) {
    const def = getDef(type);
    const rect = this.rect();
    const level = this.nav.activeLevel ?? 0;
    const ground = this.world.pickGround(clientX, clientY, this.nav.camera, rect);
    if (!ground) return;
    const walls = this.activeWalls();
    const near = nearestWall(walls, ground.x, ground.z, 2.0);
    const room = this.activeRooms().find((r) =>
      ground.x >= r.bounds.x - 0.1 && ground.x <= r.bounds.x + r.bounds.w + 0.1 &&
      ground.z >= r.bounds.z - 0.1 && ground.z <= r.bounds.z + r.bounds.d + 0.1
    ) ?? this.nav.currentRoom;

    if (def.mount === 'wall') {
      const wall = near?.wall ?? walls.find((w) => w.roomId === room.id);
      if (!wall) return;
      const coords = near ? this.wallCoordinates(wall, ground)
        : { offset: wallMetrics(wall).length / 2, side: -1, y: def.defaultElevation ?? 1 };
      const patch = this.wallPatch(wall, coords.offset, def.defaultElevation ?? coords.y, def, { type }, false);
      this.state.add({ type, roomId: room.id, level, side: coords.side, ...patch });
    } else {
      const pos = this.clampFloor(ground.x, ground.z, def);
      this.state.add({
        type,
        roomId: room.id,
        level,
        x: this.snapEnabled ? snap(pos.x, SNAP) : pos.x,
        z: this.snapEnabled ? snap(pos.z, SNAP) : pos.z,
        rotation: 0,
      });
    }
    this.onChange?.('spawn');
  }

  onPointerDown(e) {
    if (this.nav.mode !== 'edit') {
      if (e.button === 0) this.nav.requestWalkLock();
      return;
    }
    if (e.button === 2 || e.button === 1) {
      this.drag = { kind: 'orbit', x: e.clientX, y: e.clientY };
      return;
    }
    if (e.button !== 0) return;

    const hit = this.world.pickPlacement(e.clientX, e.clientY, this.nav.camera, this.rect());
    if (hit) {
      this.state.select(hit.id);
      const p = this.state.selected;
      const def = getDef(p.type);
      let grab = null;
      if (def.mount === 'wall') {
        const wall = this.state.walls.find((w) => w.id === p.wallId);
        if (wall) {
          const planeHit = this.hitWallPlane(wall, e.clientX, e.clientY);
          if (planeHit) {
            const c = this.wallCoordinates(wall, planeHit);
            const pc = this.wallCoordinates(
              wall,
              new THREE.Vector3(p.x ?? 0, levelBase(p.level ?? 0) + (p.elevation ?? def.defaultElevation ?? 0), p.z ?? 0)
            );
            grab = { offset: pc.offset - c.offset, y: (p.elevation ?? def.defaultElevation ?? 0) - c.y };
          }
        }
      } else {
        const ground = this.world.pickGround(e.clientX, e.clientY, this.nav.camera, this.rect());
        if (ground) grab = { x: (p.x ?? 0) - ground.x, z: (p.z ?? 0) - ground.z };
      }
      this.drag = { kind: 'item', id: p.id, grab, moved: false };
    } else {
      // Empty floor click clears the selection; panning is done with WASD / arrows.
      this.state.select(null);
    }
  }

  onPointerMove(e) {
    const d = this.drag;
    if (!d) return;
    if (d.kind === 'orbit') {
      this.nav.orbitEdit(e.clientX - d.x, e.clientY - d.y);
      d.x = e.clientX;
      d.y = e.clientY;
      return;
    }
    if (d.kind !== 'item') return;

    const p = this.state.get(d.id);
    if (!p) return;
    const def = getDef(p.type);
    const fineSnap = e.shiftKey;
    const rect = this.rect();

    if (def.mount === 'wall') {
      const ground = this.world.pickGround(e.clientX, e.clientY, this.nav.camera, rect);
      if (!ground) return;
      const near = nearestWall(this.activeWalls(), ground.x, ground.z, 1.6);
      let wall = this.state.walls.find((w) => w.id === p.wallId);
      if (near && near.wall.id !== wall?.id) {
        wall = near.wall;
        d.grab = { offset: 0, y: 0 };
        this.state.update(p.id, { wallId: wall.id, side: this.wallCoordinates(wall, ground).side });
      }
      if (!wall) return;
      const planeHit = this.hitWallPlane(wall, e.clientX, e.clientY);
      if (!planeHit) return;
      const c = this.wallCoordinates(wall, planeHit);
      const offset = c.offset + (d.grab?.offset ?? 0);
      const elevation = c.y + (d.grab?.y ?? 0);
      // Mount side stays as chosen at grab time; flip in the inspector or with R.
      this.state.update(p.id, this.wallPatch(wall, offset, elevation, def, p, fineSnap));
    } else {
      const ground = this.world.pickGround(e.clientX, e.clientY, this.nav.camera, rect);
      if (!ground) return;
      const pos = this.clampFloor(ground.x + (d.grab?.x ?? 0), ground.z + (d.grab?.z ?? 0), def);
      this.state.update(p.id, {
        x: this.snapEnabled && !fineSnap ? snap(pos.x, SNAP) : pos.x,
        z: this.snapEnabled && !fineSnap ? snap(pos.z, SNAP) : pos.z,
      });
    }
    d.moved = true;
  }

  onPointerUp() {
    const d = this.drag;
    this.drag = null;
    if (d?.kind === 'item' && d.moved) this.onChange?.('drag');
  }
}
