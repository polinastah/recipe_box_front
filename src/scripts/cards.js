import { API_URL, apiFetch, getToken } from "./api.js";
import { t, translateCategoryName } from "./i18n.js";

const PLACEHOLDER = "https://via.placeholder.com/600x400?text=No+Image";
const LOGIN_URL = "/src/pages/login/login.html";

export function resolveImageUrl(url) {
    if (!url) return PLACEHOLDER;
    return url.startsWith("http") || url.startsWith("data:") ? url : `${API_URL}${url}`;
}

export function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
}

export function renderRecipeCard(recipe, { style = "", showDescription = false } = {}) {
    const fav = Boolean(recipe.is_favorite);
    const sharedBadge = recipe._sharedWithMe ? t("card.sharedBadge") : "";
    const privateBadge = !recipe._sharedWithMe && recipe.is_private ? t("card.privateBadge") : "";

    return `
        <article class="recipe-card" ${style ? `style="${style}"` : ""}>
            <div class="recipe-card__image">
                <img src="${esc(resolveImageUrl(recipe.image_url))}" alt="${esc(recipe.title)}" />
                <button class="recipe-card__image-favorite" type="button"
                        data-recipe-id="${recipe.id}" data-favorite="${fav}"
                        aria-label="${esc(fav ? t("card.favRemove") : t("card.favAdd"))}">${fav ? "❤️" : "🤍"}</button>
            </div>
            <div class="recipe-card__body">
                <span class="recipe-card__category">${esc(recipe.category ? translateCategoryName(recipe.category.name) : t("common.noCategory"))}${privateBadge}${sharedBadge}</span>
                <h3 class="recipe-card__title">
                    <a href="/src/pages/recipe/recipe.html?id=${recipe.id}" class="recipe-card__title-link">${esc(recipe.title)}</a>
                </h3>
                ${showDescription && recipe.description ? `<p class="recipe-card__desc">${esc(recipe.description)}</p>` : ""}
                <div class="recipe-card__meta">
                    <span>⏱️ ${recipe.cooking_time} ${t("common.min")}</span>
                    <span>🔥 ${recipe.calories || "?"} ${t("common.kcal")}</span>
                </div>
            </div>
        </article>
    `;
}

export function bindFavoriteButtons(container, onChange) {
    if (!container || container.dataset.favBound === "1") return;
    container.dataset.favBound = "1";

    container.addEventListener("click", async (event) => {
        const btn = event.target.closest(".recipe-card__image-favorite");
        if (!btn || !container.contains(btn) || btn.disabled) return;
        event.preventDefault();

        if (!getToken()) {
            window.location.href = LOGIN_URL;
            return;
        }

        const id = btn.dataset.recipeId;
        const wasFavorite = btn.dataset.favorite === "true";
        btn.disabled = true;

        try {
            const response = await apiFetch(`/favorites/${id}`, { method: wasFavorite ? "DELETE" : "POST" });

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                window.location.href = LOGIN_URL;
                return;
            }
            if (response.ok) {
                const nowFavorite = !wasFavorite;
                btn.dataset.favorite = String(nowFavorite);
                btn.textContent = nowFavorite ? "❤️" : "🤍";
                btn.setAttribute("aria-label", nowFavorite ? t("card.favRemove") : t("card.favAdd"));
                if (onChange) onChange(id, nowFavorite, btn);
            } else {
                console.error("Не удалось изменить избранное:", response.status);
            }
        } catch (error) {
            console.error("Ошибка сети при работе с избранным:", error);
        } finally {
            btn.disabled = false;
        }
    });
}