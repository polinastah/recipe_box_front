// src/scripts/config.js
const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

export const API_URL = isLocal
    ? "http://127.0.0.1:8000"
    : "https://be-sbornik.onrender.com";

export const WS_URL = API_URL.replace(/^http/, "ws");