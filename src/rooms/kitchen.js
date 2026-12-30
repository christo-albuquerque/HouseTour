// Ground floor — open-plan kitchen at the north of the big central space.
// L-shaped counter along the north and west walls; open to the dining area on its south side.
export default {
  id: 'kitchen',
  name: 'Kitchen',
  level: 0,
  bounds: { x: 3.9, z: 0, w: 3.95, d: 4.25 },
  floor: 'tile',
  ceilingHeight: 3.0,
  // West wall is shared with Bedroom 1; the east side is shared with the Back Kitchen
  // up to z = 2.95 (door there), and open to the staircase beyond that.
  walls: ['north', 'west', { side: 'east', from: 0, to: 2.95 }],
  spawn: { x: 6.45, z: 3.35, yaw: 0.72 },
  placements: [
    // Openings
    { type: 'window', wall: 'north', offset: 1.98, elevation: 0.95 },
    { type: 'door', wall: 'east', offset: 2.35 },     // into the Back Kitchen

    // Counter run: one continuous worktop with the hob and oven built into the middle
    { type: 'stoveCounter', x: 5.95, z: 0.31, rotation: 0 },
    { type: 'kitchenSink', x: 4.24, z: 0.72, rotation: Math.PI / 2 },
    { type: 'fridge', x: 4.3, z: 1.55, rotation: Math.PI / 2 },
    { type: 'waterTap', wall: 'west', offset: 3.53, elevation: 1.0 },

    // Details
    { type: 'plugpoint', wall: 'west', offset: 1.85, elevation: 0.3 },
    { type: 'plugpoint', wall: 'north', offset: 3.5, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'east', offset: 1.7, elevation: 1.15 },
    { type: 'ceilingLight', x: 5.9, z: 2.0, rotation: 0 },
  ],
};
