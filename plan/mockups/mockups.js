const icons = {
  park: '<path d="M12 22v-5m-8 0 8-7 8 7H4Zm2-6 6-7 6 7"/>',
  objects: '<path d="m3 7 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4"/>',
  calculations: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 3h2m4 0h2m-8 3h2m4 0h2"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
  place: '<path d="M3 20h18M5 20V9l7-5 7 5v11M10 20v-6h4v6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  book: '<path d="M12 6a5 5 0 0 0-4-2H3v15h5a5 5 0 0 1 4 2m0-15a5 5 0 0 1 4-2h5v15h-5a5 5 0 0 0-4 2m0-15v15"/>'
};

const rule1811 = "https://www.garant.ru/products/ipo/prime/doc/407823411/";
const rule688 = "https://www.garant.ru/products/ipo/prime/doc/413510364/";
const objects = {
  sled: { name: "След человека", kind: "route", length: "16", pdf: "../../base_docs/park_docs/pasport_sled_cheloveka.pdf" },
  klen: { name: "Путешествие по Кленовогорью", kind: "route", length: "16", pdf: "../../base_docs/park_docs/pasport_klenovogorie.pdf" },
  visitor: { name: "Визит-центр", kind: "place", area: "100", purpose: "Художественная экспозиция", zone: "Рекреационная зона" }
};

const annualData = {
  2023: { seasonDays: "100", fireDays: "20" },
  2024: { seasonDays: "100", fireDays: "20" },
  2025: { occupied: "10", positions: "10", inUse: "6", planned: "", visitors: "950", seasonDays: "100", fireDays: "20" }
};

const baseInputs = {
  start: "2026-06-01", end: "2026-08-31", unit: "day", season: "Лето",
  mode: "fixed", hours: "11", duration: "300", distance: "3", speed: "3", group: "",
  observationStart: "2026-06-01", observationEnd: "2026-06-30", fire: true, noFireData: false
};
const routeInputs = { ...baseInputs, group: "10" };
const placeInputs = { ...baseInputs, hours: "6", duration: "30" };
const sampleParkInputs = { occupied: "10", positions: "10", inUse: "6", planned: "2" };
const saved = {
  klen: { inputs: routeInputs, spec: { ...objects.klen }, parkInputs: sampleParkInputs, bcc: 70, pcc: 56, mc: 0.75, fire: 0.8, groups: 7, rcc: 42, savedAt: "12.08.2026" },
  visitor: { inputs: placeInputs, spec: { ...objects.visitor }, parkInputs: sampleParkInputs, bcc: 120, pcc: 96, mc: 0.75, fire: 0.8, rcc: 72, savedAt: "12.08.2026" }
};
const inputsByObject = {};
const park = { name: "Марий Чодра", founded: "1985-09-13", nearby: "Да" };
const screen = document.querySelector("#screen");
let year = "2025";
let returnTo = "";

const escape = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const amount = value => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 }).format(value);
const date = value => value ? value.split("-").reverse().join(".") : "—";
const period = inputs => `${date(inputs.start)} — ${date(inputs.end)}`;
const unit = inputs => inputs.unit === "day" ? "чел./сутки" : "чел. за период";
const objectType = object => object.kind === "route" ? (object.routeType || "Однодневный маршрут") : "Площадной объект";
const baseFor = object => object.kind === "route" ? baseInputs : placeInputs;

function button(href, title, symbol = "arrow", secondary = false) {
  return `<a class="button${secondary ? " secondary" : ""}" href="#${href}">${symbol ? icon(symbol) : ""}${title}</a>`;
}

function heading(title, subtitle = "", actions = "") {
  return `<div class="page-heading"><div><h1>${title}</h1>${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}</div>${actions ? `<div class="heading-buttons">${actions}</div>` : ""}</div>`;
}

function panel(title, body, hint = "") {
  return `<section class="panel panel-body"><div class="panel-title"><div><h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ""}</div></div>${body}</section>`;
}

