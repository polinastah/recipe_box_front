# Reciepe box — Frontend

## Описание проекта

Клиентская часть веб-платформы **«Сборник рецептов»** — адаптивного сервиса для хранения, систематизации и поиска кулинарных рецептов с учётом пищевых ограничений пользователей.

Frontend обеспечивает:
- адаптивный интерфейс для ПК и мобильных устройств;
- регистрацию и вход;
- просмотр, создание и редактирование рецептов;
- поиск и фильтрацию;
- личный профиль и избранное;
- админ-панель.

## Стек технологий

| Категория | Технология |
Язык: TypeScript
Фреймворк: React
Стили: Tailwind CSS
UI-компоненты: shadcn/ui
Backend: Python (FastAPI)
Архитектура: Monolith
Контейнеризация: Docker, Docker Compose

## Прототипы страниц

Ссылка на макеты в Figma: [Главный экран — Figma](https://www.figma.com/design/lIw0u9XjXtjzO7XePcyEOi/%D0%93%D0%BB%D0%B0%D0%B2%D0%BD%D1%8B%D0%B9-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD?node-id=0-1&t=eKdTwPnDxyM38GPQ-1)

**Экраны:**
- Главная страница
- Регистрация / Вход
- Профиль пользователя
- Карточка рецепта (краткая / полная)
- Форма добавления рецепта
- Поиск и фильтры
- Админ-панель


## API

Описание API сервера: [BE-Sbornik — GitHub](https://github.com/Marsy-space/BE-Sbornik)


## Запуск

```bash
git clone https://github.com/polinastah/recipe_box_front.git
cd recipe_box_front
npm install
npm run dev
