import { apiFetch } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons, esc } from "./cards.js";

const CATEGORIES_PATH = "/categories";
const PAGE_LIMIT = 50;

const els = {
    container: document.getElementById("catalog-recipe-container"),
    search: document.getElementById("catalog-search"),
    searchBtn: document.querySelector(".catalog__search-btn"),
    categories: document.getElementById("filter-categories"),
    sort: document.getElementById("sort-select"),
    reset: document.querySelector(".filters__reset"),
    filters: document.querySelector(".filters"),
    count: document.querySelector(".results__count"),
    info: document.querySelector(".filters__info"),
};

let requestCounter = 0;

function plural(n, one, few, many) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
}

function collectParams() {
    const params = new URLSearchParams();

    const search = els.search ? els.search.value.trim() : "";
    if (search) params.set("search", search);

    document.querySelectorAll("#filter-categories input:checked")
        .forEach((cb) => params.append("category_id", cb.value));

    const times = [...document.querySelectorAll("input[data-time]:checked")];
    if (times.length) {
        const mins = times.map((t) => Number(t.dataset.min)).filter((n) => !Number.isNaN(n));
        const maxes = times.map((t) => Number(t.dataset.max)).filter((n) => !Number.isNaN(n));

        if (mins.length) {
            const minVal = Math.min(...mins);
            if (minVal > 0) params.set("min_cooking_time", String(minVal));
        }

        // Передаём max_cooking_time только если у всех выбранных интервалов задан data-max
        if (times.every((t) => t.dataset.max !== undefined && t.dataset.max !== "") && maxes.length) {
            params.set("max_cooking_time", String(Math.max(...maxes)));
        }
    }

    document.querySelectorAll("input[data-allergen]:checked")
        .forEach((cb) => params.append("exclude_allergens", cb.dataset.allergen));

    if (els.sort && els.sort.value) {
        params.set("sort", els.sort.value);
    }
    params.set("limit", String(PAGE_LIMIT));
    return params;
}

function updateSummary(count, search) {
    if (els.count) {
        const word = plural(count, "рецепт", "рецепта", "рецептов");
        els.count.textContent = search
            ? `По запросу «${search}» найдено ${count} ${word}`
            : `Найдено ${count} ${word}`;
    }
    if (els.info) {
        const active = document.querySelectorAll(
            "#filter-categories input:checked, input[data-time]:checked, input[data-allergen]:checked"
        ).length;
        els.info.textContent = active ? `Выбрано фильтров: ${active}.` : "Фильтры не выбраны.";
    }
}

async function loadRecipes() {
    if (!els.container) return;
    const current = ++requestCounter;
    const params = collectParams();

    try {
        const response = await apiFetch(`/recipes/?${params.toString()}`);
        if (!response.ok) {
            throw new Error(`Ошибка ${response.status}`);
        }
        const recipes = await response.json();
        if (current !== requestCounter) return;

        els.container.innerHTML = recipes.length
            ? recipes.map((r) => renderRecipeCard(r)).join("")
            : `<p style="color:#8A7B72;">Ничего не найдено. Попробуйте изменить запрос или фильтры.</p>`;
        updateSummary(recipes.length, params.get("search") || "");
    } catch (error) {
        console.error("Ошибка загрузки рецептов:", error);
        els.container.innerHTML = `<p style="color:#c0392b;">Не удалось загрузить рецепты.</p>`;
    }
}

async function loadCategories(preselected) {
    if (!els.categories) return;
    try {
        const response = await apiFetch(CATEGORIES_PATH);
        if (!response.ok) throw new Error(`Ошибка ${response.status}`);
        const categories = await response.json();
        els.categories.innerHTML = categories.map((c) => `
            <label class="checkbox">
                <input type="checkbox" value="${c.id}" ${preselected.includes(String(c.id)) ? "checked" : ""} />
                ${esc(c.name)}
            </label>
        `).join("");
    } catch (error) {
        console.warn("Не удалось загрузить категории:", error);
        els.categories.innerHTML = "";
    }
}

function debounce(fn, ms) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), ms);
    };
}

async function init() {
    bindFavoriteButtons(els.container);

    const urlParams = new URLSearchParams(window.location.search);
    if (els.search) els.search.value = urlParams.get("search") || "";

    await loadCategories(urlParams.getAll("category_id"));

    if (els.search) {
        els.search.addEventListener("input", debounce(loadRecipes, 300));
        els.search.addEventListener("keydown", (e) => {
            if (e.key === "Enter") loadRecipes();
        });
    }
    if (els.searchBtn) {
        els.searchBtn.addEventListener("click", loadRecipes);
    }
    if (els.filters) {
        els.filters.addEventListener("change", loadRecipes);
    }

    if (els.reset) {
        els.reset.addEventListener("click", () => {
            document.querySelectorAll(".filters input[type=checkbox]").forEach((cb) => {
                cb.checked = false;
            });
            if (els.search) els.search.value = "";
            if (els.sort) els.sort.selectedIndex = 0;
            loadRecipes();
        });
    }

    loadRecipes();
}

document.addEventListener("DOMContentLoaded", init);