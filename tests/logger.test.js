import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildLogPayload, sendLog } from "../src/scripts/logger.js";

describe("Модульные тесты клиентского логгера", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it("buildLogPayload формирует корректную структуру лога", () => {
        const error = new Error("Тестовая ошибка");
        const payload = buildLogPayload("error", "Сбой запроса", { page: "auth" }, error);

        expect(payload.level).toBe("error");
        expect(payload.message).toBe("Сбой запроса");
        expect(payload.context).toEqual({ page: "auth" });
        expect(payload.stack).toContain("Тестовая ошибка");
        expect(payload.timestamp).toBeTruthy();
    });

    it("sendLog отправляет POST-запрос на сервер /logs/client", async () => {
        const fetchMock = vi.fn().mockResolvedValue({ ok: true });
        vi.stubGlobal("fetch", fetchMock);

        await sendLog("info", "Пользователь открыл вкладку", { tab: "login" });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe("http://127.0.0.1:8000/logs/client");
        expect(options.method).toBe("POST");
        expect(options.headers["Content-Type"]).toBe("application/json");

        const body = JSON.parse(options.body);
        expect(body.level).toBe("info");
        expect(body.message).toBe("Пользователь открыл вкладку");
    });

    it("sendLog не выбрасывает исключение при падении сети", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));
        const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

        await expect(sendLog("error", "Что-то пошло не так")).resolves.toBeDefined();
        expect(warnSpy).toHaveBeenCalled();
    });
});
