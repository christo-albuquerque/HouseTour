// First floor — north-west bedroom (same footprint and furniture as the ground floor bedroom).
export default {
  id: 'bedroomNorthFirst',
  name: 'Bedroom 1',
  level: 1,
  bounds: { x: 0, z: 0, w: 3.9, d: 4.25 },
  floor: 'oak',
  ceilingHeight: 3.0,
  walls: ['north', 'south', 'east', 'west'],
  spawn: { x: 3.2, z: 3.35, yaw: 0.78 },
  placements: [
    { type: 'window', wall: 'north', offset: 1.95, elevation: 0.95 },
    { type: 'door', wall: 'south', offset: 0.57 },
    { type: 'door', wall: 'south', offset: 1.64 },

    { type: 'bed', x: 1.17, z: 2.2, rotation: Math.PI / 2 },
    { type: 'nightstand', x: 0.42, z: 0.98, rotation: 0 },
    { type: 'nightstand', x: 0.42, z: 3.42, rotation: 0 },
    { type: 'rug', x: 1.9, z: 2.2, rotation: Math.PI / 2 },
    { type: 'dresser', x: 3.2, z: 0.38, rotation: 0 },
    { type: 'tv', x: 3.66, z: 2.5, rotation: -Math.PI / 2 },
    { type: 'ceilingLight', x: 1.95, z: 2.1, rotation: 0 },

    { type: 'wallArt', wall: 'west', offset: 2.05, elevation: 1.55 },
    { type: 'plugpoint', wall: 'east', offset: 3.05, elevation: 0.3 },
    { type: 'plugpoint', wall: 'north', offset: 0.55, elevation: 0.3 },
    { type: 'lightSwitch', wall: 'south', offset: 1.12, elevation: 1.15 },
  ],
};
