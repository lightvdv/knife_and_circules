import {
  timber,
  plaster,
  tiles,
  straw,
  bark,
  boulder,
  paving,
  riverMat,
  photo,
} from "./materials.js";
import * as T from "three";
export const { sin, cos, PI, abs, max, min, hypot } = Math,
  clamp = (x, a, b) => max(a, min(b, x)),
  tau = 2 * PI;
let seed = 1347;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, 1, 0.07, 430),
  walls = [],
  lights = [],
  trees = [],
  marks = [],
  wind = { value: 0 };
export const ground = (x, z) =>
  x > 180
    ? 0
    : z < -42
      ? 12
      : z < -10
        ? 12 * ((-10 - z) / 32) ** 1.35
        : z > 32 && z < 44
          ? -1.25 * min(1, (z - 32) / 3, (44 - z) / 3)
          : z > 48
            ? min(8, (z - 48) * 0.135) +
              min(1, (z - 48) / 10) *
                (0.6 * sin(x * 0.27) * sin(z * 0.2) + 0.38 * cos(z * 0.5))
            : 0;
export const floor = (x, z) =>
  z >= 32 && z <= 44 && (abs(x) < 2.9 || abs(x + 52) < 2) ? 0 : ground(x, z);
export function block(x, z, w, d) {
  walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
const trunks = new Map();
function trunkKey(x, z) {
  return Math.round(x / 3) * 1000 + Math.round(z / 3);
}
export function collide(x, z, r = 0.38) {
  if (
    trunks
      .get(trunkKey(x, z))
      ?.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < (r + 0.13) ** 2)
  )
    return true;
  return walls.some(
    (b) => x + r > b[0] && x - r < b[2] && z + r > b[1] && z - r < b[3],
  );
}
export function clear(x, z, X, Z) {
  let u = X - x || 0.00001,
    v = Z - z || 0.00001;
  for (let b of walls) {
    let a = (b[0] - x) / u,
      c = (b[2] - x) / u,
      e = (b[1] - z) / v,
      f = (b[3] - z) / v;
    if (max(min(a, c), min(e, f), 0) < min(max(a, c), max(e, f), 1))
      return false;
  }
  return true;
}
const mats = new Map(),
  shapes = {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(0.5, 12, 10),
    rock: new T.DodecahedronGeometry(0.5),
    post: new T.CylinderGeometry(0.46, 0.5, 1, 12),
    cone: new T.ConeGeometry(0.5, 1, 12),
    roof: new T.ConeGeometry(0.72, 1, 4).rotateY(PI / 4),
    plane: new T.PlaneGeometry(),
  };
export function mat(c) {
  if (typeof c != "string") return c;
  if (!mats.has(c))
    mats.set(
      c,
      c.startsWith("!")
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.86 }),
    );
  return mats.get(c);
}
const batches = new Map();
export function part(parent, type, c, x, y, z, w, h, d, rot = 0) {
  let g = shapes[type] || type,
    m = mat(c),
    o = parent ? new T.Mesh(g, m) : new T.Object3D();
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.y = rot;
  if (parent) {
    parent.add(o);
    o.castShadow = true;
    o.receiveShadow = true;
  } else {
    let chunk = m.userData.soft
      ? m.userData.grass
        ? 12
        : 32
      : m === boulder || m === bark
        ? 28
        : 0;
    let k =
      g.id +
      "_" +
      m.id +
      (chunk
        ? "_" + Math.floor(x / chunk) + "_" + Math.floor(z / chunk)
        : x > 180
          ? "_room" + Math.round((x - 300) / 40)
          : "_land");
    if (!batches.has(k)) batches.set(k, { g, m, list: [] });
    batches.get(k).list.push(o);
  }
  return o;
}
const obj = (...a) => part(null, ...a),
  box = (...a) => obj("box", ...a),
  post = (...a) => obj("post", ...a);
export const patches = [];
function flush() {
  for (let { g, m, list } of batches.values()) {
    let mesh = new T.InstancedMesh(g, m, list.length);
    list.forEach((o, i) => {
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.receiveShadow = !m.userData.soft;
    mesh.computeBoundingSphere();
    patches.push(mesh);
    mesh.castShadow = !m.isMeshBasicMaterial && !m.userData.soft;
    scene.add(mesh);
  }
  batches.clear();
}
function texture(fn, size = 512) {
  let el = document.createElement("canvas");
  el.width = el.height = size;
  let c = el.getContext("2d");
  fn(c, size);
  let t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const brick = photo("mossy_stone_wall_Diffuse");
function masonry(map, scale) {
  let m = new T.MeshStandardMaterial({
    map,
    normalMap: photo("mossy_stone_wall_nor_gl", true),
    roughness: 0.8,
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
#ifdef USE_INSTANCING
vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
vMapUv=vec2(abs(normal.y)>.7?q.x:(abs(normal.x)>.6?q.z:q.x),abs(normal.y)>.7?q.z:q.y)*${scale.toFixed(3)};
vNormalMapUv=vMapUv;
#endif`,
    );
  };
  m.customProgramCacheKey = () => "" + scale;
  return m;
}
const stone = masonry(brick, 0.32),
  wood = timber,
  slate = tiles,
  gold = "#dbaa55",
  lit = "!#ffc26a",
  dark = "#151619",
  red = "#852720";
export const halo = texture((c, n) => {
  let g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, "white");
  g.addColorStop(0.16, "#ffffff66");
  g.addColorStop(0.55, "#ffffff15");
  g.addColorStop(1, "#ffffff00");
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
}, 128);
export function glow(x, y, z, color, size) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      fog: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  scene.add(s);
  return s;
}
const fireMat = new T.SpriteMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  fog: false,
});
fireMat.onBeforeCompile = (s) => {
  s.uniforms.wind = wind;
  s.vertexShader =
    "varying vec2 flameUV;\n" +
    s.vertexShader.replace(
      "#include <uv_vertex>",
      "#include <uv_vertex>\nflameUV=uv;",
    );
  s.fragmentShader =
    "varying vec2 flameUV;uniform float wind;\n" +
    s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 float h=flameUV.y;
 float f=sin(23.*h-wind*17.)*.05+sin(h*8.-wind*7.)*.105;
 float x=abs(flameUV.x-.5+f*h-.13*h*h);
 float k=1.-smoothstep(.0,.29+.04*sin(h*29.+wind*17.),x+pow(h,1.6)*.28);
 k*=smoothstep(0.,.13,h);
 outgoingLight=mix(vec3(2.,.33,.015),vec3(2.,1.7,.83),smoothstep(.2,.63,k));
 diffuseColor.a=k;
 #include <opaque_fragment>`,
    );
};
function torch(x, y, z) {
  post(bark, x, y + 0.8, z, 0.11, 1.6, 0.11);
  for (let h of [0.45, 1.17, 1.29, 1.34, 1.4])
    post(dark, x, y + h, z, 0.136, 0.032, 0.136);
  for (let j = 0; j < 6; j++)
    post(
      dark,
      x + 0.12 * sin((j * PI) / 3),
      y + 1.68,
      z + 0.12 * cos((j * PI) / 3),
      0.022,
      0.24,
      0.022,
    );
  post(dark, x, y + 1.75, z, 0.32, 0.02, 0.32);
  post(dark, x, y + 1.55, z, 0.24, 0.19, 0.24);
  const blaze = new T.Sprite(fireMat);
  blaze.position.set(x, y + 1.925, z);
  blaze.scale.set(0.46, 0.87, 1);
  scene.add(blaze);
  lights.push(glow(x, y + 1.9, z, "#ff7722", 5));
}
function banner(x, y, z) {
  box(red, x, y, z, 1.9, 5, 0.12);
  for (let n of [-0.84, 0.84]) box(gold, x + n, y, z + 0.075, 0.05, 5, 0.05);
  box(gold, x, y + 0.4, z + 0.075, 0.16, 2.5, 0.05);
  box(gold, x, y + 0.8, z + 0.08, 1.2, 0.18, 0.05);
}
function tower(x, z, r, h, roof = true) {
  let y = ground(x, z);
  post(stone, x, y + h / 2 - 2, z, r * 2, h + 4, r * 2);
  block(x, z, r * 1.8, r * 1.8);
  for (let j of [0, 0.55, 0.94, 1])
    post(stone, x, y + j * h, z, r * 2.16, 0.54, r * 2.16);
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12;
    box(
      stone,
      x + r * sin(a),
      y + h + 0.65,
      z + r * cos(a),
      r * 0.3,
      1.3,
      0.7,
      a,
    );
    for (let k = 4; k < h - 1; k += 4)
      box(
        rand() < 0.62 ? lit : dark,
        x + r * 0.99 * sin(a),
        y + k,
        z + r * 0.99 * cos(a),
        0.42,
        1.5,
        0.42,
        a,
      );
  }
  if (roof) {
    for (let j = 0; j < 6; j++) {
      let a = (j * PI) / 3;
      let u = x + r * 0.885 * sin(a),
        v = z + r * 0.885 * cos(a);
      post(stone, u, y + h * 0.51, v, 0.62, h, 0.62);
      post(stone, u, y + h + 1.1, v, 0.89, 2.2, 0.89);
      obj("cone", slate, u, y + h + 3.5, v, 1.25, 3.5, 1.25);
    }
    obj("cone", slate, x, y + h + r * 1.32, z, 2.38 * r, r * 2.65, 2.38 * r);
    post(gold, x, y + h + r * 2.65, z, 0.13, 3, 0.13);
    box(red, x + 1, y + h + r * 2.65 + 1, z, 2, 0.8, 0.08);
  }
}
function wall(x, z, w, d, h = 10) {
  let y = ground(x, z);
  block(x, z, w, d);
  box(stone, x, y + h / 2 - 2, z, w, h + 4, d);
  box(stone, x, y + h, z, w + 0.32, 0.55, d + 0.32);
  for (let i = 1; i < max(w, d); i += 2)
    box(
      stone,
      x + (w > d ? i - w / 2 : 0),
      y + h + 0.8,
      z + (w > d ? 0 : i - d / 2),
      1.1,
      1.5,
      1.1,
    );
}
function bridge(x, w) {
  box(wood, x, -0.26, 38, w, 0.5, 12);
  for (let z = 32; z <= 44; z += 0.5) box(timber, x, 0, z, w, 0.09, 0.46);
  for (let s of [-1, 1]) {
    let a = x + (s * w) / 2;
    box(wood, a, 0.8, 38, 0.12, 0.14, 12);
    for (let i = 32; i <= 44; i += 2) post(wood, a, 0.25, i, 0.22, 2, 0.22);
    torch(a, 0, 44);
    torch(a, 0, 32);
  }
}
function house(x, z, w = 8, d = 7) {
  block(x, z, w, d);
  box(plaster, x, 2, z, w, 4, d);
  box(stone, x, 0.31, z, w + 0.18, 0.65, d + 0.18);
  let rh = 3.4 + 0.7 * sin(z * 0.25 + x);
  obj(
    "roof",
    z === 10 ? tiles : straw,
    x,
    3.81 + rh * 0.5,
    z,
    w + 1.6,
    rh,
    d + 1.6,
  );
  for (let i of [-1, 1]) {
    for (let n of [0, 2, 3.9])
      box(wood, x, n, z + (i * d) / 2, w + 0.25, 0.2, 0.22);
    for (let n = -w / 2; n <= w / 2; n += 2)
      box(wood, x + n, 2, z + (i * d) / 2, 0.19, 4.2, 0.2);
    for (let n of [-2.9, 2.9]) {
      box(lit, x + n, 1.65, z + (i * d) / 2, 1.1, 1.35, 0.08);
      box(wood, x + n, 1.65, z + (i * d) / 2, 0.12, 1.4, 0.16);
    }
    box(wood, x, 1.2, z + (i * d) / 2, 1.6, 2.4, 0.1);
    box(lit, x + (i * w) / 2, 1.9, z, 0.09, 1.2, 1.4);
    const u = x + i * w * 0.5;
    for (let a of [-1, 1]) {
      box(wood, u, 1.9 + a * 0.64, z, 0.29, 0.109, 1.77);
      box(wood, u, 1.9, z + a * 0.72, 0.21, 1.35, 0.14);
      box(
        wood,
        u + i * 0.103,
        1.9,
        z + a * 1.01,
        0.13,
        1.25,
        0.49,
        a * i * 0.4,
      );
      box(wood, u, 1.9, z + a * 3.28, 0.22, 4, 0.18);
      for (let y of [1.57, 2.22])
        box(
          wood,
          u + i * 0.2,
          y,
          z + a * 1.01,
          0.069,
          0.065,
          0.49,
          a * i * 0.4,
        );
    }
    for (let j = -2; j <= 2; j++)
      box(wood, u, 1.9, z + j * 0.232, 0.145, 1.24, 0.039);
    box(wood, u, 1.92, z, 0.144, 0.057, 1.4);
    box(wood, u, 3.7, z, 0.32, 0.2, d + 0.71);
    for (let j = -3; j <= 3; j++) box(wood, u, 3.67, z + j, 0.96, 0.187, 0.172);
    for (let k of [-1, 1])
      box(wood, x + (i * w) / 2, 2, z + k * 1.4, 0.2, 4.5, 0.18).rotation.x =
        k * 0.62;
  }
  box(stone, x + 2, 5, z, 1, 5, 1);
  torch(x - Math.sign(x) * (w / 2 + 0.7), 0, z + 2);
  for (let n = 0; n < 3; n++)
    post(wood, x - 2 + n, 0.55, z + 4, 0.94, 1.1, 0.94);
}
function terrain() {
  const g = new T.PlaneGeometry(360, 360, 222, 222).rotateX(-PI / 2),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i),
      v = ground(x, z),
      edge = max(abs(x) - 80, abs(z) - 119, 0);
    p.setY(
      i,
      v +
        edge * (0.34 + 0.18 * sin(x * 0.15 + z * 0.09) + 0.12 * cos(z * 0.27)) +
        rand() * 0.08 -
        0.06,
    );
  }
  g.computeVertexNormals();
  let land = new T.Mesh(g, paving);
  land.receiveShadow = true;
  scene.add(land);
  let river = part(scene, "plane", riverMat, 0, -0.34, 38, 190, 11, 1);
  river.rotation.x = -PI / 2;
}
const treeTex = new T.TextureLoader().load(
  typeof TREE === "string" ? TREE : "tree.png",
);
treeTex.colorSpace = T.SRGBColorSpace;
function vegetation() {
  function sway(m, amp) {
    m.onBeforeCompile = (s) => {
      s.uniforms.wind = wind;
      s.vertexShader =
        "uniform float wind;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
transformed.x+=sin(wind*1.7+instanceMatrix[3].x+instanceMatrix[3].z)*uv.y*uv.y*${amp};`,
        );
    };
    m.customProgramCacheKey = () => String(amp);
    m.userData.soft = true;
    return m;
  }
  const pine = sway(
    new T.MeshBasicMaterial({
      color: 0x8b999e,
      map: treeTex,
      alphaTest: 0.33,
      alphaToCoverage: true,
      side: T.DoubleSide,
    }),
    0.014,
  );
  // Один пакет геометрии для пучка изогнутых травинок.
  const tuft = new T.BufferGeometry(),
    pts = [],
    uvs = [],
    grad = [],
    ids = [];
  for (let i = 0; i < 48; i++) {
    let a = i * 2.39996,
      r = 0.43 * Math.sqrt(i / 48),
      h = 0.39 + 0.57 * (0.5 + 0.5 * cos(i * 81.143)),
      w = 0.009 + 0.006 * sin(i * 52.63);
    let x = r * cos(a),
      z = r * sin(a),
      bend = 0.082 + 0.29 * r;
    let j = pts.length / 3;
    for (let k = 0; k < 5; k++) {
      let t = k === 4 ? 1 : k < 2 ? 0 : 0.59,
        b = t * t * bend,
        d = (k % 2 ? 1 : -1) * w * (1 - t * 0.82);
      pts.push(
        x + b * cos(a) + d * sin(a),
        t * h - 0.06,
        z + b * sin(a) - d * cos(a),
      );
      uvs.push(0, t);
      let l = 0.07 + t * (0.43 + 0.19 * sin(i * 47.77));
      grad.push(0.68 * l, l, 0.29 * l);
    }
    ids.push(j, j + 1, j + 2, j + 2, j + 1, j + 3, j + 2, j + 3, j + 4);
  }
  tuft.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  tuft.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  tuft.setAttribute("color", new T.Float32BufferAttribute(grad, 3));
  tuft.setIndex(ids);
  tuft.computeVertexNormals();
  const grass = sway(
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    0.053,
  );
  grass.userData.grass = true;
  const fern = sway(
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
    0.025,
  );
  fern.userData.grass = true;
  const leaves = new T.BufferGeometry(),
    vertices = [],
    tint = [],
    uv = [];
  function blade(x, y, z, a, length, w, dy) {
    for (let k of [0, 1, 2, 0, 2, 3]) {
      const r = [0, 0.4, 1, 0.4][k] * length,
        dx = [0, w, 0, -w][k];
      vertices.push(
        x + r * cos(a) - dx * sin(a),
        y + (dy * r) / length + (k % 2 ? 0.016 : 0),
        z + r * sin(a) + dx * cos(a),
      );
      tint.push(0.24 + k * 0.027, 0.39 + k * 0.028, 0.115 + k * 0.037);
      uv.push(0, y);
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      L = 0.34 + 0.16 * sin(11 * i);
    for (let j = 1; j < 10; j++) {
      const u = j / 10,
        x = L * u * cos(a),
        z = L * u * sin(a),
        y = 0.63 * u - 0.4 * u * u + 0.058 * sin(i) * u;
      for (let k of [-1, 1])
        blade(
          x,
          y,
          z,
          a + k * 1.14,
          0.11 * (1 - u) + 0.035,
          0.014,
          0.052 - 0.056 * u,
        );
      blade(x, y, z, a, L * 0.11, 0.005, 0.059 - 0.08 * u);
    }
  }
  leaves.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  leaves.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
  leaves.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  leaves.computeVertexNormals();
  for (let i = 0; i < 1250; i++) {
    let z = 47 + 76 * (0.5 + 0.5 * sin(i * 831.14)),
      x =
        1.6 * sin(z * 0.14) +
        (i % 2 ? 1 : -1) * (2.05 + 1.9 * (1 + cos(i * 346.7)));
    let y = ground(x, z);
    let r = 0.046 + 0.11 * (1 + sin(1.67 * i));
    obj("rock", boulder, x, y - 0.018, z, r * 1.38, r * 0.71, r, i);
    if (i % 7 === 0) {
      let size = 0.93 + 0.44 * sin(i * 0.572);
      obj(leaves, fern, x, y - 0.03, z, size, size * 1.4, size, i);
    }
  }
  for (let i = 0; i < 1500; i++) {
    let x = rand() * 224 - 112,
      z = rand() * 270 - 135;
    if (
      abs(x) < (z < 93 && z > 47 ? 10 : 6) ||
      (abs(x + 40) < 6 && abs(z + 25) < 6) ||
      (abs(x - 40) < 6 && abs(z + 54) < 6) ||
      (abs(x + 33) < 6 && abs(z - 73) < 6) ||
      (abs(x) < 43 && z < -29 && z > -111) ||
      (z > 30 && z < 46) ||
      (z < 32 && z > -12 && abs(x) < 23) ||
      collide(x, z, 1) ||
      (abs(x + 52) < 3 && z > 10 && z < 60)
    )
      continue;
    let h = 10 + rand() * 15,
      y = ground(x, z) - 0.27;
    for (let n = 0; n < 2; n++)
      obj(
        "plane",
        pine,
        x,
        y + h / 2,
        z,
        h * 0.64,
        h,
        1,
        (n * PI) / 2 + sin(i) * 0.4,
      );
    post(bark, x, y + h * 0.18, z, h * 0.019, h * 0.4, h * 0.019);
    trees.push([x, z]);
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        let k = trunkKey(x, z) + u * 1000 + v;
        if (!trunks.has(k)) trunks.set(k, []);
        trunks.get(k).push([x, z]);
      }
  }
  for (let i = 0; i < 9800; i++) {
    let x = (rand() - 0.5) * (i % 2 ? 150 : 36),
      z = rand() * 175 - 52;
    if (
      abs(x - 1.6 * sin(z * 0.14)) < 2.7 ||
      (z > 32 && z < 44) ||
      abs(z - 10) < 2 ||
      (z < -41 && abs(x) < 36)
    )
      continue;
    let h = 0.23 + rand() ** 2 * 0.64;
    obj(tuft, grass, x, ground(x, z), z, 1.02, h, 1.02, rand() * PI);
    if (i % 8 === 0) {
      let s = rand() ** 3 * 1.4 + 0.1;
      obj("rock", boulder, x, ground(x, z), z, s, s * 0.8, s * 1.6, i);
    }
  }
}
export const sites = [];
function site(x, z, name, id, y = ground(x, z)) {
  let o = part(
    scene,
    new T.OctahedronGeometry(0.14),
    "!#ffd585",
    x,
    y + 2.35,
    z,
    1,
    1.55,
    1,
  );
  sites.push({ x, z, name, id, o, y });
}
function chest(x, z, name, id) {
  let y = ground(x, z);
  box(wood, x, y + 0.36, z, 1.4, 0.7, 0.8);
  for (let a of [-0.48, 0.48]) box(gold, x + a, y + 0.36, z, 0.09, 0.74, 0.84);
  site(x, z, name, id);
}
export const rooms = [
  "Казармы",
  "Темница",
  "Библиотека",
  "Тронный зал",
  "Святилище",
  "Пещера",
];
function castle() {
  for (let s of [-1, 1]) {
    wall(19 * s, -42, 32, 2);
    wall(35 * s, -73, 2, 62);
    tower(s * 34, -43, 4.6, 16);
    tower(s * 34, -102, 5, 20);
    tower(s * 6, -43, 3.25, 14, false);
    banner(10 * s, 19, -40.8);
    banner(29 * s, 19, -40.8);
    torch(s * 2.7, 11.8, -41);
    torch(s * 3, 12, -51);
    tower(s * 12, -90, 4.5, s > 0 ? 38 : 29);
    tower(s * 6, -97, 4, s > 0 ? 43 : 50);
  }
  wall(0, -104, 70, 2);
  box(stone, 0, 28, -102, 29, 31, 4);
  obj("roof", slate, 0, 49, -102, 30, 12, 9);
  for (let i = -3; i <= 3; i++) {
    box(stone, i * 4, 40, -100, 1.1, 12, 1.1);
    obj("cone", slate, i * 4, 49, -100, 2, 7, 2);
  }
  for (let n = 0; n < 7; n++) {
    let x = (n - 3) * 5,
      y = 33 + 9 * cos(x * 0.22) + 3 * sin(n),
      z = -100;
    post(stone, x, y, z, 4.3, 2 * (y - 12), 4.3);
    let top = 2 * y - 12;
    for (let j = 0; j < 4; j++) post(stone, x, top - j * 4, z, 4.7, 0.27, 4.7);
    obj("cone", slate, x, top + 5, z, 5.4, 11, 5.4);
    post(gold, x, top + 11, z, 0.12, 4, 0.12);
    for (let i = -1; i < 2; i++)
      for (let k = 0; k < 4; k++)
        box(lit, x + i * 0.7, top - 2 - k * 4, z + 2, 0.24, 1.9, 0.16);
  }
  box(stone, 0, 20, -42, 7, 5, 2);
  banner(0, 20, -40.8);
  for (let i = -3; i <= 3; i++) post(dark, i, 17.4, -42, 0.12, 1.6, 0.12);
  for (let [i, x, z] of [
    [0, -21, -62],
    [1, 21, -62],
    [2, -21, -84],
    [3, 0, -90],
  ]) {
    let h = i === 3 ? 21 : 8;
    wall(x, z, 15, 12, h);
    obj("roof", slate, x, 12 + h + 4, z, 17, 9, 14);
    box(wood, x, 14, z + 6, 3, 4, 0.28);
    banner(x, 19, z + 6.3);
    for (let s of [-1, 1]) {
      torch(x + s * 2, 12, z + 7);
      for (let n = 4; n < h; n += 4) {
        let u = x + s * 5,
          v = 12 + n;
        box(lit, u, v, z + 6.1, 1, 2.6, 0.2);
        box(wood, u, v, z + 6.23, 0.08, 2.6, 0.06);
        box(wood, u, v + 0.45, z + 6.23, 1, 0.08, 0.06);
        box(stone, u, v - 1.36, z + 6.2, 1.38, 0.18, 0.48);
      }
    }
    site(x, z + 7, rooms[i], "room" + i);
  }
  box("#752d27", 0, 12.06, -67, 4, 0.04, 34);
  for (let side of [-1, 1]) {
    box(gold, side * 1.82, 12.087, -67, 0.043, 0.02, 34);
    for (let j = 0; j < 5; j++) {
      let x = side * 8,
        z = -55 - j * 6;
      post(stone, x, 12.39, z, 1.35, 0.8, 1.35);
      post(stone, x, 14.15, z, 0.53, 3.4, 0.53);
      post(gold, x, 15.91, z, 0.8, 0.19, 0.8);
      obj("cone", slate, x, 16.6, z, 1.2, 1.25, 1.2);
      if (j % 2 === 0) banner(x, 14.25, z + 0.4);
      block(x, z, 1, 1);
    }
    for (let j = 0; j < 6; j++) {
      let x = side * (13 + j * 2.8);
      box(wood, x, 13.32, -50, 0.17, 2.6, 0.17);
      box(wood, x, 14.65, -50, 2.9, 0.18, 0.18);
      obj("roof", j % 2 ? red : "#bda373", x, 15.37, -50, 3, 1.28, 4);
      post(wood, x + 0.6, 12.6, -49, 1, 1.22, 1);
    }
  }
  for (let n = 0; n < 8; n++)
    box(wood, 24, 12 + n * 0.88, -40.7, 1.6, 0.16, 0.24);
  for (let n of [-0.78, 0.78]) box(wood, 24, 16.8, -40.7, 0.14, 11, 0.18);
  site(24, -39, "Взобраться на стену", "wall");
  site(24, -45, "Спуститься", "down");
  for (let [x, z, id, name] of [
    [-40, -25, "room5", "Тайная пещера"],
    [40, -54, "sewer", "Сток темницы"],
  ]) {
    let y = ground(x, z);
    for (let n = 0; n < 14; n++) {
      let a = (n * PI) / 13;
      obj("rock", stone, x + 4 * cos(a), y + 4 * sin(a), z - 2, 3, 4, 5, a);
    }
    box(dark, x, y + 1.4, z - 2, 6, 5, 1);
    block(x, z - 2, 9, 2);
    torch(x + 2, y, z);
    site(x, z, name, id);
  }
}
export const center = (i) => 300 + 40 * i;
export let relic;
function interiors() {
  rooms.forEach((name, i) => {
    let x = center(i);
    box(stone, x, -0.2, 0, 22, 0.4, 28);
    box(stone, x, 9, 0, 22, 0.4, 28);
    for (let s of [-1, 1]) {
      wall(x + 11 * s, 0, 1, 28, 9);
      wall(x, 14 * s, 22, 1, 9);
      for (let z = -10; z <= 10; z += 5) {
        post(stone, x + s * 7, 4, z, 1, 9, 1);
        block(x + s * 7, z, 0.9, 0.9);
        if (z % 10 === 0) torch(x + s * 5, 0, z);
        if (i === 0) {
          box(wood, x + 4 * s, 0.44, z, 4, 0.8, 2);
          box("#a29a75", x + 4 * s, 0.92, z, 4, 0.22, 2);
        }
        if (i === 1)
          for (let k = 0; k < 10; k++)
            post(dark, x + s * 6, 3, z + k * 0.5, 0.1, 6, 0.1);
        if (i === 2) {
          box(wood, x + s * 6, 3, z, 1, 6, 5);
          for (let n = 0; n < 6; n++)
            for (let j = 0; j < 12; j++)
              box(
                [red, "#473329", "#515846"][j % 3],
                x + 5.7 * s,
                n + 0.43,
                z - 2 + j * 0.36,
                1,
                0.82,
                0.31,
              );
        }
        if (i === 5) obj("rock", stone, x + s * 8, 3, z, 9, 14, 8, z);
      }
      if (i === 1 || i === 2 || i === 5) block(x + s * 8, 0, 6, 26);
    }
    box(wood, x, 2, 13.5, 3, 4, 0.15);
    site(x, 12, "Выйти", "exit" + i);
    if (i === 3) {
      box(red, x, 0.04, 0, 4, 0.08, 24);
      box(gold, x, 2, -10, 3, 4, 0.6);
      box(red, x, 1, -9, 2.6, 2, 2);
      banner(x, 5, -12);
      site(x, -7, "Сдвинуть трон", "room4");
    }
    if (i === 4) {
      post(stone, x, 0.7, -5, 3, 1.4, 3);
      relic = part(scene, "rock", "!#afffff", x, 2.6, -5, 0.86, 1.65, 0.86);
      for (let n = 0; n < 3; n++)
        part(
          relic,
          new T.TorusGeometry(1.65 + n * 0.32, 0.045, 8, 64),
          n === 0 ? "!#57ffe8" : gold,
          0,
          0,
          0,
          1,
          0.52,
          1,
        ).rotation.y = n * 1.04;
      glow(x, 2.6, -5, "#20faff", 9);
      let l = new T.PointLight("#26ffe6", 85, 17);
      l.position.set(x, 3, -5);
      scene.add(l);
      site(x, -4, "Коснуться артефакта", "end");
    }
    if (i === 5) site(x, -11, "Лаз в библиотеку", "tunnel");
    if (i === 2) site(x, -8, "Дневник чужака", "book");
    if (i === 1) site(x, -10, "Решётка стока", "drain");
    if (i === 0) chest(x, -7, "Запасная броня", "armor");
  });
}
export function createWorld() {
  terrain();
  castle();
  interiors();
  for (let s of [-1, 1])
    for (let z of [-4, 10, 24]) house(s * (z === 10 ? 14 : 10), z);
  for (let i = 0; i < 5; i++)
    wall(-36 + (i % 3) * 5, 69 + Math.floor(i / 3) * 6, 2, 2, 2 + rand() * 4);
  box(stone, -33.5, 8.4, 69, 7, 1, 2);
  chest(-33, 73, "Сундук в руинах", "loot");
  chest(5, 84, "Полевой ранец", "bag");
  chest(-7, 17, "Доспех и меч", "gear");
  site(-5, 9, "Травница Мирра", "herb");
  site(5, 11, "Купец", "trade");
  site(5, 63, "Оседлать коня", "horse");
  site(-4, 55, "Раненый гонец", "courier");
  torch(-2.65, ground(-2.65, 100), 100);
  torch(3.15, ground(3.15, 96), 96);
  torch(-2.5, ground(-2.5, 87), 87);
  torch(2.75, ground(2.75, 105), 105);
  for (let i = 0; i < 18; i++) {
    let z = 101 - i * 2.75,
      x = (i % 2 ? 1 : -1) * (3.8 + sin(i) * 0.56),
      y = ground(x, z);
    post(bark, x, y + 0.48, z, 0.16, 1.25, 0.16).rotation.z = 0.22 * sin(i);
    if (i % 5 !== 0) {
      let X = (i % 2 ? 1 : -1) * (3.8 + sin(i + 2) * 0.56),
        Y = ground(X, z - 5.5);
      let rail = box(
        "#463527",
        (x + X) / 2,
        (y + Y) / 2 + 0.68,
        z - 2.75,
        0.117,
        0.13,
        hypot(5.5, x - X, y - Y),
      );
      rail.rotation.set(Math.atan2(Y - y, 5.5), Math.atan2(x - X, 5.5), 0);
    }
  }
  torch(4, ground(4, 78), 78);
  vegetation();
  flush();
}
