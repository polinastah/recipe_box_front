import { API_URL } from "./api.js";
import { t } from "./i18n.js";

const form = document.querySelector("#reset-form");
const passwordInput = document.querySelector("#new-password");
const confirmInput = document.querySelector("#confirm-password");
const submitButton = document.querySelector("#reset-submit");

const message = document.querySelector("#reset-message");
const messageTitle = document.querySelector("#reset-message-title");
const messageText = document.querySelector("#reset-message-text");

if (form) {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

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
    }

    if (!token) {
        showMessage(t("reset.noToken"), true);
        submitButton.disabled = true;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const newPassword = passwordInput.value;
        const confirmPassword = confirmInput.value;

        if (newPassword.length < 6) {
            showMessage(t("reset.minLen"), true);
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage(t("reset.mismatch"), true);
            return;
        }

        submitButton.disabled = true;
        hideMessage();

        try {
            showMessage(t("reset.saving"));

            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
                body: JSON.stringify({
                    token,
                    new_password: newPassword,
                }),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    typeof result.detail === "string"
                        ? result.detail
                        : `${t("common.error")}: ${response.status}`
                );
            }

            showMessage(t("reset.success"));

            setTimeout(() => {
                window.location.href = "/src/pages/login/login.html";
            }, 3000);
        } catch (error) {
            console.error("Ошибка сброса пароля:", error);

            if (error instanceof TypeError) {
                showMessage(t("auth.backendCheck"), true);
            } else {
                showMessage(error.message || t("auth.unknownError"), true);
            }
        } finally {
            submitButton.disabled = false;
        }
    });
}