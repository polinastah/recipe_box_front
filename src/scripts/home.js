import { apiFetch } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons } from "./cards.js";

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