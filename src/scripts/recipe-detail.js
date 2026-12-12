import { canManageRecipe, deleteRecipeRequest, getCurrentSessionUser, updateRecipeRequest } from "./recipe-actions.js";

const API_URL = "http://127.0.0.1:8000";

async function loadRecipeDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const recipeId = urlParams.get("id") || "1";

    try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_URL}/recipes/${recipeId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.ok) throw new Error("Рецепт не найден");

        const recipe = await response.json();

        const breadcrumbLast = document.querySelector(".breadcrumbs > span:last-child");
        if (breadcrumbLast) {
            breadcrumbLast.textContent = recipe.title;
        }

        const titleEl = document.querySelector(".recipe-detail__title");
        if (titleEl) titleEl.textContent = recipe.title;

        const leadEl = document.querySelector(".recipe-detail__lead");
        if (leadEl) leadEl.textContent = recipe.description || "Описание отсутствует";

        const coverImg = document.querySelector(".recipe-detail__cover img");
        if (coverImg && recipe.image_url) {
            coverImg.src = recipe.image_url.startsWith("http")
                ? recipe.image_url
                : `${API_URL}${recipe.image_url}`;
        }

        const authorName = document.querySelector(".recipe-detail__author-name");
        if (authorName) {
            authorName.textContent = recipe.author && recipe.author.username ? recipe.author.username : "Пользователь";
        }

        const authorAvatar = document.querySelector(".recipe-detail__author-avatar");
        if (authorAvatar) {
            if (recipe.author && recipe.author.avatar_url) {
                authorAvatar.src = recipe.author.avatar_url.startsWith("http")
                    ? recipe.author.avatar_url
                    : `${API_URL}${recipe.author.avatar_url}`;
            } else {
                authorAvatar.src =
                    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
            }
        }

        const badgeCategory = document.querySelector(".recipe-detail__main > .badge");
        if (badgeCategory) {
            badgeCategory.textContent = recipe.category && recipe.category.name ? recipe.category.name : "Без категории";
        }

        const badges = document.querySelectorAll(".recipe-detail__tags .badge");
        if (badges.length >= 2) {
            badges[0].textContent = `⏱️ ${recipe.cooking_time} мин`;
            badges[1].textContent = `🔥 ${recipe.calories || "?"} ккал`;
        }

        const ingredientsList = document.querySelector(".recipe-ingredients-card__list");
        if (ingredientsList && recipe.ingredients) {
            ingredientsList.innerHTML = recipe.ingredients
                .map(
                    (ing) => `
                <li class="recipe-ingredients-card__item">
                    <label class="checkbox">
                        <input type="checkbox" />
                        <span>${ing.ingredient.name}</span>
                    </label>
                    <span class="recipe-ingredients-card__qty">${ing.amount} ${ing.ingredient.unit || "г"}</span>
                </li>
            `
                )
                .join("");
        }

        const stepsContainer = document.querySelector(".recipe-steps");
        if (stepsContainer && recipe.steps) {
            stepsContainer.querySelectorAll(".recipe-step").forEach((el) => el.remove());
            recipe.steps.forEach((step) => {
                stepsContainer.insertAdjacentHTML(
                    "beforeend",
                    `
                    <div class="recipe-step">
                        <div class="recipe-step__number">${step.step_number}</div>
                        <div class="recipe-step__content">
                            <h3 class="recipe-step__title">Шаг ${step.step_number}</h3>
                            <p class="recipe-step__text">${step.description}</p>
                        </div>
                    </div>
                `
                );
            });
        }

        document.title = `${recipe.title} — Сборник рецептов`;

        // Управление рецептом (редактирование / удаление) для автора или админа
        const currentUser = await getCurrentSessionUser();
        const canManage = canManageRecipe(recipe, currentUser);
        const deleteBtn = document.getElementById("delete-recipe-btn");
        const editBtn = document.getElementById("edit-recipe-btn");

        if (deleteBtn) {
            deleteBtn.hidden = !canManage;
            if (canManage) {
                deleteBtn.onclick = async () => {
                    try {
                        await deleteRecipeRequest(recipe.id);
                        window.location.href = "/src/pages/catalog/catalog.html";
                    } catch (err) {
                        alert(err.message);
                    }
                };
            }
        }

        if (editBtn) {
            editBtn.hidden = !canManage;
            if (canManage) {
                editBtn.onclick = async () => {
                    const nextTitle = prompt("Новое название рецепта:", recipe.title);
                    if (!nextTitle || !nextTitle.trim()) return;
                    try {
                        await updateRecipeRequest(recipe.id, { title: nextTitle.trim() });
                        await loadRecipeDetail();
                    } catch (err) {
                        alert(err.message);
                    }
                };
            }
        }
    } catch (error) {
        console.error("Ошибка загрузки рецепта:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadRecipeDetail);