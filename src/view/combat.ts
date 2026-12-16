import * as T from "three";
import { sees } from "../game/contacts";
import type { Session } from "../game/battle";
import type { Quality } from "./scene";
// One bounded, reusable instance buffer for shells, foam, fire and smoke.
export class CombatEffects {
  mesh = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial(),
    320,
  );
  private transform = new T.Object3D();
  private color = new T.Color();
  constructor() {
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
  }
  private dot(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color: number,
    h = 0,
  ) {
    const i = this.mesh.count;
    if (i >= 320) return;
    const t = this.transform;
    t.position.set(x, y, z);
    t.scale.set(a, b, c);
    t.rotation.y = -h;
    t.updateMatrix();
    this.mesh.setMatrixAt(i, t.matrix);
    this.mesh.setColorAt(i, this.color.setHex(color));
    this.mesh.count++;
  }
  draw(w: Session, q: Quality) {
    this.mesh.count = 0;
    const density = q === "baja" ? 4 : q === "media" ? 7 : 10;
    for (const p of w.rounds) {
      if (p.kind === "gun")
        this.dot(
          p.x,
          1.7 + Math.min(2, p.remaining * 0.08, p.travel * 0.08),
          p.z,
          0.28,
          0.28,
          0.95,
          0xffdd82,
          p.angle,
        );
      else {
        this.dot(p.x, 0.45, p.z, 0.45, 0.36, 1.55, 0x383f41, p.angle);
        for (let i = 1; i <= density; i++) {
          const d = i * 1.1;
          if (d > p.travel) break;
          this.dot(
            p.x - Math.sin(p.angle) * d + Math.sin(w.time * 9 + i) * 0.22,
            0.31,
            p.z + Math.cos(p.angle) * d,
            0.23 + i * 0.035,
            0.12,
            0.75,
            0xd6eee8,
            p.angle,
          );
        }
      }
    }
    for (const e of w.effects) {
      const t = e.age;
      for (let i = 0; i < density; i++) {
        const a = i * 2.4,
          d = t * ((i % 3) + 1) * 1.9;
        this.dot(
          e.x + Math.sin(a) * d,
          Math.max(0.4, 1.2 + t * (4 + (i % 4)) - 3 * t * t),
          e.z + Math.cos(a) * d,
          0.4 + t * 0.3,
          0.6 + t * 0.4,
          0.5,
          e.kind === "splash"
            ? 0xdaf2ee
            : e.kind === "rock"
              ? 0xab9e82
              : t < 0.17
                ? 0xffe6a0
                : t < 0.5
                  ? 0xe97935
                  : 0x50545a,
        );
      }
    }
    for (const s of w.ships) {
      if (s.status === "sunk" || (s !== w.player && !sees(w.player, s)))
        continue;
      if (s !== w.player && Math.abs(s.speed) > 1) {
        for (let i = 1; i <= density; i++) {
          const back = 14 + (Math.abs(s.speed) * i) / density,
            side = Math.sin(w.time * 3 + i) * 0.5;
          this.dot(
            s.x - Math.sin(s.heading) * back + side,
            0.32,
            s.z + Math.cos(s.heading) * back,
            0.55 + i * 0.05,
            0.1,
            0.85,
            0xb2d4d0,
            s.heading,
          );
        }
      }
      if (s.hull >= 85) continue;
      const n = Math.ceil(((100 - s.hull) / 100) * density * 2);
      for (let i = 0; i < n; i++) {
        const t = (w.time * 0.55 + i / n) % 1;
        this.dot(
          s.x + t * 2,
          2 + t * 8 - s.sinking * 2,
          s.z + Math.sin(i * 5) * 1.5,
          0.55 + t,
          0.65 + t,
          0.65 + t,
          t < 0.25 ? 0xff922e : 0x53595a,
        );
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
export class BattleAudio {
  private ctx: AudioContext | null = null;
  unlock() {
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === "suspended")
        void this.ctx.resume().catch(() => {});
    } catch {
      /* Silent playback remains available. */
    }
  }
  shot(kind: "gun" | "torpedo") {
    const c = this.ctx;
    if (!c || c.state !== "running") return;
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime;
    o.type = kind === "gun" ? "triangle" : "sine";
    o.frequency.setValueAtTime(kind === "gun" ? 146 : 360, t);
    o.frequency.exponentialRampToValueAtTime(35, t + 0.17);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + 0.21);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  dispose() {
    if (this.ctx) void this.ctx.close().catch(() => {});
    this.ctx = null;
  }
}
