export const STEP = 1 / 60;
export class FixedClock {
  private carry = 0;
  advance(delta: number, step: (dt: number) => void) {
    this.carry += Math.min(Math.max(delta, 0), 0.2);
    while (this.carry >= STEP) {
      step(STEP);
      this.carry -= STEP;
    }
  }
  reset() {
    this.carry = 0;
  }
}
