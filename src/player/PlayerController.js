import { SwingDoor } from './SwingDoor.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// The model owns the floor and collision queries; the player owns movement.
// All rendering frameworks can use this controller without a DOM or a camera.
export class PlayerController {
  constructor(model, view = model.sites[0].view) {
    this.model = model;
    this.keys = new Set();
    this.stick = { x: 0, z: 0 };
    this.high = false;
    this.eyeHeight = 1.74;
    this.distance = 0;
    this.reducedMotion = false;
    this.mainDoor = model.mainDoor ? new SwingDoor(model.mainDoor) : null;
    this.libraryDoor = model.libraryDoor ? new SwingDoor(model.libraryDoor) : null;
    this.upperDoor = model.upperDoor ? new SwingDoor(model.upperDoor) : null;
    this.canopyDoor = model.canopyDoor ? new SwingDoor(model.canopyDoor) : null;
    this.doors = [this.mainDoor, this.libraryDoor, this.upperDoor, this.canopyDoor].filter(Boolean);
    this.setView(view);
  }

  setView(view) {
    this.distance = 0;
    this.x = view[0]; this.z = view[2];
    this.yaw = view[3]; this.pitch = view[4];
    this.eyeHeight = 1.74;
    this.focal = view[5] ?? .88;
    this.high = false;
    this.updateHeight();
  }

  setPose(pose) {
    for (const key of ['x', 'z', 'yaw', 'pitch']) if (Number.isFinite(pose[key])) this[key] = pose[key];
    this.updateHeight();
  }

  updateHeight() {
    const bob = this.reducedMotion || this.high ? 0 : Math.sin(this.distance * 6.45) * .018;
    this.y = this.model.terrain(this.x, this.z) + (this.high ? 3.25 : this.eyeHeight) + bob;
  }

  canStep(x, z) {
    const feet = this.model.terrain(x, z);
    return this.model.valid(x, z) && feet - this.model.terrain(this.x, this.z) <= .45
      && this.doors.every(door => !door.blocks(x, z, feet));
  }

  nearbyDoor() {
    let nearest=null,distance=Infinity;
    for(const door of this.doors){const d=door.distanceTo(this);if(door.canInteract(this)&&d<distance){nearest=door;distance=d}}
    return nearest;
  }

  move(dx, dz) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .1));
    const stepX = dx / steps, stepZ = dz / steps;
    const beforeX = this.x, beforeZ = this.z;
    for (let i = 0; i < steps; i++) {
      if (this.canStep(this.x + stepX, this.z + stepZ)) {
        this.x += stepX; this.z += stepZ;
      } else {
        if (stepX && this.canStep(this.x + stepX, this.z)) this.x += stepX;
        if (stepZ && this.canStep(this.x, this.z + stepZ)) this.z += stepZ;
      }
    }
    const distance = Math.hypot(this.x - beforeX, this.z - beforeZ);
    this.distance += distance;
    this.updateHeight();
    return distance > .00001;
  }

  update(delta) {
    const dt = Math.min(.08, Math.max(0, delta));
    this.doors.forEach(door=>door.update(dt,this));
    const held = (...keys) => keys.some(key => this.keys.has(key)) ? 1 : 0;
    this.yaw += (held('arrowright', 'e') - held('arrowleft', 'q')) * dt * 1.46;
    this.pitch = clamp(this.pitch + (held('pagedown', 'k') - held('pageup', 'i')) * dt, -1.05, 1.12);
    const x = held('d') - held('a') + this.stick.x;
    const z = held('w', 'arrowup') - held('s', 'arrowdown') + this.stick.z;
    if (!x && !z) return;
    const speed = (this.keys.has('shift') ? 6 : 3.5) * dt / Math.max(1, Math.hypot(x, z));
    this.move((x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * speed,
      (z * Math.cos(this.yaw) - x * Math.sin(this.yaw)) * speed);
  }

  look(dx, dy, viewportHeight) {
    const gain = 1.47 / Math.max(295, viewportHeight * this.focal);
    this.yaw -= dx * gain;
    this.pitch = clamp(this.pitch + dy * gain, -1.05, 1.12);
  }

  clear() {
    this.keys.clear(); this.stick.x = 0; this.stick.z = 0;
  }
}
