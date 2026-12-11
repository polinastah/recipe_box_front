import { apiFetch } from "./api.js";
import { esc } from "./cards.js";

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
    const key = category.name.trim().toLowerCase();
    const icon = getCategoryIcon(category.name);
    const description = category.description || FALLBACK_DESCRIPTIONS[key] || "";
    return `
        <a href="/src/pages/catalog/catalog.html?category_id=${category.id}"
            style="text-decoration: none; color: inherit; background: #FFF; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(43,31,26,0.06); transition: transform 0.2s;">
            <div style="height: 160px; background: #E8DED5; display: flex; align-items: center; justify-content: center; font-size: 64px;">${icon}</div>
            <div style="padding: 20px;">
                <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 8px;">${esc(category.name)}</h3>
                <p style="color: #8A7B72; font-size: 14px;">${esc(description)}</p>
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

        grid.innerHTML = categories.length
            ? categories.map(renderCategoryCard).join("")
            : `<p style="color:#8A7B72;">Категорий пока нет.</p>`;
    } catch (error) {
        console.error("Ошибка загрузки категорий:", error);
        grid.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить категории.</p>`;
    }
}

document.addEventListener("DOMContentLoaded", loadCategories);