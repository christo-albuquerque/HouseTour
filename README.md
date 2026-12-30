# House Tour

A walkable 3D house tour in the browser, with an editing mode for dragging windows, doors, furniture, items, plug points and water taps. Built with Three.js + Vite; the output is a static site that anyone with the link can open.

## Run

```powershell
cd D:\Projects\HouseTour
npm install
npm run dev          # http://localhost:5173
npm run build        # produces dist/
npm run preview      # preview the built site
```

To share it, upload the contents of `dist/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, itch.io, etc.). No backend is needed.

## Controls

**Walk** — click the view to capture the mouse, `W A S D` / arrows to walk, `Shift` to run, `Esc` to release, `Tab` to switch to Edit. Use the **Ground / First** switch in the top bar (or press `G`) to change floor; each room button teleports to that room on the active floor.

**Edit** — drag any object to reposition it; drag an object from the left palette into the house to add it. `W A S D` / arrows pan the edit camera (`Shift` faster; left-dragging empty floor does not pan), right-drag orbits, wheel zooms, `R` / `Q` / `E` rotate or flip a wall object, `Delete` removes, `Shift` while dragging bypasses snapping, `Tab` to walk. Only the active floor is built and editable at a time, so edits, picking and snapping always stay on that floor.

When an object is selected, floating **✓** / **✕** buttons appear just above it (also `Enter` / `Esc`): the tick confirms the new position, the cross reverts the object to where it was when selected. Clicking empty floor clears the selection.

Wall-mounted objects (windows, doors, plug points, water taps, wall art, wall lamps, switches) snap to the nearest wall and slide along it; dragging vertically changes their elevation. Windows and doors cut real openings in the walls, so doorways are walkable.

Changes autosave in the browser's `localStorage`. **Copy share link** encodes your layout into the URL hash (`#d=...`), so anyone opening that link sees your arrangement. **Export JSON** / **Import JSON** move layouts between browsers. **Clear saved data** wipes the app's `localStorage`, removes any share hash and reloads the repo's default plan.

## The house

The house follows the two-storey 12 m × 12 m plan: two floors, each 3.1 m high, with one module per room.

| Ground floor (`level: 0`) | First floor (`level: 1`) |
|---|---|
| `bedroomNorth.js` — Bedroom 1 (NW, ensuite) | `bedroomNorthFirst.js` — Bedroom 1 |
| `bathNorth.js` — Bath 1 (ensuite) | `bathNorthFirst.js` — Bath 1 |
| `bathSouth.js` — Bath 2 (off corridor) | `bathSouthFirst.js` — Bath 2 |
| `bedroomSouth.js` — Bedroom 2 (SW) | `bedroomSouthFirst.js` — Bedroom 2 |
| `corridor.js` — Corridor | `corridorFirst.js` — Corridor (opening shifted) |
| `kitchen.js` — Kitchen (L-shaped counters, single-piece stove counter) | `kitchenFirst.js` — Kitchen (U-shaped + breakfast peninsula) |
| `dining.js` — Dining (open plan, no walls) | — |
| `living.js` — Living + front door (SW window, door) | `livingFirst.js` — Living (L-shaped sofa) |
| `backKitchen.js` — Back Kitchen / laundry (double fridge, washing machine, laundry basket, back door to greenhouse) | `storeRoom.js` — Store Room |
| `stairs.js` — Staircase hall (open-riser stair, inverter + battery stand underneath) | `stairHallFirst.js` — Stair Landing |
| `garage.js` — Garage (car, workbench, garage door) | `terrace.js` — Terrace (trellis, railing, outdoor lounge) |
| `greenhouse.js` — Greenhouse (full-width 12 m back strip, 1.7 m deep; glazed walls + mono-pitch glass roof falling away from the house; aligned doors to the Back Kitchen and the garden) | — |

Plus `manifest.js` (lists the rooms that make up the house) and `roomTemplate.js` (copy to add a room).

A room spec declares its name, floor `level` (`0` ground, `1` first), rectangle in metres (`x, z, w, d`), floor material (`oak | tile | concrete | terracottaTile`), ceiling height, wall sides, spawn point, and placements:

```js
export default {
  id: 'myRoom',
  name: 'My Room',
  level: 1,
  bounds: { x: 3.4, z: 0, w: 4, d: 4 },
  floor: 'oak',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 5.4, z: 2, yaw: 0 },
  placements: [
    // Wall-mounted: offset = metres from the start of that wall
    // (north: west→east, south: east→west, east: north→south, west: south→north)
    { type: 'window', wall: 'north', offset: 2.0, elevation: 0.95 },
    { type: 'plugpoint', wall: 'south', offset: 1.0, elevation: 0.3 },
    // Floor-standing: x, z in metres, rotation in radians
    { type: 'sofa', x: 5.4, z: 3.2, rotation: Math.PI },
  ],
};
```

Open-plan rooms (`walls: []`) declare no walls of their own, and a wall can be limited to part of a side: `{ side: 'east', from: 0, to: 2.95 }` (metres from the start of that side), which is how openings to the corridor and the open kitchen/dining/living space are made. Set `ceiling: false` for open areas such as the stairwell and terrace.

Two extra room flags build glazed structures: `wallStyle: 'glass'` renders the room's own walls as framed glazing (walls shared with a solid room stay solid), and `roof: 'glassShed'` adds a single mono-pitch glass roof with rafters, purlins and glazed end wedges (optional `roofRise`, default 1.0 m). The roof is low at the room's north edge and rises by `roofRise` to the south edge, so on the greenhouse (attached to the house on its south side) it falls away from the house toward the garden. The glass walls still collide and doors are cut out as usual.

Shared or partially overlapping walls between rooms are automatically split and deduplicated, and windows/doors declared from either room cut the same physical wall. Declare each opening on one room only. Every room's wall IDs are kept as aliases, so editing one room doesn't break another.

## Adding a placeable type

`src/catalog/` holds the six categories of draggable objects:

- `openings.js` — Window, Large Window, Door, Glass Sliding Door, Garage Door (cuts walls)
- `furniture.js` — sofas, armchairs, tables, chairs, beds, desks, bookshelves, counters, fridge, wardrobe, washbasin, toilet, bathtub, nightstand
- `fixtures.js` — plug points, double sockets, water taps, light switches
- `items.js` — rugs, floor lamp, pendant lights, plants, TV, wall art, wall lamp, side table
- `planExtras.js` — pieces built for this plan: counter units, single-piece stove counter (worktop, oven, hob), bar stool, dresser, cabinet, TV console, double fridge, washing machine, laundry basket, car, workbench, storage rack, stacked boxes, trellis, railing, shower screen, open-riser staircase (with per-part `colliderBoxes`), inverter + battery stand, planter box, potting bench

Add a key to the relevant file with `label`, `category`, `mount` (`'wall' | 'floor'`), `dimensions` (`{ w, h, d }` in metres), optional `defaultElevation` / `solid: false`, and a `build(p)` function returning a `THREE.Group`. It appears in the palette automatically. Shared primitives live in `src/catalog/helpers.js`, colours in `src/core/materials.js`.

## Architecture

| Folder | Responsibility |
|---|---|
| `src/rooms/` | Room layout data — the main place to work per room |
| `src/catalog/` | Declarative object definitions and simple procedural meshes |
| `src/core/geometry.js` | Wall splitting/dedup, wall cutouts, AABB colliders |
| `src/core/state.js` | Placement state, defaults/diffing, undoable-free mutations |
| `src/core/world.js` | Three.js scene, lights, rebuilds, picking, selection highlight |
| `src/core/navigation.js` | First-person walk + collision, edit orbit/WASD-pan/zoom camera |
| `src/core/placementController.js` | Dragging, wall/floor snapping, palette drop, shortcuts |
| `src/core/storage.js` | localStorage, shareable URL hash, JSON export/import |
| `src/ui/` | HUD, palette, inspector, selection ✓/✕ buttons, clear-data, help |

## Prototype limitations / good next steps

- The two floors are separate scenes (walk mode does not climb the modelled staircase); use the Ground / First switch or `G` to change floor. The staircases are visual models placed in the stair hall / stair landing.
- Dimensioned catalogue objects are fixed-size (for example windows are 1.3 m wide, doors 0.9 m), so a few openings are centred approximations of the measured plan and some furniture is nudged to fit.
- Furniture is procedural block geometry; swap in real GLB models in the catalog `build()` functions when you have them.
- Wall cutouts rebuild on every drag frame (fine at this size). If the house grows, rebuild only the affected wall.
- No undo stack yet, no lighting time-of-day control.
