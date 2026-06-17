let allEvents = [];
let selectedMonth = "all";

const calendarEl = document.querySelector("#calendar");
const tariffEl = document.querySelector("#tariff");
const updatedEl = document.querySelector("#updated");

async function loadCalendar() {
  const response = await fetch("./data/events.json");
  allEvents = await response.json();
  updatedEl.textContent = `Обновлено: ${new Date().toLocaleDateString("ru-RU")}`;
  renderCalendar();
}

function renderCalendar() {
  const events = allEvents
    .filter((event) => selectedMonth === "all" || event.month === selectedMonth)
    .filter((event) => tariffEl.value === "all" || event.tariff.includes(tariffEl.value))
    .sort((a, b) => `${a.date || "9999"} ${a.time || ""}`.localeCompare(`${b.date || "9999"} ${b.time || ""}`));

  if (!events.length) {
    calendarEl.innerHTML = `<div class="empty">По выбранным фильтрам событий нет.</div>`;
    return;
  }

  const months = groupBy(events, "month");
  calendarEl.innerHTML = Object.entries(months)
    .map(([month, monthEvents]) => `
      <section class="month-section">
        <h2 class="month-title">${escapeHtml(month)}</h2>
        <div class="event-list">
          ${monthEvents.map(renderEvent).join("")}
        </div>
      </section>
    `)
    .join("");
}

function renderEvent(event) {
  const tariffClass = event.tariff.includes("Инфинити")
    ? "infinity"
    : event.tariff.includes("Локал")
      ? "local"
      : event.tariff.includes("Глобал")
        ? "global"
        : "";
  const date = formatDate(event.date);
  const price = event.paid ? (event.price || "платно") : "внутри тарифа";
  const registration = event.registration_link
    ? `<p><b>Регистрация:</b> <a href="${escapeAttribute(event.registration_link)}" target="_blank" rel="noreferrer">открыть ссылку</a></p>`
    : "";

  return `
    <article class="event">
      <div class="date-box">
        <span class="day">${escapeHtml(date.day)}</span>
        <span>${escapeHtml(date.month)}</span>
        <span>${escapeHtml(event.time || "время уточняется")}</span>
      </div>
      <div class="event-body">
        <h3 class="event-title">${escapeHtml(event.title)}</h3>
        <div class="meta">
          <span class="tag ${tariffClass}">${escapeHtml(event.tariff)}</span>
          <span class="tag">${escapeHtml(event.format)}</span>
          <span class="tag ${event.paid ? "paid" : ""}">${escapeHtml(price)}</span>
        </div>
        <div class="text-grid">
          <p><b>Для чего встреча:</b> ${escapeHtml(event.pain)}</p>
          <p><b>Что получат участницы:</b> ${escapeHtml(event.result)}</p>
          ${event.speaker ? `<p><b>Спикер:</b> ${escapeHtml(event.speaker)}</p>` : ""}
          ${registration}
        </div>
      </div>
    </article>
  `;
}

function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const value = item[key] || "Без месяца";
    acc[value] = acc[value] || [];
    acc[value].push(item);
    return acc;
  }, {});
}

function formatDate(value) {
  if (!value) return { day: "TBD", month: "дата уточняется" };
  const date = new Date(`${value}T00:00:00`);
  return {
    day: date.toLocaleDateString("ru-RU", { day: "2-digit" }),
    month: date.toLocaleDateString("ru-RU", { month: "long", weekday: "short" }),
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

document.querySelectorAll("[data-month]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-month]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    selectedMonth = button.dataset.month;
    renderCalendar();
  });
});

tariffEl.addEventListener("change", renderCalendar);
loadCalendar();
