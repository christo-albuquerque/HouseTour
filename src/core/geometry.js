import * as THREE from 'three';
import { mat, glassMat } from './materials.js';
import { getDef } from '../catalog/index.js';

export const WALL_THICKNESS = 0.14;
export const PLAYER_HEIGHT = 1.68;
export const PLAYER_RADIUS = 0.28;
export const FLOOR_HEIGHT = 3.1;

/** Base elevation of a floor (0 for ground, FLOOR_HEIGHT for the first floor). */
export function levelBase(level) {
  return (level ?? 0) * FLOOR_HEIGHT;
}

export const SIDES = ['north', 'south', 'east', 'west'];

/** Returns wall endpoints, tangent and outward normal for a room side. */
export function sideGeometry(bounds, side) {
  const { x, z, w, d } = bounds;
  switch (side) {
    case 'north': return { a: { x, z }, b: { x: x + w, z } };
    case 'south': return { a: { x: x + w, z: z + d }, b: { x, z: z + d } };
    case 'east': return { a: { x: x + w, z }, b: { x: x + w, z: z + d } };
    case 'west': return { a: { x, z: z + d }, b: { x, z } };
    default: throw new Error(`Unknown side: ${side}`);
  }
}

export function wallMetrics(wall) {
  const dx = wall.b.x - wall.a.x;
  const dz = wall.b.z - wall.a.z;
  const length = Math.hypot(dx, dz);
  const tx = dx / length;
  const tz = dz / length;
  // Outward normal (away from the room interior).
  const nx = tz;
  const nz = -tx;
  // Rotation around Y that maps local +X to the wall tangent.
  const angle = Math.atan2(-tz, tx);
  return { length, tx, tz, nx, nz, angle };
}

export function pointOnWall(wall, offset, normalOffset = 0) {
  const m = wallMetrics(wall);
  return {
    x: wall.a.x + m.tx * offset + m.nx * normalOffset,
    z: wall.a.z + m.tz * offset + m.nz * normalOffset,
  };
}

export function wallKey(wall) {
  const r = (v) => Math.round(v * 100);
  const p1 = `${r(wall.a.x)},${r(wall.a.z)}`;
  const p2 = `${r(wall.b.x)},${r(wall.b.z)}`;
  return p1 < p2 ? `${p1}|${p2}` : `${p2}|${p1}`;
}

/**
 * Collect all walls from room specs, splitting and deduplicating shared or
 * partially overlapping boundaries. Each room keeps its own wall IDs as aliases
 * so openings declared from either room cut the same physical wall.
 */
export function collectWalls(rooms) {
  const lines = new Map();
  const r2 = (v) => Math.round(v * 1000) / 1000;

  for (const room of rooms) {
    const height = room.ceilingHeight ?? 2.7;
    const level = room.level ?? 0;
    for (const spec of room.walls ?? SIDES) {
      const side = typeof spec === 'string' ? spec : spec.side;
      const full = sideGeometry(room.bounds, side);
      let a = full.a;
      let b = full.b;
      if (typeof spec === 'object') {
        // Partial wall: `from`/`to` are metres from the start of the room side.
        const len = Math.hypot(full.b.x - full.a.x, full.b.z - full.a.z);
        const tx = (full.b.x - full.a.x) / len;
        const tz = (full.b.z - full.a.z) / len;
        const f = Math.max(0, Math.min(len, spec.from ?? 0));
        const t = Math.max(0, Math.min(len, spec.to ?? len));
        if (t - f < 0.01) continue;
        a = { x: full.a.x + tx * f, z: full.a.z + tz * f };
        b = { x: full.a.x + tx * t, z: full.a.z + tz * t };
      }
      const horizontal = Math.abs(a.z - b.z) < 0.001;
      const lineKey = `${level}:${horizontal ? `H:${r2(a.z)}` : `V:${r2(a.x)}`}`;
      const from = horizontal ? Math.min(a.x, b.x) : Math.min(a.z, b.z);
      const to = horizontal ? Math.max(a.x, b.x) : Math.max(a.z, b.z);
      const alias = `${room.id}:${side}`;
      const partial = typeof spec === 'object';
      const startCoord = horizontal ? Math.min(a.x, b.x) : Math.min(a.z, b.z);
      const id = partial ? `${alias}:${r2(startCoord)}` : alias;
      if (!lines.has(lineKey)) lines.set(lineKey, []);
      lines.get(lineKey).push({ id, alias, from, to, height, horizontal, fixed: horizontal ? a.z : a.x, roomId: room.id, side, level, style: room.wallStyle ?? 'solid' });
    }
  }

  const walls = [];
  for (const [lineKey, spans] of lines) {
    const points = [...new Set(spans.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b);
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i];
      const to = points[i + 1];
      if (to - from < 0.005) continue;
      const mid = (from + to) / 2;
      const covering = spans.filter((s) => s.from <= mid + 0.001 && s.to >= mid - 0.001);
      if (!covering.length) continue;
      const owner = covering[0];
      const horizontal = owner.horizontal;
      const a = horizontal ? { x: from, z: owner.fixed } : { x: owner.fixed, z: from };
      const b = horizontal ? { x: to, z: owner.fixed } : { x: owner.fixed, z: to };
      walls.push({
        id: covering.length === 1 ? owner.id : `${lineKey}:${i}`,
        roomId: owner.roomId,
        side: owner.side,
        level: owner.level,
        base: levelBase(owner.level),
        a,
        b,
        height: owner.height,
        style: owner.style,
        thickness: WALL_THICKNESS,
        aliases: [...new Set(covering.flatMap((c) => [c.alias, c.id]))],
      });
    }
  }
  return walls;
}

