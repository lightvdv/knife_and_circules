import * as T from "three";
import {
  scene,
  camera,
  patches,
  halo,
  createWorld,
  lights,
  wind,
  water,
  relic,
  ground,
  clear,
  sites,
  clamp,
  sin,
  cos,
  PI,
  min,
  max,
} from "./world.js";
import { human, animal } from "./actors.js";
export let renderer, hero, horse, mirra, trader;
const skyLight = new T.HemisphereLight(0xc0deff, 0x967966, 1),
  sun = new T.DirectionalLight(0xfff4da, 2),
  lamps = [],
  aim = new T.Vector3(),
  sky = new T.Mesh(
    new T.SphereGeometry(360, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { day: { value: 0 }, time: { value: 0 }, flash: { value: 0 } },
      vertexShader:
        "varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform float day,time,flash;
float hash(vec2 p){return fract(sin(dot(p,vec2(13.7,78.13)))*43758.545);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(dir);vec2 uv=d.xz/(max(.0,d.y)+.12)*2.+time*.009;
float c=.0,a=.55;for(int i=0;i<6;i++){c+=noise(uv)*a;uv=uv*2.12+4.;a*=.49;}
float m=length(d-normalize(vec3(.28,.28,-1.)));
vec3 col=mix(vec3(.018,.048,.085),vec3(.18,.43,.64),day)*(1.35-d.y);
col+=vec3(.46,.64,.81)*pow(max(0.,1.-m),6.)+.8*(1.-smoothstep(.031,.033,m));
col=mix(col,vec3(.009,.014,.024)+day*.3,smoothstep(.28,.78,c)*.91);
col=mix(vec3(.113,.188,.235)+day*.35,col,smoothstep(-.04,.2,d.y));
gl_FragColor=vec4(col+flash*.46,1.);
#include <colorspace_fragment>
}`,
    }),
  );
const vapour = [];
let embers;
function particles() {
  for (let i = 0; i < 52; i++) {
    let chimney = i < 18;
    let o = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: chimney ? 0x544f4e : 0xb1c5ca,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    let x = chimney
      ? 2 + (i % 2 ? 1 : -1) * (i % 3 === 1 ? 14 : 10)
      : sin(i * 53) * 46;
    let z = chimney ? (i % 3) * 14 - 4 : cos(i * 93) * 90;
    vapour.push({ o, x, z, chimney });
    scene.add(o);
  }
  let g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(120 * 3), 3),
  );
  embers = new T.Points(
    g,
    new T.PointsMaterial({
      color: 0xffb15a,
      size: 0.048,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  embers.frustumCulled = false;
  scene.add(embers);
}
function atmosphere(t, inside) {
  vapour.forEach(({ o, x, z, chimney }, i) => {
    o.visible = !inside;
    if (inside) return;
    let age = (t * 0.18 + i * 0.293) % 1,
      r = age * 5;
    o.material.opacity = chimney ? 0.43 * sin(age * PI) : 0.19;
    o.position.set(
      x + (chimney ? age * 2 : sin(i + t * 0.13) * 8),
      chimney ? 7 + r : ground(x, z) + 1.3,
      z,
    );
    o.scale.set(chimney ? 2 + r : 35, chimney ? 3 + r : 5, 1);
  });
  let attr = embers.geometry.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    let b = lights[i % 6].position,
      age = (t * 0.63 + i * 0.27) % 1;
    attr.setXYZ(
      i,
      b.x + 0.4 * sin(i * 92 + t) * age,
      b.y + age * age * 1.8,
      b.z + 0.32 * cos(i * 72) * age,
    );
  }
  attr.needsUpdate = true;
}
let rain,
  flashLight,
  lightning = 0,
  detail = 1;
export function resize(quality) {
  if (!renderer) return;
  detail = quality;
  renderer.setPixelRatio(
    min(devicePixelRatio, quality === 0 ? 0.55 : quality === 1 ? 1 : 1.6),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = quality > 0;
  scene.traverse((o) => {
    if (o.material) o.material.needsUpdate = true;
  });
}
export function setup(canvas, quality) {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  scene.background = new T.Color("#15212b");
  scene.fog = new T.FogExp2(0x567183, 0.009);
  scene.add(skyLight, sun, sun.target, sky);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    bottom: -23,
    top: 23,
    near: 0.1,
    far: 115,
  });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.045;
  sun.shadow.bias = -0.0004;
  renderer.shadowMap.type = T.PCFShadowMap;
  for (let i = 0; i < 4; i++) {
    let l = new T.PointLight(0xff8e39, 35, 12);
    scene.add(l);
    lamps.push(l);
  }
  flashLight = new T.PointLight(0xffbc73, 0, 8);
  scene.add(flashLight);
  createWorld();
  particles();
  hero = human("hero");
  horse = animal();
  mirra = human("friend");
  trader = human("friend");
  mirra.root.position.set(-5, 0, 9);
  trader.root.position.set(5, 0, 11);
  let g = new T.BufferGeometry(),
    data = [];
  for (let i = 0; i < 1000; i++) {
    let x = Math.random() * 32 - 16,
      z = Math.random() * 32 - 16,
      y = Math.random() * 18;
    data.push(x, y, z, x + 0.055, y + 0.56, z);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  rain = new T.LineSegments(
    g,
    new T.LineBasicMaterial({
      color: 0xb5c9de,
      opacity: 0.26,
      transparent: true,
      depthWrite: false,
    }),
  );
  scene.add(rain);
  resize(quality);
}
export function weather(p) {
  return p.x < 180 && p.time % 150 < 54;
}
export function render(p, dt, film, aiming, fire, flash) {
  let { x, z, yaw, pitch, time: t, ride } = p,
    y = ground(x, z) + p.jump,
    inside = x > 180,
    day = inside ? 0 : clamp(0.42 - 0.62 * cos(t * 0.019), 0, 1);
  if (absBridge(x, z)) y = p.jump;
  wind.value = t;
  relic.rotation.y = t;
  relic.position.y = 2.6 + 0.18 * sin(t * 2);
  sky.visible = !inside;
  sky.material.uniforms.day.value = day;
  sky.material.uniforms.time.value = t;
  lightning = max(0, lightning - 3 * dt);
  if (flash) lightning = 1;
  sky.material.uniforms.flash.value = lightning;
  scene.fog.color.set("#526e84").lerp(new T.Color("#b4c8d1"), day);
  scene.fog.density = inside ? 0.003 : weather(p) ? 0.0066 : 0.005;
  skyLight.intensity = inside ? 0.78 : 1.02 + day * 0.65 + lightning * 2;
  sun.intensity = inside ? 0 : 1.48 + day * 1.4 + lightning * 4;
  sun.color.set(day > 0.3 ? "#ffdeb0" : "#b3d7ff");
  sun.position.set(x + 24, y + 31, z - 32);
  sun.target.position.set(x, y, z);
  hero.root.position.set(x, y + (ride ? 1 : 0), z);
  hero.root.rotation.y = -yaw;
  hero.pose(p.walk, p.speed, p.crouch || film > 3, ride, p.w, p.mask, fire);
  horse.root.position.set(p.hx, ground(p.hx, p.hz), p.hz);
  horse.root.rotation.y = ride ? -yaw : 1.15;
  horse.pose(p.walk, ride ? p.speed : 0);
  horse.root.visible = !inside;
  if (ride) horse.root.position.set(x, y, z);
  for (let o of [mirra, trader]) {
    o.root.visible = !inside;
    o.root.rotation.y = Math.atan2(
      o.root.position.x - x,
      o.root.position.z - z,
    );
    o.pose(t, 0.04);
  }
  for (let a of sites) {
    if (a.id === "horse") {
      a.x = p.hx;
      a.z = p.hz;
      a.y = ground(a.x, a.z);
    }
    a.o.visible =
      !p.taken.includes(a.id) && a.id !== "end" && !(ride && a.id === "horse");
    a.o.position.set(a.x, a.y + 2.35 + 0.1 * sin(2 * t), a.z);
    a.o.rotation.y = t * 1.7;
  }
  let height = ride ? 2.75 : p.crouch ? 1.15 : 1.65;
  let dist = aiming ? 1.65 : ride ? 6 : 4.35,
    side = aiming ? 0.64 : 0.72;
  if (film > 0) {
    dist = 4 + film * 0.29;
    side = 0.7 + film * 0.09;
    pitch = 0.045 - film * 0.003;
    height = 1.56 + film * 0.023;
  }
  let dx = -sin(yaw) * dist * cos(pitch) + side * cos(yaw),
    dz = cos(yaw) * dist * cos(pitch) + side * sin(yaw),
    k = 1;
  while (k > 0.06 && !clear(x, z, x + dx * k, z + dz * k)) k -= 0.07;
  let cx = x + dx * k,
    cz = z + dz * k;
  camera.position.set(
    cx,
    clamp(
      y + height + sin(pitch) * dist * k + (aiming ? 0.04 : 0.38),
      ground(cx, cz) + 0.35,
      inside ? 8.5 : 100,
    ),
    cz,
  );
  camera.rotation.order = "YXZ";
  camera.rotation.set(-pitch, -yaw, 0, "YXZ");
  camera.fov = aiming ? 38 : film > 0 ? 52 : 65;
  camera.updateProjectionMatrix();
  hero.root.visible = k > 0.21;
  sky.position.copy(camera.position);
  flashLight.position.set(x + sin(yaw), y + height, z - cos(yaw));
  flashLight.intensity = fire && p.w < 2 ? fire * 20 : 0;
  lights.forEach((l) => {
    l.userData.d = (l.position.x - x) ** 2 + (l.position.z - z) ** 2;
    l.scale.setScalar(5 + 0.38 * sin(t * 13 + l.position.x));
  });
  lights.sort((a, b) => a.userData.d - b.userData.d);
  atmosphere(t, inside);
  lamps.forEach((l, i) => {
    l.position.copy(lights[i].position);
    l.intensity = 54 + sin(t * 15 + i) * 6;
  });
  rain.visible = weather(p);
  rain.position.set(x, y - 3, z);
  if (rain.visible) {
    let a = rain.geometry.attributes.position;
    for (let i = 0; i < a.count; i += 2) {
      let h = a.getY(i) - dt * 16;
      if (h < 0) h += 18;
      a.setY(i, h);
      a.setY(i + 1, h + 0.56);
    }
    a.needsUpdate = true;
  }
  water.forEach(
    (o) => (o.position.x = ((o.position.x + 76 + dt * 1.5) % 152) - 76),
  );
  for (let mesh of patches) {
    const { center: b, radius: r } = mesh.boundingSphere,
      m = mesh.material;
    let range = m.userData.grass
      ? detail
        ? 38
        : 19
      : m.userData.soft
        ? detail
          ? 108
          : 63
        : 196;
    mesh.visible =
      inside === b.x > 180 && Math.hypot(b.x - x, b.z - z) < range + r;
    if (m.userData.soft)
      m.color.setScalar(0.26 + day * 0.56 + lightning * 0.17);
  }
  for (let o of water) o.visible = !inside && Math.abs(z - 38) < 46;
  renderer.render(scene, camera);
}
function absBridge(x, z) {
  return z > 32 && z < 44 && (Math.abs(x) < 3 || Math.abs(x + 52) < 2);
}
