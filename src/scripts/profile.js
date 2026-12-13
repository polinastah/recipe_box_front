import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { openCropper } from './cropper.js';

const API_URL = "http://127.0.0.1:8000";

const ALLERGEN_LABELS = {
    gluten: "Без глютена",
    lactose: "Без лактозы",
    nuts: "Без орехов",
    eggs: "Без яиц",
    less_sugar: "Меньше сахара",
};

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

const avatarInput = document.getElementById("avatar-input");
const uploadAvatarBtn = document.getElementById("upload-avatar-btn");
const userAvatarImg = document.getElementById("user-avatar-img");
const logoutBtn = document.getElementById("logout-btn");
const editForm = document.getElementById("profile-edit-form");
const cancelBtn = document.getElementById("profile-cancel-btn");
const errorBox = document.getElementById("profile-error");
const errorText = document.getElementById("profile-error-text");
const saveStatus = document.getElementById("profile-save-status");
const badgesContainer = document.getElementById("profile-allergen-badges");

let savedUserData = null;

function renderAllergenBadges(allergens = []) {
    if (!badgesContainer) return;
    if (!allergens.length) {
        badgesContainer.innerHTML = `<span style="font-size: 13px; color: #8A7B72;">Ограничения не выбраны</span>`;
        return;
    }
    badgesContainer.innerHTML = allergens
        .map((key) => `<span class="badge badge--orange">${ALLERGEN_LABELS[key] || key}</span>`)
        .join("");
}

function applyUserToUI(userData) {
    const avatarSrc = userData.avatar_url
        ? (userData.avatar_url.startsWith("http") ? userData.avatar_url : `${API_URL}${userData.avatar_url}`)
        : DEFAULT_AVATAR;

    if (userAvatarImg) userAvatarImg.src = avatarSrc;
    const headerAvatar = document.getElementById("header-avatar-img");
    if (headerAvatar) headerAvatar.src = avatarSrc;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const nameDisplay = document.querySelector(".profile__name");
    const emailDisplay = document.querySelector(".profile__email");
    const headerUserName = document.getElementById("header-user-name");

    if (userData.username) {
        if (nameInput) nameInput.value = userData.username;
        if (nameDisplay) nameDisplay.textContent = userData.username;
        if (headerUserName) headerUserName.textContent = userData.username;
    }

    if (userData.email) {
        if (emailInput) emailInput.value = userData.email;
        if (emailDisplay) emailDisplay.textContent = userData.email;
    }

    const allergens = Array.isArray(userData.allergens) ? userData.allergens : [];
    document.querySelectorAll(".profile__allergens input[data-allergen]").forEach((cb) => {
        cb.checked = allergens.includes(cb.dataset.allergen);
    });
    renderAllergenBadges(allergens);
}

function showFormError(msg) {
    if (saveStatus) saveStatus.style.display = "none";
    if (errorBox && errorText) {
        errorText.textContent = msg;
        errorBox.style.display = "flex";
    }
}

function showFormSuccess(msg) {
    if (errorBox) errorBox.style.display = "none";
    if (saveStatus) {
        saveStatus.textContent = msg;
        saveStatus.style.display = "block";
    }
}

if (uploadAvatarBtn && avatarInput) {
    uploadAvatarBtn.addEventListener("click", () => avatarInput.click());
}

if (avatarInput) {
    avatarInput.addEventListener("change", async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        openCropper(file, 1, async (croppedBlob) => {
            const formData = new FormData();
            formData.append('file', croppedBlob, 'avatar.jpg'); // Отправляем уже обрезанный файл

            const token = localStorage.getItem("access_token");
            if (!token) {
                alert("Вы не авторизованы");
                return;
            }

            try {
                const response = await fetch(`${API_URL}/auth/me/avatar`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData,
                });

                const data = await response.json().catch(() => ({}));
                if (response.ok) {
                    const fullUrl = `${API_URL}${data.avatar_url}`;
                    if (userAvatarImg) userAvatarImg.src = fullUrl;
                    const headerAvatar = document.getElementById("header-avatar-img");
                    if (headerAvatar) headerAvatar.src = fullUrl;
                    if (savedUserData) savedUserData.avatar_url = data.avatar_url;
                    clientLogger.info("Аватарка пользователя успешно обновлена", { avatar_url: data.avatar_url });
                    alert("Аватарка успешно обновлена!");
                } else {
                    alert(data.detail || "Ошибка при загрузке аватарки");
                }
            } catch (error) {
                console.error("Ошибка:", error);
                clientLogger.error("Сетевая ошибка при загрузке аватарки", error);
                alert("Не удалось связаться с сервером");
            }
        });
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("access_token");
        window.location.href = "/src/pages/login/login.html";
    });
}

