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
  water = [],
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
    let chunk = m.userData.soft ? (m.userData.grass ? 12 : 32) : 0;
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
const dust = (ctx, n, count) => {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? "#ffffff16" : "#00000022";
    ctx.fillRect(rand() * n, rand() * n, rand() * 4, rand() * 2);
  }
};
const brick = texture((c, n) => {
  c.fillStyle = "#42413c";
  c.fillRect(0, 0, n, n);
  for (let i = 0; i < 16; i++)
    for (let j = -1; j < 8; j++) {
      let v = 90 + rand() * 60,
        x = j * 64 + (i % 2) * 32;
      c.fillStyle = "rgb(" + v + "," + v + "," + v * 0.94 + ")";
      c.fillRect(x, i * 32, 62, 30);
      c.fillStyle = "#fff3";
      c.fillRect(x, i * 32, 62, 2);
    }
  dust(c, n, 95000);
});
const soil = texture((c, n) => {
  c.fillStyle = "#b2a899";
  c.fillRect(0, 0, n, n);
  dust(c, n, 150000);
  for (let i = 0; i < 800; i++) {
    let x = rand() * n,
      y = rand() * n;
    c.fillStyle = "#291d1770";
    c.fillRect(x, y, rand() * 7, 4);
    c.fillStyle = "#ddd7";
    c.fillRect(x, y, 5, 1);
  }
});
function masonry(map, scale) {
  let m = new T.MeshStandardMaterial({ map });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
#ifdef USE_INSTANCING
vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
vMapUv=vec2(abs(normal.y)>.7?q.x:(abs(normal.x)>.6?q.z:q.x),abs(normal.y)>.7?q.z:q.y)*${scale.toFixed(3)};
#endif`,
    );
  };
  m.customProgramCacheKey = () => "" + scale;
  return m;
}
const stone = masonry(brick, 0.19),
  wood = "#503222",
  slate = "#253340",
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
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  scene.add(s);
  return s;
}
function torch(x, y, z) {
  post(wood, x, y + 0.8, z, 0.14, 1.6, 0.14);
  post(dark, x, y + 1.55, z, 0.32, 0.28, 0.32);
  obj("ball", lit, x, y + 1.85, z, 0.25, 0.62, 0.25);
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
  for (let z = 32; z <= 44; z += 0.5) box("#896844", x, 0, z, w, 0.09, 0.46);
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
  box("#d0ae83", x, 2, z, w, 4, d);
  obj("roof", "#5b392a", x, 5.55, z, w + 2, 3.6, d + 2);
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
    p = g.attributes.position,
    colors = [];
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
    let path =
      abs(x - 1.6 * sin(z * 0.14)) < 2.35 + rand() * 0.8 ||
      abs(z - 10) < 2.4 ||
      (z < -42 && abs(x) < 35 && z > -104);
    colors.push(
      ...new T.Color(path ? "#907861" : "#596b38")
        .multiplyScalar(0.58 + rand() * 0.47 + 0.13 * sin(x + z))
        .toArray(),
    );
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  soil.repeat.set(64, 64);
  let land = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map: soil,
      vertexColors: true,
      bumpMap: soil,
      bumpScale: 0.18,
    }),
  );
  land.receiveShadow = true;
  scene.add(land);
  let river = part(
    scene,
    "plane",
    new T.MeshStandardMaterial({
      color: "#477687",
      roughness: 0.25,
      metalness: 0.25,
    }),
    0,
    -0.34,
    38,
    190,
    11,
    1,
  );
  river.rotation.x = -PI / 2;
  for (let i = 0; i < 48; i++)
    water.push(
      part(
        scene,
        "box",
        "!#819ba1",
        rand() * 150 - 75,
        -0.32,
        34 + rand() * 8,
        rand() * 2,
        0.02,
        0.045,
      ),
    );
  bridge(0, 6);
  bridge(-52, 4);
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
      alphaTest: 0.43,
      side: T.DoubleSide,
    }),
    0.014,
  );
  const tuft = texture((c, n) => {
    for (let i = 0; i < 130; i++) {
      let x = rand() * n;
      c.fillStyle = ["#627332", "#9c9c50", "#475b27"][i % 3];
      c.beginPath();
      c.moveTo(x - 3, n);
      c.quadraticCurveTo(x, n * 0.6, x + rand() * 46 - 23, rand() * n * 0.83);
      c.lineTo(x + 4, n);
      c.fill();
    }
  }, 256);
  const grass = sway(
    new T.MeshBasicMaterial({
      color: 0x7e8a94,
      map: tuft,
      alphaTest: 0.45,
      side: T.DoubleSide,
    }),
    0.095,
  );
  grass.userData.grass = true;
  for (let i = 0; i < 1500; i++) {
    let x = rand() * 224 - 112,
      z = rand() * 270 - 135;
    if (
      abs(x) < 6 ||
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
    let h = 9 + rand() * 14,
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
    post("#42372d", x, y + h * 0.18, z, h * 0.018, h * 0.4, h * 0.018);
    trees.push([x, z]);
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        let k = trunkKey(x, z) + u * 1000 + v;
        if (!trunks.has(k)) trunks.set(k, []);
        trunks.get(k).push([x, z]);
      }
  }
  for (let i = 0; i < 10900; i++) {
    let x = (rand() - 0.5) * (i % 2 ? 150 : 36),
      z = rand() * 175 - 52;
    if (
      abs(x - 1.6 * sin(z * 0.14)) < 2.7 ||
      (z > 32 && z < 44) ||
      abs(z - 10) < 2 ||
      (z < -41 && abs(x) < 36)
    )
      continue;
    let h = 0.34 + rand() * 0.72;
    obj("plane", grass, x, ground(x, z) + h * 0.43, z, 1.78, h, 1, rand() * PI);
    if (i % 11 === 0) {
      let s = rand() ** 3 * 1.4 + 0.1;
      obj("rock", "#64645b", x, ground(x, z), z, s, s * 0.8, s * 1.6, i);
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
    tower(s * 12, -90, 4.5, 25);
    tower(s * 6, -97, 4, 31);
  }
  wall(0, -104, 70, 2);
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
  torch(-4, ground(-4, 94), 94);
  torch(4, ground(4, 78), 78);
  vegetation();
  flush();
}
