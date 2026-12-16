import * as T from "three";
import { vessel } from "../game/world";
export function destroyer() {
  const g = new T.Group();
  const steel = new T.MeshStandardMaterial({
      color: 0x687b80,
      roughness: 0.66,
    }),
    dark = new T.MeshStandardMaterial({ color: 0x29383b }),
    deck = new T.MeshStandardMaterial({ color: 0x807d70 }),
    glass = new T.MeshStandardMaterial({ color: 0x213a42 });
  function add(
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(
    w: number,
    h: number,
    l: number,
    x: number,
    y: number,
    z: number,
    m: T.Material = steel,
  ) {
    return add(new T.BoxGeometry(w, h, l), m, x, y, z);
  }
  function cyl(
    a: number,
    b: number,
    h: number,
    x: number,
    y: number,
    z: number,
    m: T.Material = steel,
    n = 12,
  ) {
    return add(new T.CylinderGeometry(a, b, h, n), m, x, y, z);
  }
  function spar(a: T.Vector3, b: T.Vector3, r: number, m: T.Material = dark) {
    const d = b.clone().sub(a),
      c = a.clone().lerp(b, 0.5),
      mesh = cyl(r, r, d.length(), c.x, c.y, c.z, m, 6);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  }
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  const stations = [
    [-0.5, 0.015],
    [-0.41, 0.45],
    [-0.29, 0.81],
    [-0.15, 1],
    [0.23, 0.96],
    [0.42, 0.76],
    [0.49, 0.48],
    [0.5, 0.08],
  ];
  const vertices: number[] = [],
    indices: number[] = [];
  for (const [p, w] of stations) {
    const z = p * vessel.length,
      b = (w * vessel.beam) / 2,
      h = 1.12 + Math.max(0, -p - 0.2) * 1.7;
    for (const [x, y] of [
      [-b, h],
      [-b * 0.83, -0.3],
      [0, -1.1],
      [b * 0.83, -0.3],
      [b, h],
    ])
      vertices.push(x, y, z);
  }
  for (let j = 0; j < stations.length - 1; j++)
    for (let k = 0; k < 5; k++) {
      const a = j * 5 + k,
        b = j * 5 + ((k + 1) % 5);
      indices.push(a, b, b + 5, a, b + 5, a + 5);
    }
  const hull = new T.BufferGeometry();
  hull.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  hull.setIndex(indices);
  hull.computeVertexNormals();
  steel.side = T.DoubleSide;
  deck.side = T.DoubleSide;
  for (let j = 0; j < stations.length - 1; j++) {
    hull.addGroup(j * 30, 24, 0);
    hull.addGroup(j * 30 + 24, 6, 1);
  }
  const hm = new T.Mesh(hull, [steel, deck]);
  hm.castShadow = true;
  hm.receiveShadow = true;
  g.add(hm);
  box(2.9, 1.1, 6.4, 0, 1.65, -2.8);
  cyl(1.45, 1.65, 1.3, 0, 2.85, -4.3, steel, 8);
  cyl(1.48, 1.46, 0.42, 0, 3.65, -4.3, glass, 8);
  cyl(1.55, 1.55, 0.14, 0, 3.95, -4.3, steel, 8);
  for (const z of [-0.5, 3.3]) {
    cyl(0.64, 0.83, 2.95, 0, 2.68, z);
    cyl(0.68, 0.68, 0.49, 0, 4.25, z, dark);
  }
  for (const z of [-9, 9]) {
    const start = g.children.length;
    cyl(0.94, 1.18, 0.8, 0, 1.65, z, steel, 8);
    for (const x of [-0.32, 0.32])
      spar(v(x, 1.9, z), v(x, 2.15, z - 2.9), 0.12);
    const pieces = g.children.slice(start),
      pivot = new T.Group();
    pivot.name = z < 0 ? "bow" : "stern";
    pivot.position.z = z;
    for (const piece of pieces) {
      piece.position.z -= z;
      pivot.add(piece);
    }
    g.add(pivot);
    if (z > 0) pivot.rotation.y = Math.PI;
  }
  for (const z of [1, 1.55, 2.1]) {
    const tube = cyl(0.18, 0.18, 2.6, 0, 2.17, z, dark);
    tube.rotation.z = Math.PI / 2;
  }
  for (const [z, h] of [
    [-2.9, 8.2],
    [5.7, 6.6],
  ]) {
    spar(v(0, 1, z), v(0, h, z), 0.1);
    spar(v(-1.6, h - 1, z), v(1.6, h - 1, z), 0.07);
    for (const x of [-1.4, 1.4])
      spar(v(x, 1.25, z + 1.5), v(0, h - 0.7, z), 0.038);
  }
  spar(v(0, 7.8, -2.9), v(0, 6.25, 5.7), 0.026);
  for (const side of [-1, 1]) {
    const boat = add(
      new T.SphereGeometry(1, 10, 6),
      deck,
      side * 1.48,
      1.7,
      2.4,
    );
    boat.scale.set(0.36, 0.36, 1.7);
    for (let i = -8; i <= 8; i += 2) {
      const x = side * (Math.abs(i) > 6 ? 1.7 : 1.96);
      spar(v(x, 1.2, i), v(x, 1.68, i), 0.035);
      if (i < 8) spar(v(x, 1.68, i), v(x, 1.68, i + 2), 0.025);
    }
  }
  return g;
}
