import { clientLogger, initGlobalErrorLogging } from "./logger.js";

const API_URL = "http://127.0.0.1:8000"; // или Ngrok

// Логика загрузки аватарки
const avatarInput = document.getElementById('avatar-input');
const uploadAvatarBtn = document.getElementById('upload-avatar-btn');
const userAvatarImg = document.getElementById('user-avatar-img');

if (uploadAvatarBtn) {
    uploadAvatarBtn.addEventListener('click', () => {
        avatarInput.click();
    });
}

if (avatarInput) {
    avatarInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        const token = localStorage.getItem('access_token');
        if (!token) {
            clientLogger.warn('Попытка загрузки аватарки без авторизации');
            alert('Вы не авторизованы');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/me/avatar`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                if (userAvatarImg) {
                    userAvatarImg.src = `${API_URL}${data.avatar_url}`;
                }

                const headerAvatar = document.getElementById('header-avatar-img');
                if (headerAvatar) {
                    headerAvatar.src = `${API_URL}${data.avatar_url}`;
                }

                clientLogger.info('Аватарка пользователя успешно обновлена', {
                    avatar_url: data.avatar_url
                });
                alert('Аватарка успешно обновлена!');
            } else {
                clientLogger.warn('Ошибка сервера при загрузке аватарки', {
                    status: response.status,
                    detail: data.detail
                });
                alert(data.detail || 'Ошибка при загрузке аватарки');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            clientLogger.error('Сетевая ошибка при загрузке аватарки', error);
            alert('Не удалось связаться с сервером');
        }
    });
}

// Логика смены Email
const changeEmailBtn = document.getElementById('change-email-btn');
const newEmailInput = document.getElementById('new-email');
const emailStatus = document.getElementById('email-change-status');

if (changeEmailBtn) {
    changeEmailBtn.addEventListener('click', async () => {
        const newEmail = newEmailInput.value.trim();
        if (!newEmail) {
            clientLogger.warn('Попытка смены email с пустым полем');
            emailStatus.textContent = "Введите новый email.";
            emailStatus.style.color = "red";
            return;
        }

        const token = localStorage.getItem('access_token');
        if (!token) {
            clientLogger.warn('Попытка смены email без авторизации');
            alert('Вы не авторизованы');
            return;
        }

        emailStatus.textContent = "Отправка запроса...";
        emailStatus.style.color = "#8A7B72";

        try {
            const response = await fetch(`${API_URL}/auth/me/email`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ new_email: newEmail })
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                clientLogger.info('Запрос на смену email выполнен успешно', {
                    new_email: newEmail
                });
                emailStatus.textContent = "Email изменен! Проверьте консоль сервера для получения ссылки подтверждения.";
                emailStatus.style.color = "green";
            } else {
                clientLogger.warn('Ошибка сервера при смене email', {
                    status: response.status,
                    detail: data.detail
                });
                emailStatus.textContent = data.detail || "Ошибка смены email.";
                emailStatus.style.color = "red";
            }
        } catch (error) {
            console.error('Ошибка:', error);
            clientLogger.error('Сетевая ошибка при смене email', error);
            emailStatus.textContent = "Не удалось связаться с сервером.";
            emailStatus.style.color = "red";
        }
    });
}

async function loadUserProfile() {
    const token = localStorage.getItem('access_token');
    if (!token) {
        clientLogger.warn('Открытие страницы профиля без access_token');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const userData = await response.json();
            clientLogger.info('Профиль пользователя загружен', {
                username: userData.username
            });

            if (userData.avatar_url) {
                if (userAvatarImg) {
                    userAvatarImg.src = `${API_URL}${userData.avatar_url}`;
                }

                const nameInput = document.getElementById('name');
                const emailInput = document.getElementById('email');
                const emailDisplay = document.querySelector('.profile__email');
                if (userData.username) {
                    if (nameInput) nameInput.value = userData.username;
                    const nameDisplay = document.querySelector('.profile__name');
                    if (nameDisplay) nameDisplay.textContent = userData.username;

                    const headerUserName = document.getElementById('header-user-name');
                    if (headerUserName) {
                        headerUserName.textContent = userData.username;
                    }
                }

                if (userData.email) {
                    if (emailInput) emailInput.value = userData.email;
                    if (emailDisplay) emailDisplay.textContent = userData.email;
                }

                const headerAvatar = document.getElementById('header-avatar-img');
                if (headerAvatar) {
                    headerAvatar.src = `${API_URL}${userData.avatar_url}`;
                }
            }
        } else {
            clientLogger.warn('Не удалось загрузить профиль пользователя', {
                status: response.status
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
        clientLogger.error('Ошибка загрузки профиля', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initGlobalErrorLogging();
    loadUserProfile();
});
