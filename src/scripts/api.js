export const API_URL = "http://127.0.0.1:8000";

export function getToken() {
    return localStorage.getItem("access_token");
}

export function apiFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return fetch(`${API_URL}${path}`, { ...options, headers });
}