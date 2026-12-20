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
            authorAvatar.onerror = () => {
                authorAvatar.onerror = null;
                authorAvatar.src = DEFAULT_AVATAR;
            };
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

            let historyBtn = null;
            if (getToken()) {
                try {
                    const vRes = await apiFetch(`/recipes/${recipe.id}/versions`);
                    if (vRes.ok) {
                        const versions = await vRes.json();
                        if (Array.isArray(versions) && versions.length > 1) {
                            historyBtn = document.createElement("button");
                            historyBtn.type = "button";
                            historyBtn.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                            historyBtn.textContent = "🕘 История изменений";
                            historyBtn.addEventListener("click", () =>
                                openHistoryModal(recipe, versions, isOwner || isAdmin)
                            );
                        }
                    }
                } catch (e) {
                    console.warn("Не удалось загрузить историю версий:", e);
                }
            }

            if (isOwner || isAdmin) {
                const editLink = document.createElement("a");
                editLink.href = `/src/pages/recipe/add-recipe.html?edit=${recipe.id}`;
                editLink.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                editLink.textContent = "✏️ Изменить рецепт";
                controls.appendChild(editLink);
                if (historyBtn) controls.appendChild(historyBtn);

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

            if (!(isOwner || isAdmin) && historyBtn) {
                controls.appendChild(historyBtn);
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

onLanguageChange(renderRecipeLabels);

function normText(s) {
    return String(s ?? "").trim().replace(/\s+/g, " ");
}

function diffSnapshots(current, snapshot) {
    const changes = [];
    // Поля рецепта
    const fields = [
        ["title", "Название"],
        ["description", "Описание"],
        ["cooking_time", "Время приготовления"],
        ["servings", "Порций"],
        ["calories", "Калорийность"],
    ];
    for (const [key, label] of fields) {
        if (normText(current[key]) !== normText(snapshot[key])) {
            changes.push({
                type: "field",
                key,
                label,
                oldVal: current[key],
                newVal: snapshot[key],
            });
        }
    }

    // Фото рецепта
    if ((current.image_url || "") !== (snapshot.image_url || "")) {
        const oldImg = current.image_url || "";
        const newImg = snapshot.image_url || "";
        if (oldImg && !newImg) {
            changes.push({ type: "recipe_image_removed" });
        } else if (!oldImg && newImg) {
            changes.push({ type: "recipe_image_added" });
        } else {
            changes.push({ type: "recipe_image_changed" });
        }
    }

    // Категория
    const curCatId = current.category?.id ?? null;
    const snapCatId = snapshot.category_id ?? null;
    const sameCategory =
        (curCatId === null && snapCatId === null) ||
        (curCatId !== null && snapCatId !== null && Number(curCatId) === Number(snapCatId));

    if (!sameCategory) {
        changes.push({
            type: "category_changed",
            oldId: curCatId,
            newId: snapCatId,
            oldName: current.category?.name ?? null,
            newName: snapshot.category_name ?? null,
        });
    }

    // Приватность
    const curPriv = Boolean(current.is_private);
    const snapPriv = Boolean(snapshot.is_private);
    if (curPriv !== snapPriv) {
        changes.push({
            type: "privacy_changed",
            oldVal: curPriv,
            newVal: snapPriv,
        });
    }

    // Ингредиенты (по id: у current — ingredient.id, у snapshot — ingredient_id)
    const curIngs = new Map(
        (current.ingredients || []).map((i) => [Number(i.ingredient?.id ?? i.ingredient_id), i])
    );
    const snapIngs = new Map(
        (snapshot.ingredients || []).map((i) => [Number(i.ingredient_id), i])
    );

        for (const [id, ing] of snapIngs) {
        const cur = curIngs.get(id);
        if (!cur) {
            changes.push({
                type: "ingredient_added",
                name: ing.name,
                amount: ing.amount,
                amount_text: ing.amount_text,
                unit: ing.unit,
            });
        } else {
            const curAmount = Number(cur.amount ?? 0);
            const newAmount = Number(ing.amount ?? 0);
            const curText = cur.amount_text || null;
            const newText = ing.amount_text || null;

            if (curAmount !== newAmount || curText !== newText) {
                changes.push({
                    type: "ingredient_changed",
                    name: ing.name,
                    oldVal: curAmount,
                    newVal: newAmount,
                    oldText: curText,
                    newText: newText,
                    unit: ing.unit,
                });
            }
        }
    }
    for (const [id, cur] of curIngs) {
        if (!snapIngs.has(id)) {
            changes.push({
                type: "ingredient_removed",
                name: cur.ingredient?.name || `#${id}`,
                amount: cur.amount,
                amount_text: cur.amount_text,
                unit: cur.ingredient?.unit || "гр",
            });
        }
    }

    // Шаги (по номеру)
    const curSteps = new Map((current.steps || []).map(s => [s.step_number, s]));
    const snapSteps = new Map((snapshot.steps || []).map(s => [s.step_number, s]));
    for (const [n, st] of snapSteps) {
        const cur = curSteps.get(n);
        if (!cur) {
            changes.push({ type: "step_added", step_number: n });
            continue;
        }
        const textChanged = normText(cur.description) !== normText(st.description);
        const imageChanged = (cur.image_url || "") !== (st.image_url || "");
        if (textChanged && imageChanged) {
            changes.push({ type: "step_both_changed", step_number: n });
        } else if (textChanged) {
            changes.push({ type: "step_text_changed", step_number: n });
        } else if (imageChanged) {
            changes.push({ type: "step_image_changed", step_number: n });
        }
    }
    for (const [n] of curSteps) {
        if (!snapSteps.has(n)) changes.push({ type: "step_removed", step_number: n });
    }

    return changes;
}

function formatAmount(amount, text, unit) {
    if (text) return text;
    return `${amount} ${unit || ""}`.trim();
}

function renderDiffSummary(changes) {
    if (!changes.length) return `<div class="history-preview__diff-empty">Отличий от текущей версии нет.</div>`;
    const parts = changes.map((c) => {
        switch (c.type) {
            case "field": return `<li>Поле <b>«${c.label}»</b> изменено</li>`;
            case "ingredient_changed":
                return `<li>Изменено количество <b>${c.name}</b>: ${formatAmount(c.oldVal, c.oldText, c.unit)} → ${formatAmount(c.newVal, c.newText, c.unit)}</li>`;
            case "ingredient_added":
                return `<li>Добавлен ингредиент <b>${c.name}</b> (${formatAmount(c.amount, c.amount_text, c.unit)})</li>`;
            case "ingredient_removed":
                return `<li>Удалён ингредиент <b>${c.name}</b> (${formatAmount(c.amount, c.amount_text, c.unit)})</li>`;
            case "step_added": return `<li>Добавлен шаг ${c.step_number}</li>`;
            case "step_removed": return `<li>Удалён шаг ${c.step_number}</li>`;
            case "step_changed": return `<li>Изменён текст шага ${c.step_number}</li>`;
            case "step_added": return `<li>Добавлен шаг ${c.step_number}</li>`;
            case "step_removed": return `<li>Удалён шаг ${c.step_number}</li>`;
            case "step_text_changed": return `<li>Изменён текст шага ${c.step_number}</li>`;
            case "step_image_changed": return `<li>Изменено фото шага ${c.step_number}</li>`;
            case "step_both_changed": return `<li>Изменены текст и фото шага ${c.step_number}</li>`;
            case "recipe_image_changed": return `<li>Изменено главное фото рецепта</li>`;
            case "recipe_image_added": return `<li>Добавлено главное фото рецепта</li>`;
            case "recipe_image_removed": return `<li>Удалено главное фото рецепта</li>`;
            case "category_changed":
                return `<li>Изменена категория: ${c.oldName || "—"} → ${c.newName || "—"}</li>`;
            case "privacy_changed":
                return `<li>Изменена приватность: ${c.oldVal ? "приватный" : "публичный"} → ${c.newVal ? "приватный" : "публичный"}</li>`;
            default: return "";
        }
    }).join("");
    return `<ul class="history-preview__diff-list">${parts}</ul>`;
}

function isChanged(field, current, snapshot) {
    return normText(current[field]) !== normText(snapshot[field]);
}


function openHistoryModal(recipe, versions, canRestore) {
    const modal = document.createElement("div");
    modal.className = "history-modal";
    modal.innerHTML = `
        <div class="history-modal__backdrop"></div>
        <div class="history-modal__dialog">
            <button class="history-modal__close" type="button" aria-label="Закрыть">✕</button>
            <h3 class="history-modal__title">История изменений</h3>
            <p class="history-modal__subtitle">${recipe.title}</p>
            <ul class="history-modal__list"></ul>
            <div class="history-preview" hidden></div>
        </div>
    `;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add("history-modal--active"));

    const close = () => {
        modal.classList.remove("history-modal--active");
        setTimeout(() => modal.remove(), 200);
    };
    modal.querySelector(".history-modal__backdrop").addEventListener("click", close);
    modal.querySelector(".history-modal__close").addEventListener("click", close);

    const listEl = modal.querySelector(".history-modal__list");
    const previewEl = modal.querySelector(".history-preview");

    const renderList = () => {
        previewEl.hidden = true;
        listEl.hidden = false;
        listEl.innerHTML = versions.map((v) => {
            const date = new Date(v.created_at).toLocaleString("ru-RU", {
                day: "numeric", month: "long", year: "numeric",
                hour: "2-digit", minute: "2-digit",
            });
            const author = v.changed_by_username ? ` · ${v.changed_by_username}` : "";
            const comment = v.comment ? `<span class="history-modal__comment">${v.comment}</span>` : "";
            const actionBtn = canRestore
                ? `<button type="button" class="history-modal__restore" data-action="restore" data-version-id="${v.id}">Восстановить</button>`
                : `<button type="button" class="history-modal__restore" data-action="copy" data-version-id="${v.id}">Сохранить к себе</button>`;
            return `
                <li class="history-modal__item">
                    <div class="history-modal__info">
                        <div class="history-modal__version">Версия #${v.version_number}</div>
                        <div class="history-modal__meta">${date}${author}</div>
                        ${comment}
                    </div>
                    <div class="history-modal__actions">
                        <button type="button" class="history-modal__view" data-version-id="${v.id}">👁 Просмотр</button>
                        ${actionBtn}
                    </div>
                </li>
            `;
        }).join("");
    };

    const openPreview = async (versionId) => {
        previewEl.hidden = false;
        listEl.hidden = true;
        previewEl.innerHTML = `<div class="history-preview__loading">Загрузка версии…</div>`;
        try {
            const res = await apiFetch(`/recipes/${recipe.id}/versions/${versionId}`);
            if (!res.ok) throw new Error(`Ошибка ${res.status}`);
            const v = await res.json();
            const snap = v.snapshot || {};
            const changes = diffSnapshots(recipe, snap);

            // Ингредиенты
            const ingHtml = (snap.ingredients || []).length
                ? `<ul class="history-preview__ings">${snap.ingredients.map(i => {
                    const changed = changes.some(c =>
                        (c.type === "ingredient_changed" && c.name === i.name) ||
                        (c.type === "ingredient_added" && c.name === i.name)
                    );
                    const display = i.amount_text ? i.amount_text : `${i.amount} ${i.unit || ""}`.trim();
                    return `<li class="${changed ? "is-changed" : ""}">${i.name} — ${display}</li>`;
                }).join("")}</ul>`
                : `<p class="history-preview__empty">Ингредиенты не указаны</p>`;

            // Шаги
            const stepHtml = (snap.steps || []).length
                ? (snap.steps || []).map(s => {
                    const textChanged = changes.some(c =>
                        (c.type === "step_text_changed" || c.type === "step_both_changed") &&
                        c.step_number === s.step_number
                    );
                    const imageChanged = changes.some(c =>
                        (c.type === "step_image_changed" || c.type === "step_both_changed") &&
                        c.step_number === s.step_number
                    );
                    return `<div class="history-preview__step">
                        <div class="history-preview__step-text ${textChanged ? "is-changed" : ""}">
                            <b>Шаг ${s.step_number}.</b> ${s.description}
                        </div>
                        ${s.image_url
                            ? `<img class="history-preview__step-img ${imageChanged ? "is-changed" : ""}" src="${resolveMediaUrl(s.image_url)}" alt="Шаг ${s.step_number}" />`
                            : (imageChanged
                                ? `<div class="history-preview__step-img history-preview__step-img--empty is-changed">Фото отсутствует</div>`
                                : "")}
                    </div>`;
                }).join("")
                : `<p class="history-preview__empty">Шаги не указаны</p>`;

            const timeChanged = isChanged("cooking_time", recipe, snap);
            const calChanged = isChanged("calories", recipe, snap);
            const servChanged = isChanged("servings", recipe, snap);

            const metaHtml = `
                <span class="history-preview__meta-item ${timeChanged ? "is-changed" : ""}">⏱️ ${snap.cooking_time ?? "?"} мин</span>
                <span class="history-preview__meta-item ${calChanged ? "is-changed" : ""}">🔥 ${snap.calories ?? "?"} ккал</span>
                <span class="history-preview__meta-item ${servChanged ? "is-changed" : ""}">🍽 ${snap.servings ?? "?"} порц.</span>
            `;

            previewEl.innerHTML = `
                <div class="history-preview__back">
                    <button type="button" class="history-preview__back-btn">← Назад к списку</button>
                </div>
                <div class="history-preview__header">
                    <div class="history-preview__version">Просмотр версии #${v.version_number}</div>
                    <div class="history-preview__meta">${new Date(v.created_at).toLocaleString("ru-RU")}${v.changed_by_username ? " · " + v.changed_by_username : ""}</div>
                    ${v.comment ? `<div class="history-preview__comment">${v.comment}</div>` : ""}
                </div>
                <div class="history-preview__diff">
                    <b>Отличия от текущей версии:</b>
                    ${renderDiffSummary(changes)}
                </div>
                <h4 class="history-preview__title ${isChanged("title", recipe, snap) ? "is-changed" : ""}">${snap.title || "Без названия"}</h4>
                <p class="history-preview__desc ${isChanged("description", recipe, snap) ? "is-changed" : ""}">${snap.description || "Описание отсутствует"}</p>
                <div class="history-preview__meta-row">${metaHtml}</div>
                <div class="history-preview__cat ${changes.some(c => c.type === "category_changed") ? "is-changed" : ""}">
                    Категория: ${snap.category_name || "Без категории"}
                </div>
                <div class="history-preview__privacy ${changes.some(c => c.type === "privacy_changed") ? "is-changed" : ""}">
                    ${snap.is_private ? "🔒 Приватный рецепт" : "🌍 Публичный рецепт"}
                </div>
                ${snap.image_url
                    ? `<img class="history-preview__cover ${changes.some(c => c.type.startsWith("recipe_image")) ? "is-changed" : ""}" src="${resolveMediaUrl(snap.image_url)}" alt="Фото версии" />`
                    : `<div class="history-preview__cover history-preview__cover--empty ${changes.some(c => c.type.startsWith("recipe_image")) ? "is-changed" : ""}">Фото отсутствует</div>`}
                <h5 class="history-preview__section">Ингредиенты</h5>
                ${ingHtml}
                <h5 class="history-preview__section">Шаги</h5>
                ${stepHtml}
                <div class="history-preview__footer-actions">
                    ${canRestore
                        ? `<button type="button" class="history-modal__restore" data-action="restore" data-version-id="${v.id}">Восстановить эту версию</button>`
                        : `<button type="button" class="history-modal__restore" data-action="copy" data-version-id="${v.id}">Сохранить к себе</button>`}
                </div>
            `;

            previewEl.querySelector(".history-preview__back-btn").addEventListener("click", renderList);
        } catch (e) {
            previewEl.innerHTML = `<div class="history-preview__error">Не удалось загрузить версию: ${e.message}</div>`;
        }
    };

    // Делегирование кликов (список и превью)
    modal.addEventListener("click", async (e) => {
        const viewBtn = e.target.closest(".history-modal__view");
        if (viewBtn) {
            openPreview(viewBtn.dataset.versionId);
            return;
        }
        const actionBtn = e.target.closest(".history-modal__restore");
        if (!actionBtn) return;
        const versionId = actionBtn.dataset.versionId;
        const action = actionBtn.dataset.action;
        if (action === "restore") {
            if (!confirm("Восстановить эту версию рецепта? Текущее состояние тоже сохранится в истории.")) return;
            actionBtn.disabled = true;
            try {
                const res = await apiFetch(`/recipes/${recipe.id}/versions/${versionId}/restore`, { method: "POST" });
                if (res.ok) { close(); window.location.reload(); }
                else {
                    const data = await res.json().catch(() => ({}));
                    alert(data.detail || "Не удалось восстановить версию");
                    actionBtn.disabled = false;
                }
            } catch {
                alert("Не удалось связаться с сервером");
                actionBtn.disabled = false;
            }
        } else if (action === "copy") {
            if (!confirm("Сохранить эту версию в Мои рецепты? Будет создана ваша приватная копия.")) return;
            actionBtn.disabled = true;
            try {
                const res = await apiFetch(`/recipes/${recipe.id}/versions/${versionId}/copy`, { method: "POST" });
                const data = await res.json().catch(() => ({}));
                if (res.ok) window.location.href = `/src/pages/recipe/recipe.html?id=${data.id}`;
                else {
                    alert(data.detail || "Не удалось сохранить версию");
                    actionBtn.disabled = false;
                }
            } catch {
                alert("Не удалось связаться с сервером");
                actionBtn.disabled = false;
            }
        }
    });

    renderList();
}


document.addEventListener("DOMContentLoaded", loadRecipeDetail);