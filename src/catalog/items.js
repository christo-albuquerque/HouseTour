import * as THREE from 'three';
import { box, cyl, legs } from './helpers.js';
import { mat } from '../core/materials.js';

/** Decorative items and loose objects. */

export const items = {
  rug: {
    type: 'rug', label: 'Rug', category: 'Item', mount: 'floor', solid: false,
    dimensions: { w: 2.2, h: 0.02, d: 1.5 },
    build() {
      const g = new THREE.Group();
      box(g, 2.2, 0.014, 1.5, 'rug', 0, 0.005, 0, { castShadow: false });
      box(g, 2.0, 0.002, 1.3, 'wallAccent', 0, 0.02, 0, { castShadow: false });
      return g;
    },
  },

  floorLamp: {
    type: 'floorLamp', label: 'Floor Lamp', category: 'Item', mount: 'floor',
    dimensions: { w: 0.36, h: 1.55, d: 0.36 },
    build() {
      const g = new THREE.Group();
      cyl(g, 0.14, 0.03, 'darkMetal', 0, 0, 0);
      cyl(g, 0.015, 1.35, 'darkMetal', 0, 0.03, 0);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.18, 0.24, 20, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xf7edd9, roughness: 0.85, side: THREE.DoubleSide })
      );
      shade.position.set(0, 1.43, 0);
      g.add(shade);
      return g;
    },
  },

  plant: {
    type: 'plant', label: 'Plant', category: 'Item', mount: 'floor',
    dimensions: { w: 0.45, h: 1.15, d: 0.45 },
    build() {
      const g = new THREE.Group();
      cyl(g, 0.17, 0.32, 'terracotta', 0, 0, 0);
      cyl(g, 0.03, 0.55, 'wood', 0, 0.3, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5f8c5a, roughness: 0.9 }));
        leaf.scale.set(0.7, 0.35, 1.5);
        leaf.position.set(Math.cos(a) * 0.14, 0.78 + (i % 2) * 0.12, Math.sin(a) * 0.14);
        leaf.rotation.set(0.25, -a, 0);
        g.add(leaf);
      }
      return g;
    },
  },

  tv: {
    type: 'tv', label: 'TV', category: 'Item', mount: 'floor',
    dimensions: { w: 1.3, h: 0.85, d: 0.35 },
    build() {
      const g = new THREE.Group();
      box(g, 0.6, 0.04, 0.32, 'darkWood', 0, 0, 0);
      box(g, 1.3, 0.72, 0.05, 'darkMetal', 0, 0.12, 0);
      box(g, 1.22, 0.64, 0.01, 'screen', 0, 0.16, 0.03);
      return g;
    },
  },

  wallArt: {
    type: 'wallArt', label: 'Wall Art', category: 'Item', mount: 'wall',
    dimensions: { w: 0.8, h: 0.6, d: 0.04 },
    defaultElevation: 1.4,
    build(p) {
      const g = new THREE.Group();
      const sub = new THREE.Group();
      sub.position.set(0, p.elevation ?? this.defaultElevation, 0.085);
      box(sub, 0.8, 0.6, 0.03, 'wood', 0, -0.3, 0);
      box(sub, 0.72, 0.52, 0.032, 'white', 0, -0.26, 0.005);
      box(sub, 0.34, 0.28, 0.005, 'accent', -0.12, -0.14, 0.022);
      box(sub, 0.22, 0.2, 0.005, 'terracotta', 0.14, -0.15, 0.022);
      g.add(sub);
      return g;
    },
  },

  ceilingLight: {
    type: 'ceilingLight', label: 'Pendant Light', category: 'Item', mount: 'floor', solid: false,
    dimensions: { w: 0.4, h: 2.2, d: 0.4 },
    build() {
      const g = new THREE.Group();
      cyl(g, 0.008, 0.45, 'darkMetal', 0, 1.75, 0);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.2, 20, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xf2e7d2, roughness: 0.7, side: THREE.DoubleSide })
      );
      shade.position.set(0, 1.6, 0);
      g.add(shade);
      return g;
    },
  },

  diningChairSet: {
    type: 'diningChairSet', label: 'Side Table', category: 'Item', mount: 'floor',
    dimensions: { w: 0.5, h: 0.5, d: 0.5 },
    build() {
      const g = new THREE.Group();
      cyl(g, 0.25, 0.04, 'wood', 0, 0.46, 0, 24);
      cyl(g, 0.03, 0.46, 'darkMetal', 0, 0, 0);
      cyl(g, 0.15, 0.02, 'darkMetal', 0, 0, 0);
      return g;
    },
  },

  wallLamp: {
    type: 'wallLamp', label: 'Wall Lamp', category: 'Item', mount: 'wall',
    dimensions: { w: 0.24, h: 0.34, d: 0.22 },
    defaultElevation: 1.85,
    build(p) {
      const g = new THREE.Group();
      const sub = new THREE.Group();
      // Local frame: +X along the wall, +Y up, +Z into the room, origin at floor level.
      sub.position.set(0, p.elevation ?? this.defaultElevation, 0.072);
      // Wall plate, arm and shade collar
      box(sub, 0.12, 0.16, 0.025, 'darkMetal', 0, -0.08, 0.012);
      box(sub, 0.04, 0.04, 0.1, 'brass', 0, -0.01, 0.06);
      cyl(sub, 0.02, 0.06, 'brass', 0, 0.03, 0.11, 12);
      // Fabric shade (open cone) with a warm glowing bulb inside
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.12, 0.17, 18, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xf6ecd9, roughness: 0.85, side: THREE.DoubleSide })
      );
      shade.position.set(0, 0.11, 0.11);
      shade.castShadow = true;
      sub.add(shade);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 10),
        mat(0xfff2cc, { emissive: 0xffdf9e, emissiveIntensity: 0.9, roughness: 0.4 })
      );
      bulb.position.set(0, 0.08, 0.11);
      sub.add(bulb);
      g.add(sub);
      return g;
    },
  },
};
