import { API_URL, apiFetch, getToken } from "./api.js";
import { clientLogger, initGlobalErrorLogging } from "./logger.js";
import { openCropper } from './cropper.js';


const statusEl = document.getElementById("add-recipe-status");
const form = document.getElementById("add-recipe-form");
const submitBtn = document.getElementById("add-recipe-submit");
const categorySelect = document.getElementById("recipe-category");
const ingredientsRowsEl = document.getElementById("ingredients-rows");
const addIngredientBtn = document.getElementById("add-ingredient-btn");
const ingredientsDatalist = document.getElementById("ingredients-datalist");
const privateCheckbox = document.getElementById("recipe-private");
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

function addIngredientRow(defaultName = "", defaultAmount = "", defaultUnit = "г", defaultAllergen = false) {
    const row = document.createElement("div");
    row.className = "ingredient-row";
    row.style.cssText = "display: flex; gap: 8px; align-items: center; flex-wrap: wrap;";

    row.innerHTML = `
        <input type="text" class="ing-name" list="ingredients-datalist" placeholder="Ингредиент (напр. Картофель)"
            style="flex: 2; min-width: 170px; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px;" />
        <input type="number" class="ing-amount" min="0.1" step="0.1" placeholder="Кол-во"
            style="width: 100px; padding: 10px; border: 1px solid #E8DED5; border-radius: 8px; font-size: 14px;" />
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

    nameInput.addEventListener("change", () => {
        const match = existingIngredients.find(
            (i) => i.name.trim().toLowerCase() === nameInput.value.trim().toLowerCase()
        );
        if (match) {
            unitInput.value = match.unit || "г";
            allergenCheckbox.checked = Boolean(match.is_allergen);
        }
    });

    row.querySelector(".ing-remove").addEventListener("click", () => {
        if (ingredientsRowsEl.children.length > 1) {
            row.remove();
        } else {
            nameInput.value = "";
            amountInput.value = "";
            allergenCheckbox.checked = false;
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
                categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
        }
    } catch (err) {
        console.warn("Не удалось загрузить категории:", err);
    }

    try {
        const ingRes = await apiFetch("/ingredients");
        if (ingRes.ok) {
            existingIngredients = await ingRes.json();
            ingredientsDatalist.innerHTML = existingIngredients
                .map((i) => `<option value="${i.name}"></option>`)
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
            const previewContainer = document.getElementById('image-preview-container');
            const previewImg = document.getElementById('image-preview');
            if (previewContainer && previewImg) {
                previewImg.src = recipe.image_url.startsWith('http') ? recipe.image_url : `${API_URL}${recipe.image_url}`;
                previewContainer.style.display = 'block';
            }
        }

        ingredientsRowsEl.innerHTML = "";
        if (recipe.ingredients && recipe.ingredients.length) {
            recipe.ingredients.forEach((item) => {
                addIngredientRow(
                    item.ingredient?.name || "",
                    item.amount ?? "",
                    item.ingredient?.unit || "г",
                    Boolean(item.ingredient?.is_allergen)
                );
            });
        } else {
            addIngredientRow();
        }

        const stepsText = (recipe.steps || [])
            .map((s) => String(s.description || "").replace(/^\d+[\.\)]\s*/, ""))
            .join("\n");
        document.getElementById("recipe-steps").value = stepsText;
    } catch (err) {
        console.error("Ошибка загрузки рецепта:", err);
        showStatus("Не удалось загрузить данные рецепта.", true);
    }
}

async function uploadRecipeImage(blob) {
    const formData = new FormData();
    formData.append("file", blob, "recipe.jpg");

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

function parseSteps(rawText) {
    const lines = rawText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    return lines.map((line, index) => ({
        step_number: index + 1,
        description: line.replace(/^\d+[\.\)]\s*/, ""),
    }));
}

async function handleSubmit(event, croppedImageBlob) {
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
    const stepsText = document.getElementById("recipe-steps").value;
    const isPrivate = privateCheckbox ? privateCheckbox.checked : false;

    if (!title || !cookingTime || cookingTime <= 0) {
        showStatus("Заполните название и корректное время приготовления.", true);
        return;
    }

    submitBtn.disabled = true;
    showStatus("Сохраняем рецепт...");

    try {
        let imageUrl = existingImageUrl;
        if (croppedImageBlob) {
            imageUrl = await uploadRecipeImage(croppedImageBlob);
        } else if (fileInput && fileInput.files && fileInput.files[0]) {
            // Если кроппер не использовался (например, при редактировании), берем оригинал
            imageUrl = await uploadRecipeImage(fileInput.files[0]);
        }

        const rows = [...ingredientsRowsEl.querySelectorAll(".ingredient-row")];
        const ingredients = [];
        const seenIds = new Set();

        for (const row of rows) {
            const name = row.querySelector(".ing-name").value.trim();
            const amount = Number(row.querySelector(".ing-amount").value);
            const unit = row.querySelector(".ing-unit").value.trim() || "г";
            const isAllergen = row.querySelector(".ing-allergen").checked;

            if (!name) continue;
            if (!amount || amount <= 0) {
                throw new Error(`Укажите количество для ингредиента «${name}».`);
            }

            const ingredientId = await resolveIngredientId(name, unit, isAllergen);
            if (!seenIds.has(ingredientId)) {
                seenIds.add(ingredientId);
                ingredients.push({ ingredient_id: ingredientId, amount });
            }
        }

        const steps = parseSteps(stepsText);

        const payload = {
            title,
            description: description || null,
            cooking_time: cookingTime,
            servings,
            calories,
            category_id: categoryId,
            image_url: imageUrl,
            is_private: isPrivate,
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
        showStatus(editId ? "Изменения сохранены! Перенаправляем..." : "Рецепт опубликован! Перенаправляем...");
        window.location.href = `/src/pages/recipe/recipe.html?id=${targetId}`;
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
    await loadDictionaries();

    if (editId) {
        await loadRecipeForEdit(editId);
    } else {
        addIngredientRow();
    }

    if (!getToken()) {
        showStatus("Для публикации рецепта необходимо войти в аккаунт.", true);
    }

    const imageInput = document.getElementById("recipe-image");
    let croppedImageBlob = null; // Здесь будем хранить обрезанное фото

    if (imageInput) {
        imageInput.addEventListener("change", (event) => {
            const file = event.target.files[0];
            if (!file) return;

            // Открываем кроппер (для рецепта лучше соотношение 16:9)
            openCropper(file, 16 / 9, (blob) => {
                croppedImageBlob = blob;
                // Показываем превью, чтобы пользователь видел, что фото выбрано
                const preview = document.getElementById("image-preview");
                if (preview) {
                    preview.src = URL.createObjectURL(blob);
                    preview.style.display = "block";
                }
            });
        });
    }

    if (addIngredientBtn) {
        addIngredientBtn.addEventListener("click", () => addIngredientRow());
    }

    if (form) {
        form.addEventListener("submit", (e) => handleSubmit(e, croppedImageBlob));
    }
});