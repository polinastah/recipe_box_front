import { API_URL, apiFetch, getToken } from "./api.js";
import { esc } from "./cards.js";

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
        const [recipeRes, currentUser] = await Promise.all([
            apiFetch(`/recipes/${recipeId}`),
            fetchCurrentUser(),
        ]);

        if (!recipeRes.ok) {
            if (recipeRes.status === 403) {
                const titleEl = document.querySelector(".recipe-detail__title");
                const leadEl = document.querySelector(".recipe-detail__lead");
                if (titleEl) titleEl.textContent = "Это приватный рецепт";
                if (leadEl) {
                    leadEl.textContent = "Доступ к этому рецепту есть только у его автора и приглашённых пользователей.";
                }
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
        const titleEl = document.querySelector(".recipe-detail__title");
        const leadEl = document.querySelector(".recipe-detail__lead");
        if (titleEl) titleEl.textContent = recipe.title;
        if (leadEl) leadEl.textContent = recipe.description || "Описание отсутствует";
        document.title = `${recipe.title} — Сборник рецептов`;

        // Фото рецепта
        const NO_IMAGE =
            "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%23d9d9d9'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial, sans-serif' font-size='36' fill='%23888'>No Image</text></svg>";

        const coverImg = document.querySelector(".recipe-detail__cover img");
        if (coverImg) {
            coverImg.src = recipe.image_url ? resolveMediaUrl(recipe.image_url) : NO_IMAGE;
            coverImg.alt = recipe.title || "Изображение рецепта";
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

        const authorBlock = document.querySelector(".recipe-detail__author");
        if (authorBlock && recipe.author_id) {
            authorBlock.style.cursor = "pointer";
            authorBlock.title = "Посмотреть опубликованные рецепты автора";
            authorBlock.addEventListener("click", () => {
                window.location.href = `/src/pages/profile/profile.html?user_id=${recipe.author_id}`;
            });
        }

        const recipeDateEl = document.getElementById("recipe-date");
        if (recipeDateEl && recipe.created_at) {
            const date = new Date(recipe.created_at);
            const formattedDate = date.toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });
            const formattedTime = date.toLocaleTimeString("ru-RU", {
                hour: "2-digit",
                minute: "2-digit",
            });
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

        // Ингредиенты
        const ingredientsList = document.querySelector(".recipe-ingredients-card__list");
        if (ingredientsList && recipe.ingredients) {
            ingredientsList.innerHTML = recipe.ingredients.length
                ? recipe.ingredients
                      .map((ing) => {
                          const qtyText = ing.amount_text
                              ? esc(ing.amount_text)
                              : `${ing.amount} ${esc(ing.ingredient?.unit || "г")}`;
                          const name = esc(ing.ingredient?.name || "Ингредиент");
                          return `
                              <li class="recipe-ingredients-card__item">
                                  <label class="checkbox">
                                      <input type="checkbox" />
                                      <span>${name}</span>
                                  </label>
                                  <span class="recipe-ingredients-card__qty">${qtyText}</span>
                              </li>
                          `;
                      })
                      .join("")
                : `<li style="color:#8A7B72; font-size:14px;">Ингредиенты не указаны</li>`;
        }

        // Шаги приготовления (только "Шаг 1", без дубля цифр)
        const stepsContainer = document.querySelector(".recipe-steps");
        if (stepsContainer && recipe.steps) {
            stepsContainer.querySelectorAll(".recipe-step").forEach((el) => el.remove());
            recipe.steps.forEach((step) => {
                const cleanText = String(step.description || "").replace(/^\d+[\.\)]\s*/, "");
                const stepEl = document.createElement("div");
                stepEl.className = "recipe-step";

                const contentEl = document.createElement("div");
                contentEl.className = "recipe-step__content";

                const stepTitleEl = document.createElement("h3");
                stepTitleEl.className = "recipe-step__title";
                stepTitleEl.textContent = `Шаг ${step.step_number}`;

                const textEl = document.createElement("p");
                textEl.className = "recipe-step__text";
                textEl.textContent = cleanText;

                contentEl.appendChild(stepTitleEl);
                contentEl.appendChild(textEl);
                if (step.image_url) {
                    const photoDiv = document.createElement("div");
                    photoDiv.className = "recipe-step__photo";
                    const img = document.createElement("img");
                    img.src = resolveMediaUrl(step.image_url);
                    img.alt = `Шаг ${step.step_number}`;
                    photoDiv.appendChild(img);
                    contentEl.appendChild(photoDiv);
                }
                stepEl.appendChild(contentEl);
                stepsContainer.appendChild(stepEl);
            });
        }

        // Кнопки действий в сайдбаре (Избранное, В мои рецепты, Изменить, Удалить, Доступ по email)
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
                    } catch {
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

                if (recipe.is_private) {
                    const accessBox = document.createElement("div");
                    accessBox.className = "recipe-access";
                    accessBox.innerHTML = `
                        <h4 class="recipe-access__title">👥 Доступ по email</h4>
                        <p class="recipe-access__hint">Укажите один или несколько email через запятую:</p>
                        <div class="recipe-access__form">
                            <input type="text" class="recipe-access__input" id="access-email-input" placeholder="user1@mail.ru, user2@mail.ru" />
                            <button type="button" class="recipe-access__btn" id="access-grant-btn">Открыть</button>
                        </div>
                        <small class="recipe-access__status" id="access-status"></small>
                        <ul class="recipe-access__list" id="access-users-list"></ul>
                    `;
                    controls.appendChild(accessBox);

                    const emailInput = accessBox.querySelector("#access-email-input");
                    const grantBtn = accessBox.querySelector("#access-grant-btn");
                    const accessStatus = accessBox.querySelector("#access-status");
                    const accessListEl = accessBox.querySelector("#access-users-list");

                    async function refreshAccessList() {
                        const aRes = await apiFetch(`/recipes/${recipe.id}/access`);
                        if (!aRes.ok) return;
                        const users = await aRes.json();

                        accessListEl.innerHTML = "";
                        if (!users.length) {
                            const emptyLi = document.createElement("li");
                            emptyLi.className = "recipe-access__empty";
                            emptyLi.textContent = "Доступ никому не выдан";
                            accessListEl.appendChild(emptyLi);
                            return;
                        }

                        users.forEach((u) => {
                            const li = document.createElement("li");
                            li.className = "recipe-access__item";

                            const span = document.createElement("span");
                            const strong = document.createElement("strong");
                            strong.textContent = u.username;
                            span.appendChild(strong);
                            span.appendChild(document.createTextNode(` (${u.email})`));

                            const revokeBtn = document.createElement("button");
                            revokeBtn.type = "button";
                            revokeBtn.className = "recipe-access__revoke";
                            revokeBtn.dataset.userId = String(u.user_id);
                            revokeBtn.title = "Отозвать доступ";
                            revokeBtn.textContent = "✕";

                            li.appendChild(span);
                            li.appendChild(revokeBtn);
                            accessListEl.appendChild(li);
                        });
                    }

                    accessListEl.addEventListener("click", async (e) => {
                        const btn = e.target.closest(".recipe-access__revoke");
                        if (!btn) return;
                        const uid = btn.dataset.userId;
                        const dRes = await apiFetch(`/recipes/${recipe.id}/access/${uid}`, {
                            method: "DELETE",
                        });
                        if (dRes.ok || dRes.status === 204) {
                            refreshAccessList();
                        }
                    });

                    grantBtn.addEventListener("click", async () => {
                        const emails = emailInput.value
                            .split(/[,;\s]+/)
                            .map((s) => s.trim())
                            .filter(Boolean);

                        if (!emails.length) {
                            accessStatus.textContent = "Введите хотя бы один email.";
                            accessStatus.style.color = "#b83232";
                            return;
                        }

                        grantBtn.disabled = true;
                        try {
                            const gRes = await apiFetch(`/recipes/${recipe.id}/access`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ emails }),
                            });
                            const data = await gRes.json().catch(() => ({}));
                            if (!gRes.ok) {
                                accessStatus.textContent = data.detail || "Ошибка выдачи доступа.";
                                accessStatus.style.color = "#b83232";
                            } else {
                                const msgParts = [];
                                if (data.granted?.length) msgParts.push(`Открыто: ${data.granted.join(", ")}`);
                                if (data.not_found?.length) msgParts.push(`Не найдены: ${data.not_found.join(", ")}`);
                                accessStatus.textContent = msgParts.join(" · ") || "Готово";
                                accessStatus.style.color = data.not_found?.length ? "#b83232" : "#2e6b34";
                                if (data.granted?.length) emailInput.value = "";
                                refreshAccessList();
                            }
                        } finally {
                            grantBtn.disabled = false;
                        }
                    });

                    refreshAccessList();
                }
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