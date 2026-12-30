// Ground floor — south-west bedroom. Entered from the corridor at the north-east corner.
export default {
  id: 'bedroomSouth',
  name: 'Bedroom 2',
  level: 0,
  bounds: { x: 0, z: 7.85, w: 3.9, d: 4.15 },
  floor: 'oak',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 3.2, z: 8.55, yaw: 2.05 },
  placements: [
    // Openings
    { type: 'window', wall: 'south', offset: 1.95, elevation: 0.95 },
    { type: 'door', wall: 'north', offset: 3.37 },   // from the corridor

    // Furniture
    { type: 'wardrobe', x: 1.15, z: 8.16, rotation: 0 },
    { type: 'bed', x: 1.17, z: 9.72, rotation: Math.PI / 2 },
    { type: 'nightstand', x: 0.42, z: 8.48, rotation: 0 },
    { type: 'nightstand', x: 0.42, z: 10.96, rotation: 0 },
    { type: 'rug', x: 1.9, z: 9.72, rotation: Math.PI / 2 },
    { type: 'tv', x: 3.66, z: 9.62, rotation: -Math.PI / 2 },
    { type: 'plant', x: 3.42, z: 11.42, rotation: 0 },
    { type: 'ceilingLight', x: 1.95, z: 9.9, rotation: 0 },

    // Wall details
    { type: 'wallArt', wall: 'west', offset: 2.3, elevation: 1.55 },
    { type: 'plugpoint', wall: 'east', offset: 2.1, elevation: 0.3 },
    { type: 'plugpoint', wall: 'north', offset: 0.35, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'north', offset: 2.72, elevation: 1.15 },
  ],
};
