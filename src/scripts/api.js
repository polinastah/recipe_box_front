const host =
    typeof window !== "undefined" && window.location.hostname === "localhost"
        ? "localhost"
        : "127.0.0.1";

export const API_URL = `http://${host}:8000`;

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