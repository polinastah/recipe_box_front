const API_URL = "http://127.0.0.1:8000";
const SUPPORT_EMAIL = "recipes.support@gmail.com";
const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

async function loadHeaderUserInfo() {
    const token = localStorage.getItem('access_token');
    const loginBtn = document.getElementById('login-btn');
    const userProfileLink = document.getElementById('user-profile-link');

    if (!token) {
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (userProfileLink) userProfileLink.style.display = 'none';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const userData = await response.json();

            if (loginBtn) loginBtn.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'flex';

            const headerUserName = document.getElementById('header-user-name');
            if (headerUserName) headerUserName.textContent = userData.username || 'Пользователь';

            const headerAvatarImg = document.getElementById('header-avatar-img');
            if (headerAvatarImg) {
                if (userData.avatar_url) {
                    headerAvatarImg.src = userData.avatar_url.startsWith("http")
                        ? userData.avatar_url
                        : `${API_URL}${userData.avatar_url}`;
                } else {
                    headerAvatarImg.src = DEFAULT_AVATAR;
                }
            }
        } else {
            localStorage.removeItem('access_token');
            if (loginBtn) loginBtn.style.display = 'inline-block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    } catch (error) {
        console.error('Ошибка загрузки данных для шапки:', error);
    }
}

function openContactsModal() {
    let modal = document.getElementById('contacts-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'contacts-modal';
        modal.className = 'contacts-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'contacts-modal-title');
        modal.innerHTML = `
            <div class="contacts-modal__backdrop" data-close-contacts></div>
            <div class="contacts-modal__dialog">
                <button type="button" class="contacts-modal__close" aria-label="Закрыть" data-close-contacts>✕</button>
                <div class="contacts-modal__icon">✉️</div>
                <h3 class="contacts-modal__title" id="contacts-modal-title">Связаться с нами</h3>
                <p class="contacts-modal__text">
                    Есть вопросы, идеи или нужна помощь по сайту? Напишите нам на электронную почту:
                </p>
                <div class="contacts-modal__email-box">
                    <a href="mailto:${SUPPORT_EMAIL}" class="contacts-modal__email">${SUPPORT_EMAIL}</a>
                </div>
                <div class="contacts-modal__actions">
                    <button type="button" class="contacts-modal__btn contacts-modal__btn--primary" id="copy-support-email">
                        📋 Скопировать почту
                    </button>
                    <a href="mailto:${SUPPORT_EMAIL}" class="contacts-modal__btn contacts-modal__btn--secondary">
                        Написать письмо
                    </a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target.closest('[data-close-contacts]')) {
                modal.classList.remove('contacts-modal--active');
            }
        });

        const copyBtn = document.getElementById('copy-support-email');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(SUPPORT_EMAIL);
                    copyBtn.textContent = '✓ Почта скопирована!';
                    setTimeout(() => {
                        copyBtn.textContent = '📋 Скопировать почту';
                    }, 2000);
                } catch {
                    prompt('Скопируйте адрес почты:', SUPPORT_EMAIL);
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('contacts-modal--active')) {
                modal.classList.remove('contacts-modal--active');
            }
        });
    }

    modal.classList.add('contacts-modal--active');
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('.footer a');
    if (!link) return;
    if (link.classList.contains('footer-contacts-link') || link.textContent.trim() === 'Контакты') {
        e.preventDefault();
        openContactsModal();
    }
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeaderUserInfo);
} else {
    loadHeaderUserInfo();
}

// Логика выхода из аккаунта
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('access_token');
        window.location.href = '/index.html';
    });
}

// Поиск из шапки: Enter ведёт в каталог с подставленным запросом
const headerSearch = document.getElementById('header-search');
if (headerSearch) {
    headerSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && headerSearch.value.trim()) {
            window.location.href = `/src/pages/catalog/catalog.html?search=${encodeURIComponent(headerSearch.value.trim())}`;
        }
    });
}