const english = new URLSearchParams(location.search).get("lang") === "en";
const tr = (ru, en) => (english ? en : ru);
document.documentElement.lang = tr("ru", "en");
if (english) {
  const messages = new Map(
    Object.entries({
      "Кодик — программирование для детей 7–11 лет": "Kodik — Coding for kids ages 7–11",
      "Соберите программу из блоков, запустите ракету и познакомьтесь с циклами и условиями. Три игровых урока с лисёнком Коди.":
        "Build a program with blocks, launch a rocket and explore loops and conditions in three interactive lessons with Cody the fox.",
      "Скидка 90% на первый урок!": "90% off your first lesson!",
      "Забрать скидку": "Get the discount",
      "Скрыть акцию": "Hide offer",
      Кодик: "Kodik",
      Уроки: "Lessons",
      "Как учимся": "How it works",
      Стоимость: "Pricing",
      Вопросы: "FAQ",
      "Мой прогресс": "My progress",
      Меню: "Menu",
      "Для детей 7–11 лет": "Ages 7–11",
      Программирование: "Coding",
      "для детей": "for kids",
      "Вместе с лисёнком Коди ребёнок соберёт первую программу из блоков и отправит ракету в космос.":
        "Help Cody the fox reach the stars! Your child will build a program with blocks and launch a rocket into space.",
      "Попробовать урок": "Try a lesson",
      "Как это работает": "How it works",
      "Программа курса": "Course overview",
      "Посмотреть прогресс": "View progress",
      "Как это работает?": "How does it work?",
      "Коди летит за звездой. Одна команда «Вправо» передвигает ракету на одну клетку.":
        "Cody is on a mission to reach the star. Each Right command moves the rocket one square.",
      "Выберите, сколько раз повторить команду, и запустите код. Попыток сколько угодно!":
        "Choose how many times to repeat the command, then run the code. Try as many times as you like!",
      Уменьшить: "Decrease",
      Увеличить: "Increase",
      Запустить: "Run",
      "Вправо × 2": "Right × 2",
      "Скидка 90%": "90% off",
      "Первый урок за 99 ₽": "First lesson for 99 ₽",
      "Попробуйте вместе с ребёнком. За один урок он научится составлять команды по порядку и построит маршрут до звезды.":
        "Try it together. In one lesson, your child will put commands in order and plot a route to the star.",
      "Без подписки и автоплатежей": "No subscription or automatic payments",
      "Подсказки на каждом шаге": "Hints at every step",
      "Можно пройти повторно": "Replay anytime",
      "Старт ракеты": "Rocket Launch",
      "Попробовать бесплатно": "Try for free",
      "Вопросы родителей": "Questions from parents",
      "Нужно ли уметь программировать?": "Does my child need coding experience?",
      "Начинаем с нуля. Ребёнок выбирает блоки со стрелками и видит, что делает каждая команда. Печатать код и знать английский не нужно.":
        "We start from scratch. Children tap arrow blocks and watch what each command does. They don’t need to type any code.",
      "Сможет ли ребёнок заниматься сам?": "Can my child learn independently?",
      "Если ребёнок уже читает короткие инструкции, можно начать самостоятельно. В каждой задаче есть подсказка. Младшим детям можно помочь прочитать первое задание.":
        "Children who can read short instructions can get started on their own. Every puzzle has a hint. Younger children may need help reading the first task.",
      "На каком устройстве можно учиться?": "What devices can we use?",
      "На телефоне, планшете или компьютере в современном браузере. Все команды добавляются нажатием. Скачивать приложения не нужно.":
        "Use a modern browser on a phone, tablet or computer. Tap or click to add commands. There’s no app to install.",
      "Как сохраняется прогресс?": "How is progress saved?",
      "После каждой решённой задачи мы отмечаем результат в этом браузере. Откройте «Мой прогресс» на том же устройстве, чтобы продолжить. Если очистить данные сайта, результаты исчезнут.":
        "This browser saves each puzzle as you solve it. Open “My progress” on the same device and browser to continue. Clearing site data erases your progress.",
      "Что входит в демоверсию?": "What’s included in the demo?",
      "Все три урока, девять игровых задач и диплом. Цены и оформление покупки показаны для примера. Карта и регистрация не нужны.":
        "All three lessons, nine puzzles and a certificate. Pricing and checkout are for demonstration only. No card or account needed.",
      "Демоверсия для портфолио · Без реальных платежей": "Portfolio demo · No real payments",
      "Наверх ↑": "Back to top ↑",
    }),
  );
  const translateText = (text) => messages.get(text.trim().replace(/\s+/g, " ")) ?? text;
  document.title = translateText(document.title);
  const meta = document.querySelector('meta[name="description"]');
  meta.content = translateText(meta.content);
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (node.parentElement.tagName === "SCRIPT" || !node.data.trim()) continue;
    const translated = translateText(node.data);
    if (translated !== node.data) node.data = node.data.replace(node.data.trim(), translated);
  }
  document
    .querySelectorAll("[aria-label]")
    .forEach((el) => (el.ariaLabel = translateText(el.getAttribute("aria-label"))));
}
const languageLink = document.querySelector(".language");
languageLink.href = tr("?lang=en", "?lang=ru");
languageLink.hreflang = tr("en", "ru");
languageLink.textContent = tr("EN", "RU");
languageLink.setAttribute("aria-label", tr("Switch to English", "Переключить на русский"));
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
    name: tr("Старт ракеты", "Rocket Launch"),
    topic: tr("Команды", "Commands"),
    text: tr(
      "Собери команды по порядку и проведи ракету к звезде.",
      "Put the commands in order to guide the rocket to the star.",
    ),
    minutes: 5,
  },
  {
    name: tr("На орбите", "In Orbit"),
    topic: tr("Циклы", "Loops"),
    text: tr(
      "Научи ракету повторять движения и облети астероиды.",
      "Teach the rocket to repeat moves and fly around asteroids.",
    ),
    minutes: 7,
  },
  {
    name: tr("Робот-разведчик", "Robot Explorer"),
    topic: tr("Условия", "Conditions"),
    text: tr(
      "Научи робота выбирать, когда шагнуть, а когда прыгнуть.",
      "Teach the robot when to take a step and when to jump.",
    ),
    minutes: 8,
  },
];
const popup = $("#popup"),
  lesson = $("#lesson");
