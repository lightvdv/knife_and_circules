import * as T from "three";
import {
  camera,
  sites,
  rooms,
  center,
  clear,
  floor,
  clamp,
  abs,
  max,
  min,
  hypot,
  sin,
  cos,
  PI,
  tau,
} from "./world.js";
import { setup, renderer, render, weather } from "./render.js";
import { sound, music, init } from "./audio.js";
import {
  move,
  population,
  sync,
  distance,
  hunt,
  alarm,
  civilian,
  height,
} from "./hunt.js";
const $ = (id) => document.getElementById(id),
  canvas = $("view"),
  menu = $("menu"),
  dialog = $("dialog"),
  hud = $("hud"),
  film = $("film");
let mode = "menu",
  p,
  keys = {},
  aim = false,
  trigger = false,
  cd = 0,
  fire = 0,
  notice = 0,
  foot = 0,
  shot = 0,
  intro = 0,
  beat = 0,
  nearest,
  prev = 0,
  autosave = 0,
  drag = false,
  flash = false;
const saveKey = "hunt1347.1",
  settingsKey = "huntPreferences";
let storage = {},
  canStore = false;
try {
  storage = localStorage;
  canStore = true;
} catch {}
const cfg = JSON.parse(
  storage[settingsKey] || '{"quality":1,"sens":1,"on":true,"invert":false}',
);
const weapons = ["М4А1", "М9", "Нож", "Меч"],
  cap = [20, 9];
