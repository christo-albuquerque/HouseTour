import * as THREE from 'three';
import { box, cyl } from './helpers.js';

/** Wall fixtures: local +X along wall, +Y up (origin at floor), +Z inward. */

export const fixtures = {
  plugpoint: {
    type: 'plugpoint', label: 'Plug Point', category: 'Plug point', mount: 'wall',
    dimensions: { w: 0.14, h: 0.09, d: 0.035 },
    defaultElevation: 0.3,
    build(p) {
      const g = new THREE.Group();
      const y = p.elevation ?? this.defaultElevation;
      const sub = new THREE.Group();
      sub.position.set(0, y, 0.085);
      box(sub, 0.14, 0.09, 0.025, 'white', 0, -0.045, 0);
      for (const x of [-0.032, 0.032]) {
        box(sub, 0.012, 0.022, 0.015, 'darkMetal', x, -0.004, 0.018);
        box(sub, 0.012, 0.022, 0.015, 'darkMetal', x, -0.038, 0.018);
      }
      g.add(sub);
      return g;
    },
  },

  doublePlug: {
    type: 'doublePlug', label: 'Double Socket', category: 'Plug point', mount: 'wall',
    dimensions: { w: 0.25, h: 0.09, d: 0.035 },
    defaultElevation: 0.3,
    build(p) {
      const g = new THREE.Group();
      const y = p.elevation ?? this.defaultElevation;
      const sub = new THREE.Group();
      sub.position.set(0, y, 0.085);
      box(sub, 0.25, 0.09, 0.025, 'white', 0, -0.045, 0);
      for (const ox of [-0.06, 0.06]) {
        for (const x of [-0.025, 0.025]) {
          box(sub, 0.012, 0.02, 0.015, 'darkMetal', ox + x, 0, 0.018);
          box(sub, 0.012, 0.02, 0.015, 'darkMetal', ox + x, -0.033, 0.018);
        }
      }
      g.add(sub);
      return g;
    },
  },

  waterTap: {
    type: 'waterTap', label: 'Water Tap', category: 'Water tap', mount: 'wall',
    dimensions: { w: 0.2, h: 0.24, d: 0.22 },
    defaultElevation: 0.95,
    build(p) {
      const g = new THREE.Group();
      const y = p.elevation ?? this.defaultElevation;
      const sub = new THREE.Group();
      sub.position.set(0, y, 0.08);
      // Wall plate and spout
      cyl(sub, 0.025, 0.03, 'metal', 0, 0.03, 0.02).rotation.x = Math.PI / 2;
      box(sub, 0.035, 0.035, 0.16, 'metal', 0, 0.05, 0.1);
      cyl(sub, 0.014, 0.06, 'metal', 0, 0.01, 0.17);
      // Lever handle
      box(sub, 0.11, 0.018, 0.02, 'brass', 0.03, 0.11, 0.025);
      cyl(sub, 0.016, 0.06, 'brass', -0.025, 0.06, 0.025);
      g.add(sub);
      return g;
    },
  },

  lightSwitch: {
    type: 'lightSwitch', label: 'Light Switch', category: 'Plug point', mount: 'wall',
    dimensions: { w: 0.09, h: 0.09, d: 0.03 },
    defaultElevation: 1.15,
    build(p) {
      const g = new THREE.Group();
      const sub = new THREE.Group();
      sub.position.set(0, p.elevation ?? this.defaultElevation, 0.085);
      box(sub, 0.09, 0.09, 0.02, 'white', 0, -0.045, 0);
      box(sub, 0.055, 0.055, 0.015, 'wallAccent', 0, -0.028, 0.017);
      g.add(sub);
      return g;
    },
  },
};
