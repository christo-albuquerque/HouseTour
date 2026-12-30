import * as THREE from 'three';
import { mat, glassMat } from '../core/materials.js';

/** Add a box whose `y` is the bottom edge, in local group space. */
export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    typeof color === 'number' || typeof color === 'string' ? mat(color, opts.matOpts) : color
  );
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function cyl(parent, radius, h, color, x = 0, y = 0, z = 0, segs = 16) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, h, segs),
    typeof color === 'number' || typeof color === 'string' ? mat(color) : color
  );
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function glass(parent, w, h, d, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassMat());
  mesh.position.set(x, y + h / 2, z);
  parent.add(mesh);
  return mesh;
}

/** Simple 4-leg table / chair helper. */
export function legs(parent, w, d, height, color, thickness = 0.05) {
  const ox = w / 2 - thickness / 2;
  const oz = d / 2 - thickness / 2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(parent, thickness, height, thickness, color, sx * ox, 0, sz * oz);
    }
  }
}
