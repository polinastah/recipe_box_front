const API_URL = "http://127.0.0.1:8000";
const CATALOG_PAGE_PATH = "/src/pages/catalog/catalog.html";

async function loadHeaderUserInfo() {
    const token = localStorage.getItem("access_token");
    const loginBtn = document.getElementById("login-btn");
    const userProfileLink = document.getElementById("user-profile-link");

    if (!token) {
        if (loginBtn) loginBtn.style.display = "inline-block";
        if (userProfileLink) userProfileLink.style.display = "none";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
            const userData = await response.json();

            if (loginBtn) loginBtn.style.display = "none";
            if (userProfileLink) userProfileLink.style.display = "flex";

            const headerUserName = document.getElementById("header-user-name");
            if (headerUserName) headerUserName.textContent = userData.username || "Пользователь";

            const headerAvatarImg = document.getElementById("header-avatar-img");
            if (headerAvatarImg) {
                if (userData.avatar_url) {
                    headerAvatarImg.src = userData.avatar_url.startsWith("http")
                        ? userData.avatar_url
                        : `${API_URL}${userData.avatar_url}`;
                } else {
                    headerAvatarImg.src = "https://i.pravatar.cc/64?img=47";
                }
            }
        } else {
            localStorage.removeItem("access_token");
            if (loginBtn) loginBtn.style.display = "inline-block";
            if (userProfileLink) userProfileLink.style.display = "none";
        }
    } catch (error) {
        console.error("Ошибка загрузки данных для шапки:", error);
    }
}

function initHeaderSearch() {
    const headerSearch =
        document.getElementById("header-search") ||
        document.querySelector(".header__search input");
    if (!headerSearch) return;

    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get("search");
    if (initialSearch && !headerSearch.value) {
        headerSearch.value = initialSearch;
    }

    const triggerSearch = () => {
        const query = headerSearch.value.trim();
        const isCatalogPage = window.location.pathname.endsWith("/catalog.html");

        if (isCatalogPage) {
            const catalogSearch = document.getElementById("catalog-search");
            if (catalogSearch) {
                catalogSearch.value = query;
                catalogSearch.dispatchEvent(new Event("input", { bubbles: true }));
                catalogSearch.dispatchEvent(new Event("change", { bubbles: true }));
                return;
            }
        }

        const targetUrl = query
            ? `${CATALOG_PAGE_PATH}?search=${encodeURIComponent(query)}`
            : CATALOG_PAGE_PATH;
        window.location.href = targetUrl;
    };

    headerSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            triggerSearch();
        }
    });

    const parentForm = headerSearch.closest("form");
    if (parentForm) {
        parentForm.addEventListener("submit", (e) => {
            e.preventDefault();
            triggerSearch();
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadHeaderUserInfo();
    initHeaderSearch();
});

// Логика выхода из аккаунта
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("access_token");
        window.location.href = "/index.html";
    });
}