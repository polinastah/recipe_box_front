import { clientLogger } from "./logger.js";

const API_URL = "http://127.0.0.1:8000";
const WS_URL = API_URL.replace(/^http/, "ws");

const STATIC_RECIPES = {
  1: {
    category: "Завтраки",
    title: "Классические пышные сырники",
    author: "Мария С.",
    authorAvatar: "https://i.pravatar.cc/64?img=47",
    time: "30 минут",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1200&auto=format&fit=crop",
    lead: "Идеальные сырники с хрустящей корочкой и кремовой серединкой. Минимум муки и максимум творога.",
  },
  2: {
    category: "Завтраки",
    title: "Сырники без глютена с черникой",
    author: "Алексей К.",
    authorAvatar: "https://i.pravatar.cc/64?img=12",
    time: "25 минут",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&auto=format&fit=crop",
    lead: "Нежный диетический рецепт на миндальной и рисовой муке со спелыми лесными ягодами.",
  },
  3: {
    category: "Выпечка",
    title: "Запеченные сырники в духовке",
    author: "Елена В.",
    authorAvatar: "https://i.pravatar.cc/64?img=33",
    time: "40 минут",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop",
    lead: "Готовятся без лишнего масла на пергаменте: получаются воздушными, как творожное суфле.",
  },
  4: {
    category: "Ужин",
    title: "Запеченный лосось в травах",
    author: "Алексей К.",
    authorAvatar: "https://i.pravatar.cc/64?img=12",
    time: "25 минут",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&auto=format&fit=crop",
    lead: "Нежное филе с хрустящей корочкой, ароматом тимьяна, розмарина и свежего лимона.",
  },
  5: {
    category: "Обед",
    title: "Классический русский борщ",
    author: "Елена В.",
    authorAvatar: "https://i.pravatar.cc/64?img=33",
    time: "1 ч 15 мин",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&auto=format&fit=crop",
    lead: "Наваристый традиционный борщ на говяжьем бульоне со сладкой свеклой и чесноком.",
  },
  6: {
    category: "Десерт",
    title: "Медовик по бабушкиному рецепту",
    author: "Мария С.",
    authorAvatar: "https://i.pravatar.cc/64?img=47",
    time: "2 часа",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1200&auto=format&fit=crop",
    lead: "Тающие во рту тонкие медовые коржи с нежнейшим кремом из домашней сметаны.",
  },
};

function getRecipeIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawId = Number(params.get("id"));
  return Number.isInteger(rawId) && rawId > 0 ? rawId : 1;
}

function applyStaticRecipeInfo(recipeId) {
  const info = STATIC_RECIPES[recipeId];
  if (!info) return;

  const titleEl = document.querySelector(".recipe-detail__title");
  const leadEl = document.querySelector(".recipe-detail__lead");
  const coverImg = document.querySelector(".recipe-detail__cover img");
  const authorName = document.querySelector(".recipe-detail__author-name");
  const authorImg = document.querySelector(".recipe-detail__author-avatar");
  const badgeCategory = document.querySelector(".recipe-detail__main > .badge");
  const crumbItems = document.querySelectorAll(".breadcrumbs > span:last-child, .breadcrumbs > a:nth-of-type(2)");

  if (titleEl) titleEl.textContent = info.title;
  if (leadEl) leadEl.textContent = info.lead;
  if (coverImg) {
    coverImg.src = info.image;
    coverImg.alt = info.title;
  }
  if (authorName) authorName.textContent = info.author;
  if (authorImg) {
    authorImg.src = info.authorAvatar;
    authorImg.alt = info.author;
  }
  if (badgeCategory) badgeCategory.textContent = info.category;
  if (crumbItems.length >= 2) {
    crumbItems[0].textContent = info.category;
    crumbItems[1].textContent = info.title;
  }
  document.title = `${info.title} — Сборник рецептов`;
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
  return (
    date.getHours().toString().padStart(2, "0") +
    ":" +
    date.getMinutes().toString().padStart(2, "0")
  );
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

  const recipeId = getRecipeIdFromUrl();
  applyStaticRecipeInfo(recipeId);

  const currentUser = await getCurrentUser();

  section.innerHTML = `
    <div class="recipe-chat__header">
      <div>
        <h2 class="recipe-chat__title">Чат рецепта</h2>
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
    inputEl.placeholder = "Задать вопрос по рецепту...";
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
  const wsUserId = currentUser ? currentUser.id : 0;

  function connectRoom() {
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    socket = new WebSocket(`${WS_URL}/ws/recipe/${recipeId}/chat/${wsUserId}`);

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
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectRoom, 3000);
    });

    socket.addEventListener("error", (err) => {
      clientLogger.error("Ошибка WebSocket комнаты рецепта", err, { recipeId });
    });
  }

  connectRoom();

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