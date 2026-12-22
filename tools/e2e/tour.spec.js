import { test, expect } from '@playwright/test';

async function load(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/?lang=en&debug=1');
  await page.waitForFunction(() => window.__TEMPLE__?.ready, { timeout: 100000 });
  await expect(page.locator('#loading')).toHaveCount(0);
  return errors;
}

test('renders the original campus in React Three Fiber and supports manual controls', async ({ page }, info) => {
  const errors = await load(page);
  await expect(page.locator('canvas[data-engine="react-three-fiber"]')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(await page.evaluate(() => window.__TEMPLE__.counts.faces)).toBeGreaterThan(150000);
  await page.screenshot({ path: info.outputPath('entrance.png') });
  await page.evaluate(() => { const { player } = window.__TEMPLE__; player.setPose({ x: -60, z: 37, yaw: 0, pitch: .1 }); });
  await page.keyboard.down('w'); await page.waitForTimeout(1100); await page.keyboard.up('w');
  expect(await page.evaluate(() => window.__TEMPLE__.player.z)).toBeGreaterThan(39);
  const before = await page.evaluate(() => { const { x, z, yaw } = window.__TEMPLE__.player; return { x, z, yaw }; });
  await page.click('#map');
  await expect(page.getByRole('dialog')).toBeVisible();
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: /17.*Raja Tusker/ }).scrollIntoViewIfNeeded();
  }
  await page.getByRole('button', { name: /17.*Raja Tusker/ }).click();
  await expect(page.locator('#dialogTitle')).toHaveText('Raja Tusker Museum');
  expect(await page.evaluate(() => { const { x, z, yaw } = window.__TEMPLE__.player; return { x, z, yaw }; })).toEqual(before);
  await page.click('#close');
  await page.click('#language'); await expect(page.locator('html')).toHaveAttribute('lang', 'si');
  await page.click('#language'); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  if (info.project.name === 'mobile') {
    const pad = await page.locator('#touchPad').boundingBox();
    await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
    await page.mouse.down(); await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2 - 28);
    await page.waitForTimeout(600); await page.mouse.up();
    expect(await page.evaluate(() => window.__TEMPLE__.player.z)).toBeGreaterThan(before.z);
  } else {
    const yaw = await page.evaluate(() => window.__TEMPLE__.player.yaw);
    await page.mouse.move(680, 400); await page.mouse.down(); await page.mouse.move(790, 420, { steps: 4 }); await page.mouse.up();
    expect(await page.evaluate(() => window.__TEMPLE__.player.yaw)).not.toBe(yaw);
  }
  await page.click('#time');
  await expect(page.locator('#time')).toHaveAttribute('aria-label', 'Switch to daylight');
  await page.screenshot({ path: info.outputPath('walking.png') });
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(info.project.use.viewport.width);
  expect(errors).toEqual([]);
});

