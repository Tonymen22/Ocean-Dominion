import { CombatEffects } from "./combat";
import type { Session } from "../game/battle";
import { sees, type Point } from "../game/contacts";
import * as T from "three";
import { destroyer } from "./model";
import { ocean, terrain } from "./ocean";
import { CameraRig } from "./camera";
import { limit, vessel } from "../game/world";
export type Quality = "baja" | "media" | "alta";
const levels = {
  baja: [1, 0, 0.45, 45],
  media: [1.5, 512, 0.85, 105],
  alta: [2, 1024, 1.3, 180],
};
export class SeaScene {
  private scene = new T.Scene();
  private renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  private camera = new T.OrthographicCamera(-60, 60, 60, -60, 0.1, 1600);
  private light = new T.DirectionalLight(0xffefd3, 2.4);
  private sea = ocean();
  private template = destroyer();
  private models = new Map<string, { root: T.Group; mounts: T.Object3D[] }>();
  private combat = new CombatEffects();
  private profile: Quality = "media";
  private ray = new T.Raycaster();
  private surface = new T.Plane(new T.Vector3(0, 1, 0), 0);
  private intersection = new T.Vector3();
  private ndc = new T.Vector2();
  worldPoint(x: number, y: number): Point | null {
    const r = this.host.getBoundingClientRect();
    this.ndc.set(
      ((x - r.left) / r.width) * 2 - 1,
      1 - ((y - r.top) / r.height) * 2,
    );
    this.ray.setFromCamera(this.ndc, this.camera);
    return this.ray.ray.intersectPlane(this.surface, this.intersection)
      ? { x: this.intersection.x, z: this.intersection.z }
      : null;
  }
  screenPoint(p: Point) {
    const v = this.intersection.set(p.x, 6, p.z).project(this.camera);
    return { left: (v.x + 1) * 50, top: (1 - v.y) * 50 };
  }
  private fleet(w: Session) {
    for (const s of w.ships) {
      let model = this.models.get(s.id);
      if (!model) {
        const root = this.template.clone(true);
        model = {
          root,
          mounts: [
            root.getObjectByName("bow")!,
            root.getObjectByName("stern")!,
          ],
        };
        this.models.set(s.id, model);
        this.scene.add(root);
      }
      const { root, mounts } = model;
      root.visible =
        s.status !== "sunk" && (s === w.player || sees(w.player, s));
      root.position.set(
        s.x,
        0.1 * Math.sin(this.timer * 1.3) - s.sinking * 2.3,
        s.z,
      );
      root.rotation.order = "YXZ";
      root.rotation.set(
        0.012 * Math.sin(this.timer) + s.sinking * 0.07,
        -s.heading,
        0.023 * Math.sin(this.timer * 0.83) +
          s.rudder * s.speed * 0.002 +
          s.sinking * 0.15,
      );
      mounts.forEach((m, i) => (m.rotation.y = -s.arms.turrets[i].angle));
    }
  }
  private trail = new Float32Array(180 * 3);
  private wake: T.Points<T.BufferGeometry, T.ShaderMaterial>;
  private life = new Float32Array(180);
  private tip = 0;
  private timer = 0;
  private cursor = 0;
  private count = 105;
  private center = new T.Vector3();
  private observer: ResizeObserver;
  private disposed = false;
  rig = new CameraRig();
  constructor(
    private host: HTMLElement,
    quality: Quality,
  ) {
    this.scene.background = new T.Color(0x39616a);
    this.scene.add(
      this.sea,
      this.combat.mesh,
      terrain(),
      new T.HemisphereLight(0xe8f3f3, 0x758b8d, 2),
    );
    this.light.position.set(-50, 85, -40);
    this.light.shadow.camera.left = -48;
    this.light.shadow.camera.right = 48;
    this.light.shadow.camera.top = 48;
    this.light.shadow.camera.bottom = -48;
    this.light.shadow.normalBias = 0.08;
    this.scene.add(this.light, this.light.target);
    const border = new T.BufferGeometry().setFromPoints(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ].map(([x, z]) => new T.Vector3(x * limit, 0.55, z * limit)),
    );
    const line = new T.Line(
      border,
      new T.LineDashedMaterial({ color: 0xf2c575, dashSize: 5, gapSize: 3 }),
    );
    line.computeLineDistances();
    this.scene.add(line);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(this.trail, 3));
    geo.setAttribute("age", new T.BufferAttribute(this.life, 1));
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { size: { value: 10 } },
      vertexShader: `attribute float age; varying float fade; uniform float size;void main(){fade=age;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*(1.4-age*.6);}`,
      fragmentShader: `varying float fade;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.76,.89,.87,fade*.26*(1.-smoothstep(.2,1.,r)));}`,
    });
    this.wake = new T.Points(geo, mat);
    this.wake.frustumCulled = false;
    this.scene.add(this.wake);
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Océano y destructor en tres dimensiones",
    );
    host.appendChild(this.renderer.domElement);
    this.quality(quality);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
  }
  quality(q: Quality) {
    this.profile = q;
    const [ratio, shadow, effects, count] = levels[q];
    this.count = count;
    this.tip %= count;
    this.life.fill(0);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, ratio));
    this.renderer.shadowMap.enabled = shadow > 0;
    this.light.castShadow = shadow > 0;
    this.light.shadow.mapSize.set(shadow || 256, shadow || 256);
    this.light.shadow.map?.dispose();
    this.light.shadow.map = null;
    this.sea.material.uniforms.effects.value = effects;
    this.resize();
  }
  private resize() {
    this.renderer.setSize(this.host.clientWidth, this.host.clientHeight);
  }
  draw(w: Session, dt: number) {
    const s = w.player;
    this.timer += dt;
    this.sea.material.uniforms.vesselPose.value.set(
      s.x,
      s.z,
      s.heading,
      s.speed,
    );
    this.sea.material.uniforms.time.value = this.timer;
    this.fleet(w);
    this.combat.draw(w, this.profile);
    const focus = this.models.get(s.id)!.root.position;
    this.center.lerp(focus, 1 - Math.exp(-dt * 6));
    const [x, y, z] = this.rig.offset();
    this.camera.position.set(this.center.x + x, y, this.center.z + z);
    this.camera.lookAt(this.center.x, 0, this.center.z);
    const h = this.rig.range / 2,
      width = (h * this.host.clientWidth) / Math.max(1, this.host.clientHeight);
    Object.assign(this.camera, {
      left: -width,
      right: width,
      top: h,
      bottom: -h,
    });
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.light.position.set(s.x - 50, 85, s.z - 40);
    this.light.target.position.copy(focus);
    for (let i = 0; i < this.count; i++)
      this.life[i] = Math.max(0, this.life[i] - dt * 0.24);
    this.cursor += (Math.abs(s.speed) * dt * this.count) / 90;
    while (this.cursor >= 1) {
      this.cursor--;
      const i = this.tip++ % this.count,
        side = (i % 2 ? 1 : -1) * (1 + Math.random() * 1.1);
      const back = vessel.length * 0.47 * Math.sign(s.speed);
      this.trail.set(
        [
          s.x - back * Math.sin(s.heading) + side * Math.cos(s.heading),
          0.34,
          s.z + back * Math.cos(s.heading) + side * Math.sin(s.heading),
        ],
        3 * i,
      );
      this.life[i] = 1;
    }
    this.wake.geometry.attributes.age.needsUpdate = true;
    this.wake.geometry.attributes.position.needsUpdate = true;
    this.wake.material.uniforms.size.value =
      ((this.host.clientHeight * this.renderer.getPixelRatio()) /
        this.rig.range) *
      1.6;
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.observer.disconnect();
    const mats = new Set<T.Material>(),
      geos = new Set<T.BufferGeometry>();
    this.scene.add(this.template);
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
        geos.add(o.geometry);
        for (const m of [o.material].flat()) mats.add(m);
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    this.light.shadow.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