const key = "kodik-v1";
let progress = [0, 0, 0];
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(data) && data.length === 3 && data.every((n) => Number.isInteger(n) && n >= 0 && n <= 3))
    progress = data;
} catch {}
const total = () => progress.filter((n) => n === 3).length;
function refresh() {
  $(".meter").innerHTML =
    `${tr("Пройдено", "Completed")} ${total()} ${tr("из 3", "of 3")} <span class="segments">${progress.map((n) => `<i class="${n === 3 ? "done" : ""}"></i>`).join("")}</span>`;
  $(".cards").innerHTML = lessons
    .map(
      (l, i) => `
  <a href="#lesson-${i + 1}" class="card">
    <div class="picture"><span class="tag">${progress[i] === 3 ? tr("✓ Пройдено", "✓ Completed") : tr("Урок ", "Lesson ") + (i + 1)}</span></div>
    <div class="card-info"><div class="meta">${l.topic} · ${l.minutes} ${tr("мин", "min")}</div>
      <h3>${l.name}</h3><p>${l.text}</p>
      <span class="go">${progress[i] === 3 ? tr("Пройти ещё раз", "Play again") : progress[i] ? tr("Продолжить", "Continue") : tr("Начать урок", "Start lesson")} ${icon("arrow")}</span>
    </div>
  </a>`,
    )
    .join("");
  const start = $("#start"),
    next = progress.findIndex((n) => n < 3);
  start.href = "#lesson-" + (next + 1 || 1);
  start.innerHTML =
    icon("rocket") +
    (next < 0
      ? tr("Пройти заново", "Start again")
      : progress.some(Boolean)
        ? tr("Продолжить", "Continue")
        : tr("Попробовать урок", "Try a lesson"));
}
refresh();
const closeBtn =
  tr(
    '<button class="close" aria-label="Закрыть" data-action="close">',
    '<button class="close" aria-label="Close" data-action="close">',
  ) +
  icon("x") +
  "</button>";
