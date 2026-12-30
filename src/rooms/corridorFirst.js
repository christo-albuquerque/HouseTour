// First floor — corridor. Opens to the living room between z = 5.22 and z = 6.52.
export default {
  id: 'corridorFirst',
  name: 'Corridor',
  level: 1,
  bounds: { x: 2.75, z: 4.25, w: 1.15, d: 3.6 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'west', { side: 'east', from: 0, to: 0.97 }, { side: 'east', from: 2.27, to: 3.6 }],
  spawn: { x: 3.32, z: 4.6, yaw: Math.PI },
  placements: [
    { type: 'ceilingLight', x: 3.32, z: 6.05, rotation: 0 },
    { type: 'wallArt', wall: 'east', offset: 0.5, elevation: 1.5 },
  ],
};
