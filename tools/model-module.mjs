// Compile the existing procedural authorship files into one isolated ES module.
// Only geometry/material builders are included: no legacy renderer, DOM UI,
// animation loop, eval, iframe, or classic script tags run in the React app.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const modelFiles = ['paint.js', 'engine.js', 'world.js', 'precincts.js', 'heritage.js', 'guide.js', 'continuous.js', 'walk.js'];
export function createModelModule(root) {
  const read = name => readFileSync(resolve(root, name), 'utf8');
  const before = (source, marker) => {
    const index = source.indexOf(marker);
    if (index < 0) throw new Error('Model extraction marker missing: ' + marker);
    return source.slice(0, index);
  };
  const between = (source, start, end) => before(source.slice(source.indexOf(start)), end);
  const guide = read('guide.js');
  const walk = read('walk.js');
  const primitives = before(read('engine.js'), 'function makeShadow()')
    .replace('sm=2048', 'sm=1');
  const campus = before(read('continuous.js'), 'function updateCampusPoint()');
  const localFloor = walk.split('\n').find(line => line.startsWith('const localTerrain='));
  if (!localFloor) throw new Error('Local terrain function missing');
  const parts = [
    read('paint.js'), primitives, read('world.js'), read('precincts.js'), read('heritage.js'),
    between(guide, 'const icons=', 'document.querySelectorAll'),
    between(guide, 'const copy=', 'let lang='),
    campus, localFloor, between(walk, 'function localValid(', 'let portal=false;')
  ];
  return `export function createTempleModel(report = () => {}) {
    const $ = () => ({ hidden: false });
    let device = null, dirty = false;
    const itinerary = [];
    function makeShadow() {} // Lighting and shadows belong to Three.js.
    ${parts.join('\n')}
    report('textures', 18); makePaint();
    report('buildings', 38); world();
    report('campus', 55); buildCampus();
    const skyCache = new Map();
    function sky(evening) {
      if (!skyCache.has(evening)) {
        const source = new Uint8Array(paintSky(evening).buffer);
        const width = 2048, height = 1024, pixels = new Uint8Array(width * height * 4);
        for (let y = 0; y < height; y++) {
          const sourceY = Math.max(0, Math.min(1023, Math.round(870 - (Math.PI / 2 - y * Math.PI / height) * 605)));
          for (let x = 0; x < width; x++) {
            const from = (sourceY * skyW + x * 2) * 4, to = (y * width + x) * 4;
            pixels[to] = source[from]; pixels[to + 1] = source[from + 1]; pixels[to + 2] = source[from + 2]; pixels[to + 3] = 255;
          }
        }
        skyCache.set(evening, { pixels, width, height });
      }
      return skyCache.get(evening);
    }
    return {
      faces: FACES, groups, materials: tex, lights, sites, regions: campusRegions,
      roads: campusRoads, bounds: campusBounds, libraryAccess, canopyAccess, canopyDoor: canopyDoorSpec, mainDoor: templeMainDoor, libraryDoor: libraryDoorSpec, upperDoor: upperDoorSpec, copy, iconPaths: icons,
      valid: campusValid, terrain: campusTerrain, sky,
      nearest(position) {
        const region = regionAt(position.x, position.z);
        if (region?.key === 'lower') return position.z - region.z < -2 ? 6 : position.z - region.z < 7.89 ? 7 : 8;
        if (region?.key === 'upper') return position.z - region.z < 0 ? 9 : 10;
        let nearest = 0, best = Infinity;
        for (let i = 0; i < sites.length; i++) {
          if (region && zone[i] !== region.key) continue;
          const distance = Math.hypot(position.x - sites[i].view[0], position.z - sites[i].view[2]);
          if (distance < best) { best = distance; nearest = i; }
        }
        return nearest;
      },
      regionAt,
      releaseSourceGeometry() {
        FACES = []; groups = []; tex.length = 0;
        for (const key of Object.keys(byName)) delete byName[key];
        this.faces = []; this.groups = [];
      }
    };
  }`;
}
