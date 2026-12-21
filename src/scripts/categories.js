import { apiFetch } from "./api.js";
import { esc, resolveImageUrl } from "./cards.js";
import { onLanguageChange, t, translateCategoryName, translateCategoryDescription } from "./i18n.js";

// Иконки и запасные описания по названию категории (названия берутся из БД)
function getCategoryIcon(name) {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('уп')) return '🍲';
    if (lowerName.includes('алат')) return '🥗';
    if (lowerName.includes('есерт')) return '🍰';
    if (lowerName.includes('автрак')) return '🍳';
    if (lowerName.includes('ыпечк') || lowerName.includes('леб')) return '🍞';
    return '🍽️';
}

const FALLBACK_DESCRIPTIONS = {
    "завтраки": "Быстрые и сытные блюда для начала дня",
    "обеды": "Сытные супы и горячие блюда",
    "супы": "Первые блюда на любой вкус",
    "салаты": "Лёгкие и полезные закуски",
    "десерты": "Сладкие шедевры для любого случая",
    "выпечка": "Пироги, булочки и другая выпечка",
};

function renderCategoryCard(category) {
    const icon = getCategoryIcon(category.name);
    const rawDesc = category.description || FALLBACK_DESCRIPTIONS[category.name.trim().toLowerCase()] || "";
    const description = translateCategoryDescription(rawDesc);

    return `
        <a href="/src/pages/catalog/catalog.html?category_id=${category.id}" class="category-card">
            ${category.image_url
                ? `<img src="${resolveImageUrl(category.image_url)}" alt="${esc(translateCategoryName(category.name))}" />`
                : `<div style="height: 120px; display: flex; align-items: center; justify-content: center; font-size: 64px; background: #E8DED5;">${icon}</div>`}
            <div class="category-card__body">
                <h3>${esc(translateCategoryName(category.name))}</h3>
                <p>${esc(description)}</p>
            </div>
        </a>
    `;
}

async function loadCategories() {
    const grid = document.getElementById("categories-grid");
    if (!grid) return;

    try {
        const response = await apiFetch("/categories");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        const categories = await response.json();
        categories.sort((a, b) => a.name.localeCompare(b.name));

        grid.innerHTML = categories.length
            ? categories.map(renderCategoryCard).join("")
            : `<p style="color:#8A7B72;">Категорий пока нет.</p>`;
    } catch (error) {
        console.error("Ошибка загрузки категорий:", error);
        grid.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить категории.</p>`;
    }
}

document.addEventListener("DOMContentLoaded", loadCategories);