function field(name, label, value, options = {}) {
  const { type = "text", suffix = "", hint = "", choices, placeholder = "", min, max, full = false, required = false } = options;
  const control = choices
    ? `<select id="${name}" name="${name}"${required ? " required" : ""}>${Object.entries(choices).map(([key, text]) => `<option value="${escape(key)}"${value === key ? " selected" : ""}>${escape(text)}</option>`).join("")}</select>`
    : `<input id="${name}" name="${name}" type="${type}" value="${escape(value ?? "")}"${type === "number" ? ' step="any"' : ""}${min === undefined ? "" : ` min="${min}"`}${max === undefined ? "" : ` max="${max}"`}${required ? " required" : ""}${placeholder ? ` placeholder="${escape(placeholder)}"` : ""}${hint ? ` aria-describedby="${name}-hint"` : ""}>`;
  return `<div class="field${full ? " full" : ""}"><label class="field-label" for="${name}">${label}</label><span class="control${suffix ? " control-unit" : ""}">${control}${suffix ? `<span class="suffix">${suffix}</span>` : ""}</span>${hint ? `<small class="hint" id="${name}-hint">${hint}</small>` : ""}</div>`;
}

function check(name, label, checked) {
  return `<label class="check"><input type="checkbox" name="${name}"${checked ? " checked" : ""}>${label}</label>`;
}

function facts(rows) {
  return `<dl>${rows.map(([label, value, source]) => `<div class="source-value"><dt>${label}${source ? `<span class="source-note">${source}</span>` : ""}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}

function disclosure(title, content, open = false) {
  return `<details class="disclosure"${open ? " open" : ""}><summary>${title}</summary><div class="disclosure-body">${content}</div></details>`;
}

function rowsForObjects() {
  return Object.entries(objects).map(([id, object]) => `<tr>
    <th scope="row"><div class="object-name"><span class="object-icon">${icon(object.kind)}</span><div>
      <a class="row-link" href="#object/${id}">${escape(object.name)}</a><span class="row-meta">${escape(objectType(object))}</span>
    </div></div></th>
    <td class="cell-value">${object.kind === "route" ? `${escape(object.length)} км` : `${escape(object.area)} м²`}</td>
    <td>${saved[id] ? `<a class="row-link" href="#result/${id}">${amount(saved[id].rcc)} ${unit(saved[id].inputs)}</a>` : '<span class="muted">Нет расчёта</span>'}</td>
    <td><a class="section-link" href="#calculation/${id}">${saved[id] ? "Пересчитать" : "Рассчитать"} ${icon("next")}</a></td>
  </tr>`).join("");
}

function showObjects() {
  screen.innerHTML = heading("Объекты", "Маршруты и площадки национального парка.", button("object/new", "Добавить объект", "plus"))
    + `<section class="panel data-panel"><div class="table-wrap"><table aria-label="Объекты парка">
      <thead><tr><th>Объект</th><th>Размер</th><th>Актуальный результат</th><th>Действие</th></tr></thead><tbody>${rowsForObjects()}</tbody>
      </table></div></section>`;
}

