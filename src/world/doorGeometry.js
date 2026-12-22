import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function createDoorArtwork(spec, textures) {
  const materials = {
    wood: new THREE.MeshStandardMaterial({ map: textures.wood, color: spec.id==='library'?'#74452b':spec.id==='upper'?'#5d2f20':'#653321', roughness: .73 }),
    recess: new THREE.MeshStandardMaterial({ map: textures.wood, color: '#351b13', roughness: .8 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d6ad58', metalness: .65, roughness: .34 }),
    inlay: new THREE.MeshStandardMaterial({ color: '#9b4b29', roughness: .62 })
  };
  const leaves = [-1, 1].map(side => {
    // Author the carving once, then fit it to each doorway's width and height.
    const width = 1.66, height = 4.08, center = -side * width / 2, thickness=.18;
    const parts = Object.fromEntries(Object.keys(materials).map(key => [key, []]));
    function box(kind, x, y, z, w, h, d, angle = 0) {
      const geometry = new THREE.BoxGeometry(w, h, d);
      geometry.rotateZ(angle); geometry.translate(center + x, y, z); parts[kind].push(geometry);
    }
    function ring(x, y, z, radius, tube) {
      const geometry = new THREE.TorusGeometry(radius, tube, 8, 24);
      geometry.translate(center + x, y, z); parts.gold.push(geometry);
    }
    function petal(x, y, z, angle, scale = 1) {
      const geometry = new THREE.SphereGeometry(1, 8, 5);
      geometry.scale(.032 * scale, .088 * scale, .015);
      geometry.rotateZ(angle); geometry.translate(center + x, y, z); parts.gold.push(geometry);
    }
    box('wood', 0, height / 2, 0, width - .012, height, thickness);
    for (const face of [-1, 1]) {
      const front = face * (thickness / 2 + .028);
      for (const edge of [-1, 1]) {
        box('wood', edge * (width / 2 - .065), height / 2, front, .13, height, .07);
        box('gold', edge * (width / 2 - .027), height / 2, front + face * .045, .027, height - .035, .02);
      }
      for (const y of [.14, 1.4, 2.68, height - .14]) {
        box('inlay', 0, y, front, width - .14, .115, .055);
        for (let i = -5; i <= 5; i++) box('gold', i * .128, y, front + face * .038, .047, .047, .018, Math.PI / 4);
      }
      for (const y of [.77, 2.04, 3.31]) {
        const w = width - .34, h = 1.07;
        box('recess', 0, y, front, w, h, .035);
        for (const edge of [-1, 1]) {
          box('inlay', edge * w / 2, y, front + face * .025, .07, h + .09, .045);
          box('gold', edge * (w / 2 - .025), y, front + face * .053, .018, h, .017);
          box('inlay', 0, y + edge * h / 2, front + face * .025, w + .07, .07, .045);
          box('gold', 0, y + edge * (h / 2 - .025), front + face * .053, w, .018, .017);
        }
        ring(0, y, front + face * .06, .22, .012);
        ring(0, y, front + face * .065, .105, .014);
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          petal(.145 * Math.sin(a), y + .145 * Math.cos(a), front + face * .07, -a);
        }
        for (const x of [-.49, .49]) for (const dy of [-.40, .40]) box('gold', x, y + dy, front + face * .06, .047, .047, .024, Math.PI / 4);
      }
      // Raised hinge plates, a centre meeting strip and a bronze ring handle.
      for (const y of [.43, 2.04, height - .43]) {
        const x = side * (width / 2 - .105);
        box('gold', x, y, front + face * .045, .125, .27, .025);
        for (const dy of [-.09, .09]) box('recess', x, y + dy, front + face * .062, .027, .027, .015);
      }
      const handle = -side * (width / 2 - .19);
      box('gold', handle, 2.13, front + face * .06, .125, .21, .028);
      ring(handle, 1.99, front + face * .135, .10, .022);
    }
    const meshes = Object.entries(parts).map(([name, geometries]) => {
      const geometry = mergeGeometries(geometries, false);
      geometry.scale((spec.width/2)/width,spec.height/height,spec.thickness/thickness);
      geometry.computeBoundingSphere(); geometries.forEach(item => item.dispose());
      return { name, geometry, material: materials[name] };
    });
    return { side, meshes };
  });
  return { leaves, dispose() {
    leaves.forEach(leaf => leaf.meshes.forEach(mesh => mesh.geometry.dispose()));
    Object.values(materials).forEach(material => material.dispose());
  } };
}
