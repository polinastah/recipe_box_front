import { API_URL } from "./api.js";
import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { openCropper } from "./cropper.js";
import { onLanguageChange, t } from "./i18n.js";

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

const avatarInput = document.getElementById("avatar-input");
const uploadAvatarBtn = document.getElementById("upload-avatar-btn");
const userAvatarImg = document.getElementById("user-avatar-img");
const logoutBtn = document.getElementById("logout-btn");
const deleteAccountBtn = document.getElementById("delete-account-btn");
const editForm = document.getElementById("profile-edit-form");
const cancelBtn = document.getElementById("profile-cancel-btn");
const errorBox = document.getElementById("profile-error");
const errorText = document.getElementById("profile-error-text");
const saveStatus = document.getElementById("profile-save-status");
const badgesContainer = document.getElementById("profile-allergen-badges");

let savedUserData = null;
let viewedAuthorName = null;
let viewedAuthorMissing = false;

function getAllergenLabel(key) {
    const known = ["gluten", "lactose", "nuts", "eggs", "less_sugar"];
    return known.includes(key) ? t(`profile.allergen.${key}`) : key;
}

function renderAllergenBadges(allergens = []) {
    if (!badgesContainer) return;
    if (!allergens.length) {
        badgesContainer.innerHTML = `<span style="font-size: 13px; color: #8A7B72;">${t("profile.noLimits")}</span>`;
        return;
    }
    badgesContainer.innerHTML = allergens
        .map((key) => `<span class="badge badge--orange">${getAllergenLabel(key)}</span>`)
        .join("");
}

