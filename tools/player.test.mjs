import test from 'node:test';
import assert from 'node:assert/strict';
import { PlayerController } from '../src/player/PlayerController.js';
const model = (valid = () => true, terrain = () => 0) => ({ valid, terrain, sites: [{ view: [0, 1.74, 0, 0, 0, .88] }] });
const close = (actual, expected) => assert(Math.abs(actual - expected) < .00001, `${actual} != ${expected}`);

test('walking speed is independent of frame rate and diagonal input', () => {
  for (const fps of [30, 60, 120]) {
    const player = new PlayerController(model());
    player.keys.add('w');
    for (let i = 0; i < fps; i++) player.update(1 / fps);
    close(player.z, 3.5);
    const diagonal = new PlayerController(model());
    diagonal.keys.add('w'); diagonal.keys.add('d');
    for (let i = 0; i < fps; i++) diagonal.update(1 / fps);
    close(Math.hypot(diagonal.x, diagonal.z), 3.5);
  }
});
test('a long movement cannot tunnel through a thin wall', () => {
  const player = new PlayerController(model((x) => x < .45 || x > .65));
  player.move(4, 0);
  assert(player.x < .45);
});
test('movement slides along walls while retaining a valid position', () => {
  const player = new PlayerController(model(x => x < .45));
  player.move(1, 2);
  assert(player.x < .45); close(player.z, 2);
});
test('stairs can be climbed and descended, but a floor cannot be climbed from the side', () => {
  const terrain = (x, z) => x > 2 ? 3 : Math.min(3, Math.max(0, z * .3));
  const player = new PlayerController(model(() => true, terrain));
  player.move(0, 10); close(player.y - Math.sin(player.distance * 6.45) * .018, 4.74);
  player.move(0, -10); close(player.z, 0);
  player.move(4, 0); assert(player.x <= 2);
});
test('joystick uses the same movement and collision handling', () => {
  const player = new PlayerController(model(x => x < .45));
  player.stick.x = 1; player.stick.z = 1;
  for (let i = 0; i < 60; i++) player.update(1 / 60);
  assert(player.x < .45 && player.z > 2);
  player.clear(); const position = { x: player.x, z: player.z };
  player.update(.04); close(player.x, position.x); close(player.z, position.z);
});
test('long frame gaps are capped and resetting restores a walking view', () => {
  const player = new PlayerController(model());
  player.keys.add('w'); player.update(10); assert(player.z <= .281);
  player.high = true; player.clear(); player.setView([4, 8, 5, 1, .2, .7]);
  assert.equal(player.high, false); close(player.y, 1.74); close(player.x, 4); close(player.z, 5);
});

test('the temple door blocks walking until its hinged leaves clear the entrance', () => {
  const campus = model();
  campus.mainDoor = { x: 0, z: 4, base: 0, width: 3.32, height: 4.08, thickness: .18, openAngle: Math.PI * .51, duration: 1.25, interactionDistance: 5.8 };
  const player = new PlayerController(campus);
  player.move(0, 6); assert(player.z < 4, 'Closed door allowed walking through');
  player.setPose({ x: 0, z: 1 }); player.mainDoor.toggle();
  for (let i = 0; i < 120; i++) player.update(1 / 60);
  close(player.mainDoor.progress, 1);
  player.move(0, 5); close(player.z, 6);
  player.mainDoor.toggle();
  for (let i = 0; i < 120; i++) player.update(1 / 60);
  close(player.mainDoor.progress, 0);
  player.move(0, -5); assert(player.z > 4, 'Closed door allowed exiting through its panels');
});

test('door motion eases, reverses without a jump, and reopens for an occupied threshold', () => {
  const campus = model();
  campus.mainDoor = { x: 0, z: 4, base: 0, width: 3.32, height: 4.08, thickness: .18, openAngle: Math.PI * .51, duration: 1.25, interactionDistance: 5.8 };
  const player = new PlayerController(campus), door = player.mainDoor;
  door.toggle(); player.update(.04);
  assert(door.progress > 0 && door.progress < .01, 'Door should begin gently');
  for (let i = 0; i < 20; i++) player.update(1 / 60);
  const before = door.progress; door.toggle(); close(door.progress, before);
  player.update(1 / 60); assert(door.progress < before, 'Reversing caused an opening jump');
  door.request(true); for (let i = 0; i < 120; i++) player.update(1 / 60);
  player.setPose({ x: 0, z: 4 }); door.request(false);
  for (let i = 0; i < 180; i++) player.update(1 / 60);
  assert(door.target === 1 && door.progress === 1, 'Door closed over the player');
});

