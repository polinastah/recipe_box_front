import { API_URL, getToken } from "./api.js";
import { getLang, initI18n, onLanguageChange, setLang, t } from "./i18n.js";

const SUPPORT_EMAIL = "recipes.support@gmail.com";

const DEFAULT_AVATAR =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238A7B72"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

const LANG_ITEMS = [
    { code: "be", label: "BY" },
    { code: "en", label: "EN" },
    { code: "ru", label: "RU" },
];

const LEGAL_TEXTS = {
    ru: {
        privacy: `
            <p class="legal-modal__updated">Дата последнего обновления: 20.12.2026</p>
            <h4>1. Общие положения</h4>
            <p>Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных пользователей веб-платформы «Сборник рецептов» (далее — «Сервис»). Используя Сервис, вы соглашаетесь с условиями настоящей Политики.</p>
            <h4>2. Какие данные мы собираем</h4>
            <ul>
                <li><strong>Учётные данные:</strong> имя пользователя (никнейм), адрес электронной почты (<code>email</code>), пароль (хранится исключительно в хэшированном виде с использованием алгоритма <code>bcrypt</code>).</li>
                <li><strong>Данные профиля:</strong> загружаемое изображение профиля (аватар), а также выбранные пищевые ограничения и аллергены (глютен, лактоза, орехи, яйца, меньше сахара).</li>
                <li><strong>Пользовательский контент:</strong> добавленные и скопированные рецепты, описания, ингредиенты, шаги приготовления и фотографии, избранное, комментарии, обращения в службу поддержки и списки доступа к приватным рецептам.</li>
                <li><strong>Технические данные:</strong> JWT-токен авторизации в <code>localStorage</code> браузера, выбранный язык интерфейса в cookie (<code>lang</code>), временная история чата поддержки в <code>sessionStorage</code> и технические логи клиентских ошибок.</li>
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
        `,
        terms: `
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
        `,
    },
    be: {
        privacy: `
            <p class="legal-modal__updated">Дата апошняга абнаўлення: 20.12.2026</p>
            <h4>1. Агульныя палажэнні</h4>
            <p>Гэтая Палітыка прыватнасці вызначае парадак апрацоўкі і абароны персанальных дадзеных карыстальнікаў вэб-платформы «Зборнік рэцэптаў» (далей — «Сэрвіс»). Выкарыстоўваючы Сэрвіс, вы згаджаецеся з умовамі гэтай Палітыкі.</p>
            <h4>2. Якія дадзеныя мы збіраем</h4>
            <ul>
                <li><strong>Уліковыя дадзеныя:</strong> імя карыстальніка (нікнэйм), адрас электроннай пошты (<code>email</code>), пароль (захоўваецца выключна ў хэшаваным выглядзе з выкарыстаннем алгарытму <code>bcrypt</code>).</li>
                <li><strong>Дадзеныя профілю:</strong> выява профілю (аватар), а таксама выбраныя харчовыя абмежаванні і алергены (глютэн, лактоза, арэхі, яйкі, менш цукру).</li>
                <li><strong>Кантэнт карыстальніка:</strong> дададзеныя і скапіяваныя рэцэпты, апісанні, інгрэдыенты, крокі гатавання і фотаздымкі, выбранае, каментарыі, звароты ў службу падтрымкі і спісы доступу да прыватных рэцэптаў.</li>
                <li><strong>Тэхнічныя дадзеныя:</strong> JWT-токен аўтарызацыі ў <code>localStorage</code> браўзера, выбраная мова інтэрфейсу ў cookie (<code>lang</code>), часовая гісторыя чата падтрымкі ў <code>sessionStorage</code> і тэхнічныя логі кліенцкіх памылак.</li>
            </ul>
            <h4>3. Мэты апрацоўкі дадзеных</h4>
            <ul>
                <li>Рэгістрацыя, аўтарызацыя, пацвярджэнне і змена <code>email</code>.</li>
                <li>Персаналізацыя пошуку і фільтрацыі рэцэптаў з улікам алергенаў і харчовых абмежаванняў.</li>
                <li>Публікацыя рэцэптаў, вядзенне асабістых прыватных рэцэптаў і выдача доступу па <code>email</code>.</li>
                <li>Праца каментарыяў да рэцэптаў і службы падтрымкі карыстальнікаў.</li>
            </ul>
            <h4>4. Захаванне і абарона дадзеных</h4>
            <p>Паролі не захоўваюцца ў адкрытым выглядзе. Прыватныя рэцэпты даступныя толькі іх аўтару і карыстальнікам, якім аўтар яўна даў доступ па <code>email</code>.</p>
            <h4>5. Правы карыстальніка і выдаленне дадзеных</h4>
            <p>Карыстальнік мае права ў любы момант у асабістым профілі змяніць імя, <code>email</code>, аватар, спіс абмежаванняў, выдаліць асобныя рэцэпты або <strong>незваротна выдаліць свой акаўнт</strong>.</p>
            <h4>6. Кантакты</h4>
            <p>Па пытаннях апрацоўкі персанальных дадзеных звяртайцеся на пошту службы падтрымкі: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
        `,
        terms: `
            <p class="legal-modal__updated">Дата апошняга абнаўлення: 20.12.2026</p>
            <h4>1. Прадмет пагаднення</h4>
            <p>Гэтае Карыстальніцкае пагадненне рэгулюе адносіны паміж адміністрацыяй вэб-платформы «Зборнік рэцэптаў» (далей — «Сэрвіс») і карыстальнікамі Сэрвісу.</p>
            <h4>2. Ролі і магчымасці карыстальнікаў</h4>
            <ul>
                <li><strong>Госць:</strong> можа праглядаць каталог, катэгорыі, агульнадаступныя рэцэпты, профілі аўтараў і чытаць каментарыі.</li>
                <li><strong>Аўтарызаваны карыстальнік:</strong> можа дадаваць публічныя і прыватныя рэцэпты, захоўваць копіі ў «Мае рэцэпты», рэдагаваць і выдаляць свае рэцэпты, адкрываць доступ па <code>email</code>, дадаваць у «Выбранае» і пакідаць каментарыі.</li>
                <li><strong>Адміністратар:</strong> ажыццяўляе мадэрацыю кантэнту, апрацоўку зваротаў, групавыя рассылкі і блакаванне парушальнікаў.</li>
            </ul>
            <h4>3. Патрабаванні да кантэнту</h4>
            <p>Карыстальнік нясе адказнасць за дакладнасць і аўтарскія правы на размешчаныя рэцэпты, фатаграфіі (JPG, PNG, WebP да 5 МБ) і каментарыі.</p>
            <h4>4. Публічныя і прыватныя рэцэпты</h4>
            <p>Прыватныя рэцэпты схаваны з каталога, не маюць каментарыяў і бачныя толькі аўтару і карыстальнікам, дададзеным па <code>email</code>.</p>
            <h4>5. Зваротная сувязь</h4>
            <p>Па ўсіх пытаннях звяртайцеся на <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
        `,
    },
    en: {
        privacy: `
            <p class="legal-modal__updated">Last updated: 20.12.2026</p>
            <h4>1. General Provisions</h4>
            <p>This Privacy Policy explains how «Recipe Box» (the «Service») processes and protects user personal data. By using the Service, you agree to this Policy.</p>
            <h4>2. Data We Collect</h4>
            <ul>
                <li><strong>Account data:</strong> username, <code>email</code> address, password (stored strictly hashed with <code>bcrypt</code>).</li>
                <li><strong>Profile data:</strong> uploaded avatar image, dietary restrictions and allergens (gluten, lactose, nuts, eggs, less sugar).</li>
                <li><strong>User content:</strong> created and copied recipes, descriptions, ingredients, cooking steps, photos, favorites, comments, support requests, and private recipe access lists.</li>
                <li><strong>Technical data:</strong> JWT auth token in <code>localStorage</code>, selected interface language in cookie (<code>lang</code>), temporary support chat history in <code>sessionStorage</code>, and client error logs.</li>
            </ul>
            <h4>3. Purpose of Processing</h4>
            <ul>
                <li>Registration, authentication, email verification, and email updates.</li>
                <li>Personalized recipe search and filtering by allergens and dietary preferences.</li>
                <li>Publishing recipes, managing private recipes, and sharing access via <code>email</code>.</li>
                <li>Recipe comments, support chat, and error diagnostics.</li>
            </ul>
            <h4>4. Storage and Security</h4>
            <p>Passwords are never stored in plain text. Private recipes are visible only to the author and explicitly invited users. Personal data is never sold or shared with third parties.</p>
            <h4>5. User Rights & Deletion</h4>
            <p>You can edit your name, <code>email</code>, avatar, restrictions, or <strong>permanently delete your account</strong> at any time in your Profile.</p>
            <h4>6. Contacts</h4>
            <p>For privacy inquiries, contact us at <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
        `,
        terms: `
            <p class="legal-modal__updated">Last updated: 20.12.2026</p>
            <h4>1. Subject</h4>
            <p>These Terms of Use govern the relationship between the administration of «Recipe Box» (the «Service») and its users.</p>
            <h4>2. User Roles</h4>
            <ul>
                <li><strong>Guest:</strong> can browse the catalog, categories, public recipes, author profiles, and read public comments.</li>
                <li><strong>User:</strong> can publish public and private recipes, save copies to «My recipes», edit/delete own recipes, share private access by <code>email</code>, manage favorites, and post comments.</li>
                <li><strong>Administrator:</strong> moderates content, handles support requests, sends broadcasts, and blocks violators.</li>
            </ul>
            <h4>3. Content Rules</h4>
            <p>Users are responsible for the accuracy and copyright of uploaded recipes, photos (JPG, PNG, WebP up to 5 MB), and comments. Spam, abuse, and unauthorized access attempts are prohibited.</p>
            <h4>4. Public & Private Recipes</h4>
            <p>Private recipes are hidden from the public catalog, have no comments, and are accessible only to the author and invited users.</p>
            <h4>5. Feedback</h4>
            <p>For all inquiries, please contact <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
        `,
    },
};