function applyUserToUI(userData) {
    const avatarSrc = userData.avatar_url
        ? (userData.avatar_url.startsWith("http") ? userData.avatar_url : `${API_URL}${userData.avatar_url}`)
        : DEFAULT_AVATAR;

if (userAvatarImg) {
    userAvatarImg.onerror = () => {
        userAvatarImg.onerror = null;
        userAvatarImg.src = DEFAULT_AVATAR;
    };
    userAvatarImg.src = avatarSrc;
}
const headerAvatar = document.getElementById("header-avatar-img");
if (headerAvatar) {
    headerAvatar.onerror = () => {
        headerAvatar.onerror = null;
        headerAvatar.src = DEFAULT_AVATAR;
    };
    headerAvatar.src = avatarSrc;
}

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
            formData.append("file", croppedBlob, "avatar.jpg");

            const token = localStorage.getItem("access_token");
            if (!token) {
                alert(t("profile.notAuth"));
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
                    alert(t("profile.avatarUpdated"));
                } else {
                    alert(data.detail || t("profile.avatarError"));
                }
            } catch (error) {
                console.error("Ошибка:", error);
                clientLogger.error("Сетевая ошибка при загрузке аватарки", error);
                alert(t("common.networkError"));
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

function syncDeleteModalTexts(modal) {
    if (!modal) return;
    const titleEl = modal.querySelector(".delete-modal__title");
    const textEl = modal.querySelector(".delete-modal__text");
    const cancelModalBtn = modal.querySelector("#cancel-delete-account");
    const confirmBtn = modal.querySelector("#confirm-delete-account");
    if (titleEl) titleEl.textContent = t("profile.deleteTitle");
    if (textEl) textEl.textContent = t("profile.deleteText");
    if (cancelModalBtn) cancelModalBtn.textContent = t("common.cancel");
    if (confirmBtn && !confirmBtn.disabled) confirmBtn.textContent = t("common.delete");
}

function openDeleteAccountModal() {
    let modal = document.getElementById("delete-account-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "delete-account-modal";
        modal.className = "delete-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.innerHTML = `
            <div class="delete-modal__backdrop" data-close-delete></div>
            <div class="delete-modal__dialog">
                <div class="delete-modal__icon">⚠️</div>
                <h3 class="delete-modal__title">${t("profile.deleteTitle")}</h3>
                <p class="delete-modal__text">${t("profile.deleteText")}</p>
                <small class="delete-modal__error" id="delete-account-error" style="display: none;"></small>
                <div class="delete-modal__actions">
                    <button type="button" class="delete-modal__btn delete-modal__btn--cancel" id="cancel-delete-account" data-close-delete>
                        ${t("common.cancel")}
                    </button>
                    <button type="button" class="delete-modal__btn delete-modal__btn--danger" id="confirm-delete-account">
                        ${t("common.delete")}
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener("click", (e) => {
            if (e.target.closest("[data-close-delete]")) {
                modal.classList.remove("delete-modal--active");
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("delete-modal--active")) {
                modal.classList.remove("delete-modal--active");
            }
        });

        const confirmBtn = document.getElementById("confirm-delete-account");
        const errorEl = document.getElementById("delete-account-error");

        confirmBtn.addEventListener("click", async () => {
            const token = localStorage.getItem("access_token");
            if (!token) {
                window.location.href = "/src/pages/login/login.html";
                return;
            }

            confirmBtn.disabled = true;
            confirmBtn.textContent = t("profile.deleting");
            if (errorEl) errorEl.style.display = "none";

            try {
                const res = await fetch(`${API_URL}/auth/me`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (res.ok || res.status === 204) {
                    localStorage.removeItem("access_token");
                    sessionStorage.removeItem("recipe_box_chat_history");
                    sessionStorage.removeItem("recipe_box_chat_open");
                    sessionStorage.removeItem("recipe_box_chat_mode");
                    window.location.href = "/index.html";
                } else {
                    const data = await res.json().catch(() => ({}));
                    if (errorEl) {
                        errorEl.textContent = data.detail || t("profile.deleteFail");
                        errorEl.style.display = "block";
                    }
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = t("common.delete");
                }
            } catch (err) {
                console.error("Ошибка удаления аккаунта:", err);
                if (errorEl) {
                    errorEl.textContent = t("common.networkError");
                    errorEl.style.display = "block";
                }
                confirmBtn.disabled = false;
                confirmBtn.textContent = t("common.delete");
            }
        });
    }

    syncDeleteModalTexts(modal);
    const errorEl = document.getElementById("delete-account-error");
    if (errorEl) errorEl.style.display = "none";
    modal.classList.add("delete-modal--active");
}

if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener("click", openDeleteAccountModal);
}

if (editForm) {
    editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("access_token");
        if (!token) {
            showFormError(t("profile.needLogin"));
            return;
        }

        const rawName = document.getElementById("name")?.value.trim() || "";
        const username = rawName || savedUserData?.username || "";
        if (username.length < 2) {
            showFormError(t("profile.nameMin"));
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
                showFormError(data.detail || t("profile.saveFail"));
                return;
            }

            savedUserData = data;
            applyUserToUI(data);
            clientLogger.info("Профиль пользователя обновлён", { username: data.username, allergens });
            showFormSuccess(t("profile.saved"));
        } catch (error) {
            console.error("Ошибка сохранения профиля:", error);
            showFormError(t("common.networkError"));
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

const changeEmailBtn = document.getElementById("change-email-btn");
const newEmailInput = document.getElementById("new-email");
const emailStatus = document.getElementById("email-change-status");

if (changeEmailBtn) {
    changeEmailBtn.addEventListener("click", async () => {
        const newEmail = newEmailInput.value.trim();
        if (!newEmail) {
            emailStatus.textContent = t("profile.enterNewEmail");
            emailStatus.style.color = "red";
            return;
        }

        const token = localStorage.getItem("access_token");
        if (!token) {
            alert(t("profile.notAuth"));
            return;
        }

        emailStatus.textContent = t("auth.sending");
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
                emailStatus.textContent = t("profile.emailChanged");
                emailStatus.style.color = "green";
            } else {
                emailStatus.textContent = data.detail || t("profile.emailFail");
                emailStatus.style.color = "red";
            }
        } catch (error) {
            console.error("Ошибка:", error);
            emailStatus.textContent = t("common.networkError");
            emailStatus.style.color = "red";
        }
    });
}