test('reduced motion opens a door promptly without bypassing its collision', () => {
  const campus = model();
  campus.mainDoor = { x: 0, z: 4, base: 0, width: 3.32, height: 4.08, thickness: .18, openAngle: Math.PI * .51, duration: 1.25, interactionDistance: 5.8 };
  const player = new PlayerController(campus);
  player.reducedMotion = true;
  assert(player.mainDoor.blocks(0, 4, 0));
  player.mainDoor.toggle(); player.update(1 / 60);
  close(player.mainDoor.progress, 1); assert(!player.mainDoor.blocks(0, 4, 0));
});

test('door animations settle exactly even when a frame lands just before the end', () => {
  const campus = model();
  campus.mainDoor = { x: 0, z: 4, base: 0, width: 3.32, height: 4.08, thickness: .18, openAngle: Math.PI * .51, duration: 1.25, interactionDistance: 5.8 };
  const player = new PlayerController(campus), door = player.mainDoor;
  door.request(true);
  for (let i = 0; i < 15; i++) player.update(.08);
  player.update(.0499); assert(door.progress < 1 && door.progress > .9999);
  player.update(.02); assert.equal(door.progress, 1); assert.equal(door.moving, false);
  door.request(false);
  for (let i = 0; i < 15; i++) player.update(.08);
  player.update(.0499); assert(door.progress > 0 && door.progress < .0001);
  player.update(.02); assert.equal(door.progress, 0); assert.equal(door.moving, false);
});

test('rotated library doors block both directions and animate independently of the main door', () => {
  const campus=model();
  campus.mainDoor={id:'temple-main',x:0,z:4,base:0,width:3.32,height:4.08,thickness:.18,openAngle:Math.PI*.51,duration:1.25,interactionDistance:5.8};
  campus.libraryDoor={id:'library',x:4,z:0,base:0,width:1.96,height:2.97,thickness:.14,rotation:-Math.PI/2,swingDirection:-1,swingAway:true,openAngle:Math.PI*.47,duration:1.2,interactionDistance:3.8};
  const player=new PlayerController(campus),door=player.libraryDoor;
  player.move(6,0);assert(player.x<4,'Closed rotated door did not block entry');
  assert.equal(player.nearbyDoor(),door);
  door.toggle(player);for(let i=0;i<100;i++)player.update(1/60);
  assert.equal(door.progress,1,'Library door did not open next to the front threshold');assert.equal(door.swingDirection,-1);
  player.move(2,0);assert(player.x>4);assert.equal(player.mainDoor.target,0,'Library interaction opened the main door');
  door.request(false);for(let i=0;i<100;i++)player.update(1/60);
  player.move(-4,0);assert(player.x>4,'Closed library door did not block exiting');
  door.toggle(player);for(let i=0;i<100;i++)player.update(1/60);
  assert.equal(door.progress,1,'Door did not open away from somebody at the inside threshold');assert.equal(door.swingDirection,1);
  player.move(-3,0);assert(player.x<4);
});

test('upper landing door blocks at the correct elevation and opens from either side',()=>{
  const campus=model(()=>true,()=>3.105);
  campus.upperDoor={id:'upper',x:4.16,z:47.36,base:3.115,width:1.78,height:2.56,thickness:.14,swingDirection:-1,swingAway:true,openAngle:Math.PI*.47,duration:1.2,interactionDistance:3.6};
  const player=new PlayerController(campus),door=player.upperDoor;
  player.setPose({x:4.16,z:45});player.move(0,5);assert(player.z<door.spec.z);
  assert.equal(player.nearbyDoor(),door);door.toggle(player);
  for(let i=0;i<100;i++)player.update(1/60);
  assert.equal(door.progress,1);player.move(0,3);assert(player.z>door.spec.z);
  door.request(false);for(let i=0;i<100;i++)player.update(1/60);
  player.move(0,-5);assert(player.z>door.spec.z);
  door.toggle(player);for(let i=0;i<100;i++)player.update(1/60);
  assert.equal(door.progress,1);player.move(0,-3);assert(player.z<door.spec.z);
});
