import { API_URL, apiFetch, getToken } from "./api.js";
import { esc } from "./cards.js";
import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { openCropper } from "./cropper.js";

const statusEl = document.getElementById("add-recipe-status");
const form = document.getElementById("add-recipe-form");
const submitBtn = document.getElementById("add-recipe-submit");
const categorySelect = document.getElementById("recipe-category");
const ingredientsRowsEl = document.getElementById("ingredients-rows");
const addIngredientBtn = document.getElementById("add-ingredient-btn");
const ingredientsDatalist = document.getElementById("ingredients-datalist");
const stepsRowsEl = document.getElementById("steps-rows");
const addStepBtn = document.getElementById("add-step-btn");
const privateCheckbox = document.getElementById("recipe-private");
const saveCopyLabel = document.getElementById("save-copy-label");
const saveCopyCheckbox = document.getElementById("save-private-copy");
const pageTitleEl = document.querySelector("main h1");

const editId = new URLSearchParams(window.location.search).get("edit");
let existingIngredients = [];
let existingImageUrl = null;

function showStatus(text, isError = false) {
    if (!statusEl) return;
    statusEl.style.display = "block";
    statusEl.textContent = text;
    statusEl.style.background = isError ? "#fdeaea" : "#eef6ee";
    statusEl.style.color = isError ? "#b83232" : "#2e6b34";
    statusEl.style.border = isError ? "1px solid #f5c2c2" : "1px solid #b7dfb9";
}

function showPreview(srcUrl) {
    const previewContainer = document.getElementById("image-preview-container");
    const previewImg = document.getElementById("image-preview");
    if (previewImg) {
        previewImg.src = srcUrl;
        previewImg.style.display = "block";
    }
    if (previewContainer) {
        previewContainer.style.display = "block";
    }
}

function updateStepNumbers() {
    if (!stepsRowsEl) return;
    [...stepsRowsEl.querySelectorAll(".step-row")].forEach((row, idx) => {
        const label = row.querySelector(".step-num-label");
        if (label) label.textContent = `Шаг ${idx + 1}`;
    });
}

