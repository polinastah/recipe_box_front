const API_URL = "http://127.0.0.1:8000";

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
            if (userProfileLink) userProfileLink.style.display = 'flex'; // или 'inline-flex'

            const headerUserName = document.getElementById('header-user-name');
            if (headerUserName) headerUserName.textContent = userData.username || 'Пользователь';

            const headerAvatarImg = document.getElementById('header-avatar-img');
            if (headerAvatarImg) {
                if (userData.avatar_url) {
                    headerAvatarImg.src = `${API_URL}${userData.avatar_url}`;
                } else {
                    headerAvatarImg.src = "https://i.pravatar.cc/64?img=47";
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

document.addEventListener('DOMContentLoaded', loadHeaderUserInfo);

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