function injectLanguageSwitcher() {
    const actions = document.querySelector(".header__actions");
    if (!actions || actions.querySelector(".lang-switcher")) return;

    const wrap = document.createElement("div");
    wrap.className = "lang-switcher";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "Language switcher");

    LANG_ITEMS.forEach(({ code, label }, idx) => {
        if (idx > 0) {
            const sep = document.createElement("span");
            sep.className = "lang-switcher__sep";
            sep.setAttribute("aria-hidden", "true");
            sep.textContent = "|";
            wrap.appendChild(sep);
        }

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lang-switcher__btn";
        btn.dataset.lang = code;
        btn.textContent = label;
        btn.setAttribute("aria-pressed", String(getLang() === code));
        if (getLang() === code) btn.classList.add("lang-switcher__btn--active");

        btn.addEventListener("click", () => {
            setLang(code);
        });
        wrap.appendChild(btn);
    });

    actions.appendChild(wrap);
}

let hasCustomHeaderUsername = false;

async function loadHeaderUserInfo() {
    const token = getToken();
    const loginBtn = document.getElementById("login-btn");
    const userProfileLink = document.getElementById("user-profile-link");

    if (!token) {
        if (loginBtn) loginBtn.style.display = "inline-flex";
        if (userProfileLink) userProfileLink.style.display = "none";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
            const userData = await response.json();

            const adminLink = document.getElementById("header-admin-link");
            if (adminLink) {
                adminLink.style.display = userData.role_id === 3 ? "inline-flex" : "none";
            }

            if (loginBtn) loginBtn.style.display = "none";
            if (userProfileLink) userProfileLink.style.display = "flex";

            const headerUserName = document.getElementById("header-user-name");
            if (headerUserName) {
                if (userData.username) {
                    hasCustomHeaderUsername = true;
                    headerUserName.textContent = userData.username;
                } else {
                    hasCustomHeaderUsername = false;
                    headerUserName.textContent = t("common.user");
                }
            }

            const headerAvatarImg = document.getElementById("header-avatar-img");
            if (headerAvatarImg) {
                headerAvatarImg.src = userData.avatar_url
                    ? (userData.avatar_url.startsWith("http") ? userData.avatar_url : `${API_URL}${userData.avatar_url}`)
                    : DEFAULT_AVATAR;
            }
        } else {
            try { localStorage?.removeItem("access_token"); } catch {}
            if (loginBtn) loginBtn.style.display = "inline-flex";
            if (userProfileLink) userProfileLink.style.display = "none";
        }
    } catch (error) {
        console.error("Ошибка загрузки данных для шапки:", error);
    }
}

