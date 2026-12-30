import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { box, glass } from './helpers.js';

/** Wall-mounted objects live in local space: +X along wall, +Y up, +Z inward. */

function frame(group, w, h, y0, depth = 0.16, color = 'white') {
  const t = 0.06;
  box(group, w, t, depth, color, 0, y0, 0);
  box(group, w, t, depth, color, 0, y0 + h - t, 0);
  box(group, t, h, depth, color, -w / 2 + t / 2, y0, 0);
  box(group, t, h, depth, color, w / 2 - t / 2, y0, 0);
}

export const openings = {
  window: {
    type: 'window',
    label: 'Window',
    category: 'Window',
    mount: 'wall',
    opening: true,
    dimensions: { w: 1.3, h: 1.2, d: 0.16 },
    defaultElevation: 0.95,
    build(p) {
      const g = new THREE.Group();
      const { w, h } = this.dimensions;
      const y0 = p.elevation ?? this.defaultElevation;
      frame(g, w, h, y0);
      glass(g, w - 0.12, h - 0.12, 0.015, 0, y0 + 0.06, 0);
      box(g, 0.035, h - 0.12, 0.05, 'white', 0, y0 + 0.06, 0);
      // Inner sill
      box(g, w + 0.08, 0.04, 0.22, 'white', 0, y0 - 0.02, 0.06);
      return g;
    },
  },

  pictureWindow: {
    type: 'pictureWindow',
    label: 'Large Window',
    category: 'Window',
    mount: 'wall',
    opening: true,
    dimensions: { w: 2.2, h: 1.6, d: 0.16 },
    defaultElevation: 0.7,
    build(p) {
      const g = new THREE.Group();
      const { w, h } = this.dimensions;
      const y0 = p.elevation ?? this.defaultElevation;
      frame(g, w, h, y0, 0.18);
      glass(g, w - 0.12, h - 0.12, 0.015, 0, y0 + 0.06, 0);
      box(g, w + 0.1, 0.04, 0.26, 'white', 0, y0 - 0.02, 0.07);
      return g;
    },
  },

  door: {
    type: 'door',
    label: 'Door',
    category: 'Door',
    mount: 'wall',
    opening: true,
    dimensions: { w: 0.9, h: 2.1, d: 0.16 },
    defaultElevation: 0,
    build() {
      const g = new THREE.Group();
      const { w, h } = this.dimensions;
      frame(g, w, h, 0, 0.18, 'white');
      // Open door leaf, hinged at left, swung inward ~70 degrees.
      const hinge = new THREE.Group();
      hinge.position.set(-w / 2 + 0.06, 0, 0.06);
      hinge.rotation.y = -1.15;
      box(hinge, w - 0.12, h - 0.08, 0.04, 'wood', (w - 0.12) / 2, 0.02, 0);
      box(hinge, 0.02, 0.12, 0.06, 'brass', w - 0.22, 0.98, 0.04);
      g.add(hinge);
      return g;
    },
  },

  slidingDoor: {
    type: 'slidingDoor',
    label: 'Glass Sliding Door',
    category: 'Door',
    mount: 'wall',
    opening: true,
    dimensions: { w: 1.8, h: 2.15, d: 0.16 },
    defaultElevation: 0,
    build() {
      const g = new THREE.Group();
      const { w, h } = this.dimensions;
      frame(g, w, h, 0, 0.18, 'darkMetal');
      box(g, w - 0.12, 0.06, 0.14, 'darkMetal', 0, 0.02, 0);
      const panelW = (w - 0.18) / 2;
      glass(g, panelW, h - 0.14, 0.015, -panelW / 2 - 0.03, 0.07, 0.03);
      glass(g, panelW, h - 0.14, 0.015, panelW / 2 + 0.03, 0.07, -0.03);
      box(g, 0.04, h - 0.14, 0.06, 'darkMetal', 0, 0.07, 0.03);
      return g;
    },
  },

  garageDoor: {
    type: 'garageDoor',
    label: 'Garage Door',
    category: 'Door',
    mount: 'wall',
    opening: true,
    dimensions: { w: 2.8, h: 2.2, d: 0.16 },
    defaultElevation: 0,
    build() {
      const g = new THREE.Group();
      const { w, h } = this.dimensions;
      // Sectional panels filling the opening, with a dark frame.
      const panels = 5;
      for (let i = 0; i < panels; i++) {
        const ph = h / panels;
        box(g, w - 0.06, ph - 0.03, 0.06, i % 2 ? 'wallAccent' : 'stone', 0, i * ph + 0.015, 0.02);
      }
      box(g, w, 0.08, 0.16, 'darkMetal', 0, h - 0.08, 0);
      box(g, w, 0.06, 0.16, 'darkMetal', 0, 0, 0);
      for (const s of [-1, 1]) box(g, 0.08, h, 0.16, 'darkMetal', s * (w / 2 - 0.04), 0, 0);
      box(g, w - 0.2, 0.05, 0.08, 'darkMetal', 0, 0.45, 0.03);
      return g;
    },
  },
};
