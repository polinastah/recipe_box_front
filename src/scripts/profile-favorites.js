import { apiFetch, getToken } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";
import { onLanguageChange, t } from "./i18n.js";

const favContainer = document.getElementById("favorites-container");
const favCountEl = document.getElementById("favorites-count");
const myContainer = document.getElementById("my-recipes-container");
const myCountEl = document.getElementById("my-recipes-count");
const pubContainer = document.getElementById("published-container");
const pubCountEl = document.getElementById("published-count");

const tabFav = document.getElementById("tab-favorites");
const tabMy = document.getElementById("tab-my-recipes");
const tabPub = document.getElementById("tab-published");
const headingEl = document.getElementById("profile-recipes-heading");

let currentTabMode = "fav";
let cachedFavs = null;
let cachedMy = null;
let cachedPub = null;
let favLoadErr = false;
let recipesLoadErr = false;
let viewingOtherMode = false;

function updateHeading() {
    if (!headingEl) return;
    if (currentTabMode === "my") {
        headingEl.textContent = t("profile.headingMy");
    } else if (currentTabMode === "published") {
        headingEl.textContent = t("profile.headingPub");
    } else {
        headingEl.textContent = t("profile.headingFav");
    }
}

function updateFavCount() {
    if (!favContainer) return;
    const n = favContainer.querySelectorAll(".recipe-card").length;
    if (favCountEl) favCountEl.textContent = String(n);
    if (n === 0 && getToken()) {
        favContainer.innerHTML = `<p style="color:#8A7B72;">${t("profile.favEmpty")}</p>`;
    }
}

function renderFavs() {
    if (!favContainer) return;
    if (!getToken()) {
        favContainer.innerHTML = `<p style="color:#8A7B72;">${t("profile.favNeedLogin")}</p>`;
        return;
    }
    if (favLoadErr) {
        favContainer.innerHTML = `<p style="color:#c0392b;">${t("profile.favLoadErr")}</p>`;
        return;
    }
    if (!cachedFavs) return;
    favContainer.innerHTML = cachedFavs
        .map((r) => renderRecipeCard({ ...r, is_favorite: true }, { showDescription: true }))
        .join("");
    updateFavCount();
}

function renderAuthorLists() {
    if (recipesLoadErr) {
        if (pubContainer) pubContainer.innerHTML = `<p style="color:#c0392b;">${t("profile.recipesLoadErr")}</p>`;
        return;
    }
    if (!getToken() && !viewingOtherMode) {
        if (myContainer) myContainer.innerHTML = `<p style="color:#8A7B72;">${t("profile.needLoginRecipes")}</p>`;
        if (pubContainer) pubContainer.innerHTML = `<p style="color:#8A7B72;">${t("profile.needLoginPub")}</p>`;
        return;
    }
    if (cachedMy !== null && myContainer) {
        if (myCountEl) myCountEl.textContent = String(cachedMy.length);
        myContainer.innerHTML = cachedMy.length
            ? cachedMy.map((r) => renderRecipeCard(r, { showDescription: true })).join("")
            : `<p style="color:#8A7B72;">${t("profile.myEmpty")}</p>`;
    }
    if (cachedPub !== null && pubContainer) {
        if (pubCountEl) pubCountEl.textContent = String(cachedPub.length);
        pubContainer.innerHTML = cachedPub.length
            ? cachedPub.map((r) => renderRecipeCard(r, { showDescription: true })).join("")
            : `<p style="color:#8A7B72;">${t("profile.pubEmpty")}</p>`;
    }
}

function switchTab(mode) {
    currentTabMode = mode;
    if (!favContainer || !myContainer || !pubContainer) return;

    if (tabFav) tabFav.classList.toggle("profile__tab--active", mode === "fav");
    if (tabMy) tabMy.classList.toggle("profile__tab--active", mode === "my");
    if (tabPub) tabPub.classList.toggle("profile__tab--active", mode === "published");

    favContainer.style.display = mode === "fav" ? "" : "none";
    myContainer.style.display = mode === "my" ? "" : "none";
    pubContainer.style.display = mode === "published" ? "" : "none";

    updateHeading();
}

async function loadFavorites() {
    if (!favContainer) return;

    if (!getToken()) {
        renderFavs();
        return;
    }

    bindFavoriteButtons(favContainer, (id, isFavorite, btn) => {
        if (!isFavorite) {
            cachedFavs = (cachedFavs || []).filter((r) => String(r.id) !== String(id));
            btn.closest(".recipe-card")?.remove();
            updateFavCount();
        }
    });

    try {
        const response = await apiFetch("/favorites/");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        cachedFavs = await response.json();
        favLoadErr = false;
    } catch (error) {
        console.error("Ошибка загрузки избранного:", error);
        favLoadErr = true;
    }
    renderFavs();
}

async function loadAuthorRecipes(authorId, isOwner) {
    if (myContainer && isOwner) bindFavoriteButtons(myContainer);
    if (pubContainer) bindFavoriteButtons(pubContainer);

    try {
        const res = await apiFetch(`/recipes/?author_id=${authorId}&limit=100`);
        if (!res.ok) throw new Error(`Ошибка ${res.status}`);
        const recipes = await res.json();

        const privateRecipes = recipes.filter((r) => Boolean(r.is_private));
        const publicRecipes = recipes.filter((r) => !r.is_private);

        let sharedRecipes = [];
        if (isOwner) {
            try {
                const sharedRes = await apiFetch("/recipes/shared-with-me");
                if (sharedRes.ok) {
                    const list = await sharedRes.json();
                    sharedRecipes = list.map((r) => ({ ...r, _sharedWithMe: true }));
                }
            } catch {}
        }

        cachedMy = isOwner ? [...privateRecipes, ...sharedRecipes] : null;
        cachedPub = publicRecipes;
        recipesLoadErr = false;
    } catch (error) {
        console.error("Ошибка загрузки рецептов пользователя:", error);
        recipesLoadErr = true;
    }
    renderAuthorLists();
}

onLanguageChange(() => {
    updateHeading();
    renderFavs();
    renderAuthorLists();
});

document.addEventListener("DOMContentLoaded", async () => {
    if (tabFav) tabFav.addEventListener("click", () => switchTab("fav"));
    if (tabMy) tabMy.addEventListener("click", () => switchTab("my"));
    if (tabPub) tabPub.addEventListener("click", () => switchTab("published"));

    const viewUserId = new URLSearchParams(window.location.search).get("user_id");
    let currentUser = null;

    if (getToken()) {
        try {
            const meRes = await apiFetch("/auth/me");
            if (meRes.ok) currentUser = await meRes.json();
        } catch {}
    }

    const isViewingOther =
        viewUserId && (!currentUser || Number(viewUserId) !== Number(currentUser.id));

    viewingOtherMode = Boolean(isViewingOther);

    if (isViewingOther) {
        switchTab("published");
        await loadAuthorRecipes(viewUserId, false);
        return;
    }

    await loadFavorites();
    if (currentUser) {
        await loadAuthorRecipes(currentUser.id, true);
    } else {
        renderAuthorLists();
    }
});