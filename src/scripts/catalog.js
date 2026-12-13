import { apiFetch } from "./api.js";
import { renderRecipeCard, bindFavoriteButtons, esc } from "./cards.js";

const CATEGORIES_PATH = "/categories";
const PAGE_LIMIT = 50;

const els = {
    container: document.getElementById("catalog-recipe-container"),
    search: document.getElementById("catalog-search"),
    headerSearch: document.getElementById("header-search"),
    searchBtn: document.querySelector(".catalog__search-btn"),
    categories: document.getElementById("filter-categories"),
    author: document.getElementById("filter-author") || document.getElementById("author-search"),
    dateFrom: document.getElementById("filter-date-from") || document.getElementById("date-from"),
    dateTo: document.getElementById("filter-date-to") || document.getElementById("date-to"),
    sort: document.getElementById("sort-select"),
    reset: document.querySelector(".filters__reset"),
    filters: document.querySelector(".filters"),
    count: document.querySelector(".results__count"),
    info: document.querySelector(".filters__info"),
};

let requestCounter = 0;

function syncSearchUrl(searchValue) {
    const url = new URL(window.location.href);
    if (searchValue) {
        url.searchParams.set("search", searchValue);
    } else {
        url.searchParams.delete("search");
    }
    window.history.replaceState({}, "", url);
}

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

    const authorVal = els.author ? els.author.value.trim() : "";
    if (authorVal) {
        if (/^\d+$/.test(authorVal)) {
            params.set("author_id", authorVal);
        } else {
            params.set("author_name", authorVal);
        }
    }

    const dateFromVal = els.dateFrom ? els.dateFrom.value.trim() : "";
    if (dateFromVal) {
        params.set("date_from", `${dateFromVal}T00:00:00`);
    }

    const dateToVal = els.dateTo ? els.dateTo.value.trim() : "";
    if (dateToVal) {
        params.set("date_to", `${dateToVal}T23:59:59`);
    }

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

function getActiveFiltersCount() {
    let active = document.querySelectorAll(
        "#filter-categories input:checked, input[data-time]:checked, input[data-allergen]:checked"
    ).length;
    if (els.author && els.author.value.trim()) active += 1;
    if (els.dateFrom && els.dateFrom.value.trim()) active += 1;
    if (els.dateTo && els.dateTo.value.trim()) active += 1;
    return active;
}

function updateSummary(count, search) {
    if (els.count) {
        const word = plural(count, "рецепт", "рецепта", "рецептов");
        els.count.textContent = search
            ? `По запросу «${search}» найдено ${count} ${word}`
            : `Найдено ${count} ${word}`;
    }
    if (els.info) {
        const active = getActiveFiltersCount();
        els.info.textContent = active ? `Выбрано фильтров: ${active}.` : "Фильтры не выбраны.";
    }
}

function renderEmptyState(search) {
    const safeQuery = search ? ` по запросу «${esc(search)}»` : "";
    return `
        <div role="status" aria-live="polite" style="width:100%; padding:28px; border-radius:12px; background:#FFF8F2; border:1px solid #E8DED5; text-align:center; color:#2B1F1A;">
            <p style="font-size:16px; font-weight:600; margin:0 0 8px;">Ничего не найдено${safeQuery}</p>
            <p style="font-size:14px; color:#8A7B72; margin:0 0 16px;">Попробуйте изменить поисковый запрос, дату, автора или сбросить фильтры.</p>
            <button type="button" id="empty-reset-btn" class="header__btn" style="cursor:pointer;">Сбросить фильтры</button>
        </div>
    `;
}

function resetAllFilters() {
    document.querySelectorAll(".filters input[type=checkbox]").forEach((cb) => {
        cb.checked = false;
    });
    if (els.search) els.search.value = "";
    if (els.headerSearch) els.headerSearch.value = "";
    if (els.author) els.author.value = "";
    if (els.dateFrom) els.dateFrom.value = "";
    if (els.dateTo) els.dateTo.value = "";
    if (els.sort) els.sort.selectedIndex = 0;
    loadRecipes();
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

        const searchQuery = params.get("search") || "";
        syncSearchUrl(searchQuery);
        if (recipes.length) {
            els.container.innerHTML = recipes.map((r) => renderRecipeCard(r)).join("");
        } else {
            els.container.innerHTML = renderEmptyState(searchQuery);
            const emptyResetBtn = document.getElementById("empty-reset-btn");
            if (emptyResetBtn) {
                emptyResetBtn.addEventListener("click", resetAllFilters);
            }
        }
        updateSummary(recipes.length, searchQuery);
    } catch (error) {
        console.error("Ошибка загрузки рецептов:", error);
        els.container.innerHTML = `<p role="alert" style="color:#c0392b;">Не удалось загрузить рецепты. Попробуйте обновить страницу.</p>`;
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
    if (els.headerSearch) els.headerSearch.value = urlParams.get("search") || "";
    if (els.author) els.author.value = urlParams.get("author_name") || urlParams.get("author_id") || "";
    if (els.dateFrom) els.dateFrom.value = urlParams.get("date_from") || "";
    if (els.dateTo) els.dateTo.value = urlParams.get("date_to") || "";

    await loadCategories(urlParams.getAll("category_id"));

    if (els.search) {
        els.search.addEventListener("input", debounce(() => {
            if (els.headerSearch) els.headerSearch.value = els.search.value;
            loadRecipes();
        }, 300));
        els.search.addEventListener("keydown", (e) => {
            if (e.key === "Enter") loadRecipes();
        });
    }
    if (els.headerSearch) {
        els.headerSearch.addEventListener("input", debounce(() => {
            if (els.search) els.search.value = els.headerSearch.value;
            loadRecipes();
        }, 300));
    }
    if (els.author) {
        els.author.addEventListener("input", debounce(loadRecipes, 300));
    }
    if (els.dateFrom) {
        els.dateFrom.addEventListener("change", loadRecipes);
    }
    if (els.dateTo) {
        els.dateTo.addEventListener("change", loadRecipes);
    }
    if (els.searchBtn) {
        els.searchBtn.addEventListener("click", loadRecipes);
    }
    if (els.filters) {
        els.filters.addEventListener("change", loadRecipes);
    }
    if (els.reset) {
        els.reset.addEventListener("click", resetAllFilters);
    }

    loadRecipes();
}

document.addEventListener("DOMContentLoaded", init);