/** Find the nearest wall to a world point, with along-wall offset and distance. */
export function nearestWall(walls, x, z, maxDistance = 0.8) {
  let best = null;
  for (const wall of walls) {
    const m = wallMetrics(wall);
    const vx = x - wall.a.x;
    const vz = z - wall.a.z;
    const offset = THREE.MathUtils.clamp(vx * m.tx + vz * m.tz, 0, m.length);
    const px = wall.a.x + m.tx * offset;
    const pz = wall.a.z + m.tz * offset;
    const dist = Math.hypot(x - px, z - pz);
    if (dist <= maxDistance && (!best || dist < best.distance)) {
      best = { wall, offset, distance: dist, point: { x: px, z: pz } };
    }
  }
  return best;
}

function addBox(group, colliders, { cx, cy, cz, sx, sy, sz, angle = 0, material, collide = true }) {
  const geom = new THREE.BoxGeometry(sx, sy, sz);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.set(cx, cy, cz);
  mesh.rotation.y = angle;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  if (collide) {
    // Axis-aligned bounds (our walls are orthogonal).
    if (Math.abs(Math.sin(angle)) < 0.001) {
      colliders.push({
        minX: cx - sx / 2, maxX: cx + sx / 2,
        minY: cy - sy / 2, maxY: cy + sy / 2,
        minZ: cz - sz / 2, maxZ: cz + sz / 2,
      });
    } else {
      colliders.push({
        minX: cx - sz / 2, maxX: cx + sz / 2,
        minY: cy - sy / 2, maxY: cy + sy / 2,
        minZ: cz - sx / 2, maxZ: cz + sz / 2,
      });
    }
  }
  return mesh;
}

/**
 * Build all wall segments for the house, cutting out windows and doors
 * wherever an opening is snapped to a wall.
 */
