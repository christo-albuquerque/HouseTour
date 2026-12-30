// Ground floor — north-west bedroom (the "master" on the ground floor).
// Bounds follow the plan: 3.9 m x 4.25 m in the north-west corner of the 12 x 12 m footprint.
export default {
  id: 'bedroomNorth',
  name: 'Bedroom 1',
  level: 0,
  bounds: { x: 0, z: 0, w: 3.9, d: 4.25 },
  floor: 'oak',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 3.2, z: 3.35, yaw: 0.78 },
  placements: [
    // Openings
    { type: 'window', wall: 'north', offset: 1.95, elevation: 0.95 },
    { type: 'door', wall: 'south', offset: 0.57 },   // from the corridor (east end)
    { type: 'door', wall: 'south', offset: 1.64 },   // ensuite bathroom door

    // Furniture
    { type: 'bed', x: 1.17, z: 2.2, rotation: Math.PI / 2 },
    { type: 'nightstand', x: 0.42, z: 0.98, rotation: 0 },
    { type: 'nightstand', x: 0.42, z: 3.42, rotation: 0 },
    { type: 'rug', x: 1.9, z: 2.2, rotation: Math.PI / 2 },
    { type: 'dresser', x: 3.2, z: 0.38, rotation: 0 },
    { type: 'tv', x: 3.66, z: 2.5, rotation: -Math.PI / 2 },
    { type: 'ceilingLight', x: 1.95, z: 2.1, rotation: 0 },

    // Wall details
    { type: 'wallArt', wall: 'west', offset: 2.05, elevation: 1.55 },
    { type: 'plugpoint', wall: 'east', offset: 3.05, elevation: 0.3 },
    { type: 'plugpoint', wall: 'north', offset: 0.55, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'south', offset: 1.12, elevation: 1.15 },
  ],
};
