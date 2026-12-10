export const API_URL = "http://127.0.0.1:8000";

export function getToken() {
    return localStorage.getItem("access_token");
}

// fetch к бэку: сам подставляет адрес API и токен (если пользователь вошёл)
export function apiFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(`${API_URL}${path}`, { ...options, headers });
}