test('main doorway and stairs retain their connected rooms without replacing the scene', async ({ page }, info) => {
  const errors = await load(page);
  await page.evaluate(() => window.__TEMPLE__.player.setPose({ x: 0, z: 14, yaw: 0, pitch: -.09 }));
  await page.getByRole('button', { name: 'Open temple door' }).click();
  await page.waitForFunction(() => window.__TEMPLE__.player.mainDoor.progress === 1);
  const journey = await page.evaluate(() => {
    const { player, model, scene } = window.__TEMPLE__;
    const original = scene.uuid, visited = [];
    player.reducedMotion = true; player.setPose({ x: 0, z: -.5, yaw: 0, pitch: .08 });
    const checkpoints = [3.65, 10.36, 17.5, model.sites[6].view[2], model.sites[7].view[2], model.sites[8].view[2]];
    for (const z of checkpoints) { player.move(0, z - player.z); visited.push({ expected: z, actual: player.z, place: model.nearest(player) }); }
    const stairs = [[0, 39.8], [4.16, 39.8], [4.16, 46.9]];
    const upper = [];
    for (const [x, z] of stairs) { player.move(x - player.x, z - player.z); upper.push({ x: player.x, z: player.z, expectedX: x, expectedZ: z, place: model.nearest(player) }); }
    return { visited, upper, original, current: scene.uuid, height: player.y };
  });
  for (const stop of journey.visited) expect(Math.abs(stop.actual - stop.expected)).toBeLessThan(.01);
  expect(journey.visited.slice(-3).map(stop => stop.place)).toEqual([6, 7, 8]);
  for (const stop of journey.upper) expect(Math.hypot(stop.x - stop.expectedX, stop.z - stop.expectedZ)).toBeLessThan(.01);
  await page.getByRole('button',{name:'Open upper door'}).click();
  await page.waitForFunction(()=>window.__TEMPLE__.player.upperDoor.progress===1,{timeout:10000});
  const upper=await page.evaluate(()=>{
    const {player,model,scene}=window.__TEMPLE__,stops=[];
    for(const z of [48.8,model.sites[9].view[2],model.sites[10].view[2]]){
      player.move(0,z-player.z);stops.push({z:player.z,expected:z,place:model.nearest(player)});
    }
    return {stops,scene:scene.uuid,height:player.y};
  });
  for(const stop of upper.stops)expect(Math.abs(stop.z-stop.expected)).toBeLessThan(.01);
  expect(upper.stops.slice(-2).map(stop=>stop.place)).toEqual([9,10]);
  expect(upper.scene).toBe(journey.original);expect(upper.height).toBeGreaterThan(4.8);
  expect(journey.current).toBe(journey.original);
  await expect(page.locator('#placeName')).toHaveText('Sacred chamber');
  await page.screenshot({ path: info.outputPath('sacred-chamber.png') });
  const back = await page.evaluate(() => {
    const { player, model } = window.__TEMPLE__;
    player.move(0, 39.8 - player.z); player.move(-4.16, 0); player.move(0, 17.5 - player.z);
    return { x: player.x, z: player.z, place: model.nearest(player) };
  });
  expect(Math.abs(back.z - 17.5)).toBeLessThan(.01); expect(back.place).toBeLessThan(6);
  expect(errors).toEqual([]);
});

test('carved temple door opens on a click or tap and blocks walking while closed', async ({ page }, info) => {
  const errors = await load(page);
  await page.evaluate(() => {
    const { player } = window.__TEMPLE__;
    player.reducedMotion = false; player.clear();
    player.setPose({ x: 0, z: 13.8, yaw: 0, pitch: -.09 });
  });
  await expect(page.getByRole('button', { name: 'Open temple door' })).toBeVisible();
  const collision = await page.evaluate(() => {
    const { player } = window.__TEMPLE__;
    player.move(0, 7); const stoppedAt = player.z;
    player.setPose({ x: 0, z: 13.8, yaw: 0, pitch: -.09 });
    return stoppedAt;
  });
  expect(collision).toBeLessThan(18);
  await page.waitForTimeout(120);
  await page.screenshot({ path: info.outputPath('carved-door-closed.png') });
  async function doorPoint() {
    return page.evaluate(() => {
      const { player, camera } = window.__TEMPLE__;
      const point = camera.position.clone().set(.6, 3, -player.mainDoor.spec.z + .14).project(camera);
      return { x: (point.x + 1) * innerWidth / 2, y: (1 - point.y) * innerHeight / 2 };
    });
  }
  // Looking around from the door must not be interpreted as clicking it.
  const drag = await doorPoint();
  await page.mouse.move(drag.x, drag.y); await page.mouse.down();
  await page.mouse.move(drag.x + 65, drag.y + 15, { steps: 5 }); await page.mouse.up();
  expect(await page.evaluate(() => window.__TEMPLE__.player.mainDoor.target)).toBe(0);
  await page.evaluate(() => window.__TEMPLE__.player.setPose({ yaw: 0, pitch: -.09 }));
  await page.waitForTimeout(100);
  const point = await doorPoint();
  if (info.project.name === 'mobile') await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
  await expect.poll(() => page.evaluate(() => window.__TEMPLE__.player.mainDoor.target)).toBe(1);
  await page.waitForTimeout(180);
  const progress = await page.evaluate(() => window.__TEMPLE__.player.mainDoor.progress);
  expect(progress).toBeGreaterThan(0); expect(progress).toBeLessThan(1);
  await page.waitForFunction(() => window.__TEMPLE__.player.mainDoor.progress === 1);
  await page.screenshot({ path: info.outputPath('carved-door-open.png') });
  const entered = await page.evaluate(() => {
    const { player, model } = window.__TEMPLE__;
    player.move(0, model.sites[6].view[2] - player.z);
    return { z: player.z, place: model.nearest(player), expected: model.sites[6].view[2] };
  });
  expect(Math.abs(entered.z - entered.expected)).toBeLessThan(.01); expect(entered.place).toBe(6);
  await page.getByRole('button', { name: 'Close temple door' }).click();
  await page.waitForFunction(() => window.__TEMPLE__.player.mainDoor.progress === 0);
  const stopped = await page.evaluate(() => { const { player } = window.__TEMPLE__; player.move(0, -5); return player.z; });
  expect(stopped).toBeGreaterThan(await page.evaluate(() => window.__TEMPLE__.player.mainDoor.spec.z));
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.__TEMPLE__.player.mainDoor.progress === 1);
  const returned = await page.evaluate(() => { const { player } = window.__TEMPLE__; player.move(0, 15.5 - player.z); return player.z; });
  expect(Math.abs(returned - 15.5)).toBeLessThan(.01);
  expect(errors).toEqual([]);
});

