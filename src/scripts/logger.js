import { API_URL } from "./config.js";
export const DEFAULT_API_URL = API_URL;
export function buildLogPayload(level, message, context, error) {
    context = context || {};
    return {
        level: level,
        message: String(message),
        url: typeof window !== "undefined" ? window.location.href : "",
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        stack: error && error.stack ? error.stack : null,
        context: context,
        timestamp: new Date().toISOString(),
    };
}

export async function sendLog(level, message, context, error, apiUrl) {
    apiUrl = apiUrl || DEFAULT_API_URL;
    const payload = buildLogPayload(level, message, context, error);

    try {
        await fetch(apiUrl + "/logs/client", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "ngrok-skip-browser-warning": "true",
            },
            body: JSON.stringify(payload),
            keepalive: true,
        });
    } catch (sendError) {
        console.warn("Не удалось отправить лог на сервер:", sendError);
    }

    return payload;
}

export const clientLogger = {
    info: (message, context) => sendLog("info", message, context, null),
    warn: (message, context) => sendLog("warn", message, context, null),
    error: (message, error, context) => sendLog("error", message, context, error || null),
};

export function initGlobalErrorLogging() {
    if (typeof window === "undefined") return;

    window.addEventListener("error", (event) => {
        clientLogger.error(
            event.message || "Неперехваченная ошибка JS",
            event.error || null,
            {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
            }
        );
    });

    window.addEventListener("unhandledrejection", (event) => {
        const reason = event.reason instanceof Error ? event.reason : null;
        clientLogger.error(
            reason && reason.message
                ? reason.message
                : String(event.reason || "Unhandled Promise Rejection"),
            reason,
            { type: "unhandledrejection" }
        );
    });
}