import * as T from "three";
import { island, shore, limit, vessel } from "../game/world";
export function ocean() {
  const material = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      vesselPose: { value: new T.Vector4() },
      effects: { value: 1 },
      isle: { value: new T.Vector2(island.x, island.z) },
    },
    vertexShader: `varying vec3 pos;
 uniform float time;
 void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
 pos.y+=.13*sin(pos.x*.18+time*1.2)+.11*sin(pos.z*.23+pos.x*.07-time);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader: `varying vec3 pos;uniform float time;uniform float effects;uniform vec2 isle;
 uniform vec4 vesselPose;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float wave(vec2 p){return sin(p.x*.44+p.y*.19+time)*.31+sin(p.y*.71-p.x*.27-time*1.25+1.5*sin(p.x*.1))*.17+noise(p*.38+time*.21)*.31;}
 void main(){vec2 p=pos.xz;vec2 d=p-isle;float a=atan(d.y,d.x);float coast=length(d)-${island.radius.toFixed(1)}*(1.+.12*sin(3.*a)+.08*cos(5.*a));
 float n=noise(p*.045+time*.023);vec3 deep=mix(vec3(.036,.18,.24),vec3(.085,.34,.39),n);
 vec3 col=mix(vec3(.22,.57,.53),deep,smoothstep(0.,32.,coast));
 float w=wave(p);vec3 norm=normalize(vec3((w-wave(p+vec2(.2,0)))*2.,1.,(w-wave(p+vec2(0,.2)))*2.));
 vec3 view=normalize(cameraPosition-pos);vec3 h=normalize(view+normalize(vec3(-.38,.8,-.32)));
 float glint=pow(max(dot(norm,h),0.),65.);col+=vec3(.63,.65,.58)*glint*effects;
 float detail=noise(p*1.6+vec2(time*.38,0.));
 float foam=smoothstep(.51,.68,w)*detail;col+=vec3(.34,.43,.42)*foam;
 col=mix(col,vec3(.73,.86,.79),(1.-smoothstep(.2,3.,abs(coast-1.3-sin(time+p.x*.2))))*.65);

 vec2 fromShip=p-vesselPose.xy;
 vec2 forward=vec2(sin(vesselPose.z),-cos(vesselPose.z))*sign(vesselPose.w);
 float aft=-dot(fromShip,forward);
 float across=abs(dot(fromShip,vec2(-forward.y,forward.x)));
 float speed=abs(vesselPose.w);
 float plumeLength=6.+speed*2.4;
 float start=${(vessel.length * 0.43).toFixed(2)};
 if(aft>start && aft<start+plumeLength && speed>.05) {
   float age=(aft-start)/plumeLength;
   float width=1.7+age*(2.+speed*.2);
   float edge=across/width;
   float turbulence=noise(p*1.35+vec2(0.,time*.7));
   float wash=(1.-smoothstep(.55,1.3,edge+turbulence*.32))*(1.-age);
   col=mix(col,vec3(.76,.87,.84),wash*(.24+.71*turbulence)*min(1.,speed*.16));
 }
 gl_FragColor=vec4(col,1.);}`,
  });
  const water = new T.Mesh(
    new T.PlaneGeometry(limit * 5, limit * 5, 180, 180),
    material,
  );
  water.rotation.x = -Math.PI / 2;
  return water;
}
export function terrain() {
  const g = new T.Group(),
    v: number[] = [],
    colors: number[] = [],
    idx: number[] = [];
  const rings = [
    [0.01, 11, 0x707c51],
    [0.34, 10, 0x62754e],
    [0.62, 6.4, 0x80905e],
    [0.81, 3.2, 0x969667],
    [0.9, 1.1, 0xc9b483],
    [1, 0, 0xdcc9a2],
    [1.06, -1.5, 0xccbb98],
  ];
  for (const [r, h, col] of rings)
    for (let j = 0; j < 96; j++) {
      const a = (j * Math.PI) / 48,
        rad = shore(a) * r;
      v.push(
        Math.cos(a) * rad,
        h * (1 + 0.14 * Math.cos(a * 4)),
        Math.sin(a) * rad,
      );
      const c = new T.Color(col);
      colors.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < 96; j++) {
      const a = i * 96 + j,
        b = i * 96 + ((j + 1) % 96);
      idx.push(a, b, a + 96, b, b + 96, a + 96);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const land = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  land.receiveShadow = true;
  g.add(land);
  const trees = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 7),
    new T.MeshStandardMaterial({ color: 0x476948 }),
    190,
  );
  const obj = new T.Object3D();
  for (let i = 0; i < 190; i++) {
    const a = i * 2.39996,
      r = 0.76 * Math.sqrt((i + 0.5) / 190),
      s = 1.65 + 0.9 * Math.sin(i * 2.1);
    const k = rings.findIndex((t) => t[0] >= r),
      lo = rings[Math.max(0, k - 1)],
      hi = rings[k];
    const y =
      (lo[1] +
        ((hi[1] - lo[1]) * (r - lo[0])) / Math.max(0.01, hi[0] - lo[0])) *
      (1 + 0.14 * Math.cos(a * 4));
    obj.position.set(
      Math.cos(a) * shore(a) * r,
      y + s,
      Math.sin(a) * shore(a) * r,
    );
    obj.scale.set(s, 3 * s, s);
    obj.updateMatrix();
    trees.setMatrixAt(i, obj.matrix);
  }
  trees.castShadow = true;
  g.add(trees);
  g.position.set(island.x, 0, island.z);
  return g;
}