test('the pictured Hevisi side staircase reaches a clickable library door and returns', async ({ page }, info) => {
  const errors = await load(page);
  const original = await page.evaluate(() => {
    const { player, model, scene } = window.__TEMPLE__;
    player.clear(); player.reducedMotion = false;
    player.setPose({ x: 8.7, z: model.libraryAccess.z, yaw: Math.PI / 2, pitch: -.1 });
    return scene.uuid;
  });
  await expect(page.locator('#placeName')).toHaveText('Hevisi Mandapaya');
  await page.screenshot({ path: info.outputPath('library-staircase.png') });
  async function forwardUntil(x) {
    if (info.project.name === 'mobile') {
      const pad = await page.locator('#touchPad').boundingBox();
      await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
      await page.mouse.down(); await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2 - 32);
    } else await page.keyboard.down('w');
    await expect.poll(() => page.evaluate(() => window.__TEMPLE__.player.x), { timeout: 15000 }).toBeGreaterThan(x);
    if (info.project.name === 'mobile') await page.mouse.up(); else await page.keyboard.up('w');
  }
  await forwardUntil(15.35);
  await expect(page.getByRole('button', { name: 'Open library door' })).toBeVisible();
  const blocked = await page.evaluate(() => {
    const { player } = window.__TEMPLE__;
    player.move(3,0);const stopped=player.x;
    player.setPose({x:14.2,yaw:Math.PI/2,pitch:0});
    return {stopped,doorX:player.libraryDoor.spec.x};
  });
  expect(blocked.stopped).toBeLessThan(blocked.doorX);
  await page.waitForTimeout(150);
  await page.screenshot({ path: info.outputPath('library-door-closed.png') });
  const point=await page.evaluate(()=>{
    const {player,camera}=window.__TEMPLE__,spec=player.libraryDoor.spec;
    const u=.24,v=-.12,c=Math.cos(spec.rotation),s=Math.sin(spec.rotation);
    const p=camera.position.clone().set(spec.x+u*c-v*s,spec.base+spec.height*.52,-(spec.z+u*s+v*c)).project(camera);
    return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};
  });
  if(info.project.name==='mobile')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
  await expect.poll(()=>page.evaluate(()=>window.__TEMPLE__.player.libraryDoor.target)).toBe(1);
  await page.waitForTimeout(180);
  const partial=await page.evaluate(()=>window.__TEMPLE__.player.libraryDoor.progress);
  expect(partial).toBeGreaterThan(0);expect(partial).toBeLessThan(1);
  await page.waitForFunction(()=>window.__TEMPLE__.player.libraryDoor.progress===1,{timeout:10000});
  await page.screenshot({ path: info.outputPath('library-door-open.png') });
  await forwardUntil(17.9);
  await expect(page.locator('#placeName')).toHaveText('Pattirippuwa library');
  const arrival = await page.evaluate(() => {
    const { player, model, scene } = window.__TEMPLE__;
    return { place: model.nearest(player), height: model.terrain(player.x, player.z), scene: scene.uuid,mainOpen:player.mainDoor.target };
  });
  expect(arrival.place).toBe(11); expect(Math.abs(arrival.height - 3.3)).toBeLessThan(.03); expect(arrival.scene).toBe(original);expect(arrival.mainOpen).toBe(0);
  await page.screenshot({ path: info.outputPath('library-inside.png') });
  await page.getByRole('button',{name:'Close library door'}).click();
  await page.waitForFunction(()=>window.__TEMPLE__.player.libraryDoor.progress===0,{timeout:10000});
  const stoppedInside=await page.evaluate(()=>{const {player}=window.__TEMPLE__;player.move(-4,0);return {x:player.x,doorX:player.libraryDoor.spec.x}});
  expect(stoppedInside.x).toBeGreaterThan(stoppedInside.doorX);
  await page.keyboard.press('f');
  await page.waitForFunction(()=>window.__TEMPLE__.player.libraryDoor.progress===1,{timeout:10000});
  const returned = await page.evaluate(() => {
    const { player, model, scene } = window.__TEMPLE__;
    const checkpoints = [[18.7, model.libraryAccess.z], [18.7, model.libraryAccess.z + 2.4], [21, model.libraryAccess.z + 2.4],
      [18.7, model.libraryAccess.z + 2.4], [18.7, model.libraryAccess.z], [8.7, model.libraryAccess.z]];
    const journey = [];
    for (const [x, z] of checkpoints) {
      player.move(x - player.x, z - player.z); journey.push({ x: player.x, z: player.z, expectedX: x, expectedZ: z });
    }
    return { journey, place: model.nearest(player), height: model.terrain(player.x, player.z), scene: scene.uuid };
  });
  for (const step of returned.journey) expect(Math.hypot(step.x - step.expectedX, step.z - step.expectedZ)).toBeLessThan(.01);
  expect(returned.place).toBe(7); expect(returned.height).toBeLessThan(1.2); expect(returned.scene).toBe(original);
  expect(errors).toEqual([]);
});