function updateContactsModalTexts(modal) {
    if (!modal) return;
    const closeBtn = modal.querySelector(".contacts-modal__close");
    const titleEl = modal.querySelector("#contacts-modal-title");
    const textEl = modal.querySelector(".contacts-modal__text");
    const copyBtn = modal.querySelector("#copy-support-email");
    const writeBtn = modal.querySelector(".contacts-modal__btn--secondary");

    if (closeBtn) closeBtn.setAttribute("aria-label", t("common.close"));
    if (titleEl) titleEl.textContent = t("header.contactsTitle");
    if (textEl) textEl.textContent = t("header.contactsText");
    if (copyBtn) copyBtn.textContent = t("header.copyEmail");
    if (writeBtn) writeBtn.textContent = t("header.writeEmail");
}

function openContactsModal() {
    let modal = document.getElementById("contacts-modal");
    const subject = t("header.supportSubject") || "Обращение в поддержку «Сборник рецептов»";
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
        modal = document.createElement("div");
        modal.id = "contacts-modal";
        modal.className = "contacts-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "contacts-modal-title");
        modal.innerHTML = `
            <div class="contacts-modal__backdrop" data-close-contacts></div>
            <div class="contacts-modal__dialog">
                <button type="button" class="contacts-modal__close" aria-label="${t("common.close")}" data-close-contacts>✕</button>
                <div class="contacts-modal__icon">✉️</div>
                <h3 class="contacts-modal__title" id="contacts-modal-title">${t("header.contactsTitle")}</h3>
                <p class="contacts-modal__text">${t("header.contactsText")}</p>
                <div class="contacts-modal__email-box">
                    <a href="${mailto}" target="_blank" rel="noopener noreferrer" class="contacts-modal__email">${SUPPORT_EMAIL}</a>
                </div>
                <div class="contacts-modal__actions">
                    <button type="button" class="contacts-modal__btn contacts-modal__btn--primary" id="copy-support-email">
                        ${t("header.copyEmail")}
                    </button>
                    <a href="${mailto}" target="_blank" rel="noopener noreferrer" class="contacts-modal__btn contacts-modal__btn--secondary">
                        ${t("header.writeEmail")}
                    </a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener("click", (e) => {
            if (e.target.closest("[data-close-contacts]")) {
                modal.classList.remove("contacts-modal--active");
            }
        });

        const copyBtn = document.getElementById("copy-support-email");
        if (copyBtn) {
            copyBtn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(SUPPORT_EMAIL);
                    copyBtn.textContent = t("header.emailCopied");
                    setTimeout(() => {
                        copyBtn.textContent = t("header.copyEmail");
                    }, 2000);
                } catch {
                    prompt(t("header.copyPrompt"), SUPPORT_EMAIL);
                }
            });
        }

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("contacts-modal--active")) {
                modal.classList.remove("contacts-modal--active");
            }
        });
    }

    updateContactsModalTexts(modal);
    modal.classList.add("contacts-modal--active");
}

let activeLegalTab = "privacy";

function renderLegalModalContent(modal) {
    if (!modal) return;
    const isPrivacy = activeLegalTab !== "terms";
    const lang = getLang();
    const legalPack = LEGAL_TEXTS[lang] || LEGAL_TEXTS.ru;

    const titleEl = modal.querySelector("#legal-modal-title");
    const bodyEl = modal.querySelector("#legal-modal-body");
    const closeBtn = modal.querySelector(".legal-modal__close");
    const okBtn = modal.querySelector(".legal-modal__ok");
    const privacyTab = modal.querySelector('[data-legal-tab="privacy"]');
    const termsTab = modal.querySelector('[data-legal-tab="terms"]');

    if (closeBtn) closeBtn.setAttribute("aria-label", t("common.close"));
    if (okBtn) okBtn.textContent = t("header.legalOk");
    if (privacyTab) privacyTab.textContent = t("header.privacyTitle");
    if (termsTab) termsTab.textContent = t("header.termsTitle");

    if (titleEl) {
        titleEl.textContent = isPrivacy ? t("header.privacyTitle") : t("header.termsTitle");
    }
    if (bodyEl) {
        bodyEl.innerHTML = isPrivacy ? legalPack.privacy : legalPack.terms;
        bodyEl.scrollTop = 0;
    }

    modal.querySelectorAll("[data-legal-tab]").forEach((btn) => {
        btn.classList.toggle(
            "legal-modal__tab--active",
            btn.dataset.legalTab === (isPrivacy ? "privacy" : "terms")
        );
    });
}

export function openLegalModal(initialTab = "privacy") {
    let modal = document.getElementById("legal-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "legal-modal";
        modal.className = "legal-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "legal-modal-title");
        modal.innerHTML = `
            <div class="legal-modal__backdrop" data-close-legal></div>
            <div class="legal-modal__dialog">
                <div class="legal-modal__header">
                    <h3 class="legal-modal__title" id="legal-modal-title"></h3>
                    <button type="button" class="legal-modal__close" aria-label="${t("common.close")}" data-close-legal>✕</button>
                </div>
                <div class="legal-modal__tabs">
                    <button type="button" class="legal-modal__tab" data-legal-tab="privacy"></button>
                    <button type="button" class="legal-modal__tab" data-legal-tab="terms"></button>
                </div>
                <div class="legal-modal__body" id="legal-modal-body"></div>
                <div class="legal-modal__footer">
                    <button type="button" class="legal-modal__ok" data-close-legal></button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener("click", (e) => {
            if (e.target.closest("[data-close-legal]")) {
                modal.classList.remove("legal-modal--active");
                return;
            }
            const tabBtn = e.target.closest("[data-legal-tab]");
            if (tabBtn) {
                activeLegalTab = tabBtn.dataset.legalTab;
                renderLegalModalContent(modal);
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("legal-modal--active")) {
                modal.classList.remove("legal-modal--active");
            }
        });
    }

    activeLegalTab = initialTab;
    renderLegalModalContent(modal);
    modal.classList.add("legal-modal--active");
}

