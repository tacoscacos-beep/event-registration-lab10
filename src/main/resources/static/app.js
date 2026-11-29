const helloText = document.getElementById("hello-text");
const courseBadge = document.getElementById("course-badge");
const totalEventsCount = document.getElementById("total-events-count");
const locationBreakdown = document.getElementById("location-breakdown");
const statusBanner = document.getElementById("status-banner");

const eventsList = document.getElementById("events-list");
const refreshBtn = document.getElementById("refresh-btn");

const eventForm = document.getElementById("event-form");
const formTitle = document.getElementById("form-title");
const titleInput = document.getElementById("title-input");
const locationInput = document.getElementById("location-input");
const formError = document.getElementById("form-error");
const submitEventBtn = document.getElementById("submit-event-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const searchForm = document.getElementById("search-form");
const eventIdInput = document.getElementById("event-id-input");
const searchResult = document.getElementById("search-result");

let editingEventId = null;

function setStatus(message, type = "success") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner status-${type}`;
}

function clearStatus() {
  statusBanner.textContent = "";
  statusBanner.className = "status-banner hidden";
}

function setFormError(message) {
  if (!message) {
    formError.textContent = "";
    formError.classList.add("hidden");
    return;
  }
  formError.textContent = message;
  formError.classList.remove("hidden");
}

function resetFormMode() {
  editingEventId = null;
  formTitle.textContent = "Добавить событие";
  submitEventBtn.textContent = "Создать событие";
  cancelEditBtn.classList.add("hidden");
  eventForm.reset();
  setFormError("");
}

function startEditEvent(event) {
  editingEventId = event.id;
  formTitle.textContent = `Редактировать событие #${event.id}`;
  titleInput.value = event.title ?? "";
  locationInput.value = event.location ?? "";
  submitEventBtn.textContent = "Сохранить изменения";
  cancelEditBtn.classList.remove("hidden");
  setFormError("");
  titleInput.focus();
}

function renderSummary(events) {
  const safeEvents = Array.isArray(events) ? events : [];
  totalEventsCount.textContent = String(safeEvents.length);

  locationBreakdown.textContent = "";
  if (safeEvents.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "muted";
    emptyLi.textContent = "Нет данных";
    locationBreakdown.appendChild(emptyLi);
    return;
  }

  const counts = new Map();
  for (const ev of safeEvents) {
    const loc = (ev.location ?? "").trim() || "Без локации";
    counts.set(loc, (counts.get(loc) ?? 0) + 1);
  }

  for (const [loc, count] of counts.entries()) {
    const li = document.createElement("li");
    li.className = "breakdown-pill";
    li.textContent = `${loc}: ${count}`;
    locationBreakdown.appendChild(li);
  }
}

function createEventCard(ev) {
  const item = document.createElement("div");
  item.className = "event-item";

  const top = document.createElement("div");
  top.className = "event-top";

  const titleEl = document.createElement("span");
  titleEl.className = "event-title";
  titleEl.textContent = ev.title ?? "";

  const idEl = document.createElement("span");
  idEl.className = "event-id";
  idEl.textContent = `#${ev.id}`;

  top.append(titleEl, idEl);

  const locEl = document.createElement("div");
  locEl.className = "event-location";
  locEl.textContent = ev.location ?? "";

  const actions = document.createElement("div");
  actions.className = "event-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-secondary";
  editBtn.textContent = "Изменить";
  editBtn.addEventListener("click", () => startEditEvent(ev));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-danger";
  deleteBtn.textContent = "Удалить";
  deleteBtn.addEventListener("click", () => handleDeleteEvent(ev.id, ev.title));

  actions.append(editBtn, deleteBtn);
  item.append(top, locEl, actions);
  return item;
}

async function loadMeta() {
  try {
    const [helloRes, infoRes] = await Promise.all([
      fetch("/api/hello"),
      fetch("/api/info"),
    ]);

    if (helloRes.ok) {
      const helloData = await helloRes.json();
      helloText.textContent = helloData.message || "API подключено";
    }

    if (infoRes.ok) {
      const infoData = await infoRes.json();
      courseBadge.textContent = `${infoData.course} • Sem ${infoData.semester}`;
    }
  } catch {
    helloText.textContent = "Не удалось подключиться к /api";
    courseBadge.textContent = "Offline";
  }
}

