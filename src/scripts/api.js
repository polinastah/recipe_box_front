import { API_URL } from "./config.js";
export { API_URL };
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