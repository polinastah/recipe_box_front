import { API_URL } from "./api.js";
import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { validateAuthFields } from "./authValidation.js";
import { openLegalModal } from "./header.js";
import { onLanguageChange, t } from "./i18n.js";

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
        messageTitle.textContent = isError ? t("common.error") : t("common.message");
        messageText.textContent = text;
        message.classList.toggle("login__error", isError);
    }

    function hideMessage() {
        message.style.display = "none";
        message.hidden = true;
        messageTitle.textContent = "";
        messageText.textContent = "";
    }

    function updateModeLabels() {
        title.textContent = isRegisterMode ? t("auth.registerTitle") : t("auth.loginTitle");
        subtitle.textContent = isRegisterMode
            ? t("auth.registerSubtitle")
            : t("auth.loginSubtitle");

        submitButton.textContent = isRegisterMode ? t("auth.registerSubmit") : t("auth.loginSubmit");
        switchText.textContent = isRegisterMode ? t("auth.hasAccount") : t("auth.noAccount");
        switchLink.textContent = isRegisterMode ? t("auth.switchLogin") : t("auth.switchRegister");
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

        updateModeLabels();

        usernameField.style.display = "flex";
        usernameInput.disabled = false;
        usernameInput.required = registerMode;

        passwordInput.autocomplete = registerMode ? "new-password" : "current-password";

        hideMessage();
    }

    onLanguageChange(updateModeLabels);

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
            showMessage(t("auth.forgotNoEmail"), true);
            emailInput.focus();
            return;
        }

        if (!emailInput.validity.valid) {
            showMessage(t("auth.forgotBadEmail"), true);
            emailInput.focus();
            return;
        }

        clientLogger.info("Запрос восстановления пароля", { email });

        submitButton.disabled = true;
        hideMessage();

        try {
            showMessage(t("auth.sending"));

            const response = await fetch(`${API_URL}/auth/forgot-password`, {
                method: "POST",
                credentials: "include",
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
                        : `${t("common.error")}: ${response.status}`
                );
            }

            showMessage(t("auth.forgotSent"));
        } catch (error) {
            console.error("Ошибка восстановления пароля:", error);
            clientLogger.error("Ошибка восстановления пароля", error, { email });

            if (error instanceof TypeError) {
                showMessage(t("auth.backendCheck"), true);
            } else {
                showMessage(error.message || t("auth.unknownError"), true);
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
            showMessage(t("auth.acceptRules"), true);
            return;
        }

        submitButton.disabled = true;
        hideMessage();

        try {
            showMessage(t("auth.sending"));
            let response;

            if (isRegisterMode) {
                response = await fetch(`${API_URL}/auth/register`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                    body: JSON.stringify({
                        email,
                        password,
                        username,
                        accepted_rules: acceptRules?.checked ?? false,
                    }),
                });
            } else {
                const body = new URLSearchParams();
                body.set("username", email);
                body.set("password", password);

                if (isRegisterMode === false && pendingRulesAcceptance && acceptRules?.checked) {
                    const acceptRes = await fetch(`${API_URL}/auth/accept-rules`, {
                        method: "POST",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/x-www-form-urlencoded",
                            "Accept": "application/json",
                            "ngrok-skip-browser-warning": "true",
                        },
                        body: new URLSearchParams({ username: email, password }),
                    });

                    const acceptResult = await acceptRes.json().catch(() => ({}));
                    if (!acceptRes.ok) {
                        throw new Error(acceptResult.detail || t("auth.acceptRulesFail"));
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
                    credentials: "include",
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
                if (response.status === 401) throw new Error(t("auth.badCreds"));
                if (response.status === 403) {
                    if (result.detail === "RULES_NOT_ACCEPTED") {
                        pendingRulesAcceptance = true;
                        showMessage(t("auth.rulesNeeded"), true);
                        if (rulesField) rulesField.style.display = "flex";
                        if (acceptRules) acceptRules.checked = false;
                        return;
                    }
                    throw new Error(t("auth.forbidden"));
                }
                if (response.status === 422) throw new Error(t("auth.validation422"));
                throw new Error(
                    typeof result.detail === "string"
                        ? result.detail
                        : `${t("common.error")}: ${response.status}`
                );
            }

            if (isRegisterMode) {
                await clientLogger.info("Успешная регистрация пользователя", { email });
                setMode(false);
                emailInput.value = email;
                passwordInput.value = "";
                showMessage(t("auth.registerSuccess"));
            } else {
                if (!result.access_token) {
                    throw new Error(t("auth.noToken"));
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
                showMessage(t("auth.corsError"), true);
            } else {
                showMessage(error.message || t("auth.unknownError"), true);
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