export function buildWalls(walls, openings) {
  const group = new THREE.Group();
  group.name = 'Walls';
  const colliders = [];

  for (const wall of walls) {
    const m = wallMetrics(wall);
    const L = m.length;
    const H = wall.height;
    const T = wall.thickness;
    const baseY = wall.base ?? 0;

    const wallOpenings = openings
      .map((o) => {
        if (o.x === undefined || o.z === undefined) return null;
        if ((o.level ?? 0) !== (wall.level ?? 0)) return null;
        const offset = (o.x - wall.a.x) * m.tx + (o.z - wall.a.z) * m.tz;
        const perp = Math.abs((o.x - wall.a.x) * m.nx + (o.z - wall.a.z) * m.nz);
        if (perp > 0.08) return null;
        const def = getDef(o.type);
        const w = o.width ?? def?.dimensions?.w ?? (o.type === 'door' ? 0.9 : 1.2);
        const h = o.height ?? def?.dimensions?.h ?? (o.type === 'door' ? 2.1 : 1.2);
        const fallbackElevation = def?.defaultElevation ?? 0.95;
        const elevation = fallbackElevation === 0 ? 0 : Math.max(0, o.elevation ?? fallbackElevation);
        return { start: Math.max(0, offset - w / 2), end: Math.min(L, offset + w / 2), elevation, h };
      })
      .filter((o) => o && o.end > o.start)
      .sort((a, b) => a.start - b.start);

    const glassWall = wall.style === 'glass';
    const frameMat = mat('greenhouseFrame');
    const segment = (from, to, y0, y1) => {
      if (to - from < 0.005 || y1 - y0 < 0.005) return;
      const mid = (from + to) / 2;
      const cx = wall.a.x + m.tx * mid;
      const cz = wall.a.z + m.tz * mid;
      if (glassWall) {
        // Framed glazing: the pane collides, the mullions and rails are trim only.
        const pane = addBox(group, colliders, {
          cx, cy: baseY + (y0 + y1) / 2, cz,
          sx: Math.max(0.01, to - from - 0.06), sy: Math.max(0.01, y1 - y0 - 0.06), sz: 0.03,
          angle: m.angle, material: glassMat(),
        });
        pane.castShadow = false;
        const post = (pos) => {
          addBox(group, colliders, {
            cx: wall.a.x + m.tx * pos, cy: baseY + (y0 + y1) / 2, cz: wall.a.z + m.tz * pos,
            sx: 0.07, sy: y1 - y0, sz: T * 0.8, angle: m.angle, material: frameMat, collide: false,
          });
        };
        post(from + 0.035);
        post(to - 0.035);
        for (const y of [y0 + 0.035, y1 - 0.035]) {
          addBox(group, colliders, {
            cx, cy: baseY + y, cz, sx: to - from, sy: 0.07, sz: T * 0.8,
            angle: m.angle, material: frameMat, collide: false,
          });
        }
        return;
      }
      addBox(group, colliders, {
        cx,
        cy: baseY + (y0 + y1) / 2,
        cz,
        sx: to - from,
        sy: y1 - y0,
        sz: T,
        angle: m.angle,
        material: mat('wall'),
      });
    };

    let cursor = 0;
    for (const o of wallOpenings) {
      segment(cursor, o.start, 0, H);
      segment(o.start, o.end, 0, o.elevation);
      segment(o.start, o.end, o.elevation + o.h, H);
      cursor = Math.max(cursor, o.end);
    }
    segment(cursor, L, 0, H);
  }

  return { group, colliders };
}

/**
 * Turn a room-relative wall spec `{ wall: 'north', offset: 1.2 }` into a world
 * placement on the matching (possibly split) canonical wall segment.
 */
export function resolveWallPlacement(room, spec, walls, defaultElevation = 0.95) {
  const alias = `${room.id}:${spec.wall}`;
  const candidates = walls.filter(
    (w) => w.aliases.includes(alias) && (w.level ?? 0) === (room.level ?? 0)
  );
  const pool = candidates.length ? candidates : walls.filter((w) => (w.level ?? 0) === (room.level ?? 0));
  // `offset` is measured from the start of the room side, so partial walls stay unambiguous.
  const sideGeo = sideGeometry(room.bounds, spec.wall);
  const sideLen = Math.hypot(sideGeo.b.x - sideGeo.a.x, sideGeo.b.z - sideGeo.a.z);
  const wanted = spec.offset ?? sideLen / 2;
  const px = sideGeo.a.x + ((sideGeo.b.x - sideGeo.a.x) / sideLen) * wanted;
  const pz = sideGeo.a.z + ((sideGeo.b.z - sideGeo.a.z) / sideLen) * wanted;
  let best = null;
  for (const wall of pool) {
    const m = wallMetrics(wall);
    const raw = (px - wall.a.x) * m.tx + (pz - wall.a.z) * m.tz;
    const offset = THREE.MathUtils.clamp(raw, 0, m.length);
    const qx = wall.a.x + m.tx * offset;
    const qz = wall.a.z + m.tz * offset;
    const dist = Math.hypot(px - qx, pz - qz);
    if (!best || dist < best.dist) best = { wall, m, offset, dist };
  }
  if (!best) return {};
  const { wall, offset, m } = best;
  const pt = pointOnWall(wall, offset);
  const cx = room.bounds.x + room.bounds.w / 2;
  const cz = room.bounds.z + room.bounds.d / 2;
  const side = ((cx - wall.a.x) * m.nx + (cz - wall.a.z) * m.nz) >= 0 ? 1 : -1;
  return {
    wallId: wall.id,
    x: pt.x,
    z: pt.z,
    side, // which face of the wall the declaring room sits on
    elevation: spec.elevation ?? defaultElevation,
  };
}