if (editForm) {
    editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("access_token");
        if (!token) {
            showFormError("Необходимо войти в аккаунт.");
            return;
        }

        const rawName = document.getElementById("name")?.value.trim() || "";
        const username = rawName || savedUserData?.username || "";
        if (username.length < 2) {
            showFormError("Имя должно содержать минимум 2 символа.");
            return;
        }
        

        const allergens = [
            ...document.querySelectorAll(".profile__allergens input[data-allergen]:checked"),
        ].map((cb) => cb.dataset.allergen);

        try {
            const response = await fetch(`${API_URL}/auth/me`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ username, allergens }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                showFormError(data.detail || "Не удалось сохранить изменения.");
                return;
            }

            savedUserData = data;
            applyUserToUI(data);
            clientLogger.info("Профиль пользователя обновлён", { username: data.username, allergens });
            showFormSuccess("Изменения сохранены!");
        } catch (error) {
            console.error("Ошибка сохранения профиля:", error);
            showFormError("Не удалось связаться с сервером.");
        }
    });
}

if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
        if (errorBox) errorBox.style.display = "none";
        if (saveStatus) saveStatus.style.display = "none";
        if (savedUserData) applyUserToUI(savedUserData);
    });
}

// Логика смены Email
const changeEmailBtn = document.getElementById("change-email-btn");
const newEmailInput = document.getElementById("new-email");
const emailStatus = document.getElementById("email-change-status");

if (changeEmailBtn) {
    changeEmailBtn.addEventListener("click", async () => {
        const newEmail = newEmailInput.value.trim();
        if (!newEmail) {
            emailStatus.textContent = "Введите новый email.";
            emailStatus.style.color = "red";
            return;
        }

        const token = localStorage.getItem("access_token");
        if (!token) {
            alert("Вы не авторизованы");
            return;
        }

        emailStatus.textContent = "Отправка запроса...";
        emailStatus.style.color = "#8A7B72";

        try {
            const response = await fetch(`${API_URL}/auth/me/email`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ new_email: newEmail }),
            });

            const data = await response.json().catch(() => ({}));
            if (response.ok) {
                emailStatus.textContent = "Email изменен! Проверьте консоль сервера для получения ссылки подтверждения.";
                emailStatus.style.color = "green";
            } else {
                emailStatus.textContent = data.detail || "Ошибка смены email.";
                emailStatus.style.color = "red";
            }
        } catch (error) {
            console.error("Ошибка:", error);
            emailStatus.textContent = "Не удалось связаться с сервером.";
            emailStatus.style.color = "red";
        }
    });
}

async function loadUserProfile() {
    const viewUserId = new URLSearchParams(window.location.search).get("user_id");
    const token = localStorage.getItem("access_token");

    let currentUser = null;
    if (token) {
        try {
            const res = await fetch(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                currentUser = await res.json();
            }
        } catch (err) {
            console.warn("Не удалось проверить текущего пользователя:", err);
        }
    }

    const isViewingOther =
        viewUserId && (!currentUser || Number(viewUserId) !== Number(currentUser.id));

    if (isViewingOther) {
        // Режим просмотра чужого публичного профиля: скрываем всё личное
        const formCard = document.querySelector(".profile__form-card");
        const limitsBox = document.querySelector(".profile__limits");
        const emailDisplay = document.querySelector(".profile__email");
        const tabFav = document.getElementById("tab-favorites");
        const tabMy = document.getElementById("tab-my-recipes");
        const addBtn = document.querySelector(".profile__tabs .profile__add-btn");

        if (formCard) formCard.style.display = "none";
        if (limitsBox) limitsBox.style.display = "none";
        if (emailDisplay) emailDisplay.style.display = "none";
        if (uploadAvatarBtn) uploadAvatarBtn.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = "none";
        if (tabFav) tabFav.style.display = "none";
        if (tabMy) tabMy.style.display = "none";
        if (addBtn) addBtn.style.display = "none";

        try {
            const res = await fetch(`${API_URL}/auth/users/${viewUserId}/public`);
            if (!res.ok) {
                const titleEl = document.querySelector(".profile__title");
                if (titleEl) titleEl.textContent = "Пользователь не найден";
                return;
            }
            const author = await res.json();

            const titleEl = document.querySelector(".profile__title");
            if (titleEl) titleEl.textContent = `Профиль автора: ${author.username}`;
            document.title = `${author.username} — Опубликованные рецепты`;

            const nameDisplay = document.querySelector(".profile__name");
            if (nameDisplay) nameDisplay.textContent = author.username;

            if (userAvatarImg) {
                userAvatarImg.src = author.avatar_url
                    ? (author.avatar_url.startsWith("http") ? author.avatar_url : `${API_URL}${author.avatar_url}`)
                    : DEFAULT_AVATAR;
            }
        } catch (err) {
            console.error("Ошибка загрузки профиля автора:", err);
        }
        return;
    }

    if (!currentUser) {
        clientLogger.warn("Открытие страницы профиля без access_token");
        return;
    }

    savedUserData = currentUser;
    applyUserToUI(currentUser);
    clientLogger.info("Профиль пользователя загружен", { username: currentUser.username });
}

document.addEventListener("DOMContentLoaded", () => {
    initGlobalErrorLogging();
    loadUserProfile();
});