function showObject(id) {
  const existing = objects[id];
  const object = existing || { name: "", kind: "route" };
  const actions = existing ? button(`calculation/${id}`, saved[id] ? "Пересчитать" : "К расчёту") : "";
  screen.innerHTML = heading(existing ? escape(object.name) : "Новый объект", existing ? escape(objectType(object)) : "", actions)
    + `<div class="columns"><form id="object-form" class="stack">
      ${panel("Общие сведения", `<div class="grid">
        ${field("name", "Название", object.name, { full: true, required: true })}
        ${field("kind", "Вид объекта", object.kind, { choices: { route: "Маршрут", place: "Площадной объект" }, full: true })}
        ${field("opened", "Начало работы", object.opened, { type: "date" })}
        ${field("closed", "Окончание работы", object.closed, { type: "date", hint: "Для действующего объекта можно оставить пустым" })}
      </div>`)}
      <div id="object-route">${panel("Маршрут", `<div class="grid">
        <div class="field"><span class="field-label">Тип маршрута</span><p>Однодневный маршрут</p></div>
        ${field("length", "Длина маршрута", object.length, { type: "number", min: 0.01, suffix: "км" })}
      </div>`)}</div>
      <div id="object-place">${panel("Площадка", `<div class="grid">
        ${field("area", "Площадь для посещения", object.area, { type: "number", min: 0.01, suffix: "м²" })}
        ${field("zone", "Функциональная зона", object.zone || "Рекреационная зона", { choices: { "Рекреационная зона": "Рекреационная зона", "Зона хозяйственного назначения": "Зона хозяйственного назначения" } })}
        ${field("purpose", "Назначение", object.purpose || "Художественная экспозиция", { choices: { "Художественная экспозиция": "Художественная экспозиция", "Интерактивная экспозиция": "Интерактивная экспозиция" }, full: true })}
      </div>`)}</div>
      <div class="form-actions"><button class="button">Сохранить объект</button><a class="link-button" href="#objects">К объектам</a><span class="hint" id="object-notice" role="status"></span></div>
      </form><aside class="aside-stack">
        ${existing?.pdf ? panel("Источник", `<p><a class="section-link" href="${existing.pdf}" target="_blank" rel="noopener">Паспорт маршрута ${icon("arrow")}</a></p><p class="hint">Протяжённость указана в п. 2.5 паспорта.</p>`) : ""}
        ${saved[id] ? panel("Актуальный расчёт", `<a class="row-link" href="#result/${id}">${amount(saved[id].rcc)} ${unit(saved[id].inputs)}</a><p class="hint">${period(saved[id].inputs)}</p>`) : ""}
      </aside></div>`;
  const form = document.querySelector("#object-form");
  function showFields() {
    const isRoute = form.elements.kind.value === "route";
    document.querySelector("#object-route").hidden = !isRoute;
    document.querySelector("#object-place").hidden = isRoute;
    form.elements.length.required = isRoute;
    form.elements.area.required = !isRoute;
    form.elements.length.disabled = !isRoute;
    form.elements.area.disabled = isRoute;
  }
  showFields();
  form.elements.kind.addEventListener("change", showFields);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const newId = existing ? id : `object-${Object.keys(objects).length + 1}`;
    objects[newId] = { ...object, ...Object.fromEntries(new FormData(form)) };
    if (!existing) location.hash = `#object/${newId}`;
    else {
      showObject(newId);
      document.querySelector("#object-notice").textContent = "Объект сохранён";
    }
  });
}

