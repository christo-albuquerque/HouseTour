import * as THREE from 'three';
import { box, cyl, glass, legs } from './helpers.js';
import { mat } from '../core/materials.js';

/** Extra pieces used by the 12 x 12 m house plan. Same conventions as furniture.js. */

function panelFront(g, w, h, x, y, z) {
  box(g, w, h, 0.02, 'wallAccent', x, y, z);
  box(g, Math.min(0.16, w * 0.35), 0.02, 0.03, 'darkMetal', x, y + h - 0.12, z + 0.02);
}

export const planExtras = {
  counterUnit: {
    type: 'counterUnit', label: 'Counter Unit', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.0, h: 0.9, d: 0.62 },
    build() {
      const g = new THREE.Group();
      box(g, 1.0, 0.84, 0.62, 'white', 0, 0, 0);
      box(g, 1.04, 0.06, 0.66, 'concrete', 0, 0.84, 0);
      for (const x of [-0.25, 0.25]) panelFront(g, 0.46, 0.72, x, 0.06, 0.31);
      return g;
    },
  },

  counterNarrow: {
    type: 'counterNarrow', label: 'Narrow Counter', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.7, h: 0.9, d: 0.62 },
    build() {
      const g = new THREE.Group();
      box(g, 0.7, 0.84, 0.62, 'white', 0, 0, 0);
      box(g, 0.74, 0.06, 0.66, 'concrete', 0, 0.84, 0);
      panelFront(g, 0.6, 0.72, 0, 0.06, 0.31);
      return g;
    },
  },

  barStool: {
    type: 'barStool', label: 'Bar Stool', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.4, h: 0.76, d: 0.4 },
    build() {
      const g = new THREE.Group();
      cyl(g, 0.19, 0.06, 'wood', 0, 0.68, 0, 20);
      const back = cyl(g, 0.17, 0.24, 'wood', 0, 0.7, -0.14, 20);
      back.scale.z = 0.3;
      for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) {
        cyl(g, 0.018, 0.68, 'darkMetal', x, 0, z, 8);
      }
      return g;
    },
  },

  dresser: {
    type: 'dresser', label: 'Chest of Drawers', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.2, h: 0.86, d: 0.5 },
    build() {
      const g = new THREE.Group();
      box(g, 1.2, 0.78, 0.5, 'wood', 0, 0.08, 0);
      box(g, 1.26, 0.04, 0.54, 'darkWood', 0, 0.86, 0);
      for (let i = 0; i < 3; i++) {
        box(g, 0.52, 0.2, 0.02, 'stairWood', -0.3, 0.14 + i * 0.24, 0.25);
        box(g, 0.52, 0.2, 0.02, 'stairWood', 0.3, 0.14 + i * 0.24, 0.25);
        box(g, 0.1, 0.025, 0.03, 'brass', -0.3, 0.24 + i * 0.24, 0.27);
        box(g, 0.1, 0.025, 0.03, 'brass', 0.3, 0.24 + i * 0.24, 0.27);
      }
      for (const x of [-0.54, 0.54]) for (const z of [-0.2, 0.2]) box(g, 0.05, 0.08, 0.05, 'darkWood', x, 0, z);
      return g;
    },
  },

  cabinet: {
    type: 'cabinet', label: 'Cabinet', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.5, h: 1.05, d: 0.45 },
    build() {
      const g = new THREE.Group();
      box(g, 0.5, 1.0, 0.45, 'wood', 0, 0.05, 0);
      box(g, 0.54, 0.04, 0.49, 'darkWood', 0, 1.05, 0);
      box(g, 0.4, 0.38, 0.02, 'stairWood', 0, 0.55, 0.23);
      box(g, 0.4, 0.38, 0.02, 'stairWood', 0, 0.12, 0.23);
      box(g, 0.08, 0.025, 0.03, 'brass', 0, 0.68, 0.25);
      return g;
    },
  },

  tvUnit: {
    type: 'tvUnit', label: 'TV Console', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.6, h: 0.48, d: 0.42 },
    build() {
      const g = new THREE.Group();
      box(g, 1.6, 0.4, 0.42, 'wood', 0, 0.06, 0);
      box(g, 1.56, 0.22, 0.02, 'darkWood', 0, 0.14, 0.21);
      for (const x of [-0.72, 0.72]) box(g, 0.05, 0.08, 0.36, 'darkWood', x, 0, 0);
      return g;
    },
  },

  fridgeDouble: {
    type: 'fridgeDouble', label: 'Double Fridge', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.2, h: 1.85, d: 0.72 },
    build() {
      const g = new THREE.Group();
      box(g, 1.2, 1.85, 0.72, 'metal', 0, 0, 0);
      box(g, 0.02, 1.8, 0.02, 'darkMetal', 0, 0.02, 0.365);
      box(g, 1.16, 0.02, 0.02, 'darkMetal', 0, 1.18, 0.365);
      for (const x of [-0.09, 0.09]) {
        box(g, 0.035, 0.3, 0.04, 'darkMetal', x, 1.28, 0.38);
        box(g, 0.035, 0.42, 0.04, 'darkMetal', x, 0.66, 0.38);
      }
      return g;
    },
  },

  car: {
    type: 'car', label: 'Car', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.86, h: 1.45, d: 4.4 },
    build() {
      const g = new THREE.Group();
      box(g, 1.8, 0.5, 4.3, 'white', 0, 0.3, 0);
      box(g, 1.66, 0.42, 2.3, 'white', 0, 0.8, 0.15);
      box(g, 1.56, 0.3, 0.05, 'screen', 0, 0.86, -1.0);
      box(g, 1.56, 0.3, 0.05, 'screen', 0, 0.86, 1.3);
      box(g, 0.04, 0.28, 1.7, 'screen', -0.82, 0.86, 0.15);
      box(g, 0.04, 0.28, 1.7, 'screen', 0.82, 0.86, 0.15);
      box(g, 1.76, 0.06, 1.05, 'white', 0, 0.8, -1.62);
      for (const z of [-2.16, 2.16]) box(g, 1.8, 0.16, 0.12, 'darkMetal', 0, 0.3, z);
      for (const x of [-0.62, 0.62]) {
        box(g, 0.36, 0.12, 0.04, 'brass', x, 0.6, -2.18);
        box(g, 0.36, 0.1, 0.04, 0xd94a3d, x, 0.62, 2.18);
      }
      for (const x of [-0.86, 0.86]) for (const z of [-1.35, 1.35]) {
        const w = cyl(g, 0.33, 0.24, 'darkMetal', x, 0.33, z, 20);
        w.rotation.z = Math.PI / 2;
        const hub = cyl(g, 0.17, 0.25, 'steel', x, 0.33, z, 16);
        hub.rotation.z = Math.PI / 2;
      }
      return g;
    },
  },

  workbench: {
    type: 'workbench', label: 'Workbench', category: 'Furniture', mount: 'floor',
    dimensions: { w: 2.0, h: 0.92, d: 0.6 },
    build() {
      const g = new THREE.Group();
      box(g, 2.0, 0.07, 0.6, 'wood', 0, 0.85, 0);
      box(g, 1.9, 0.1, 0.5, 'darkWood', 0, 0.75, 0);
      legs(g, 1.9, 0.5, 0.75, 'darkWood', 0.06);
      box(g, 1.8, 0.04, 0.5, 'darkWood', 0, 0.25, 0);
      box(g, 0.3, 0.16, 0.2, 'steel', -0.6, 0.92, 0.02);
      box(g, 0.22, 0.1, 0.16, 'terracotta', 0.15, 0.92, 0.08);
      box(g, 0.16, 0.2, 0.16, 'darkMetal', 0.62, 0.92, -0.05);
      return g;
    },
  },

  storageRack: {
    type: 'storageRack', label: 'Storage Rack', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.8, h: 1.8, d: 0.5 },
    build() {
      const g = new THREE.Group();
      for (const x of [-0.88, 0, 0.88]) for (const z of [-0.23, 0.23]) {
        box(g, 0.04, 1.8, 0.04, 'darkMetal', x, 0, z);
      }
      for (const y of [0.1, 0.66, 1.22, 1.76]) box(g, 1.8, 0.035, 0.5, 'steel', 0, y, 0);
      box(g, 0.5, 0.42, 0.4, 'cardboard', -0.55, 0.7, 0);
      box(g, 0.46, 0.36, 0.4, 'cardboard', 0, 0.7, 0);
      box(g, 0.5, 0.3, 0.38, 'terracotta', 0.55, 0.7, 0);
      box(g, 0.52, 0.34, 0.4, 'cardboard', -0.52, 1.26, 0);
      box(g, 0.5, 0.4, 0.4, 'cardboard', 0.2, 1.26, 0);
      box(g, 0.4, 0.26, 0.36, 'wallAccent', -0.3, 0.14, 0);
      box(g, 0.55, 0.3, 0.4, 'cardboard', 0.45, 0.14, 0);
      return g;
    },
  },

  storageBoxes: {
    type: 'storageBoxes', label: 'Stacked Boxes', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.8, h: 0.56, d: 0.5 },
    build() {
      const g = new THREE.Group();
      const boxes = [
        [-0.62, 0, 0.5, 0.42, 'cardboard'],
        [-0.08, 0, 0.46, 0.36, 'cardboard'],
        [0.42, 0, 0.56, 0.5, 'cardboard'],
        [0.1, 0.42, 0.5, 0.12, 'cardboard'],
      ];
      for (const [x, y, w, h, c] of boxes) {
        box(g, w, h, 0.42, c, x, y, 0);
        box(g, w * 0.12, h + 0.005, 0.43, 'wallAccent', x, y, 0);
      }
      return g;
    },
  },

  trellis: {
    type: 'trellis', label: 'Trellis Screen', category: 'Furniture', mount: 'floor',
    dimensions: { w: 3.1, h: 1.15, d: 0.12 },
    build() {
      const g = new THREE.Group();
      const w = 3.1;
      for (const x of [-w / 2, 0, w / 2]) box(g, 0.09, 1.15, 0.09, 'wood', x, 0, 0);
      box(g, w + 0.09, 0.07, 0.14, 'wood', 0, 1.1, 0);
      box(g, w + 0.09, 0.06, 0.12, 'wood', 0, 0.08, 0);
      for (let i = 0; i < 22; i++) {
        const x = -w / 2 + 0.1 + i * ((w - 0.2) / 21);
        box(g, 0.035, 0.96, 0.03, 'stairWood', x, 0.14, 0.02);
      }
      return g;
    },
  },

  railing: {
    type: 'railing', label: 'Railing', category: 'Furniture', mount: 'floor',
    dimensions: { w: 2.08, h: 1.0, d: 0.12 },
    build() {
      const g = new THREE.Group();
      const w = 2.08;
      for (const x of [-w / 2, 0, w / 2]) box(g, 0.1, 1.02, 0.1, 'wood', x, 0, 0);
      box(g, w + 0.1, 0.07, 0.14, 'wood', 0, 0.98, 0);
      for (let i = 0; i < 14; i++) {
        const x = -w / 2 + 0.08 + i * ((w - 0.16) / 13);
        box(g, 0.035, 0.9, 0.035, 'stairWood', x, 0.08, 0);
      }
      return g;
    },
  },

  showerScreen: {
    type: 'showerScreen', label: 'Shower Screen', category: 'Furniture', mount: 'floor', solid: false,
    dimensions: { w: 0.05, h: 2.0, d: 1.6 },
    build() {
      const g = new THREE.Group();
      box(g, 0.04, 2.0, 0.04, 'darkMetal', 0, 0, -0.78);
      box(g, 0.04, 2.0, 0.04, 'darkMetal', 0, 0, 0.78);
      box(g, 0.04, 0.04, 1.6, 'darkMetal', 0, 1.98, 0);
      box(g, 0.04, 0.04, 1.6, 'darkMetal', 0, 0.02, 0);
      glass(g, 0.012, 1.92, 1.5, 0, 0.04, 0);
      return g;
    },
  },

  staircase: {
    type: 'staircase', label: 'Staircase', category: 'Furniture', mount: 'floor',
    // Open-riser stair: the space under the upper flight and landing is kept clear so an
    // inverter + battery stand (or other storage) can sit underneath.
    solid: false,
    dimensions: { w: 2.6, h: 3.1, d: 2.55 },
    colliderBoxes: [
      { x: -0.45, y: 0, z: -0.6375, w: 1.7, h: 1.55, d: 1.275 }, // lower (north) flight
      { x: 0.85, y: 0, z: 0, w: 0.9, h: 1.55, d: 2.55 },        // east landing; only 1.48 m clear below
      { x: 0.225, y: 0, z: 0.6375, w: 0.35, h: 1.62, d: 1.275 }, // low headroom under the top of the upper flight
    ],
    build() {
      const g = new THREE.Group();
      const W = 2.6, D = 2.55, H = 3.1;
      const rise = 0.155;
      const n = 10;
      const landingW = 0.9;
      const runLen = W - landingW; // 1.7
      const stepRun = runLen / n;
      const x0 = -W / 2;
      const x1 = W / 2 - landingW;
      const landingTop = n * rise; // 1.55
      const treadT = 0.05;
      const slope = Math.atan2(landingTop, runLen);
      const slopedLen = Math.hypot(runLen, landingTop);
      const railH = 0.92;

      // Sloped bar (stringer or handrail).
      const sloped = (length, thick, depth, color, cx, cy, cz, rz) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, thick, depth), mat(color));
        mesh.position.set(cx, cy, cz);
        mesh.rotation.z = rz;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        g.add(mesh);
        return mesh;
      };

      // Lower (north) flight: floating treads on two sloped stringers, open risers.
      for (let i = 0; i < n; i++) {
        const top = (i + 1) * rise;
        box(g, stepRun + 0.02, treadT, D / 2 - 0.03, 'stairWood', x0 + stepRun * (i + 0.5), top - treadT, -D / 4);
      }
      for (const z of [-D / 2 + 0.04, -0.045]) {
        sloped(slopedLen, 0.24, 0.055, 'darkWood', (x0 + x1) / 2, landingTop / 2 - 0.14, z, slope);
      }

      // East landing: thin platform on a slim post frame, nothing below it.
      box(g, landingW, 0.07, D - 0.02, 'oak', x1 + landingW / 2, landingTop - 0.07, 0);
      for (const z of [-D / 2 + 0.06, D / 2 - 0.06]) {
        box(g, landingW, 0.18, 0.07, 'darkWood', x1 + landingW / 2, landingTop - 0.25, z);
        box(g, 0.07, landingTop - 0.25, 0.07, 'darkWood', x1 + 0.07, 0, z);
        box(g, 0.07, landingTop - 0.25, 0.07, 'darkWood', W / 2 - 0.07, 0, z);
      }

      // Upper (south) flight: climbs back west from the landing to the first floor.
      for (let i = 0; i < n; i++) {
        const top = landingTop + (i + 1) * rise;
        box(g, stepRun + 0.02, treadT, D / 2 - 0.03, 'stairWood', x1 - stepRun * (i + 0.5), top - treadT, D / 4);
      }
      for (const z of [0.045, D / 2 - 0.04]) {
        sloped(slopedLen, 0.24, 0.055, 'darkWood', (x0 + x1) / 2, landingTop + landingTop / 2 - 0.14, z, -slope);
      }

      // Centre handrail between the flights (z = 0): posts, sloped/level rails, slim balusters.
      box(g, 0.07, railH + 0.12, 0.07, 'darkWood', x0, 0, 0);
      box(g, 0.07, landingTop + railH + 0.12, 0.07, 'darkWood', x1, 0, 0);
      box(g, 0.07, railH + 0.12, 0.07, 'darkWood', x0, H, 0);
      sloped(slopedLen, 0.06, 0.08, 'wood', (x0 + x1) / 2, landingTop / 2 + railH, 0, slope);
      box(g, landingW, 0.06, 0.08, 'wood', x1 + landingW / 2, landingTop + railH - 0.03, 0);
      sloped(slopedLen, 0.06, 0.08, 'wood', (x0 + x1) / 2, landingTop + landingTop / 2 + railH, 0, -slope);

      for (let i = 0; i < n; i++) {
        const lx = x0 + stepRun * (i + 0.5);
        const top = (i + 1) * rise;
        const railY = ((lx - x0) / runLen) * landingTop + railH;
        box(g, 0.025, Math.max(0.05, railY - top - 0.06), 0.025, 'darkWood', lx, top, 0);
        const ux = x1 - stepRun * (i + 0.5);
        const utop = landingTop + (i + 1) * rise;
        const urailY = landingTop + ((x1 - ux) / runLen) * landingTop + railH;
        box(g, 0.025, Math.max(0.05, urailY - utop - 0.06), 0.025, 'darkWood', ux, utop, 0);
      }
      for (const dx of [0.25, 0.55, 0.85]) {
        box(g, 0.025, railH - 0.06, 0.025, 'darkWood', x1 + dx, landingTop, 0);
      }
      return g;
    },
  },

  inverterBattery: {
    type: 'inverterBattery', label: 'Inverter + Battery Stand', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.9, h: 1.55, d: 0.45 },
    build() {
      const g = new THREE.Group();
      // Open steel stand with two batteries on the lower shelf and the inverter above them.
      for (const x of [-0.42, 0.42]) for (const z of [-0.19, 0.19]) {
        box(g, 0.045, 1.5, 0.045, 'darkMetal', x, 0, z);
      }
      for (const y of [0.12, 0.7, 1.46]) box(g, 0.9, 0.04, 0.42, 'steel', 0, y, 0);

      for (const x of [-0.21, 0.21]) {
        box(g, 0.38, 0.5, 0.3, 'darkMetal', x, 0.16, 0);
        box(g, 0.38, 0.06, 0.31, 'wallAccent', x, 0.6, 0);
        box(g, 0.06, 0.05, 0.06, 'terracotta', x - 0.1, 0.66, 0.08);
        box(g, 0.06, 0.05, 0.06, 'screen', x + 0.1, 0.66, 0.08);
      }

      // Inverter unit: body, display, status light, terminal strip and conduit.
      box(g, 0.56, 0.42, 0.26, 'white', -0.1, 0.74, 0);
      box(g, 0.24, 0.13, 0.02, 'screen', -0.2, 1.0, 0.13);
      box(g, 0.05, 0.05, 0.02, 'accent', 0.1, 1.04, 0.135);
      for (const x of [-0.3, 0.1]) box(g, 0.14, 0.06, 0.02, 'wallAccent', x, 0.8, 0.13);
      box(g, 0.035, 0.36, 0.035, 'steel', 0.32, 1.1, -0.05);
      return g;
    },
  },

  planter: {
    type: 'planter', label: 'Planter Box', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.2, h: 0.62, d: 0.45 },
    build() {
      const g = new THREE.Group();
      box(g, 1.2, 0.42, 0.45, 'wood', 0, 0, 0);
      box(g, 1.24, 0.05, 0.49, 'darkWood', 0, 0.4, 0);
      box(g, 1.12, 0.03, 0.37, 'concrete', 0, 0.4, 0);
      for (let i = 0; i < 5; i++) {
        const x = -0.44 + i * 0.22;
        box(g, 0.3, 0.2, 0.28, i % 2 ? 'plant' : 'green', x, 0.43, 0);
        box(g, 0.08, 0.24, 0.08, 'plant', x + 0.05, 0.55, -0.04);
      }
      for (const x of [-0.52, 0.52]) box(g, 0.06, 0.06, 0.4, 'darkWood', x, 0, 0);
      return g;
    },
  },

  pottingBench: {
    type: 'pottingBench', label: 'Potting Bench', category: 'Furniture', mount: 'floor',
    dimensions: { w: 1.3, h: 0.92, d: 0.55 },
    build() {
      const g = new THREE.Group();
      box(g, 1.3, 0.06, 0.55, 'wood', 0, 0.84, 0);
      box(g, 1.2, 0.05, 0.5, 'darkWood', 0, 0.5, 0);
      legs(g, 1.22, 0.47, 0.84, 'wood', 0.05);
      // Pots, seed tray and trowel
      box(g, 0.3, 0.2, 0.3, 'terracotta', -0.4, 0.9, 0);
      box(g, 0.22, 0.16, 0.22, 'terracotta', -0.05, 0.9, 0.04);
      box(g, 0.4, 0.08, 0.3, 'cardboard', 0.4, 0.9, 0);
      box(g, 0.05, 0.04, 0.22, 'steel', 0.12, 0.92, -0.08);
      // Lower shelf pots
      box(g, 0.32, 0.22, 0.3, 'terracotta', -0.35, 0.55, 0);
      box(g, 0.26, 0.2, 0.26, 'steel', 0.3, 0.55, 0);
      return g;
    },
  },

  stoveCounter: {
    type: 'stoveCounter', label: 'Stove Counter (single top)', category: 'Furniture', mount: 'floor',
    dimensions: { w: 3.8, h: 0.92, d: 0.62 },
    build() {
      const g = new THREE.Group();
      // One continuous cabinet run under a single worktop slab.
      box(g, 3.8, 0.84, 0.62, 'white', 0, 0, 0);
      box(g, 3.86, 0.06, 0.66, 'concrete', 0, 0.84, 0);
      // Cabinet doors with handles either side of the oven
      for (const x of [-1.5, -0.8, 0.8, 1.5]) {
        box(g, 0.66, 0.72, 0.02, 'wallAccent', x, 0.06, 0.31);
        box(g, 0.16, 0.025, 0.03, 'darkMetal', x, 0.66, 0.33);
      }
      // Built-in oven in the middle
      box(g, 0.72, 0.78, 0.02, 'darkMetal', 0, 0.05, 0.312);
      box(g, 0.6, 0.04, 0.04, 'steel', 0, 0.7, 0.335);
      box(g, 0.52, 0.3, 0.015, 'screen', 0, 0.24, 0.32);
      // Hob set into the worktop: four burners and four knobs
      box(g, 0.66, 0.012, 0.46, 'darkMetal', 0, 0.9, 0.02);
      for (const x of [-0.17, 0.17]) for (const z of [-0.11, 0.13]) {
        cyl(g, 0.085, 0.012, 'metal', x, 0.912, z);
        cyl(g, 0.045, 0.014, 'darkMetal', x, 0.914, z);
      }
      for (const x of [-0.24, -0.08, 0.08, 0.24]) {
        cyl(g, 0.022, 0.02, 'steel', x, 0.9, 0.28);
      }
      return g;
    },
  },

  washingMachine: {
    type: 'washingMachine', label: 'Washing Machine', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.6, h: 0.85, d: 0.6 },
    build() {
      const g = new THREE.Group();
      box(g, 0.6, 0.85, 0.6, 'white', 0, 0, 0);
      // Disc lying flat against the front face (local +Z), centred at height y.
      const disc = (r, h, color, y, z, segs = 28) => {
        const m = cyl(g, r, h, color, 0, y - h / 2, z, segs);
        m.rotation.x = Math.PI / 2;
        return m;
      };
      // Control strip: display, knob and indicator lights
      box(g, 0.6, 0.1, 0.02, 'wallAccent', 0, 0.73, 0.3);
      box(g, 0.16, 0.05, 0.02, 'screen', -0.15, 0.755, 0.312);
      disc(0.035, 0.03, 'darkMetal', 0.775, 0.31, 20);
      for (const x of [-0.25, -0.21]) box(g, 0.025, 0.02, 0.02, 'accent', x, 0.77, 0.312);
      // Porthole door: dark surround, steel rim and glass
      disc(0.2, 0.03, 'darkMetal', 0.36, 0.305);
      disc(0.155, 0.045, 'steel', 0.36, 0.31);
      disc(0.125, 0.05, 'screen', 0.36, 0.315);
      box(g, 0.045, 0.13, 0.035, 'darkMetal', 0.225, 0.3, 0.315);
      return g;
    },
  },

  laundryBasket: {
    type: 'laundryBasket', label: 'Laundry Basket', category: 'Furniture', mount: 'floor',
    dimensions: { w: 0.5, h: 0.62, d: 0.38 },
    build() {
      const g = new THREE.Group();
      // Wicker basket with woven bands and a rim
      box(g, 0.46, 0.42, 0.34, 'cardboard', 0, 0, 0);
      for (let i = 0; i < 4; i++) box(g, 0.48, 0.02, 0.36, 'wood', 0, 0.03 + i * 0.05, 0);
      box(g, 0.5, 0.04, 0.38, 'wood', 0, 0.4, 0);
      for (const x of [-0.24, 0.24]) box(g, 0.025, 0.045, 0.38, 'darkWood', x, 0.38, 0);
      for (const z of [-0.18, 0.18]) box(g, 0.5, 0.045, 0.025, 'darkWood', 0, 0.38, z);
      // Pile of laundry
      box(g, 0.34, 0.13, 0.24, 'fabric', -0.02, 0.42, 0.01);
      box(g, 0.22, 0.1, 0.2, 'fabricLight', 0.08, 0.47, -0.02);
      box(g, 0.18, 0.08, 0.16, 'fabricWarm', -0.1, 0.5, 0.02);
      return g;
    },
  },
};
