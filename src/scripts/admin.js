import { apiFetch } from "./api.js";

const messageEl = document.getElementById("admin-message");
const statsEl = document.getElementById("admin-stats");
const usersBody = document.getElementById("admin-users-body");
const ROLE_LABELS = { 1: "Гость", 2: "Пользователь", 3: "Администратор" };

function showMessage(text, isError = false) {
    if (!messageEl) return;
    messageEl.style.display = "block";
    messageEl.textContent = text;
    messageEl.style.background = isError ? "#FCEAE5" : "#EAF4EC";
    messageEl.style.color = isError ? "#C0392B" : "#2E5A34";
    messageEl.style.border = `1px solid ${isError ? "#E8B4AC" : "#B7D9BC"}`;
}

function hideMessage() {
    if (messageEl) messageEl.style.display = "none";
}

function getRoleLabel(roleId) {
    if (roleId === 1) return t("admin.role1");
    if (roleId === 2) return t("admin.role2");
    if (roleId === 3) return t("admin.role3");
    return t("admin.roleFallback", { id: roleId });
}

function renderStats() {
    if (!statsEl) return;
    if (statsError) {
        statsEl.innerHTML = `<div style="color:#C0392B;">${t("admin.statsErr")}</div>`;
        return;
    }
    if (!cachedStats) return;

    statsEl.innerHTML = `
        <div class="profile__form-card" style="padding: 16px 20px;">
            <div style="font-size: 12px; color:#8A7B72;">${t("admin.statsUsers")}</div>
            <div style="font-size: 24px; font-weight:700;">${cachedStats.total_users}</div>
        </div>
        <div class="profile__form-card" style="padding: 16px 20px;">
            <div style="font-size: 12px; color:#8A7B72;">${t("admin.statsPublic")}</div>
            <div style="font-size: 24px; font-weight:700;">${cachedStats.public_recipes ?? 0}</div>
        </div>
        <div class="profile__form-card" style="padding: 16px 20px;">
            <div style="font-size: 12px; color:#8A7B72;">${t("admin.statsPrivate")}</div>
            <div style="font-size: 24px; font-weight:700;">${cachedStats.private_recipes ?? 0}</div>
        </div>
        <div class="profile__form-card" style="padding: 16px 20px;">
            <div style="font-size: 12px; color:#8A7B72;">${t("admin.statsFavs")}</div>
            <div style="font-size: 24px; font-weight:700;">${cachedStats.total_favorites}</div>
        </div>
    `;
}

async function loadStats() {
    try {
        const res = await apiFetch("/admin/stats");
        if (!res.ok) throw new Error(`Ошибка ${res.status}`);
        const stats = await res.json();
        statsEl.innerHTML = `
            <div class="profile__form-card" style="padding: 16px 20px;">
                <div style="font-size: 12px; color:#8A7B72;">Пользователей</div>
                <div style="font-size: 24px; font-weight:700;">${stats.total_users}</div>
            </div>
            <div class="profile__form-card" style="padding: 16px 20px;">
                <div style="font-size: 12px; color:#8A7B72;">Публичных рецептов</div>
                <div style="font-size: 24px; font-weight:700;">${stats.public_recipes}</div>
            </div>
            <div class="profile__form-card" style="padding: 16px 20px;">
                <div style="font-size: 12px; color:#8A7B72;">Приватных рецептов</div>
                <div style="font-size: 24px; font-weight:700;">${stats.private_recipes}</div>
            </div>
            <div class="profile__form-card" style="padding: 16px 20px;">
                <div style="font-size: 12px; color:#8A7B72;">Сохранений в избранное</div>
                <div style="font-size: 24px; font-weight:700;">${stats.total_favorites}</div>
            </div>
        `;
    } catch (err) {
        statsEl.innerHTML = `<div style="color:#C0392B;">Не удалось загрузить статистику.</div>`;
    }
}

