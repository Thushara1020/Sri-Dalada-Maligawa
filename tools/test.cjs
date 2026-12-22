// Headless geometry and navigation tests. Only built-in Node modules are needed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { strict: assert } = require('node:assert');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('legacy.html');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(match => match[1]);
assert.equal(files.length, 9);
const noop = () => {};
const mockElement = () => ({
  firstElementChild: { style: {} }, style: {}, setAttribute: noop, addEventListener: noop,
  classList: { toggle: noop, add: noop }, getContext: () => ({})
});
const context = vm.createContext({
  console, assert, matchMedia: () => ({ matches: false }), addEventListener: noop,
  setTimeout: noop, clearTimeout: noop, devicePixelRatio: 1,
  document: {
    getElementById: mockElement, querySelectorAll: () => [], documentElement: {},
    addEventListener: noop, fullscreenEnabled: true
  }
});

// Run the same script order as the browser, without starting the animation loop.
for (const file of files) {
  const source = read(file);
  new vm.Script(source, { filename: file });
  const end = file === 'walk.js' ? source.lastIndexOf('init().catch') : source.length;
  assert(end > 0, 'Check the application entry point in ' + file);
  vm.runInContext(source.slice(0, end), context, { filename: file });
}

function checks() {
  // One pixel per material suffices for collision, mesh and route checks.
  const materials = [
    'giltTile', 'eleSkin', 'eleDapple', 'checker', 'copper', 'queenTiles', 'nameRaja',
    'lotus', 'lac', 'blueInlay', 'sand', 'drape', 'goldLeaf', 'procession', 'tileHall',
    'floorboards', 'cloth', 'book', 'mandala', 'incense', 'parchment', 'halo', 'display0',
    'display1', 'label0', 'label1', 'label2', 'label3', 'label4', 'label5', 'plain',
    'stone', 'lime', 'lawn', 'paving', 'trim', 'light', 'brass', 'water', 'wood',
    'tiles', 'plant', 'flowers', 'crown0', 'crown1', 'crown2', 'crown3', 'crown4', 'palm', 'librarySign', 'canopySign'
  ];
  for (const name of materials) {
    const mip = [{ c: new Uint32Array([0xffffffff]), n: 1, m: 0, shift: 0 }];
    byName[name] = { name, id: tex.length, size: 1, scale: 1, mip };
    tex.push(byName[name]);
  }
  prepared = true;
  world();
  assert.equal(sites.length, 25);
  assert.equal(zone.length, sites.length);
  for (const [width, height] of [[1366, 820], [375, 812]]) {
    screenW = width;
    screenH = height;
    for (const [index, site] of sites.entries()) {
      setAngle(index);
      assert(valid(pos.x, pos.z), 'Blocked entry at ' + site.name[0]);
      for (const pair of [site.name, site.story]) {
        assert(pair.length === 2 && pair.every(s => s.trim().length > 0), 'Missing translation');
      }
      assert(FACES.length > 0);
      for (const face of FACES) for (const v of face.vt) {
        assert([v.x, v.y, v.z, v.u, v.v].every(Number.isFinite), 'Invalid geometry');
      }
    }
    console.log('All 25 entrances, meshes and bilingual descriptions passed at width', width);

    const route = width > 800 ? itinerary : extraRoute;
    assert.equal(new Set(route.map(row => row[0])).size, width > 800 ? 25 : 10);
    setAngle(route[0][0]);
    path = route;
    following = true;
    routeT = routeId = 0;
    let steps = 0;
    while (following && ++steps < 25000) {
      auto(0.02);
      assert(valid(pos.x, pos.z), 'Obstruction at route step ' + routeId);
      assert(Number.isFinite(pos.y + pos.f));
    }
    assert(!following && spot === sites.length - 1, 'Guided walk did not finish');
    console.log('Guided walk passed in', steps / 50, 'simulated seconds.');

    setAngle(18);
    pos.x = 0;
    walk(0, 25);
    assert(pos.z > 11.56 && pos.y > 2.61, 'Palace stairs');
    setAngle(19);
    walk(12.032 - pos.x, 0);
    walk(0, 6.907 - pos.z);
    walk(-6.1, 0);
    assert(pos.x < 6.33 && pos.y > 2.16, 'Ulpange pool entrance');
    setAngle(22);
    walk(0, 19.448);
    assert(pos.z > 4 && pos.y > 3.22, 'Vishnu stairs');
    setAngle(23);
    pos.x = 0;
    walk(0, 20);
    assert(pos.z > 6, 'Kataragama gate');
  }
  console.log('All tests passed.');
}

