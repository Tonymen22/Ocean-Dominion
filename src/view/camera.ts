import { clamp } from "../game/world";
export class CameraRig {
  angle = 0;
  range = 90;
  overhead = false;
  rotate(direction: number, dt: number) {
    this.angle += direction * dt * 1.3;
  }
  zoom(delta: number) {
    this.range = clamp(
      this.range * Math.exp(clamp(delta, -400, 400) * 0.001),
      32,
      180,
    );
  }
  offset() {
    const tilt = this.overhead ? 0.001 : 0.82;
    return [
      Math.sin(this.angle) * Math.sin(tilt) * 220,
      Math.cos(tilt) * 220,
      Math.cos(this.angle) * Math.sin(tilt) * 220,
    ] as const;
  }
}
