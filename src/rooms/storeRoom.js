// First floor — store room above the ground-floor back kitchen. Entered from the stair landing
// through a door in its south wall; shelving and boxes line the north, east and south walls.
export default {
  id: 'storeRoom',
  name: 'Store Room',
  level: 1,
  bounds: { x: 7.85, z: 0, w: 4.15, d: 2.95 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 9.3, z: 1.6, yaw: -2.2 },
  placements: [
    // Door from the stair landing (south wall, west end)
    { type: 'door', wall: 'south', offset: 3.5 },

    // Shelving
    { type: 'storageRack', x: 10.15, z: 0.34, rotation: 0 },
    { type: 'storageRack', x: 11.6, z: 1.5, rotation: -Math.PI / 2 },
    { type: 'storageBoxes', x: 10.8, z: 2.63, rotation: 0 },
    { type: 'cabinet', x: 8.14, z: 0.35, rotation: 0 },

    // Details
    { type: 'plugpoint', wall: 'north', offset: 1.0, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'south', offset: 2.95, elevation: 1.15 },
    { type: 'ceilingLight', x: 10.0, z: 1.6, rotation: 0 },
  ],
};
