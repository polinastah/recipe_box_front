const API_URL = "http://127.0.0.1:8000";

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
        messageTitle.textContent = isError ? "Ошибка" : "Сообщение";
        messageText.textContent = text;
        message.classList.toggle("login__error", isError);
    }

    function hideMessage() {
        message.style.display = "none";
        message.hidden = true;
    }

    if (!token) {
        showMessage("Ссылка для сброса пароля недействительна: отсутствует токен.", true);
        submitButton.disabled = true;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const newPassword = passwordInput.value;
        const confirmPassword = confirmInput.value;

        if (newPassword.length < 6) {
            showMessage("Пароль должен содержать минимум 6 символов.", true);
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage("Пароли не совпадают.", true);
            return;
        }

        submitButton.disabled = true;
        hideMessage();

        try {
            showMessage("Сохраняем новый пароль...");

            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: "POST",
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
                        : `Ошибка сервера: ${response.status}`
                );
            }

            showMessage("Пароль успешно изменён. Теперь вы можете войти с новым паролем. Сейчас перенаправим на страницу входа…");

            setTimeout(() => {
                window.location.href = "/src/pages/login/login.html";
            }, 3000);
        } catch (error) {
            console.error("Ошибка сброса пароля:", error);

            if (error instanceof TypeError) {
                showMessage("Не удалось связаться с сервером. Проверьте, что бэкенд запущен.", true);
            } else {
                showMessage(error.message || "Произошла неизвестная ошибка.", true);
            }
        } finally {
            submitButton.disabled = false;
        }
    });
}