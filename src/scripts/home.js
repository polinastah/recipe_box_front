import { apiFetch, API_URL } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons, resolveImageUrl, esc } from "./cards.js";

function getCategoryIcon(name) {
    const lowerName = String(name || "").toLowerCase();
    if (lowerName.includes("уп")) return "🍲";
    if (lowerName.includes("алат")) return "🥗";
    if (lowerName.includes("есерт")) return "🍰";
    if (lowerName.includes("автрак")) return "🍳";
    if (lowerName.includes("ыпечк") || lowerName.includes("леб")) return "🍞";
    return "🍽️";
}

function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
}

async function loadHomeCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const categories = await response.json();
        const topCategories = categories.slice(0, 6);

        const container = document.getElementById('home-categories-container');
        if (!container) return;

        container.innerHTML = topCategories.map(cat => {
            const img = cat.image_url ? resolveImageUrl(cat.image_url) : '';
            const count = cat.recipes_count ?? 0;
            const word = plural(count, "рецепт", "рецепта", "рецептов");
            return `
                <a href="/src/pages/catalog/catalog.html?category_id=${cat.id}"
                    class="category-card category-card--home"
                    style="${img ? `background-image: url('${img}')` : ''}">
                    <div class="category-card--home__overlay">
                        <h3>${cat.name}</h3>
                        <p>${count} ${word}</p>
                    </div>
                </a>
            `;
        }).join('');
    } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
    }
}

async function loadHomeRecipes() {
    const container = document.getElementById("home-recipe-container");
    if (!container) return;

    bindFavoriteButtons(container);

    try {
        const response = await apiFetch("/recipes/?limit=6");
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        const recipes = await response.json();

        container.innerHTML = recipes.map((recipe) => renderRecipeCard(recipe)).join("");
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

document.addEventListener("DOMContentLoaded", () => {
    initHeroSearch();
    loadHomeCategories();
    loadHomeRecipes();
});