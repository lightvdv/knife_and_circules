import * as T from "three";
import { scene, part, sin, cos, PI, mat } from "./world.js";
const steel = new T.MeshStandardMaterial({
    color: "#95a4aa",
    metalness: 0.56,
    roughness: 0.45,
  }),
  leather = "#39291f",
  black = "#171c1c",
  cloth = "#57604b",
  vest = "#383e32",
  trim = "#b7995c",
  red = "#922a23";
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function human(role) {
  let root = group(scene),
    body = group(root, 0, 0.91),
    legs = [],
    arms = [],
    hero = role === "hero",
    civil = ["local", "friend", "traveler"].includes(role),
    coat = civil
      ? role === "friend"
        ? "#577775"
        : "#977052"
      : role === "elite"
        ? black
        : red;
  const b = (...a) => part(body, "box", ...a),
    s = (...a) => part(body, "ball", ...a);
  s(black, 0, 0.04, 0, 0.43, 0.32, 0.31);
  s(hero ? cloth : coat, 0, 0.38, 0, 0.58, 0.76, 0.39);
  s(leather, 0, 0.73, 0, 0.18, 0.26, 0.2);
  s(civil ? "#b68664" : black, 0, 0.88, 0, 0.33, 0.4, 0.35);
  let hood = s(
    hero ? vest : civil ? leather : steel,
    0,
    1.01,
    0,
    0.4,
    0.25,
    0.43,
  );
  b(civil ? "#77533e" : black, 0, 0.9, -0.155, 0.31, 0.09, 0.07);
  if (!civil) {
    b(steel, 0, 0.89, -0.201, 0.24, 0.025, 0.018);
    b(black, 0, 0.98, -0.2, 0.1, 0.12, 0.09);
  }
  const armor = group(body),
    kit = group(body);
  if (hero) {
    let pack = group(kit, 0, 0.44, 0.019);
    for (let a of [-1, 1]) {
      part(pack, "ball", vest, a * 0.232, -0.08, 0.25, 0.122, 0.36, 0.19);
      part(pack, "box", leather, a * 0.232, -0.01, 0.25, 0.124, 0.055, 0.2);
      part(pack, "box", cloth, a * 0.127, -0.28, 0.28, 0.2, 0.15, 0.14);
      part(pack, "post", black, a * 0.196, 0.44, 0.06, 0.087, 0.155, 0.112);
      part(pack, "box", black, a * 0.173, 0.555, 0.015, 0.067, 0.067, 0.3);
      part(pack, "box", cloth, a * 0.134, 0.22, 0.15, 0.073, 0.16, 0.11);
    }
    part(pack, "box", black, 0, 0.1, 0.368, 0.2, 0.083, 0.04);
    part(pack, "box", "#b3a886", 0, 0.1, 0.39, 0.13, 0.032, 0.014);
    part(pack, "ball", vest, 0, 0.52, 0.103, 0.35, 0.158, 0.27);
    part(pack, "box", "#8c866d", 0, 0.54, 0.23, 0.136, 0.045, 0.026);
    part(
      pack,
      "box",
      leather,
      0.25,
      -0.23,
      0.3,
      0.063,
      0.38,
      0.065,
    ).rotation.z = 0.23;
    part(pack, "post", black, 0.19, -0.03, 0.3, 0.048, 0.19, 0.06).rotation.z =
      0.23;
    b(black, 0, 0.16, 0, 0.51, 0.095, 0.38);
    part(kit, "box", vest, 0, 0.43, 0.02, 0.5, 0.51, 0.39);
    part(kit, "box", cloth, 0, 0.44, 0.23, 0.415, 0.49, 0.22);
    part(kit, "box", vest, 0, 0.39, 0.35, 0.34, 0.29, 0.09);
    for (let i = 0; i < 6; i++)
      part(
        kit,
        "box",
        i === 4 ? black : "#62644e",
        0,
        0.25 + i * 0.047,
        0.405,
        0.31,
        0.025,
        0.018,
      );
    part(kit, "post", black, -0.19, 0.81, 0.26, 0.015, 0.61, 0.015);
    for (let a of [-1, 1]) {
      part(kit, "box", black, a * 0.15, 0.42, 0.36, 0.034, 0.46, 0.05);
      part(kit, "box", vest, a * 0.196, 0.92, 0, 0.06, 0.18, 0.15);
      part(kit, "box", cloth, a * 0.265, 0.15, 0, 0.12, 0.22, 0.24);
    }
  }
  if (!civil) {
    part(armor, "post", coat, 0, 0.17, 0, 0.62, 0.79, 0.5);
    part(armor, "ball", steel, 0, 0.98, 0, 0.45, 0.35, 0.46);
    for (let a of [-1, 1]) {
      part(armor, "box", trim, 0, 0.32, a * 0.27, 0.054, 0.35, 0.02);
      part(armor, "box", trim, 0, 0.38, a * 0.276, 0.21, 0.06, 0.02);
    }
  }
  for (let a of [-1, 1]) {
    let leg = group(root, a * 0.135, 0.91),
      arm = group(body, a * 0.31, 0.62);
    legs.push(leg);
    arms.push(arm);
    if (hero) {
      part(leg, "box", vest, a * 0.088, -0.22, 0, 0.138, 0.207, 0.22);
      part(leg, "post", black, 0, -0.39, 0, 0.23, 0.044, 0.25);
      part(leg, "post", leather, 0, -0.675, 0, 0.204, 0.067, 0.214);
    }
    part(leg, "ball", hero ? cloth : leather, 0, -0.22, 0, 0.246, 0.6, 0.28);
    part(leg, "post", hero ? vest : black, 0, -0.63, 0, 0.19, 0.47, 0.2);
    part(leg, "ball", black, 0, -0.48, -0.08, 0.2, 0.2, 0.16);
    part(leg, "box", black, 0, -0.84, -0.05, 0.2, 0.15, 0.33);
    part(
      arm,
      "ball",
      hero ? cloth : civil ? coat : steel,
      0,
      -0.13,
      0,
      0.22,
      0.41,
      0.255,
    );
    part(
      arm,
      "post",
      hero ? vest : leather,
      0,
      -0.39,
      -0.09,
      0.165,
      0.32,
      0.17,
    ).rotation.x = 0.54;
    part(arm, "ball", black, 0, -0.51, -0.18, 0.16, 0.2, 0.175);
  }
  let gun = group(body, 0.27, 0.49, -0.55),
    blade = group(body, 0.32, 0.12, -0.37);
  part(gun, "box", black, 0, 0, 0, 0.12, 0.16, 0.75);
  part(gun, "post", black, 0, 0, -0.49, 0.05, 0.5, 0.05).rotation.x = PI / 2;
  part(gun, "box", black, 0, -0.13, 0, 0.08, 0.25, 0.12);
  part(gun, "post", black, 0, 0.135, 0.07, 0.09, 0.3, 0.09).rotation.x = PI / 2;
  part(blade, "box", trim, 0, 0, 0, 0.31, 0.06, 0.07);
  part(blade, "box", steel, 0, 0, -0.51, 0.084, 0.035, 1);
  if (role === "archer") {
    blade.visible = false;
    part(
      body,
      new T.TorusGeometry(0.54, 0.026, 6, 18, PI),
      leather,
      0.32,
      0.47,
      -0.3,
      1,
      1,
      1,
    ).rotation.set(0, -PI / 2, PI / 2);
  }
  gun.visible = hero;
  blade.visible = !civil && !hero && role !== "archer";
  return {
    root,
    pose(
      t,
      speed,
      crouch = false,
      mount = false,
      w = 0,
      disguise = false,
      attack = 0,
    ) {
      let step = sin(t) * speed;
      body.position.y = 0.91 + absStep(step) * 0.055 - (crouch ? 0.34 : 0);
      body.rotation.x = -(crouch ? 0.4 : 0.15) - speed * 0.13;
      armor.visible = !civil && (!hero || disguise);
      kit.visible = !disguise;
      hood.visible = !hero || !disguise;
      if (hero) {
        gun.visible = w < 2 && !disguise;
        gun.scale.setScalar(w === 1 ? 0.5 : 1);
        blade.visible = w >= 2;
        blade.scale.z = w === 2 ? 0.37 : 1;
      }
      legs.forEach((l, i) => {
        let a = i ? 1 : -1;
        l.rotation.x = mount
          ? 0.31
          : crouch
            ? 0.7 + a * step * 0.35
            : a * step * 0.68;
        l.rotation.z = mount ? a * 0.57 : a * 0.072;
        l.position.y = body.position.y;
        arms[i].rotation.x = gun.visible
          ? 1.13
          : attack * 1.5 - step * a * 0.45;
        arms[i].rotation.z = gun.visible ? (i ? 0 : 0.85) : 0;
      });
      blade.rotation.x = attack * 1.5;
      blade.position.y = 0.12 + attack * 0.44;
      gun.rotation.x = attack * 0.15;
      gun.position.x = 0.38;
      gun.rotation.y = -0.24;
    },
  };
}
const absStep = Math.abs;
export function animal(dog = false) {
  let root = group(scene),
    legs = [],
    hide = dog ? "#775436" : "#653d27";
  const p = (...a) => part(root, "ball", ...a);
  p(hide, 0, 1.13, 0, 0.84, 0.95, 2);
  p(hide, 0, 1.54, -0.79, 0.57, 1.35, 0.68).rotation.x = -0.48;
  p(black, 0, 1.64, -0.56, 0.39, 1.21, 0.32).rotation.x = -0.48;
  p(hide, 0, 1.91, -1.2, 0.48, 0.57, 0.92).rotation.x = -0.63;
  p(black, 0, 1.69, -1.48, 0.36, 0.32, 0.32);
  p(black, 0, 0.84, 0.97, 0.2, 1.26, 0.27).rotation.x = -0.25;
  for (let a of [-1, 1]) {
    part(root, "cone", hide, a * 0.14, 2.23, -1, 0.18, 0.37, 0.2);
    p(black, a * 0.216, 2, -1.29, 0.08, 0.08, 0.08);
    for (let z of [-0.64, 0.65]) {
      let l = group(root, a * 0.24, 1, z);
      legs.push(l);
      p(hide, a * 0.22, 1, z, 0.44, 0.8, 0.62);
      part(l, "post", hide, 0, -0.48, 0, 0.21, 0.94, 0.23);
      part(l, "box", black, 0, -0.93, -0.02, 0.21, 0.15, 0.26);
    }
  }
  if (!dog) {
    part(root, "box", leather, 0, 1.52, 0, 0.94, 0.24, 0.82);
    part(root, "box", red, 0, 1.21, 0, 0.92, 0.61, 0.7);
  } else root.scale.set(0.45, 0.39, 0.51);
  return {
    root,
    pose(t, speed) {
      legs.forEach(
        (l, i) =>
          (l.rotation.x = sin(t) * speed * (i === 1 || i === 2 ? 0.54 : -0.54)),
      );
    },
  };
}