function showPark() {
  const data = annualData[year] || {};
  const numeric = (name, label, suffix, options = {}) => field(name, label, data[name], { type: "number", min: 0, suffix, ...options });
  screen.innerHTML = heading("Данные парка", escape(park.name), returnTo ? button(`calculation/${returnTo}`, "Вернуться к расчёту", "", true) : "")
    + `<div class="columns"><form id="park-form" class="stack">
      ${panel("Парк", `<div class="grid">
        ${field("parkName", "Название парка", park.name, { required: true })}
        ${field("founded", "Дата создания", park.founded, { type: "date" })}
        ${field("nearby", "Поселения внутри парка или в пределах 3 км", park.nearby, { choices: { Да: "Да", Нет: "Нет" }, full: true })}
      </div>`)}
      <section class="panel">
        <div class="panel-body"><div class="panel-title"><h2>Показатели за год</h2></div>
          <div class="annual"><label for="year">Отчётный год</label>
            <select id="year">${["2025", "2024", "2023"].map(option => `<option${option === year ? " selected" : ""}>${option}</option>`).join("")}</select>
          </div>
        </div>
        ${disclosure("Штат и инфраструктура", `<div class="grid">
          ${numeric("occupied", "Занятые ставки", "ставок", { hint: `На 31 декабря ${year}` })}
          ${numeric("positions", "Ставки по штатному расписанию", "ставок", { hint: `На 31 декабря ${year}` })}
          ${numeric("inUse", "Используемые объекты", "шт.", { hint: `На 31 декабря ${year}` })}
          ${numeric("planned", "Планируемые объекты", "шт.", { hint: "План на три ближайших года", placeholder: "Укажите число" })}
        </div>`, true)}
        ${disclosure("Посещения и опросы", `<div class="grid">
          ${numeric("visitors", "Посетители за год", "чел.")}
          ${field("surveyDate", "Дата опроса", data.surveyDate, { type: "date" })}
          ${numeric("surveySize", "Всего опрошено", "чел.")}
          ${numeric("unhappyExperience", "Не оправдались ожидания", "чел.")}
          ${numeric("unhappyService", "Недовольны услугами", "чел.")}
          ${numeric("unhappyManagement", "Недовольны действиями администрации", "чел.")}
          ${numeric("unhappyContacts", "Недовольны плотностью контактов", "чел.")}
        </div>`)}
        ${disclosure("Разрешения и обращения", `<div class="grid">
          ${numeric("permits", "Выдано разрешений", "шт.")}
          ${numeric("residentReports", "Обращения жителей", "шт.")}
          ${numeric("residentComplaints", "Тематические жалобы жителей", "шт.")}
          ${numeric("visitorReports", "Обращения туристов", "шт.")}
          ${numeric("visitorComplaints", "Тематические жалобы туристов", "шт.")}
        </div>`)}
        ${disclosure("Сезонные ограничения · Лето", `<div class="grid">
          ${numeric("seasonDays", "Продолжительность сезона", "дн.")}
          ${numeric("fireDays", "Дни ограничений из-за пожарной опасности", "дн.")}
          ${numeric("weatherDays", "Дни ограничений из-за погоды", "дн.")}
          ${numeric("routeFlood", "Дни подтопления маршрутов", "дн.")}
          ${numeric("placeFlood", "Дни подтопления площадок", "дн.")}
        </div>`)}
      </section>
      <div class="form-actions"><button class="button">Сохранить данные</button><span class="hint" id="park-notice" role="status"></span></div>
      </form>
      <aside class="aside-stack">${panel("Управленческая ёмкость",
        `<p class="hint">Для расчёта в 2026 году используются сведения о штате и инфраструктуре за 2025 год.</p>`)}</aside></div>`;
  const form = document.querySelector("#park-form");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const { parkName, founded, nearby, ...annual } = Object.fromEntries(new FormData(form));
    Object.assign(park, { name: parkName, founded, nearby });
    annualData[year] = annual;
    document.querySelector(".park-identity strong").textContent = park.name;
    if (returnTo) {
      const id = returnTo;
      returnTo = "";
      location.hash = `#calculation/${id}`;
      return;
    }
    showPark();
    document.querySelector("#park-notice").textContent = "Данные сохранены";
  });
  document.querySelector("#year").addEventListener("change", event => {
    year = event.target.value;
    showPark();
    document.querySelector("#year").focus();
  });
}

function method(inputs, object) {
  if (object.kind === "place") return ["Площадной объект", "12–13"];
  return inputs.mode === "fixed" ? ["Маршрут с фиксированными часами", "15–16"] : ["Маршрут со свободным временем", "14"];
}

function gaps(inputs, object) {
  const missing = [];
  const checks = [["start", "Начало периода"], ["end", "Конец периода"], ["hours", "Доступное время в сутки"], ["duration", object.kind === "route" ? "Среднее время прохода с остановками" : "Среднее время посещения"]];
  if (object.kind === "route") {
    checks.push(["distance", "Дистанция между группами"], ["group", "Средний размер группы"]);
    if (inputs.mode === "fixed") checks.push(["speed", "Средняя скорость с остановками"]);
  }
  for (const [key, title] of checks) {
    if (!inputs[key]) missing.push({ key, title, source: "Форма расчёта" });
  }
  const parkFields = { occupied: "Занятые ставки", positions: "Ставки по штатному расписанию", inUse: "Используемые объекты инфраструктуры", planned: "Планируемые объекты инфраструктуры" };
  for (const [key, title] of Object.entries(parkFields)) {
    if (!annualData[2025][key]) missing.push({ key, title, source: "Парк · 2025 год" });
  }
  return missing;
}