function updateViewedAuthorHeader() {
    const titleEl = document.querySelector(".profile__title");
    if (viewedAuthorMissing && titleEl) {
        titleEl.textContent = t("profile.userNotFound");
    } else if (viewedAuthorName && titleEl) {
        titleEl.textContent = t("profile.authorPrefix", { name: viewedAuthorName });
        document.title = t("profile.authorDocTitle", { name: viewedAuthorName });
    }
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
        if (deleteAccountBtn) deleteAccountBtn.style.display = "none";

        try {
            const res = await fetch(`${API_URL}/auth/users/${viewUserId}/public`);
            if (!res.ok) {
                viewedAuthorMissing = true;
                updateViewedAuthorHeader();
                return;
            }
            const author = await res.json();
            viewedAuthorName = author.username;
            updateViewedAuthorHeader();

            const nameDisplay = document.querySelector(".profile__name");
            if (nameDisplay) nameDisplay.textContent = author.username;

            if (userAvatarImg) {
                userAvatarImg.onerror = () => {
                    userAvatarImg.onerror = null;
                    userAvatarImg.src = DEFAULT_AVATAR;
                };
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

onLanguageChange(() => {
    if (savedUserData) {
        renderAllergenBadges(Array.isArray(savedUserData.allergens) ? savedUserData.allergens : []);
    } else if (badgesContainer && !badgesContainer.querySelector(".badge")) {
        badgesContainer.innerHTML = `<span style="font-size: 13px; color: #8A7B72;">${t("profile.noLimits")}</span>`;
    }
    updateViewedAuthorHeader();
    syncDeleteModalTexts(document.getElementById("delete-account-modal"));
});

document.addEventListener("DOMContentLoaded", () => {
    initGlobalErrorLogging();
    loadUserProfile();
});

const changePasswordBtn = document.getElementById("change-password-btn");
const currentPasswordInput = document.getElementById("current-password");
const newPasswordInput = document.getElementById("new-password");
const confirmPasswordInput = document.getElementById("confirm-password");
const passwordStatus = document.getElementById("password-change-status");

if (changePasswordBtn) {
    changePasswordBtn.addEventListener("click", async () => {
        const currentPassword = currentPasswordInput.value;
        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (!currentPassword) {
            passwordStatus.textContent = t("profile.enterCurrPass");
            passwordStatus.style.color = "red";
            return;
        }

        if (newPassword.length < 6) {
            passwordStatus.textContent = t("reset.minLen");
            passwordStatus.style.color = "red";
            return;
        }

        if (newPassword !== confirmPassword) {
            passwordStatus.textContent = t("reset.mismatch");
            passwordStatus.style.color = "red";
            return;
        }

        if (currentPassword === newPassword) {
            passwordStatus.textContent = t("profile.passSame");
            passwordStatus.style.color = "red";
            return;
        }

        const token = localStorage.getItem("access_token");
        if (!token) {
            passwordStatus.textContent = t("profile.notAuth");
            passwordStatus.style.color = "red";
            return;
        }

        passwordStatus.textContent = t("profile.savingShort");
        passwordStatus.style.color = "#8A7B72";
        changePasswordBtn.disabled = true;

        try {
            const response = await fetch(`${API_URL}/auth/change-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                passwordStatus.textContent = data.detail || t("profile.passFail");
                passwordStatus.style.color = "red";
                return;
            }

            if (data.access_token) {
                localStorage.setItem("access_token", data.access_token);
            }

            currentPasswordInput.value = "";
            newPasswordInput.value = "";
            confirmPasswordInput.value = "";

            passwordStatus.textContent = t("profile.passChanged");
            passwordStatus.style.color = "green";
            clientLogger.info("Пользователь сменил пароль");
        } catch (error) {
            console.error("Ошибка смены пароля:", error);
            passwordStatus.textContent = t("common.networkError");
            passwordStatus.style.color = "red";
        } finally {
            changePasswordBtn.disabled = false;
        }
    });
}