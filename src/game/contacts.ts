import { blocked, clamp, vessel, island, shore, type Ship } from "./world";
export type Point = { x: number; z: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z);
export const deltaAngle = (a: number, b: number) =>
  Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function land(p: Point) {
  const x = p.x - island.x,
    z = p.z - island.z;
  return Math.hypot(x, z) <= shore(Math.atan2(z, x));
}
export function sees(observer: Ship, other: Ship) {
  if (
    other.status === "sunk" ||
    distance(observer, other) >
      115 * (0.55 + (0.45 * observer.components.bridge) / 100)
  )
    return false;
  const steps = Math.ceil(distance(observer, other) / 3);
  for (let i = 1; i < steps; i++)
    if (
      land({
        x: observer.x + ((other.x - observer.x) * i) / steps,
        z: observer.z + ((other.z - observer.z) * i) / steps,
      })
    )
      return false;
  return true;
}
const halfSpine = (vessel.length - vessel.beam) / 2;
// Hull capsule in local coordinates. Also used for projectile contacts.
export function hullDistance(p: Point, s: Ship) {
  const dx = p.x - s.x,
    dz = p.z - s.z,
    along = dx * Math.sin(s.heading) - dz * Math.cos(s.heading);
  return Math.hypot(
    dx * Math.cos(s.heading) + dz * Math.sin(s.heading),
    Math.max(0, Math.abs(along) - halfSpine),
  );
}
export function hullsOverlap(a: Ship, b: Ship) {
  for (let i = -6; i <= 6; i++) {
    const k = (i * halfSpine) / 6;
    if (
      hullDistance(
        { x: a.x + k * Math.sin(a.heading), z: a.z - k * Math.cos(a.heading) },
        b,
      ) < vessel.beam
    )
      return true;
  }
  return false;
}
export function pilot(s: Ship, contact: Point | undefined, time: number) {
  // Only the sensor-approved position is passed to the pilot.
  let target = contact ? bearing(s, contact) + 0.8 : time * 0.075;
  const danger = (h: number) =>
    blocked(s.x + Math.sin(h) * 28, s.z - Math.cos(h) * 28, h);
  if (danger(s.heading))
    target = s.heading + (danger(s.heading + 0.85) ? -1 : 1) * 1.45;
  const close = blocked(
    s.x + Math.sin(s.heading) * 8,
    s.z - Math.cos(s.heading) * 8,
    s.heading,
  );
  const desired = close ? -0.55 : s.hull < 50 ? 0.46 : 0.28;
  return {
    power: clamp((desired - s.throttle) * 4, -1, 1),
    steer:
      clamp(deltaAngle(s.heading, target) * 2, -1, 1) * (s.speed < 0 ? -1 : 1),
  };
}