function showCalculation(id) {
  const object = objects[id];
  const isRoute = object.kind === "route";
  const params = inputsByObject[id] || saved[id]?.inputs || baseFor(object);
  const numeric = (name, label, suffix, options = {}) => field(name, label, params[name], { type: "number", min: 0.01, suffix, ...options });
  screen.innerHTML = heading("Расчёт ПДРЕ", escape(object.name), saved[id] ? button(`result/${id}`, "Сохранённый лист", "book", true) : "")
    + `<div class="columns calculation-columns"><form id="calc-form" class="stack" novalidate>
      ${panel("Условия расчёта", `<div class="grid">
        ${field("start", "Начало периода", params.start, { type: "date" })}
        ${field("end", "Конец периода", params.end, { type: "date" })}
        ${field("season", "Сезон", params.season, { choices: { Весна: "Весна", Лето: "Лето", Осень: "Осень", Зима: "Зима" } })}
        ${field("unit", "Единица результата", params.unit, { choices: { day: "Человек в сутки", period: "Человек за период" } })}
        ${isRoute ? field("mode", "Режим доступа", params.mode, { choices: { fixed: "Строго фиксированные часы", free: "Свободное время" }, full: true }) : ""}
      </div>`)}
      ${panel(isRoute ? "Посещение маршрута" : "Посещение площадки", `<div class="grid">
        ${numeric("hours", "Доступное время в сутки", "ч", { max: 24 })}
        ${numeric("duration", isRoute ? "Среднее время прохода с остановками" : "Среднее время посещения", "мин")}
        ${isRoute ? `${numeric("distance", "Дистанция между группами", "км")}
        <div id="speed-field">${numeric("speed", "Средняя скорость с остановками", "км/ч")}</div>
        ${numeric("group", "Средний размер группы", "чел.", { hint: "Включая сопровождающих", placeholder: "Число из журнала групп", full: true })}` : ""}
        ${field("observationStart", "Начало наблюдений", params.observationStart, { type: "date" })}
        ${field("observationEnd", "Конец наблюдений", params.observationEnd, { type: "date" })}
      </div>`)}
      ${panel("Поправки", `<div class="stack">
        ${check("fire", "Учитывать ограничения из-за пожарной опасности", params.fire)}
        <div id="fire-source" class="inset">
          <p>Показатели парка за 2023–2025 годы · <span id="fire-season"></span></p>
          ${check("noFireData", "Данных о пожароопасности нет", params.noFireData)}
          <p id="fallback" class="hint">Будет подставлено 0,8 по п. 12 приложения 2 приказа № 688.</p>
        </div>
      </div>`)}
      <div class="form-actions"><button class="button">${icon("calculations")} Рассчитать</button><a class="link-button" href="#object/${id}">К карточке объекта</a></div>
      <div id="calc-error" class="feedback" role="alert" hidden></div>
      </form>
      <aside class="aside-stack">
        <section id="calc-status" class="panel panel-body status" aria-live="polite"></section>
        ${panel("Исходные данные", facts(isRoute ? [
          ["Длина маршрута", `${escape(object.length)} км`, "Карточка объекта"],
          ["Тип", escape(objectType(object)), "Карточка объекта"],
          ["Занятые / штатные ставки", `${escape(annualData[2025].occupied || "—")} / ${escape(annualData[2025].positions || "—")}`, "Данные парка · 2025"]
        ] : [
          ["Площадь", `${escape(object.area)} м²`, "Карточка объекта"],
          ["Назначение", escape(object.purpose), "Карточка объекта"],
          ["Зона", escape(object.zone), "Карточка объекта"]
        ]))}
        ${panel("Методика", `<div class="rule"><h3 id="method-name"></h3><a id="method-rule" href="${rule1811}" target="_blank" rel="noopener"></a></div>`)}
      </aside>
    </div>`;
  const form = document.querySelector("#calc-form");
  const status = document.querySelector("#calc-status");
  const error = document.querySelector("#calc-error");

  function refresh() {
    const values = { ...Object.fromEntries(new FormData(form)), fire: form.elements.fire.checked, noFireData: form.elements.noFireData.checked };
    inputsByObject[id] = values;
    const missing = gaps(values, object);
    for (const control of form.elements) {
      if (control.name) control.toggleAttribute("aria-invalid", false);
    }
    for (const item of missing) form.elements[item.key]?.setAttribute("aria-invalid", "true");
    const statusMarkup = missing.length ? `<div class="panel-title"><h2 class="aside-title">${icon("alert")} Нужно заполнить</h2></div>
      <ul class="todo">${missing.map(({ key, title, source }) => `<li>${source === "Форма расчёта"
        ? `<button type="button" data-focus="${key}">${title}</button>`
        : `<a href="#park" data-park-return="${id}" data-park-field="${key}">${title}</a>`}<small>${source}</small></li>`).join("")}</ul>`
      : `<div class="panel-title"><h2 class="aside-title">${icon("check")} Можно рассчитать</h2></div><p class="hint">Обязательные поля заполнены.</p>`;
    status.classList.toggle("warning", missing.length > 0);
    status.classList.toggle("ready", missing.length === 0);
    if (status.dataset.markup !== statusMarkup) {
      status.innerHTML = statusMarkup;
      status.dataset.markup = statusMarkup;
    }
    if (isRoute) document.querySelector("#speed-field").hidden = values.mode !== "fixed";
    document.querySelector("#fire-source").hidden = !values.fire;
    document.querySelector("#fire-season").textContent = values.season;
    document.querySelector("#fallback").hidden = !values.noFireData;
    const [branch, paragraphs] = method(values, object);
    document.querySelector("#method-name").textContent = branch;
    document.querySelector("#method-rule").textContent = `Постановление № 1811, п. ${paragraphs}`;
    return { values, missing };
  }

  refresh();
  form.addEventListener("input", () => { error.hidden = true; refresh(); });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const { values, missing } = refresh();
    if (missing.length) {
      error.textContent = "Заполните поля из списка «Нужно заполнить».";
      error.hidden = false;
      const firstLink = status.querySelector("a, button");
      firstLink.focus();
      firstLink.scrollIntoView({ block: "nearest" });
      return;
    }
    const invalid = Array.from(form.elements).find(control => !control.closest("[hidden]") && !control.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    const duration = Number(values.duration) / 60;
    const days = values.unit === "day" ? 1 : (Date.parse(values.end) - Date.parse(values.start)) / 86400000 + 1;
    if (values.end < values.start || Number(values.hours) < duration) {
      error.textContent = "Проверьте даты периода и доступное время посещения.";
      error.hidden = false;
      return;
    }
    const groups = isRoute && values.mode === "fixed"
      ? Math.floor(1 + Number(values.speed) * (Number(values.hours) - duration) / Number(values.distance)) : undefined;
    const areaNorm = object.purpose === "Интерактивная экспозиция" ? 7 : 10;
    const bcc = isRoute
      ? (groups ?? (Number(object.length) / Number(values.distance) * Number(values.hours) / duration)) * Number(values.group) * days
      : Number(object.area) / areaNorm * Number(values.hours) / duration * days;
    const data = annualData[2025];
    const mc = (Number(data.occupied) / Number(data.positions)) * Number(data.inUse) / (Number(data.inUse) + Number(data.planned));
    const seasonData = Object.values(annualData);
    const total = key => seasonData.reduce((sum, record) => sum + Number(record[key]), 0);
    const fire = values.fire ? (values.noFireData ? 0.8 : 1 - total("fireDays") / total("seasonDays")) : 1;
    const pcc = bcc * fire;
    const rcc = pcc * mc;
    if (!Number.isFinite(rcc)) {
      error.textContent = "Проверьте числовые показатели объекта и парка.";
      error.hidden = false;
      return;
    }
    saved[id] = { inputs: { ...values }, spec: { ...object }, parkInputs: { ...data }, bcc, groups, mc, fire, pcc, rcc, savedAt: "02.12.2026" };
    location.hash = `#result/${id}`;
  });
}

