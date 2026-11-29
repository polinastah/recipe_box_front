// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { initAuth } from "../src/scripts/auth.js";

let navigateMock;

function renderAuthComponent() {
    document.body.innerHTML = `
        <button id="login-tab" class="login__tab--active" aria-selected="true">Вход</button>
        <button id="register-tab" aria-selected="false">Регистрация</button>
        <h1 id="auth-title"></h1>
        <p id="auth-subtitle"></p>
        <form id="auth-form" novalidate>
            <div id="username-field">
                <input id="username" type="text" />
            </div>
            <input id="email" type="email" />
            <input id="password" type="password" />
            <button id="auth-submit" type="submit"></button>
        </form>
        <span id="auth-switch-text"></span>
        <a id="auth-switch" href="#"></a>
        <a id="forgot-password" href="#"></a>
        <div id="auth-message" hidden>
            <strong id="auth-message-title"></strong>
            <span id="auth-message-text"></span>
        </div>
    `;
    navigateMock = vi.fn();
    initAuth(navigateMock);
}

describe("Тестирование компонента авторизации", () => {
    beforeEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();

        const storage = {};
        vi.stubGlobal("localStorage", {
            getItem: (key) => (key in storage ? storage[key] : null),
            setItem: (key, value) => { storage[key] = String(value); },
            removeItem: (key) => { delete storage[key]; },
            clear: () => { Object.keys(storage).forEach((k) => delete storage[k]); },
        });

        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
        renderAuthComponent();
    });

    it("корректно рендерит начальное состояние режима входа", () => {
        expect(document.querySelector("#auth-title").textContent).toBe("С возвращением!");
        expect(document.querySelector("#auth-submit").textContent).toBe("Войти в аккаунт");
        expect(document.querySelector("#login-tab").getAttribute("aria-selected")).toBe("true");
        expect(document.querySelector("#username").required).toBe(false);
    });

    it("переключает компонент в режим регистрации по клику на вкладку", async () => {
        const user = userEvent.setup();
        await user.click(document.querySelector("#register-tab"));

        expect(document.querySelector("#auth-title").textContent).toBe("Создать аккаунт");
        expect(document.querySelector("#auth-submit").textContent).toBe("Зарегистрироваться");
        expect(document.querySelector("#register-tab").getAttribute("aria-selected")).toBe("true");
        expect(document.querySelector("#username").required).toBe(true);
    });

    it("показывает сообщение об ошибке при отправке пустой формы", async () => {
        const user = userEvent.setup();
        await user.click(document.querySelector("#auth-submit"));

        expect(screen.getByText("Ошибка")).toBeTruthy();
        expect(screen.getByText("Заполни электронную почту и пароль.")).toBeTruthy();
    });

    it("успешно выполняет вход, сохраняет токен и делает редирект", async () => {
        const user = userEvent.setup();
        const fetchMock = vi.fn((url) => {
            if (url.endsWith("/auth/login")) {
                return Promise.resolve({
                    ok: true,
                    json: async () => ({ access_token: "mock-jwt-token" }),
                });
            }
            return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
        });
        vi.stubGlobal("fetch", fetchMock);

        await user.type(document.querySelector("#email"), "user@example.com");
        await user.type(document.querySelector("#password"), "secret123");
        await user.click(document.querySelector("#auth-submit"));

        await waitFor(() => {
            expect(localStorage.getItem("access_token")).toBe("mock-jwt-token");
            expect(navigateMock).toHaveBeenCalledWith("/src/pages/profile/profile.html");
        });
    });

    it("отображает ошибку при ответе 401 от сервера", async () => {
        const user = userEvent.setup();
        const fetchMock = vi.fn((url) => {
            if (url.endsWith("/auth/login")) {
                return Promise.resolve({
                    ok: false,
                    status: 401,
                    json: async () => ({ detail: "Unauthorized" }),
                });
            }
            return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
        });
        vi.stubGlobal("fetch", fetchMock);

        await user.type(document.querySelector("#email"), "user@example.com");
        await user.type(document.querySelector("#password"), "wrongpass");
        await user.click(document.querySelector("#auth-submit"));

        await waitFor(() => {
            expect(screen.getByText("Неверная электронная почта или пароль.")).toBeTruthy();
        });
    });
});