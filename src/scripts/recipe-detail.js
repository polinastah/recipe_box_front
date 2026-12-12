import { canManageRecipe, deleteRecipeRequest, getCurrentSessionUser, updateRecipeRequest } from "./recipe-actions.js";

const API_URL = "http://127.0.0.1:8000";
import { API_URL, apiFetch, getToken } from "./api.js";

function resolveMediaUrl(url) {
    if (!url) return "";
    return url.startsWith("http") || url.startsWith("data:") ? url : `${API_URL}${url}`;
}

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

async function fetchCurrentUser() {
    if (!getToken()) return null;
    try {
        const res = await apiFetch("/auth/me");
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
}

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
        const [recipeRes, currentUser] = await Promise.all([
            apiFetch(`/recipes/${recipeId}`),
            fetchCurrentUser(),
        ]);

        if (!recipeRes.ok) {
            if (recipeRes.status === 403) {
                document.querySelector(".recipe-detail__title").textContent = "Это приватный рецепт";
                document.querySelector(".recipe-detail__lead").textContent =
                    "Доступ к этому рецепту есть только у его автора.";
            }
            return;
        }

        const recipe = await recipeRes.json();

        // Хлебные крошки
        const breadcrumbCat = document.querySelector(".breadcrumbs > a:nth-of-type(2)");
        const breadcrumbLast = document.querySelector(".breadcrumbs > span:last-child");
        if (breadcrumbCat && recipe.category?.name) breadcrumbCat.textContent = recipe.category.name;
        if (breadcrumbLast) breadcrumbLast.textContent = recipe.title;

        // Заголовок и описание
        document.querySelector(".recipe-detail__title").textContent = recipe.title;
        document.querySelector(".recipe-detail__lead").textContent =
            recipe.description || "Описание отсутствует";
        document.title = `${recipe.title} — Сборник рецептов`;

        // Фото рецепта
        const coverImg = document.querySelector(".recipe-detail__cover img");
        if (coverImg) {
            if (recipe.image_url) {
                coverImg.src = resolveMediaUrl(recipe.image_url);
                coverImg.alt = recipe.title;
            }
        }

        // Автор рецепта
        const authorName = document.querySelector(".recipe-detail__author-name");
        if (authorName) {
            authorName.textContent = recipe.author?.username || `Пользователь #${recipe.author_id}`;
        }

        const authorAvatar = document.querySelector(".recipe-detail__author-avatar");
        if (authorAvatar) {
            authorAvatar.src = recipe.author?.avatar_url
                ? resolveMediaUrl(recipe.author.avatar_url)
                : DEFAULT_AVATAR;
        }

        const recipeDateEl = document.getElementById('recipe-date');
        if (recipeDateEl && recipe.created_at) {
            const date = new Date(recipe.created_at);
            const formattedDate = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
            const formattedTime = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            recipeDateEl.textContent = `Опубликовано: ${formattedDate} в ${formattedTime}`;
        }

        const badgeCategory = document.querySelector(".recipe-detail__main > .badge");
        if (badgeCategory) {
            badgeCategory.textContent = recipe.category?.name || "Без категории";
        }

        const tagsEl = document.querySelector(".recipe-detail__tags");
        if (tagsEl) {
            const badges = tagsEl.querySelectorAll(".badge");
            if (badges[0]) badges[0].textContent = `⏱️ ${recipe.cooking_time} мин`;
            if (badges[1]) badges[1].textContent = `🔥 ${recipe.calories ?? "?"} ккал`;
            if (badges[2]) badges[2].style.display = "none";

            if (recipe.is_private) {
                const privBadge = document.createElement("span");
                privBadge.className = "badge badge--orange";
                privBadge.textContent = "🔒 Приватный рецепт";
                tagsEl.appendChild(privBadge);
            }
        }

        // Ингредиенты (с реальными единицами измерения)
        const ingredientsList = document.querySelector(".recipe-ingredients-card__list");
        if (ingredientsList && recipe.ingredients) {
            ingredientsList.innerHTML = recipe.ingredients.length
                ? recipe.ingredients
                      .map((ing) => {
                          const unit = ing.ingredient?.unit || "г";
                          const name = ing.ingredient?.name || "Ингредиент";
                          return `
                              <li class="recipe-ingredients-card__item">
                                  <label class="checkbox">
                                      <input type="checkbox" />
                                      <span>${name}</span>
                                  </label>
                                  <span class="recipe-ingredients-card__qty">${ing.amount} ${unit}</span>
                              </li>
                          `;
                      })
                      .join("")
                : `<li style="color:#8A7B72; font-size:14px;">Ингредиенты не указаны</li>`;
        }

        // Шаги приготовления (только "Шаг 1", без дублирующейся цифры)
        const stepsContainer = document.querySelector(".recipe-steps");
        if (stepsContainer && recipe.steps) {
            stepsContainer.querySelectorAll(".recipe-step").forEach((el) => el.remove());
            recipe.steps.forEach((step) => {
                const cleanText = String(step.description || "").replace(/^\d+[\.\)]\s*/, "");
                const stepEl = document.createElement("div");
                stepEl.className = "recipe-step";

                const contentEl = document.createElement("div");
                contentEl.className = "recipe-step__content";

                const titleEl = document.createElement("h3");
                titleEl.className = "recipe-step__title";
                titleEl.textContent = `Шаг ${step.step_number}`;

                const textEl = document.createElement("p");
                textEl.className = "recipe-step__text";
                textEl.textContent = cleanText;

                contentEl.appendChild(titleEl);
                contentEl.appendChild(textEl);
                stepEl.appendChild(contentEl);
                stepsContainer.appendChild(stepEl);
            });
        }

        // Кнопки действий в сайдбаре (Избранное, В мои рецепты, Изменить, Удалить)
        const sidebarCard = document.querySelector(".recipe-ingredients-card");
        if (sidebarCard) {
            const favBtn = sidebarCard.querySelector("button.header__btn");
            if (favBtn) {
                let isFav = Boolean(recipe.is_favorite);
                const syncFavBtn = () => {
                    favBtn.textContent = isFav ? "💔 Убрать из избранного" : "❤️ Добавить в избранное";
                };
                syncFavBtn();

                favBtn.addEventListener("click", async () => {
                    if (!getToken()) {
                        window.location.href = "/src/pages/login/login.html";
                        return;
                    }
                    const res = await apiFetch(`/favorites/${recipe.id}`, {
                        method: isFav ? "DELETE" : "POST",
                    });
                    if (res.ok) {
                        isFav = !isFav;
                        syncFavBtn();
                    }
                });
            }

            const controls = document.createElement("div");
            controls.className = "recipe-detail__controls";

            const isOwner = currentUser && Number(currentUser.id) === Number(recipe.author_id);
            const isAdmin = currentUser && Number(currentUser.role_id) === 3;

            if (!recipe.is_private) {
                const copyBtn = document.createElement("button");
                copyBtn.type = "button";
                copyBtn.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                copyBtn.textContent = "➕ Добавить в Мои рецепты";
                copyBtn.addEventListener("click", async () => {
                    if (!getToken()) {
                        window.location.href = "/src/pages/login/login.html";
                        return;
                    }
                    copyBtn.disabled = true;
                    try {
                        const res = await apiFetch(`/recipes/${recipe.id}/copy`, { method: "POST" });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                            window.location.href = `/src/pages/recipe/recipe.html?id=${data.id}`;
                        } else {
                            copyBtn.disabled = false;
                            alert(data.detail || `Ошибка ${res.status}: не удалось добавить в Мои рецепты`);
                        }
                    } catch (err) {
                        copyBtn.disabled = false;
                        alert("Не удалось связаться с сервером");
                    }
                });
                controls.appendChild(copyBtn);
            }

            if (isOwner || isAdmin) {
                const editLink = document.createElement("a");
                editLink.href = `/src/pages/recipe/add-recipe.html?edit=${recipe.id}`;
                editLink.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                editLink.textContent = "✏️ Изменить рецепт";
                controls.appendChild(editLink);

                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.className = "recipe-detail__action-btn recipe-detail__action-btn--danger";
                delBtn.textContent = "🗑 Удалить рецепт";
                delBtn.addEventListener("click", async () => {
                    if (!confirm("Удалить этот рецепт безвозвратно?")) return;
                    const res = await apiFetch(`/recipes/${recipe.id}`, { method: "DELETE" });
                    if (res.ok || res.status === 204) {
                        window.location.href = "/src/pages/profile/profile.html";
                    } else {
                        alert("Ошибка при удалении рецепта");
                    }
                });
                controls.appendChild(delBtn);
            }

            sidebarCard.appendChild(controls);
        }

        // Если рецепт приватный — скрываем комментарии полностью
        if (recipe.is_private) {
            const chatSection = document.getElementById("recipe-chat");
            if (chatSection) chatSection.style.display = "none";
        }
    } catch (error) {
        console.error("Ошибка загрузки рецепта:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadRecipeDetail);