import { apiFetch } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";

async function loadHomeCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const categories = await response.json();
        const topCategories = categories.slice(0, 6); // Берем только 6
        
        const container = document.getElementById('home-categories-container');
        if (!container) return;

        container.innerHTML = topCategories.map(cat => `
            <a href="/src/pages/catalog/catalog.html?category_id=${cat.id}" 
               style="text-decoration: none; color: inherit; display: flex; flex-direction: column; width: calc((100% - 24px * 5) / 6); min-width: 140px; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(43,31,26,0.06); background: #FFF;">
                <div style="height: 120px; background: #E8DED5; display: flex; align-items: center; justify-content: center; font-size: 64px;">
                    ${getCategoryIcon(cat.name)}
                </div>
                <div style="padding: 16px; text-align: center; flex: 1; display: flex; flex-direction: column; justify-content: center;">
                    <h3 style="font-size: 16px; font-weight: 600; margin-bottom: 4px;">${cat.name}</h3>
                    <p style="font-size: 13px; color: #8A7B72;">${cat.description || ''}</p>
                </div>
            </a>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
    }
}

// Вспомогательная функция для иконок (чтобы не было пусто)
function getCategoryIcon(name) {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('уп')) return '🍲';
    if (lowerName.includes('алат')) return '🥗';
    if (lowerName.includes('есерт')) return '🍰';
    if (lowerName.includes('автрак')) return '🍳';
    if (lowerName.includes('ыпечк') || lowerName.includes('леб')) return '🍞';
    return '🍽️';
}

document.addEventListener('DOMContentLoaded', () => {
    loadHomeCategories();
});

async function loadHomeRecipes() {
    const container = document.getElementById("home-recipe-container");
    if (!container) return;

    bindFavoriteButtons(container);

    try {
        const response = await apiFetch("/recipes/?limit=6");
        const recipes = await response.json();

        container.innerHTML = recipes
            .map((recipe) => renderRecipeCard(recipe, { style: "width: calc((100% - 24px * 2) / 3);" }))
            .join("");
    } catch (error) {
        console.error("Ошибка загрузки рецептов:", error);
    }
}

// Поиск в большом баннере: ведёт в каталог с введённым запросом
function initHeroSearch() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const input = hero.querySelector('input[type="text"]');
    const button = hero.querySelector("button");

    const goToCatalog = (query) => {
        const q = query.trim();
        window.location.href = q
            ? `/src/pages/catalog/catalog.html?search=${encodeURIComponent(q)}`
            : "/src/pages/catalog/catalog.html";
    };

    if (input && button) {
        button.addEventListener("click", () => goToCatalog(input.value));
    }
    if (input) {
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") goToCatalog(input.value);
        });
    }

    // «Популярные запросы»: Сырники, Борщ, Паста
    hero.querySelectorAll('a[href="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            goToCatalog(link.textContent);
        });
    });
}

// Карточки «Популярные категории»: ведём в каталог с нужной категорией из БД
async function initHomeCategoryLinks() {
    const cardLinks = [...document.querySelectorAll("main a h3")].map((h3) => h3.closest("a"));
    if (!cardLinks.length) return;

    try {
        const response = await apiFetch("/categories");
        if (!response.ok) return;
        const categories = await response.json();
        const byName = new Map(categories.map((c) => [c.name.trim().toLowerCase(), c.id]));

        cardLinks.forEach((link) => {
            const name = link.querySelector("h3").textContent.trim().toLowerCase();
            if (byName.has(name)) {
                link.href = `/src/pages/catalog/catalog.html?category_id=${byName.get(name)}`;
            }
        });
    } catch (error) {
        console.warn("Не удалось загрузить категории для главной:", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initHeroSearch();
    initHomeCategoryLinks();
    loadHomeRecipes();
});