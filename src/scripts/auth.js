import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { validateAuthFields } from "./authValidation.js";
import { openLegalModal } from "./header.js";

const API_URL = "http://127.0.0.1:8000";

export function initAuth(navigate = (url) => { window.location.href = url; }) {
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

    if (!form) return;

    let isRegisterMode = false;
    let pendingRulesAcceptance = false;

    const rulesField = document.querySelector("#rules-field");
    const acceptRules = document.querySelector("#accept-rules");
    const openTerms = document.querySelector("#open-terms-link");
    const openPrivacy = document.querySelector("#open-privacy-link");

    if (openTerms) {
        openTerms.addEventListener("click", (e) => {
            e.preventDefault();
            openLegalModal("terms");
        });
    }
    if (openPrivacy) {
        openPrivacy.addEventListener("click", (e) => {
            e.preventDefault();
            openLegalModal("privacy");
        });
    }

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

        if (rulesField) {
            rulesField.style.display = registerMode ? "flex" : "none";
        }
        if (acceptRules && !registerMode && !pendingRulesAcceptance) {
            acceptRules.checked = false;
        }

        loginTab.classList.toggle("login__tab--active", !registerMode);
        registerTab.classList.toggle("login__tab--active", registerMode);

        loginTab.setAttribute("aria-selected", String(!registerMode));
        registerTab.setAttribute("aria-selected", String(registerMode));

        title.textContent = registerMode ? "Создать аккаунт" : "С возвращением!";
        subtitle.textContent = registerMode
            ? "Зарегистрируйтесь, чтобы сохранять любимые рецепты."
            : "Войдите, чтобы сохранять любимые рецепты и учитывать свои ограничения.";

        submitButton.textContent = registerMode ? "Зарегистрироваться" : "Войти в аккаунт";
        switchText.textContent = registerMode ? "Есть аккаунт? " : "Нет аккаунта? ";
        switchLink.textContent = registerMode ? "Войти" : "Зарегистрироваться";

        usernameField.style.display = "flex";
        usernameInput.disabled = false;
        usernameInput.required = registerMode;

        passwordInput.autocomplete = registerMode ? "new-password" : "current-password";

        hideMessage();
    }

    loginTab.addEventListener("click", () => {
        setMode(false);
        clientLogger.info("Переключение на вкладку входа");
    });

    registerTab.addEventListener("click", () => {
        setMode(true);
        clientLogger.info("Переключение на вкладку регистрации");
    });

    switchLink.addEventListener("click", (event) => {
        event.preventDefault();
        setMode(!isRegisterMode);
    });

    forgotPasswordLink.addEventListener("click", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();

        if (!email) {
            showMessage("Введите электронную почту, чтобы восстановить пароль.", true);
            emailInput.focus();
            return;
        }

        if (!emailInput.validity.valid) {
            showMessage("Введите корректный адрес электронной почты.", true);
            emailInput.focus();
            return;
        }

        clientLogger.info("Запрос восстановления пароля", { email });

        submitButton.disabled = true;
        hideMessage();

        try {
            showMessage("Отправляем запрос...");

            const response = await fetch(`${API_URL}/auth/forgot-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
                body: JSON.stringify({ email }),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    typeof result.detail === "string"
                        ? result.detail
                        : `Ошибка сервера: ${response.status}`
                );
            }

            showMessage("Если электронная почта зарегистрирована, письмо со ссылкой для сброса пароля отправлено. Проверьте почту.");
        } catch (error) {
            console.error("Ошибка восстановления пароля:", error);
            clientLogger.error("Ошибка восстановления пароля", error, { email });

            if (error instanceof TypeError) {
                showMessage("Не удалось связаться с сервером. Проверьте, что бэкенд запущен.", true);
            } else {
                showMessage(error.message || "Произошла неизвестная ошибка.", true);
            }
        } finally {
            submitButton.disabled = false;
        }
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const username = usernameInput.value.trim();

        const validationError = validateAuthFields({
            email,
            password,
            username,
            isEmailValid: emailInput.validity.valid,
            isRegisterMode,
        });

        if (validationError) {
            clientLogger.warn("Ошибка клиентской валидации формы", {
                mode: isRegisterMode ? "register" : "login",
                reason: validationError,
            });
            showMessage(validationError, true);
            return;
        }

        if (isRegisterMode && acceptRules && !acceptRules.checked) {
            showMessage("Подтвердите, что вы согласны с условиями сервиса и политикой конфиденциальности.", true);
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
                        "ngrok-skip-browser-warning": "true",
                    },
                    body: JSON.stringify({ email, password, username, accepted_rules: acceptRules?.checked ?? false  }),
                });
            } else {
                const body = new URLSearchParams();
                body.set("username", email);
                body.set("password", password);

                if (isRegisterMode === false && pendingRulesAcceptance && acceptRules?.checked) {
                    const acceptRes = await fetch(`${API_URL}/auth/accept-rules`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/x-www-form-urlencoded",
                            "Accept": "application/json",
                            "ngrok-skip-browser-warning": "true",
                        },
                        body: new URLSearchParams({ username: email, password }),
                    });

                    const acceptResult = await acceptRes.json().catch(() => ({}));
                    if (!acceptRes.ok) {
                        throw new Error(acceptResult.detail || "Не удалось принять правила");
                    }

                    pendingRulesAcceptance = false;
                    if (acceptResult.access_token) {
                        localStorage.setItem("access_token", acceptResult.access_token);
                        navigate("/src/pages/profile/profile.html");
                        return;
                    }
                }

                response = await fetch(`${API_URL}/auth/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Accept": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                    body,
                });
            }

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 401) throw new Error("Неверная электронная почта или пароль.");
                if (response.status === 403) {
                    if (result.detail === "RULES_NOT_ACCEPTED") {
                        pendingRulesAcceptance = true;
                        showMessage("Чтобы войти, подтвердите, что вы согласны с условиями сервиса и политикой конфиденциальности. Поставьте галочку и нажмите «Войти в аккаунт» ещё раз.", true);
                        if (rulesField) rulesField.style.display = "flex";
                        if (acceptRules) acceptRules.checked = false;
                        return;
                    }
                    throw new Error("Доступ запрещён. Возможно, аккаунт заблокирован.");
                }
                if (response.status === 422) throw new Error("Проверь заполнение полей. Сервер не принял данные.");
                throw new Error(
                    typeof result.detail === "string"
                        ? result.detail
                        : `Ошибка сервера: ${response.status}`
                );
            }

            if (isRegisterMode) {
                await clientLogger.info("Успешная регистрация пользователя", { email });
                setMode(false);
                emailInput.value = email;
                passwordInput.value = "";
                showMessage("Регистрация прошла успешно! Теперь войдите в аккаунт.");
            } else {
                if (!result.access_token) {
                    throw new Error("Сервер не вернул токен авторизации.");
                }

                localStorage.setItem("access_token", result.access_token);
                await clientLogger.info("Успешный вход пользователя", { email });
                navigate("/src/pages/profile/profile.html");
            }
        } catch (error) {
            console.error("Ошибка авторизации:", error);
            clientLogger.error("Ошибка при авторизации/регистрации", error, {
                mode: isRegisterMode ? "register" : "login",
            });

            if (error instanceof TypeError) {
                showMessage("Не удалось связаться с сервером. Проверь адрес API и настройки CORS.", true);
            } else {
                showMessage(error.message || "Произошла неизвестная ошибка.", true);
            }
        } finally {
            submitButton.disabled = false;
        }
    });

    setMode(false);
}

if (typeof document !== "undefined" && document.querySelector("#auth-form")) {
    initGlobalErrorLogging();
    initAuth();
}