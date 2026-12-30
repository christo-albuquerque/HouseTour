// Template for a new room:
// 1. Copy this file to src/rooms/<id>.js
// 2. Set bounds in metres (x, z = top-left corner; w, d = width, depth).
// 3. Declare walls (north, south, east, west) — shared walls are deduplicated automatically.
// 4. Add placements:
//    - Wall-mounted (window, door, plugpoint, waterTap, wallArt, lightSwitch):
//        { type, wall: 'north', offset: metres from wall start, elevation?: metres above floor }
//    - Floor-standing (furniture, items):
//        { type, x, z, rotation?: radians }
// 5. Import and append to the list in src/rooms/manifest.js.

export default {
  id: 'newRoom',
  name: 'New Room',
  bounds: { x: 0, z: 0, w: 3.5, d: 3.5 },
  floor: 'oak',
  ceilingHeight: 2.7,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 1.75, z: 1.75, yaw: Math.PI },
  placements: [
    { type: 'window', wall: 'north', offset: 1.75, elevation: 0.95 },
    { type: 'plugpoint', wall: 'south', offset: 1.0, elevation: 0.3 },
  ],
};
