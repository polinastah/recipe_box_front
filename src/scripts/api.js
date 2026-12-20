import { API_URL } from "./config.js";
export { API_URL };

export function getToken() {
    try {
        return typeof localStorage !== "undefined" && localStorage
            ? localStorage.getItem("access_token")
            : null;
    } catch {
        return null;
    }
}

export function apiFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return fetch(`${API_URL}${path}`, {
        credentials: "include",
        ...options,
        headers,
    });
}