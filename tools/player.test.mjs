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