vm.runInContext('(' + checks.toString() + ')()', context, { filename: 'route-checks.js' });

function campusChecks(){
 buildCampus();
 console.log('Shared campus:',campusRegions.length,'regions,',FACES.length,'faces.');
 assert(continuousReady);
 for(let i=0;i<sites.length;i++){
  setAngle(i);
  assert(valid(pos.x,pos.z),'Shared-map viewpoint blocked: '+sites[i].name[0]);
 }
 for(const r of campusRegions){
  if(r.key==='grounds'||r.key==='upper'||r.key==='library'||r.key==='canopy')continue;
  const view=sites[zone.indexOf(r.key)].view;
  pos.x=r.x+r.entryX;pos.z=r.z-34;
  walk(view[0]-pos.x,view[2]-pos.z);
  assert(hypot(pos.x-view[0],pos.z-view[2])<.01,'Cannot enter '+r.key+' on foot: '+JSON.stringify({x:pos.x,z:pos.z,view}));
 }
 // Enter the pictured main door on foot, then visit 07, 08 and 09 in order.
 setAngle(0);pos.x=0;pos.z=-.5;high=false;eye=1.74;
 const entryScene=FACES,stops=[];
 for(const z of [3.65,10.36,17.5,sites[6].view[2],sites[7].view[2],sites[8].view[2]]){
  walk(0,z-pos.z);
  assert(abs(pos.z-z)<.01,'Main-door route blocked at '+pos.z+' before '+z);
  if(z>=sites[6].view[2])stops.push(spot);
  assert(Number.isFinite(pos.y)&&pos.y>2.8,'Temple floor elevation');
 }
 assert.deepEqual(stops,[6,7,8],'The main door does not lead to 07 → 08 → 09');
 walk(0,17.5-pos.z);
 assert(abs(pos.z-17.5)<.01&&spot<6,'Cannot leave through the main door');
 assert.equal(FACES,entryScene,'The entrance replaced the scene');
 console.log('Main door → 07 → 08 → 09 and return passed without scene changes.');
 // Climb the pictured right-hand stairs and pass through the landing doorway.
 setAngle(8);high=false;eye=1.74;
 const stairsScene=FACES,stairsRoute=[[pos.x,39.8],[4.16,39.8],[4.16,46.9],[4.16,48.8],[sites[9].view[0],sites[9].view[2]],[sites[10].view[0],sites[10].view[2]]];
 for(const [x,z] of stairsRoute){
  walk(x-pos.x,z-pos.z);
  assert(hypot(pos.x-x,pos.z-z)<.01,'Stair doorway route blocked before '+JSON.stringify({x,z,actual:{x:pos.x,z:pos.z},height:terrain(pos.x,pos.z)}));
 }
 assert(spot===10&&area==='upper'&&pos.y>4.8,'Upper shrine not reached');
 for(const [x,z] of stairsRoute.slice(0,-1).reverse()){
  walk(x-pos.x,z-pos.z);
  assert(hypot(pos.x-x,pos.z-z)<.01,'Cannot descend the temple stairs');
 }
 assert(spot===8&&pos.y<3.0,'Cannot return to Palle Malaya');
 assert.equal(FACES,stairsScene,'Stair doorway replaced the scene');
 console.log('Palle Malaya stairs → upper antechamber → sacred chamber and return passed.');
 // Leave the pictured Hevisi side railing and climb directly into stop 12.
 setAngle(7);pos.x=0;pos.z=libraryAccess.z;high=false;eye=1.74;
 const libraryScene=FACES;
 let previousHeight=terrain(pos.x,pos.z);
 for(const x of [8.7,10.1,12.5,15.5,sites[11].view[0],18.7]){
  walk(x-pos.x,0);
  assert(abs(pos.x-x)<.01,'Library stairs blocked at '+pos.x+' before '+x);
  const height=terrain(pos.x,pos.z);assert(height>=previousHeight-.03,'Library stairs descend unexpectedly');previousHeight=height;
 }
 assert(spot===11&&area==='library','Library entrance does not reach stop 12');
 assert(abs(terrain(pos.x,pos.z)-libraryAccess.floor)<.03,'Library floor is not at the top of the stairs');
 walk(0,2.4);walk(21-pos.x,0);
 assert(abs(pos.x-21)<.01,'Cannot walk around the manuscript table');
 walk(18.7-pos.x,0);walk(0,libraryAccess.z-pos.z);walk(8.7-pos.x,0);
 assert(abs(pos.x-8.7)<.01&&area==='lower'&&spot===7,'Cannot return from library to Hevisi hall');
 assert.equal(FACES,libraryScene,'Library stairs replaced the shared scene');
 console.log('Hevisi side stairs → stop 12 library, table and return passed.');
 // The opposite Hevisi railing now opens to stop 16 on the same map.
 setAngle(7);pos.x=0;pos.z=canopyAccess.z;high=false;eye=1.74;
 const canopyScene=FACES;
 for(const x of [-8.7,-10.1,-13,-17.9,-19.5,-23]){
  walk(x-pos.x,0);
  assert(abs(pos.x-x)<.01,'Canopy stairs blocked at '+pos.x+' before '+x);
 }
 assert(spot===15&&area==='canopy','Canopy stairs do not reach stop 16');
 assert(abs(terrain(pos.x,pos.z)-canopyAccess.floor)<.03,'Canopy terrace height');
 const canopyView=sites[15].view;
 walk(canopyView[0]-pos.x,canopyView[2]-pos.z);
 assert(hypot(pos.x-canopyView[0],pos.z-canopyView[2])<.01,'Cannot explore canopy viewpoint');
 walk(-23-pos.x,canopyAccess.z-pos.z);walk(-8.7-pos.x,0);
 assert(abs(pos.x+8.7)<.01&&spot===7,'Cannot descend canopy stairs');
 assert.equal(FACES,canopyScene,'Canopy stairs replaced the scene');
 console.log('West Hevisi stairs → stop 16 Golden Canopy and return passed.');
 // These journeys deliberately cross grass between the decorative roads.
 setAngle(0);const geometry=FACES;
 for(const [x,z] of [[-60,-15],[-60,45],[-140,45],[-140,135],[-230,135],[-230,225],[-140,225],[-140,315],[-60,315]]){
  assert(valid(x,z),'Open ground is blocked at '+x+','+z);
 }
 pos.x=-60;pos.z=-15;
 for(const [dx,dz] of [[0,60],[-80,0],[0,90],[-90,0],[0,90],[90,0],[0,90],[80,0]]){
  const x=pos.x+dx,z=pos.z+dz;
  walk(dx,dz);
  assert(hypot(pos.x-x,pos.z-z)<.01,'Cannot walk across open ground');
 }
 assert.equal(FACES,geometry,'Free walking replaced the shared scene');
 const before={...pos};jump(16);startWalk(16);
 assert.equal(pos.x,before.x,'Place shortcut moved the visitor');
 assert.equal(pos.z,before.z,'Place shortcut moved the visitor');
 assert(!following,'Place shortcut started automatic walking');
 assert(!valid(campusBounds.left-1,0),'World boundary is not enforced');
 // A synthetic wall verifies physical collision independently of the model.
 const bucket=campusBucket(pos.x,pos.z),saved=campusCollision.get(bucket);
 campusCollision.set(bucket,[{a:{x:pos.x,z:pos.z-1},b:{x:pos.x,z:pos.z+1},dx:0,dz:2,length:4,bottom:0,top:3}]);
 assert(!valid(pos.x,pos.z),'Wall collision is not enforced');
 if(saved)campusCollision.set(bucket,saved);else campusCollision.delete(bucket);
 console.log('Free walking across the grounds, scene continuity and wall collision passed.');
}
vm.runInContext('('+campusChecks.toString()+')()',context,{filename:'campus-checks.js'});