test('the upper stair landing has a carved door that opens on click or tap',async({page},info)=>{
  const errors=await load(page);
  const sceneId=await page.evaluate(()=>{
    const {player,scene}=window.__TEMPLE__;
    player.clear();player.reducedMotion=false;player.setPose({x:4.16,z:45,yaw:0,pitch:-.12});
    return scene.uuid;
  });
  await expect(page.getByRole('button',{name:'Open upper door'})).toBeVisible();
  const blocked=await page.evaluate(()=>{
    const {player}=window.__TEMPLE__;player.move(0,5);const z=player.z;
    player.setPose({x:4.16,z:45,yaw:0,pitch:-.12});return {z,doorZ:player.upperDoor.spec.z};
  });
  expect(blocked.z).toBeLessThan(blocked.doorZ);
  await page.waitForTimeout(150);await page.screenshot({path:info.outputPath('upper-door-closed.png')});
  const point=await page.evaluate(()=>{
    const {player,camera}=window.__TEMPLE__,spec=player.upperDoor.spec;
    const p=camera.position.clone().set(spec.x+.25,spec.base+spec.height*.55,-spec.z+.12).project(camera);
    return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};
  });
  if(info.project.name==='mobile')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
  await expect.poll(()=>page.evaluate(()=>window.__TEMPLE__.player.upperDoor.target)).toBe(1);
  await page.waitForTimeout(180);
  const partial=await page.evaluate(()=>window.__TEMPLE__.player.upperDoor.progress);
  expect(partial).toBeGreaterThan(0);expect(partial).toBeLessThan(1);
  await page.waitForFunction(()=>window.__TEMPLE__.player.upperDoor.progress===1,{timeout:10000});
  await page.screenshot({path:info.outputPath('upper-door-open.png')});
  if(info.project.name==='mobile'){
    const pad=await page.locator('#touchPad').boundingBox();
    await page.mouse.move(pad.x+pad.width/2,pad.y+pad.height/2);await page.mouse.down();
    await page.mouse.move(pad.x+pad.width/2,pad.y+pad.height/2-32);
  }else await page.keyboard.down('w');
  await expect.poll(()=>page.evaluate(()=>window.__TEMPLE__.player.z),{timeout:15000,intervals:[50]}).toBeGreaterThan(48.4);
  if(info.project.name==='mobile')await page.mouse.up();else await page.keyboard.up('w');
  await expect(page.getByRole('button',{name:'Close upper door'})).toBeVisible();
  await page.getByRole('button',{name:'Close upper door'}).click();
  await page.waitForFunction(()=>window.__TEMPLE__.player.upperDoor.progress===0,{timeout:10000});
  const inside=await page.evaluate(()=>{const {player}=window.__TEMPLE__;player.move(0,-5);return {z:player.z,doorZ:player.upperDoor.spec.z}});
  expect(inside.z).toBeGreaterThan(inside.doorZ);
  await page.keyboard.press('f');
  await page.waitForFunction(()=>window.__TEMPLE__.player.upperDoor.progress===1,{timeout:10000});
  const result=await page.evaluate(()=>{
    const {player,model,scene}=window.__TEMPLE__,visited=[];
    for(const i of [9,10]){player.move(0,model.sites[i].view[2]-player.z);visited.push(model.nearest(player));}
    player.move(0,39.8-player.z);player.move(-4.16,0);
    return {visited,returned:model.nearest(player),floor:model.terrain(player.x,player.z),scene:scene.uuid,main:player.mainDoor.target,library:player.libraryDoor.target};
  });
  expect(result.visited).toEqual([9,10]);expect(result.returned).toBe(8);expect(result.floor).toBeLessThan(1.2);
  expect(result.scene).toBe(sceneId);expect(result.main).toBe(0);expect(result.library).toBe(0);
  expect(errors).toEqual([]);
});