async function loadEvents({ showConnectionError = false } = {}) {
  eventsList.textContent = "";
  const loadingP = document.createElement("p");
  loadingP.className = "muted";
  loadingP.textContent = "Загрузка событий...";
  eventsList.appendChild(loadingP);

  try {
    const res = await fetch("/api/events");
    if (!res.ok) {
      throw new Error(`Ошибка сервера (${res.status})`);
    }
    const events = await res.json();
    renderSummary(events);

    eventsList.textContent = "";
    if (!Array.isArray(events) || events.length === 0) {
      const emptyP = document.createElement("p");
      emptyP.className = "muted";
      emptyP.textContent = "Событий пока нет. Добавьте первое событие справа.";
      eventsList.appendChild(emptyP);
      return;
    }

    for (const ev of events) {
      eventsList.appendChild(createEventCard(ev));
    }
  } catch (err) {
    renderSummary([]);
    eventsList.textContent = "";
    const errP = document.createElement("p");
    errP.className = "error-text";
    errP.textContent = `Не удалось загрузить события: ${err.message}`;
    eventsList.appendChild(errP);

    if (showConnectionError) {
      setStatus(`Ошибка соединения с сервером: ${err.message}`, "error");
    }
  }
}

async function handleDeleteEvent(id, title) {
  clearStatus();
  try {
    const res = await fetch(`/api/events/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      let errMsg = `Не удалось удалить событие (${res.status})`;
      try {
        const errData = await res.json();
        if (errData.error) errMsg = errData.error;
      } catch {
        // Тело ответа может отсутствовать
      }
      setStatus(errMsg, "error");
      return;
    }

    if (editingEventId === id) {
      resetFormMode();
    }
    setStatus(`Событие «${title ?? "#" + id}» удалено.`, "success");
    await loadEvents();
  } catch (err) {
    setStatus(`Ошибка соединения при удалении: ${err.message}`, "error");
  }
}

eventForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearStatus();

  const title = titleInput.value.trim();
  const location = locationInput.value.trim();

  if (!title || !location) {
    setFormError("Поля Title и Location обязательны и не могут быть пустыми.");
    return;
  }

  setFormError("");
  const isEditing = editingEventId !== null;
  const url = isEditing ? `/api/events/${editingEventId}` : "/api/events";
  const method = isEditing ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, location }),
    });

    if (!res.ok) {
      let errMsg = `Ошибка запроса (${res.status})`;
      try {
        const errData = await res.json();
        if (errData.error) errMsg = errData.error;
      } catch {
        // Игнорируем ошибку парсинга при не-JSON ответе
      }
      setFormError(errMsg);
      setStatus(errMsg, "error");
      return;
    }

    resetFormMode();
    setStatus(
      isEditing ? "Событие успешно обновлено." : "Новое событие успешно добавлено.",
      "success"
    );
    await loadEvents();
  } catch (err) {
    const connMsg = `Ошибка соединения с сервером: ${err.message}`;
    setFormError(connMsg);
    setStatus(connMsg, "error");
  }
});

cancelEditBtn.addEventListener("click", resetFormMode);
refreshBtn.addEventListener("click", () => {
  clearStatus();
  loadEvents({ showConnectionError: true });
});

searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = Number(eventIdInput.value);
  if (!Number.isInteger(id) || id < 1) return;

  searchResult.textContent = "";
  const loadingP = document.createElement("p");
  loadingP.className = "muted";
  loadingP.textContent = `Поиск события #${id}...`;
  searchResult.appendChild(loadingP);

  try {
    const res = await fetch(`/api/events/${id}`);
    const data = await res.json();

    searchResult.textContent = "";
    if (!res.ok) {
      const errP = document.createElement("p");
      errP.className = "error-text";
      errP.textContent = data.error || "Событие не найдено";
      searchResult.appendChild(errP);
      return;
    }

    const top = document.createElement("div");
    top.className = "event-top";

    const titleEl = document.createElement("span");
    titleEl.className = "event-title";
    titleEl.textContent = data.title ?? "";

    const idEl = document.createElement("span");
    idEl.className = "event-id";
    idEl.textContent = `#${data.id}`;

    top.append(titleEl, idEl);

    const locEl = document.createElement("div");
    locEl.className = "event-location";
    locEl.textContent = data.location ?? "";

    searchResult.append(top, locEl);
  } catch (err) {
    searchResult.textContent = "";
    const errP = document.createElement("p");
    errP.className = "error-text";
    errP.textContent = `Ошибка запроса: ${err.message}`;
    searchResult.appendChild(errP);
  }
});

loadMeta();
loadEvents();