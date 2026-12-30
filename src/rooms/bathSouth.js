// Ground floor — south bathroom. Entered from the corridor on its east side.
// Shower on the west, toilet and basin against the north wall.
export default {
  id: 'bathSouth',
  name: 'Bath 2',
  level: 0,
  bounds: { x: 0, z: 6.0, w: 2.75, d: 1.85 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 2.38, z: 7.18, yaw: 1.9 },
  placements: [
    { type: 'window', wall: 'west', offset: 0.95, elevation: 1.3 },
    { type: 'door', wall: 'east', offset: 1.16 },   // from the corridor

    // Shower in the west third
    { type: 'showerScreen', x: 1.2, z: 6.92, rotation: 0 },
    { type: 'waterTap', wall: 'north', offset: 0.6, elevation: 1.95 },
    { type: 'waterTap', wall: 'north', offset: 0.6, elevation: 1.1 },

    // Toilet and basin against the north wall
    { type: 'toilet', x: 1.5, z: 6.34, rotation: 0 },
    { type: 'washbasin', x: 2.22, z: 6.23, rotation: 0 },
    { type: 'waterTap', wall: 'north', offset: 2.22, elevation: 0.92 },
    { type: 'plugpoint', wall: 'east', offset: 1.62, elevation: 1.1 },
    { type: 'ceilingLight', x: 1.6, z: 6.95, rotation: 0 },
  ],
};
