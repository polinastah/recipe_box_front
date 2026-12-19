import { clientLogger } from "./logger.js";

const API_URL = "http://127.0.0.1:8000";
const WS_URL = API_URL.replace(/^http/, "ws");

function getRecipeIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawId = Number(params.get("id"));
  return Number.isInteger(rawId) && rawId > 0 ? rawId : 1;
}

async function getCurrentUser() {
  const token = localStorage.getItem("access_token");
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true",
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !data.id) return null;
    return data;
  } catch {
    return null;
  }
}

function formatCommentTime(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return "";

  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");

  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

function createAvatarElement(username, avatarUrl) {
  const wrap = document.createElement("div");
  wrap.className = "recipe-chat__avatar";

  if (avatarUrl) {
    const img = document.createElement("img");
    img.src = avatarUrl.startsWith("http") ? avatarUrl : `${API_URL}${avatarUrl}`;
    img.alt = username || "Пользователь";
    wrap.appendChild(img);
  } else {
    const letter = (username || "?").trim().charAt(0).toUpperCase() || "?";
    wrap.textContent = letter;
  }
  return wrap;
}

async function initRecipeChat() {
  const section = document.getElementById("recipe-chat");
  if (!section) return;

  // Сразу скрываем секцию до проверки, чтобы комментарии не мелькали на приватных рецептах
  section.style.display = "none";

  const recipeId = getRecipeIdFromUrl();
  const token = localStorage.getItem("access_token");

  try {
    const rRes = await fetch(`${API_URL}/recipes/${recipeId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (rRes.status === 403) {
      return;
    }
    if (rRes.ok) {
      const rData = await rRes.json();
      if (rData.is_private) {
        return;
      }
    }
  } catch {
    // Если сервер временно не ответил на проверку рецепта, не ломаем страницу
  }

  section.style.display = "";

  const currentUser = await getCurrentUser();

  section.innerHTML = `
    <div class="recipe-chat__header">
      <div>
        <h2 class="recipe-chat__title">Комментарии</h2>
        <p class="recipe-chat__subtitle">Готовим вместе: задавайте вопросы и делитесь советами</p>
      </div>
    </div>
    <div class="recipe-chat__messages" id="recipe-chat-messages">
      <div class="recipe-chat__empty" id="recipe-chat-empty">
        Пока нет комментариев. Задайте первый вопрос по рецепту!
      </div>
    </div>
    <div class="recipe-chat__footer" id="recipe-chat-footer"></div>
  `;

  const messagesEl = document.getElementById("recipe-chat-messages");
  const emptyEl = document.getElementById("recipe-chat-empty");
  const footerEl = document.getElementById("recipe-chat-footer");

  // Настраиваем нижнюю панель (для вошедших — форма, для гостей — предложение войти)
  let inputEl = null;
  let sendBtn = null;

  if (currentUser) {
    const form = document.createElement("form");
    form.className = "recipe-chat__form";

    const myAvatar = createAvatarElement(currentUser.username, currentUser.avatar_url);
    inputEl = document.createElement("input");
    inputEl.type = "text";
    inputEl.className = "recipe-chat__input";
    inputEl.placeholder = "Написать комментарий...";
    inputEl.autocomplete = "off";

    sendBtn = document.createElement("button");
    sendBtn.type = "submit";
    sendBtn.className = "recipe-chat__submit";
    sendBtn.textContent = "Отправить";

    form.appendChild(myAvatar);
    form.appendChild(inputEl);
    form.appendChild(sendBtn);
    footerEl.appendChild(form);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendComment();
    });
  } else {
    footerEl.innerHTML = `
      <div class="recipe-chat__guest-notice">
        <span>Оставлять комментарии могут только зарегистрированные пользователи.</span>
        <a href="/src/pages/login/login.html" class="recipe-chat__login-link">Войти</a>
      </div>
    `;
  }

  const renderedIds = new Set();

  function renderComment(item) {
    if (item.id && renderedIds.has(item.id)) return;
    if (item.id) renderedIds.add(item.id);

    if (emptyEl) emptyEl.style.display = "none";

    const isMine = currentUser && Number(item.user_id) === Number(currentUser.id);
    const row = document.createElement("div");
    row.className = `recipe-chat__item ${
      isMine ? "recipe-chat__item--mine" : "recipe-chat__item--other"
    }`;

    const avatar = createAvatarElement(item.username, item.avatar_url);

    const content = document.createElement("div");
    content.className = "recipe-chat__content";

    const meta = document.createElement("div");
    meta.className = "recipe-chat__meta";

    const authorSpan = document.createElement("span");
    authorSpan.className = "recipe-chat__author";
    authorSpan.textContent = isMine ? "Вы" : item.username || `Пользователь #${item.user_id}`;

    const timeSpan = document.createElement("span");
    timeSpan.className = "recipe-chat__time";
    timeSpan.textContent = formatCommentTime(item.created_at);

    if (isMine) {
      meta.appendChild(timeSpan);
      meta.appendChild(authorSpan);
    } else {
      meta.appendChild(authorSpan);
      meta.appendChild(timeSpan);
    }

    const textEl = document.createElement("p");
    textEl.className = "recipe-chat__text";
    textEl.textContent = item.comment;

    content.appendChild(meta);
    content.appendChild(textEl);

    if (isMine) {
      row.appendChild(content);
      row.appendChild(avatar);
    } else {
      row.appendChild(avatar);
      row.appendChild(content);
    }

    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // 1. Загружаем сохранённую историю комментариев
  try {
    const res = await fetch(`${API_URL}/recipes/${recipeId}/comments`, {
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (res.ok) {
      const history = await res.json();
      history.forEach(renderComment);
    }
  } catch (err) {
    clientLogger.warn("Не удалось загрузить историю комментариев рецепта", {
      recipeId,
      error: err.message,
    });
  }

  // 2. Подключаемся к WebSocket-комнате рецепта (гости с user_id = 0 только читают)
  let socket = null;
  let reconnectTimer = null;
  let isPageHidden = false;
  const wsUserId = currentUser ? currentUser.id : 0;

  function connectRoom() {
    if (isPageHidden) return;
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const wsToken = localStorage.getItem("access_token");
    const tokenQuery = wsToken ? `?token=${encodeURIComponent(wsToken)}` : "";
    socket = new WebSocket(`${WS_URL}/ws/recipe/${recipeId}/chat/${wsUserId}${tokenQuery}`);

    socket.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "comment") {
          renderComment(data);
        }
      } catch {
        // Игнорируем некорректный формат
      }
    });

    socket.addEventListener("close", () => {
      if (isPageHidden) return;
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectRoom, 3000);
    });

    socket.addEventListener("error", (err) => {
      if (isPageHidden) return;
      clientLogger.error("Ошибка WebSocket комнаты рецепта", err, { recipeId });
    });
  }

  connectRoom();

  window.addEventListener("pagehide", () => {
    isPageHidden = true;
    clearTimeout(reconnectTimer);
    if (socket) {
      const oldSocket = socket;
      socket = null;
      oldSocket.close();
    }
  });

  window.addEventListener("pageshow", (event) => {
    isPageHidden = false;
    if (event.persisted) {
      connectRoom();
    }
  });

  function sendComment() {
    if (!currentUser || !inputEl) return;
    const text = inputEl.value.trim();
    if (!text) return;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      connectRoom();
      return;
    }

    socket.send(text);
    inputEl.value = "";
    inputEl.focus();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRecipeChat);
} else {
  initRecipeChat();
}