import { API_URL } from "./config.js";
const SUPPORT_EMAIL = "recipes.support@gmail.com";
import { initI18n, setLang, getLang, SUPPORTED_LANGS, onLanguageChange } from "./i18n.js";

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

const PRIVACY_POLICY_HTML = `
    <p class="legal-modal__updated">Дата последнего обновления: 20.12.2026</p>
    <h4>1. Общие положения</h4>
    <p>Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных пользователей веб-платформы «Сборник рецептов» (далее — «Сервис»). Используя Сервис, вы соглашаетесь с условиями настоящей Политики.</p>

    <h4>2. Какие данные мы собираем</h4>
    <ul>
        <li><strong>Учётные данные:</strong> имя пользователя (никнейм), адрес электронной почты (<code>email</code>), пароль (хранится исключительно в хэшированном виде с использованием алгоритма <code>bcrypt</code>).</li>
        <li><strong>Данные профиля:</strong> загружаемое изображение профиля (аватар), а также выбранные пищевые ограничения и аллергены (глютен, лактоза, орехи, яйца, меньше сахара).</li>
        <li><strong>Пользовательский контент:</strong> добавленные и скопированные рецепты, описания, ингредиенты, шаги приготовления и фотографии, избранное, комментарии, обращения в службу поддержки и списки доступа к приватным рецептам.</li>
        <li><strong>Технические данные:</strong> JWT-токен авторизации в <code>localStorage</code> браузера, временная история чата поддержки в <code>sessionStorage</code> и технические логи клиентских ошибок.</li>
    </ul>

    <h4>3. Цели обработки данных</h4>
    <ul>
        <li>Регистрация, авторизация, подтверждение и смена <code>email</code>.</li>
        <li>Персонализация поиска и фильтрации рецептов с учётом аллергенов и пищевых ограничений.</li>
        <li>Публикация рецептов, ведение личных приватных рецептов и выдача доступа по <code>email</code>.</li>
        <li>Работа комментариев к рецептам и службы поддержки пользователей.</li>
        <li>Диагностика и устранение технических сбоев.</li>
    </ul>

    <h4>4. Хранение и защита данных</h4>
    <p>Пароли не хранятся в открытом виде. Приватные рецепты доступны только их автору и пользователям, которым автор явно предоставил доступ по <code>email</code>. Сервис не передаёт и не продаёт персональные данные третьим лицам.</p>

    <h4>5. Права пользователя и удаление данных</h4>
    <p>Пользователь вправе в любой момент в личном профиле изменить имя, <code>email</code>, аватар, список ограничений, удалить отдельные рецепты или <strong>безвозвратно удалить свой аккаунт</strong> (вместе со всеми связанными данными и файлами).</p>

    <h4>6. Контакты</h4>
    <p>По вопросам обработки персональных данных обращайтесь на почту службы поддержки: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
`;

const USER_AGREEMENT_HTML = `
    <p class="legal-modal__updated">Дата последнего обновления: 20.12.2026</p>
    <h4>1. Предмет соглашения</h4>
    <p>Настоящее Пользовательское соглашение регулирует отношения между администрацией веб-платформы «Сборник рецептов» (далее — «Сервис») и пользователями Сервиса.</p>

    <h4>2. Роли и возможности пользователей</h4>
    <ul>
        <li><strong>Гость:</strong> может просматривать каталог, категории, общедоступные рецепты, профили авторов с опубликованными рецептами и читать комментарии к публичным рецептам.</li>
        <li><strong>Авторизованный пользователь:</strong> может добавлять публичные и приватные рецепты, сохранять копии рецептов в «Мои рецепты», редактировать и удалять свои рецепты, открывать и отзывать доступ к приватным рецептам по <code>email</code>, добавлять в «Избранное», оставлять комментарии к публичным рецептам, настраивать аллергены и обращаться в поддержку.</li>
        <li><strong>Администратор:</strong> осуществляет модерацию контента, обработку обращений пользователей, групповые рассылки и блокировку нарушителей.</li>
    </ul>

    <h4>3. Требования к контенту и поведению</h4>
    <p>Пользователь несёт ответственность за достоверность и авторские права на размещаемые рецепты, фотографии (форматы JPG, PNG, WebP размером до 5 МБ) и комментарии. Запрещается публиковать оскорбления, спам, вредоносные ссылки и предпринимать попытки несанкционированного доступа.</p>

    <h4>4. Публичные и приватные рецепты</h4>
    <p>При создании публичного рецепта он публикуется в общем каталоге и во вкладке «Опубликованные» с комментариями, а у автора также сохраняется личная приватная копия в разделе «Мои рецепты». Приватные рецепты скрыты из каталога, не имеют комментариев и видны только автору и пользователям, добавленным по <code>email</code>.</p>

    <h4>5. Модерация и ответственность</h4>
    <p>Администрация вправе удалять рецепты, нарушающие правила, и блокировать аккаунты нарушителей. Рецепты носят информационный характер; при наличии пищевой аллергии пользователь обязан самостоятельно проверять состав блюда перед приготовлением.</p>

    <h4>6. Прекращение использования и обратная связь</h4>
    <p>Пользователь может в любой момент удалить свой аккаунт в разделе «Личный профиль». По всем вопросам обращайтесь на <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
`;