export function buildRoomShell(room, showCeiling = true) {
  const group = new THREE.Group();
  group.name = `Room:${room.id}`;
  const { x, z, w, d } = room.bounds;
  const h = room.ceilingHeight ?? 2.7;
  const baseY = levelBase(room.level);
  const floorMat = mat(room.floor ?? 'oak');

  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), floorMat);
  floor.position.set(x + w / 2, baseY - 0.04, z + d / 2);
  floor.receiveShadow = true;
  floor.name = `floor:${room.id}`;
  group.add(floor);

  if (room.roof === 'glassShed') {
    // A single-pitch glass roof stays visible in both Walk and Edit.
    group.add(buildGlassShedRoof(room, baseY));
  } else if (showCeiling && room.ceiling !== false) {
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mat('ceiling'));
    ceiling.position.set(x + w / 2, baseY + h + 0.03, z + d / 2);
    ceiling.receiveShadow = true;
    ceiling.name = `ceiling:${room.id}`;
    group.add(ceiling);
  }
  return group;
}

/**
 * Single-pitch (lean-to) glass roof. It is low at the north edge (z) and rises by
 * `roofRise` toward the south edge (z + d), so it slopes away from whatever the
 * room's south side is attached to.
 */
function buildGlassShedRoof(room, baseY) {
  const { x, z, w, d } = room.bounds;
  const h = room.ceilingHeight ?? 2.7;
  const rise = room.roofRise ?? 1.0;
  const cx = x + w / 2;
  const slopeLen = Math.hypot(d, rise);
  const theta = -Math.atan2(rise, d); // rotation.x that tilts the pane up toward +z
  const frame = mat('greenhouseFrame');
  const roof = new THREE.Group();
  roof.name = `roof:${room.id}`;

  const addBar = (bw, bh, bd, material, px, py, pz, rx = 0, castShadow = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), material);
    mesh.position.set(px, py, pz);
    mesh.rotation.x = rx;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    roof.add(mesh);
    return mesh;
  };

  // Glazing (does not cast a shadow, so the interior stays bright).
  addBar(w, 0.035, slopeLen, glassMat(), cx, baseY + h + rise / 2, z + d / 2, theta, false);

  // Rafters running down the slope.
  const count = Math.max(2, Math.round(w / 1.2));
  for (let i = 0; i <= count; i++) {
    const rx = i === 0 ? x + 0.05 : i === count ? x + w - 0.05 : x + (w * i) / count;
    addBar(0.06, 0.07, slopeLen + 0.06, frame, rx, baseY + h + rise / 2 + 0.035, z + d / 2, theta);
  }
  // Purlins across the rafters.
  for (const t of [0.02, 1 / 3, 2 / 3, 0.98]) {
    addBar(w + 0.1, 0.05, 0.07, frame, cx, baseY + h + rise * t + 0.065, z + d * t);
  }
  // Low-side eave beam and high-side ledger against the wall the room is attached to.
  addBar(w + 0.12, 0.09, 0.1, frame, cx, baseY + h + 0.01, z + 0.03);
  addBar(w + 0.12, 0.09, 0.1, frame, cx, baseY + h + rise + 0.01, z + d - 0.03);

  // Glass wedges above the east and west walls, filling up to the slope.
  for (const ex of [x, x + w]) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute([
      ex, baseY + h, z,
      ex, baseY + h, z + d,
      ex, baseY + h + rise, z + d,
    ], 3));
    geom.computeVertexNormals();
    const tri = new THREE.Mesh(geom, glassMat());
    roof.add(tri);
  }
  return roof;
}

/** AABB collider overlap for a player cylinder spanning [0, PLAYER_HEIGHT]. */
export function colliderBlocks(c, x, z, radius = PLAYER_RADIUS) {
  if (c.maxY <= 0.05 || c.minY >= PLAYER_HEIGHT) return false;
  return (
    x + radius > c.minX && x - radius < c.maxX &&
    z + radius > c.minZ && z - radius < c.maxZ
  );
}

export function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
  });
  group.clear();
}
