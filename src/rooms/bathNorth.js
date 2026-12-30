// Ground floor — north bathroom (ensuite for Bedroom 1).
// West side is the shower; toilet and basin sit against the south wall.
export default {
  id: 'bathNorth',
  name: 'Bath 1',
  level: 0,
  bounds: { x: 0, z: 4.25, w: 2.75, d: 1.75 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 2.32, z: 4.62, yaw: 2.2 },
  placements: [
    { type: 'window', wall: 'west', offset: 0.9, elevation: 1.3 },

    // Shower in the west third (taps on the south wall)
    { type: 'showerScreen', x: 1.16, z: 5.1, rotation: 0 },
    { type: 'waterTap', wall: 'south', offset: 2.15, elevation: 1.95 },
    { type: 'waterTap', wall: 'south', offset: 2.15, elevation: 1.1 },

    // Toilet and basin against the south wall
    { type: 'toilet', x: 1.52, z: 5.66, rotation: Math.PI },
    { type: 'washbasin', x: 2.22, z: 5.77, rotation: Math.PI },
    { type: 'waterTap', wall: 'south', offset: 0.53, elevation: 0.92 },
    { type: 'doublePlug', wall: 'north', offset: 1.45, elevation: 1.1 },
    { type: 'ceilingLight', x: 1.6, z: 5.1, rotation: 0 },
  ],
};
