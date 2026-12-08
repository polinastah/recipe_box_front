const API_URL = "http://127.0.0.1:8000";

async function loadRecipeDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const recipeId = urlParams.get('id') || '1';

    try {
        const response = await fetch(`${API_URL}/recipes/${recipeId}`);
        if (!response.ok) throw new Error('Рецепт не найден');
        
        const recipe = await response.json();

        document.querySelector('.recipe-detail__title').textContent = recipe.title;
        document.querySelector('.recipe-detail__lead').textContent = recipe.description || 'Описание отсутствует';
        
        const coverImg = document.querySelector('.recipe-detail__cover img');
        if (coverImg && recipe.image_url) {
            coverImg.src = recipe.image_url;
        }

        const authorName = document.querySelector('.recipe-detail__author-name');
        if (authorName && recipe.author) {
            authorName.textContent = recipe.author.username;
        }
        
        const badgeCategory = document.querySelector('.recipe-detail__main > .badge');
        if (badgeCategory && recipe.category) {
            badgeCategory.textContent = recipe.category.name;
        }

        const badges = document.querySelectorAll('.recipe-detail__tags .badge');
        if (badges.length >= 2) {
            badges[0].textContent = `⏱️ ${recipe.cooking_time} мин`;
            badges[1].textContent = `🔥 ${recipe.calories || '?'} ккал`;
        }

        const ingredientsList = document.querySelector('.recipe-ingredients-card__list');
        if (ingredientsList && recipe.ingredients) {
            ingredientsList.innerHTML = recipe.ingredients.map(ing => `
                <li class="recipe-ingredients-card__item">
                    <label class="checkbox">
                        <input type="checkbox" />
                        <span>${ing.ingredient.name}</span>
                    </label>
                    <span class="recipe-ingredients-card__qty">${ing.amount} г</span>
                </li>
            `).join('');
        }

        const stepsContainer = document.querySelector('.recipe-steps');
        if (stepsContainer && recipe.steps) {
            stepsContainer.querySelectorAll('.recipe-step').forEach(el => el.remove());
            recipe.steps.forEach(step => {
                stepsContainer.insertAdjacentHTML('beforeend', `
                    <div class="recipe-step">
                        <div class="recipe-step__number">${step.step_number}</div>
                        <div class="recipe-step__content">
                            <h3 class="recipe-step__title">Шаг ${step.step_number}</h3>
                            <p class="recipe-step__text">${step.description}</p>
                        </div>
                    </div>
                `);
            });
        }

        document.title = `${recipe.title} — Сборник рецептов`;

    } catch (error) {
        console.error('Ошибка загрузки рецепта:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadRecipeDetail);