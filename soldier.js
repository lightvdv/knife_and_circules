import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { scene, sin, cos, PI } from "./world.js";

// Вариации волокон и окраски на складках ткани.
function textile(camo) {
  const n = 256,
    bytes = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = i >> 8,
      v =
        sin(x * 0.15 + cos(y * 0.19)) +
        sin(y * 0.17 + sin(x * 0.1)) +
        sin(x * 0.52 + y * 0.39) * 0.33;
    let c = camo ? (v > 0.9 ? 212 : v < -0.8 ? 89 : 158) : 188;
    c += ((x + y) % 2) * 24 + Math.random() * 61 - 38;
    bytes.set([c, c, c, 255], 4 * i);
  }
  const map = new T.DataTexture(bytes, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
function joint(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
function piece(g, m, geo, x, y, z, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  g.add(o);
  return o;
}
function box(g, m, x, y, z, w, h, d, r = 0.01, ...angles) {
  return piece(g, m, new RoundedBoxGeometry(w, h, d, 2, r), x, y, z, ...angles);
}
function pipe(g, m, r, ...points) {
  let path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  piece(g, m, new T.TubeGeometry(path, points.length * 5, r, 6), 0, 0, 0);
}
// Поперечные сечения с эллиптическим профилем и заломами на сгибах.
function form(g, m, rings, wrinkle = 0) {
  const n = 32,
    xyz = [],
    uv = [],
    faces = [];
  rings.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i <= n; i++) {
      const a = (i * 2 * PI) / n,
        q =
          1 + wrinkle * (0.064 * sin(5 * a + j) + 0.035 * cos(a * 8 - j * 0.6));
      xyz.push(
        w * q * sin(a),
        y + wrinkle * 0.012 * cos(3 * a + j * 0.65),
        z + d * q * cos(a),
      );
      uv.push(i / n, j / (rings.length - 1));
      let k = j * (n + 1) + i;
      if (i < n && j > 0)
        faces.push(k, k + 1, k - n - 1, k + 1, k - n, k - n - 1);
    }
  });
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  piece(g, m, geo, 0, 0, 0);
}
// Объединяем неподвижные детали на каждой кости по материалу.
function batch(g) {
  let sets = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh) {
      batch(o);
      continue;
    }
    o.updateMatrix();
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.applyMatrix4(o.matrix);
    if (!sets.has(o.material)) sets.set(o.material, []);
    sets.get(o.material).push(geo);
    g.remove(o);
  }
  for (const [m, geos] of sets) {
    let mesh = new T.Mesh(mergeGeometries(geos), m);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
}
export function soldier() {
  const canvas = textile(false),
    print = textile(true);
  const mat = (color, map = null, roughness = 0.62, metalness = 0.06) =>
    new T.MeshStandardMaterial({
      color,
      map,
      roughness,
      metalness,
      bumpMap: map,
      bumpScale: 0.009,
    });
  const cloth = mat(0x818067, print),
    web = mat(0x665c44, canvas),
    olive = mat(0x44483b, canvas),
    dark = mat(0x25282a, canvas),
    rubber = mat(0x171a19, null, 0.44),
    metal = mat(0x464947, null, 0.32, 0.54),
    edge = mat(0x9c9985, null, 0.4, 0.45),
    plate = mat(0x828988, null, 0.33, 0.57),
    wine = mat(0x88251d, canvas);
  const root = joint(scene),
    torso = joint(root, 0, 0.89),
    head = joint(torso, 0, 0.697),
    gear = joint(torso),
    uniform = joint(torso),
    helmet = joint(head),
    mail = joint(head);
  const limbs = [];
  for (let i = -1; i < 2; i++) {
    box(
      helmet,
      dark,
      i * 0.067,
      0.242,
      0.081,
      0.031,
      0.012,
      0.13,
      0.006,
      -0.55,
      0.1 * i,
    );
  }
  box(helmet, web, 0.005, 0.255, -0.027, 0.094, 0.035, 0.115, 0.018);
  for (let i = 0; i < 6; i++)
    box(helmet, metal, 0.155, 0.184, -0.071 + 0.026 * i, 0.019, 0.021, 0.013);
  pipe(
    gear,
    web,
    0.014,
    [0.15, 0.648, 0.146],
    [0.239, 0.548, 0.223],
    [0.264, 0.437, 0.324],
    [0.105, 0.347, 0.406],
    [-0.16, 0.292, 0.385],
  );
  pipe(
    gear,
    rubber,
    0.011,
    [-0.2, 0.55, 0.345],
    [-0.186, 0.644, 0.326],
    [-0.122, 0.635, 0.34],
    [-0.084, 0.614, 0.351],
  );
  box(gear, dark, 0.19, 0.24, 0.34, 0.064, 0.216, 0.059, 0.009, 0.07, 0, -0.18);
  box(
    gear,
    rubber,
    0.213,
    0.37,
    0.347,
    0.042,
    0.139,
    0.04,
    0.006,
    0.07,
    0,
    -0.18,
  );

  function pouch(g, x, y, z, w, h, d) {
    box(g, olive, x, y, z, w, h, d, 0.03);
    box(
      g,
      web,
      x,
      y + h * 0.24,
      z + d * 0.27,
      w * 1.04,
      h * 0.46,
      d * 0.58,
      0.016,
    );
    box(g, dark, x, y + 0.007, z + d * 0.56, w * 0.19, h * 0.53, 0.012);
    box(g, metal, x, y, z + d * 0.64, w * 0.24, 0.027, 0.012);
  }
  form(
    torso,
    cloth,
    [
      [0.68, 0.097, 0.105],
      [0.63, 0.225, 0.136],
      [0.56, 0.273, 0.144],
      [0.49, 0.28, 0.155],
      [0.39, 0.232, 0.159],
      [0.25, 0.211, 0.139],
      [0.21, 0.227, 0.151],
      [0.18, 0.201, 0.13],
      [0.12, 0.203, 0.139],
      [0.03, 0.222, 0.16],
      [-0.097, 0.17, 0.113],
      [-0.115, 0, 0],
    ],
    0.65,
  );
  form(torso, dark, [
    [0.158, 0.219, 0.16],
    [0.062, 0.235, 0.168],
  ]);
  form(head, dark, [
    [0.215, 0.06, 0.08],
    [0.18, 0.126, 0.127],
    [0.074, 0.121, 0.126],
    [-0.012, 0.081, 0.117, -0.018],
    [-0.103, 0.109, 0.11],
  ]);
  form(helmet, olive, [
    [0.276, 0, 0],
    [0.268, 0.07, 0.087],
    [0.241, 0.12, 0.135],
    [0.2, 0.144, 0.164],
    [0.155, 0.151, 0.171],
    [0.126, 0.15, 0.166],
    [0.098, 0.127, 0.158, 0.013],
  ]);
  form(helmet, rubber, [
    [0.139, 0.154, 0.173],
    [0.122, 0.154, 0.172],
    [0.115, 0.148, 0.168],
  ]);
  box(helmet, rubber, 0, 0.174, 0.165, 0.17, 0.075, 0.043, 0.017);
  box(helmet, web, 0, 0.18, 0.187, 0.12, 0.042, 0.01);
  box(helmet, dark, 0, 0.18, -0.17, 0.089, 0.105, 0.038);
  box(head, rubber, 0, 0.084, -0.119, 0.222, 0.068, 0.056, 0.023);
  box(helmet, metal, 0, 0.223, -0.211, 0.083, 0.054, 0.106);
  form(mail, plate, [
    [0.29, 0, 0],
    [0.24, 0.105, 0.111],
    [0.165, 0.155, 0.17],
    [-0.03, 0.164, 0.172],
  ]);
  form(uniform, wine, [
    [0.62, 0.26, 0.18],
    [0.48, 0.29, 0.19],
    [0.14, 0.232, 0.185],
    [-0.195, 0.3, 0.24],
  ]);
  box(uniform, web, 0, 0.34, 0.2, 0.041, 0.37, 0.018);
  box(uniform, web, 0, 0.41, 0.2, 0.199, 0.04, 0.019);
  box(gear, olive, 0, 0.415, 0.028, 0.484, 0.46, 0.344, 0.077);
  box(gear, web, 0, 0.415, 0.224, 0.392, 0.492, 0.199, 0.058);
  box(gear, olive, 0, 0.4, 0.304, 0.36, 0.444, 0.116, 0.043);
  box(gear, dark, 0, 0.57, 0.36, 0.204, 0.064, 0.013, 0.008);
  box(gear, web, 0, 0.572, 0.37, 0.147, 0.036, 0.012);
  for (let i = 0; i < 6; i++) {
    let y = 0.231 + i * 0.048;
    box(gear, web, 0, y, 0.364, 0.33, 0.032, 0.009);
    for (let j = -3; j <= 3; j++)
      box(gear, olive, 0.043 * j, y, 0.37, 0.004, 0.032, 0.004);
  }
  pipe(
    gear,
    dark,
    0.017,
    [-0.09, 0.63, 0.24],
    [-0.059, 0.682, 0.242],
    [0.06, 0.682, 0.242],
    [0.09, 0.63, 0.24],
  );
  box(gear, rubber, -0.229, 0.497, 0.207, 0.093, 0.213, 0.108);
  pipe(
    gear,
    rubber,
    0.007,
    [-0.239, 0.55, 0.22],
    [-0.245, 0.78, 0.213],
    [-0.27, 1.02, 0.219],
  );
  pipe(
    helmet,
    rubber,
    0.007,
    [-0.145, 0.085, 0.04],
    [-0.162, 0.057, 0.121],
    [-0.171, -0.036, 0.168],
    [-0.18, -0.17, 0.199],
  );
  for (let s of [-1, 1]) {
    box(helmet, rubber, s * 0.14, 0.082, 0.005, 0.06, 0.144, 0.115, 0.029);
    box(helmet, olive, s * 0.166, 0.082, 0.005, 0.036, 0.116, 0.094, 0.017);
    box(helmet, metal, s * 0.147, 0.167, 0.013, 0.028, 0.045, 0.181);
    for (let i = -2; i <= 2; i++)
      box(helmet, rubber, s * 0.164, 0.168, 0.03 * i, 0.006, 0.022, 0.017);
    pipe(
      helmet,
      dark,
      0.009,
      [s * 0.153, 0.106, 0],
      [s * 0.144, 0.196, 0.047],
      [s * 0.106, 0.241, 0.083],
      [s * 0.01, 0.266, 0.09],
    );
    box(gear, dark, s * 0.142, 0.653, 0, 0.071, 0.047, 0.317, 0.02);
    box(gear, olive, s * 0.135, 0.411, 0.375, 0.043, 0.402, 0.016);
    for (let y of [0.254, 0.487])
      box(gear, rubber, s * 0.135, y, 0.386, 0.05, 0.04, 0.02);
    pouch(gear, s * 0.215, 0.326, 0.259, 0.102, 0.224, 0.124);
    pouch(gear, s * 0.164, 0.107, 0.156, 0.144, 0.145, 0.11);
    pouch(gear, s * 0.066, 0.105, 0.178, 0.075, 0.133, 0.112);
    const hip = joint(root, s * 0.122, 0.902),
      knee = joint(hip, 0, -0.423),
      arm = joint(torso, s * 0.261, 0.567),
      elbow = joint(arm, 0, -0.296);
    limbs.push({ hip, knee, arm, elbow, s });
    form(
      hip,
      cloth,
      [
        [0.104, 0.065, 0.098],
        [0.031, 0.113, 0.152],
        [-0.082, 0.116, 0.141],
        [-0.196, 0.104, 0.127],
        [-0.266, 0.118, 0.11],
        [-0.331, 0.092, 0.11],
        [-0.358, 0.105, 0.12],
        [-0.397, 0.086, 0.09],
        [-0.459, 0.081, 0.084],
      ],
      0.89,
    );
    form(hip, dark, [
      [-0.151, 0.118, 0.147],
      [-0.195, 0.114, 0.142],
    ]);
    box(hip, olive, s * 0.096, -0.209, 0, 0.088, 0.221, 0.192, 0.025);
    box(hip, web, s * 0.118, -0.146, 0, 0.059, 0.082, 0.206, 0.019);
    form(
      knee,
      cloth,
      [
        [0.053, 0.09, 0.099],
        [-0.03, 0.099, 0.113],
        [-0.059, 0.086, 0.102],
        [-0.115, 0.101, 0.111],
        [-0.168, 0.084, 0.105],
        [-0.213, 0.098, 0.11],
        [-0.271, 0.078, 0.083],
        [-0.311, 0.076, 0.081],
      ],
      0.8,
    );
    box(knee, dark, 0, 0, -0.081, 0.15, 0.184, 0.079, 0.037);
    form(knee, dark, [
      [-0.049, 0.106, 0.119],
      [-0.078, 0.101, 0.119],
    ]);
    form(knee, rubber, [
      [-0.225, 0.092, 0.104],
      [-0.246, 0.097, 0.105],
      [-0.278, 0.087, 0.093],
      [-0.348, 0.082, 0.1],
      [-0.432, 0.081, 0.107],
    ]);
    box(knee, dark, 0, -0.397, -0.053, 0.178, 0.112, 0.306, 0.041);
    box(knee, rubber, 0, -0.455, -0.053, 0.18, 0.043, 0.31, 0.016);
    form(
      arm,
      cloth,
      [
        [0.092, 0, 0],
        [0.069, 0.084, 0.089],
        [0.006, 0.106, 0.113],
        [-0.101, 0.101, 0.112],
        [-0.18, 0.093, 0.095],
        [-0.203, 0.084, 0.091],
        [-0.225, 0.097, 0.11],
        [-0.286, 0.084, 0.09],
        [-0.331, 0.068, 0.071],
      ],
      0.72,
    );
    box(arm, olive, s * 0.084, -0.09, 0, 0.047, 0.175, 0.153, 0.025);
    box(arm, dark, s * 0.111, -0.07, 0, 0.014, 0.067, 0.116);
    form(
      elbow,
      olive,
      [
        [0.052, 0.079, 0.083],
        [-0.03, 0.084, 0.079],
        [-0.093, 0.076, 0.09],
        [-0.14, 0.071, 0.078],
        [-0.209, 0.06, 0.061],
        [-0.25, 0.061, 0.059],
      ],
      0.72,
    );
    box(elbow, rubber, 0, -0.231, 0, 0.119, 0.049, 0.118, 0.018);
    box(elbow, dark, 0, -0.303, -0.019, 0.112, 0.145, 0.11, 0.04);
  }
  const hand = joint(torso, 0.334, 0.175, -0.235),
    rifle = joint(hand),
    pistol = joint(hand),
    blade = joint(hand);
  box(rifle, rubber, 0, 0.02, 0.21, 0.083, 0.126, 0.301, 0.018);
  box(rifle, metal, 0, 0, 0, 0.092, 0.123, 0.32);
  box(rifle, rubber, 0, -0.124, -0.068, 0.062, 0.203, 0.109, 0.012, 0.25);
  box(rifle, dark, 0, 0.015, -0.285, 0.074, 0.09, 0.32);
  for (let i = 0; i < 22; i++)
    box(rifle, metal, 0, 0.066, -0.44 + 0.024 * i, 0.082, 0.018, 0.011, 0.002);
  box(rifle, rubber, 0, 0.119, -0.02, 0.074, 0.082, 0.131);
  pipe(rifle, metal, 0.021, [0, 0.01, -0.33], [0, 0.01, -0.612]);
  pipe(rifle, rubber, 0.032, [0, 0.01, -0.603], [0, 0.01, -0.73]);
  box(pistol, metal, 0, 0.029, -0.07, 0.052, 0.066, 0.225);
  box(pistol, rubber, 0, -0.051, 0, 0.055, 0.125, 0.068);
  box(blade, plate, 0, 0, -0.437, 0.066, 0.019, 0.87);
  box(blade, web, 0, 0, -0.036, 0.24, 0.043, 0.041);
  batch(root);
  return {
    root,
    pose(t, speed, crouch, mount, w, disguise, attack, aim = false, pitch = 0) {
      const bend = crouch ? 0.34 : 0,
        step = mount ? 0 : speed;
      torso.position.y =
        0.904 -
        bend +
        0.034 * step * Math.abs(sin(t)) +
        0.004 * sin(performance.now() * 0.0027);
      torso.rotation.x = -0.14 - bend - step * 0.19 - (aim ? pitch * 0.62 : 0);
      torso.rotation.y = (aim ? -0.24 : -0.2) + cos(t) * step * 0.097;
      head.rotation.y = -torso.rotation.y;
      head.rotation.x = -torso.rotation.x * 0.75 - (aim ? pitch * 0.65 : 0);
      gear.visible = helmet.visible = !disguise;
      uniform.visible = mail.visible = disguise;
      const ready = aim && w < 2;
      for (let { hip, knee, arm, elbow, s } of limbs) {
        const phase = sin(t) * s;
        hip.position.y = torso.position.y;
        hip.position.z = s * 0.058 * (1 - step);
        hip.rotation.z = s * (mount ? 0.6 : 0.124);
        hip.rotation.y = -0.1 * s;
        hip.rotation.x = mount
          ? 0.77
          : bend * 2.7 + phase * step * 0.57 + step * 0.25;
        knee.rotation.x = mount
          ? -0.84
          : -bend * 5.2 -
            0.05 -
            step * (0.11 + 0.84 * Math.max(0, -cos(t) * s));
        arm.rotation.x = ready
          ? s > 0
            ? 0.76
            : 1.15
          : w < 2
            ? s > 0
              ? 0.27
              : 0.54
            : 0.04 - s * step * phase * 0.48 + attack;
        arm.rotation.z = s * (ready ? 0.18 : 0.11);
        elbow.rotation.x = ready
          ? s > 0
            ? 1.56
            : 0.72
          : w < 2
            ? s > 0
              ? 0.94
              : 0.86
            : 0.32;
        elbow.rotation.z = s < 0 && w < 2 ? -1.06 : 0;
      }
      rifle.visible = w === 0;
      pistol.visible = w === 1;
      blade.visible = w >= 2;
      blade.scale.z = w === 2 ? 0.38 : 1;
      hand.position.set(
        ready ? 0.23 : 0.307,
        ready ? 0.595 : 0.162,
        ready ? -0.393 : -0.235,
      );
      hand.rotation.set(
        (ready ? -pitch - torso.rotation.x : -0.65) +
          attack * (w < 2 ? 0.1 : 1.56),
        ready ? -torso.rotation.y - 0.022 : -0.28,
        -0.12,
      );
    },
  };
}