function modal(title, html) {
  popup.innerHTML = `<div class="modal">${closeBtn}<h2 id="dialog-title">${title}</h2>${html}</div>`;
  if (!popup.open) popup.showModal();
}
function profile() {
  modal(
    tr("Мой прогресс", "My progress"),
    `
    <p>${tr("Пройдено уроков —", "Lessons completed —")} ${total()} ${tr("из 3", "of 3")}</p>
    ${lessons.map((l, i) => `<a class="row" href="#lesson-${i + 1}"><b>${i + 1}. ${l.name}</b><span>${progress[i] === 3 ? "✓" : progress[i] + " / 3"} ${icon("arrow")}</span></a>`).join("")}
    ${total() === 3 ? tr('<button class="btn yellow" data-action="diploma">Мой диплом</button>', '<button class="btn yellow" data-action="diploma">My certificate</button>') : ""}
    <button class="link" data-action="reset">${tr("Сбросить прогресс", "Reset progress")}</button>`,
  );
}
function buy() {
  modal(
    tr("Первый урок", "First lesson"),
    `<p>${tr("«Старт ракеты» · 3 задачи с Коди", "Rocket Launch · 3 puzzles with Cody")}</p>
  <div class="row">${tr("Полная стоимость", "Full price")} <b>990 ₽</b></div>
  <div class="row">${tr("Скидка 90%", "90% off")} <b>−891 ₽</b></div>
  <div class="row">${tr("Итого", "Total")} <b>99 ₽</b></div>
  <p>${tr("Это демоверсия. Деньги не спишутся, вводить данные карты не нужно.", "This is a demo. You won’t be charged or asked for card details.")}</p>
  <button data-action="claim" class="btn purple">${tr("Оформить за 99 ₽", "Try checkout for 99 ₽")}</button>`,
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
  note.textContent = tr("Вправо × ", "Right × ") + steps;
  if (change) return;
  let n = 0;
  function move() {
    if (n === steps) {
      note.innerHTML =
        steps === 3
          ? tr(
              'Есть звезда! <a href="#lesson-1"><u>К первому уроку →</u></a>',
              'You got the star! <a href="#lesson-1"><u>Go to lesson 1 →</u></a>',
            )
          : steps < 3
            ? tr("Чуть дальше! Добавьте ещё шаг.", "Almost there! Add one more step.")
            : tr("Перелёт! Уберите один шаг.", "Too far! Take away one step.");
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
      tr("Урок открыт!", "Lesson unlocked!"),
      `<p>${tr("Скидка применена в демоверсии. Коди уже ждёт на старте.", "Your demo discount is applied. Cody is ready for takeoff!")}</p><a class="btn yellow" href="#lesson-1">${tr("Начать урок", "Start lesson")} ${icon("rocket")}</a>`,
    );
  if (a === "reset")
    modal(
      tr("Начать заново?", "Start over?"),
      `<p>${tr("Результаты всех трёх уроков в этом браузере будут удалены.", "This will erase your progress in all three lessons in this browser.")}</p><button class="btn purple" data-action="clear">${tr("Сбросить прогресс", "Reset progress")}</button><button class="link" data-action="profile">${tr("Отмена", "Cancel")}</button>`,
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
      text: tr(
        "Я Коди! Команда — это один приказ ракете. Нажми стрелку вправо два раза, а потом «Запустить». Каждая стрелка даёт один шаг.",
        "Hi, I’m Cody! A command tells the rocket what to do. Tap the right arrow twice, then tap Run. Each arrow moves the rocket one square.",
      ),
      hint: tr(
        "Добавь две стрелки → →. Если ошибёшься, нажми на лишнюю стрелку в программе.",
        "Add two arrows → →. If you add an extra arrow, tap it in your program to remove it.",
      ),
    },
    {
      start: 10,
      end: 7,
      rocks: [5, 13],
      limit: 3,
      text: tr(
        "Программа — это команды по порядку. Ракета читает их слева направо. Как долететь до звезды за три шага?",
        "A program is a list of commands. The rocket follows them from left to right. Can you reach the star in three moves?",
      ),
      hint: tr(
        "Сначала лети вправо два раза. Теперь звезда прямо над ракетой. Добавь ↑.",
        "Go right twice. Now the star is just above the rocket. Add ↑.",
      ),
    },
    {
      start: 11,
      end: 3,
      rocks: [6, 8, 13],
      limit: 4,
      text: tr(
        "Серые астероиды преграждают путь. Облети их и остановись точно на звезде. Если что-то пошло не так, исправь программу и попробуй ещё раз.",
        "Gray asteroids are in the way. Fly around them and stop on the star. If you miss, change your program and try again.",
      ),
      hint: tr(
        "Лети к проходу между камнями. Попробуй такой порядок → ↑ ↑ →.",
        "Aim for the gap between the rocks. Try → ↑ ↑ →.",
      ),
    },
  ],
  [
    {
      start: 5,
      end: 9,
      rocks: [2, 12],
      limit: 1,
      text: tr(
        "Цикл повторяет команду несколько раз. Нажми → один раз. Кнопкой «+» увеличь число повторов до 4 и запусти программу.",
        "A loop repeats a command. Tap → once. Use the + button to set the number of repeats to 4, then tap Run.",
      ),
      hint: tr(
        "Один блок → ×4 заменяет четыре стрелки вправо. Число рядом со стрелкой показывает, сколько будет шагов.",
        "One → ×4 block does the same job as four right arrows. The number tells you how many steps to take.",
      ),
    },
    {
      start: 11,
      end: 4,
      rocks: [6, 7, 8],
      limit: 2,
      text: tr(
        "Здесь два прямых участка. Выбери стрелку и задай число шагов. Теперь добавь вторую стрелку и тоже настрой повторы.",
        "Your route has two straight parts. Pick an arrow and set the number of steps. Then add a second arrow and set its repeats too.",
      ),
      hint: tr(
        "Сначала три раза вправо → ×3, потом два раза вверх ↑ ×2. Нажми на готовый блок, чтобы изменить число.",
        "Go right three times → ×3, then up twice ↑ ×2. Tap a block to change its number.",
      ),
    },
    {
      start: 0,
      end: 14,
      rocks: [3, 6, 8, 11],
      limit: 3,
      text: tr(
        "Найди проход между камнями. Для каждого прямого участка нужен один блок. Всего у тебя три блока.",
        "Find the gap between the rocks. Use one block for each straight part of your route. You have three blocks.",
      ),
      hint: tr(
        "Два шага вправо, два вниз, два вправо. Получится → ×2, ↓ ×2, → ×2.",
        "Go right twice, down twice, then right twice. Try → ×2, ↓ ×2, → ×2.",
      ),
    },
  ],
  [
    {
      start: 0,
      end: 5,
      rocks: [1, 4],
      text: tr(
        "Робот идёт вправо. Перед каждым ходом он проверяет условие. Если впереди камень, нужен прыжок через него. Если путь свободен, нужен шаг. Выбери действие для камня.",
        "The robot moves right. Before each move it checks a condition. If there’s a rock ahead, it needs to jump over it. Otherwise it takes one step. What should it do when it sees a rock?",
      ),
      hint: tr(
        "Выбери «Прыгнуть» в строке «То». Робот перепрыгнет камень и приземлится за ним.",
        "Choose Jump in the Then row. The robot will jump over the rock and land on the other side.",
      ),
    },
    {
      start: 0,
      end: 5,
      rocks: [2],
      text: tr(
        "Теперь вопрос другой. Робот проверяет, свободен ли путь. Звезда тоже считается свободной клеткой. Что делать, если ответ «да»? А если «нет»?",
        "Now the robot asks a different question. Is the path clear? A square with a star counts as clear. What should the robot do if the answer is yes? What if it’s no?",
      ),
      hint: tr(
        "Если путь свободен, то шагнуть. Иначе на пути камень, и его нужно перепрыгнуть.",
        "If the path is clear, take a step. Otherwise, jump over the rock.",
      ),
    },
    {
      start: 0,
      end: 5,
      rocks: [1, 3],
      text: tr(
        "Собери своё правило из трёх частей. Робот испытает его на двух разных дорожках. Прыгать можно только через камень.",
        "Build your own three-part rule. The robot will try it on two paths. It can only jump over a rock.",
      ),
      hint: tr(
        "Например, если впереди камень, то прыгнуть, иначе шагнуть. Проверь обе дорожки одним запуском.",
        "Try this rule. If there’s a rock ahead, then jump. Otherwise, take a step. Tap Run to test both paths.",
      ),
    },
  ],
];
const directions = {
  right: ["→", 1, tr("Вправо", "Right")],
  up: ["↑", -5, tr("Вверх", "Up")],
  down: ["↓", 5, tr("Вниз", "Down")],
  left: ["←", -1, tr("Влево", "Left")],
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
    <span>${tr("Урок", "Lesson")} ${course + 1} · ${lessons[course].topic}</span>
    <div class="level-steps" role="img" aria-label="${tr("Задание", "Puzzle")} ${stage + 1} ${tr("из 3", "of 3")}">${[0, 1, 2].map((k) => `<i class="${k < stage ? "done" : k === stage ? "current" : ""}"></i>`).join("")}</div>
    <span>${stage + 1} ${tr("из 3", "of 3")}</span>${closeBtn}</div>
    <div class="mission">
      <h2 id="lesson-title" tabindex="-1">${lessons[course].name}</h2>
      <div class="speech"><img src="assets/fox.svg" alt="${tr("Коди", "Cody")}"><p>${task.text}</p></div>
      <div class="workspace">
        <div class="board"><div class="grid"></div></div>
        <div class="panel">
          <div class="editor"></div>
          <div class="run-row">
            <button class="btn yellow" data-action="run">${icon("play")}${tr("Запустить", "Run")}</button>
            <button class="hint" data-action="hint">${icon("bulb")} ${tr("Подсказка", "Hint")}</button>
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
      (n === pos ? (robot ? tr("Робот ", "Robot ") : tr("Ракета ", "Rocket ")) : "") +
      (obj === "rock" ? tr("Камень", "Rock") : obj === "star" ? tr("Звезда", "Star") : "");
    return `<div class="tile ${trail.includes(n) ? "trail" : ""} ${pos === n ? "active" : ""}" role="img" aria-label="${tr("Ряд", "Row")} ${robot ? 1 : Math.floor(n / 5) + 1}${tr(", клетка", ", square")} ${robot ? n + 1 : (n % 5) + 1}. ${label || tr("Свободно", "Clear")}">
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
    <div class="task-head">${tr("Выбери команду", "Pick a command")} <button data-action="erase" ${!program.length ? "disabled" : ""}>${tr("Очистить", "Clear")}</button></div>
    <div class="controls">
      ${Object.entries(directions)
        .map(
          ([d, [arrow, , title]]) =>
            `<button data-action="add" data-dir="${d}" aria-label="${title}" ${!available ? "disabled" : ""}>${arrow}</button>`,
        )
        .join("")}
      <button data-action="undo" aria-label="${tr("Убрать последнюю команду", "Remove last command")}" ${!program.length ? "disabled" : ""}>${icon("undo")}</button>
    </div>
    <div class="task-head">${tr("Твоя программа", "Your program")}</div>
    <div class="commands">${Array.from({ length: task.limit }, (_, i) => {
      const block = program[i];
      return block
        ? `<button data-action="block" data-index="${i}" class="chip ${loop ? "repeat" : ""} ${loop && i === selected ? "on" : ""}" aria-label="${loop ? tr("Настроить", "Edit") : tr("Убрать", "Remove")} ${tr("блок", "block")} ${i + 1}, ${directions[block.dir][2]}${tr(", шагов", ", steps")} ${block.count}">${directions[block.dir][0]}${loop ? "<small>×" + block.count + "</small>" : ""}</button>`
        : `<span class="placeholder">${i + 1}</span>`;
    }).join("")}</div>
    ${loop ? `<div class="repeat-controls">${tr("Число повторов", "Repeats")} <button data-action="minus" aria-label="${tr("Меньше повторов", "Fewer repeats")}" ${!active || active.count === 1 ? "disabled" : ""}>−</button>${active?.count || 1}<button data-action="plus" aria-label="${tr("Больше повторов", "More repeats")}" ${!active || active.count === 4 ? "disabled" : ""}>+</button></div>` : ""}`;
  if (keep) {
    const restored = [...document.querySelectorAll(".editor button")].find((b) =>
      [b.dataset.action, b.dataset.dir, b.dataset.index].every((s, i) => s === keep[i]),
    );
    if (restored && !restored.disabled) restored.focus({ preventScroll: true });
  }
  $("[data-action=run]").disabled = !program.length;
  say(
    loop
      ? tr(
          "Нажми на блок, чтобы изменить число повторов.",
          "Tap a block to change how many times it repeats.",
        )
      : tr("Чтобы убрать стрелку, нажми на неё в программе.", "Tap an arrow in your program to remove it."),
  );
}
function rulesEditor() {
  $(".editor").innerHTML =
    tr('<div class="task-head">Правило для робота</div>', '<div class="task-head">Robot rule</div>') +
    [tr("Если", "If"), tr("То", "Then"), tr("Иначе", "Else")]
      .map((title, i) => {
        const options =
          i === 0
            ? {
                rock: tr("впереди камень", "there’s a rock ahead"),
                free: tr("путь свободен", "the path is clear"),
              }
            : { step: tr("Шагнуть", "Take a step"), jump: tr("Прыгнуть", "Jump") };
        return `<label class="rule">${title}<select data-slot="${i}" ${(stage === 0 && i !== 1) || (stage === 1 && i === 0) ? "disabled" : ""}>
      <option value="">${tr("Выбери…", "Choose…")}</option>${Object.entries(options)
        .map(([v, t]) => `<option value="${v}" ${rule[i] === v ? "selected" : ""}>${t}</option>`)
        .join("")}</select></label>`;
      })
      .join("");
  $("[data-action=run]").disabled = rule.includes("");
  say(
    tr(
      "Прыжок переносит робота на две клетки вправо. Шаг — на одну.",
      "A jump moves the robot two squares to the right. A step moves it one square.",
    ),
  );
}
lesson.addEventListener("change", (e) => {
  if (e.target.matches("select")) {
    rule[Number(e.target.dataset.slot)] = e.target.value;
    $("[data-action=run]").disabled = rule.includes("");
    say(
      rule.includes("")
        ? tr("Заполни все строчки правила.", "Fill in every part of your rule.")
        : tr("Проверь правило кнопкой «Запустить».", "Tap Run to test your rule."),
    );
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
        say(tr("Проверка на дорожке ", "Testing path ") + (i + 1) + tr(" из 2", " of 2"));
        await delay(600);
        if (id !== runId) return;
      }
      while (pos < task.end) {
        const rock = rocks.includes(pos + 1);
        const yes = (rule[0] === "rock") === rock;
        const jump = rule[yes ? 1 : 2] === "jump";
        highlight(yes ? 1 : 2);
        say(
          (rock ? tr("Впереди камень. ", "Rock ahead. ") : tr("Путь свободен. ", "The path is clear. ")) +
            (yes
              ? tr("Условие верно. ", "The condition is true. ")
              : tr("Условие не выполнено. ", "The condition is false. ")) +
            (jump ? tr("Прыгаю!", "Jumping!") : tr("Шагаю!", "Stepping!")),
        );
        await delay(780);
        if (id !== runId) return;
        if (jump !== rock)
          return fail(
            rock
              ? tr(
                  "Робот упёрся в камень. Какое действие позволит перепрыгнуть его?",
                  "The robot bumped into a rock. Which action will get it over the rock?",
                )
              : tr(
                  "Впереди свободно. Здесь нужен обычный шаг, а не прыжок.",
                  "The path is clear. Take a step here. Save jumps for rocks.",
                ),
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
        say(
          `${tr("Блок", "Block")} ${i + 1}. ${label}${course === 1 ? tr(" · повтор ", " · repeat ") + n + tr(" из ", " of ") + block.count : ""}`,
        );
        await delay(490);
        if (id !== runId) return;
        const target = pos + delta;
        if (target < 0 || target >= 15 || Math.abs((target % 5) - (pos % 5)) > 1)
          return fail(
            `${tr("В блоке", "At block")} ${i + 1} ${tr("ракета выходит за край поля. Измени направление или число шагов.", "the rocket goes off the board. Change direction or adjust the number of steps.")}`,
          );
        if (task.rocks.includes(target))
          return fail(
            `${tr("В блоке", "At block")} ${i + 1} ${tr("на пути астероид! Попробуй полететь в другую сторону.", "an asteroid blocks the way! Try a different direction.")}`,
          );
        advance(target);
      }
    }
    await delay(250);
    if (id !== runId) return;
    if (pos !== task.end)
      return fail(
        trail.includes(task.end)
          ? tr("Пролетели мимо звезды! Убери лишние шаги.", "You flew past the star! Remove the extra steps.")
          : tr(
              "Пока не долетели. Посмотри, где остановилась ракета, и поправь маршрут.",
              "Not quite there yet. Look where the rocket stopped and adjust your route.",
            ),
      );
  }
  busy = false;
  progress[course] = Math.max(progress[course], stage + 1);
  save();
  $(".level-steps").children[stage].className = "done";
  $(".panel").innerHTML =
    `<div class="success">${icon("star")}<h3>${tr("Звезда твоя!", "You got the star!")}</h3>
    <p>${[tr("Ракета выполнила команды по порядку.", "The rocket followed your commands in order."), tr("Цикл выполнил все повторы.", "Your loop ran all the repeats."), tr("Робот проверил условие перед каждым ходом.", "The robot checked the condition before each move.")][course]}</p>
    <button class="btn purple" data-action="next">${stage === 2 ? tr("Завершить урок", "Finish lesson") : tr("Дальше", "Next")} ${icon("arrow")}</button></div>`;
  $("[data-action=next]").focus({ preventScroll: true });
}
function finish() {
  const next = progress.findIndex((n) => n < 3);
  lesson.innerHTML = `<div class="finish">${closeBtn}<img src="assets/fox.svg" alt="${tr("Коди", "Cody")}">
    <h2 id="lesson-title">${next < 0 ? tr("Миссия выполнена!", "Mission complete!") : tr("Урок пройден!", "Lesson complete!")}</h2>
    <p>${[tr("Ты собрал программу из команд. Теперь ты знаешь, почему их порядок важен.", "You built a program with commands. Now you know why their order matters."), tr("Ты запрограммировал полёт с помощью циклов. Одним блоком можно заменить несколько одинаковых команд.", "You used loops to fly the rocket. One block can do the work of several identical commands."), tr("Ты научил робота делать выбор. Если условие верно, работает «То». В остальных случаях работает «Иначе».", "You taught the robot to make a choice. When the condition is true, it follows Then. When it’s false, it follows Else.")][course]}</p>
    <b>${tr("Пройдено уроков —", "Lessons completed —")} ${total()} ${tr("из 3", "of 3")}</b>
    ${next < 0 ? tr('<button class="btn yellow" data-action="diploma">Получить диплом</button>', '<button class="btn yellow" data-action="diploma">Get my certificate</button>') : `<a class="btn yellow" href="#lesson-${next + 1}">${tr("Урок", "Lesson")} ${next + 1}. ${lessons[next].name} ${icon("arrow")}</a>`}
    <button class="link" data-action="course">${tr("К программе курса", "Back to lessons")}</button></div>`;
  $(".finish .btn").focus();
}
function diploma() {
  if (lesson.open) exitLesson();
  modal(
    tr("Твой диплом", "Your certificate"),
    `<div class="certificate"><img src="assets/fox.svg" alt=""><br><strong>${tr("КОДИК", "KODIK")}</strong>
    <h3>${tr("Космический программист", "Space Coder")}</h3><p>${tr("За успешное прохождение курса «Программирование для детей»", "For completing the Coding for Kids course")}</p>
    <b>${tr("9 из 9 задач", "9 of 9 puzzles")}</b><br>${tr("Команды · Циклы · Условия", "Commands · Loops · Conditions")}</div>
    <button class="btn purple" data-action="print">${tr("Распечатать диплом", "Print certificate")}</button>`,
  );
  $("[data-action=print]").onclick = () => window.print();
}
route();