async function loadHeaderUserInfo() {
    const token = localStorage.getItem('access_token');
    const loginBtn = document.getElementById('login-btn');
    const userProfileLink = document.getElementById('user-profile-link');

    if (!token) {
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (userProfileLink) userProfileLink.style.display = 'none';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const userData = await response.json();

            const adminLink = document.getElementById('header-admin-link');
            if (adminLink) {
                if (userData.role_id === 3) {
                    adminLink.style.display = 'inline-block';
                } else {
                    adminLink.style.display = 'none';
                }
            }

            if (loginBtn) loginBtn.style.display = 'none';
            if (userProfileLink) userProfileLink.style.display = 'flex';

            const headerUserName = document.getElementById('header-user-name');
            if (headerUserName) headerUserName.textContent = userData.username || 'Пользователь';

            const headerAvatarImg = document.getElementById('header-avatar-img');
            if (headerAvatarImg) {
                headerAvatarImg.onerror = () => {
                    headerAvatarImg.onerror = null;
                    headerAvatarImg.src = DEFAULT_AVATAR;
                };
                if (userData.avatar_url) {
                    headerAvatarImg.src = userData.avatar_url.startsWith("http")
                        ? userData.avatar_url
                        : `${API_URL}${userData.avatar_url}`;
            } else {
                headerAvatarImg.src = DEFAULT_AVATAR;
            }
        }
        } else {
            localStorage.removeItem('access_token');
            if (loginBtn) loginBtn.style.display = 'inline-block';
            if (userProfileLink) userProfileLink.style.display = 'none';
        }
    } catch (error) {
        console.error('Ошибка загрузки данных для шапки:', error);
    }
}