test('west Hevisi stairs and a clickable door lead to stop 16 Golden Canopy',async({page},info)=>{
  const errors=await load(page);
  const original=await page.evaluate(()=>{
    const {player,scene}=window.__TEMPLE__;
    player.clear();player.reducedMotion=false;player.setPose({x:-7,z:31.92,yaw:-Math.PI/2,pitch:-.06});
    return scene.uuid;
  });
  await page.waitForTimeout(250);
  await page.screenshot({path:info.outputPath('canopy-stairs.png')});
  const approach=await page.evaluate(()=>{
    const {player,model}=window.__TEMPLE__,journey=[];
    for(const x of [-10,-13,-16.5]){player.move(x-player.x,0);journey.push({x:player.x,expected:x,height:model.terrain(player.x,player.z)});}
    const before=player.x;player.move(-5,0);const blocked=player.x;
    player.setPose({x:before,yaw:-Math.PI/2,pitch:-.08});
    return {journey,blocked,doorX:player.canopyDoor.spec.x};
  });
  for(const step of approach.journey)expect(Math.abs(step.x-step.expected)).toBeLessThan(.01);
  expect(approach.journey[2].height).toBeGreaterThan(2.8);
  expect(approach.blocked).toBeGreaterThan(approach.doorX);
  await expect(page.getByRole('button',{name:'Open Golden Canopy door'})).toBeVisible();
  await page.waitForTimeout(150);
  await page.screenshot({path:info.outputPath('canopy-door-closed.png')});
  const point=await page.evaluate(()=>{
    const {player,camera}=window.__TEMPLE__,s=player.canopyDoor.spec;
    const p=camera.position.clone().set(s.x+.12,s.base+s.height*.55,-s.z+.3).project(camera);
    return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};
  });
  if(info.project.name==='mobile')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
  await expect.poll(()=>page.evaluate(()=>window.__TEMPLE__.player.canopyDoor.target)).toBe(1);
  await page.waitForTimeout(180);
  const partial=await page.evaluate(()=>window.__TEMPLE__.player.canopyDoor.progress);
  expect(partial).toBeGreaterThan(0);expect(partial).toBeLessThan(1);
  await page.waitForFunction(()=>window.__TEMPLE__.player.canopyDoor.progress===1);
  await page.screenshot({path:info.outputPath('canopy-door-open.png')});
  const through=await page.evaluate(()=>{const {player,model}=window.__TEMPLE__;player.move(-21-player.x,0);return {x:player.x,place:model.nearest(player)}});
  expect(through.x).toBeCloseTo(-21,2);expect(through.place).toBe(15);
  await expect(page.locator('#placeName')).toHaveText('Golden Canopy');
  await page.getByRole('button',{name:'Close Golden Canopy door'}).click();
  await page.waitForFunction(()=>window.__TEMPLE__.player.canopyDoor.progress===0);
  const inside=await page.evaluate(()=>{const {player}=window.__TEMPLE__;player.move(6,0);return player.x});
  expect(inside).toBeLessThan(approach.doorX);
  await page.keyboard.press('f');
  await page.waitForFunction(()=>window.__TEMPLE__.player.canopyDoor.progress===1);
  const view=await page.evaluate(()=>{
    const {player,model}=window.__TEMPLE__,v=model.sites[15].view;
    player.move(-23-player.x,0);player.move(v[0]-player.x,v[2]-player.z);
    player.setPose({yaw:v[3],pitch:v[4]});
    return {x:player.x,z:player.z,wantX:v[0],wantZ:v[2]};
  });
  expect(Math.hypot(view.x-view.wantX,view.z-view.wantZ)).toBeLessThan(.01);
  await page.waitForTimeout(200);await page.screenshot({path:info.outputPath('golden-canopy-view.png')});
  const returned=await page.evaluate(()=>{
    const {player,model,scene}=window.__TEMPLE__;
    player.move(-23-player.x,model.canopyAccess.z-player.z);player.move(-8.7-player.x,0);
    return {x:player.x,place:model.nearest(player),height:model.terrain(player.x,player.z),scene:scene.uuid,other:player.doors.filter(d=>d!==player.canopyDoor).map(d=>d.target)};
  });
  expect(returned.x).toBeCloseTo(-8.7,2);expect(returned.place).toBe(7);expect(returned.height).toBeLessThan(1.2);
  expect(returned.scene).toBe(original);expect(returned.other).toEqual([0,0,0]);
  const outside=await page.evaluate(()=>{
    const {player,model}=window.__TEMPLE__;
    player.setPose({x:-45,z:10});
    const route=[];
    for(const [x,z] of [[-45,15],[-51,15],[-51,47],[-45,47]]){
      player.move(x-player.x,z-player.z);route.push({x:player.x,z:player.z,wantX:x,wantZ:z});
    }
    player.setPose({x:-51,z:31.92});player.move(12,0);const blockedX=player.x;
    player.setPose({x:-55,z:20,yaw:Math.atan2(14.44,11.92),pitch:-.19});
    return {route,blockedX,scene:window.__TEMPLE__.scene.uuid};
  });
  for(const step of outside.route)expect(Math.hypot(step.x-step.wantX,step.z-step.wantZ)).toBeLessThan(.01);
  expect(outside.blockedX).toBeLessThan(-46);expect(outside.scene).toBe(original);
  await page.waitForTimeout(200);await page.screenshot({path:info.outputPath('canopy-building-from-ground.png')});
  expect(errors).toEqual([]);
});
