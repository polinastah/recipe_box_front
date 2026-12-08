const API_URL = "http://127.0.0.1:8000";

async function loadHomeRecipes() {
    try {
        const response = await fetch(`${API_URL}/recipes/?limit=6`);
        const recipes = await response.json();

        const container = document.getElementById('home-recipe-container');
        if (!container) return;

        container.innerHTML = recipes.map(recipe => `
            <article class="recipe-card" style="width: calc((100% - 24px * 2) / 3);">
                <div class="recipe-card__image">
                    <img src="${recipe.image_url || 'https://via.placeholder.com/600x400?text=No+Image'}" alt="${recipe.title}" />
                    <button class="recipe-card__image-favorite" type="button">🤍</button>
                </div>
                <div class="recipe-card__body">
                    <span class="recipe-card__category">${recipe.category ? recipe.category.name : 'Без категории'}</span>
                    <h3 class="recipe-card__title">
                        <a href="/src/pages/recipe/recipe.html?id=${recipe.id}" class="recipe-card__title-link">${recipe.title}</a>
                    </h3>
                    <div class="recipe-card__meta">
                        <span>⏱️ ${recipe.cooking_time} мин</span>
                        <span>🔥 ${recipe.calories || '?'} ккал</span>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки рецептов:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadHomeRecipes);