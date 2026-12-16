import { describe, expect, it } from "vitest";
import {
  blocked,
  createShip,
  island,
  limit,
  neutral,
  simulate,
  vessel,
  type Command,
  type Ship,
} from "./world";
import { FixedClock, STEP } from "./loop";
import { CameraRig } from "../view/camera";
function run(s: Ship, frames: number, cmd: Command = neutral) {
  for (let i = 0; i < frames; i++) simulate(s, cmd, STEP);
}
describe("Propulsión del destructor", () => {
  it("aumenta potencia y velocidad gradualmente y conserva la orden al soltar W", () => {
    const s = createShip();
    run(s, 60, { power: 1, steer: 0 });
    expect(s.speed).toBeGreaterThan(0);
    expect(s.speed).toBeLessThan(2);
    const p = s.throttle;
    run(s, 60);
    expect(s.throttle).toBe(p);
    expect(s.z).toBeLessThan(0);
  });
  it("desacelera con el motor a cero sin perder la inercia de inmediato", () => {
    const s = createShip();
    s.speed = 10;
    run(s, 1);
    expect(s.speed).toBeGreaterThan(9);
    expect(s.speed).toBeLessThan(10);
    run(s, 600);
    expect(s.speed).toBe(0);
  });
  it("frena antes de dar marcha atrás", () => {
    const s = createShip();
    s.throttle = 6 / vessel.maxSpeed;
    s.speed = 6;
    run(s, 140, { power: -1, steer: 0 });
    expect(s.speed).toBeGreaterThan(0);
    expect(s.speed).toBeLessThan(6);
    run(s, 900, { power: -1, steer: 0 });
    expect(s.speed).toBe(-vessel.reverseSpeed);
  });
  it.each([1, -1])("respeta los límites con orden sostenida %s", (dir) => {
    const s = createShip();
    run(s, 1100, { power: dir, steer: 0 });
    expect(s.speed).toBe(dir > 0 ? vessel.maxSpeed : -vessel.reverseSpeed);
    expect(Math.abs(s.throttle)).toBe(1);
  });
  it("aplica timón gradual y giro dependiente de velocidad con sentido inverso en reversa", () => {
    function turning(speed: number) {
      const s = createShip();
      s.speed = speed;
      s.throttle = speed / (speed < 0 ? vessel.reverseSpeed : vessel.maxSpeed);
      run(s, 30, { power: 0, steer: 1 });
      expect(s.rudder).toBeGreaterThan(0);
      expect(s.rudder).toBeLessThan(1);
      return s.heading;
    }
    expect(turning(10)).toBeGreaterThan(turning(2));
    expect(turning(-2)).toBeGreaterThan(Math.PI);
    expect(turning(0)).toBe(0);
  });
  it("asigna identidades distintas a las sesiones", () =>
    expect(createShip().id).not.toBe(createShip().id));
});
describe("Entorno y reloj", () => {
  it("detiene el casco en la playa y permite salir marcha atrás", () => {
    const s = createShip();
    s.x = island.x;
    s.z = island.z + 100;
    run(s, 1000, { power: 1, steer: 0 });
    const z = s.z;
    expect(s.speed).toBe(0);
    expect(blocked(s.x, z, s.heading)).toBe(false);
    expect(blocked(s.x, z - 0.5, s.heading)).toBe(true);
    run(s, 600, { power: -1, steer: 0 });
    expect(s.z).toBeGreaterThan(z);
  });
  it("respeta el borde antes de que lo cruce la proa", () => {
    const s = createShip();
    s.z = -limit + 20;
    run(s, 600, { power: 1, steer: 0 });
    expect(s.speed).toBe(0);
    expect(s.z).toBeGreaterThan(-limit + vessel.length * 0.45);
  });
  it("limita los pasos pendientes tras una interrupción", () => {
    const c = new FixedClock();
    let n = 0;
    c.advance(6, () => n++);
    expect(n).toBeLessThanOrEqual(12);
    c.reset();
    c.advance(STEP / 2, () => n++);
    const a = n;
    c.advance(STEP / 2, () => n++);
    expect(n).toBe(a + 1);
  });
  it("reproduce treinta minutos simulados con las mismas órdenes", () => {
    const a = createShip(),
      b = { ...a };
    for (let i = 0; i < 108000; i++) {
      const cmd = { power: i % 3000 < 2000 ? 1 : -1, steer: Math.sin(i / 480) };
      simulate(a, cmd, STEP);
      simulate(b, cmd, STEP);
      if (i % 600 === 0) {
        expect(blocked(a.x, a.z, a.heading)).toBe(false);
        expect(Number.isFinite(a.speed + a.x + a.z + a.heading)).toBe(true);
      }
    }
    expect(a).toEqual(b);
  });
});
describe("Cámara ortográfica", () => {
  it("rota alrededor de la nave sin alterar su rumbo", () => {
    const s = createShip(),
      c = new CameraRig();
    c.rotate(1, 1);
    expect(c.offset()[0]).toBeGreaterThan(0);
    expect(s.heading).toBe(0);
    c.rotate(-1, 1);
    expect(c.angle).toBe(0);
  });
  it("acerca y aleja con límites y conserva el azimut en vista cenital", () => {
    const c = new CameraRig();
    c.zoom(-200);
    expect(c.range).toBeLessThan(90);
    c.zoom(200);
    expect(c.range).toBeCloseTo(90);
    for (let i = 0; i < 20; i++) c.zoom(400);
    expect(c.range).toBe(180);
    for (let i = 0; i < 20; i++) c.zoom(-400);
    expect(c.range).toBe(32);
    c.overhead = true;
    expect(c.offset()[1]).toBeGreaterThan(219.9);
  });
});
