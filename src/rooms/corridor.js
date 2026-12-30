// Ground floor — corridor linking Bedroom 1, Bath 2 and Bedroom 2.
// Its east side is open to the dining/living space between z = 5.70 and z = 7.15,
// which is expressed as two partial east-wall segments.
export default {
  id: 'corridor',
  name: 'Corridor',
  level: 0,
  bounds: { x: 2.75, z: 4.25, w: 1.15, d: 3.6 },
  floor: 'tile',
  ceilingHeight: 3.0,
  // 'east' runs from north (z = 4.25) to south (z = 7.85)
  walls: ['north', 'south', 'west', { side: 'east', from: 0, to: 1.45 }, { side: 'east', from: 2.9, to: 3.6 }],
  spawn: { x: 3.32, z: 4.6, yaw: Math.PI },
  placements: [
    { type: 'ceilingLight', x: 3.32, z: 6.05, rotation: 0 },
    { type: 'wallArt', wall: 'east', offset: 0.72, elevation: 1.5 },
  ],
};
