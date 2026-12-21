import { human, animal } from "./actors.js";
import {
  floor,
  scene,
  part,
  clear,
  collide,
  abs,
  clamp,
  cos,
  sin,
  PI,
  max,
  min,
  hypot,
} from "./world.js";
import { sound } from "./audio.js";
export let squad = [];
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
export function move(p, dx, dz) {
  let n = Math.ceil(hypot(dx, dz) / 0.23);
  for (let i = 0; i < n; i++) {
    let x = p.x + dx / n,
      z = p.z + dz / n;
    if ((x > 180 || abs(x) < 79) && !collide(x, p.z)) p.x = x;
    if (abs(z) < 119 && !collide(p.x, z)) p.z = z;
  }
}
const spawn = (role, x, z, r = 6) => ({
  role,
  x,
  z,
  ox: x,
  oz: z,
  r,
  hp: role === "elite" ? 155 : role === "dog" ? 40 : 85,
  seek: 0,
  cd: 0,
  yaw: 0,
  step: 0,
  sense: 0,
});
export function population() {
  let a = [
    spawn("knight", -7, 67),
    spawn("hunter", 14, 77),
    spawn("dog", 12, 76),
    spawn("hunter", -41, 45),
    spawn("rider", 28, 5, 16),
    spawn("knight", -6, 27),
    spawn("knight", 4, -16),
    spawn("knight", -2, -39, 1),
    spawn("knight", 2, -39, 1),
    spawn("knight", 0, -70, 9),
    spawn("elite", -5, -79, 4),
    spawn("knight", 28, -52, 5),
    spawn("rider", -24, -8),
    spawn("traveler", -4, 55, 0),
  ];
  for (let x of [-6, 6]) a.push(spawn("archer", x, -39, 0));
  for (let i = 0; i < 7; i++)
    a.push(spawn("local", (i % 2 ? 1 : -1) * (3 + i * 0.43), i * 4 - 3, 3));
  if (Math.random() < 0.5) a.push(spawn("hunter", -25, 83));
  return a;
}
export function sync(p) {
  while (squad.length > p.enemies.length) {
    let g = squad.pop();
    scene.remove(g.root);
    if (g.ride) scene.remove(g.ride.root);
    if (g.arrow) scene.remove(g.arrow);
  }
  p.enemies.forEach((e, i) => {
    if (squad[i]?.role === e.role) return;
    if (squad[i]) {
      scene.remove(squad[i].root);
      if (squad[i].ride) scene.remove(squad[i].ride.root);
    }
    let g = e.role === "dog" ? animal(true) : human(e.role, i);
    g.role = e.role;
    if (e.role === "rider") g.ride = animal();
    if (e.role === "archer") {
      g.arrow = part(scene, "box", "!#ffe4a1", 0, 0, 0, 0.036, 0.036, 1.55);
      g.arrow.visible = false;
    }
    squad[i] = g;
  });
}
export function alarm(p, msg, level = 1) {
  if (p.heat < 1) {
    sound("bell");
    sound("voice");
    msg("Ударил колокол. Стража предупреждена");
  }
  p.heat = min(5, max(level, p.heat));
  p.memory = 26;
  p.last = { x: p.x, z: p.z };
  if (p.heat >= 3 && !p.riders) {
    p.riders = true;
    p.enemies.push(spawn("rider", -8, -25), spawn("rider", 8, -25));
    msg("На дорогу вышла конница");
  }
  if (p.heat >= 4 && !p.elite) {
    p.elite = true;
    for (let x of [-2, 0, 2]) p.enemies.push(spawn("elite", x, -49));
    msg("Король выслал личную гвардию");
  }
  sync(p);
  for (let e of p.enemies)
    if (distance(e, p) < 62 || ["rider", "elite"].includes(e.role)) {
      e.seek = 24;
      e.tx = p.x;
      e.tz = p.z;
    }
}
export const civilian = (e) => ["local", "traveler"].includes(e.role);
export function height(e) {
  return (
    floor(e.x, e.z) + (e.role === "archer" ? 15 : e.role === "rider" ? 1 : 0)
  );
}
export function hunt(p, dt, noise, msg) {
  let nearby = 0,
    seen = false;
  p.memory = max(0, p.memory - dt);
  if (!p.memory) p.heat = max(0, p.heat - dt * 0.19);
  p.enemies.forEach((e, i) => {
    let g = squad[i],
      d = distance(p, e),
      dog = e.role === "dog",
      civil = civilian(e),
      bow = e.role === "archer",
      cavalry = e.role === "rider";
    g.root.visible = d < 98;
    if (g.ride) g.ride.root.visible = g.root.visible;
    if (bow) {
      g.arrow.visible = !!e.arrow && g.root.visible;
      if (e.arrow) {
        let a = e.arrow;
        a.t += dt;
        let k = min(1, a.t / 0.68);
        g.arrow.position.set(
          e.x + (a.x - e.x) * k,
          (height(e) + 1.4) * (1 - k) + a.y * k + 2 * k * (1 - k),
          e.z + (a.z - e.z) * k,
        );
        g.arrow.lookAt(a.x, a.y, a.z);
        if (k >= 1) {
          if (distance(p, a) < 2.2 && p.hurt <= 0) {
            p.hp -= 8;
            sound("hit");
            p.hurt = 0.85;
          }
          e.arrow = null;
          g.arrow.visible = false;
        }
      }
    }
    if (!g.root.visible) {
      e.seek = max(0, e.seek - dt);
      e.sense = 0;
      return;
    }
    g.root.position.set(e.x, height(e), e.z);
    g.root.rotation.set(e.hp <= 0 ? -PI / 2 : 0, -e.yaw, 0);
    if (g.ride) {
      g.ride.root.position.set(e.x, floor(e.x, e.z), e.z);
      g.ride.root.rotation.y = -e.yaw;
    }
    if (e.hp <= 0) return;
    e.cd -= dt;
    e.seek = max(0, e.seek - dt);
    let line = (bow && p.z > -45) || clear(e.x, e.z, p.x, p.z),
      facing =
        ((p.x - e.x) * sin(e.yaw) - (p.z - e.z) * cos(e.yaw)) / max(0.1, d);
    let range =
      (dog ? 15 : bow ? 32 : civil ? 10 : 19) *
      (p.crouch ? 0.48 : 1) *
      (e.seek > 0 || facing > -0.15 || dog ? 1 : 0.52);
    let visible =
      e.role !== "traveler" &&
      line &&
      d < range &&
      (!p.mask || p.memory > 0 || dog || (e.role === "elite" && d < 4)) &&
      !((civil && p.rep > 0) || p.time < 10);
    let heard =
      e.role !== "traveler" &&
      d < noise &&
      (!p.mask || noise > 15) &&
      p.time >= 10;
    e.sense = clamp(
      e.sense +
        dt *
          (visible || heard
            ? (dog || heard ? 1.7 : 0.52) + 3 / (d + 1)
            : -0.48),
      0,
      1,
    );
    nearby = max(nearby, e.sense);
    if (e.sense >= 1 && (visible || heard)) {
      seen = true;
      if (p.memory < 22 || !p.last || distance(p, p.last) > 5)
        alarm(p, msg, max(1, p.heat));
      e.seek = 24;
      e.tx = p.x;
      e.tz = p.z;
      p.memory = 26;
      if (dog && e.cd < 0) sound("dog");
    }
    let chase = e.seek > 0,
      tx = e.ox + sin(p.time * 0.26 + i) * e.r,
      tz = e.oz + cos(p.time * 0.26 + i) * e.r * 0.68;
    if (chase) {
      tx = e.tx;
      tz = e.tz;
      if (!visible && e.seek < 20) {
        tx += sin(p.time * 0.56 + i) * 7;
        tz += cos(p.time * 0.47 + i) * 7;
      }
      if (civil) {
        tx = e.ox * 2 - e.tx;
        tz = e.oz * 2 - e.tz;
      }
    }
    let dx = tx - e.x,
      dz = tz - e.z,
      l = hypot(dx, dz),
      speed = chase ? (dog ? 4.7 : cavalry ? 6.4 : civil ? 3.4 : 3) : 1.23;
    let strike =
      !civil &&
      chase &&
      line &&
      d < (bow ? 28 : cavalry ? 2.5 : 1.85) &&
      visible;
    if (strike && bow && e.cd <= 0) {
      e.arrow = { x: p.x, z: p.z, y: floor(p.x, p.z) + 1, t: 0 };
      e.cd = 3;
      sound("bow");
    }
    if (strike && !bow && e.cd <= 0 && p.hurt <= 0) {
      p.hp -= dog ? 4 : e.role === "elite" ? 13 : 7;
      e.cd = 2.15;
      sound("hit");
      p.hurt = 0.85;
    }
    if (strike || bow || l < 0.5 || e.role === "traveler") speed = 0;
    if (l > 0.15) e.yaw = Math.atan2(dx, -dz);
    if (speed) {
      let u = (speed * dt * dx) / l,
        v = (speed * dt * dz) / l;
      if (collide(e.x + u, e.z + v) && chase) {
        if (!e.detour || p.time > e.detour) {
          e.detour = p.time + 2;
          e.side = i % 2 ? 1 : -1;
        }
        move(e, -v * e.side, u * e.side);
      }
      move(e, u, v);
      e.step += dt * speed * 2.7;
    }
    g.pose(
      e.step,
      min(1, speed * 0.54),
      e.role === "traveler" && !p.courier,
      cavalry,
      0,
      false,
      e.cd > 1.3 ? 1 : 0,
    );
    g.ride?.pose(e.step * 0.6, speed ? 1 : 0);
  });
  p.detect = nearby;
  if (seen) {
    p.pressure += dt;
    if (p.pressure >= 8) {
      alarm(p, msg, p.heat + 1);
      p.pressure = 0;
    }
  }
}