function fresh() {
  return {
    x: 0,
    z: 106,
    hx: 5,
    hz: 63,
    yaw: 0,
    pitch: 0.035,
    hp: 100,
    st: 100,
    jump: 0,
    vy: 0,
    speed: 0,
    walk: 0,
    time: 0,
    ride: false,
    mask: false,
    w: 0,
    med: 2,
    coins: 3,
    clip: [20, 9],
    reserve: [16, 9],
    rep: 0,
    hurt: 0,
    taken: [],
    heat: 0,
    pressure: 0,
    memory: 0,
    enemies: population(),
    detect: 0,
    room: -1,
    quest: 0,
  };
}
function save(manual = false) {
  try {
    storage[saveKey] = JSON.stringify(p);
    $("continue").disabled = false;
    if (manual)
      msg(canStore ? "Игра сохранена" : "Сохранено до закрытия вкладки");
  } catch {
    msg("Браузер заблокировал сохранение");
  }
}
function msg(s) {
  $("msg").textContent = s;
  notice = 3.5;
}
function lock() {
  if (!document.pointerLockElement)
    canvas.requestPointerLock?.()?.catch(() => {});
}
function change(m) {
  mode = m;
  keys = {};
  aim = trigger = drag = false;
  menu.hidden = m !== "menu";
  dialog.hidden = m !== "panel";
  hud.hidden = m !== "play";
  film.hidden = m !== "intro";
  $("shade").hidden = !menu.hidden;
  if (["menu", "panel"].includes(m) && document.pointerLockElement)
    document.exitPointerLock();
}
function resume() {
  change("play");
  lock();
}
function panel(label, title, html, actions) {
  change("panel");
  $("panel").innerHTML =
    '<div class="label">' + label + "</div><h2>" + title + "</h2>" + html;
  actions.forEach(([name, fn], i) => {
    let b = document.createElement("button");
    b.textContent = name;
    b.className = i ? "" : "primary";
    b.onclick = () => {
      sound("select");
      fn();
    };
    $("panel").append(b);
  });
}
function back() {
  if (p) resume();
  else change("menu");
}
function leave() {
  $("shade").style.boxShadow = "none";
  p = null;
  change("menu");
}
function pause() {
  panel("Вне времени　 /　 1347", "Пауза", "", [
    ["Продолжить", resume],
    [
      "Сохранить игру",
      () => {
        save(true);
        resume();
      },
    ],
    ["Загрузить сохранение", () => start(true)],
    ["Настройки", settings],
    ["Управление", help],
    ["В главное меню", leave],
  ]);
}
function preference() {
  try {
    storage[settingsKey] = JSON.stringify(cfg);
  } catch {}
  init(cfg.on);
  if (renderer) resizeGame();
  soundLabel();
}
async function start(load = false) {
  init(cfg.on);
  if (!renderer) {
    $("start").lastElementChild.textContent = "…";
    try {
      setup(canvas, cfg.quality);
      $("start").lastElementChild.textContent = "›";
    } catch (e) {
      console.error(e);
      panel(
        "WebGL 2",
        "Ошибка запуска",
        "<p>Проверьте аппаратное ускорение и поддержку WebGL 2.</p>",
        [["Назад", leave]],
      );
      return;
    }
  }
  p = load && storage[saveKey] ? JSON.parse(storage[saveKey]) : fresh();
  sync(p);
  cd = fire = notice = shot = beat = autosave = 0;
  intro = load ? 0 : 12;
  change(load ? "play" : "intro");
  lock();
  if (!load) {
    save();
    sound("thunder");
  } else {
    ui(0);
  }
  prev = performance.now();
  frameScene(0);
}
import { resize } from "./render.js";
function resizeGame() {
  resize(cfg.quality);
}
window.addEventListener("resize", resizeGame);
function settings() {
  panel(
    "Параметры игры",
    "Настройки",
    `<div class="row">Графика<select id="quality"><option>Низкая</option><option>Средняя</option><option>Высокая</option></select></div><label class="row">Чувствительность мыши<input id="sens" type="range" min=".25" max="2.5" step=".05" value="${cfg.sens}"></label><label class="row">Инверсия по вертикали<input type="checkbox" id="invert" ${cfg.invert ? "checked" : ""}></label><label class="row">Звук и музыка<input type="checkbox" id="on" ${cfg.on ? "checked" : ""}></label>`,
    [
      [
        "Применить",
        () => {
          Object.assign(cfg, {
            quality: +$("quality").value,
            sens: +$("sens").value,
            invert: $("invert").checked,
            on: $("on").checked,
          });
          preference();
          back();
        },
      ],
      ["Назад", back],
    ],
  );
  $("quality").value = cfg.quality;
}
function rows(a) {
  return a
    .map(([l, r]) => '<div class="row">' + l + "<span>" + r + "</span></div>")
    .join("");
}
function help() {
  panel(
    "Полевой справочник",
    "Управление",
    rows([
      ["Движение / бег", "W A S D　/　Shift"],
      ["Обзор", "Мышь или стрелки"],
      ["Прыжок / присесть", "Пробел　/　C"],
      ["Атака / прицел", "ЛКМ　/　ПКМ"],
      ["Оружие / перезарядка", "1 – 4　/　R"],
      ["Действие / сойти с коня", "E"],
      ["Аптечка / маскировка", "H　/　F"],
      ["Карта / инвентарь", "M　/　I"],
      ["Пауза", "Esc или P"],
    ]) +
      "<p>Если курсор свободен, зажмите правую кнопку для обзора. Присядьте и уйдите за укрытие, чтобы сбить погоню со следа.</p>",
    [["Назад", back]],
  );
}
function soundLabel() {
  $("sound").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z ' +
    (cfg.on ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9L22 15M16 15L22 9") +
    '"/></svg>Звук ' +
    (cfg.on ? "вкл." : "выкл.");
}
soundLabel();
$("sound").onclick = () => {
  cfg.on = !cfg.on;
  preference();
  sound("bell");
};
$("start").onclick = () =>
  storage[saveKey]
    ? panel(
        "Новая охота",
        "Начать сначала?",
        "<p>Текущее сохранение будет заменено.</p>",
        [
          ["Начать", () => start()],
          ["Назад", leave],
        ],
      )
    : start();
$("continue").disabled = !storage[saveKey];
$("continue").onclick = () => start(true);
$("help").onclick = help;
$("settings").onclick = settings;
function heal() {
  if (p.hp < 100 && p.med) {
    p.med--;
    p.hp = min(100, p.hp + 46);
    msg("Рана перевязана");
  } else msg(p.med ? "Здоровье в норме" : "Аптечек нет");
}
function mask() {
  if (!p.gear) return msg("Найдите доспехи в деревне");
  if (p.memory > 0) return msg("Сначала оторвитесь от погони");
  p.mask = !p.mask;
  if (p.mask) p.w = 3;
  msg(p.mask ? "Стража принимает вас за своего" : "Маскировка снята");
}
function inventory() {
  panel(
    "Снаряжение",
    "Рюкзак",
    rows([
      ["Аптечки", p.med],
      ["Монеты", p.coins],
      ["М4А1", p.clip[0] + p.reserve[0]],
      ["М9", p.clip[1] + p.reserve[1]],
      ["Клинки", p.gear ? "Нож, меч" : "Нож"],
      [
        "Местные жители",
        p.rep > 0 ? "Союзники" : p.rep < 0 ? "Напуганы" : "Насторожены",
      ],
    ]) +
      "<p>" +
      [
        "Мирра ждёт у дороги в деревне.",
        "Найдите реликвию в западных руинах.",
        "Верните реликвию Мирре.",
        "Мирра помогла вам.",
      ][p.quest] +
      "</p>",
    [
      ["Вернуться", resume],
      [
        "Использовать аптечку",
        () => {
          resume();
          heal();
        },
      ],
      [
        "Сменить одежду",
        () => {
          resume();
          mask();
        },
      ],
    ],
  );
}
function map() {
  panel(
    "Королевские земли　 /　 север ↑",
    "Карта долины",
    '<canvas id="map" width="510" height="500"></canvas><p>Золотой маркер — вы. Красный круг — последнее место обнаружения. Доспехи лежат у западного дома.</p>',
    [["Свернуть", resume]],
  );
  let c = $("map").getContext("2d");
  c.fillStyle = "#202f2a";
  c.fillRect(0, 0, 510, 500);
  c.translate(255, 250);
  c.scale(2, 2);
  for (let i = 0; i < 800; i++) {
    c.fillStyle = "#192821";
    c.fillRect(sin(i * 194.43) * 118, cos(i * 8.174) * 120, 2, 3);
  }
  c.fillStyle = "#3e7185";
  c.fillRect(-128, 32, 256, 12);
  c.fillStyle = "#837052";
  c.fillRect(-2, -90, 4, 202);
  c.fillRect(-54, 31, 4, 14);
  c.strokeStyle = "#c8b48e";
  c.strokeRect(-35, -104, 70, 62);
  c.font = "7px Arial";
  c.textAlign = "center";
  for (let [x, z, n] of [
    [0, -90, "Трон"],
    [-21, -75, "Книги"],
    [20, -61, "Тюрьма"],
    [-21, -61, "Казармы"],
    [0, -36, "Ворота"],
    [30, -27, "Лестница"],
    [-48, -20, "Пещера"],
    [56, -51, "Сток"],
    [0, 7, "Деревня"],
    [-34, 69, "Руины"],
    [15, 64, "Конь"],
    [0, 112, "Аномалия"],
    [-53, 29, "Брод"],
  ]) {
    c.fillStyle = "#eedabe";
    c.fillText(n, x, z);
  }
  if (p.memory) {
    c.strokeStyle = "#e76b4e";
    c.beginPath();
    c.arc(p.last.x, p.last.z, 9, 0, tau);
    c.stroke();
  }
  c.translate(p.room < 0 ? p.x : p.entry.x, p.room < 0 ? p.z : p.entry.z);
  c.rotate(p.yaw);
  c.fillStyle = "#ffcd55";
  c.beginPath();
  c.moveTo(0, -6);
  c.lineTo(3, 4);
  c.lineTo(0, 2);
  c.lineTo(-3, 4);
  c.fill();
}
function finish(n) {
  panel(
    "Исход　0" + (n + 1) + "　 /　 Вне времени",
    ["Домой", "Страж времени", "Разорванный круг"][n],
    "<p>" +
      [
        "Утро. В наушнике снова голос командира. С момента вашего исчезновения прошла одна секунда. В кармане лежит монета 1347 года.",
        "Вы погасили огонь и остались хранить врата. Мирра даёт вам новое имя. Впервые за много дней молчат колокола.",
        "Вы повторяете код из дневника. Кристалл рассыпается, и все пленники времени возвращаются в свои эпохи. Охоте конец.",
      ][n] +
      "</p><p>Потрачено патронов — " +
      (54 - p.clip[0] - p.clip[1] - p.reserve[0] - p.reserve[1]) +
      ". Побеждено врагов — " +
      p.enemies.filter((e) => !civilian(e) && e.hp <= 0).length +
      ".</p>",
    [
      ["В главное меню", leave],
      ["К последнему сохранению", () => start(true)],
    ],
  );
}
function enter(i, entry) {
  if (p.ride) return msg("Сперва спешьтесь");
  if (entry) p.entry = entry;
  else if (p.room === -1) p.entry = { x: p.x, z: p.z };
  p.room = i;
  p.x = center(i);
  p.z = 9;
  p.yaw = 0;
  p.pitch = 0.08;
  p.jump = p.vy = 0;
  p.detect = 0;
  msg(rooms[i]);
  save();
}
function outside(x, z) {
  p.room = -1;
  p.x = x;
  p.z = z;
  p.yaw = PI;
  p.pitch = 0.1;
  msg("Долина");
  save();
}
function use() {
  if (p.ride) {
    p.ride = false;
    p.hx = p.x;
    p.hz = p.z;
    move(p, 1.6, 0);
    return;
  }
  if (!nearest || distance(p, nearest) > 3.4) return;
  let id = nearest.id;
  if (id.startsWith("room")) return enter(+id.at(-1));
  if (id.startsWith("exit"))
    return p.room === 4 ? enter(3) : outside(p.entry.x, p.entry.z);
  if (id === "horse") {
    p.ride = true;
    p.crouch = false;
    return;
  }
  if (id === "wall") {
    p.z = -46;
    return;
  }
  if (id === "down") {
    p.z = -38;
    return;
  }
  if (id === "sewer") {
    enter(1);
    p.z = -8;
    p.yaw = PI;
    return;
  }
  if (id === "drain") return outside(40, -53);
  if (id === "tunnel") return enter(2, { x: -21, z: -76 });
  if (id === "end") {
    save();
    let choices = [["Вернуться в своё время", () => finish(0)]];
    if (p.rep > 0) choices.push(["Остаться с Миррой", () => finish(1)]);
    if (p.book) choices.push(["Освободить пленников", () => finish(2)]);
    choices.push(["Отойти", resume]);
    return panel(
      "Святилище",
      "Эхо будущего",
      "<p>Под кристаллом десятки жетонов. На одном — ваше имя и дата «1916». Вы не первый, кто оказался здесь.</p><p>Время помнит тех, кому вы помогли, и слова, прочитанные в библиотеке.</p>",
      choices,
    );
  }
  if (id === "book") {
    p.book = true;
    return panel(
      "Библиотека",
      "Дневник связиста",
      "<p>«Я пришёл сюда из 1916-го. Врата забирают одного за каждого вернувшегося. Чтобы выпустить всех, назови годы в обратном порядке. Вход под троном».</p>",
      [["Запомнить код", resume]],
    );
  }
  if (id === "courier") {
    if (p.courier)
      return msg("Гонец показывает на лестницу к востоку от ворот");
    return panel(
      "По дороге к реке",
      "Раненый гонец",
      "<p>«Волки разорвали мне ногу. Перевяжи её, и я скажу, как обойти посты».</p>",
      [
        [
          "Отдать аптечку",
          () => {
            resume();
            if (!p.med) return msg("Аптечек нет");
            p.med--;
            p.rep++;
            p.courier = true;
            p.coins += 2;
            msg("«Справа от ворот приставлена лестница».　+2 монеты");
          },
        ],
        ["Пройти мимо", resume],
      ],
    );
  }
  if (id === "trade")
    return panel(
      "Купец",
      "Только за серебро",
      "<p>«Пороха такого в глаза не видел. А вот чистые бинты найдутся».</p>",
      [
        [
          "Купить аптечку · 2 монеты",
          () => {
            resume();
            if (p.coins < 2) return msg("Мало серебра");
            p.coins -= 2;
            p.med++;
            msg("Получена аптечка");
          },
        ],
        ["Уйти", resume],
      ],
    );
  if (id === "herb")
    return panel(
      "Травница Мирра",
      "Человек из грозы",
      "<p>" +
        [
          "«Пророчество сбылось. Король велит схватить посланника дьявола. Я знаю другой путь. Верни медальон из руин за рекой, к западу от дороги».",
          "«Ищи развалины на южном берегу, к западу от моста».",
          "«Мой медальон! Люди услышат правду о тебе. Западнее ворот есть пещера. Ищи тайный ход в библиотеку. Возьми травы».",
          "«Тебе помогут в деревне. Ступай к трону».",
        ][p.quest] +
        "</p>",
      [
        [
          ["Принять поручение", "Я найду его", "Отдать медальон", "Спасибо"][
            p.quest
          ],
          () => {
            if (p.quest === 2) {
              p.rep = 2;
              p.quest = 3;
              p.med += 2;
              p.coins += 4;
            } else if (!p.quest) p.quest = 1;
            resume();
          },
        ],
        ["Уйти", resume],
      ],
    );
  p.taken.push(id);
  if (id === "gear" || id === "armor") {
    p.gear = true;
    p.w = 3;
    mask();
  }
  if (id === "loot") {
    p.quest = 2;
    p.coins += 4;
    msg("Медальон и серебро. Найдите Мирру в деревне");
  }
  if (id === "bag") {
    p.med++;
    msg("Полевой ранец　 +1 аптечка");
  }
  sound("select");
}
function reload() {
  let w = p.w;
  if (w >= 2 || cd > 0) return;
  let n = min(cap[w] - p.clip[w], p.reserve[w]);
  if (!n) return msg(p.reserve[w] ? "Магазин полон" : "Запас исчерпан");
  p.clip[w] += n;
  p.reserve[w] -= n;
  cd = 1.2;
  msg("Перезарядка");
  sound("select");
}
function attack() {
  if (cd > 0) return;
  let w = p.w,
    gun = w < 2;
  if (gun && !p.clip[w]) {
    msg("R　 Перезарядить");
    return;
  }
  if (!gun && p.st < 12) return;
  p.mask = false;
  fire = 1;
  cd = [0.155, 0.34, 0.46, 0.69][w];
  if (gun) {
    p.clip[w]--;
    shot = 0.75;
    sound("gun");
    if (p.room < 0 && p.enemies.some((e) => e.hp > 0 && distance(e, p) < 54))
      alarm(p, msg, min(5, max(1.6, p.heat + 0.38)));
  } else {
    p.st -= 12;
    sound("hit");
  }
  let best = 1e4,
    target;
  for (let e of p.enemies) {
    let d = distance(p, e);
    if (
      e.role === "traveler" ||
      (!gun && e.role === "archer") ||
      e.hp <= 0 ||
      d > (gun ? 96 : w === 3 ? 3.25 : 2.25) ||
      (e.role !== "archer" && !clear(p.x, p.z, e.x, e.z))
    )
      continue;
    let a = Math.atan2(e.x - p.x, p.z - e.z) - p.yaw;
    let v = new T.Vector3(
      e.x,
      height(e) + (e.role === "dog" ? 0.55 : 1.12),
      e.z,
    ).project(camera);
    let score = gun ? hypot(v.x * camera.aspect, v.y * 0.65) : d;
    if (
      (gun
        ? v.z < 1 && v.z > 0 && score < 0.055 + 1.05 / (d + 2)
        : cos(a) > 0.18) &&
      score < best
    ) {
      best = score;
      target = e;
    }
  }
  if (target) {
    target.hp -= [52, 45, 60, 88][w];
    $("cross").textContent = "×";
    if (civilian(target)) {
      p.rep = -2;
      alarm(p, msg, 4);
    } else if (target.hp <= 0) {
      p.coins++;
      msg("Противник повержен　 +1 монета");
    } else alarm(p, msg, 2);
  }
  if (gun) p.pitch -= 0.009;
}
function key(e) {
  let k = e.code;
  if (mode === "intro" && (k === "Space" || k === "Escape")) {
    intro = 0;
    resume();
    return;
  }
  if (mode === "panel" && ["Escape", "KeyI", "KeyM"].includes(k)) {
    if (p?.hp <= 0) return;
    back();
    return;
  }
  if (mode !== "play") return;
  keys[k] = true;
  if (e.repeat) return;
  if (k === "Escape" || k === "KeyP") pause();
  if (k === "KeyM") map();
  if (k === "KeyI") inventory();
  if (k === "KeyC" && !p.ride) p.crouch = !p.crouch;
  if (k === "KeyE") use();
  if (k === "KeyF") mask();
  if (k === "KeyH") heal();
  if (k === "KeyR") reload();
  if (k === "Space" && p.jump === 0 && p.st >= 18) {
    p.st -= 18;
    p.vy = 6.4;
    p.crouch = false;
  }
  if (/^Digit[1-4]$/.test(k)) {
    let w = +k.at(-1) - 1;
    if (w === 3 && !p.gear) return msg("Меч в деревне");
    p.w = w;
    if (w < 2) p.mask = false;
  }
}
window.onkeydown = key;
window.onkeyup = (e) => (keys[e.code] = false);
window.onblur = () => {
  if (mode === "play") pause();
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onmousedown = (e) => {
  if (mode !== "play") return;
  lock();
  if (e.button === 2) aim = drag = true;
  else if (e.button === 0) {
    trigger = true;
    attack();
  }
};
window.onmouseup = (e) => {
  if (e.button === 2) aim = drag = false;
  else trigger = false;
};
document.onmousemove = (e) => {
  if (mode !== "play" || (!document.pointerLockElement && !drag)) return;
  let f = 0.0023 * cfg.sens * (aim ? 0.52 : 1);
  p.yaw += e.movementX * f;
  p.pitch = clamp(p.pitch + e.movementY * f * (cfg.invert ? -1 : 1), -1, 1.14);
};
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && mode === "play" && document.hasFocus())
    pause();
};
function goal() {
  if (p.room >= 0) {
    let i = p.room;
    return [
      center(i),
      [12, 12, p.book ? 12 : -8, -7, -4, -11][i],
      [
        "Выйдите во двор",
        "Пройдите во двор",
        p.book ? "Выйдите во двор" : "Исследуйте библиотеку",
        "Осмотрите трон",
        "Активируйте артефакт",
        "Найдите лаз",
      ][i],
    ];
  }
  if (p.z < -42 && abs(p.x) < 35) return [0, -83, "Найдите тронный зал"];
  return [0, -41, "Доберитесь до замка"];
}
function ui(dt) {
  let [x, z, title] = goal(),
    dist = Math.round(hypot(x - p.x, z - p.z)),
    a = Math.atan2(x - p.x, p.z - z) - p.yaw;
  $("quest").innerHTML =
    '<div class="label">◇　' +
    (p.room < 0 ? "Охота" : rooms[p.room]) +
    "</div>" +
    title;
  $("dir").textContent = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"][
    ((Math.round((p.yaw * 4) / PI) % 8) + 8) % 8
  ];
  $("pin").style.left =
    50 + clamp(Math.atan2(sin(a), cos(a)) * 36, -49, 49) + "%";
  $("pin").innerHTML = "◆<br>" + dist + " м";
  $("hunt").innerHTML =
    '<span class="label">Розыск　</span>' +
    ("◆ ".repeat(Math.ceil(p.heat)) + "◇ ".repeat(5 - Math.ceil(p.heat))) +
    "<br><small>" +
    (p.memory > 0
      ? p.detect > 0.95
        ? "Обнаружен"
        : "Идут поиски　" + Math.ceil(p.memory) + " с"
      : p.mask
        ? "Под прикрытием"
        : "") +
    "</small>";
  $("eye").textContent =
    p.detect > 0.01 ? "◉　" + Math.round(p.detect * 100) + "%" : "";
  $("hp").style.width = max(0, p.hp) + "%";
  $("st").style.width = p.st + "%";
  $("med").innerHTML =
    "✚　" + Math.ceil(max(p.hp, 0)) + "　　 <kbd>H</kbd>　Аптечки　" + p.med;
  $("ammo").innerHTML =
    '<span class="label">' +
    weapons[p.w] +
    "</span>　" +
    (p.w < 2 ? "<b>" + p.clip[p.w] + "</b> / " + p.reserve[p.w] : "") +
    "<br><small>" +
    (p.ride ? "Верхом" : p.crouch ? "В укрытии" : p.mask ? "Доспехи" : "") +
    "</small>";
  if (fire < 0.3) $("cross").textContent = aim ? "+" : "·";
  nearest = sites
    .filter((s) => !p.taken.includes(s.id) && distance(s, p) < 3.25)
    .sort(
      (a, b) =>
        distance(a, p) -
        distance(b, p) +
        (a.id === "horse" ? 3 : 0) -
        (b.id === "horse" ? 3 : 0),
    )[0];
  $("prompt").hidden = !(nearest || p.ride);
  $("prompt").innerHTML =
    "<kbd>E</kbd>　" + (p.ride ? "Спешиться" : nearest?.name);
  $("msg").hidden = (notice -= dt) < 0;
  $("shade").style.boxShadow = p.hurt > 0 ? "inset 0 0 100px #ac1000" : "none";
}
function play(dt) {
  p.time += dt;
  cd -= dt;
  shot -= dt;
  fire = max(0, fire - dt * 5);
  p.hurt -= dt;
  let held = (k) => (keys[k] ? 1 : 0);
  p.yaw += (held("ArrowRight") - held("ArrowLeft")) * dt * 2;
  p.pitch = clamp(
    p.pitch + (held("ArrowDown") - held("ArrowUp")) * dt * 1.5,
    -1,
    1,
  );
  let f = held("KeyW") - held("KeyS"),
    s = held("KeyD") - held("KeyA"),
    l = hypot(s, f);
  if (p.st < 1) p.tired = true;
  if (p.st > 22) p.tired = false;
  let run =
    (!p.tired || p.ride) &&
    l &&
    !aim &&
    !p.crouch &&
    (keys.ShiftLeft || keys.ShiftRight) &&
    (p.st > 1 || p.ride);
  p.st = clamp(p.st + dt * (run && !p.ride ? -12 : 9), 0, 100);
  let speed =
    (p.ride ? (run ? 12 : 7) : p.crouch ? 2 : run ? 7 : aim ? 2.4 : 4.3) *
    (floor(p.x, p.z) < -0.5 ? 0.48 : 1);
  p.speed = l ? min(1, speed * 0.2) : 0;
  if (l) {
    move(
      p,
      ((s * cos(p.yaw) + f * sin(p.yaw)) * speed * dt) / l,
      ((s * sin(p.yaw) - f * cos(p.yaw)) * speed * dt) / l,
    );
    p.walk += dt * speed * 2.45;
    if ((foot -= dt) < 0 && p.jump === 0) {
      sound(p.ride ? "hoof" : "foot");
      foot = p.ride ? 0.32 : 1.68 / speed;
    }
  }
  p.jump = max(0, p.jump + p.vy * dt);
  p.vy = p.jump ? p.vy - 16 * dt : 0;
  if (trigger && p.w === 0) attack();
  hunt(p, dt, shot > 0 ? 55 : l && run ? 12 : 0, msg);
  if (p.hp <= 0) {
    panel(
      "Охота завершена",
      "Вас настигли",
      "<p>За стенами и домами можно скрыться. Конь ждёт на восточной обочине перед мостом.</p>",
      [
        ["Загрузить сохранение", () => start(true)],
        ["Главное меню", leave],
      ],
    );
    return;
  }
  if ((autosave += dt) > 35 && !p.memory && p.hp > 50) {
    save();
    autosave = 0;
  }
  ui(dt);
}
function frameScene(dt) {
  if (mode === "intro") {
    intro -= dt;
    p.time += dt;
    hunt(p, 0, 0, msg);
    let i = intro > 9 ? 1 : intro > 6 ? 2 : intro > 3 ? 3 : 4;
    if (i !== beat) {
      beat = i;
      $("sub").textContent = [
        "",
        "Секретная операция «Предел». Вспышка. Связь потеряна.",
        "«Центр, ответьте…»　 В эфире только треск.",
        "1347 год. «Сбылось пророчество! Король требует найти его!»",
        "Они знают, что ты здесь. Доберись до замка. Найди путь домой.",
      ][i];
      sound(["", "thunder", "dog", "voice", "bell"][i]);
      if (i === 3) sound("bell");
    }
    if (intro <= 0) {
      intro = 0;
      change("play");
    }
  } else if (mode === "play") play(dt);
  flash =
    weather(p) &&
    (Math.random() < dt * 0.095 || (intro > 8.82 && intro < 8.95));
  if (flash && intro <= 0) sound("thunder");
  music(p.memory > 0, weather(p));
  render(p, dt, intro, aim, fire, flash);
}
function loop(t) {
  let dt = clamp((t - prev) / 1000, 0, 0.089);
  prev = t;
  if (mode === "play" || mode === "intro") frameScene(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
