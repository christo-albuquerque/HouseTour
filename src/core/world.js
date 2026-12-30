import * as THREE from 'three';
import { buildRoomShell, buildWalls, levelBase, wallMetrics } from './geometry.js';
import { getDef } from '../catalog/index.js';

export class HouseWorld {
  constructor(canvas, state) {
    this.state = state;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdfe6ea);
    this.scene.fog = new THREE.Fog(0xdfe6ea, 26, 60);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.levels = new Map(); // level -> { group, shell, walls, items, colliders }
    this.colliders = [];
    this.activeLevel = 0;
    this.meshByPlacement = new Map();
    this.showCeilings = true;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0x2a8cff);
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);
    this.selectionAnchor = null;
    this._selBounds = new THREE.Box3();

    this.buildStage();
    this.setupLights();
    this.rebuild();
  }

  buildStage() {
    // A large ground plane so the house sits on something when seen from outside.
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ color: 0xa9b49a, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.09;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xf6fbff, 0xa99e93, 0.8);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5e6, 1.5);
    sun.position.set(14, 20, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 60;
    sun.shadow.bias = -0.0006;
    this.scene.add(sun);

    // Soft fill light so interiors are never pitch black with ceilings on.
    const fill = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(fill);
  }

  setCeilings(visible) {
    if (this.showCeilings === visible) return;
    this.showCeilings = visible;
    this.rebuildShells();
  }

  setLevel(level) {
    this.activeLevel = level;
    for (const [lvl, entry] of this.levels) entry.group.visible = lvl === level;
    this.colliders = this.levels.get(level)?.colliders ?? [];
    this.updateSelection();
  }

  disposeChildren(group) {
    for (const child of [...group.children]) {
      child.traverse((obj) => obj.geometry?.dispose());
      group.remove(child);
    }
  }

  levelEntry(level) {
    if (!this.levels.has(level)) {
      const group = new THREE.Group();
      const shell = new THREE.Group();
      const walls = new THREE.Group();
      const items = new THREE.Group();
      group.add(shell, walls, items);
      this.root.add(group);
      this.levels.set(level, { group, shell, walls, items, colliders: [] });
    }
    return this.levels.get(level);
  }

  rebuildShells() {
    for (const entry of this.levels.values()) this.disposeChildren(entry.shell);
    for (const room of this.state.rooms) {
      this.levelEntry(room.level ?? 0).shell.add(buildRoomShell(room, this.showCeilings));
    }
  }

  rebuild() {
    for (const entry of this.levels.values()) {
      this.disposeChildren(entry.shell);
      this.disposeChildren(entry.walls);
      this.disposeChildren(entry.items);
      entry.colliders = [];
    }
    this.meshByPlacement.clear();
    this.rebuildShells();

    // 1. Walls with cutouts for all openings, one set per level
    for (const wall of this.state.walls) {
      const level = wall.level ?? 0;
      const entry = this.levelEntry(level);
      const { group, colliders } = buildWalls([wall], this.state.openings);
      entry.walls.add(group);
      entry.colliders.push(...colliders);
    }

    // 2. Placements (openings, furniture, fixtures, items)
    for (const p of this.state.placements) {
      const def = getDef(p.type);
      const level = p.level ?? 0;
      const entry = this.levelEntry(level);
      const baseY = levelBase(level);
      const meshGroup = new THREE.Group();
      meshGroup.name = `placement:${p.id}`;
      meshGroup.userData.placementId = p.id;

      const visual = def.build(p);
      visual.traverse((child) => { child.userData.placementId = p.id; });
      meshGroup.add(visual);

      if (def.mount === 'wall') {
        const wall = this.state.walls.find((w) => w.id === p.wallId);
        const m = wall ? wallMetrics(wall) : { angle: 0 };
        meshGroup.position.set(p.x ?? 0, baseY, p.z ?? 0);
        // Local +Z faces the room's inward side (-normal); `side = 1` mounts on the outward face.
        meshGroup.rotation.y = m.angle + (p.side === 1 ? Math.PI : 0);
      } else {
        meshGroup.position.set(p.x ?? 0, baseY, p.z ?? 0);
        meshGroup.rotation.y = p.rotation ?? 0;
      }

      entry.items.add(meshGroup);
      this.meshByPlacement.set(p.id, meshGroup);

      // 3. Collider for solid floor furniture (ceilings and floors stay clear)
      if (def.mount === 'floor' && def.colliderBoxes) {
        // Boxes in the item's local frame, rotated with the placement.
        const a = p.rotation ?? 0;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const x = p.x ?? 0;
        const z = p.z ?? 0;
        for (const b of def.colliderBoxes) {
          const bx = x + b.x * cos + b.z * sin;
          const bz = z - b.x * sin + b.z * cos;
          const halfX = Math.abs(cos) * b.w / 2 + Math.abs(sin) * b.d / 2;
          const halfZ = Math.abs(sin) * b.w / 2 + Math.abs(cos) * b.d / 2;
          entry.colliders.push({
            minX: bx - halfX, maxX: bx + halfX,
            minY: baseY + b.y, maxY: baseY + b.y + b.h,
            minZ: bz - halfZ, maxZ: bz + halfZ,
          });
        }
      } else if (def.mount === 'floor' && def.solid !== false) {
        const { w, h, d } = def.dimensions;
        const a = p.rotation ?? 0;
        const halfX = Math.abs(Math.cos(a)) * w / 2 + Math.abs(Math.sin(a)) * d / 2;
        const halfZ = Math.abs(Math.sin(a)) * w / 2 + Math.abs(Math.cos(a)) * d / 2;
        const x = p.x ?? 0;
        const z = p.z ?? 0;
        const y0 = baseY + (def.colliderBase ?? 0);
        const y1 = baseY + (def.colliderTop ?? h);
        entry.colliders.push({
          minX: x - halfX, maxX: x + halfX,
          minY: y0, maxY: y1,
          minZ: z - halfZ, maxZ: z + halfZ,
        });
      }
    }

    for (const [lvl, entry] of this.levels) entry.group.visible = lvl === this.activeLevel;
    this.colliders = this.levels.get(this.activeLevel)?.colliders ?? [];
    this.updateSelection();
  }

  updateSelection() {
    const id = this.state.selectedId;
    const obj = id ? this.meshByPlacement.get(id) : null;
    const sel = this.state.selected;
    if (!obj || (sel && (sel.level ?? 0) !== this.activeLevel)) {
      this.selectionBox.visible = false;
      this.selectionAnchor = null;
      return;
    }
    this.selectionBox.setFromObject(obj);
    this.selectionBox.visible = true;
    // World-space point just above the selected object, used to anchor the
    // on-screen confirm / cancel buttons.
    this._selBounds.setFromObject(obj);
    if (!this.selectionAnchor) this.selectionAnchor = new THREE.Vector3();
    this._selBounds.getCenter(this.selectionAnchor);
    this.selectionAnchor.y = this._selBounds.max.y + 0.12;
  }

  /** Intersect a screen coordinate with all placement meshes on the active level. */
  pickPlacement(clientX, clientY, camera, rect) {
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, camera);
    const entry = this.levels.get(this.activeLevel);
    if (!entry) return null;
    const hits = this.raycaster.intersectObjects(entry.items.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && !obj.userData.placementId) obj = obj.parent;
      if (obj?.userData.placementId) {
        return { id: obj.userData.placementId, point: hit.point };
      }
    }
    return null;
  }

  /** Intersect a screen coordinate with the horizontal plane of the active floor. */
  pickGround(clientX, clientY, camera, rect, level = this.activeLevel) {
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, camera);
    const y = levelBase(level);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
    const out = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(plane, out) ? out : null;
  }

  resize(width, height) {
    this.renderer.setSize(width, height, false);
  }

  render(camera) {
    this.renderer.render(this.scene, camera);
  }
}