function showResult(id) {
  const result = saved[id];
  const { inputs, spec, parkInputs, bcc, mc, fire, pcc, rcc, groups, savedAt } = result;
  const [branch, paragraphs] = method(inputs, spec);
  const dailyTime = ["Доступное время в сутки", `${escape(inputs.hours)} ч`];
  const basic = spec.kind === "route" ? [
    ["Длина маршрута", `${escape(spec.length)} км`],
    dailyTime,
    ["Среднее время прохода", `${escape(inputs.duration)} мин`],
    ["Средняя группа с сопровождающими", `${escape(inputs.group)} чел.`],
    ["Дистанция между группами", `${escape(inputs.distance)} км`],
    ...(groups === undefined ? [] : [["Средняя скорость с остановками", `${escape(inputs.speed)} км/ч`], ["Количество групп в сутки", amount(groups)]])
  ] : [["Площадь для посещения", `${escape(spec.area)} м²`], dailyTime, ["Среднее время посещения", `${escape(inputs.duration)} мин`]];
  screen.innerHTML = heading("Расчётный лист", escape(spec.name), button(`calculation/${id}`, "Пересчитать"))
    + `<div class="columns"><div class="stack">
      <section class="hero-result" aria-label="Результат">
        <div><p class="hint">Предельно допустимая рекреационная ёмкость</p><p class="result-number number">${amount(rcc)} <small>${unit(inputs)}</small></p></div>
        <div class="hero-meta"><div>${period(inputs)}</div><p class="hint">${escape(inputs.season)} · Расчёт от ${savedAt}</p></div>
      </section>
      <section class="panel process" aria-label="Этапы расчёта">
        <div><span class="hint">Базовая ёмкость</span><strong class="number">${amount(bcc)}</strong></div>
        <div><span class="hint">С поправками</span><strong class="number">${amount(pcc)}</strong></div>
        <div><span class="hint">Ёмкость парка · MC</span><strong class="number">${amount(mc)}</strong></div>
      </section>
      <section class="panel">
        ${disclosure("Базовая ёмкость", `<p class="hint">${branch}</p>${facts(basic)}<a class="section-link" href="${rule1811}" target="_blank" rel="noopener">Постановление № 1811, п. ${paragraphs} ${icon("next")}</a>`, true)}
        ${disclosure("Поправочные коэффициенты", `<p class="formula">${amount(bcc)} × ${amount(fire)} = ${amount(pcc)}</p>
          <p class="hint">${inputs.fire ? (inputs.noFireData ? "Пожароопасность · данных нет. Подстановка по п. 12 приложения 2." : "Пожароопасность · показатели парка за 2023–2025 гг.") : "Экологические факторы не выбраны."}</p>
          <a class="section-link" href="${rule688}" target="_blank" rel="noopener">Приказ № 688, приложение 2 ${icon("next")}</a>`)}
        ${disclosure("Управленческая ёмкость и итог", `<p class="formula">${amount(pcc)} × ${amount(mc)} = ${amount(rcc)} ${unit(inputs)}</p>
          <p class="hint">Учитываются штат и инфраструктура парка.</p>
          <a class="section-link" href="${rule688}" target="_blank" rel="noopener">Приказ № 688, приложение 1 ${icon("next")}</a>`)}
      </section>
      </div><aside class="aside-stack">${panel("Данные парка · 2025", facts([
        ["Занятые / штатные ставки", `${escape(parkInputs.occupied)} / ${escape(parkInputs.positions)}`],
        ["Используемые объекты", escape(parkInputs.inUse)], ["Планируемые объекты", escape(parkInputs.planned)]
      ]))}${panel("Основания", `<p><a class="section-link" href="${rule1811}" target="_blank" rel="noopener">Постановление № 1811 ${icon("next")}</a></p>
        <p><a class="section-link" href="${rule688}" target="_blank" rel="noopener">Приказ № 688 ${icon("next")}</a></p>`)}</aside></div>`;
}

