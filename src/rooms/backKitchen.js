// Ground floor — back kitchen / utility room in the north-east corner.
// Has the double fridge, sink counter and peninsula, plus a back door to the garden.
export default {
  id: 'backKitchen',
  name: 'Back Kitchen',
  level: 0,
  bounds: { x: 7.85, z: 0, w: 4.15, d: 2.95 },
  floor: 'tile',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 8.5, z: 2.15, yaw: -1.05 },
  placements: [
    // Openings (the door to the kitchen is declared on the kitchen side)
    { type: 'door', wall: 'north', offset: 0.65 },   // back door
    { type: 'window', wall: 'north', offset: 2.93, elevation: 0.95 },
    { type: 'window', wall: 'east', offset: 1.53, elevation: 0.95 },

    // North wall run
    { type: 'fridgeDouble', x: 9.53, z: 0.42, rotation: 0 },
    { type: 'kitchenSink', x: 10.65, z: 0.31, rotation: 0 },
    { type: 'counterNarrow', x: 11.45, z: 0.31, rotation: 0 },
    { type: 'waterTap', wall: 'north', offset: 2.8, elevation: 1.0 },

    // Peninsula against the south wall
    { type: 'counterUnit', x: 10.15, z: 2.63, rotation: Math.PI },
    { type: 'counterUnit', x: 11.15, z: 2.63, rotation: Math.PI },

    // Laundry corner: washing machine against the south wall beside the peninsula,
    // wicker laundry basket on the west wall, wall lamp above it.
    { type: 'washingMachine', x: 9.3, z: 2.62, rotation: Math.PI },
    { type: 'laundryBasket', x: 8.16, z: 1.3, rotation: Math.PI / 2 },
    { type: 'wallLamp', wall: 'west', offset: 1.65, elevation: 1.95 },

    // Details
    { type: 'plugpoint', wall: 'east', offset: 2.6, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'west', offset: 1.3, elevation: 1.15 },
    { type: 'ceilingLight', x: 9.9, z: 1.75, rotation: 0 },
  ],
};
