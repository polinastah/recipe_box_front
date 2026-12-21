import { apiFetch, API_URL } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons, resolveImageUrl, esc } from "./cards.js";
import { onLanguageChange, pluralLang, translateCategoryName } from "./i18n.js";

let cachedCategories = [];
let cachedRecipes = [];

function renderHomeCategories() {
    const container = document.getElementById("home-categories-container");
    if (!container) return;

    container.innerHTML = cachedCategories.map((cat) => {
        const img = cat.image_url ? resolveImageUrl(cat.image_url) : "";
        const count = cat.recipes_count ?? 0;
        const word = pluralLang(count, {
            one: "рецепт",
            few: "рецепта",
            many: "рецептов",
            enOne: "recipe",
            enMany: "recipes",
        });
        return `
            <a href="/src/pages/catalog/catalog.html?category_id=${cat.id}"
                class="category-card category-card--home"
                style="${img ? `background-image: url('${img}')` : ""}">
                <div class="category-card--home__overlay">
                    <h3>${esc(translateCategoryName(cat.name))}</h3>
                    <p>${count} ${word}</p>
                </div>
            </a>
        `;
    }).join("");
}

function renderHomeRecipes() {
    const container = document.getElementById("home-recipe-container");
    if (!container) return;
    container.innerHTML = cachedRecipes.map((recipe) => renderRecipeCard(recipe)).join("");
    bindFavoriteButtons(container);
}

async function loadHomeCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const categories = await response.json();
        cachedCategories = categories.slice(0, 6);
        renderHomeCategories();
    } catch (error) {
        console.error("Ошибка загрузки категорий:", error);
    }
}

async function loadHomeRecipes() {
    const container = document.getElementById("home-recipe-container");
    if (!container) return;

    try {
        const response = await apiFetch("/recipes/?limit=6");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        cachedRecipes = await response.json();
        renderHomeRecipes();
    } catch (error) {
        console.error("Ошибка загрузки рецептов:", error);
    }
}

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

    hero.querySelectorAll('a[href="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            goToCatalog(link.textContent);
        });
    });
}

onLanguageChange(() => {
    if (cachedCategories.length) renderHomeCategories();
    if (cachedRecipes.length) renderHomeRecipes();
});

document.addEventListener("DOMContentLoaded", () => {
    initHeroSearch();
    loadHomeCategories();
    loadHomeRecipes();
});