import * as THREE from 'three';

function makeTexture(source) {
  const texture = new THREE.DataTexture(new Uint8Array(source.mip[0].c.buffer), source.size, source.size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const treeVertex = `
attribute vec3 center;
attribute vec2 size;
varying vec2 vUv;
varying float vDistance;
void main() {
  vUv = vec2(uv.x, 1.0 - uv.y);
  vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
  vec3 world = center + right * position.x * size.x + vec3(0., position.y * size.y, 0.);
  vec4 view = viewMatrix * vec4(world, 1.);
  vDistance = length(view.xyz);
  gl_Position = projectionMatrix * view;
  if (distance(cameraPosition, center) > 175.) gl_Position = vec4(2.,2.,2.,1.);
}`;
const treeFragment = `
uniform sampler2D map;
uniform vec3 fogColor;
uniform float evening;
varying vec2 vUv;
varying float vDistance;
void main() {
  vec4 color = texture2D(map, vUv);
  if (color.a < .405) discard;
  color.rgb *= mix(vec3(1.), vec3(.56,.55,.7), evening);
  color.rgb = mix(color.rgb, fogColor, smoothstep(95., 230., vDistance));
  gl_FragColor = vec4(color.rgb, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createThreeResources(model) {
  const textures = model.materials.map(makeTexture);
  const texturesByName = Object.fromEntries(model.materials.map((material,i)=>[material.name,textures[i]]));
  const materials = model.materials.map((source, i) => {
    const metal = ['brass', 'goldLeaf', 'giltTile', 'copper'].includes(source.name);
    if (source.unlit || source.name === 'light') {
      return new THREE.MeshBasicMaterial({ map: textures[i], vertexColors: true, side: THREE.DoubleSide,
        alphaTest: source.leaf ? .405 : 0, toneMapped: source.name !== 'light' });
    }
    return new THREE.MeshStandardMaterial({ map: textures[i], vertexColors: true,
      side: THREE.DoubleSide, roughness: metal ? .48 : .92, metalness: metal ? .15 : 0,
      alphaTest: source.leaf ? .405 : 0 });
  });
  const buckets = new Map(), trees = new Map(), linearColors = new Map();
  let faces = 0, triangles = 0;
  for (const group of model.groups) {
    if (group.interactiveDoor) continue;
    if (group.leaves) {
      const face = model.faces[group.from];
      if (!trees.has(face.mat.id)) trees.set(face.mat.id, []);
      const ys = face.vt.map(v => v.y);
      trees.get(face.mat.id).push({ x: group.x, y: (Math.max(...ys) + Math.min(...ys)) / 2, z: group.z,
        width: group.leaves.w * 2, height: Math.max(...ys) - Math.min(...ys) });
      continue;
    }
    for (let i = group.from; i < group.to; i++) {
      const face = model.faces[i], vertices = face.vt;
      const centerX = vertices.reduce((sum, v) => sum + v.x, 0) / vertices.length;
      const centerZ = vertices.reduce((sum, v) => sum + v.z, 0) / vertices.length;
      const key = `${Math.floor(centerX / 48)},${Math.floor(centerZ / 48)},${face.mat.id}`;
      if (!buckets.has(key)) buckets.set(key, { positions: [], normals: [], colors: [], uvs: [], material: materials[face.mat.id], water: face.mat.name === 'water' });
      const batch = buckets.get(key);
      if (!linearColors.has(face.c)) linearColors.set(face.c, new THREE.Color(face.c).toArray());
      const color = linearColors.get(face.c);
      for (let j = 2; j < vertices.length; j++) {
        // The authored world uses +Z forward. Reflect Z once at the rendering
        // boundary so Three.js cameras and screen-right movement stay correct.
        for (const k of [0, j, j - 1]) {
          const v = vertices[k];
          batch.positions.push(v.x, v.y, -v.z);
          batch.normals.push(face.nx, face.ny, -face.nz);
          batch.colors.push(...color);
          batch.uvs.push(v.u, v.v);
        }
        triangles++;
      }
      faces++;
    }
  }
  const meshes = [];
  for (const [key, batch] of buckets) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(batch.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(batch.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(batch.colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uvs, 2));
    geometry.computeBoundingSphere();
    meshes.push({ key, geometry, material: batch.material, water: batch.water });
  }
  const billboards = [];
  for (const [id, instances] of trees) {
    const plane = new THREE.PlaneGeometry(1, 1);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = plane.index;
    geometry.attributes.position = plane.attributes.position;
    geometry.attributes.uv = plane.attributes.uv;
    geometry.setAttribute('center', new THREE.InstancedBufferAttribute(new Float32Array(instances.flatMap(t => [t.x, t.y, -t.z])), 3));
    geometry.setAttribute('size', new THREE.InstancedBufferAttribute(new Float32Array(instances.flatMap(t => [t.width, t.height])), 2));
    geometry.instanceCount = instances.length;
    const material = new THREE.ShaderMaterial({ uniforms: { map: { value: textures[id] },
      fogColor: { value: new THREE.Color('#8cb1ac') }, evening: { value: 0 } },
      vertexShader: treeVertex, fragmentShader: treeFragment, side: THREE.DoubleSide });
    billboards.push({ key: id, geometry, material });
  }
  const skyTextures = new Map();
  function sky(evening) {
    if (!skyTextures.has(evening)) {
      const source = model.sky(evening);
      const texture = new THREE.DataTexture(source.pixels, source.width, source.height);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.flipY = true;
      texture.magFilter = texture.minFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      skyTextures.set(evening, texture);
    }
    return skyTextures.get(evening);
  }
  const counts = { faces, triangles, batches: meshes.length, trees: [...trees.values()].reduce((sum, list) => sum + list.length, 0) };
  model.releaseSourceGeometry();
  return { meshes, billboards, sky, counts, textures: texturesByName, dispose() {
    meshes.forEach(mesh => mesh.geometry.dispose());
    billboards.forEach(mesh => { mesh.geometry.dispose(); mesh.material.dispose(); });
    materials.forEach(material => material.dispose()); textures.forEach(texture => texture.dispose());
    skyTextures.forEach(texture => texture.dispose());
  } };
}