function showCalculations() {
  const results = Object.entries(saved);
  const total = results.reduce((sum, [, result]) => sum + result.rcc, 0);
  screen.innerHTML = heading("Расчёты", "Актуальные результаты по объектам парка.", button("objects", "К объектам", "", true))
    + `<section class="panel data-panel"><div class="table-wrap"><table aria-label="Сохранённые расчёты">
      <thead><tr><th>Объект</th><th>Период</th><th>Результат</th><th>Дата расчёта</th></tr></thead>
      <tbody>${results.map(([id, result]) => `<tr><th scope="row"><a class="row-link" href="#result/${id}">${escape(result.spec.name)}</a>
        <span class="row-meta">${escape(objectType(result.spec))}</span></th><td class="cell-value">${period(result.inputs)}</td>
        <td class="cell-value number"><strong>${amount(result.rcc)}</strong> ${unit(result.inputs)}</td><td class="cell-value">${result.savedAt}</td></tr>`).join("")}
      </tbody><tfoot><tr><th colspan="2" scope="row">Сумма сохранённых результатов</th><td class="number">${amount(total)}</td><td></td></tr></tfoot>
      </table></div></section>`;
}

document.querySelectorAll("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });

let parkFocus = "planned";
screen.addEventListener("click", event => {
  const focus = event.target.closest("[data-focus]");
  if (focus) document.getElementById(focus.dataset.focus).focus();
  const back = event.target.closest("[data-park-return]");
  if (back) {
    returnTo = back.dataset.parkReturn;
    parkFocus = back.dataset.parkField;
    year = "2025";
  }
});

function render() {
  const [view, id] = (location.hash.slice(1) || "calculation/sled").split("/");
  if (view !== "park") returnTo = "";
  const object = objects[id];
  let section = "objects";
  let trail = "";
  if (view === "park") {
    section = "park";
    trail = "Парк";
    showPark();
    if (returnTo) document.getElementById(parkFocus)?.focus();
  } else if (view === "object" && (object || id === "new")) {
    trail = `<a href="#objects">Объекты</a>${icon("next")}${object ? escape(object.name) : "Новый объект"}`;
    showObject(id);
  } else if (view === "calculation" && object) {
    trail = `<a href="#objects">Объекты</a>${icon("next")}<a href="#object/${id}">${escape(object.name)}</a>${icon("next")}Расчёт`;
    showCalculation(id);
  } else if (view === "result" && saved[id]) {
    section = "calculations";
    trail = `<a href="#calculations">Расчёты</a>${icon("next")}${escape(saved[id].spec.name)}`;
    showResult(id);
  } else if (view === "calculations") {
    section = "calculations";
    trail = "Расчёты";
    showCalculations();
  } else {
    trail = "Объекты";
    showObjects();
  }
  document.querySelector("#breadcrumbs").innerHTML = trail;
  document.querySelectorAll("[data-section]").forEach(link => {
    if (link.dataset.section === section) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = `${screen.querySelector("h1").textContent} · Калькулятор ПДРЕ`;
}

window.addEventListener("hashchange", () => {
  window.scrollTo(0, 0);
  render();
});
render();
