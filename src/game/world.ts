import { outfit } from "./weapons";
export const vessel = {
  name: "D-17 Águila",
  length: 29,
  beam: 4.3,
  maxSpeed: 16.46,
  reverseSpeed: 4,
  thrust: 1.15,
  drag: 0.032,
  steerRate: 0.76,
  turnRate: 0.24,
  throttleRate: 0.38,
  integrity: 100,
};
export const limit = 460;
export const island = { x: -86, z: -46, radius: 55 };
export function shore(angle: number) {
  return (
    island.radius *
    (1 + 0.12 * Math.sin(3 * angle) + 0.08 * Math.cos(5 * angle))
  );
}
export const neutral = { power: 0, steer: 0 };
export type Command = typeof neutral;
let nextEntityId = 0;
export type Status = "operational" | "destroyed" | "sunk";
export function createShip(
  team: "azul" | "rojo" = "azul",
  controller: "human" | "ai" = "human",
) {
  return {
    id: "ship-" + ++nextEntityId,
    team,
    controller,
    model: "D-17",
    shipClass: "Albatros",
    status: "operational" as Status,
    sinking: 0,
    components: { propulsion: 100, weapons: 100, bridge: 100 },
    arms: outfit(),
    x: 0,
    z: 0,
    heading: 0,
    throttle: 0,
    rudder: 0,
    speed: 0,
    hull: vessel.integrity,
  };
}
export type Ship = ReturnType<typeof createShip>;
export const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const approach = (a: number, b: number, d: number) => a + clamp(b - a, -d, d);
export function blocked(x: number, z: number, heading: number) {
  // Sample overlapping circles down the length of the hull.
  for (let i = -6; i <= 6; i++) {
    const offset = (i * (vessel.length - vessel.beam)) / 12;
    const cx = x + Math.sin(heading) * offset,
      cz = z - Math.cos(heading) * offset;
    if (Math.max(Math.abs(cx), Math.abs(cz)) + vessel.beam / 2 >= limit)
      return true;
    const dx = cx - island.x,
      dz = cz - island.z;
    if (Math.hypot(dx, dz) <= shore(Math.atan2(dz, dx)) + vessel.beam / 2)
      return true;
  }
  return false;
}
export function simulate(s: Ship, cmd: Command, dt: number) {
  if (s.status !== "operational") return;
  s.throttle = clamp(s.throttle + cmd.power * vessel.throttleRate * dt, -1, 1);
  s.rudder = approach(s.rudder, cmd.steer, vessel.steerRate * dt);
  const target =
    (0.35 + (0.65 * s.components.propulsion) / 100) *
    s.throttle *
    (s.throttle >= 0 ? vessel.maxSpeed : vessel.reverseSpeed);
  s.speed = approach(
    s.speed,
    target,
    (vessel.thrust + Math.abs(s.speed) * vessel.drag) * dt,
  );
  const ratio = Math.abs(s.speed) / vessel.maxSpeed;
  const next =
    s.heading +
    (0.4 + (0.6 * s.components.bridge) / 100) *
      s.rudder *
      vessel.turnRate *
      Math.sqrt(ratio) *
      Math.sign(s.speed) *
      dt;
  const x = s.x + Math.sin(next) * s.speed * dt,
    z = s.z - Math.cos(next) * s.speed * dt;
  if (blocked(x, z, next)) {
    s.speed = 0;
    return;
  }
  s.x = x;
  s.z = z;
  s.heading = (next + Math.PI * 2) % (Math.PI * 2);
}
