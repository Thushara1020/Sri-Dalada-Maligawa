const clamp = value => Math.max(0, Math.min(1, value));

// The same hinged rectangles drive the rendered leaves and walking collisions.
export class SwingDoor {
  constructor(spec) {
    this.spec = spec;
    this.progress = 0;
    this.target = 0;
    this.start = 0;
    this.elapsed = 0;
    this.duration = spec.duration;
  }

  get moving() { return this.progress !== this.target; }
  distanceTo(player) { return Math.hypot(player.x - this.spec.x, player.z - this.spec.z); }
  canInteract(player) { return this.distanceTo(player) <= this.spec.interactionDistance; }

  request(open) {
    const target = open ? 1 : 0;
    if (target === this.target) return;
    this.start = this.progress;
    this.target = target;
    this.elapsed = 0;
    this.duration = Math.max(.18, Math.abs(target - this.start) * this.spec.duration);
  }

  toggle() { this.request(this.target === 0); }

  angle(side, progress = this.progress) { return side * this.spec.openAngle * progress; }

  leaf(side, progress = this.progress) {
    const width = this.spec.width / 2, angle = this.angle(side, progress);
    const x = this.spec.x + side * width, z = this.spec.z;
    return { x, z, endX: x - side * width * Math.cos(angle), endZ: z - side * width * Math.sin(angle) };
  }

  blocks(x, z, feet, progress = this.progress) {
    if (feet + 1.65 < this.spec.base || feet > this.spec.base + this.spec.height) return false;
    const radius = this.spec.thickness / 2 + .16;
    for (const side of [-1, 1]) {
      const leaf = this.leaf(side, progress), dx = leaf.endX - leaf.x, dz = leaf.endZ - leaf.z;
      const t = clamp(((x - leaf.x) * dx + (z - leaf.z) * dz) / (dx * dx + dz * dz));
      if (Math.hypot(x - leaf.x - t * dx, z - leaf.z - t * dz) < radius) return true;
    }
    return false;
  }

  update(delta, player) {
    if (!this.moving) return;
    const elapsed = this.elapsed + Math.min(.08, Math.max(0, delta));
    const t = player.reducedMotion ? 1 : clamp(elapsed / this.duration);
    const smooth = .5 - .5 * Math.cos(Math.PI * t);
    const next = this.start + (this.target - this.start) * smooth;
    const feet = player.model.terrain(player.x, player.z);
    if (this.blocks(player.x, player.z, feet, next)) {
      // Reopen rather than close over somebody standing in the threshold.
      if (this.target === 0) this.request(true);
      return;
    }
    this.elapsed = elapsed;
    this.progress = t === 1 ? this.target : next;
  }
}
