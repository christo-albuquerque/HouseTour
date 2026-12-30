// First floor — roof terrace above the garage. Walled on the north (door to the stair landing)
// and west (wall shared with the living room, with a window); timber trellis and railing on the
// open east and south sides.
export default {
  id: 'terrace',
  name: 'Terrace',
  level: 1,
  bounds: { x: 7.85, z: 5.8, w: 4.15, d: 6.2 },
  floor: 'terracottaTile',
  ceilingHeight: 3.0,
  ceiling: false,
  walls: ['north', 'west'],
  spawn: { x: 9.15, z: 10.5, yaw: 0.25 },
  placements: [
    // Openings
    { type: 'door', wall: 'north', offset: 0.6 },
    { type: 'window', wall: 'west', offset: 4.39, elevation: 0.95 },

    // Timber edge
    { type: 'trellis', x: 11.93, z: 7.35, rotation: Math.PI / 2 },
    { type: 'trellis', x: 11.93, z: 10.45, rotation: Math.PI / 2 },
    { type: 'railing', x: 8.9, z: 11.93, rotation: 0 },
    { type: 'railing', x: 10.97, z: 11.93, rotation: 0 },

    // Outdoor lounge
    { type: 'sofa', x: 11.3, z: 8.75, rotation: -Math.PI / 2 },
    { type: 'armchair', x: 9.9, z: 7.6, rotation: 0 },
    { type: 'armchair', x: 9.9, z: 10.2, rotation: Math.PI },
    { type: 'coffeeTable', x: 10.2, z: 8.95, rotation: Math.PI / 2 },
    { type: 'plant', x: 11.35, z: 6.2, rotation: 0 },
    { type: 'plant', x: 8.35, z: 11.35, rotation: 0 },
    { type: 'plant', x: 11.4, z: 11.3, rotation: 0 },

    // Details
    { type: 'doublePlug', wall: 'north', offset: 3.6, elevation: 0.35 },
    { type: 'lightSwitch', wall: 'north', offset: 1.25, elevation: 1.15 },
  ],
};
