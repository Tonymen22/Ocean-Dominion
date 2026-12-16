// Arcade values in world units and simulation seconds.
export const weapons = {
  gun: {
    speed: 64,
    range: 152,
    reload: 3.4,
    damage: 9,
    traverse: 1.95,
    mounts: [9, -9],
  },
  torpedo: { speed: 19, range: 145, reload: 9, damage: 30, stock: 5 },
};
export type Weapon = keyof typeof weapons;
export function outfit() {
  return {
    selected: "gun" as Weapon,
    turrets: weapons.gun.mounts.map((_, i) => ({
      angle: i * Math.PI,
      cooldown: 0,
      disabled: 0,
    })),
    torpedoes: weapons.torpedo.stock,
    launcher: 0,
  };
}