function addStepRow(defaultDescription = "", defaultImageUrl = null) {
    if (!stepsRowsEl) return;
    const row = document.createElement("div");
    row.className = "step-row";
    row.style.cssText =
        "padding: 12px; border: 1px solid #E8DED5; border-radius: 10px; background: #FDF8F3; display: flex; flex-direction: column; gap: 10px;";

    row.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong class="step-num-label" style="font-size: 14px; color: #E8613C;">Шаг</strong>
            <button type="button" class="step-remove" title="Удалить шаг"
                style="border: none; background: #f3eae2; color: #2b1f1a; width: 30px; height: 30px; border-radius: 8px; cursor: pointer;">✕</button>
        </div>
        <textarea class="step-desc" rows="2" placeholder="Опишите этот шаг приготовления..."
            style="width: 100%; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px; resize: vertical; background: #FFF;"></textarea>
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <input type="file" class="step-image-input" accept="image/jpeg,image/png,image/webp" style="display: none;" />
            <button type="button" class="step-photo-btn profile__add-btn" style="padding: 6px 12px; font-size: 13px;">📷 Фото шага</button>
            <button type="button" class="step-photo-clear" style="display: none; border: none; background: transparent; color: #b83232; font-size: 12px; cursor: pointer;">✕ Убрать фото</button>
        </div>
        <div class="step-preview-wrap" style="display: none;">
            <img class="step-preview-img" src="" alt="Превью шага" style="max-width: 220px; border-radius: 8px; border: 1px solid #E8DED5; display: block;" />
        </div>
    `;

    const descInput = row.querySelector(".step-desc");
    const fileInput = row.querySelector(".step-image-input");
    const photoBtn = row.querySelector(".step-photo-btn");
    const clearPhotoBtn = row.querySelector(".step-photo-clear");
    const previewWrap = row.querySelector(".step-preview-wrap");
    const previewImg = row.querySelector(".step-preview-img");

    let stepBlob = null;
    let savedImageUrl = defaultImageUrl || null;

    descInput.value = String(defaultDescription || "").replace(/^\d+[\.\)]\s*/, "");

    function syncStepPreview(src) {
        if (src) {
            previewImg.src = src;
            previewWrap.style.display = "block";
            clearPhotoBtn.style.display = "inline-block";
        } else {
            previewImg.src = "";
            previewWrap.style.display = "none";
            clearPhotoBtn.style.display = "none";
        }
    }

    if (savedImageUrl) {
        const fullUrl = savedImageUrl.startsWith("http") ? savedImageUrl : `${API_URL}${savedImageUrl}`;
        syncStepPreview(fullUrl);
    }

    photoBtn.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;

        openCropper(file, 16 / 9, (blob) => {
            stepBlob = blob;
            savedImageUrl = null;
            syncStepPreview(URL.createObjectURL(blob));
        });
    });

    clearPhotoBtn.addEventListener("click", () => {
        stepBlob = null;
        savedImageUrl = null;
        fileInput.value = "";
        syncStepPreview("");
    });

    row.querySelector(".step-remove").addEventListener("click", () => {
        if (stepsRowsEl.children.length > 1) {
            row.remove();
            updateStepNumbers();
        } else {
            descInput.value = "";
            stepBlob = null;
            savedImageUrl = null;
            fileInput.value = "";
            syncStepPreview("");
        }
    });

    row._getStepData = () => ({
        description: descInput.value.trim(),
        blob: stepBlob,
        existingUrl: savedImageUrl,
    });

    stepsRowsEl.appendChild(row);
    updateStepNumbers();
}

function addIngredientRow(defaultName = "", defaultAmount = "", defaultUnit = "г", defaultAllergen = false) {
    const row = document.createElement("div");
    row.className = "ingredient-row";
    row.style.cssText = "display: flex; gap: 8px; align-items: center; flex-wrap: wrap;";

    // Изменено: текстовое поле для количества с даталистом подсказок
    row.innerHTML = `
        <input type="text" class="ing-name" list="ingredients-datalist" placeholder="Ингредиент (напр. Картофель)"
            style="flex: 2; min-width: 170px; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px;" />
        <input type="text" class="ing-amount" list="amount-presets-datalist" placeholder="Кол-во / по вкусу"
            style="width: 140px; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px;" />
        <input type="text" class="ing-unit" placeholder="Ед."
            style="width: 80px; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px;" />
        <label style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: #8A7B72; white-space: nowrap;">
            <input type="checkbox" class="ing-allergen" /> Аллерген
        </label>
        <button type="button" class="ing-remove" title="Удалить"
            style="border: none; background: #f3eae2; color: #2b1f1a; width: 34px; height: 34px; border-radius: 8px; cursor: pointer;">✕</button>
    `;

    const nameInput = row.querySelector(".ing-name");
    const amountInput = row.querySelector(".ing-amount");
    const unitInput = row.querySelector(".ing-unit");
    const allergenCheckbox = row.querySelector(".ing-allergen");

    nameInput.value = defaultName;
    amountInput.value = defaultAmount;
    unitInput.value = defaultUnit || "г";
    allergenCheckbox.checked = Boolean(defaultAllergen);

    // Автоскрытие поля единиц при нечисловом количестве («по вкусу» и т.п.)
    function syncUnitVisibility() {
        const val = String(amountInput.value || "").trim().replace(",", ".");
        const isNumeric = val === "" || /^\d+(\.\d+)?$/.test(val);
        unitInput.style.display = isNumeric ? "" : "none";
    }
    amountInput.addEventListener("input", syncUnitVisibility);
    syncUnitVisibility();

    nameInput.addEventListener("change", () => {
        const match = existingIngredients.find(
            (i) => i.name.trim().toLowerCase() === nameInput.value.trim().toLowerCase()
        );
        if (match) {
            unitInput.value = match.unit || "г";
            allergenCheckbox.checked = Boolean(match.is_allergen);
            syncUnitVisibility();
        }
    });

    row.querySelector(".ing-remove").addEventListener("click", () => {
        if (ingredientsRowsEl.children.length > 1) {
            row.remove();
        } else {
            nameInput.value = "";
            amountInput.value = "";
            allergenCheckbox.checked = false;
            syncUnitVisibility();
        }
    });

    ingredientsRowsEl.appendChild(row);
}

async function loadDictionaries() {
    try {
        const catRes = await apiFetch("/categories");
        if (catRes.ok) {
            const categories = await catRes.json();
            categorySelect.innerHTML =
                `<option value="">Выберите категорию</option>` +
                categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
        }
    } catch (err) {
        console.warn("Не удалось загрузить категории:", err);
    }

    try {
        const ingRes = await apiFetch("/ingredients");
        if (ingRes.ok) {
            existingIngredients = await ingRes.json();
            ingredientsDatalist.innerHTML = existingIngredients
                .map((i) => `<option value="${esc(i.name)}"></option>`)
                .join("");
        }
    } catch (err) {
        console.warn("Не удалось загрузить ингредиенты:", err);
    }
}

async function loadRecipeForEdit(recipeId) {
    try {
        const res = await apiFetch(`/recipes/${recipeId}`);
        if (!res.ok) {
            showStatus("Не удалось загрузить рецепт для редактирования.", true);
            return;
        }
        const recipe = await res.json();

        if (pageTitleEl) pageTitleEl.textContent = "Редактирование рецепта";
        if (submitBtn) submitBtn.textContent = "Сохранить изменения";
        document.title = `Редактирование: ${recipe.title} — Сборник рецептов`;

        document.getElementById("recipe-title").value = recipe.title || "";
        document.getElementById("recipe-description").value = recipe.description || "";
        document.getElementById("recipe-cooking-time").value = recipe.cooking_time || "";
        document.getElementById("recipe-servings").value = recipe.servings || 1;
        document.getElementById("recipe-calories").value = recipe.calories ?? "";
        if (recipe.category?.id) {
            categorySelect.value = String(recipe.category.id);
        }
        if (privateCheckbox) {
            privateCheckbox.checked = Boolean(recipe.is_private);
        }
        existingImageUrl = recipe.image_url || null;

        if (recipe.image_url) {
            const url = recipe.image_url.startsWith("http")
                ? recipe.image_url
                : `${API_URL}${recipe.image_url}`;
            showPreview(url);
        }

        ingredientsRowsEl.innerHTML = "";
        if (recipe.ingredients && recipe.ingredients.length) {
            recipe.ingredients.forEach((item) => {
                addIngredientRow(
                    item.ingredient?.name || "",
                    item.amount_text || item.amount || "",
                    item.ingredient?.unit || "г",
                    Boolean(item.ingredient?.is_allergen)
                );
            });
        } else {
            addIngredientRow();
        }

        stepsRowsEl.innerHTML = "";
        if (recipe.steps && recipe.steps.length) {
            recipe.steps.forEach((s) => addStepRow(s.description, s.image_url));
        } else {
            addStepRow();
        }
    } catch (err) {
        console.error("Ошибка загрузки рецепта:", err);
        showStatus("Не удалось загрузить данные рецепта.", true);
    }
}

async function uploadRecipeImage(blob) {
    const formData = new FormData();
    formData.append("file", blob, blob.name || "recipe.jpg");

    const res = await apiFetch("/upload/image", {
        method: "POST",
        body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || "Не удалось загрузить изображение");
    }
    return data.url;
}

async function resolveIngredientId(name, unit, isAllergen) {
    const normalized = name.trim().toLowerCase();
    const found = existingIngredients.find(
        (i) => i.name.trim().toLowerCase() === normalized
    );
    if (found) return found.id;

    const res = await apiFetch("/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: name.trim(),
            unit: unit.trim() || "г",
            is_allergen: Boolean(isAllergen),
        }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || `Не удалось создать ингредиент «${name}»`);
    }
    existingIngredients.push(data);
    return data.id;
}

async function handleSubmit(event, getCroppedBlob) {
    event.preventDefault();

    if (!getToken()) {
        showStatus("Чтобы опубликовать рецепт, сначала войдите в аккаунт.", true);
        return;
    }

    const title = document.getElementById("recipe-title").value.trim();
    const description = document.getElementById("recipe-description").value.trim();
    const cookingTime = Number(document.getElementById("recipe-cooking-time").value);
    const servings = Number(document.getElementById("recipe-servings").value) || 1;
    const caloriesRaw = document.getElementById("recipe-calories").value.trim();
    const calories = caloriesRaw ? Number(caloriesRaw) : null;
    const categoryVal = categorySelect.value;
    const categoryId = categoryVal ? Number(categoryVal) : null;
    const fileInput = document.getElementById("recipe-image");
    const isPrivate = privateCheckbox ? privateCheckbox.checked : false;

    if (!title || !cookingTime || cookingTime <= 0) {
        showStatus("Заполните название и корректное время приготовления.", true);
        return;
    }

    submitBtn.disabled = true;
    showStatus("Сохраняем рецепт...");

    try {
        let imageUrl = existingImageUrl;
        const croppedBlob = getCroppedBlob();
        if (croppedBlob) {
            imageUrl = await uploadRecipeImage(croppedBlob);
        } else if (fileInput && fileInput.files && fileInput.files[0]) {
            imageUrl = await uploadRecipeImage(fileInput.files[0]);
        }

        const rows = [...ingredientsRowsEl.querySelectorAll(".ingredient-row")];
        const ingredients = [];
        const seenIds = new Set();

        for (const row of rows) {
            const name = row.querySelector(".ing-name").value.trim();
            const rawAmount = row.querySelector(".ing-amount").value.trim();
            const unit = row.querySelector(".ing-unit").value.trim() || "г";
            const isAllergen = row.querySelector(".ing-allergen").checked;

            if (!name) continue;
            if (!rawAmount) {
                throw new Error(`Укажите количество или «по вкусу» для ингредиента «${name}».`);
            }

            const normalizedNum = rawAmount.replace(",", ".");
            const isNumeric = /^\d+(\.\d+)?$/.test(normalizedNum);
            let amount = 0;
            let amountText = null;

            if (isNumeric) {
                amount = Number(normalizedNum);
                if (amount <= 0) {
                    throw new Error(`Количество для ингредиента «${name}» должно быть больше 0.`);
                }
            } else {
                amountText = rawAmount;
            }

            const ingredientId = await resolveIngredientId(name, unit, isAllergen);
            if (!seenIds.has(ingredientId)) {
                seenIds.add(ingredientId);
                ingredients.push({ ingredient_id: ingredientId, amount, amount_text: amountText });
            }
        }

        // Собираем шаги и при необходимости загружаем фото каждого шага
        const stepRows = [...stepsRowsEl.querySelectorAll(".step-row")];
        const steps = [];
        for (const sRow of stepRows) {
            const stepData = sRow._getStepData();
            if (!stepData.description) continue;

            let stepImgUrl = stepData.existingUrl;
            if (stepData.blob) {
                stepImgUrl = await uploadRecipeImage(stepData.blob);
            }

            steps.push({
                step_number: steps.length + 1,
                description: stepData.description,
                image_url: stepImgUrl || null,
            });
        }

        const saveCopy = saveCopyCheckbox ? saveCopyCheckbox.checked : false;
        const payload = {
            title,
            description: description || null,
            cooking_time: cookingTime,
            servings,
            calories,
            category_id: categoryId,
            image_url: imageUrl,
            is_private: isPrivate,
            save_private_copy: !isPrivate && saveCopy,
            ingredients,
            steps,
        };

        const url = editId ? `/recipes/${editId}` : "/recipes/";
        const method = editId ? "PUT" : "POST";

        const response = await apiFetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : `Ошибка сервера: ${response.status}`
            );
        }

        const targetId = editId || result.id;
        clientLogger.info(editId ? "Рецепт обновлён" : "Рецепт добавлен", {
            recipeId: targetId,
            title,
        });

        if (editId) {
            showStatus("Изменения сохранены! Перенаправляем...");
            window.location.href = `/src/pages/recipe/recipe.html?id=${targetId}`;
        } else {
            if (!isPrivate) {
                if (saveCopy) {
                    alert(
                        "Рецепт опубликован! Его приватная копия сохранена в разделе «Мои рецепты» — при желании её можно удалить."
                    );
                } else {
                    alert("Рецепт опубликован!");
                }
                showStatus("Рецепт опубликован! Перенаправляем...");
            } else {
                showStatus("Рецепт сохранён! Перенаправляем...");
            }
            window.location.href = `/src/pages/recipe/recipe.html?id=${targetId}`;
        }
    } catch (error) {
        console.error("Ошибка при сохранении рецепта:", error);
        clientLogger.error("Ошибка сохранения рецепта", error);
        showStatus(error.message || "Не удалось сохранить рецепт.", true);
    } finally {
        submitBtn.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    initGlobalErrorLogging();

    function syncSubmitButtonText() {
        if (!submitBtn || !privateCheckbox) return;
        // В режиме редактирования текст не меняем — там всегда «Сохранить изменения»
        if (editId) return;
        submitBtn.textContent = privateCheckbox.checked
            ? "Сохранить рецепт"
            : "Опубликовать рецепт";
    }
    if (privateCheckbox) {
        privateCheckbox.addEventListener("change", syncSubmitButtonText);
        syncSubmitButtonText();
    }

    function syncSaveCopyVisibility() {
        if (!saveCopyLabel || !privateCheckbox) return;
        // При редактировании чекбокс не нужен — всегда скрываем
        if (editId) {
            saveCopyLabel.style.display = "none";
            return;
        }
        // Показываем чекбокс только если рецепт НЕ приватный
        saveCopyLabel.style.display = privateCheckbox.checked ? "none" : "flex";
    }
    if (privateCheckbox) {
        privateCheckbox.addEventListener("change", syncSaveCopyVisibility);
        syncSaveCopyVisibility();
    }

    // Добавляем datalist для подсказок количества
    if (!document.getElementById("amount-presets-datalist")) {
        const dl = document.createElement("datalist");
        dl.id = "amount-presets-datalist";
        dl.innerHTML = `
            <option value="по вкусу"></option>
            <option value="по желанию"></option>
            <option value="щепотка"></option>
        `;
        document.body.appendChild(dl);
    }

    await loadDictionaries();

    if (editId) {
        await loadRecipeForEdit(editId);
    } else {
        addIngredientRow();
        addStepRow();
    }

    if (!getToken()) {
        showStatus("Для публикации рецепта необходимо войти в аккаунт.", true);
    }

    const imageInput = document.getElementById("recipe-image");
    let croppedImageBlob = null;

    if (imageInput) {
        imageInput.addEventListener("change", (event) => {
            const file = event.target.files[0];
            if (!file) return;

            openCropper(file, 16 / 9, (blob) => {
                croppedImageBlob = blob;
                showPreview(URL.createObjectURL(blob));
            });
        });
    }

    if (addIngredientBtn) {
        addIngredientBtn.addEventListener("click", () => addIngredientRow());
    }

    if (addStepBtn) {
        addStepBtn.addEventListener("click", () => addStepRow());
    }

    if (form) {
        form.addEventListener("submit", (e) => handleSubmit(e, () => croppedImageBlob));
    }
});