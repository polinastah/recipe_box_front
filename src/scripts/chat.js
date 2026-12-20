import { API_URL } from "./api.js";
import { clientLogger } from "./logger.js";
import { onLanguageChange, t } from "./i18n.js";

const WS_URL = API_URL.replace(/^http/, "ws");
const STORAGE_HISTORY_KEY = "recipe_box_chat_history";
const STORAGE_UNREAD_KEY = "recipe_box_chat_unread";
const STORAGE_OPEN_KEY = "recipe_box_chat_open";
const STORAGE_MODE_KEY = "recipe_box_chat_mode";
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
      username: null,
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
        username: null,
        isAuthenticated: false,
      };
    }

    const userData = await response.json();
    return {
      id: Number(userData.id) || getOrCreateGuestId(),
      role: normalizeRole(userData),
      username: userData.username || null,
      isAuthenticated: true,
    };
  } catch (error) {
    clientLogger.warn("Не удалось получить профиль для чата", {
      error: error.message,
    });
    return {
      id: getOrCreateGuestId(),
      role: "user",
      username: null,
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

function loadHistory(userHistoryKey) {
  try {
    const raw = sessionStorage.getItem(userHistoryKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(userHistoryKey, history) {
  const trimmed = history.slice(-100);
  sessionStorage.setItem(userHistoryKey, JSON.stringify(trimmed));
}

function parseSupportSender(text) {
  const match = String(text || "").match(/Пользователь:\s*"id=(\d+)",\s*"([^"]+)"/);
  if (!match) return null;
  return { id: Number(match[1]), name: match[2] };
}

async function initChatWidget() {
  if (document.getElementById("chat-widget")) return;

  const currentUser = await getCurrentChatUser();
  const displayUsername = () =>
    currentUser.username || (currentUser.isAuthenticated ? t("common.you") : t("common.guest"));

  const userHistoryKey = `${STORAGE_HISTORY_KEY}_${currentUser.id}`;
  const userUnreadKey = `${STORAGE_UNREAD_KEY}_${currentUser.id}`;
  const isStaff = currentUser.role === "admin" || currentUser.role === "moderator";

  const fabHTML = `
    <button class="chat-fab" id="chat-fab" aria-label="${t("chat.open")}">
      💬
      <span class="chat-fab__badge" id="chat-badge" hidden>0</span>
    </button>
  `;
  document.body.insertAdjacentHTML("beforeend", fabHTML);

  const tabsHTML = isStaff
    ? `
      <div class="chat-widget__tabs" id="chat-tabs">
        <button type="button" class="chat-widget__tab" data-mode="support">
          ${t("chat.tabSupport")}
        </button>
        <button type="button" class="chat-widget__tab" data-mode="broadcast">
          ${t("chat.tabBroadcast")}
        </button>
      </div>
    `
    : `<div class="chat-widget__subheader" id="chat-subheader">${t("chat.subheader")}</div>`;

  const chatHTML = `
    <div class="chat-widget" id="chat-widget">
      <div class="chat-widget__header">
        <div class="chat-widget__header-left">
          <button class="chat-widget__back" id="chat-close" aria-label="${t("chat.close")}">←</button>
          <div class="chat-widget__avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
            </svg>
          </div>
          <div class="chat-widget__info">
            <h3 class="chat-widget__title" id="chat-widget-title">${t("chat.title")}</h3>
            <span class="chat-widget__status chat-widget__status--connecting" id="chat-status">${t("chat.connecting")}</span>
          </div>
        </div>
      </div>
      ${tabsHTML}
      <div class="chat-widget__body" id="chat-body"></div>
      <div class="chat-widget__footer">
        <div class="chat-widget__reply-bar" id="chat-reply-bar" hidden>
          <span id="chat-reply-label"></span>
          <button type="button" class="chat-widget__reply-clear" id="chat-reply-clear" title="${t("chat.replyCancel")}">✕</button>
        </div>
        <div class="chat-widget__input-group">
          <textarea class="chat-widget__input" id="chat-input" rows="1" placeholder="${t("chat.phQuestion")}"></textarea>
          <button class="chat-widget__send" id="chat-send" aria-label="${t("chat.send")}">➤</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", chatHTML);

  const fab = document.getElementById("chat-fab");
  const badge = document.getElementById("chat-badge");
  const widget = document.getElementById("chat-widget");
  const closeBtn = document.getElementById("chat-close");
  const titleEl = document.getElementById("chat-widget-title");
  const subheaderEl = document.getElementById("chat-subheader");
  const statusEl = document.getElementById("chat-status");
  const chatInput = document.getElementById("chat-input");
  const chatSend = document.getElementById("chat-send");
  const chatBody = document.getElementById("chat-body");
  const chatTabs = document.getElementById("chat-tabs");
  const replyBar = document.getElementById("chat-reply-bar");
  const replyLabel = document.getElementById("chat-reply-label");
  const replyClear = document.getElementById("chat-reply-clear");

  let sendMode = isStaff
    ? sessionStorage.getItem(STORAGE_MODE_KEY) || "support"
    : "support";

  let chatHistory = loadHistory(userHistoryKey);
  let unreadCount = Number(sessionStorage.getItem(userUnreadKey) || "0");
  let replyTarget = null;
  let lastOwnBroadcast = null;
  let socket = null;
  let reconnectTimer = null;
  let isPageHidden = false;
  let lastStatusState = "connecting";
  let lastStatusKey = "chat.connecting";

  function autoResizeInput() {
    chatInput.style.height = "auto";
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
  }

  chatInput.addEventListener("input", autoResizeInput);

  function autoResizeInput() {
    chatInput.style.height = "auto";
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
  }

  chatInput.addEventListener("input", autoResizeInput);

  function syncBadgeUI() {
    const isChatOpen = widget.classList.contains("chat-widget--active");
    if (unreadCount > 0 && !isChatOpen) {
      badge.textContent = String(unreadCount);
      badge.hidden = false;
    } else {
      badge.hidden = true;
      badge.textContent = "0";
    }
  }

  function updateInputAndReplyUI() {
    if (replyBar && replyLabel) {
      if (isStaff && sendMode === "support" && replyTarget) {
        replyLabel.textContent = t("chat.replyLabel", {
          name: replyTarget.name,
          id: replyTarget.id,
        });
        replyBar.hidden = false;
      } else {
        replyBar.hidden = true;
      }
    }

    if (isStaff) {
      if (sendMode === "broadcast") {
        chatInput.placeholder = t("chat.phBroadcast");
      } else if (replyTarget) {
        chatInput.placeholder = t("chat.phReply", {
          name: replyTarget.name,
          id: replyTarget.id,
        });
      } else {
        chatInput.placeholder = t("chat.phStaffIdle");
      }
    } else {
      chatInput.placeholder = t("chat.phQuestion");
    }
  }

  function setReplyTarget(target) {
    replyTarget = target;
    updateInputAndReplyUI();
    if (target) chatInput.focus();
  }

  if (replyClear) {
    replyClear.addEventListener("click", () => setReplyTarget(null));
  }

  function createMessageNode(msg) {
    const { type, author, text, time } = msg;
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

    const parsedSender = msg.replyToId
      ? { id: msg.replyToId, name: msg.replyToName }
      : parseSupportSender(text);

    if (isStaff && type === "support" && parsedSender) {
      const replyBtn = document.createElement("button");
      replyBtn.type = "button";
      replyBtn.className = "chat-message__reply-btn";
      replyBtn.textContent = t("chat.reply");
      replyBtn.addEventListener("click", () => setReplyTarget(parsedSender));
      msgEl.appendChild(replyBtn);
    }

    msgEl.appendChild(metaEl);
    return msgEl;
  }

  function getMsgChannel(msg) {
    if (msg.channel) return msg.channel;
    return msg.type === "announcement" ? "broadcast" : "support";
  }

  function renderFeed() {
    chatBody.innerHTML = `<div class="chat-widget__date">${t("chat.today")}</div>`;

    if (isStaff && sendMode === "broadcast") {
      chatBody.appendChild(
        createMessageNode({
          type: "announcement",
          author: t("chat.broadcastAuthor"),
          text: t("chat.broadcastIntro"),
          time: t("chat.info"),
        })
      );
    } else {
      chatBody.appendChild(
        createMessageNode({
          type: "support",
          author: t("chat.title"),
          text: isStaff ? t("chat.staffIntro") : t("chat.guestIntro"),
          time: t("chat.now"),
        })
      );
    }

    const visibleMessages = isStaff
      ? chatHistory.filter((msg) => getMsgChannel(msg) === sendMode)
      : chatHistory;

    visibleMessages.forEach((msg) => {
      chatBody.appendChild(createMessageNode(msg));
    });

    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function syncModeUI() {
    if (chatTabs) {
      chatTabs.querySelectorAll(".chat-widget__tab").forEach((el) => {
        el.classList.toggle("chat-widget__tab--active", el.dataset.mode === sendMode);
        el.textContent = el.dataset.mode === "broadcast" ? t("chat.tabBroadcast") : t("chat.tabSupport");
      });
    }
    if (titleEl) titleEl.textContent = t("chat.title");
    if (subheaderEl) subheaderEl.textContent = t("chat.subheader");
    if (fab) fab.setAttribute("aria-label", t("chat.open"));
    if (closeBtn) closeBtn.setAttribute("aria-label", t("chat.close"));
    if (chatSend) chatSend.setAttribute("aria-label", t("chat.send"));
    if (replyClear) replyClear.title = t("chat.replyCancel");
    statusEl.textContent = t(lastStatusKey);

    updateInputAndReplyUI();
    renderFeed();
  }

  function appendMessage(msg, shouldSave = true) {
    const item = { channel: getMsgChannel(msg), ...msg };
    if (shouldSave) {
      chatHistory.push(item);
      if (chatHistory.length > 100) chatHistory = chatHistory.slice(-100);
      saveHistory(userHistoryKey, chatHistory);
    }

    if (!isStaff || item.channel === sendMode) {
      chatBody.appendChild(createMessageNode(item));
      chatBody.scrollTop = chatBody.scrollHeight;
    }
  }

  if (chatTabs) {
    chatTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".chat-widget__tab");
      if (!btn) return;

      sendMode = btn.dataset.mode;
      sessionStorage.setItem(STORAGE_MODE_KEY, sendMode);
      syncModeUI();
      chatInput.focus();
    });
  }

  syncModeUI();
  onLanguageChange(syncModeUI);

  function openChat() {
    widget.classList.add("chat-widget--active");
    fab.style.display = "none";
    unreadCount = 0;
    sessionStorage.setItem(userUnreadKey, "0");
    syncBadgeUI();
    sessionStorage.setItem(STORAGE_OPEN_KEY, "true");
    chatBody.scrollTop = chatBody.scrollHeight;
    chatInput.focus();
  }

  function closeChat() {
    widget.classList.remove("chat-widget--active");
    fab.style.display = "flex";
    sessionStorage.setItem(STORAGE_OPEN_KEY, "false");
    syncBadgeUI();
  }

  fab.addEventListener("click", openChat);
  closeBtn.addEventListener("click", closeChat);

  if (sessionStorage.getItem(STORAGE_OPEN_KEY) === "true") {
    openChat();
  } else {
    syncBadgeUI();
  }

  function setStatus(state, key) {
    lastStatusState = state;
    lastStatusKey = key;
    statusEl.className = `chat-widget__status chat-widget__status--${state}`;
    statusEl.textContent = t(key);
  }

  function connectWebSocket() {
    if (isPageHidden) return;
    if (
      socket &&
      (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    setStatus("connecting", "chat.connecting");
    const token = localStorage.getItem("access_token");
    const tokenParam = token ? `&token=${encodeURIComponent(token)}` : "";
    const wsEndpoint = `${WS_URL}/ws/chat/${currentUser.id}?role=${encodeURIComponent(
      currentUser.role
    )}${tokenParam}`;
    socket = new WebSocket(wsEndpoint);

    socket.addEventListener("open", () => {
      setStatus("online", "chat.online");
      clientLogger.info("WebSocket чата подключен", {
        userId: currentUser.id,
        role: currentUser.role,
      });
    });

    socket.addEventListener("message", (event) => {
      const rawText = event.data;

      if (rawText.startsWith("[РАССЫЛКА ОТ АДМИНА]: ")) {
        const announcementText = rawText.replace("[РАССЫЛКА ОТ АДМИНА]: ", "");
        if (
          lastOwnBroadcast &&
          lastOwnBroadcast.text === announcementText &&
          Date.now() - lastOwnBroadcast.ts < 5000
        ) {
          lastOwnBroadcast = null;
          return;
        }
        appendMessage({
          channel: "broadcast",
          type: "announcement",
          author: t("chat.broadcastAuthor"),
          text: announcementText,
          time: formatTime(),
        });
      } else if (rawText.startsWith("[Техподдержка] ")) {
        const complaintText = rawText.replace("[Техподдержка] ", "");
        const sender = parseSupportSender(complaintText);
        appendMessage({
          channel: "support",
          type: "support",
          author: t("chat.appealAuthor"),
          text: complaintText,
          time: formatTime(),
          replyToId: sender?.id || null,
          replyToName: sender?.name || null,
        });
      } else if (rawText.startsWith("[Ответ поддержки] ")) {
        const replyText = rawText.replace("[Ответ поддержки] ", "");
        appendMessage({
          channel: "support",
          type: "support",
          author: t("chat.replyAuthor"),
          text: replyText,
          time: formatTime(),
        });
      } else {
        appendMessage({
          channel: "support",
          type: "support",
          author: t("chat.title"),
          text: rawText,
          time: formatTime(),
        });
      }

      if (!widget.classList.contains("chat-widget--active")) {
        unreadCount += 1;
        sessionStorage.setItem(userUnreadKey, String(unreadCount));
        syncBadgeUI();
      }
    });

    socket.addEventListener("close", () => {
      if (isPageHidden) return;
      setStatus("offline", "chat.offline");
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectWebSocket, 3000);
    });

    socket.addEventListener("error", (error) => {
      if (isPageHidden) return;
      setStatus("offline", "chat.connError");
      clientLogger.error("Ошибка WebSocket в чате", error);
    });
  }

  connectWebSocket();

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
      connectWebSocket();
    }
  });

  function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      appendMessage(
        {
          channel: sendMode,
          type: "support",
          author: t("chat.system"),
          text: t("chat.reconnecting"),
          time: formatTime(),
        },
        false
      );
      connectWebSocket();
      return;
    }

    if (text.startsWith("!")) {
      socket.send(text);
      if (!text.startsWith("!broadcast ")) {
        appendMessage({
          channel: "support",
          type: "mine",
          author: displayUsername(),
          text,
          time: formatTime(),
        });
      }
    } else if (sendMode === "broadcast" && isStaff) {
      lastOwnBroadcast = { text, ts: Date.now() };
      socket.send(`!broadcast ${text}`);
      appendMessage({
        channel: "broadcast",
        type: "announcement",
        author: t("chat.broadcastAuthor"),
        text,
        time: formatTime(),
      });
    } else if (isStaff) {
      if (!replyTarget) {
        appendMessage(
          {
            channel: "support",
            type: "support",
            author: t("chat.hint"),
            text: t("chat.needReplyTarget"),
            time: formatTime(),
          },
          false
        );
        return;
      }
      socket.send(`!reply ${replyTarget.id} ${text}`);
      appendMessage({
        channel: "support",
        type: "mine",
        author: t("chat.toUser", { name: replyTarget.name, id: replyTarget.id }),
        text,
        time: formatTime(),
      });
    } else {
      socket.send(`!support ${text}`);
      appendMessage({
        channel: "support",
        type: "mine",
        author: displayUsername(),
        text,
        time: formatTime(),
      });
    }

    chatInput.value = "";
    autoResizeInput();
  }

  chatSend.addEventListener("click", sendMessage);
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initChatWidget);
} else {
  initChatWidget();
}

document.addEventListener("click", (event) => {
  const card = event.target.closest(".recipe-card");
  if (!card) return;

  if (event.target.closest("a, button, summary, details, input, label")) {
    return;
  }

  const link = card.querySelector(".recipe-card__title-link");
  if (link && link.href) {
    window.location.href = link.href;
  }
});