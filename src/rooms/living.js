// Ground floor — living room at the south of the open-plan space, with the front entrance.
export default {
  id: 'living',
  name: 'Living',
  level: 0,
  bounds: { x: 3.9, z: 7.7, w: 3.95, d: 4.3 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['south'],
  spawn: { x: 7.15, z: 11.2, yaw: 0.55 },
  placements: [
    // Front door and window
    { type: 'door', wall: 'south', offset: 0.81 },
    { type: 'window', wall: 'south', offset: 2.65, elevation: 0.95 },

    // Seating group
    { type: 'sofa', x: 4.44, z: 9.75, rotation: Math.PI / 2 },
    { type: 'sofa', x: 5.75, z: 8.42, rotation: 0 },
    { type: 'sofa', x: 5.55, z: 11.12, rotation: Math.PI },
    { type: 'coffeeTable', x: 5.7, z: 9.85, rotation: 0 },
    { type: 'rug', x: 5.7, z: 9.8, rotation: 0 },
    { type: 'diningChairSet', x: 4.55, z: 8.2, rotation: 0 },
    { type: 'diningChairSet', x: 4.55, z: 11.22, rotation: 0 },
    { type: 'tv', x: 7.56, z: 9.7, rotation: -Math.PI / 2 },

    // Wall details
    { type: 'plugpoint', wall: 'south', offset: 3.72, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'south', offset: 1.36, elevation: 1.15 },
    { type: 'ceilingLight', x: 5.85, z: 9.8, rotation: 0 },
  ],
};
