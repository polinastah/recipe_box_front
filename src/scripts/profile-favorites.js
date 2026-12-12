import { apiFetch, getToken } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";

const favContainer = document.getElementById("favorites-container");
const favCountEl = document.getElementById("favorites-count");
const myContainer = document.getElementById("my-recipes-container");
const myCountEl = document.getElementById("my-recipes-count");

const tabFav = document.getElementById("tab-favorites");
const tabMy = document.getElementById("tab-my-recipes");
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
    if (!tabFav || !tabMy || !favContainer || !myContainer) return;
    const isMy = mode === "my";

    tabFav.classList.toggle("profile__tab--active", !isMy);
    tabMy.classList.toggle("profile__tab--active", isMy);

    favContainer.style.display = isMy ? "none" : "";
    myContainer.style.display = isMy ? "" : "none";

    if (headingEl) {
        headingEl.textContent = isMy
            ? "Мои рецепты (личные приватные)"
            : "Любимые рецепты";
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

        // У каждого рецепта из /favorites/ ставим is_favorite: true, чтобы сердечко было красным ❤️
        favContainer.innerHTML = recipes
            .map((r) => renderRecipeCard({ ...r, is_favorite: true }, { showDescription: true }))
            .join("");
        updateFavCount();
    } catch (error) {
        console.error("Ошибка загрузки избранного:", error);
        favContainer.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить избранное.</p>`;
    }
}

async function loadMyRecipes() {
    if (!myContainer) return;

    if (!getToken()) {
        myContainer.innerHTML = `<p style="color:#8A7B72;">Войдите в аккаунт, чтобы увидеть свои рецепты.</p>`;
        return;
    }

    bindFavoriteButtons(myContainer);

    try {
        const meRes = await apiFetch("/auth/me");
        if (!meRes.ok) throw new Error("Не удалось определить пользователя");
        const me = await meRes.json();

        const res = await apiFetch(`/recipes/?author_id=${me.id}&limit=100`);
        if (!res.ok) throw new Error(`Ошибка ${res.status}`);
        const recipes = await res.json();

        // Во вкладке «Мои рецепты» показываем ТОЛЬКО приватные рецепты пользователя
        const privateRecipes = recipes.filter((r) => Boolean(r.is_private));

        if (myCountEl) myCountEl.textContent = String(privateRecipes.length);

        myContainer.innerHTML = privateRecipes.length
            ? privateRecipes.map((r) => renderRecipeCard(r, { showDescription: true })).join("")
            : `<p style="color:#8A7B72;">У вас пока нет личных приватных рецептов. Добавьте рецепт со страницы блюда кнопкой «➕ Добавить в Мои рецепты» или поставьте галочку «Приватный» при создании.</p>`;
    } catch (error) {
        console.error("Ошибка загрузки моих рецептов:", error);
        myContainer.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить ваши рецепты.</p>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (tabFav) tabFav.addEventListener("click", () => switchTab("fav"));
    if (tabMy) tabMy.addEventListener("click", () => switchTab("my"));

    loadFavorites();
    loadMyRecipes();
});