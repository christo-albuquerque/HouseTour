// First floor — U-shaped kitchen at the north of the open living space.
// Counters run along the west, north and east walls, with a breakfast peninsula at the south end
// of the west run and three bar stools on its living-room side.
export default {
  id: 'kitchenFirst',
  name: 'Kitchen',
  level: 1,
  bounds: { x: 3.9, z: 0, w: 3.95, d: 4.25 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'west', { side: 'east', from: 0, to: 2.95 }],
  spawn: { x: 6.72, z: 3.25, yaw: 0.9 },
  placements: [
    // North run: counter, hob, counter
    { type: 'counterUnit', x: 5.02, z: 0.31, rotation: 0 },
    { type: 'kitchenCounter', x: 6.42, z: 0.31, rotation: 0 },

    // West run: counter, sink, counter
    { type: 'counterUnit', x: 4.21, z: 1.12, rotation: Math.PI / 2 },
    { type: 'kitchenSink', x: 4.21, z: 2.07, rotation: Math.PI / 2 },
    { type: 'counterUnit', x: 4.21, z: 3.02, rotation: Math.PI / 2 },
    { type: 'waterTap', wall: 'west', offset: 2.18, elevation: 1.0 },

    // Breakfast peninsula
    { type: 'counterUnit', x: 5.02, z: 3.8, rotation: 0 },
    { type: 'counterNarrow', x: 5.87, z: 3.8, rotation: 0 },
    { type: 'barStool', x: 4.65, z: 4.42, rotation: Math.PI },
    { type: 'barStool', x: 5.25, z: 4.42, rotation: Math.PI },
    { type: 'barStool', x: 5.85, z: 4.42, rotation: Math.PI },

    // East run: counter and fridge
    { type: 'counterUnit', x: 7.54, z: 1.12, rotation: -Math.PI / 2 },
    { type: 'fridge', x: 7.5, z: 2.45, rotation: -Math.PI / 2 },

    // Details
    { type: 'plugpoint', wall: 'west', offset: 3.95, elevation: 0.3 },
    { type: 'plugpoint', wall: 'north', offset: 3.3, elevation: 0.3 },
    { type: 'ceilingLight', x: 5.85, z: 1.7, rotation: 0 },
  ],
};
