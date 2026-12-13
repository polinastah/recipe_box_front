import { apiFetch, getToken } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";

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

function updateFavCount() {
    if (!favContainer) return;
    const n = favContainer.querySelectorAll(".recipe-card").length;
    if (favCountEl) favCountEl.textContent = String(n);
    if (n === 0 && getToken()) {
        favContainer.innerHTML = `<p style="color:#8A7B72;">В избранном пока пусто. Нажмите на сердечко у рецепта в каталоге.</p>`;
    }
}

function switchTab(mode) {
    if (!favContainer || !myContainer || !pubContainer) return;

    if (tabFav) tabFav.classList.toggle("profile__tab--active", mode === "fav");
    if (tabMy) tabMy.classList.toggle("profile__tab--active", mode === "my");
    if (tabPub) tabPub.classList.toggle("profile__tab--active", mode === "published");

    favContainer.style.display = mode === "fav" ? "" : "none";
    myContainer.style.display = mode === "my" ? "" : "none";
    pubContainer.style.display = mode === "published" ? "" : "none";

    if (headingEl) {
        if (mode === "my") {
            headingEl.textContent = "Мои рецепты (личные приватные и доступные мне)";
        } else if (mode === "published") {
            headingEl.textContent = "Опубликованные рецепты";
        } else {
            headingEl.textContent = "Любимые рецепты";
        }
    }
}

async function loadFavorites() {
    if (!favContainer) return;

    if (!getToken()) {
        favContainer.innerHTML = `<p style="color:#8A7B72;">Войдите в аккаунт, чтобы увидеть избранное.</p>`;
        return;
    }

    bindFavoriteButtons(favContainer, (id, isFavorite, btn) => {
        if (!isFavorite) {
            btn.closest(".recipe-card")?.remove();
            updateFavCount();
        }
    });

    try {
        const response = await apiFetch("/favorites/");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        const recipes = await response.json();

        favContainer.innerHTML = recipes
            .map((r) => renderRecipeCard({ ...r, is_favorite: true }, { showDescription: true }))
            .join("");
        updateFavCount();
    } catch (error) {
        console.error("Ошибка загрузки избранного:", error);
        favContainer.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить избранное.</p>`;
    }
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

        const allMyRecipes = [...privateRecipes, ...sharedRecipes];

        if (isOwner && myContainer) {
            if (myCountEl) myCountEl.textContent = String(allMyRecipes.length);
            myContainer.innerHTML = allMyRecipes.length
                ? allMyRecipes.map((r) => renderRecipeCard(r, { showDescription: true })).join("")
                : `<p style="color:#8A7B72;">У вас пока нет личных приватных рецептов.</p>`;
        }

        if (pubContainer) {
            if (pubCountEl) pubCountEl.textContent = String(publicRecipes.length);
            pubContainer.innerHTML = publicRecipes.length
                ? publicRecipes.map((r) => renderRecipeCard(r, { showDescription: true })).join("")
                : `<p style="color:#8A7B72;">Опубликованных рецептов в общем каталоге пока нет.</p>`;
        }
    } catch (error) {
        console.error("Ошибка загрузки рецептов пользователя:", error);
        if (pubContainer) pubContainer.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить рецепты.</p>`;
    }
}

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

    if (isViewingOther) {
        switchTab("published");
        await loadAuthorRecipes(viewUserId, false);
        return;
    }

    await loadFavorites();
    if (currentUser) {
        await loadAuthorRecipes(currentUser.id, true);
    } else if (myContainer && pubContainer) {
        myContainer.innerHTML = `<p style="color:#8A7B72;">Войдите в аккаунт, чтобы увидеть свои рецепты.</p>`;
        pubContainer.innerHTML = `<p style="color:#8A7B72;">Войдите в аккаунт, чтобы увидеть опубликованные рецепты.</p>`;
    }
});