import { API_URL, apiFetch, getToken } from "./api.js";
import { getDateLocale, onLanguageChange, t } from "./i18n.js";
import { esc } from "./cards.js";
function resolveMediaUrl(url) {
    if (!url) return "";
    return url.startsWith("http") || url.startsWith("data:") ? url : `${API_URL}${url}`;
}

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

let loadedRecipe = null;
let loadedCurrentUser = null;
let isPrivateForbidden = false;

async function fetchCurrentUser() {
    if (!getToken()) return null;
    try {
        const res = await apiFetch("/auth/me");
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
}

function renderRecipeLabels() {
    if (isPrivateForbidden) {
        const titleEl = document.querySelector(".recipe-detail__title");
        const leadEl = document.querySelector(".recipe-detail__lead");
        if (titleEl) titleEl.textContent = t("recipe.privateTitle");
        if (leadEl) leadEl.textContent = t("recipe.privateText");
        return;
    }

    if (!loadedRecipe) return;
    const recipe = loadedRecipe;

    const titleEl = document.querySelector(".recipe-detail__title");
    const leadEl = document.querySelector(".recipe-detail__lead");
    if (titleEl) titleEl.textContent = recipe.title;
    if (leadEl) leadEl.textContent = recipe.description || t("recipe.noDesc");
    document.title = `${recipe.title} — ${t("common.siteTitle")}`;

    const coverImg = document.querySelector(".recipe-detail__cover img");
    if (coverImg) coverImg.alt = recipe.title || t("recipe.imgAlt");

    const authorName = document.querySelector(".recipe-detail__author-name");
    if (authorName) {
        authorName.textContent = recipe.author?.username || `${t("common.user")} #${recipe.author_id}`;
    }

    const authorBlock = document.querySelector(".recipe-detail__author");
    if (authorBlock && recipe.author_id) {
        authorBlock.title = t("recipe.authorRecipesHint");
    }

    const recipeDateEl = document.getElementById("recipe-date");
    if (recipeDateEl && recipe.created_at) {
        const date = new Date(recipe.created_at);
        const locale = getDateLocale();
        const formattedDate = date.toLocaleDateString(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
        const formattedTime = date.toLocaleTimeString(locale, {
            hour: "2-digit",
            minute: "2-digit",
        });
        recipeDateEl.textContent = t("recipe.publishedAt", { date: formattedDate, time: formattedTime });
    }

    const badgeCategory = document.querySelector(".recipe-detail__main > .badge");
    if (badgeCategory) {
        badgeCategory.textContent = recipe.category?.name || t("common.noCategory");
    }

    const tagsEl = document.querySelector(".recipe-detail__tags");
    if (tagsEl) {
        const badges = tagsEl.querySelectorAll(".badge");
        if (badges[0]) badges[0].textContent = `⏱️ ${recipe.cooking_time} ${t("common.min")}`;
        if (badges[1]) badges[1].textContent = `🔥 ${recipe.calories ?? "?"} ${t("common.kcal")}`;
        if (badges[2]) badges[2].style.display = "none";

        const privBadge = tagsEl.querySelector("[data-private-badge]");
        if (privBadge) privBadge.textContent = t("recipe.privateBadge");
    }

    if (!recipe.ingredients?.length) {
        const ingredientsList = document.querySelector(".recipe-ingredients-card__list");
        if (ingredientsList) {
            ingredientsList.innerHTML = `<li style="color:#8A7B72; font-size:14px;">${t("recipe.noIngredients")}</li>`;
        }
    }

    document.querySelectorAll(".recipe-steps .recipe-step").forEach((stepEl, idx) => {
        const stepTitle = stepEl.querySelector(".recipe-step__title");
        const stepNum = recipe.steps?.[idx]?.step_number ?? idx + 1;
        if (stepTitle) stepTitle.textContent = t("addRecipe.step", { n: stepNum });
    });

    const sidebarCard = document.querySelector(".recipe-ingredients-card");
    if (sidebarCard) {
        const favBtn = sidebarCard.querySelector("button.header__btn");
        if (favBtn && favBtn.dataset.isFav !== undefined) {
            favBtn.textContent = favBtn.dataset.isFav === "true" ? t("recipe.favRemove") : t("recipe.favAdd");
        }
        const copyBtn = sidebarCard.querySelector("[data-copy-btn]");
        if (copyBtn) copyBtn.textContent = t("recipe.copyBtn");
        const editLink = sidebarCard.querySelector("[data-edit-link]");
        if (editLink) editLink.textContent = t("recipe.editBtn");
        const delBtn = sidebarCard.querySelector("[data-del-btn]");
        if (delBtn) delBtn.textContent = t("recipe.delBtn");

        const accessTitle = sidebarCard.querySelector(".recipe-access__title");
        const accessHint = sidebarCard.querySelector(".recipe-access__hint");
        const grantBtn = sidebarCard.querySelector("#access-grant-btn");
        const emptyAccess = sidebarCard.querySelector(".recipe-access__empty");
        if (accessTitle) accessTitle.textContent = t("recipe.accessTitle");
        if (accessHint) accessHint.textContent = t("recipe.accessHint");
        if (grantBtn) grantBtn.textContent = t("recipe.accessOpen");
        if (emptyAccess) emptyAccess.textContent = t("recipe.accessEmpty");
        sidebarCard.querySelectorAll(".recipe-access__revoke").forEach((b) => {
            b.title = t("recipe.accessRevoke");
        });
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
                isPrivateForbidden = true;
                renderRecipeLabels();
            }
            return;
        }

        const recipe = await recipeRes.json();
        loadedRecipe = recipe;
        loadedCurrentUser = currentUser;

        const breadcrumbCat = document.querySelector(".breadcrumbs > a:nth-of-type(2)");
        const breadcrumbLast = document.querySelector(".breadcrumbs > span:last-child");
        if (breadcrumbCat && recipe.category?.name) breadcrumbCat.textContent = recipe.category.name;
        if (breadcrumbLast) breadcrumbLast.textContent = recipe.title;

        const NO_IMAGE =
            "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%23d9d9d9'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial, sans-serif' font-size='36' fill='%23888'>No Image</text></svg>";

        const coverImg = document.querySelector(".recipe-detail__cover img");
        if (coverImg) {
            coverImg.src = recipe.image_url ? resolveMediaUrl(recipe.image_url) : NO_IMAGE;
            coverImg.alt = recipe.title || t("recipe.imgAlt");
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
            authorBlock.addEventListener("click", () => {
                window.location.href = `/src/pages/profile/profile.html?user_id=${recipe.author_id}`;
            });
        }

        const tagsEl = document.querySelector(".recipe-detail__tags");
        if (tagsEl && recipe.is_private) {
            const privBadge = document.createElement("span");
            privBadge.className = "badge badge--orange";
            privBadge.dataset.privateBadge = "1";
            tagsEl.appendChild(privBadge);
        }

        const ingredientsList = document.querySelector(".recipe-ingredients-card__list");
        if (ingredientsList && recipe.ingredients) {
            ingredientsList.innerHTML = recipe.ingredients.length
                ? recipe.ingredients
                .map((ing) => {
                    const qtyText = ing.amount_text
                        ? esc(ing.amount_text)
                        : `${ing.amount} ${esc(ing.ingredient?.unit || t("addRecipe.unitDefault"))}`;
                    const name = esc(ing.ingredient?.name || t("common.ingredient"));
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
                : `<li style="color:#8A7B72; font-size:14px;">${t("recipe.noIngredients")}</li>`;
        }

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
                stepTitleEl.textContent = t("addRecipe.step", { n: step.step_number });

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
                    img.alt = t("addRecipe.step", { n: step.step_number });
                    photoDiv.appendChild(img);
                    contentEl.appendChild(photoDiv);
                }
                stepEl.appendChild(contentEl);
                stepsContainer.appendChild(stepEl);
            });
        }

        const sidebarCard = document.querySelector(".recipe-ingredients-card");
        if (sidebarCard) {
            const favBtn = sidebarCard.querySelector("button.header__btn");
            if (favBtn) {
                let isFav = Boolean(recipe.is_favorite);
                const syncFavBtn = () => {
                    favBtn.dataset.isFav = String(isFav);
                    favBtn.textContent = isFav ? t("recipe.favRemove") : t("recipe.favAdd");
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

            const isOwner = loadedCurrentUser && Number(loadedCurrentUser.id) === Number(recipe.author_id);
            const isAdmin = loadedCurrentUser && Number(loadedCurrentUser.role_id) === 3;

            if (!recipe.is_private) {
                const copyBtn = document.createElement("button");
                copyBtn.type = "button";
                copyBtn.dataset.copyBtn = "1";
                copyBtn.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                copyBtn.textContent = t("recipe.copyBtn");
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
                            alert(data.detail || t("recipe.copyErr", { status: res.status }));
                        }
                    } catch {
                        copyBtn.disabled = false;
                        alert(t("common.networkError"));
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
                editLink.dataset.editLink = "1";
                editLink.href = `/src/pages/recipe/add-recipe.html?edit=${recipe.id}`;
                editLink.className = "recipe-detail__action-btn recipe-detail__action-btn--secondary";
                editLink.textContent = t("recipe.editBtn");
                controls.appendChild(editLink);
                if (historyBtn) controls.appendChild(historyBtn);

                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.dataset.delBtn = "1";
                delBtn.className = "recipe-detail__action-btn recipe-detail__action-btn--danger";
                delBtn.textContent = t("recipe.delBtn");
                delBtn.addEventListener("click", async () => {
                    if (!confirm(t("recipe.delConfirm"))) return;
                    const res = await apiFetch(`/recipes/${recipe.id}`, { method: "DELETE" });
                    if (res.ok || res.status === 204) {
                        window.location.href = "/src/pages/profile/profile.html";
                    } else {
                        alert(t("recipe.delErr"));
                    }
                });
                controls.appendChild(delBtn);

                if (recipe.is_private) {
                    const accessBox = document.createElement("div");
                    accessBox.className = "recipe-access";
                    accessBox.innerHTML = `
                        <h4 class="recipe-access__title">${t("recipe.accessTitle")}</h4>
                        <p class="recipe-access__hint">${t("recipe.accessHint")}</p>
                        <div class="recipe-access__form">
                            <input type="text" class="recipe-access__input" id="access-email-input" placeholder="user1@mail.ru, user2@mail.ru" />
                            <button type="button" class="recipe-access__btn" id="access-grant-btn">${t("recipe.accessOpen")}</button>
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
                            emptyLi.textContent = t("recipe.accessEmpty");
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
                            revokeBtn.title = t("recipe.accessRevoke");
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
                            accessStatus.textContent = t("recipe.accessNeedEmail");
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
                                accessStatus.textContent = data.detail || t("recipe.accessErr");
                                accessStatus.style.color = "#b83232";
                            } else {
                                const msgParts = [];
                                if (data.granted?.length) {
                                    msgParts.push(t("recipe.accessGranted", { list: data.granted.join(", ") }));
                                }
                                if (data.not_found?.length) {
                                    msgParts.push(t("recipe.accessNotFound", { list: data.not_found.join(", ") }));
                                }
                                accessStatus.textContent = msgParts.join(" · ") || t("recipe.accessDone");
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

        if (recipe.is_private) {
            const chatSection = document.getElementById("recipe-chat");
            if (chatSection) chatSection.style.display = "none";
        }

        renderRecipeLabels();
    } catch (error) {
        console.error("Ошибка загрузки рецепта:", error);
    }
}

onLanguageChange(renderRecipeLabels);
document.addEventListener("DOMContentLoaded", loadRecipeDetail);