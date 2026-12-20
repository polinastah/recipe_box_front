import { describe, it, expect, beforeEach, vi } from "vitest";
import { setLang, getLang, t, applyTranslations } from "../src/scripts/i18n.js";

describe("i18n module", () => {
  beforeEach(async () => {
    try { localStorage?.clear?.(); } catch {}
    document.body.innerHTML = `
      <header class="header">
        <nav class="header__nav">
          <a href="/index.html">Главная</a>
          <a href="/src/pages/catalog/catalog.html">Каталог</a>
        </nav>
        <input id="header-search" placeholder="Найти рецепт..." />
      </header>
    `;
    await setLang("ru", { syncBackend: false });
  });

  it("switches between ru, be, en and translates keys", async () => {
    expect(getLang()).toBe("ru");
    expect(t("header.login")).toBe("Войти");

    await setLang("be", { syncBackend: false });
    expect(getLang()).toBe("be");
    expect(t("header.login")).toBe("Увайсці");

    await setLang("en", { syncBackend: false });
    expect(getLang()).toBe("en");
    expect(t("header.login")).toBe("Sign in");
  });

  it("translates static DOM text and placeholders", async () => {
    await setLang("be", { syncBackend: false });
    applyTranslations();
    expect(document.querySelector(".header__nav a").textContent).toBe("Галоўная");
    expect(document.querySelector("#header-search").getAttribute("placeholder")).toBe("Знайсці рэцэпт...");

    await setLang("en", { syncBackend: false });
    applyTranslations();
    expect(document.querySelector(".header__nav a").textContent).toBe("Home");
    expect(document.querySelector("#header-search").getAttribute("placeholder")).toBe("Find a recipe...");
  });

  it("sends selected language to backend /language endpoint", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ lang: "be", supported: ["ru", "be", "en"] }),
    });

    await setLang("be");
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/language"),
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ lang: "be" }),
      })
    );
    fetchSpy.mockRestore();
  });
});