const API_URL = "http://127.0.0.1:8000";
//const API_URL ="https://overarch-dividable-multitude.ngrok-free.dev";
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");

const title = document.querySelector("#auth-title");
const subtitle = document.querySelector("#auth-subtitle");
const form = document.querySelector("#auth-form");
const submitButton = document.querySelector("#auth-submit");

const switchText = document.querySelector("#auth-switch-text");
const switchLink = document.querySelector("#auth-switch");
const forgotPasswordLink = document.querySelector("#forgot-password");

const usernameField = document.querySelector("#username-field");
const usernameInput = document.querySelector("#username");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");

const message = document.querySelector("#auth-message");
const messageTitle = document.querySelector("#auth-message-title");
const messageText = document.querySelector("#auth-message-text");

let isRegisterMode = false;

function showMessage(text, isError = false) {
    message.style.display = "flex";
    message.hidden = false;

    messageTitle.textContent = isError ? "Ошибка" : "Сообщение";
    messageText.textContent = text;

    message.classList.toggle("login__error", isError);
}

function hideMessage() {
    message.style.display = "none";
    message.hidden = true;
    messageTitle.textContent = "";
    messageText.textContent = "";
}

function setMode(registerMode) {
    isRegisterMode = registerMode;

    loginTab.classList.toggle(
        "login__tab--active",
        !registerMode
    );

    registerTab.classList.toggle(
        "login__tab--active",
        registerMode
    );

    loginTab.setAttribute("aria-selected", String(!registerMode));
    registerTab.setAttribute("aria-selected", String(registerMode));

    title.textContent = registerMode
        ? "Создать аккаунт"
        : "С возвращением!";

    subtitle.textContent = registerMode
        ? "Зарегистрируйтесь, чтобы сохранять любимые рецепты."
        : "Войдите, чтобы сохранять любимые рецепты и учитывать свои ограничения.";

    submitButton.textContent = registerMode
        ? "Зарегистрироваться"
        : "Войти в аккаунт";

    switchText.textContent = registerMode 
        ? "Есть аккаунт? " 
        : "Нет аккаунта? ";

    switchLink.textContent = registerMode
        ? "Войти"
        : "Зарегистрироваться";

    usernameField.style.display = "flex";
    usernameInput.disabled = false;
    usernameInput.required = registerMode;

    passwordInput.autocomplete = registerMode
        ? "new-password"
        : "current-password";

    hideMessage();
}

loginTab.addEventListener("click", () => setMode(false));
registerTab.addEventListener("click", () => setMode(true));

switchLink.addEventListener("click", (event) => {
    event.preventDefault();
    setMode(!isRegisterMode);
});

forgotPasswordLink.addEventListener("click", (event) => {
    event.preventDefault();
    showMessage(
        "Восстановление пароля пока не подключено."
    );
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const username = usernameInput.value.trim();

    if (!email || !password) {
        showMessage(
            "Заполни электронную почту и пароль.",
            true
        );
        return;
    }

    if (!emailInput.validity.valid) {
        showMessage(
            "Введи корректный адрес электронной почты.",
            true
        );
        return;
    }

    if (isRegisterMode && !username) {
        showMessage("Введи имя пользователя.", true);
        return;
    }

    submitButton.disabled = true;
    hideMessage();

    try {
        showMessage("Отправляем запрос...");

        let response;

        if (isRegisterMode) {
            response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "ngrok-skip-browser-warning": "true" // <--- ДОБАВЛЕНО
                },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    username: username
                })
            });
        } else {
            const body = new URLSearchParams();

            // FastAPI ожидает email в поле username.
            body.set("username", email);
            body.set("password", password);

            response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Accept": "application/json",
                    "ngrok-skip-browser-warning": "true" // <--- ДОБАВЛЕНО
                },
                body: body
            });
        }

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("Неверная электронная почта или пароль.");
            }

            if (response.status === 403) {
                throw new Error(
                    "Доступ запрещён. Возможно, аккаунт заблокирован."
                );
            }

            if (response.status === 422) {
                throw new Error(
                    "Проверь заполнение полей. Сервер не принял данные."
                );
            }

            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : `Ошибка сервера: ${response.status}`
            );
        }

        if (isRegisterMode) {
            setMode(false);
            emailInput.value = email;
            passwordInput.value = "";

            showMessage(
                "Регистрация прошла успешно! Теперь войди в аккаунт."
            );
        } else {
            if (!result.access_token) {
                throw new Error(
                    "Сервер не вернул токен авторизации."
                );
            }

            localStorage.setItem(
                "access_token",
                result.access_token
            );

            window.location.href = "/src/pages/profile/profile.html";
        }
    } catch (error) {
        console.error("Ошибка авторизации:", error);

        if (error instanceof TypeError) {
            showMessage(
                "Не удалось связаться с сервером. Проверь адрес API и настройки CORS.",
                true
            );
        } else {
            showMessage(
                error.message || "Произошла неизвестная ошибка.",
                true
            );
        }
    } finally {
        submitButton.disabled = false;
    }
});

setMode(false);