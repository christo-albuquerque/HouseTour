// Ground floor — dining area in the middle of the open-plan space.
// No walls of its own: it opens to the kitchen (north), living room (south) and corridor (west).
export default {
  id: 'dining',
  name: 'Dining',
  level: 0,
  bounds: { x: 3.9, z: 4.25, w: 3.95, d: 3.45 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: [],
  spawn: { x: 6.75, z: 6.7, yaw: 0.8 },
  placements: [
    { type: 'diningTable', x: 5.65, z: 4.85, rotation: Math.PI / 2 },
    { type: 'chair', x: 4.92, z: 4.25, rotation: Math.PI / 2 },
    { type: 'chair', x: 4.92, z: 4.85, rotation: Math.PI / 2 },
    { type: 'chair', x: 4.92, z: 5.45, rotation: Math.PI / 2 },
    { type: 'chair', x: 6.38, z: 4.25, rotation: -Math.PI / 2 },
    { type: 'chair', x: 6.38, z: 4.85, rotation: -Math.PI / 2 },
    { type: 'chair', x: 6.38, z: 5.45, rotation: -Math.PI / 2 },
    { type: 'diningChairSet', x: 5.65, z: 4.85, rotation: 0 },
    { type: 'plant', x: 7.45, z: 4.45, rotation: 0 },
    { type: 'ceilingLight', x: 5.65, z: 4.85, rotation: 0 },
  ],
};
