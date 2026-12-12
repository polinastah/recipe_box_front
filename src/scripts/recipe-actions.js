import { apiFetch } from "./api.js";
import { clientLogger } from "./logger.js";

export async function getCurrentSessionUser() {
  const token = localStorage.getItem("access_token");
  if (!token) return null;
  try {
    const res = await apiFetch("/auth/me");
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function canManageRecipe(recipe, user) {
  if (!recipe || !user) return false;
  return Number(recipe.author_id) === Number(user.id) || Number(user.role_id) === 3;
}

export async function createRecipeRequest(payload) {
  const res = await apiFetch("/recipes/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    clientLogger.warn("Ошибка создания рецепта", { status: res.status, detail: data.detail });
    throw new Error(data.detail || `Ошибка ${res.status}`);
  }
  return data;
}

export async function updateRecipeRequest(recipeId, payload) {
  const res = await apiFetch(`/recipes/${recipeId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    clientLogger.warn("Ошибка обновления рецепта", { recipeId, status: res.status, detail: data.detail });
    throw new Error(data.detail || `Ошибка ${res.status}`);
  }
  return data;
}

export async function deleteRecipeRequest(recipeId) {
  const res = await apiFetch(`/recipes/${recipeId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    clientLogger.warn("Ошибка удаления рецепта", { recipeId, status: res.status, detail: data.detail });
    throw new Error(data.detail || `Ошибка ${res.status}`);
  }
  return true;
}