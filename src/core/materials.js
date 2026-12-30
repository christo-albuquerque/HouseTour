import * as THREE from 'three';

const palette = {
  wall: 0xf2efe9,
  wallAccent: 0xe5dfd4,
  ceiling: 0xfaf9f6,
  oak: 0xd8b98f,
  tile: 0xe3e5e2,
  concrete: 0xcfd2d0,
  rug: 0xc9b8a6,
  wood: 0x9b6f47,
  darkWood: 0x5f4230,
  fabric: 0x8d9aa5,
  fabricWarm: 0xc8a88b,
  white: 0xf8f8f5,
  metal: 0x9da3a8,
  darkMetal: 0x3b4045,
  glass: 0x9fd0e3,
  water: 0x4aa3c7,
  copper: 0xb87345,
  accent: 0x6b9d8d,
  plant: 0x5f8c5a,
  terracotta: 0xb96b4b,
  screen: 0x242a30,
  brass: 0xc9a961,
  fabricLight: 0xe9e3d8,
  terracottaTile: 0xc98f72,
  deck: 0xa87d55,
  stone: 0xb9bdb8,
  steel: 0xb3b8bd,
  green: 0x5f8c5a,
  cardboard: 0xc9a878,
  stairWood: 0xb08a63,
  greenhouseFrame: 0x4c5c54,
};

const cache = new Map();

/** Get a cached standard material by palette key (or a hex colour). */
export function mat(key, opts = {}) {
  const color = typeof key === 'number' ? key : palette[key] ?? 0xcccccc;
  const cacheKey = `${color}|${JSON.stringify(opts)}`;
  if (!cache.has(cacheKey)) {
    cache.set(cacheKey, new THREE.MeshStandardMaterial({
      color,
      roughness: 0.82,
      metalness: 0.04,
      ...opts,
    }));
  }
  return cache.get(cacheKey);
}

export function glassMat() {
  return mat('glass', {
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export { palette };
