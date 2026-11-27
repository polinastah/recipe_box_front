import { describe, it, expect } from "vitest";
import { validateAuthFields } from "../src/scripts/authValidation.js";

describe("Модульные тесты валидации формы авторизации", () => {
    it("возвращает ошибку при пустом email или пароле", () => {
        const result = validateAuthFields({
            email: "",
            password: "123",
            username: "",
            isEmailValid: false,
            isRegisterMode: false,
        });
        expect(result).toBe("Заполни электронную почту и пароль.");
    });

    it("возвращает ошибку при некорректном email", () => {
        const result = validateAuthFields({
            email: "bad-email",
            password: "123",
            username: "",
            isEmailValid: false,
            isRegisterMode: false,
        });
        expect(result).toBe("Введи корректный адрес электронной почты.");
    });

    it("требует username только в режиме регистрации", () => {
        const loginOk = validateAuthFields({
            email: "test@example.com",
            password: "123",
            username: "",
            isEmailValid: true,
            isRegisterMode: false,
        });
        expect(loginOk).toBeNull();

        const registerErr = validateAuthFields({
            email: "test@example.com",
            password: "123",
            username: "",
            isEmailValid: true,
            isRegisterMode: true,
        });
        expect(registerErr).toBe("Введи имя пользователя.");
    });
});
