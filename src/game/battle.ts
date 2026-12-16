import {
  clamp,
  createShip,
  limit,
  simulate,
  type Command,
  type Ship,
} from "./world";
import { weapons, type Weapon } from "./weapons";
import {
  bearing,
  deltaAngle,
  distance,
  hullDistance,
  hullsOverlap,
  land,
  pilot,
  sees,
  type Point,
} from "./contacts";
export type Mode = "free" | "battle";
export type Projectile = Point & {
  id: number;
  owner: string;
  kind: Weapon;
  angle: number;
  remaining: number;
  travel: number;
};
type Effect = Point & {
  kind: "flash" | "splash" | "rock" | "hit";
  age: number;
};
export function createSession(mode: Mode) {
  const player = createShip(),
    ships = [player];
  if (mode === "battle") {
    const npc = createShip("rojo", "ai");
    Object.assign(npc, { x: 46, z: -24, heading: -1.4 });
    ships.push(npc);
  }
  return {
    mode,
    player,
    ships,
    time: 0,
    nextId: 0,
    rounds: [] as Projectile[],
    effects: [] as Effect[],
    result: null as null | "Victoria" | "Derrota",
    decisiveTime: null as number | null,
    stats: { dealt: 0, received: 0, shots: 0, hits: 0, torpedoes: 0 },
    impactUntil: 0,
  };
}
export type Session = ReturnType<typeof createSession>;
export const sinkDuration = 4;
const parts = ["propulsion", "weapons", "bridge"] as const;
export function damage(s: Ship, value: number, part: (typeof parts)[number]) {
  if (s.status !== "operational") return 0;
  const lost = Math.min(value, s.hull);
  s.hull -= lost;
  s.components[part] = Math.max(0, s.components[part] - value * 3);
  if (part === "weapons") {
    const t = s.arms.turrets.reduce((a, b) =>
      a.disabled <= b.disabled ? a : b,
    );
    t.disabled = s.components.weapons === 0 ? 6 : 2;
  }
  if (!s.hull) {
    s.status = "destroyed";
    s.speed = 0;
  }
  return lost;
}
function launch(
  w: Session,
  s: Ship,
  kind: Weapon,
  origin: Point,
  angle: number,
  range: number,
) {
  w.rounds.push({
    x: origin.x,
    z: origin.z,
    id: ++w.nextId,
    owner: s.id,
    kind,
    angle,
    remaining: range,
    travel: 0,
  });
  w.effects.push({ x: origin.x, z: origin.z, kind: "flash", age: 0 });
  if (s === w.player) {
    w.stats.shots++;
    if (kind === "torpedo") w.stats.torpedoes++;
  }
}
export function arm(
  w: Session,
  s: Ship,
  aim: Point | null,
  fire: boolean,
  dt: number,
) {
  if (s.status !== "operational") return;
  const a = s.arms;
  a.launcher = Math.max(0, a.launcher - dt);
  for (const [i, t] of a.turrets.entries()) {
    t.cooldown = Math.max(0, t.cooldown - dt);
    t.disabled = Math.max(0, t.disabled - dt);
    if (!aim || t.disabled) continue;
    const offset = weapons.gun.mounts[i],
      origin = {
        x: s.x + Math.sin(s.heading) * offset,
        z: s.z - Math.cos(s.heading) * offset,
      };
    const desired = bearing(origin, aim),
      turn = weapons.gun.traverse * dt;
    t.angle += clamp(deltaAngle(t.angle, desired - s.heading), -turn, turn);
    if (
      fire &&
      a.selected === "gun" &&
      !t.cooldown &&
      Math.abs(deltaAngle(t.angle + s.heading, desired)) < 0.08
    ) {
      launch(
        w,
        s,
        "gun",
        origin,
        t.angle + s.heading,
        clamp(distance(origin, aim), 2, weapons.gun.range),
      );
      t.cooldown =
        weapons.gun.reload * (1 + (100 - s.components.weapons) / 100);
    }
  }
  if (
    aim &&
    fire &&
    a.selected === "torpedo" &&
    !a.launcher &&
    a.torpedoes > 0
  ) {
    a.torpedoes--;
    a.launcher = weapons.torpedo.reload;
    launch(w, s, "torpedo", s, bearing(s, aim), weapons.torpedo.range);
  }
}
export function moveRounds(w: Session, dt: number) {
  w.rounds = w.rounds.filter((p) => {
    const travel = Math.min(p.remaining, weapons[p.kind].speed * dt);
    p.x += Math.sin(p.angle) * travel;
    p.z -= Math.cos(p.angle) * travel;
    p.remaining -= travel;
    p.travel += travel;
    const ground = land(p),
      hit =
        !ground &&
        w.ships.find(
          (s) =>
            s.id !== p.owner &&
            s.status !== "sunk" &&
            hullDistance(p, s) < 2.65,
        );
    if (hit) {
      const lost = damage(hit, weapons[p.kind].damage, parts[(p.id - 1) % 3]);
      if (hit === w.player) w.stats.received += lost;
      if (p.owner === w.player.id) {
        w.stats.dealt += lost;
        w.stats.hits++;
        w.impactUntil = w.time + 1;
      }
    }
    if (
      ground ||
      hit ||
      p.remaining < 0.001 ||
      Math.max(Math.abs(p.x), Math.abs(p.z)) > limit
    ) {
      w.effects.push({
        x: p.x,
        z: p.z,
        age: 0,
        kind: hit ? "hit" : ground ? "rock" : "splash",
      });
      return false;
    }
    return true;
  });
}
export function update(
  w: Session,
  cmd: Command,
  aim: Point | null,
  fire: boolean,
  dt: number,
) {
  if (w.result) return;
  w.time += dt;
  for (const e of w.effects) e.age += dt;
  w.effects = w.effects.filter(
    (e) => e.age < (e.kind === "flash" ? 0.28 : 1.15),
  );
  if (w.mode === "free") {
    simulate(w.player, cmd, dt);
    return;
  }
  for (const s of w.ships) {
    if (s.status === "destroyed") {
      s.sinking += dt;
      if (s.sinking >= sinkDuration) s.status = "sunk";
      continue;
    }
    if (s.status !== "operational" || w.decisiveTime !== null) continue;
    const human = s.controller === "human",
      contact = human
        ? undefined
        : w.ships.find(
            (o) =>
              o.team !== s.team && o.status === "operational" && sees(s, o),
          );
    const old = { x: s.x, z: s.z, heading: s.heading };
    simulate(s, human ? cmd : pilot(s, contact, w.time), dt);
    if (
      w.ships.some((o) => o !== s && o.status !== "sunk" && hullsOverlap(s, o))
    )
      Object.assign(s, old, { speed: 0 });
    if (!human)
      s.arms.selected =
        w.time % 18 > 14 && s.arms.torpedoes > 0 ? "torpedo" : "gun";
    arm(w, s, human ? aim : (contact ?? null), human ? fire : !!contact, dt);
  }
  if (w.decisiveTime === null) {
    moveRounds(w, dt);
    if (
      w.player.status !== "operational" ||
      !w.ships.some(
        (s) => s.team !== w.player.team && s.status === "operational",
      )
    ) {
      w.decisiveTime = w.time;
      w.rounds = [];
    }
  }
  if (w.decisiveTime !== null && w.time - w.decisiveTime >= sinkDuration + 0.02)
    w.result = w.player.hull ? "Victoria" : "Derrota";
}
