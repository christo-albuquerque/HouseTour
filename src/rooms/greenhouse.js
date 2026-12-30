// Ground floor — greenhouse running the full width of the back of the house (north side),
// 1.7 m deep, outside Bedroom 1, the Kitchen and the Back Kitchen / laundry.
// The Back Kitchen's back door opens straight into it (south wall, x = 8.5), and a second
// door in its north wall (x = 8.5) exits to the garden. Glazed walls come from
// `wallStyle: 'glass'`; `roof: 'glassShed'` builds a single mono-pitch glass roof that is
// high against the house (south) and falls away to the north eave.
export default {
  id: 'greenhouse',
  name: 'Greenhouse',
  level: 0,
  bounds: { x: 0, z: -1.7, w: 12, d: 1.7 },
  floor: 'stone',
  wallStyle: 'glass',
  roof: 'glassShed',
  roofRise: 0.5,
  ceilingHeight: 2.45,
  ceiling: false,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 8.5, z: -0.85, yaw: 0 },
  placements: [
    // Exit door to the back garden, in line with the Back Kitchen's back door.
    { type: 'door', wall: 'north', offset: 8.5 },

    // Growing beds along the house wall (south), leaving the doorway at x = 8.5 clear
    { type: 'planter', x: 0.85, z: -0.27, rotation: 0 },
    { type: 'planter', x: 2.15, z: -0.27, rotation: 0 },
    { type: 'planter', x: 3.45, z: -0.27, rotation: 0 },
    { type: 'planter', x: 4.75, z: -0.27, rotation: 0 },
    { type: 'planter', x: 6.05, z: -0.27, rotation: 0 },
    { type: 'planter', x: 7.3, z: -0.27, rotation: 0 },
    { type: 'planter', x: 10.0, z: -0.27, rotation: 0 },
    { type: 'planter', x: 11.3, z: -0.27, rotation: 0 },

    // Potting benches and beds along the glazed north wall, west of the garden door
    { type: 'pottingBench', x: 1.15, z: -1.41, rotation: 0 },
    { type: 'pottingBench', x: 2.65, z: -1.41, rotation: 0 },
    { type: 'planter', x: 4.05, z: -1.46, rotation: 0 },
    { type: 'planter', x: 5.35, z: -1.46, rotation: 0 },
    { type: 'planter', x: 6.65, z: -1.46, rotation: 0 },
    // ...and east of the garden door
    { type: 'planter', x: 10.0, z: -1.46, rotation: 0 },
    { type: 'planter', x: 11.3, z: -1.46, rotation: 0 },

    // Potted plants at the two ends of the walkway
    { type: 'plant', x: 0.45, z: -0.82, rotation: 0 },
    { type: 'plant', x: 11.55, z: -0.82, rotation: 0 },

    // Lighting and services on the house wall (south; offset runs east -> west)
    { type: 'wallLamp', wall: 'south', offset: 4.65, elevation: 1.95 },
    { type: 'wallLamp', wall: 'south', offset: 8.0, elevation: 1.95 },
    { type: 'waterTap', wall: 'south', offset: 11.35, elevation: 1.0 },
    { type: 'doublePlug', wall: 'south', offset: 4.4, elevation: 1.1 },
    { type: 'doublePlug', wall: 'south', offset: 9.5, elevation: 1.1 },
    { type: 'lightSwitch', wall: 'south', offset: 4.05, elevation: 1.15 },
    { type: 'lightSwitch', wall: 'north', offset: 9.35, elevation: 1.15 },
  ],
};
