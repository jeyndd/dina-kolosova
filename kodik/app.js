const supported = ["uk", "ru", "en"];
function matchLanguage(tag) {
  const base = tag?.toLowerCase().split(/[-_]/)[0];
  return supported.includes(base) ? base : null;
}
const browserLanguage =
  [...(navigator.languages || []), navigator.language].map(matchLanguage).find(Boolean) || "en";
const preferenceKey = "kodik-language";
const explicit = matchLanguage(new URLSearchParams(location.search).get("lang"));
let preferred;
try {
  preferred = matchLanguage(localStorage.getItem(preferenceKey));
} catch {}
const locale = explicit || preferred || browserLanguage;
const tr = (ru, en, uk) => (locale === "uk" ? uk : locale === "en" ? en : ru);
document.documentElement.lang = locale;
if (locale !== "ru") {
  const messages = new Map(
    Object.entries({
      "Кодик — программирование для детей 7–11 лет":
        locale === "uk" ? "Кодик — програмування для дітей 7–11 років" : "Kodik — Coding for kids ages 7–11",
      "Соберите программу из блоков, запустите ракету и познакомьтесь с циклами и условиями. Три игровых урока с лисёнком Коди.":
        locale === "uk"
          ? "Складіть програму з блоків, запустіть ракету й дізнайтеся, як працюють цикли та умови. Три ігрові уроки з лисеням Коді."
          : "Build a program with blocks, launch a rocket and explore loops and conditions in three interactive lessons with Cody the fox.",
      "Скидка 90% на первый урок!":
        locale === "uk" ? "Знижка 90% на перший урок!" : "90% off your first lesson!",
      "Забрать скидку": locale === "uk" ? "Отримати знижку" : "Get the discount",
      "Скрыть акцию": locale === "uk" ? "Приховати акцію" : "Hide offer",
      Кодик: locale === "uk" ? "Кодик" : "Kodik",
      Уроки: locale === "uk" ? "Уроки" : "Lessons",
      "Как учимся": locale === "uk" ? "Як навчаємося" : "How it works",
      Стоимость: locale === "uk" ? "Вартість" : "Pricing",
      Вопросы: locale === "uk" ? "Запитання" : "FAQ",
      "Мой прогресс": locale === "uk" ? "Мій прогрес" : "My progress",
      Меню: locale === "uk" ? "Меню" : "Menu",
      "Для детей 7–11 лет": locale === "uk" ? "Для дітей 7–11 років" : "Ages 7–11",
      Программирование: locale === "uk" ? "Програмування" : "Coding",
      "для детей": locale === "uk" ? "для дітей" : "for kids",
      "Вместе с лисёнком Коди ребёнок соберёт первую программу из блоков и отправит ракету в космос.":
        locale === "uk"
          ? "Разом із лисеням Коді дитина складе першу програму з блоків і запустить ракету в космос."
          : "Help Cody the fox reach the stars! Your child will build a program with blocks and launch a rocket into space.",
      "Попробовать урок": locale === "uk" ? "Спробувати урок" : "Try a lesson",
      "Как это работает": locale === "uk" ? "Як це працює" : "How it works",
      "Программа курса": locale === "uk" ? "Програма курсу" : "Course overview",
      "Посмотреть прогресс": locale === "uk" ? "Переглянути прогрес" : "View progress",
      "Как это работает?": locale === "uk" ? "Як це працює?" : "How does it work?",
      "Коди летит за звездой. Одна команда «Вправо» передвигает ракету на одну клетку.":
        locale === "uk"
          ? "Коді летить до зірки. Одна команда «Праворуч» пересуває ракету на одну клітинку."
          : "Cody is on a mission to reach the star. Each Right command moves the rocket one square.",
      "Выберите, сколько раз повторить команду, и запустите код. Попыток сколько угодно!":
        locale === "uk"
          ? "Виберіть, скільки разів повторити команду, і запустіть код. Кількість спроб необмежена!"
          : "Choose how many times to repeat the command, then run the code. Try as many times as you like!",
      Уменьшить: locale === "uk" ? "Зменшити" : "Decrease",
      Увеличить: locale === "uk" ? "Збільшити" : "Increase",
      Запустить: locale === "uk" ? "Запустити" : "Run",
      "Вправо × 2": locale === "uk" ? "Праворуч × 2" : "Right × 2",
      "Скидка 90%": locale === "uk" ? "Знижка 90%" : "90% off",
      "Первый урок за 99 ₽": locale === "uk" ? "Перший урок за 99 ₽" : "First lesson for 99 ₽",
      "Попробуйте вместе с ребёнком. За один урок он научится составлять команды по порядку и построит маршрут до звезды.":
        locale === "uk"
          ? "Спробуйте разом із дитиною. За один урок вона навчиться розставляти команди в потрібному порядку й прокладе шлях до зірки."
          : "Try it together. In one lesson, your child will put commands in order and plot a route to the star.",
      "Без подписки и автоплатежей":
        locale === "uk" ? "Без підписки й автоматичних платежів" : "No subscription or automatic payments",
      "Подсказки на каждом шаге": locale === "uk" ? "Підказки на кожному кроці" : "Hints at every step",
      "Можно пройти повторно": locale === "uk" ? "Можна пройти ще раз" : "Replay anytime",
      "Старт ракеты": locale === "uk" ? "Старт ракети" : "Rocket Launch",
      "Попробовать бесплатно": locale === "uk" ? "Спробувати безкоштовно" : "Try for free",
      "Вопросы родителей": locale === "uk" ? "Запитання батьків" : "Questions from parents",
      "Нужно ли уметь программировать?":
        locale === "uk" ? "Чи потрібно вміти програмувати?" : "Does my child need coding experience?",
      "Начинаем с нуля. Ребёнок выбирает блоки со стрелками и видит, что делает каждая команда. Печатать код и знать английский не нужно.":
        locale === "uk"
          ? "Починаємо з нуля. Дитина вибирає блоки зі стрілками й бачить, що робить кожна команда. Набирати код на клавіатурі та знати англійську не потрібно."
          : "We start from scratch. Children tap arrow blocks and watch what each command does. They don’t need to type any code.",
      "Сможет ли ребёнок заниматься сам?":
        locale === "uk" ? "Чи зможе дитина навчатися самостійно?" : "Can my child learn independently?",
      "Если ребёнок уже читает короткие инструкции, можно начать самостоятельно. В каждой задаче есть подсказка. Младшим детям можно помочь прочитать первое задание.":
        locale === "uk"
          ? "Якщо дитина вже читає короткі інструкції, вона може почати самостійно. У кожному завданні є підказка. Молодшим дітям можна допомогти прочитати перше завдання."
          : "Children who can read short instructions can get started on their own. Every puzzle has a hint. Younger children may need help reading the first task.",
      "На каком устройстве можно учиться?":
        locale === "uk" ? "На якому пристрої можна навчатися?" : "What devices can we use?",
      "На телефоне, планшете или компьютере в современном браузере. Все команды добавляются нажатием. Скачивать приложения не нужно.":
        locale === "uk"
          ? "На телефоні, планшеті чи комп’ютері в сучасному браузері. Щоб додати команду, достатньо натиснути на неї. Завантажувати застосунки не потрібно."
          : "Use a modern browser on a phone, tablet or computer. Tap or click to add commands. There’s no app to install.",
      "Как сохраняется прогресс?": locale === "uk" ? "Як зберігається прогрес?" : "How is progress saved?",
      "После каждой решённой задачи мы отмечаем результат в этом браузере. Откройте «Мой прогресс» на том же устройстве, чтобы продолжить. Если очистить данные сайта, результаты исчезнут.":
        locale === "uk"
          ? "Після кожного виконаного завдання результат зберігається в цьому браузері. Щоб продовжити, відкрийте «Мій прогрес» на тому самому пристрої. Якщо очистити дані сайту, результати зникнуть."
          : "This browser saves each puzzle as you solve it. Open “My progress” on the same device and browser to continue. Clearing site data erases your progress.",
      "Что входит в демоверсию?":
        locale === "uk" ? "Що входить до демоверсії?" : "What’s included in the demo?",
      "Все три урока, девять игровых задач и диплом. Цены и оформление покупки показаны для примера. Карта и регистрация не нужны.":
        locale === "uk"
          ? "Усі три уроки, дев’ять ігрових завдань і диплом. Ціни й оформлення покупки показано для прикладу. Картка й реєстрація не потрібні."
          : "All three lessons, nine puzzles and a certificate. Pricing and checkout are for demonstration only. No card or account needed.",
      "Демоверсия для портфолио · Без реальных платежей":
        locale === "uk"
          ? "Демоверсія для портфоліо · Без реальних платежів"
          : "Portfolio demo · No real payments",
      "Наверх ↑": locale === "uk" ? "Угору ↑" : "Back to top ↑",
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
const language = document.querySelector(".language select");
language.setAttribute("aria-label", tr("Язык сайта", "Site language", "Мова сайту"));
language.options[0].textContent = tr("Как в браузере", "Browser default", "Як у браузері");
language.value = explicit || preferred || "auto";
document.querySelector(".language span").textContent = tr("RU", "EN", "UA");
language.addEventListener("change", () => {
  const url = new URL(location.href);
  const choice = language.value;
  const automatic = choice === "auto";
  try {
    if (automatic) localStorage.removeItem(preferenceKey);
    else localStorage.setItem(preferenceKey, choice);
  } catch {}
  if (automatic) url.searchParams.delete("lang");
  else url.searchParams.set("lang", choice);
  location.replace(url.href);
});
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
    name: tr("Старт ракеты", "Rocket Launch", "Старт ракети"),
    topic: tr("Команды", "Commands", "Команди"),
    text: tr(
      "Собери команды по порядку и проведи ракету к звезде.",
      "Put the commands in order to guide the rocket to the star.",
      "Розстав команди в потрібному порядку й приведи ракету до зірки.",
    ),
    minutes: 5,
  },
  {
    name: tr("На орбите", "In Orbit", "На орбіті"),
    topic: tr("Циклы", "Loops", "Цикли"),
    text: tr(
      "Научи ракету повторять движения и облети астероиды.",
      "Teach the rocket to repeat moves and fly around asteroids.",
      "Навчи ракету повторювати рухи й облети астероїди.",
    ),
    minutes: 7,
  },
  {
    name: tr("Робот-разведчик", "Robot Explorer", "Робот-розвідник"),
    topic: tr("Условия", "Conditions", "Умови"),
    text: tr(
      "Научи робота выбирать, когда шагнуть, а когда прыгнуть.",
      "Teach the robot when to take a step and when to jump.",
      "Навчи робота вирішувати, коли зробити крок, а коли стрибнути.",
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
    `${tr("Пройдено", "Completed", "Пройдено")} ${total()} ${tr("из 3", "of 3", "з 3")} <span class="segments">${progress.map((n) => `<i class="${n === 3 ? "done" : ""}"></i>`).join("")}</span>`;
  $(".cards").innerHTML = lessons
    .map(
      (l, i) => `
  <a href="#lesson-${i + 1}" class="card">
    <div class="picture"><span class="tag">${progress[i] === 3 ? tr("✓ Пройдено", "✓ Completed", "✓ Пройдено") : tr("Урок ", "Lesson ", "Урок ") + (i + 1)}</span></div>
    <div class="card-info"><div class="meta">${l.topic} · ${l.minutes} ${tr("мин", "min", "хв")}</div>
      <h3>${l.name}</h3><p>${l.text}</p>
      <span class="go">${progress[i] === 3 ? tr("Пройти ещё раз", "Play again", "Пройти ще раз") : progress[i] ? tr("Продолжить", "Continue", "Продовжити") : tr("Начать урок", "Start lesson", "Почати урок")} ${icon("arrow")}</span>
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
      ? tr("Пройти заново", "Start again", "Почати спочатку")
      : progress.some(Boolean)
        ? tr("Продолжить", "Continue", "Продовжити")
        : tr("Попробовать урок", "Try a lesson", "Спробувати урок"));
}
refresh();
const closeBtn =
  tr(
    '<button class="close" aria-label="Закрыть" data-action="close">',
    '<button class="close" aria-label="Close" data-action="close">',
    '<button class="close" aria-label="Закрити" data-action="close">',
  ) +
  icon("x") +
  "</button>";
function modal(title, html) {
  popup.innerHTML = `<div class="modal">${closeBtn}<h2 id="dialog-title">${title}</h2>${html}</div>`;
  if (!popup.open) popup.showModal();
}
function profile() {
  modal(
    tr("Мой прогресс", "My progress", "Мій прогрес"),
    `
    <p>${tr("Пройдено уроков —", "Lessons completed —", "Пройдено уроків —")} ${total()} ${tr("из 3", "of 3", "з 3")}</p>
    ${lessons.map((l, i) => `<a class="row" href="#lesson-${i + 1}"><b>${i + 1}. ${l.name}</b><span>${progress[i] === 3 ? "✓" : progress[i] + " / 3"} ${icon("arrow")}</span></a>`).join("")}
    ${total() === 3 ? tr('<button class="btn yellow" data-action="diploma">Мой диплом</button>', '<button class="btn yellow" data-action="diploma">My certificate</button>', '<button class="btn yellow" data-action="diploma">Мій диплом</button>') : ""}
    <button class="link" data-action="reset">${tr("Сбросить прогресс", "Reset progress", "Скинути прогрес")}</button>`,
  );
}
function buy() {
  modal(
    tr("Первый урок", "First lesson", "Перший урок"),
    `<p>${tr("«Старт ракеты» · 3 задачи с Коди", "Rocket Launch · 3 puzzles with Cody", "«Старт ракети» · 3 завдання з Коді")}</p>
  <div class="row">${tr("Полная стоимость", "Full price", "Повна вартість")} <b>990 ₽</b></div>
  <div class="row">${tr("Скидка 90%", "90% off", "Знижка 90%")} <b>−891 ₽</b></div>
  <div class="row">${tr("Итого", "Total", "Разом")} <b>99 ₽</b></div>
  <p>${tr("Это демоверсия. Деньги не спишутся, вводить данные карты не нужно.", "This is a demo. You won’t be charged or asked for card details.", "Це демоверсія. Гроші не спишуться, вводити дані картки не потрібно.")}</p>
  <button data-action="claim" class="btn purple">${tr("Оформить за 99 ₽", "Try checkout for 99 ₽", "Оформити за 99 ₽")}</button>`,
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
  note.textContent = tr("Вправо × ", "Right × ", "Праворуч × ") + steps;
  if (change) return;
  let n = 0;
  function move() {
    if (n === steps) {
      note.innerHTML =
        steps === 3
          ? tr(
              'Есть звезда! <a href="#lesson-1"><u>К первому уроку →</u></a>',
              'You got the star! <a href="#lesson-1"><u>Go to lesson 1 →</u></a>',
              'Зірка твоя! <a href="#lesson-1"><u>До першого уроку →</u></a>',
            )
          : steps < 3
            ? tr(
                "Чуть дальше! Добавьте ещё шаг.",
                "Almost there! Add one more step.",
                "Майже на місці! Додайте ще один крок.",
              )
            : tr(
                "Перелёт! Уберите один шаг.",
                "Too far! Take away one step.",
                "Перелетіли! Приберіть один крок.",
              );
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
      tr("Урок открыт!", "Lesson unlocked!", "Урок відкрито!"),
      `<p>${tr("Скидка применена в демоверсии. Коди уже ждёт на старте.", "Your demo discount is applied. Cody is ready for takeoff!", "Знижку застосовано в демоверсії. Коді вже чекає на старті.")}</p><a class="btn yellow" href="#lesson-1">${tr("Начать урок", "Start lesson", "Почати урок")} ${icon("rocket")}</a>`,
    );
  if (a === "reset")
    modal(
      tr("Начать заново?", "Start over?", "Почати спочатку?"),
      `<p>${tr("Результаты всех трёх уроков в этом браузере будут удалены.", "This will erase your progress in all three lessons in this browser.", "Результати всіх трьох уроків у цьому браузері буде видалено.")}</p><button class="btn purple" data-action="clear">${tr("Сбросить прогресс", "Reset progress", "Скинути прогрес")}</button><button class="link" data-action="profile">${tr("Отмена", "Cancel", "Скасувати")}</button>`,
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
        "Я Коді! Команда підказує ракеті, що робити. Двічі натисни стрілку праворуч, а потім «Запустити». Кожна стрілка — це один крок.",
      ),
      hint: tr(
        "Добавь две стрелки → →. Если ошибёшься, нажми на лишнюю стрелку в программе.",
        "Add two arrows → →. If you add an extra arrow, tap it in your program to remove it.",
        "Додай дві стрілки → →. Якщо помилишся, натисни на зайву стрілку у своїй програмі.",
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
        "Програма — це команди в певному порядку. Ракета читає їх зліва направо. Як долетіти до зірки за три кроки?",
      ),
      hint: tr(
        "Сначала лети вправо два раза. Теперь звезда прямо над ракетой. Добавь ↑.",
        "Go right twice. Now the star is just above the rocket. Add ↑.",
        "Спочатку двічі руш праворуч. Тепер зірка прямо над ракетою. Додай ↑.",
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
        "Сірі астероїди заступили шлях. Облети їх і зупинися точно на зірці. Якщо щось пішло не так, виправ програму й спробуй ще раз.",
      ),
      hint: tr(
        "Лети к проходу между камнями. Попробуй такой порядок → ↑ ↑ →.",
        "Aim for the gap between the rocks. Try → ↑ ↑ →.",
        "Лети до проходу між каменями. Спробуй такий порядок → ↑ ↑ →.",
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
        "Цикл повторює команду кілька разів. Натисни → один раз. Кнопкою «+» збільш кількість повторів до 4 й запусти програму.",
      ),
      hint: tr(
        "Один блок → ×4 заменяет четыре стрелки вправо. Число рядом со стрелкой показывает, сколько будет шагов.",
        "One → ×4 block does the same job as four right arrows. The number tells you how many steps to take.",
        "Один блок → ×4 замінює чотири стрілки праворуч. Число біля стрілки показує, скільки буде кроків.",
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
        "На шляху дві прямі ділянки. Вибери стрілку й задай кількість кроків. Тепер додай другу стрілку й теж налаштуй повтори.",
      ),
      hint: tr(
        "Сначала три раза вправо → ×3, потом два раза вверх ↑ ×2. Нажми на готовый блок, чтобы изменить число.",
        "Go right three times → ×3, then up twice ↑ ×2. Tap a block to change its number.",
        "Спочатку тричі праворуч → ×3, потім двічі вгору ↑ ×2. Натисни на готовий блок, щоб змінити число.",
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
        "Знайди прохід між каменями. На кожну пряму ділянку потрібен один блок. Усього в тебе три блоки.",
      ),
      hint: tr(
        "Два шага вправо, два вниз, два вправо. Получится → ×2, ↓ ×2, → ×2.",
        "Go right twice, down twice, then right twice. Try → ×2, ↓ ×2, → ×2.",
        "Два кроки праворуч, два вниз, два праворуч. Має вийти → ×2, ↓ ×2, → ×2.",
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
        "Робот іде праворуч. Перед кожним ходом він перевіряє умову. Якщо попереду камінь, його треба перестрибнути. Якщо шлях вільний, достатньо кроку. Вибери дію для каменя.",
      ),
      hint: tr(
        "Выбери «Прыгнуть» в строке «То». Робот перепрыгнет камень и приземлится за ним.",
        "Choose Jump in the Then row. The robot will jump over the rock and land on the other side.",
        "Вибери «Стрибнути» в рядку «То». Робот перестрибне камінь і приземлиться за ним.",
      ),
    },
    {
      start: 0,
      end: 5,
      rocks: [2],
      text: tr(
        "Теперь вопрос другой. Робот проверяет, свободен ли путь. Звезда тоже считается свободной клеткой. Что делать, если ответ «да»? А если «нет»?",
        "Now the robot asks a different question. Is the path clear? A square with a star counts as clear. What should the robot do if the answer is yes? What if it’s no?",
        "Тепер робот перевіряє, чи вільний шлях. Клітинка із зіркою теж вільна. Що робити, якщо відповідь «так»? А якщо «ні»?",
      ),
      hint: tr(
        "Если путь свободен, то шагнуть. Иначе на пути камень, и его нужно перепрыгнуть.",
        "If the path is clear, take a step. Otherwise, jump over the rock.",
        "Якщо шлях вільний, то зробити крок. Інакше на шляху камінь, і його треба перестрибнути.",
      ),
    },
    {
      start: 0,
      end: 5,
      rocks: [1, 3],
      text: tr(
        "Собери своё правило из трёх частей. Робот испытает его на двух разных дорожках. Прыгать можно только через камень.",
        "Build your own three-part rule. The robot will try it on two paths. It can only jump over a rock.",
        "Склади своє правило з трьох частин. Робот випробує його на двох різних доріжках. Стрибати можна тільки через камінь.",
      ),
      hint: tr(
        "Например, если впереди камень, то прыгнуть, иначе шагнуть. Проверь обе дорожки одним запуском.",
        "Try this rule. If there’s a rock ahead, then jump. Otherwise, take a step. Tap Run to test both paths.",
        "Наприклад, якщо попереду камінь, то стрибнути, інакше зробити крок. Перевір обидві доріжки за один запуск.",
      ),
    },
  ],
];
const directions = {
  right: ["→", 1, tr("Вправо", "Right", "Праворуч")],
  up: ["↑", -5, tr("Вверх", "Up", "Угору")],
  down: ["↓", 5, tr("Вниз", "Down", "Униз")],
  left: ["←", -1, tr("Влево", "Left", "Ліворуч")],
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
    <span>${tr("Урок", "Lesson", "Урок")} ${course + 1} · ${lessons[course].topic}</span>
    <div class="level-steps" role="img" aria-label="${tr("Задание", "Puzzle", "Завдання")} ${stage + 1} ${tr("из 3", "of 3", "з 3")}">${[0, 1, 2].map((k) => `<i class="${k < stage ? "done" : k === stage ? "current" : ""}"></i>`).join("")}</div>
    <span>${stage + 1} ${tr("из 3", "of 3", "з 3")}</span>${closeBtn}</div>
    <div class="mission">
      <h2 id="lesson-title" tabindex="-1">${lessons[course].name}</h2>
      <div class="speech"><img src="assets/fox.svg" alt="${tr("Коди", "Cody", "Коді")}"><p>${task.text}</p></div>
      <div class="workspace">
        <div class="board"><div class="grid"></div></div>
        <div class="panel">
          <div class="editor"></div>
          <div class="run-row">
            <button class="btn yellow" data-action="run">${icon("play")}${tr("Запустить", "Run", "Запустити")}</button>
            <button class="hint" data-action="hint">${icon("bulb")} ${tr("Подсказка", "Hint", "Підказка")}</button>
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
      (n === pos ? (robot ? tr("Робот ", "Robot ", "Робот ") : tr("Ракета ", "Rocket ", "Ракета ")) : "") +
      (obj === "rock" ? tr("Камень", "Rock", "Камінь") : obj === "star" ? tr("Звезда", "Star", "Зірка") : "");
    return `<div class="tile ${trail.includes(n) ? "trail" : ""} ${pos === n ? "active" : ""}" role="img" aria-label="${tr("Ряд", "Row", "Рядок")} ${robot ? 1 : Math.floor(n / 5) + 1}${tr(", клетка", ", square", ", клітинка")} ${robot ? n + 1 : (n % 5) + 1}. ${label || tr("Свободно", "Clear", "Вільно")}">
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
    <div class="task-head">${tr("Выбери команду", "Pick a command", "Вибери команду")} <button data-action="erase" ${!program.length ? "disabled" : ""}>${tr("Очистить", "Clear", "Очистити")}</button></div>
    <div class="controls">
      ${Object.entries(directions)
        .map(
          ([d, [arrow, , title]]) =>
            `<button data-action="add" data-dir="${d}" aria-label="${title}" ${!available ? "disabled" : ""}>${arrow}</button>`,
        )
        .join("")}
      <button data-action="undo" aria-label="${tr("Убрать последнюю команду", "Remove last command", "Прибрати останню команду")}" ${!program.length ? "disabled" : ""}>${icon("undo")}</button>
    </div>
    <div class="task-head">${tr("Твоя программа", "Your program", "Твоя програма")}</div>
    <div class="commands">${Array.from({ length: task.limit }, (_, i) => {
      const block = program[i];
      return block
        ? `<button data-action="block" data-index="${i}" class="chip ${loop ? "repeat" : ""} ${loop && i === selected ? "on" : ""}" aria-label="${loop ? tr("Настроить", "Edit", "Налаштувати") : tr("Убрать", "Remove", "Прибрати")} ${tr("блок", "block", "блок")} ${i + 1}, ${directions[block.dir][2]}${tr(", шагов", ", steps", ", кроків")} ${block.count}">${directions[block.dir][0]}${loop ? "<small>×" + block.count + "</small>" : ""}</button>`
        : `<span class="placeholder">${i + 1}</span>`;
    }).join("")}</div>
    ${loop ? `<div class="repeat-controls">${tr("Число повторов", "Repeats", "Кількість повторів")} <button data-action="minus" aria-label="${tr("Меньше повторов", "Fewer repeats", "Менше повторів")}" ${!active || active.count === 1 ? "disabled" : ""}>−</button>${active?.count || 1}<button data-action="plus" aria-label="${tr("Больше повторов", "More repeats", "Більше повторів")}" ${!active || active.count === 4 ? "disabled" : ""}>+</button></div>` : ""}`;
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
          "Натисни на блок, щоб змінити кількість повторів.",
        )
      : tr(
          "Чтобы убрать стрелку, нажми на неё в программе.",
          "Tap an arrow in your program to remove it.",
          "Щоб прибрати стрілку, натисни на неї у своїй програмі.",
        ),
  );
}
function rulesEditor() {
  $(".editor").innerHTML =
    tr(
      '<div class="task-head">Правило для робота</div>',
      '<div class="task-head">Robot rule</div>',
      '<div class="task-head">Правило для робота</div>',
    ) +
    [tr("Если", "If", "Якщо"), tr("То", "Then", "То"), tr("Иначе", "Else", "Інакше")]
      .map((title, i) => {
        const options =
          i === 0
            ? {
                rock: tr("впереди камень", "there’s a rock ahead", "попереду камінь"),
                free: tr("путь свободен", "the path is clear", "шлях вільний"),
              }
            : {
                step: tr("Шагнуть", "Take a step", "Зробити крок"),
                jump: tr("Прыгнуть", "Jump", "Стрибнути"),
              };
        return `<label class="rule">${title}<select data-slot="${i}" ${(stage === 0 && i !== 1) || (stage === 1 && i === 0) ? "disabled" : ""}>
      <option value="">${tr("Выбери…", "Choose…", "Вибери…")}</option>${Object.entries(options)
        .map(([v, t]) => `<option value="${v}" ${rule[i] === v ? "selected" : ""}>${t}</option>`)
        .join("")}</select></label>`;
      })
      .join("");
  $("[data-action=run]").disabled = rule.includes("");
  say(
    tr(
      "Прыжок переносит робота на две клетки вправо. Шаг — на одну.",
      "A jump moves the robot two squares to the right. A step moves it one square.",
      "Стрибок переміщує робота на дві клітинки праворуч. Крок — на одну.",
    ),
  );
}
lesson.addEventListener("change", (e) => {
  if (e.target.matches("select")) {
    rule[Number(e.target.dataset.slot)] = e.target.value;
    $("[data-action=run]").disabled = rule.includes("");
    say(
      rule.includes("")
        ? tr("Заполни все строчки правила.", "Fill in every part of your rule.", "Заповни всі рядки правила.")
        : tr(
            "Проверь правило кнопкой «Запустить».",
            "Tap Run to test your rule.",
            "Перевір правило кнопкою «Запустити».",
          ),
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
        say(
          tr("Проверка на дорожке ", "Testing path ", "Перевірка на доріжці ") +
            (i + 1) +
            tr(" из 2", " of 2", " з 2"),
        );
        await delay(600);
        if (id !== runId) return;
      }
      while (pos < task.end) {
        const rock = rocks.includes(pos + 1);
        const yes = (rule[0] === "rock") === rock;
        const jump = rule[yes ? 1 : 2] === "jump";
        highlight(yes ? 1 : 2);
        say(
          (rock
            ? tr("Впереди камень. ", "Rock ahead. ", "Попереду камінь. ")
            : tr("Путь свободен. ", "The path is clear. ", "Шлях вільний. ")) +
            (yes
              ? tr("Условие верно. ", "The condition is true. ", "Умову виконано. ")
              : tr("Условие не выполнено. ", "The condition is false. ", "Умову не виконано. ")) +
            (jump ? tr("Прыгаю!", "Jumping!", "Стрибаю!") : tr("Шагаю!", "Stepping!", "Крокую!")),
        );
        await delay(780);
        if (id !== runId) return;
        if (jump !== rock)
          return fail(
            rock
              ? tr(
                  "Робот упёрся в камень. Какое действие позволит перепрыгнуть его?",
                  "The robot bumped into a rock. Which action will get it over the rock?",
                  "Робот уперся в камінь. Яка дія допоможе його перестрибнути?",
                )
              : tr(
                  "Впереди свободно. Здесь нужен обычный шаг, а не прыжок.",
                  "The path is clear. Take a step here. Save jumps for rocks.",
                  "Попереду вільно. Тут достатньо зробити крок. Стрибок знадобиться, коли буде камінь.",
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
          `${tr("Блок", "Block", "Блок")} ${i + 1}. ${label}${course === 1 ? tr(" · повтор ", " · repeat ", " · повтор ") + n + tr(" из ", " of ", " з ") + block.count : ""}`,
        );
        await delay(490);
        if (id !== runId) return;
        const target = pos + delta;
        if (target < 0 || target >= 15 || Math.abs((target % 5) - (pos % 5)) > 1)
          return fail(
            `${tr("В блоке", "At block", "У блоці")} ${i + 1} ${tr("ракета выходит за край поля. Измени направление или число шагов.", "the rocket goes off the board. Change direction or adjust the number of steps.", "ракета виходить за межі поля. Зміни напрямок або кількість кроків.")}`,
          );
        if (task.rocks.includes(target))
          return fail(
            `${tr("В блоке", "At block", "У блоці")} ${i + 1} ${tr("на пути астероид! Попробуй полететь в другую сторону.", "an asteroid blocks the way! Try a different direction.", "на шляху астероїд! Спробуй полетіти в інший бік.")}`,
          );
        advance(target);
      }
    }
    await delay(250);
    if (id !== runId) return;
    if (pos !== task.end)
      return fail(
        trail.includes(task.end)
          ? tr(
              "Пролетели мимо звезды! Убери лишние шаги.",
              "You flew past the star! Remove the extra steps.",
              "Зірка залишилася позаду! Прибери зайві кроки.",
            )
          : tr(
              "Пока не долетели. Посмотри, где остановилась ракета, и поправь маршрут.",
              "Not quite there yet. Look where the rocket stopped and adjust your route.",
              "Ще трохи! Подивися, де зупинилася ракета, і зміни маршрут.",
            ),
      );
  }
  busy = false;
  progress[course] = Math.max(progress[course], stage + 1);
  save();
  $(".level-steps").children[stage].className = "done";
  $(".panel").innerHTML =
    `<div class="success">${icon("star")}<h3>${tr("Звезда твоя!", "You got the star!", "Зірка твоя!")}</h3>
    <p>${[tr("Ракета выполнила команды по порядку.", "The rocket followed your commands in order.", "Ракета виконала команди в потрібному порядку."), tr("Цикл выполнил все повторы.", "Your loop ran all the repeats.", "Цикл виконав усі повтори."), tr("Робот проверил условие перед каждым ходом.", "The robot checked the condition before each move.", "Робот перевіряв умову перед кожним ходом.")][course]}</p>
    <button class="btn purple" data-action="next">${stage === 2 ? tr("Завершить урок", "Finish lesson", "Завершити урок") : tr("Дальше", "Next", "Далі")} ${icon("arrow")}</button></div>`;
  $("[data-action=next]").focus({ preventScroll: true });
}
function finish() {
  const next = progress.findIndex((n) => n < 3);
  lesson.innerHTML = `<div class="finish">${closeBtn}<img src="assets/fox.svg" alt="${tr("Коди", "Cody", "Коді")}">
    <h2 id="lesson-title">${next < 0 ? tr("Миссия выполнена!", "Mission complete!", "Місію виконано!") : tr("Урок пройден!", "Lesson complete!", "Урок пройдено!")}</h2>
    <p>${[tr("Ты собрал программу из команд. Теперь ты знаешь, почему их порядок важен.", "You built a program with commands. Now you know why their order matters.", "Ти вже вмієш складати програму з команд і знаєш, чому важливий їхній порядок."), tr("Ты запрограммировал полёт с помощью циклов. Одним блоком можно заменить несколько одинаковых команд.", "You used loops to fly the rocket. One block can do the work of several identical commands.", "Ти вже вмієш програмувати політ за допомогою циклів. Один блок може замінити кілька однакових команд."), tr("Ты научил робота делать выбор. Если условие верно, работает «То». В остальных случаях работает «Иначе».", "You taught the robot to make a choice. When the condition is true, it follows Then. When it’s false, it follows Else.", "Тепер твій робот уміє вибирати. Коли умова виконується, працює «То». В інших випадках працює «Інакше».")][course]}</p>
    <b>${tr("Пройдено уроков —", "Lessons completed —", "Пройдено уроків —")} ${total()} ${tr("из 3", "of 3", "з 3")}</b>
    ${next < 0 ? tr('<button class="btn yellow" data-action="diploma">Получить диплом</button>', '<button class="btn yellow" data-action="diploma">Get my certificate</button>', '<button class="btn yellow" data-action="diploma">Отримати диплом</button>') : `<a class="btn yellow" href="#lesson-${next + 1}">${tr("Урок", "Lesson", "Урок")} ${next + 1}. ${lessons[next].name} ${icon("arrow")}</a>`}
    <button class="link" data-action="course">${tr("К программе курса", "Back to lessons", "До програми курсу")}</button></div>`;
  $(".finish .btn").focus();
}
function diploma() {
  if (lesson.open) exitLesson();
  modal(
    tr("Твой диплом", "Your certificate", "Твій диплом"),
    `<div class="certificate"><img src="assets/fox.svg" alt=""><br><strong>${tr("КОДИК", "KODIK", "КОДИК")}</strong>
    <h3>${tr("Космический программист", "Space Coder", "Космічний програміст")}</h3><p>${tr("За успешное прохождение курса «Программирование для детей»", "For completing the Coding for Kids course", "За успішне проходження курсу «Програмування для дітей»")}</p>
    <b>${tr("9 из 9 задач", "9 of 9 puzzles", "9 із 9 завдань")}</b><br>${tr("Команды · Циклы · Условия", "Commands · Loops · Conditions", "Команди · Цикли · Умови")}</div>
    <button class="btn purple" data-action="print">${tr("Распечатать диплом", "Print certificate", "Надрукувати диплом")}</button>`,
  );
  $("[data-action=print]").onclick = () => window.print();
}
route();