function renderUsers(users, currentUserId) {
    if (!users.length) {
        usersBody.innerHTML = `<tr><td colspan="7" style="padding: 24px; text-align: center; color: #8A7B72;">Пользователей нет.</td></tr>`;
        return;
    }

    usersBody.innerHTML = users.map((u) => {
        const isSelf = u.id === currentUserId;
        const roleLabel = ROLE_LABELS[u.role_id] || `Роль ${u.role_id}`;
        const status = u.is_blocked ? "Заблокирован" : "Активен";
        const statusColor = u.is_blocked ? "#C0392B" : "#2E5A34";
        const acceptedAt = u.accepted_rules_at
            ? new Date(u.accepted_rules_at).toLocaleString("ru-RU")
            : "Не приняты";
        const acceptedColor = u.accepted_rules_at ? "#2E5A34" : "#8A7B72";

        return `
            <tr style="border-bottom: 1px solid #F1E8E0;">
                <td style="padding: 12px 16px;">${u.id}</td>
                <td style="padding: 12px 16px;">${u.email}</td>
                <td style="padding: 12px 16px;">${u.username}</td>
                <td style="padding: 12px 16px;">${roleLabel}</td>
                <td style="padding: 12px 16px; color:${statusColor}; font-weight:600;">${status}</td>
                <td style="padding: 12px 16px; color:${acceptedColor}; font-weight:600;">${acceptedAt}</td>
                <td style="padding: 12px 16px;">
                    <button type="button" class="header__btn" data-block="${u.id}" ${isSelf ? "disabled" : ""} style="padding:8px 14px; font-size:13px;">
                        ${u.is_blocked ? "Разблокировать" : "Заблокировать"}
                    </button>
                    <button type="button" class="profile__cancel" data-role="${u.id}" ${isSelf ? "disabled" : ""} style="margin-left: 8px;">
                        Сменить роль
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    usersBody.querySelectorAll("[data-block]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const id = btn.dataset.block;
            btn.disabled = true;
            try {
                const res = await apiFetch(`/admin/users/${id}/block`, { method: "PATCH" });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.detail || "Не удалось изменить статус");
                showMessage(`Пользователь обновлён: ${data.is_blocked ? "заблокирован" : "разблокирован"}`);
                await loadUsers();
            } catch (err) {
                showMessage(err.message, true);
            } finally {
                btn.disabled = false;
            }
        });
    });

    usersBody.querySelectorAll("[data-role]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const id = btn.dataset.role;
            const nextRole = Number(prompt("Новая роль (1 — Гость, 2 — Пользователь, 3 — Администратор):", "2"));
            if (!nextRole || ![1, 2, 3].includes(nextRole)) return;
            btn.disabled = true;
            try {
                const res = await apiFetch(`/admin/users/${id}/role`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ role_id: nextRole }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.detail || "Не удалось сменить роль");
                showMessage("Роль пользователя обновлена");
                await loadUsers();
            } catch (err) {
                showMessage(err.message, true);
            } finally {
                btn.disabled = false;
            }
        });
    });
}

async function loadUsers() {
    try {
        const res = await apiFetch("/admin/users");
        if (!res.ok) {
            if (res.status === 403) {
                showMessage("Доступ только для администратора.", true);
                return;
            }
            throw new Error(`Ошибка ${res.status}`);
        }
        const users = await res.json();

        let currentUserId = null;
        try {
            const meRes = await apiFetch("/auth/me");
            if (meRes.ok) {
                const me = await meRes.json();
                currentUserId = me.id;
            }
        } catch {}

        renderUsers(users, currentUserId);
    } catch (err) {
        usersBody.innerHTML = `<tr><td colspan="6" style="padding: 24px; text-align: center; color: #C0392B;">Не удалось загрузить пользователей.</td></tr>`;
        console.error(err);
    }
}

async function initAdmin() {
    hideMessage();
    await loadStats();
    await loadUsers();
}

document.addEventListener("DOMContentLoaded", initAdmin);