import { clientLogger } from "./logger.js";

const API_URL = "http://127.0.0.1:8000";
const WS_URL = API_URL.replace(/^http/, "ws");
const STORAGE_HISTORY_KEY = "recipe_box_chat_history";
const STORAGE_OPEN_KEY = "recipe_box_chat_open";
const GUEST_ID_KEY = "recipe_box_chat_guest_id";

function getOrCreateGuestId() {
  let guestId = localStorage.getItem(GUEST_ID_KEY);
  if (!guestId) {
    guestId = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem(GUEST_ID_KEY, guestId);
  }
  return Number(guestId);
}

function normalizeRole(userData) {
  let rawRole = "user";

  if (typeof userData.role === "string" && userData.role.trim()) {
    rawRole = userData.role.trim().toLowerCase();
  } else if (userData.role && typeof userData.role.name === "string") {
    rawRole = userData.role.name.trim().toLowerCase();
  } else if (userData.role_id === 3 || userData.is_admin === true) {
    rawRole = "admin";
  }

  if (rawRole === "guest") return "user";
  return rawRole;
}

async function getCurrentChatUser() {
  const token = localStorage.getItem("access_token");
  if (!token) {
    return {
      id: getOrCreateGuestId(),
      role: "user",
      username: "Гость",
      isAuthenticated: false,
    };
  }

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true",
      },
    });

    if (!response.ok) {
      return {
        id: getOrCreateGuestId(),
        role: "user",
        username: "Гость",
        isAuthenticated: false,
      };
    }

    const userData = await response.json();
    return {
      id: Number(userData.id) || getOrCreateGuestId(),
      role: normalizeRole(userData),
      username: userData.username || "Вы",
      isAuthenticated: true,
    };
  } catch (error) {
    clientLogger.warn("Не удалось получить профиль для чата", {
      error: error.message,
    });
    return {
      id: getOrCreateGuestId(),
      role: "user",
      username: "Гость",
      isAuthenticated: false,
    };
  }
}

function formatTime(date = new Date()) {
  return (
    date.getHours().toString().padStart(2, "0") +
    ":" +
    date.getMinutes().toString().padStart(2, "0")
  );
}

