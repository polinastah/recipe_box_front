import { apiFetch, getToken } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";

const container = document.getElementById("favorites-container");
const countEl = document.getElementById("favorites-count");

function updateCount() {
    if (!container) return;
    const n = container.querySelectorAll(".recipe-card").length;
    if (countEl) countEl.textContent = String(n);
    if (n === 0 && getToken()) {
        container.innerHTML = `<p style="color:#8A7B72;">В избранном пока пусто. Нажмите на сердечко у рецепта в каталоге.</p>`;
    }
}

async function loadFavorites() {
    if (!container) return;

    if (!getToken()) {
        container.innerHTML = `<p style="color:#8A7B72;">Войдите в аккаунт, чтобы увидеть избранное.</p>`;
        return;
    }

    bindFavoriteButtons(container, (id, isFavorite, btn) => {
        if (!isFavorite) {
            // рецепт убрали из избранного — убираем карточку со страницы
            btn.closest(".recipe-card")?.remove();
            updateCount();
        }
    });

    try {
        const response = await apiFetch("/favorites/");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        const recipes = await response.json();

        container.innerHTML = recipes.map((r) => renderRecipeCard(r, { showDescription: true })).join("");
        updateCount();
    } catch (error) {
        console.error("Ошибка загрузки избранного:", error);
        container.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить избранное.</p>`;
    }
}

document.addEventListener("DOMContentLoaded", loadFavorites);