document.addEventListener("click", (e) => {
    const link = e.target.closest(".footer a");
    if (!link) return;

    const href = link.getAttribute("href") || "";
    const text = link.textContent.trim();
    const isContacts =
        link.classList.contains("footer-contacts-link") ||
        text === "Контакты" ||
        text === "Кантакты" ||
        text === "Contacts";

    if (isContacts) {
        e.preventDefault();
        openContactsModal();
        return;
    }

    if (href === "#") {
        e.preventDefault();
        const linksInBottom = [...document.querySelectorAll(".footer__bottom a")];
        const idx = linksInBottom.indexOf(link);
        openLegalModal(idx === 1 ? "terms" : "privacy");
    }
});

function initHeader() {
    document.querySelector(".header__search")?.remove();
    injectLanguageSwitcher();
    initI18n();
    loadHeaderUserInfo();
}

onLanguageChange(() => {
    const contactsModal = document.getElementById("contacts-modal");
    if (contactsModal) updateContactsModalTexts(contactsModal);

    const legalModal = document.getElementById("legal-modal");
    if (legalModal && legalModal.classList.contains("legal-modal--active")) {
        renderLegalModalContent(legalModal);
    }

    if (!hasCustomHeaderUsername) {
        const headerUserName = document.getElementById("header-user-name");
        if (headerUserName && !getToken()) {
            headerUserName.textContent = t("common.user");
        }
    }
});

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
} else {
    initHeader();
}

const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        try { localStorage?.removeItem("access_token"); } catch {}
        window.location.href = "/index.html";
    });
}