function loadHistory() {
  try {
    const raw = sessionStorage.getItem(STORAGE_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveMessageToHistory(msg) {
  const history = loadHistory();
  history.push(msg);
  if (history.length > 100) {
    history.shift();
  }
  sessionStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
}

async function initChatWidget() {
  if (document.getElementById("chat-widget")) return;

  const currentUser = await getCurrentChatUser();
  const isStaff = currentUser.role === "admin" || currentUser.role === "moderator";

  // 1. Вставляем кнопку (FAB) и окно чата на страницу
  const fabHTML = `
    <button class="chat-fab" id="chat-fab" aria-label="Открыть чат">
      💬
      <span class="chat-fab__badge" id="chat-badge" hidden>0</span>
    </button>
  `;
  document.body.insertAdjacentHTML("beforeend", fabHTML);

  const tabsHTML = isStaff
    ? `
      <div class="chat-widget__tabs" id="chat-tabs">
        <button type="button" class="chat-widget__tab chat-widget__tab--active" data-mode="support">
          💬 Поддержка
        </button>
        <button type="button" class="chat-widget__tab" data-mode="broadcast">
          📢 Рассылка всем
        </button>
      </div>
    `
    : `<div class="chat-widget__subheader">Чат со службой поддержки</div>`;

  const chatHTML = `
    <div class="chat-widget" id="chat-widget">
      <div class="chat-widget__header">
        <div class="chat-widget__header-left">
          <button class="chat-widget__back" id="chat-close" aria-label="Закрыть чат">←</button>
          <div class="chat-widget__avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
            </svg>
          </div>
          <div class="chat-widget__info">
            <h3 class="chat-widget__title">Служба поддержки</h3>
            <span class="chat-widget__status chat-widget__status--connecting" id="chat-status">Подключение...</span>
          </div>
        </div>
      </div>
      ${tabsHTML}
      <div class="chat-widget__body" id="chat-body">
        <div class="chat-widget__date">Сегодня</div>
        <div class="chat-message chat-message--support">
          <div class="chat-message__author">Служба поддержки</div>
          <div class="chat-message__text">Здравствуйте! Здесь вы можете написать в поддержку или получить важные объявления.</div>
          <div class="chat-message__meta"><span>Сейчас</span></div>
        </div>
      </div>
      <div class="chat-widget__footer">
        <div class="chat-widget__input-group">
          <input type="text" class="chat-widget__input" id="chat-input" placeholder="Напишите ваш вопрос...">
          <button class="chat-widget__send" id="chat-send" aria-label="Отправить">➤</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", chatHTML);

  const fab = document.getElementById("chat-fab");
  const badge = document.getElementById("chat-badge");
  const widget = document.getElementById("chat-widget");
  const closeBtn = document.getElementById("chat-close");
  const statusEl = document.getElementById("chat-status");
  const chatInput = document.getElementById("chat-input");
  const chatSend = document.getElementById("chat-send");
  const chatBody = document.getElementById("chat-body");
  const chatTabs = document.getElementById("chat-tabs");

  let sendMode = isStaff ? "broadcast" : "support";
  let unreadCount = 0;
  let socket = null;
  let reconnectTimer = null;

  // Для админа по умолчанию можно оставить "support", переключатель меняет placeholder
  if (chatTabs) {
    sendMode = "support";
    chatTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".chat-widget__tab");
      if (!btn) return;

      sendMode = btn.dataset.mode;
      chatTabs.querySelectorAll(".chat-widget__tab").forEach((el) => {
        el.classList.toggle("chat-widget__tab--active", el === btn);
      });

      chatInput.placeholder =
        sendMode === "broadcast"
          ? "Текст рассылки всем онлайн-пользователям..."
          : "Напишите сообщение в поддержку...";
      chatInput.focus();
    });
  }

  function renderMessage({ type, author, text, time }, shouldSave = true) {
    const msgEl = document.createElement("div");

    let modifier = "chat-message--support";
    if (type === "mine") modifier = "chat-message--mine";
    if (type === "announcement") modifier = "chat-message--announcement";

    msgEl.className = `chat-message ${modifier}`;

    const authorEl = document.createElement("div");
    authorEl.className = "chat-message__author";
    authorEl.textContent = author;

    const textEl = document.createElement("div");
    textEl.className = "chat-message__text";
    textEl.textContent = text;

    const metaEl = document.createElement("div");
    metaEl.className = "chat-message__meta";

    const timeSpan = document.createElement("span");
    timeSpan.textContent = time;
    metaEl.appendChild(timeSpan);

    if (type === "mine") {
      const checkSpan = document.createElement("span");
      checkSpan.textContent = "✓";
      metaEl.appendChild(checkSpan);
    }

    msgEl.appendChild(authorEl);
    msgEl.appendChild(textEl);
    msgEl.appendChild(metaEl);

    chatBody.appendChild(msgEl);
    chatBody.scrollTop = chatBody.scrollHeight;

    if (shouldSave) {
      saveMessageToHistory({ type, author, text, time });
    }
  }

  const savedHistory = loadHistory();
  savedHistory.forEach((msg) => renderMessage(msg, false));

  function openChat() {
    widget.classList.add("chat-widget--active");
    fab.style.display = "none";
    unreadCount = 0;
    badge.hidden = true;
    badge.textContent = "0";
    sessionStorage.setItem(STORAGE_OPEN_KEY, "true");
    chatBody.scrollTop = chatBody.scrollHeight;
    chatInput.focus();
  }

  function closeChat() {
    widget.classList.remove("chat-widget--active");
    fab.style.display = "flex";
    sessionStorage.setItem(STORAGE_OPEN_KEY, "false");
  }

  fab.addEventListener("click", openChat);
  closeBtn.addEventListener("click", closeChat);

  if (sessionStorage.getItem(STORAGE_OPEN_KEY) === "true") {
    openChat();
  }

  function setStatus(state, text) {
    statusEl.className = `chat-widget__status chat-widget__status--${state}`;
    statusEl.textContent = text;
  }

  // 2. Подключаемся к WebSocket
  function connectWebSocket() {
    if (
      socket &&
      (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    setStatus("connecting", "Подключение...");
    const wsEndpoint = `${WS_URL}/ws/chat/${currentUser.id}?role=${encodeURIComponent(
      currentUser.role
    )}`;
    socket = new WebSocket(wsEndpoint);

    socket.addEventListener("open", () => {
      setStatus("online", "В сети");
      clientLogger.info("WebSocket чата подключен", {
        userId: currentUser.id,
        role: currentUser.role,
      });
    });

    socket.addEventListener("message", (event) => {
      const rawText = event.data;

      // Групповая рассылка всем онлайн-пользователям от админа/модератора
      if (rawText.startsWith("[РАССЫЛКА ОТ АДМИНА]: ")) {
        const announcementText = rawText.replace("[РАССЫЛКА ОТ АДМИНА]: ", "");
        renderMessage({
          type: "announcement",
          author: "📢 Объявление от администратора",
          text: announcementText,
          time: formatTime(),
        });
      } else if (rawText.startsWith("[Техподдержка] ")) {
        const parts = rawText.replace("[Техподдержка] ", "").split(": ");
        const author = parts[0] || "Пользователь";
        const displayText = parts.slice(1).join(": ") || rawText;
        renderMessage({
          type: "support",
          author,
          text: displayText,
          time: formatTime(),
        });
      } else {
        renderMessage({
          type: "support",
          author: "Служба поддержки",
          text: rawText,
          time: formatTime(),
        });
      }

      if (!widget.classList.contains("chat-widget--active")) {
        unreadCount += 1;
        badge.textContent = String(unreadCount);
        badge.hidden = false;
      }
    });

    socket.addEventListener("close", () => {
      setStatus("offline", "Не в сети");
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectWebSocket, 3000);
    });

    socket.addEventListener("error", (error) => {
      setStatus("offline", "Ошибка связи");
      clientLogger.error("Ошибка WebSocket в чате", error);
    });
  }

  connectWebSocket();

  // 3. Отправка сообщения
  function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      renderMessage(
        {
          type: "support",
          author: "Система",
          text: "Нет соединения с сервером. Пытаемся переподключиться...",
          time: formatTime(),
        },
        false
      );
      connectWebSocket();
      return;
    }

    // Если пользователь вручную ввёл команду (!broadcast / !support), отправляем как есть
    if (text.startsWith("!")) {
      socket.send(text);
      if (!text.startsWith("!broadcast ")) {
        renderMessage({
          type: "mine",
          author: currentUser.username,
          text,
          time: formatTime(),
        });
      }
    } else if (sendMode === "broadcast" && isStaff) {
      // Бэкенд вернёт "[РАССЫЛКА ОТ АДМИНА]: ..." всем онлайн-пользователям, включая отправителя
      socket.send(`!broadcast ${text}`);
    } else {
      socket.send(`!support ${text}`);
      renderMessage({
        type: "mine",
        author: currentUser.username,
        text,
        time: formatTime(),
      });
    }

    chatInput.value = "";
  }

  chatSend.addEventListener("click", sendMessage);
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initChatWidget);
} else {
  initChatWidget();
}
// Переход на страницу рецепта при клике на любое место карточки .recipe-card
document.addEventListener("click", (event) => {
  const card = event.target.closest(".recipe-card");
  if (!card) return;

  // Не переходим, если кликнули по кнопке избранного, списку ингредиентов или уже по самой ссылке
  if (event.target.closest("a, button, summary, details, input, label")) {
    return;
  }

  const link = card.querySelector(".recipe-card__title-link");
  if (link && link.href) {
    window.location.href = link.href;
  }
});