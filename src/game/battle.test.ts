import { describe, expect, it } from "vitest";
import {
  arm,
  createSession,
  damage,
  moveRounds,
  sinkDuration,
  update,
} from "./battle";
import { blocked, createShip, island, neutral } from "./world";
import { STEP } from "./loop";
import { hullsOverlap, sees } from "./contacts";
import { weapons } from "./weapons";
const duel = () => createSession("battle");
describe("Flota y sensores", () => {
  it("crea entidades independientes del mismo catálogo y conserva el modo libre", () => {
    const w = duel(),
      [a, b] = w.ships;
    expect(a.model).toBe(b.model);
    expect(a.team).not.toBe(b.team);
    expect(a.id).not.toBe(b.id);
    a.arms.turrets[0].disabled = 5;
    expect(b.arms.turrets[0].disabled).toBe(0);
    expect(createSession("free").ships).toHaveLength(1);
  });
  it("limita detección por distancia, sensores y costa", () => {
    const [a, b] = duel().ships;
    expect(sees(a, b)).toBe(true);
    b.x = 200;
    expect(sees(a, b)).toBe(false);
    Object.assign(b, { x: 90, z: 0 });
    a.components.bridge = 0;
    expect(sees(a, b)).toBe(false);
    Object.assign(a, { x: island.x - 45, z: island.z + 32 });
    Object.assign(b, { x: island.x + 45, z: island.z + 32 });
    a.components.bridge = 100;
    expect(sees(a, b)).toBe(false);
  });
  it("la IA patrulla sin contacto y respeta el perímetro y el terreno", () => {
    const w = duel(),
      b = w.ships[1];
    Object.assign(w.player, { x: -390, z: 370 });
    Object.assign(b, { x: 430, z: 0, heading: Math.PI / 2 });
    const start = b.x;
    for (let i = 0; i < 9000; i++) {
      update(w, neutral, null, false, STEP);
      if (i % 30 === 0) expect(blocked(b.x, b.z, b.heading)).toBe(false);
    }
    expect(b.x).not.toBe(start);
    expect(w.nextId).toBe(0);
  });
  it("reconoce cascos solapados", () => {
    const [a, b] = duel().ships;
    expect(hullsOverlap(a, b)).toBe(false);
    Object.assign(b, { x: a.x, z: a.z });
    expect(hullsOverlap(a, b)).toBe(true);
  });
});
describe("Armamento y contactos físicos", () => {
  it("cada montaje gira, dispara y recarga por separado", () => {
    const w = duel(),
      s = w.player;
    const target = { x: 0, z: -60 };
    arm(w, s, target, true, STEP);
    expect(w.rounds).toHaveLength(1);
    expect(s.arms.turrets[0].cooldown).toBe(weapons.gun.reload);
    expect(s.arms.turrets[1].cooldown).toBe(0);
    for (let i = 0; i < 110; i++) arm(w, s, target, true, STEP);
    expect(w.rounds).toHaveLength(2);
    expect(s.arms.turrets[0].cooldown).toBeLessThan(s.arms.turrets[1].cooldown);
  });
  it("consume stock solo al lanzar y respeta la recarga y el límite", () => {
    const w = duel(),
      s = w.player;
    s.arms.selected = "torpedo";
    const target = { x: 0, z: -20 };
    arm(w, s, target, true, STEP);
    arm(w, s, target, true, STEP);
    expect(s.arms.torpedoes).toBe(4);
    for (let i = 0; i < 6; i++) arm(w, s, target, true, weapons.torpedo.reload);
    expect(w.rounds.length).toBe(5);
    expect(s.arms.torpedoes).toBe(0);
    expect(w.stats.torpedoes).toBe(5);
  });
  it.each(["gun", "torpedo"] as const)(
    "%s recorre el mundo y daña tras el impacto",
    (kind) => {
      const w = duel(),
        [s, b] = w.ships;
      Object.assign(b, { x: 0, z: -48, heading: 0 });
      s.arms.selected = kind;
      arm(w, s, b, true, STEP);
      expect(b.hull).toBe(100);
      const p = w.rounds[0],
        z = p.z;
      s.x = 40;
      moveRounds(w, STEP);
      expect(p.z).toBeLessThan(z);
      expect(p.x).toBe(0);
      for (let i = 0; i < 250; i++) moveRounds(w, STEP);
      expect(b.hull).toBe(100 - weapons[kind].damage);
      expect(w.stats.hits).toBe(1);
    },
  );
  it("retira proyectiles en la costa y en el agua al terminar su recorrido", () => {
    const w = duel();
    for (const [x, z, kind] of [
      [island.x, island.z, "rock"],
      [190, 100, "splash"],
    ] as const) {
      w.rounds.push({
        id: 1,
        owner: w.player.id,
        kind: "torpedo",
        x,
        z,
        angle: 0,
        travel: 0,
        remaining: 0.1,
      });
      moveRounds(w, STEP);
      expect(w.rounds).toHaveLength(0);
      expect(w.effects.at(-1)?.kind).toBe(kind);
    }
  });
});
describe("Daños y resolución", () => {
  it("degrada los componentes y bloquea temporalmente una torreta", () => {
    const s = createShip();
    damage(s, 34, "weapons");
    expect(s.components.weapons).toBe(0);
    expect(s.arms.turrets[0].disabled).toBe(6);
    damage(s, 10, "bridge");
    damage(s, 10, "propulsion");
    expect(s.components.bridge).toBe(70);
    expect(s.components.propulsion).toBe(70);
  });
  it.each([0, 1])(
    "anima la baja del barco %i antes de resolver la batalla",
    (i) => {
      const w = duel(),
        s = w.ships[i];
      expect(damage(s, 200, "bridge")).toBe(100);
      expect(s.status).toBe("destroyed");
      for (let n = 0; n < 60; n++) update(w, neutral, null, false, STEP);
      expect(s.sinking).toBeGreaterThan(0);
      expect(w.result).toBeNull();
      for (let n = 0; n < sinkDuration * 60; n++)
        update(w, neutral, null, false, STEP);
      expect(s.status).toBe("sunk");
      expect(w.result).toBe(i ? "Victoria" : "Derrota");
    },
  );
  it("permite terminar un duelo con ambos controladores activos", () => {
    const w = duel();
    for (let i = 0; i < 18000 && !w.result; i++) {
      const enemy = w.ships[1];
      update(w, neutral, enemy, true, STEP);
    }
    expect(w.result).toBeTruthy();
    expect(w.stats.shots).toBeGreaterThan(0);
    expect(w.stats.received).toBeGreaterThan(0);
    expect(w.stats.dealt).toBeGreaterThan(0);
  });
});

it("mantiene al piloto fuera de la playa durante una aproximación", () => {
  const w = createSession("battle"),
    s = w.ships[1];
  Object.assign(w.player, { x: 360, z: 360 });
  Object.assign(s, {
    x: island.x,
    z: island.z + 94,
    heading: 0,
    speed: 4,
    throttle: 0.28,
  });
  for (let i = 0; i < 6000; i++) {
    update(w, neutral, null, false, STEP);
    if (i % 12 === 0) expect(blocked(s.x, s.z, s.heading)).toBe(false);
  }
  expect(w.stats.received).toBe(0);
});
