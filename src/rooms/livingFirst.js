// First floor — living room. Covers the whole centre-south block below the kitchen, open to the
// stair landing on the east and to the corridor on the west.
export default {
  id: 'livingFirst',
  name: 'Living',
  level: 1,
  bounds: { x: 3.9, z: 4.25, w: 3.95, d: 7.75 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['south'],
  spawn: { x: 6.65, z: 10.75, yaw: 0.6 },
  placements: [
    { type: 'window', wall: 'south', offset: 1.965, elevation: 0.95 },

    // L-shaped sofa in the north-west corner
    { type: 'sofa', x: 4.44, z: 9.4, rotation: Math.PI / 2 },
    { type: 'sofa', x: 5.95, z: 8.35, rotation: 0 },
    { type: 'coffeeTable', x: 5.85, z: 9.9, rotation: 0 },
    { type: 'rug', x: 5.75, z: 9.7, rotation: 0 },
    { type: 'diningChairSet', x: 4.45, z: 8.0, rotation: 0 },
    { type: 'tv', x: 7.56, z: 9.9, rotation: -Math.PI / 2 },
    { type: 'plant', x: 7.35, z: 11.4, rotation: 0 },

    // Details
    { type: 'plugpoint', wall: 'south', offset: 3.72, elevation: 0.3 },
    { type: 'ceilingLight', x: 5.85, z: 9.4, rotation: 0 },
  ],
};
