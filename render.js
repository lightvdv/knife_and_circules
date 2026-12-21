import { soldier } from "./soldier.js";
import { cinema } from "./cinema.js";
import { feet, wetness, clock, daylight, skyImage } from "./materials.js";
let filmPass;
import * as T from "three";
import {
  scene,
  camera,
  patches,
  halo,
  createWorld,
  lights,
  wind,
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
const rim = new T.DirectionalLight(0xb6d9ff, 1.42);
const skyLight = new T.HemisphereLight(0xc0deff, 0x967966, 1),
  sun = new T.DirectionalLight(0xfff4da, 2),
  lamps = [],
  sky = new T.Mesh(
    new T.SphereGeometry(360, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        skyMap: { value: skyImage },
        day: { value: 0 },
        time: { value: 0 },
        flash: { value: 0 },
      },
      vertexShader:
        "varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform float day,time,flash;
uniform sampler2D skyMap;
void main(){
 vec3 d=normalize(dir);
 vec2 uv=vec2(fract(.577+atan(d.x,-d.z)/6.283+sin(time*.009)*.014),.522+asin(max(0.,d.y))*.35);
 vec3 pic=texture2D(skyMap,uv).rgb;
 float l=pow(dot(pic,vec3(.30,.57,.13)),5.);
 float m=length(d-normalize(vec3(.17,.29,-1.)));
 vec3 col=mix(vec3(.064,.133,.178)*l, pic*pic*.7,day);
 col+=vec3(.47,.66,.74)*pow(max(0.,1.-m),5.)*(.2+1.25*l)+.85*((.3+.7*l)*(1.-smoothstep(.021,.023,m)));
 col=mix(vec3(.105,.166,.195)+day*.31,col,smoothstep(-.04,.27,d.y));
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
      map: halo,
      color: 0xffb15a,
      size: 0.094,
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
    o.material.opacity = chimney
      ? 0.43 * sin(age * PI)
      : 0.17 * clamp((o.position.distanceTo(camera.position) - 6) / 10, 0, 1);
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
    min(
      devicePixelRatio,
      quality === 0 ? 0.84 : quality === 1 ? 1.45 : 2,
      Math.sqrt(
        [1600000, 3200000, 6500000][quality] / (innerWidth * innerHeight),
      ),
    ),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  filmPass.resize(quality);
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
    antialias: true,
    powerPreference: "high-performance",
  });
  filmPass = cinema(renderer, camera);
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
    let l = new T.PointLight(0xff791d, 35, 12);
    scene.add(l);
    lamps.push(l);
  }
  flashLight = new T.PointLight(0xffbc73, 0, 8);
  scene.add(flashLight);
  createWorld();
  particles();
  hero = soldier();

  scene.add(rim, rim.target);
  rim.position.set(-5, 4, 4);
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
    data.push(x, y, z, x + 0.055, y + 0.36, z);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  rain = new T.LineSegments(
    g,
    new T.LineBasicMaterial({
      color: 0xb5c9de,
      opacity: 0.17,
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
  wind.value = clock.value = t;
  daylight.value = day;
  wetness.value = weather(p) ? 1 : 0.28;
  relic.rotation.y = t;
  relic.position.y = 2.6 + 0.18 * sin(t * 2);
  sky.visible = !inside;
  sky.material.uniforms.day.value = day;
  sky.material.uniforms.time.value = t;
  lightning = max(0, lightning - 3 * dt);
  if (flash) lightning = 1;
  sky.material.uniforms.flash.value = lightning;
  scene.fog.color.set("#536d79").lerp(new T.Color("#b4c8d1"), day);
  scene.fog.density = inside ? 0.003 : weather(p) ? 0.0046 : 0.004;
  skyLight.intensity = inside ? 0.78 : 0.74 + day * 0.89 + lightning * 2;
  sun.intensity = inside ? 0 : 1.05 + day * 1.8 + lightning * 4;
  sun.color.set(day > 0.3 ? "#ffdeb0" : "#9fcaff");
  rim.intensity = inside ? 0.46 : 0.83;
  sun.position.set(x + 24, y + 31, z - 32);
  sun.target.position.set(x, y, z);
  hero.root.position.set(x, y + (ride ? 1 : 0), z);
  hero.root.rotation.y = -yaw;
  hero.pose(
    p.walk,
    p.speed,
    p.crouch || film > 3,
    ride,
    p.w,
    p.mask,
    fire,
    aiming,
    pitch,
  );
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
  let height = ride ? 2.75 : p.crouch ? 1.05 : 1.49;
  let dist = aiming ? 1.65 : ride ? 5.7 : 3.68,
    side = aiming ? 0.56 : 0.94;
  if (film > 0) {
    dist = 3.68 + film * 0.18;
    side = 0.94 + film * 0.063;
    pitch = 0.034 - film * 0.006;
    height = 1.48 + film * 0.024;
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
      y + height + sin(pitch) * dist * k + (aiming ? 0.04 : 0.136),
      ground(cx, cz) + 0.35,
      inside ? 8.5 : 100,
    ),
    cz,
  );
  camera.rotation.order = "YXZ";
  camera.rotation.set(-pitch, -yaw, 0, "YXZ");
  camera.fov = aiming ? 36 : ride ? 58 : 51;
  camera.updateProjectionMatrix();
  hero.root.visible = k > 0.24;
  sky.position.copy(camera.position);
  flashLight.position.set(x + sin(yaw), y + height, z - cos(yaw));
  flashLight.intensity = fire && p.w < 2 ? fire * 20 : 0;
  lights.forEach((l) => {
    l.userData.d = (l.position.x - x) ** 2 + (l.position.z - z) ** 2;
    l.scale.setScalar(3.32 + 0.32 * sin(t * 13 + l.position.x));
  });
  lights.sort((a, b) => a.userData.d - b.userData.d);
  atmosphere(t, inside);
  lamps.forEach((l, i) => {
    l.position.copy(lights[i].position);
    l.intensity = 27 + sin(t * 15 + i) * 6;
  });
  rain.visible = weather(p);
  rain.position.set(x, y - 3, z);
  if (rain.visible) {
    let a = rain.geometry.attributes.position;
    for (let i = 0; i < a.count; i += 2) {
      let h = a.getY(i) - dt * 16;
      if (h < 0) h += 18;
      a.setY(i, h);
      a.setY(i + 1, h + 0.36);
    }
    a.needsUpdate = true;
  }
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
      m.color.setScalar(
        m.userData.grass
          ? 0.34 + day * 0.29
          : 0.145 + day * 0.68 + lightning * 0.17,
      );
  }
  feet.value.set(x, z, p.jump);
  filmPass.draw(scene, inside);
}
function absBridge(x, z) {
  return z > 32 && z < 44 && (Math.abs(x) < 3 || Math.abs(x + 52) < 2);
}
