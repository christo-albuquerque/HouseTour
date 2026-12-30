// Ground floor — garage in the south-east corner, with a workbench and storage shelf.
export default {
  id: 'garage',
  name: 'Garage',
  level: 0,
  bounds: { x: 7.85, z: 5.7, w: 4.15, d: 6.3 },
  floor: 'concrete',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 8.6, z: 7.2, yaw: -2.5 },
  placements: [
    // Openings
    { type: 'door', wall: 'north', offset: 0.59 },    // into the staircase hall
    { type: 'garageDoor', wall: 'south', offset: 2.1 },
    { type: 'window', wall: 'east', offset: 3.09, elevation: 0.95 },

    // Contents
    { type: 'car', x: 9.85, z: 8.85, rotation: 0 },
    { type: 'workbench', x: 10.3, z: 6.12, rotation: 0 },
    { type: 'storageRack', x: 11.58, z: 7.35, rotation: -Math.PI / 2 },
    { type: 'plant', x: 11.45, z: 11.45, rotation: 0 },

    // Details
    { type: 'waterTap', wall: 'north', offset: 1.2, elevation: 1.1 },
    { type: 'plugpoint', wall: 'east', offset: 4.6, elevation: 0.3 },
    { type: 'ceilingLight', x: 9.9, z: 8.9, rotation: 0 },
  ],
};
