import * as T from "three";
import { scene, part, sin, cos, PI, mat } from "./world.js";
const steel = new T.MeshStandardMaterial({
    color: "#95a4aa",
    metalness: 0.56,
    roughness: 0.45,
  }),
  leather = "#39291f",
  black = "#171c1c",
  trim = "#b7995c",
  red = "#922a23";
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function human(role, variant = 0) {
  let root = group(scene),
    body = group(root, 0, 0.91),
    legs = [],
    arms = [],
    civil = ["local", "friend", "traveler"].includes(role),
    coat = civil
      ? role === "friend"
        ? "#577775"
        : ["#83523c", "#706441", "#394653", "#61412f"][variant % 4]
      : role === "elite"
        ? black
        : red;
  const b = (...a) => part(body, "box", ...a),
    s = (...a) => part(body, "ball", ...a);
  s(black, 0, 0.04, 0, 0.43, 0.32, 0.31);
  s(coat, 0, 0.38, 0, 0.58, 0.76, 0.39);
  s(leather, 0, 0.73, 0, 0.18, 0.26, 0.2);
  s(civil ? "#b68664" : black, 0, 0.88, 0, 0.33, 0.4, 0.35);
  s(civil ? leather : steel, 0, 1.01, 0, 0.4, 0.25, 0.43);
  if (civil) {
    part(body, "post", coat, 0, 0.077, 0, 0.55, 0.525, 0.424);
    part(body, "post", leather, 0, 0.149, 0, 0.578, 0.082, 0.446);
    b(trim, 0, 0.15, -0.225, 0.082, 0.057, 0.025);
    part(body, "post", coat, 0, 0.674, 0, 0.503, 0.13, 0.417);
    part(
      body,
      "post",
      leather,
      0,
      1.0,
      0,
      variant % 2 ? 0.61 : 0.427,
      0.044,
      variant % 2 ? 0.604 : 0.45,
    );
    s(leather, 0, 0.797, -0.104, 0.246, 0.217, 0.167);
    s("#b68664", 0, 0.864, -0.176, 0.053, 0.107, 0.063);
    for (let a of [-1, 1])
      b(black, 0.068 * a, 0.903, -0.159, 0.038, 0.017, 0.015);
  }
  if (!civil) {
    b(steel, 0, 0.89, -0.201, 0.24, 0.025, 0.018);
    b(black, 0, 0.98, -0.2, 0.1, 0.12, 0.09);
  }
  const armor = group(body);
  if (!civil) {
    part(armor, "post", coat, 0, 0.21, 0, 0.549, 0.846, 0.445);
    part(armor, "post", leather, 0, 0.12, 0, 0.58, 0.101, 0.47);
    part(armor, "post", steel, 0, 0.906, 0, 0.36, 0.252, 0.385);
    part(armor, "box", black, 0, 0.92, -0.195, 0.275, 0.044, 0.021);
    part(armor, "box", steel, 0, 0.877, -0.212, 0.039, 0.117, 0.03);
    part(armor, "post", coat, 0, 0.65, 0, 0.59, 0.13, 0.46);
    part(armor, "ball", steel, 0, 0.98, 0, 0.41, 0.25, 0.43);
    for (let a of [-1, 1]) {
      part(armor, "box", trim, 0, 0.38, a * 0.224, 0.054, 0.35, 0.02);
      part(armor, "box", trim, 0, 0.43, a * 0.226, 0.21, 0.06, 0.02);
    }
  }
  for (let a of [-1, 1]) {
    let leg = group(root, a * 0.135, 0.91),
      arm = group(body, a * 0.31, 0.62);
    legs.push(leg);
    arms.push(arm);
    part(leg, "ball", leather, 0, -0.22, 0, 0.246, 0.6, 0.28);
    part(leg, "post", black, 0, -0.63, 0, 0.19, 0.47, 0.2);
    part(leg, "ball", black, 0, -0.48, -0.08, 0.2, 0.2, 0.16);
    part(leg, "box", black, 0, -0.84, -0.05, 0.2, 0.15, 0.33);
    part(arm, "ball", civil ? coat : steel, 0, -0.13, 0, 0.22, 0.41, 0.255);
    part(arm, "post", leather, 0, -0.39, -0.09, 0.165, 0.32, 0.17).rotation.x =
      0.54;
    part(
      arm,
      "ball",
      civil ? "#94604b" : black,
      0,
      -0.51,
      -0.18,
      0.16,
      0.2,
      0.175,
    );
  }
  const blade = group(body, 0.32, 0.12, -0.37);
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

  blade.visible = !civil && role !== "archer";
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
      legs.forEach((l, i) => {
        let a = i ? 1 : -1;
        l.rotation.x = mount
          ? 0.31
          : crouch
            ? 0.7 + a * step * 0.35
            : a * step * 0.68;
        l.rotation.z = mount ? a * 0.57 : a * 0.072;
        l.position.y = body.position.y;
        arms[i].rotation.x = attack * 1.5 - step * a * 0.45;
        arms[i].rotation.z = a * 0.09;
      });
      blade.rotation.x = attack * 1.5;
      blade.position.y = 0.12 + attack * 0.44;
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
