const API_URL = "http://127.0.0.1:8000";

const loginTab = document.querySelectorAll(".login__tab")[0];
const registerTab = document.querySelectorAll(".login__tab")[1];

const title = document.querySelector(".login__title");
const subtitle = document.querySelector(".login__subtitle");
const form = document.querySelector(".login__form");
const submitButton = document.querySelector(".login__submit");
const registerLink = document.querySelector(".login__register a");

const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");

let isRegisterMode = false;

const message = document.createElement("div");
message.className = "auth-message";
message.setAttribute("role", "status");
form.prepend(message);

function setMode(registerMode) {
  isRegisterMode = registerMode;

  loginTab.classList.toggle("login__tab--active", !registerMode);
  registerTab.classList.toggle("login__tab--active", registerMode);

  title.textContent = registerMode
    ? "Создать аккаунт"
    : "С возвращением!";

  subtitle.textContent = registerMode
    ? "Зарегистрируйтесь, чтобы сохранять любимые рецепты."
    : "Войдите, чтобы сохранять любимые рецепты и учитывать свои ограничения.";

  submitButton.textContent = registerMode
    ? "Зарегистрироваться"
    : "Войти в аккаунт";

  registerLink.textContent = registerMode
    ? "Войти"
    : "Зарегистрироваться";

  message.textContent = "";
  message.style.display = "none";

  emailInput.closest(".login__field").style.display = "";

  form.querySelectorAll(".login__field-error").forEach((element) => {
    element.style.display = "none";
  });

  form.querySelectorAll(".login__input-wrap--error").forEach((element) => {
    element.classList.remove("login__input-wrap--error");
  });

  const oldUsername = document.querySelector("#username");

  if (registerMode && !oldUsername) {
    const usernameField = document.createElement("div");
    usernameField.className = "login__field";
    usernameField.innerHTML = `
      <label for="username">Имя пользователя</label>
      <div class="login__input-wrap">
        <input
          id="username"
          type="text"
          autocomplete="username"
          placeholder="Введите имя пользователя"
          required
        />
      </div>
    `;

    passwordInput.closest(".login__field").before(usernameField);
  } else if (!registerMode && oldUsername) {
    oldUsername.closest(".login__field").remove();
  }

  emailInput.value = "";
  passwordInput.value = "";
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.display = "block";
  message.style.color = isError ? "#b42318" : "#18794e";
}

loginTab.addEventListener("click", () => setMode(false));
registerTab.addEventListener("click", () => setMode(true));

registerLink.addEventListener("click", (event) => {
  event.preventDefault();
  setMode(!isRegisterMode);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const usernameInput = document.querySelector("#username");

  if (!email || !password) {
    showMessage("Заполни электронную почту и пароль.", true);
    return;
  }

  if (!emailInput.validity.valid) {
    showMessage("Введи корректный адрес электронной почты.", true);
    return;
  }

  if (isRegisterMode && !usernameInput?.value.trim()) {
    showMessage("Введи имя пользователя.", true);
    return;
  }

  submitButton.style.pointerEvents = "none";
  showMessage("Отправляем запрос...");

  try {
    let response;

    if (isRegisterMode) {
      response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          username: usernameInput.value.trim(),
        }),
      });
    } else {
      const body = new URLSearchParams();
      body.set("username", email);
      body.set("password", password);

      response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body,
      });
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail = result.detail;

      if (response.status === 401) {
        throw new Error("Неверная электронная почта или пароль.");
      }

      if (response.status === 403) {
        throw new Error("Доступ запрещён. Возможно, аккаунт заблокирован.");
      }

      throw new Error(
        typeof detail === "string"
          ? detail
          : `Ошибка сервера: ${response.status}`
      );
    }

    if (isRegisterMode) {
      showMessage("Регистрация прошла успешно! Теперь войди в аккаунт.");

      setMode(false);
      emailInput.value = email;
    } else {
      localStorage.setItem("access_token", result.access_token);

      showMessage("Вход выполнен успешно!");

      window.location.href = "/pages/profile/profile.html";
    }
  } catch (error) {
    if (error instanceof TypeError) {
      showMessage(
        "Не удалось связаться с сервером. Проверь backend и настройки CORS.",
        true
      );
    } else {
      showMessage(error.message || "Произошла ошибка.", true);
    }
  } finally {
    submitButton.style.pointerEvents = "";
  }
});

setMode(false);