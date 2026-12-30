import { collectWalls, resolveWallPlacement } from './geometry.js';
import { getDef } from '../catalog/index.js';

let nextId = 1;
export function newPlacementId(type) {
  return `${type}-${Date.now().toString(36)}-${(nextId++).toString(36)}`;
}

function defaultPlacements(rooms, walls) {
  return rooms.flatMap((room) =>
    (room.placements ?? []).map((p, i) => {
      const def = getDef(p.type);
      const base = { ...p, id: p.id ?? `${room.id}-${p.type}-${i}`, roomId: room.id, level: room.level ?? 0 };
      if (def.mount === 'wall' && p.wall) {
        const resolved = resolveWallPlacement(room, p, walls, def.defaultElevation);
        return { ...base, ...resolved };
      }
      return base;
    })
  );
}

export function applyLayout(rooms, walls, layout) {
  const defaults = defaultPlacements(rooms, walls);
  if (!layout) return defaults;
  const deleted = new Set(layout.deleted ?? []);
  const overrides = layout.overrides ?? {};
  const list = defaults
    .filter((p) => !deleted.has(p.id))
    .map((p) => ({ ...p, ...(overrides[p.id] ?? {}) }));
  return list.concat((layout.added ?? []).map((p) => ({ ...p })));
}

export function diffLayout(rooms, walls, placements) {
  const byId = new Map(placements.map((p) => [p.id, p]));
  const defaults = defaultPlacements(rooms, walls);
  const defaultIds = new Set(defaults.map((p) => p.id));
  const overrides = {};
  const deleted = [];

  for (const d of defaults) {
    const cur = byId.get(d.id);
    if (!cur) {
      deleted.push(d.id);
      continue;
    }
    const patch = {};
    for (const key of new Set([...Object.keys(d), ...Object.keys(cur)])) {
      if (key === 'id' || key === 'roomId' || key === 'level') continue;
      if (JSON.stringify(d[key]) !== JSON.stringify(cur[key])) patch[key] = cur[key];
    }
    if (Object.keys(patch).length) overrides[d.id] = patch;
  }
  const added = placements.filter((p) => !defaultIds.has(p.id));
  return { version: 1, overrides, added, deleted };
}

export class HouseState {
  constructor(rooms) {
    this.rooms = rooms;
    this.walls = collectWalls(rooms);
    this.placements = defaultPlacements(rooms, this.walls);
    this.selectedId = null;
    this.listeners = new Map();
    this.layoutSource = 'default';
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.listeners.get(event).delete(fn);
  }

  emit(event, payload) {
    for (const fn of this.listeners.get(event) ?? []) fn(payload);
  }

  get(id) {
    return this.placements.find((p) => p.id === id) ?? null;
  }

  get selected() {
    return this.get(this.selectedId);
  }

  get openings() {
    return this.placements.filter((p) => getDef(p.type).opening);
  }

  select(id) {
    if (this.selectedId === id) return;
    this.selectedId = id;
    this.emit('selection', this.selected);
  }

  add(placement) {
    const p = { ...placement, id: placement.id ?? newPlacementId(placement.type) };
    this.placements.push(p);
    this.selectedId = p.id;
    this.emit('change', 'add');
    this.emit('selection', p);
    return p;
  }

  update(id, patch) {
    const p = this.get(id);
    if (!p) return;
    Object.assign(p, patch);
    this.emit('change', 'update');
    if (this.selectedId === id) this.emit('selection', p);
  }

  remove(id) {
    const idx = this.placements.findIndex((p) => p.id === id);
    if (idx < 0) return;
    this.placements.splice(idx, 1);
    if (this.selectedId === id) {
      this.selectedId = null;
      this.emit('selection', null);
    }
    this.emit('change', 'remove');
  }

  duplicate(id) {
    const p = this.get(id);
    if (!p) return;
    const copy = { ...p, id: newPlacementId(p.type) };
    const def = getDef(p.type);
    if (def.mount === 'wall') {
      copy.x += 0.3;
      copy.z += 0.3;
    } else {
      copy.x = (copy.x ?? 0) + 0.4;
      copy.z = (copy.z ?? 0) + 0.4;
    }
    return this.add(copy);
  }

  roomWallIds(level, roomId) {
    const walls = this.walls.filter((w) => (w.level ?? 0) === (level ?? 0));
    return walls.filter((w) => w.roomId === roomId);
  }

  loadLayout(layout, source = 'file') {
    this.placements = applyLayout(this.rooms, this.walls, layout);
    this.layoutSource = source;
    this.selectedId = null;
    this.emit('selection', null);
    this.emit('change', 'load');
  }

  reset() {
    this.loadLayout(null, 'default');
  }

  exportLayout() {
    return diffLayout(this.rooms, this.walls, this.placements);
  }
}
