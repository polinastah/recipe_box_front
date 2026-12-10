const API_URL = "http://127.0.0.1:8000";

async function loadRecipeDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const recipeId = urlParams.get('id') || '1';

    try {
        const response = await fetch(`${API_URL}/recipes/${recipeId}`);
        if (!response.ok) throw new Error('Рецепт не найден');
        
        const recipe = await response.json();

        const breadcrumbLast = document.querySelector('.breadcrumbs > span:last-child');
        if (breadcrumbLast) {
            breadcrumbLast.textContent = recipe.title;
        }

        document.querySelector('.recipe-detail__title').textContent = recipe.title;
        document.querySelector('.recipe-detail__lead').textContent = recipe.description || 'Описание отсутствует';
        
        const coverImg = document.querySelector('.recipe-detail__cover img');
        if (coverImg && recipe.image_url) {
            coverImg.src = recipe.image_url;
        }

        const authorName = document.querySelector('.recipe-detail__author-name');
        if (authorName) {
            if (recipe.author && recipe.author.username) {
                authorName.textContent = recipe.author.username;
            } else {
                authorName.textContent = 'Пользователь';
            }
        }

        const authorAvatar = document.querySelector('.recipe-detail__author-avatar');
        if (authorAvatar) {
            if (recipe.author && recipe.author.avatar_url) {
                // Если есть аватарка в БД
                authorAvatar.src = recipe.author.avatar_url.startsWith('http') 
                    ? recipe.author.avatar_url 
                    : `${API_URL}${recipe.author.avatar_url}`;
            } else {
                 // Если нет — ставим серый силуэт человечка (SVG-заглушку)
                authorAvatar.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
                // Или можно использовать внешнюю ссылку:
                // authorAvatar.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
            }
        }

        const recipeDateEl = document.getElementById('recipe-date');
        if (recipeDateEl && recipe.created_at) {
            const date = new Date(recipe.created_at);
            const formattedDate = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
            const formattedTime = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            recipeDateEl.textContent = `Опубликовано: ${formattedDate} в ${formattedTime}`;
        }
        
        const badgeCategory = document.querySelector('.recipe-detail__main > .badge');
        if (badgeCategory) {
            if (recipe.category && recipe.category.name) {
                badgeCategory.textContent = recipe.category.name;
            } else {
                badgeCategory.textContent = 'Без категории';
                // Можно скрыть бейдж, если категории нет:
                // badgeCategory.style.display = 'none'; 
            }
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