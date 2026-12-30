// First floor — stair landing and the walkway beside it. Open to the living room on the west;
// the store door is in its north wall, the terrace door in its south wall.
export default {
  id: 'stairHallFirst',
  name: 'Stair Landing',
  level: 1,
  bounds: { x: 7.85, z: 2.95, w: 4.15, d: 2.85 },
  floor: 'tile',
  ceilingHeight: 3.0,
  ceiling: false,
  walls: ['east', 'south'],
  spawn: { x: 8.5, z: 4.45, yaw: Math.PI },
  placements: [
    { type: 'window', wall: 'east', offset: 1.43, elevation: 0.95 },
    { type: 'staircase', x: 10.7, z: 4.375, rotation: 0 },
  ],
};