function openContactsModal() {
    let modal = document.getElementById('contacts-modal');
    const subject = "Обращение в поддержку «Сборник рецептов»";
    const body =
        "Здравствуйте!\n\n" +
        "Опишите, пожалуйста, ваш вопрос или проблему:\n\n" +
        "— Что вы делали:\n" +
        "— Что ожидали:\n" +
        "— Что произошло (если есть ошибка — текст ошибки и скриншот):\n\n" +
        "С уважением,\n" +
        "пользователь «Сборника рецептов»";
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'contacts-modal';
        modal.className = 'contacts-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'contacts-modal-title');
        modal.innerHTML = `
            <div class="contacts-modal__backdrop" data-close-contacts></div>
            <div class="contacts-modal__dialog">
                <button type="button" class="contacts-modal__close" aria-label="Закрыть" data-close-contacts>✕</button>
                <div class="contacts-modal__icon">✉️</div>
                <h3 class="contacts-modal__title" id="contacts-modal-title">Связаться с нами</h3>
                <p class="contacts-modal__text">
                    Есть вопросы, идеи или нужна помощь по сайту? Напишите нам на электронную почту:
                </p>
                <div class="contacts-modal__email-box">
                    <a href="${mailto}" target="_blank" rel="noopener noreferrer" class="contacts-modal__email">${SUPPORT_EMAIL}</a>
                </div>
                <div class="contacts-modal__actions">
                    <button type="button" class="contacts-modal__btn contacts-modal__btn--primary" id="copy-support-email">
                        📋 Скопировать почту
                    </button>
                    <a href="${mailto}" target="_blank" rel="noopener noreferrer" class="contacts-modal__btn contacts-modal__btn--secondary">
                        Написать письмо
                    </a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target.closest('[data-close-contacts]')) {
                modal.classList.remove('contacts-modal--active');
            }
        });

        const copyBtn = document.getElementById('copy-support-email');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(SUPPORT_EMAIL);
                    copyBtn.textContent = '✓ Почта скопирована!';
                    setTimeout(() => {
                        copyBtn.textContent = '📋 Скопировать почту';
                    }, 2000);
                } catch {
                    prompt('Скопируйте адрес почты:', SUPPORT_EMAIL);
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('contacts-modal--active')) {
                modal.classList.remove('contacts-modal--active');
            }
        });
    }

    modal.classList.add('contacts-modal--active');
}

export function openLegalModal(initialTab = 'privacy') {
    let modal = document.getElementById('legal-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'legal-modal';
        modal.className = 'legal-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'legal-modal-title');
        modal.innerHTML = `
            <div class="legal-modal__backdrop" data-close-legal></div>
            <div class="legal-modal__dialog">
                <div class="legal-modal__header">
                    <h3 class="legal-modal__title" id="legal-modal-title">Политика конфиденциальности</h3>
                    <button type="button" class="legal-modal__close" aria-label="Закрыть" data-close-legal>✕</button>
                </div>
                <div class="legal-modal__tabs">
                    <button type="button" class="legal-modal__tab" data-legal-tab="privacy">Политика конфиденциальности</button>
                    <button type="button" class="legal-modal__tab" data-legal-tab="terms">Пользовательское соглашение</button>
                </div>
                <div class="legal-modal__body" id="legal-modal-body"></div>
                <div class="legal-modal__footer">
                    <button type="button" class="legal-modal__ok" data-close-legal>Понятно</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target.closest('[data-close-legal]')) {
                modal.classList.remove('legal-modal--active');
                return;
            }
            const tabBtn = e.target.closest('[data-legal-tab]');
            if (tabBtn) {
                setLegalTab(tabBtn.dataset.legalTab);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('legal-modal--active')) {
                modal.classList.remove('legal-modal--active');
            }
        });
    }

    function setLegalTab(tab) {
        const isPrivacy = tab !== 'terms';
        const titleEl = modal.querySelector('#legal-modal-title');
        const bodyEl = modal.querySelector('#legal-modal-body');

        if (titleEl) {
            titleEl.textContent = isPrivacy ? 'Политика конфиденциальности' : 'Пользовательское соглашение';
        }
        if (bodyEl) {
            bodyEl.innerHTML = isPrivacy ? PRIVACY_POLICY_HTML : USER_AGREEMENT_HTML;
            bodyEl.scrollTop = 0;
        }

        modal.querySelectorAll('[data-legal-tab]').forEach((btn) => {
            btn.classList.toggle(
                'legal-modal__tab--active',
                btn.dataset.legalTab === (isPrivacy ? 'privacy' : 'terms')
            );
        });
    }

    setLegalTab(initialTab);
    modal.classList.add('legal-modal--active');
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('.footer a');
    if (!link) return;
    const text = link.textContent.trim();

    if (link.classList.contains('footer-contacts-link') || text === 'Контакты') {
        e.preventDefault();
        openContactsModal();
    } else if (text === 'Политика конфиденциальности') {
        e.preventDefault();
        openLegalModal('privacy');
    } else if (text === 'Пользовательское соглашение') {
        e.preventDefault();
        openLegalModal('terms');
    }
});

function initLanguageSwitcher() {
    const actions = document.querySelector(".header__actions");
    if (!actions) return;

    // Если переключатель ещё не создан — создаём
    let switcher = document.getElementById("lang-switcher");
    if (!switcher) {
        switcher = document.createElement("div");
        switcher.id = "lang-switcher";
        switcher.className = "lang-switcher";
        switcher.innerHTML = SUPPORTED_LANGS.map((lang) => {
            const label = lang.toUpperCase();
            return `<button type="button" class="lang-switcher__btn" data-lang="${lang}">${label}</button>`;
        }).join("");
        actions.appendChild(switcher); // или append — куда хочешь (слева от кнопки Войти/профиля)
    }

    switcher.addEventListener("click", (e) => {
        const btn = e.target.closest(".lang-switcher__btn");
        if (!btn) return;
        setLang(btn.dataset.lang);
    });

    // обновляем активную кнопку при смене языка
    onLanguageChange(() => {
        document.querySelectorAll(".lang-switcher__btn").forEach((btn) => {
            btn.classList.toggle("lang-switcher__btn--active", btn.dataset.lang === getLang());
        });
    });

    // подсветить текущий
    document.querySelectorAll(".lang-switcher__btn").forEach((btn) => {
        btn.classList.toggle("lang-switcher__btn--active", btn.dataset.lang === getLang());
    });
}

async function bootstrapI18n() {
    await initI18n(); // применит переводы и синхронизирует язык с бэком
    initLanguageSwitcher();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapI18n);
} else {
    bootstrapI18n();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeaderUserInfo);
} else {
    loadHeaderUserInfo();
}

// Логика выхода из аккаунта
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('access_token');
        window.location.href = '/index.html';
    });
}

// Поиск из шапки: Enter ведёт в каталог с подставленным запросом
const headerSearch = document.getElementById('header-search');
if (headerSearch) {
    headerSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && headerSearch.value.trim()) {
            window.location.href = `/src/pages/catalog/catalog.html?search=${encodeURIComponent(headerSearch.value.trim())}`;
        }
    });
}