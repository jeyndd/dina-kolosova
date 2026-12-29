const $ = (selector, root = document) => root.querySelector(selector);
const icons = {
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13m0-13C10-1 1 4 6 8h6c2-9 11-4 6 0"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  game: '<path d="M8 6c-4-1-5 4-6 10-.5 4 3 5 6 0h8c3 5 6.5 4 6 0-1-6-2-11-6-10q-4 1-8 0Zm0 3v4m-2-2h4m6 1h.01M18 10h.01"/>',
  rocket:
    '<path d="M7 13C9 6 15 2 22 2c0 7-4 13-11 15l-4-4ZM8 10H3l4-4h4m3 10v5l4-4v-4M6 16q-3 1-4 6 5-1 6-4"/><circle cx="16" cy="8" r="2"/>',
  play: '<path fill="currentColor" d="M6 4q0-2 2-1l12 8q1 1 0 2L8 21q-2 1-2-1Z"/>',
  x: '<path d="M6 6l12 12m0-12L6 18"/>',
  undo: '<path d="M8 4 3 9l5 5M3 9h12a5.5 5.5 0 1 1 0 11h-3"/>',
  bulb: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4"/>',
  star: '<path fill="#ffcf45" stroke="#fff196" d="m12 2 3 6.4 7 1-5 5 1 7L12 18l-6 3.4 1-7-5-5 7-1Z"/>',
  rock: '<path fill="#9584b3" stroke="#cfc1ff" d="M3 9 9 3l9 1 4 10-7 7-10-2Z"/><path stroke="#65518e" d="m8 9 3-2m2 9 4-3"/>',
  ship: '<g transform="rotate(45 12 12)" stroke-width=".9"><path d="m7 10-5 1-1 4 6-1 3 3-1 6 4-1 1-5" fill="#ff5a31" stroke="#ff8a44"/><path d="M6 13Q10 1 23 1 23 14 11 18Z" fill="#fff" stroke="#a39cfa"/><path d="M15 2q3 1 7 7l1-8Z" fill="#fe6036" stroke="#ff9945"/><circle cx="14.5" cy="9.5" r="3" fill="#43ddea" stroke="#5943ae"/><path d="M5 15 1 23l8-4Z" fill="#ffdb57" stroke="#ff9224"/></g>',
  bot: '<g stroke-width="1"><rect x="5" y="13" width="14" height="9" rx="4" fill="#aa97ff"/><path d="M12 2v5"/><circle cx="12" cy="2" r="1.5" fill="#ffe600"/><rect x="2" y="5" width="20" height="13" rx="6" fill="white"/><rect x="4" y="7" width="16" height="9" rx="4" fill="#241451"/><path d="M9 11v1m6-1v1" stroke-width="2.5" stroke="#4af6ff"/></g>',
};
const icon = (name) =>
  `<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
document.querySelectorAll("[data-icon]").forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const lessons = [
  {
    name: "Старт ракеты",
    topic: "Команды",
    text: "Собери команды по порядку и проведи ракету к звезде.",
    minutes: 5,
  },
  {
    name: "На орбите",
    topic: "Циклы",
    text: "Научи ракету повторять движения и облети астероиды.",
    minutes: 7,
  },
  {
    name: "Робот-разведчик",
    topic: "Условия",
    text: "Научи робота выбирать, когда шагнуть, а когда прыгнуть.",
    minutes: 8,
  },
];
const popup = $("#popup"),
  lesson = $("#lesson");
const key = "kodik-v1";
let progress = [0, 0, 0];
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (
    Array.isArray(data) &&
    data.length === 3 &&
    data.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
  )
    progress = data;
} catch {}
const total = () => progress.filter((n) => n === 3).length;
function refresh() {
  $(".meter").innerHTML =
    `Пройдено ${total()} из 3 <span class="segments">${progress.map((n) => `<i class="${n === 3 ? "done" : ""}"></i>`).join("")}</span>`;
  $(".cards").innerHTML = lessons
    .map(
      (l, i) => `
  <a href="#lesson-${i + 1}" class="card">
    <div class="picture"><span class="tag">${progress[i] === 3 ? "✓ Пройдено" : "Урок " + (i + 1)}</span></div>
    <div class="card-info"><div class="meta">${l.topic} · ${l.minutes} мин</div>
      <h3>${l.name}</h3><p>${l.text}</p>
      <span class="go">${progress[i] === 3 ? "Пройти ещё раз" : progress[i] ? "Продолжить" : "Начать урок"} ${icon("arrow")}</span>
    </div>
  </a>`,
    )
    .join("");
  const start = $("#start"),
    next = progress.findIndex((n) => n < 3);
  start.href = "#lesson-" + (next + 1 || 1);
  start.innerHTML =
    icon("rocket") +
    (next < 0 ? "Пройти заново" : progress.some(Boolean) ? "Продолжить" : "Попробовать урок");
}
refresh();
const closeBtn =
  '<button class="close" aria-label="Закрыть" data-action="close">' + icon("x") + "</button>";
function modal(title, html) {
  popup.innerHTML = `<div class="modal">${closeBtn}<h2 id="dialog-title">${title}</h2>${html}</div>`;
  if (!popup.open) popup.showModal();
}
function profile() {
  modal(
    "Мой прогресс",
    `
    <p>Пройдено уроков — ${total()} из 3</p>
    ${lessons.map((l, i) => `<a class="row" href="#lesson-${i + 1}"><b>${i + 1}. ${l.name}</b><span>${progress[i] === 3 ? "✓" : progress[i] + " / 3"} ${icon("arrow")}</span></a>`).join("")}
    ${total() === 3 ? '<button class="btn yellow" data-action="diploma">Мой диплом</button>' : ""}
    <button class="link" data-action="reset">Сбросить прогресс</button>`,
  );
}
function buy() {
  modal(
    "Первый урок",
    `<p>«Старт ракеты» · 3 задачи с Коди</p>
  <div class="row">Полная стоимость <b>990 ₽</b></div>
  <div class="row">Скидка 90% <b>−891 ₽</b></div>
  <div class="row">Итого <b>99 ₽</b></div>
  <p>Это демоверсия. Деньги не спишутся, вводить данные карты не нужно.</p>
  <button data-action="claim" class="btn purple">Оформить за 99 ₽</button>`,
  );
}
let steps = 2,
  demoTimer;
$(".track").innerHTML =
  Array.from({ length: 5 }, (_, n) => "<span>" + (n === 3 ? icon("star") : "") + "</span>").join("") +
  icon("ship");
function sample(change) {
  clearTimeout(demoTimer);
  const ship = $(".track .ship"),
    note = $(".sample-note");
  ship.style.left = "1%";
  steps = Math.max(1, Math.min(4, steps + change));
  $(".stepper output").textContent = steps;
  $("[data-action=less]").disabled = steps === 1;
  $("[data-action=more]").disabled = steps === 4;
  note.textContent = "Вправо × " + steps;
  if (change) return;
  let n = 0;
  function move() {
    if (n === steps) {
      note.innerHTML =
        steps === 3
          ? 'Есть звезда! <a href="#lesson-1"><u>К первому уроку →</u></a>'
          : steps < 3
            ? "Чуть дальше! Добавьте ещё шаг."
            : "Перелёт! Уберите один шаг.";
      return;
    }
    ship.style.left = 1 + 20.4 * ++n + "%";
    demoTimer = setTimeout(move, 430);
  }
  demoTimer = setTimeout(move, 400);
}
function menu(state) {
  $("#links").classList.toggle("open", state);
  $("#menu").setAttribute("aria-expanded", state);
}
document.addEventListener("click", (event) => {
  const el = event.target.closest("button,a");
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  if (a !== "menu") menu(false);
  if (el.tagName === "A" && popup.open) popup.close();
  if (el.tagName === "A" && lesson.open && el.hash.startsWith("#lesson-")) {
    event.preventDefault();
    history.replaceState(null, "", el.hash);
    route();
    return;
  }
  if (a === "menu") menu(!$("#links").classList.contains("open"));
  if (a === "dismiss") $(".promo").remove();
  if (a === "profile") profile();
  if (a === "buy") buy();
  if (a === "claim")
    modal(
      "Урок открыт!",
      `<p>Скидка применена в демоверсии. Коди уже ждёт на старте.</p><a class="btn yellow" href="#lesson-1">Начать урок ${icon("rocket")}</a>`,
    );
  if (a === "reset")
    modal(
      "Начать заново?",
      `<p>Результаты всех трёх уроков в этом браузере будут удалены.</p><button class="btn purple" data-action="clear">Сбросить прогресс</button><button class="link" data-action="profile">Отмена</button>`,
    );
  if (a === "clear") {
    progress = [0, 0, 0];
    save();
    profile();
  }
  if (a === "close") popup.open ? popup.close() : exitLesson();
  if (a === "diploma") diploma();
  if (a === "course") {
    exitLesson();
    location.hash = "course";
    $("#course").scrollIntoView();
  }
  if (["less", "more", "try"].includes(a)) sample(a === "less" ? -1 : a === "more" ? 1 : 0);
  if (lesson.open && a) playAction(a, el);
});
popup.addEventListener("click", (e) => {
  if (e.target === popup) popup.close();
});
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {}
  refresh();
}

// Cells are numbered row by row, starting at zero.
const maps = [
  [
    {
      start: 6,
      end: 8,
      rocks: [],
      limit: 2,
      text: "Я Коди! Команда — это один приказ ракете. Нажми стрелку вправо два раза, а потом «Запустить». Каждая стрелка даёт один шаг.",
      hint: "Добавь две стрелки → →. Если ошибёшься, нажми на лишнюю стрелку в программе.",
    },
    {
      start: 10,
      end: 7,
      rocks: [5, 13],
      limit: 3,
      text: "Программа — это команды по порядку. Ракета читает их слева направо. Как долететь до звезды за три шага?",
      hint: "Сначала лети вправо два раза. Теперь звезда прямо над ракетой. Добавь ↑.",
    },
    {
      start: 11,
      end: 3,
      rocks: [6, 8, 13],
      limit: 4,
      text: "Серые астероиды преграждают путь. Облети их и остановись точно на звезде. Если что-то пошло не так, исправь программу и попробуй ещё раз.",
      hint: "Лети к проходу между камнями. Попробуй такой порядок → ↑ ↑ →.",
    },
  ],
  [
    {
      start: 5,
      end: 9,
      rocks: [2, 12],
      limit: 1,
      text: "Цикл повторяет команду несколько раз. Нажми → один раз. Кнопкой «+» увеличь число повторов до 4 и запусти программу.",
      hint: "Один блок → ×4 заменяет четыре стрелки вправо. Число рядом со стрелкой показывает, сколько будет шагов.",
    },
    {
      start: 11,
      end: 4,
      rocks: [6, 7, 8],
      limit: 2,
      text: "Здесь два прямых участка. Выбери стрелку и задай число шагов. Теперь добавь вторую стрелку и тоже настрой повторы.",
      hint: "Сначала три раза вправо → ×3, потом два раза вверх ↑ ×2. Нажми на готовый блок, чтобы изменить число.",
    },
    {
      start: 0,
      end: 14,
      rocks: [3, 6, 8, 11],
      limit: 3,
      text: "Найди проход между камнями. Для каждого прямого участка нужен один блок. Всего у тебя три блока.",
      hint: "Два шага вправо, два вниз, два вправо. Получится → ×2, ↓ ×2, → ×2.",
    },
  ],
  [
    {
      start: 0,
      end: 5,
      rocks: [1, 4],
      text: "Робот идёт вправо. Перед каждым ходом он проверяет условие. Если впереди камень, нужен прыжок через него. Если путь свободен, нужен шаг. Выбери действие для камня.",
      hint: "Выбери «Прыгнуть» в строке «То». Робот перепрыгнет камень и приземлится за ним.",
    },
    {
      start: 0,
      end: 5,
      rocks: [2],
      text: "Теперь вопрос другой. Робот проверяет, свободен ли путь. Звезда тоже считается свободной клеткой. Что делать, если ответ «да»? А если «нет»?",
      hint: "Если путь свободен, то шагнуть. Иначе на пути камень, и его нужно перепрыгнуть.",
    },
    {
      start: 0,
      end: 5,
      rocks: [1, 3],
      text: "Собери своё правило из трёх частей. Робот испытает его на двух разных дорожках. Прыгать можно только через камень.",
      hint: "Например, если впереди камень, то прыгнуть, иначе шагнуть. Проверь обе дорожки одним запуском.",
    },
  ],
];
const directions = {
  right: ["→", 1, "Вправо"],
  up: ["↑", -5, "Вверх"],
  down: ["↓", 5, "Вниз"],
  left: ["←", -1, "Влево"],
};
let course,
  stage,
  task,
  program,
  selected,
  pos,
  trail,
  busy = false,
  runId = 0;
let rule,
  returnTo = "",
  previousFocus;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function route() {
  const hit = location.hash.match(/^#lesson-([123])$/);
  runId++;
  if (!hit) {
    if (lesson.open) lesson.close();
    returnTo = location.hash;
    return;
  }
  if (popup.open) popup.close();
  if (!lesson.open) {
    previousFocus = document.activeElement;
    lesson.showModal();
  }
  course = Number(hit[1]) - 1;
  stage = progress[course] % 3;
  newTask();
}
function exitLesson() {
  runId++;
  lesson.close();
  history.replaceState(null, "", location.pathname + location.search + returnTo);
  previousFocus?.focus({ preventScroll: true });
}
lesson.addEventListener("cancel", (e) => {
  e.preventDefault();
  exitLesson();
});
window.addEventListener("hashchange", route);
function newTask() {
  task = { ...maps[course][stage] };
  busy = false;
  program = [];
  selected = 0;
  rule = stage === 0 ? ["rock", "", "step"] : stage === 1 ? ["free", "", ""] : ["", "", ""];
  lesson.innerHTML = `<div class="lesson-head">
    <span>Урок ${course + 1} · ${lessons[course].topic}</span>
    <div class="level-steps" role="img" aria-label="Задание ${stage + 1} из 3">${[0, 1, 2].map((k) => `<i class="${k < stage ? "done" : k === stage ? "current" : ""}"></i>`).join("")}</div>
    <span>${stage + 1} из 3</span>${closeBtn}</div>
    <div class="mission">
      <h2 id="lesson-title" tabindex="-1">${lessons[course].name}</h2>
      <div class="speech"><img src="assets/fox.svg" alt="Коди"><p>${task.text}</p></div>
      <div class="workspace">
        <div class="board"><div class="grid"></div></div>
        <div class="panel">
          <div class="editor"></div>
          <div class="run-row">
            <button class="btn yellow" data-action="run">${icon("play")}Запустить</button>
            <button class="hint" data-action="hint">${icon("bulb")} Подсказка</button>
          </div>
          <div class="message" role="status"></div>
        </div>
      </div>
    </div>`;
  resetBoard();
  editor();
  lesson.scrollTop = 0;
  $(".close", lesson).focus({ preventScroll: true });
}
function resetBoard() {
  task.rocks = maps[course][stage].rocks;
  pos = task.start;
  trail = [];
  draw();
}
function draw() {
  const robot = course === 2,
    grid = $(".grid");
  grid.style.gridTemplateColumns = robot ? "repeat(6,1fr)" : "repeat(5,1fr)";
  grid.innerHTML = Array.from({ length: robot ? 6 : 15 }, (_, n) => {
    const obj = task.rocks.includes(n) ? "rock" : n === task.end ? "star" : "";
    const label =
      (n === pos ? (robot ? "Робот " : "Ракета ") : "") +
      (obj === "rock" ? "Камень" : obj === "star" ? "Звезда" : "");
    return `<div class="tile ${trail.includes(n) ? "trail" : ""} ${pos === n ? "active" : ""}" role="img" aria-label="Ряд ${robot ? 1 : Math.floor(n / 5) + 1}, клетка ${robot ? n + 1 : (n % 5) + 1}. ${label || "Свободно"}">
      ${obj ? icon(obj) : ""}${pos === n ? icon(robot ? "bot" : "ship") : ""}</div>`;
  }).join("");
}
function say(text, error = false) {
  const msg = $(".message", lesson);
  msg.textContent = text;
  msg.classList.toggle("error", error);
}
function editor() {
  if (course === 2) return rulesEditor();
  const loop = course === 1;
  const active = program[selected];
  const available = program.length < task.limit;
  const focus = document.activeElement;
  const keep = focus.closest(".editor")
    ? [focus.dataset.action, focus.dataset.dir, focus.dataset.index]
    : null;
  $(".editor").innerHTML = `
    <div class="task-head">Выбери команду <button data-action="erase" ${!program.length ? "disabled" : ""}>Очистить</button></div>
    <div class="controls">
      ${Object.entries(directions)
        .map(
          ([d, [arrow, , title]]) =>
            `<button data-action="add" data-dir="${d}" aria-label="${title}" ${!available ? "disabled" : ""}>${arrow}</button>`,
        )
        .join("")}
      <button data-action="undo" aria-label="Убрать последнюю команду" ${!program.length ? "disabled" : ""}>${icon("undo")}</button>
    </div>
    <div class="task-head">Твоя программа</div>
    <div class="commands">${Array.from({ length: task.limit }, (_, i) => {
      const block = program[i];
      return block
        ? `<button data-action="block" data-index="${i}" class="chip ${loop ? "repeat" : ""} ${loop && i === selected ? "on" : ""}" aria-label="${loop ? "Настроить" : "Убрать"} блок ${i + 1}, ${directions[block.dir][2]}, шагов ${block.count}">${directions[block.dir][0]}${loop ? "<small>×" + block.count + "</small>" : ""}</button>`
        : `<span class="placeholder">${i + 1}</span>`;
    }).join("")}</div>
    ${loop ? `<div class="repeat-controls">Число повторов <button data-action="minus" aria-label="Меньше повторов" ${!active || active.count === 1 ? "disabled" : ""}>−</button>${active?.count || 1}<button data-action="plus" aria-label="Больше повторов" ${!active || active.count === 4 ? "disabled" : ""}>+</button></div>` : ""}`;
  if (keep) {
    const restored = [...document.querySelectorAll(".editor button")].find((b) =>
      [b.dataset.action, b.dataset.dir, b.dataset.index].every((s, i) => s === keep[i]),
    );
    if (restored && !restored.disabled) restored.focus({ preventScroll: true });
  }
  $("[data-action=run]").disabled = !program.length;
  say(
    loop
      ? "Нажми на блок, чтобы изменить число повторов."
      : "Чтобы убрать стрелку, нажми на неё в программе.",
  );
}
function rulesEditor() {
  $(".editor").innerHTML =
    '<div class="task-head">Правило для робота</div>' +
    ["Если", "То", "Иначе"]
      .map((title, i) => {
        const options =
          i === 0
            ? { rock: "впереди камень", free: "путь свободен" }
            : { step: "Шагнуть", jump: "Прыгнуть" };
        return `<label class="rule">${title}<select data-slot="${i}" ${(stage === 0 && i !== 1) || (stage === 1 && i === 0) ? "disabled" : ""}>
      <option value="">Выбери…</option>${Object.entries(options)
        .map(([v, t]) => `<option value="${v}" ${rule[i] === v ? "selected" : ""}>${t}</option>`)
        .join("")}</select></label>`;
      })
      .join("");
  $("[data-action=run]").disabled = rule.includes("");
  say("Прыжок переносит робота на две клетки вправо. Шаг — на одну.");
}
lesson.addEventListener("change", (e) => {
  if (e.target.matches("select")) {
    rule[Number(e.target.dataset.slot)] = e.target.value;
    $("[data-action=run]").disabled = rule.includes("");
    say(rule.includes("") ? "Заполни все строчки правила." : "Проверь правило кнопкой «Запустить».");
    resetBoard();
  }
});
function playAction(action, el) {
  if (busy) return;
  if (action === "next") {
    if (stage === 2) return finish();
    stage++;
    return newTask();
  }
  if (action === "hint") return say(task.hint);
  if (action === "run") return run();
  if (!["add", "erase", "undo", "block", "plus", "minus"].includes(action)) return;
  if (action === "add" && program.length < task.limit) {
    program.push({ dir: el.dataset.dir, count: 1 });
    selected = program.length - 1;
  }
  if (action === "erase") program = [];
  if (action === "undo") program.pop();
  if (action === "block") {
    if (course === 0) program.splice(+el.dataset.index, 1);
    else selected = +el.dataset.index;
  }
  if (action === "plus" || action === "minus") program[selected].count += action === "plus" ? 1 : -1;
  selected = Math.max(0, Math.min(selected, program.length - 1));
  resetBoard();
  editor();
}
function highlight(index) {
  document.querySelectorAll(".chip,.rule").forEach((c, i) => c.classList.toggle("on", i === index));
}
function fail(message) {
  busy = false;
  editor();
  say(message, true);
}
function advance(newPos) {
  trail.push(pos);
  pos = newPos;
  draw();
}
async function run() {
  busy = true;
  const id = ++runId;
  resetBoard();
  document.querySelectorAll(".panel button,.panel select").forEach((b) => (b.disabled = true));
  if (course === 2) {
    const tests = stage === 2 ? [task.rocks, [2, 4]] : [task.rocks];
    for (const [i, rocks] of tests.entries()) {
      task.rocks = rocks;
      pos = 0;
      trail = [];
      draw();
      if (stage === 2) {
        say("Проверка на дорожке " + (i + 1) + " из 2");
        await delay(600);
        if (id !== runId) return;
      }
      while (pos < task.end) {
        const rock = rocks.includes(pos + 1);
        const yes = (rule[0] === "rock") === rock;
        const jump = rule[yes ? 1 : 2] === "jump";
        highlight(yes ? 1 : 2);
        say(
          (rock ? "Впереди камень. " : "Путь свободен. ") +
            (yes ? "Условие верно. " : "Условие не выполнено. ") +
            (jump ? "Прыгаю!" : "Шагаю!"),
        );
        await delay(780);
        if (id !== runId) return;
        if (jump !== rock)
          return fail(
            rock
              ? "Робот упёрся в камень. Какое действие позволит перепрыгнуть его?"
              : "Впереди свободно. Здесь нужен обычный шаг, а не прыжок.",
          );
        advance(pos + (jump ? 2 : 1));
      }
      await delay(350);
      if (id !== runId) return;
    }
  } else {
    for (const [i, block] of program.entries()) {
      highlight(i);
      const [, delta, label] = directions[block.dir];
      for (let n = 1; n <= block.count; n++) {
        say(`Блок ${i + 1}. ${label}${course === 1 ? " · повтор " + n + " из " + block.count : ""}`);
        await delay(490);
        if (id !== runId) return;
        const target = pos + delta;
        if (target < 0 || target >= 15 || Math.abs((target % 5) - (pos % 5)) > 1)
          return fail(
            `В блоке ${i + 1} ракета выходит за край поля. Измени направление или число шагов.`,
          );
        if (task.rocks.includes(target))
          return fail(`В блоке ${i + 1} на пути астероид! Попробуй полететь в другую сторону.`);
        advance(target);
      }
    }
    await delay(250);
    if (id !== runId) return;
    if (pos !== task.end)
      return fail(
        trail.includes(task.end)
          ? "Пролетели мимо звезды! Убери лишние шаги."
          : "Пока не долетели. Посмотри, где остановилась ракета, и поправь маршрут.",
      );
  }
  busy = false;
  progress[course] = Math.max(progress[course], stage + 1);
  save();
  $(".level-steps").children[stage].className = "done";
  $(".panel").innerHTML = `<div class="success">${icon("star")}<h3>Звезда твоя!</h3>
    <p>${["Ракета выполнила команды по порядку.", "Цикл выполнил все повторы.", "Робот проверил условие перед каждым ходом."][course]}</p>
    <button class="btn purple" data-action="next">${stage === 2 ? "Завершить урок" : "Дальше"} ${icon("arrow")}</button></div>`;
  $("[data-action=next]").focus({ preventScroll: true });
}
function finish() {
  const next = progress.findIndex((n) => n < 3);
  lesson.innerHTML = `<div class="finish">${closeBtn}<img src="assets/fox.svg" alt="Коди">
    <h2 id="lesson-title">${next < 0 ? "Миссия выполнена!" : "Урок пройден!"}</h2>
    <p>${["Ты собрал программу из команд. Теперь ты знаешь, почему их порядок важен.", "Ты запрограммировал полёт с помощью циклов. Одним блоком можно заменить несколько одинаковых команд.", "Ты научил робота делать выбор. Если условие верно, работает «То». В остальных случаях работает «Иначе»."][course]}</p>
    <b>Пройдено уроков — ${total()} из 3</b>
    ${next < 0 ? '<button class="btn yellow" data-action="diploma">Получить диплом</button>' : `<a class="btn yellow" href="#lesson-${next + 1}">Урок ${next + 1}. ${lessons[next].name} ${icon("arrow")}</a>`}
    <button class="link" data-action="course">К программе курса</button></div>`;
  $(".finish .btn").focus();
}
function diploma() {
  if (lesson.open) exitLesson();
  modal(
    "Твой диплом",
    `<div class="certificate"><img src="assets/fox.svg" alt=""><br><strong>КОДИК</strong>
    <h3>Космический программист</h3><p>За успешное прохождение курса «Программирование для детей»</p>
    <b>9 из 9 задач</b><br>Команды · Циклы · Условия</div>
    <button class="btn purple" data-action="print">Распечатать диплом</button>`,
  );
  $("[data-action=print]").onclick = () => window.print();
}
route();
