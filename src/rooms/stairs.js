// Ground floor — staircase hall. Open to the dining area on the west; the stair
// climbs along the north wall, turns on the east landing and comes back along the south.
export default {
  id: 'stairs',
  name: 'Staircase',
  level: 0,
  bounds: { x: 7.85, z: 2.95, w: 4.15, d: 2.75 },
  floor: 'oak',
  ceilingHeight: 3.0,
  ceiling: false,       // open stairwell
  walls: ['east'],      // north and south walls come from Back Kitchen and Garage
  spawn: { x: 8.36, z: 4.55, yaw: -1.45 },
  placements: [
    { type: 'window', wall: 'east', offset: 1.41, elevation: 0.95 },
    { type: 'staircase', x: 10.7, z: 4.375, rotation: 0 },
    // Inverter + battery stand tucked under the open upper flight, facing the hall.
    { type: 'inverterBattery', x: 10.55, z: 5.05, rotation: -Math.PI / 2 },
    { type: 'ceilingLight', x: 8.2, z: 4.3, rotation: 0 },
  ],
};
