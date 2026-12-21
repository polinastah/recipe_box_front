export const SUPPORTED_LANGS = ["ru", "be", "en"];
export const DEFAULT_LANG = "ru";
const STORAGE_KEY = "recipe_box_lang";

function resolveApiUrl() {
  if (typeof window === "undefined") return "http://127.0.0.1:8000";
  const host = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
  return `http://${host}:8000`;
}

// Словари для динамических JS-компонентов (t("..."))
export const DICT = {
  ru: {
    "common.user": "Пользователь",
    "common.ingredient": "Ингредиент",
    "common.profile": "Профиль",
    "common.guest": "Гость",
    "common.you": "Вы",
    "common.category": "Категория",
    "common.noCategory": "Без категории",
    "common.min": "мин",
    "common.kcal": "ккал",
    "common.error": "Ошибка",
    "common.message": "Сообщение",
    "common.close": "Закрыть",
    "common.cancel": "Отмена",
    "common.save": "Сохранить",
    "common.delete": "Удалить",
    "common.loading": "Загрузка...",
    "common.networkError": "Не удалось связаться с сервером.",
    "common.siteTitle": "Сборник рецептов",

    "header.login": "Войти",
    "header.contactsTitle": "Связаться с нами",
    "header.contactsText": "Есть вопросы, идеи или нужна помощь по сайту? Напишите нам на электронную почту:",
    "header.copyEmail": "📋 Скопировать почту",
    "header.emailCopied": "✓ Почта скопирована!",
    "header.copyPrompt": "Скопируйте адрес почты:",
    "header.writeEmail": "Написать письмо",
    "header.privacyTitle": "Политика конфиденциальности",
    "header.termsTitle": "Пользовательское соглашение",
    "header.legalOk": "Понятно",

    "card.sharedBadge": " · 📩 Доступ по приглашению",
    "card.privateBadge": " · 🔒 Приватный",
    "card.favAdd": "В избранное",
    "card.favRemove": "Убрать из избранного",

    "home.title": "Сборник рецептов — Главная",

    "catalog.emptyTitle": "Ничего не найдено{query}",
    "catalog.emptyQuery": " по запросу «{q}»",
    "catalog.emptyHint": "Попробуйте изменить поисковый запрос, дату, автора или сбросить фильтры.",
    "catalog.resetFilters": "Сбросить фильтры",
    "catalog.loadError": "Не удалось загрузить рецепты. Попробуйте обновить страницу.",
    "catalog.summarySearch": "По запросу «{q}»: ",
    "catalog.summaryFound": "{searchPart}Найдено {total} {word} · страница {page} из {totalPages}",
    "catalog.filtersEmpty": "Фильтры не выбраны.",
    "catalog.filtersCount": "Выбрано фильтров: {count}.",

    "categories.empty": "Категорий пока нет.",
    "categories.loadError": "Не удалось загрузить категории.",

    "auth.loginTitle": "С возвращением!",
    "auth.registerTitle": "Создать аккаунт",
    "auth.loginSubtitle": "Войдите, чтобы сохранять любимые рецепты и учитывать свои ограничения.",
    "auth.registerSubtitle": "Зарегистрируйтесь, чтобы сохранять любимые рецепты.",
    "auth.loginSubmit": "Войти в аккаунт",
    "auth.registerSubmit": "Зарегистрироваться",
    "auth.noAccount": "Нет аккаунта? ",
    "auth.hasAccount": "Есть аккаунт? ",
    "auth.switchRegister": "Зарегистрироваться",
    "auth.switchLogin": "Войти",
    "auth.fillEmailPassword": "Заполни электронную почту и пароль.",
    "auth.invalidEmail": "Введи корректный адрес электронной почты.",
    "auth.enterUsername": "Введи имя пользователя.",
    "auth.forgotNoEmail": "Введите электронную почту, чтобы восстановить пароль.",
    "auth.forgotBadEmail": "Введите корректный адрес электронной почты.",
    "auth.sending": "Отправляем запрос...",
    "auth.forgotSent": "Если электронная почта зарегистрирована, письмо со ссылкой для сброса пароля отправлено. Проверьте почту.",
    "auth.backendCheck": "Не удалось связаться с сервером. Проверьте, что бэкенд запущен.",
    "auth.unknownError": "Произошла неизвестная ошибка.",
    "auth.acceptRules": "Подтвердите, что вы согласны с условиями сервиса и политикой конфиденциальности.",
    "auth.acceptRulesFail": "Не удалось принять правила",
    "auth.badCreds": "Неверная электронная почта или пароль.",
    "auth.rulesNeeded": "Чтобы войти, подтвердите, что вы согласны с условиями сервиса и политикой конфиденциальности. Поставьте галочку и нажмите «Войти в аккаунт» ещё раз.",
    "auth.forbidden": "Доступ запрещён. Возможно, аккаунт заблокирован.",
    "auth.validation422": "Проверь заполнение полей. Сервер не принял данные.",
    "auth.registerSuccess": "Регистрация прошла успешно! Теперь войдите в аккаунт.",
    "auth.noToken": "Сервер не вернул токен авторизации.",
    "auth.corsError": "Не удалось связаться с сервером. Проверь адрес API и настройки CORS.",

    "reset.noToken": "Ссылка для сброса пароля недействительна: отсутствует токен.",
    "reset.minLen": "Пароль должен содержать минимум 6 символов.",
    "reset.mismatch": "Пароли не совпадают.",
    "reset.saving": "Сохраняем новый пароль...",
    "reset.success": "Пароль успешно изменён. Теперь вы можете войти с новым паролем. Сейчас перенаправим на страницу входа…",

    "verify.noToken": "Ошибка: токен не найден в ссылке.",
    "verify.success": "Email успешно подтвержден! Теперь вы можете войти.",
    "verify.fail": "Ошибка подтверждения.",

    "profile.allergen.gluten": "Без глютена",
    "profile.allergen.lactose": "Без лактозы",
    "profile.allergen.nuts": "Без орехов",
    "profile.allergen.eggs": "Без яиц",
    "profile.allergen.less_sugar": "Меньше сахара",
    "profile.noLimits": "Ограничения не выбраны",
    "profile.notAuth": "Вы не авторизованы",
    "profile.avatarUpdated": "Аватарка успешно обновлена!",
    "profile.avatarError": "Ошибка при загрузке аватарки",
    "profile.deleteTitle": "Удаление аккаунта",
    "profile.deleteText": "Аккаунт будет удалён навсегда. Вы уверены, что хотите удалить его?",
    "profile.deleting": "Удаление...",
    "profile.deleteFail": "Не удалось удалить аккаунт.",
    "profile.needLogin": "Необходимо войти в аккаунт.",
    "profile.nameMin": "Имя должно содержать минимум 2 символа.",
    "profile.saveFail": "Не удалось сохранить изменения.",
    "profile.saved": "Изменения сохранены!",
    "profile.enterNewEmail": "Введите новый email.",
    "profile.emailChanged": "Email изменен! Проверьте консоль сервера для получения ссылки подтверждения.",
    "profile.emailFail": "Ошибка смены email.",
    "profile.userNotFound": "Пользователь не найден",
    "profile.authorPrefix": "Профиль автора: {name}",
    "profile.authorDocTitle": "{name} — Опубликованные рецепты",
    "profile.enterCurrPass": "Введите текущий пароль.",
    "profile.passSame": "Новый пароль должен отличаться от текущего.",
    "profile.savingShort": "Сохранение...",
    "profile.passFail": "Не удалось сменить пароль.",
    "profile.passChanged": "Пароль успешно изменён!",
    "profile.favEmpty": "В избранном пока пусто. Нажмите на сердечко у рецепта в каталоге.",
    "profile.favNeedLogin": "Войдите в аккаунт, чтобы увидеть избранное.",
    "profile.favLoadErr": "Не удалось загрузить избранное.",
    "profile.myEmpty": "У вас пока нет личных приватных рецептов.",
    "profile.pubEmpty": "Опубликованных рецептов в общем каталоге пока нет.",
    "profile.recipesLoadErr": "Не удалось загрузить рецепты.",
    "profile.needLoginRecipes": "Войдите в аккаунт, чтобы увидеть свои рецепты.",
    "profile.needLoginPub": "Войдите в аккаунт, чтобы увидеть опубликованные рецепты.",
    "profile.headingFav": "Любимые рецепты",
    "profile.headingMy": "Мои рецепты (личные приватные и доступные мне)",
    "profile.headingPub": "Опубликованные рецепты",

    "addRecipe.step": "Шаг {n}",
    "addRecipe.stepWord": "Шаг",
    "addRecipe.delStep": "Удалить шаг",
    "addRecipe.stepPh": "Опишите этот шаг приготовления...",
    "addRecipe.stepPhoto": "📷 Фото шага",
    "addRecipe.stepPhotoClear": "✕ Убрать фото",
    "addRecipe.stepPreviewAlt": "Превью шага",
    "addRecipe.ingPh": "Ингредиент (напр. Картофель)",
    "addRecipe.qtyPh": "Кол-во",
    "addRecipe.unitPh": "Ед.",
    "addRecipe.unitDefault": "г",
    "addRecipe.allergen": "Аллерген",
    "addRecipe.chooseCat": "Выберите категорию",
    "addRecipe.loadEditErr": "Не удалось загрузить рецепт для редактирования.",
    "addRecipe.editTitle": "Редактирование рецепта",
    "addRecipe.saveChanges": "Сохранить изменения",
    "addRecipe.editDocTitle": "Редактирование: {title} — Сборник рецептов",
    "addRecipe.loadDataErr": "Не удалось загрузить данные рецепта.",
    "addRecipe.uploadErr": "Не удалось загрузить изображение",
    "addRecipe.ingCreateErr": "Не удалось создать ингредиент «{name}»",
    "addRecipe.needAuthPublish": "Чтобы опубликовать рецепт, сначала войдите в аккаунт.",
    "addRecipe.fillTitleTime": "Заполните название и корректное время приготовления.",
    "addRecipe.saving": "Сохраняем рецепт...",
    "addRecipe.needIngAmount": "Укажите количество для ингредиента «{name}».",
    "addRecipe.updatedRedirect": "Изменения сохранены! Перенаправляем...",
    "addRecipe.createdRedirect": "Рецепт опубликован! Перенаправляем...",
    "addRecipe.saveErr": "Не удалось сохранить рецепт.",
    "addRecipe.needAuth": "Для публикации рецепта необходимо войти в аккаунт.",

    "recipe.privateTitle": "Это приватный рецепт",
    "recipe.privateText": "Доступ к этому рецепту есть только у его автора и приглашённых пользователей.",
    "recipe.noDesc": "Описание отсутствует",
    "recipe.imgAlt": "Изображение рецепта",
    "recipe.authorRecipesHint": "Посмотреть опубликованные рецепты автора",
    "recipe.publishedAt": "Опубликовано: {date} в {time}",
    "recipe.privateBadge": "🔒 Приватный рецепт",
    "recipe.noIngredients": "Ингредиенты не указаны",
    "recipe.favAdd": "❤️ Добавить в избранное",
    "recipe.favRemove": "💔 Убрать из избранного",
    "recipe.copyBtn": "➕ Добавить в Мои рецепты",
    "recipe.copyErr": "Ошибка {status}: не удалось добавить в Мои рецепты",
    "recipe.editBtn": "✏️ Изменить рецепт",
    "recipe.delBtn": "🗑 Удалить рецепт",
    "recipe.delConfirm": "Удалить этот рецепт безвозвратно?",
    "recipe.delErr": "Ошибка при удалении рецепта",
    "recipe.accessTitle": "👥 Доступ по email",
    "recipe.accessHint": "Укажите один или несколько email через запятую:",
    "recipe.accessOpen": "Открыть",
    "recipe.accessEmpty": "Доступ никому не выдан",
    "recipe.accessRevoke": "Отозвать доступ",
    "recipe.accessNeedEmail": "Введите хотя бы один email.",
    "recipe.accessErr": "Ошибка выдачи доступа.",
    "recipe.accessGranted": "Открыто: {list}",
    "recipe.accessNotFound": "Не найдены: {list}",
    "recipe.accessDone": "Готово",

    "chat.open": "Открыть чат",
    "chat.close": "Закрыть чат",
    "chat.tabSupport": "💬 Поддержка",
    "chat.tabBroadcast": "📢 Рассылка всем",
    "chat.subheader": "Чат со службой поддержки",
    "chat.title": "Служба поддержки",
    "chat.connecting": "Подключение...",
    "chat.online": "В сети",
    "chat.offline": "Не в сети",
    "chat.connError": "Ошибка связи",
    "chat.today": "Сегодня",
    "chat.now": "Сейчас",
    "chat.info": "Инфо",
    "chat.broadcastAuthor": "📢 Групповая рассылка",
    "chat.broadcastIntro": "Напишите объявление — его увидят все пользователи, которые сейчас онлайн.",
    "chat.staffIntro": "Здесь отображаются обращения пользователей. Нажмите «↩ Ответить» под сообщением, чтобы ответить конкретному пользователю.",
    "chat.guestIntro": "Здравствуйте! Задайте ваш вопрос — даже если вы не вошли в аккаунт, мы поможем разобраться.",
    "chat.reply": "↩ Ответить",
    "chat.replyCancel": "Отменить ответ",
    "chat.replyLabel": "Ответ пользователю {name} (#{id})",
    "chat.phBroadcast": "Текст рассылки всем онлайн-пользователям...",
    "chat.phReply": "Ответ для {name} (#{id})...",
    "chat.phStaffIdle": "Нажмите «Ответить» на обращении...",
    "chat.phQuestion": "Напишите ваш вопрос...",
    "chat.send": "Отправить",
    "chat.appealAuthor": "📩 Обращение в поддержку",
    "chat.replyAuthor": "🎧 Служба поддержки",
    "chat.system": "Система",
    "chat.reconnecting": "Нет соединения с сервером. Пытаемся переподключиться...",
    "chat.hint": "Подсказка",
    "chat.needReplyTarget": "Сначала нажмите «↩ Ответить» под обращением пользователя (или введите: !reply ID текст).",
    "chat.toUser": "Вы → {name} (#{id})",

    "recipeChat.title": "Комментарии",
    "recipeChat.subtitle": "Готовим вместе: задавайте вопросы и делитесь советами",
    "recipeChat.empty": "Пока нет комментариев. Задайте первый вопрос по рецепту!",
    "recipeChat.ph": "Написать комментарий...",
    "recipeChat.submit": "Отправить",
    "recipeChat.guestNotice": "Оставлять комментарии могут только зарегистрированные пользователи.",
    "recipeChat.login": "Войти",

    "admin.role1": "Гость",
    "admin.role2": "Пользователь",
    "admin.role3": "Администратор",
    "admin.roleFallback": "Роль {id}",
    "admin.statsUsers": "Пользователей",
    "admin.statsRecipes": "Рецептов",
    "admin.statsFavs": "В избранном (всего)",
    "admin.statsErr": "Не удалось загрузить статистику.",
    "admin.noUsers": "Пользователей нет.",
    "admin.blocked": "Заблокирован",
    "admin.active": "Активен",
    "admin.notAccepted": "Не приняты",
    "admin.unblock": "Разблокировать",
    "admin.block": "Заблокировать",
    "admin.changeRole": "Сменить роль",
    "admin.statusErr": "Не удалось изменить статус",
    "admin.userUpdated": "Пользователь обновлён: {state}",
    "admin.stateBlocked": "заблокирован",
    "admin.stateUnblocked": "разблокирован",
    "admin.rolePrompt": "Новая роль (1 — Гость, 2 — Пользователь, 3 — Администратор):",
    "admin.roleErr": "Не удалось сменить роль",
    "admin.roleUpdated": "Роль пользователя обновлена",
    "admin.onlyAdmin": "Доступ только для администратора.",
    "admin.usersErr": "Не удалось загрузить пользователей.",
  },

  be: {
    "common.user": "Карыстальнік",
    "common.ingredient": "Інгрэдыент",
    "common.profile": "Профіль",
    "common.guest": "Госць",
    "common.you": "Вы",
    "common.category": "Катэгорыя",
    "common.noCategory": "Без катэгорыі",
    "common.min": "хв",
    "common.kcal": "ккал",
    "common.error": "Памылка",
    "common.message": "Паведамленне",
    "common.close": "Закрыць",
    "common.cancel": "Адмена",
    "common.save": "Захаваць",
    "common.delete": "Выдаліць",
    "common.loading": "Загрузка...",
    "common.networkError": "Не ўдалося звязацца з серверам.",
    "common.siteTitle": "Зборнік рэцэптаў",

    "header.login": "Увайсці",
    "header.contactsTitle": "Звязацца з намі",
    "header.contactsText": "Ёсць пытанні, ідэі ці патрэбна дапамога па сайце? Напішыце нам на электронную пошту:",
    "header.copyEmail": "📋 Скапіяваць пошту",
    "header.emailCopied": "✓ Пошта скапіявана!",
    "header.copyPrompt": "Скапіруйце адрас пошты:",
    "header.writeEmail": "Напісаць ліст",
    "header.privacyTitle": "Палітыка прыватнасці",
    "header.termsTitle": "Карыстальніцкае пагадненне",
    "header.legalOk": "Зразумела",

    "card.sharedBadge": " · 📩 Доступ па запрашэнні",
    "card.privateBadge": " · 🔒 Прыватны",
    "card.favAdd": "У выбранае",
    "card.favRemove": "Прыбраць з выбранага",

    "home.title": "Зборнік рэцэптаў — Галоўная",

    "catalog.emptyTitle": "Нічога не знойдзена{query}",
    "catalog.emptyQuery": " па запыце «{q}»",
    "catalog.emptyHint": "Паспрабуйце змяніць пошукавы запыт, дату, аўтара або скінуць фільтры.",
    "catalog.resetFilters": "Скінуць фільтры",
    "catalog.loadError": "Не ўдалося загрузіць рэцэпты. Паспрабуйце абнавіць старонку.",
    "catalog.summarySearch": "Па запыце «{q}»: ",
    "catalog.summaryFound": "{searchPart}Знойдзена {total} {word} · старонка {page} з {totalPages}",
    "catalog.filtersEmpty": "Фільтры не выбраны.",
    "catalog.filtersCount": "Выбрана фільтраў: {count}.",

    "categories.empty": "Катэгорый пакуль няма.",
    "categories.loadError": "Не ўдалося загрузіць катэгорыі.",

    "auth.loginTitle": "З вяртаннем!",
    "auth.registerTitle": "Стварыць акаўнт",
    "auth.loginSubtitle": "Увайдзіце, каб захоўваць любімыя рэцэпты і ўлічваць свае абмежаванні.",
    "auth.registerSubtitle": "Зарэгіструйцеся, каб захоўваць любімыя рэцэпты.",
    "auth.loginSubmit": "Увайсці ў акаўнт",
    "auth.registerSubmit": "Зарэгістравацца",
    "auth.noAccount": "Няма акаўнта? ",
    "auth.hasAccount": "Ёсць акаўнт? ",
    "auth.switchRegister": "Зарэгістравацца",
    "auth.switchLogin": "Увайсці",
    "auth.fillEmailPassword": "Запоўніце электронную пошту і пароль.",
    "auth.invalidEmail": "Увядзіце карэктны адрас электроннай пошты.",
    "auth.enterUsername": "Увядзіце імя карыстальніка.",
    "auth.forgotNoEmail": "Увядзіце электронную пошту, каб аднавіць пароль.",
    "auth.forgotBadEmail": "Увядзіце карэктны адрас электроннай пошты.",
    "auth.sending": "Адпраўляем запыт...",
    "auth.forgotSent": "Калі электронная пошта зарэгістравана, ліст са спасылкай для скіду пароля адпраўлены. Праверце пошту.",
    "auth.backendCheck": "Не ўдалося звязацца з серверам. Праверце, ці запушчаны бэкенд.",
    "auth.unknownError": "Адбылася невядомая памылка.",
    "auth.acceptRules": "Пацвердзіце, што вы згодныя з умовамі сэрвісу і палітыкай прыватнасці.",
    "auth.acceptRulesFail": "Не ўдалося прыняць правілы",
    "auth.badCreds": "Няправільная электронная пошта або пароль.",
    "auth.rulesNeeded": "Каб увайсці, пацвердзіце, што вы згодныя з умовамі сэрвісу і палітыкай прыватнасці. Пастаўце галачку і націсніце «Увайсці ў акаўнт» яшчэ раз.",
    "auth.forbidden": "Доступ забаронены. Магчыма, акаўнт заблакаваны.",
    "auth.validation422": "Праверце запаўненне палёў. Сервер не прыняў дадзеныя.",
    "auth.registerSuccess": "Рэгістрацыя прайшла паспяхова! Цяпер увайдзіце ў акаўнт.",
    "auth.noToken": "Сервер не вярнуў токен аўтарызацыі.",
    "auth.corsError": "Не ўдалося звязацца з серверам. Праверце адрас API і налады CORS.",

    "reset.noToken": "Спасылка для скіду пароля несапраўдная: адсутнічае токен.",
    "reset.minLen": "Пароль павінен змяшчаць мінімум 6 сімвалаў.",
    "reset.mismatch": "Паролі не супадаюць.",
    "reset.saving": "Захоўваем новы пароль...",
    "reset.success": "Пароль паспяхова зменены. Цяпер вы можаце ўвайсці з новым паролем. Зараз перанакіруем на старонку ўваходу…",

    "verify.noToken": "Памылка: токен не знойдзены ў спасылцы.",
    "verify.success": "Email паспяхова пацверджаны! Цяпер вы можаце ўвайсці.",
    "verify.fail": "Памылка пацвярджэння.",

    "profile.allergen.gluten": "Без глютэну",
    "profile.allergen.lactose": "Без лактозы",
    "profile.allergen.nuts": "Без арэхаў",
    "profile.allergen.eggs": "Без яек",
    "profile.allergen.less_sugar": "Менш цукру",
    "profile.noLimits": "Абмежаванні не выбраны",
    "profile.notAuth": "Вы не аўтарызаваны",
    "profile.avatarUpdated": "Аватарка паспяхова абноўлена!",
    "profile.avatarError": "Памылка пры загрузцы аватаркі",
    "profile.deleteTitle": "Выдаленне акаўнта",
    "profile.deleteText": "Акаўнт будзе выдалены назаўсёды. Вы ўпэўненыя, што хочаце выдаліць яго?",
    "profile.deleting": "Выдаленне...",
    "profile.deleteFail": "Не ўдалося выдаліць акаўнт.",
    "profile.needLogin": "Неабходна ўвайсці ў акаўнт.",
    "profile.nameMin": "Імя павінна змяшчаць мінімум 2 сімвалы.",
    "profile.saveFail": "Не ўдалося захаваць змены.",
    "profile.saved": "Змены захаваны!",
    "profile.enterNewEmail": "Увядзіце новы email.",
    "profile.emailChanged": "Email зменены! Праверце кансоль сервера для атрымання спасылкі пацвярджэння.",
    "profile.emailFail": "Памылка змены email.",
    "profile.userNotFound": "Карыстальнік не знойдзены",
    "profile.authorPrefix": "Профіль аўтара: {name}",
    "profile.authorDocTitle": "{name} — Апублікаваныя рэцэпты",
    "profile.enterCurrPass": "Увядзіце бягучы пароль.",
    "profile.passSame": "Новы пароль павінен адрознівацца ад бягучага.",
    "profile.savingShort": "Захаванне...",
    "profile.passFail": "Не ўдалося змяніць пароль.",
    "profile.passChanged": "Пароль паспяхова зменены!",
    "profile.favEmpty": "У выбраным пакуль пуста. Націсніце на сэрцайка ля рэцэпта ў каталогу.",
    "profile.favNeedLogin": "Увайдзіце ў акаўнт, каб убачыць выбранае.",
    "profile.favLoadErr": "Не ўдалося загрузіць выбранае.",
    "profile.myEmpty": "У вас пакуль няма асабістых прыватных рэцэптаў.",
    "profile.pubEmpty": "Апублікаваных рэцэптаў у агульным каталогу пакуль няма.",
    "profile.recipesLoadErr": "Не ўдалося загрузіць рэцэпты.",
    "profile.needLoginRecipes": "Увайдзіце ў акаўнт, каб убачыць свае рэцэпты.",
    "profile.needLoginPub": "Увайдзіце ў акаўнт, каб убачыць апублікаваныя рэцэпты.",
    "profile.headingFav": "Любімыя рэцэпты",
    "profile.headingMy": "Мае рэцэпты (асабістыя прыватныя і даступныя мне)",
    "profile.headingPub": "Апублікаваныя рэцэпты",

    "addRecipe.step": "Крок {n}",
    "addRecipe.stepWord": "Крок",
    "addRecipe.delStep": "Выдаліць крок",
    "addRecipe.stepPh": "Апішыце гэты крок гатавання...",
    "addRecipe.stepPhoto": "📷 Фота кроку",
    "addRecipe.stepPhotoClear": "✕ Прыбраць фота",
    "addRecipe.stepPreviewAlt": "Прэв'ю кроку",
    "addRecipe.ingPh": "Інгрэдыент (напр. Бульба)",
    "addRecipe.qtyPh": "Кольк.",
    "addRecipe.unitPh": "Адз.",
    "addRecipe.unitDefault": "г",
    "addRecipe.allergen": "Алерген",
    "addRecipe.chooseCat": "Выберыце катэгорыю",
    "addRecipe.loadEditErr": "Не ўдалося загрузіць рэцэпт для рэдагавання.",
    "addRecipe.editTitle": "Рэдагаванне рэцэпта",
    "addRecipe.saveChanges": "Захаваць змены",
    "addRecipe.editDocTitle": "Рэдагаванне: {title} — Зборнік рэцэптаў",
    "addRecipe.loadDataErr": "Не ўдалося загрузіць дадзеныя рэцэпта.",
    "addRecipe.uploadErr": "Не ўдалося загрузіць выяву",
    "addRecipe.ingCreateErr": "Не ўдалося стварыць інгрэдыент «{name}»",
    "addRecipe.needAuthPublish": "Каб апублікаваць рэцэпт, спачатку ўвайдзіце ў акаўнт.",
    "addRecipe.fillTitleTime": "Запоўніце назву і карэктны час гатавання.",
    "addRecipe.saving": "Захоўваем рэцэпт...",
    "addRecipe.needIngAmount": "Укажыце колькасць для інгрэдыента «{name}».",
    "addRecipe.updatedRedirect": "Змены захаваны! Перанакіроўваем...",
    "addRecipe.createdRedirect": "Рэцэпт апублікаваны! Перанакіроўваем...",
    "addRecipe.saveErr": "Не ўдалося захаваць рэцэпт.",
    "addRecipe.needAuth": "Для публікацыі рэцэпта неабходна ўвайсці ў акаўнт.",

    "recipe.privateTitle": "Гэта прыватны рэцэпт",
    "recipe.privateText": "Доступ да гэтага рэцэпта ёсць толькі ў яго аўтара і запрошаных карыстальнікаў.",
    "recipe.noDesc": "Апісанне адсутнічае",
    "recipe.imgAlt": "Выява рэцэпта",
    "recipe.authorRecipesHint": "Паглядзець апублікаваныя рэцэпты аўтара",
    "recipe.publishedAt": "Апублікавана: {date} а {time}",
    "recipe.privateBadge": "🔒 Прыватны рэцэпт",
    "recipe.noIngredients": "Інгрэдыенты не ўказаны",
    "recipe.favAdd": "❤️ Дадаць у выбранае",
    "recipe.favRemove": "💔 Прыбраць з выбранага",
    "recipe.copyBtn": "➕ Дадаць у Мае рэцэпты",
    "recipe.copyErr": "Памылка {status}: не ўдалося дадаць у Мае рэцэпты",
    "recipe.editBtn": "✏️ Змяніць рэцэпт",
    "recipe.delBtn": "🗑 Выдаліць рэцэпт",
    "recipe.delConfirm": "Выдаліць гэты рэцэпт незваротна?",
    "recipe.delErr": "Памылка пры выдаленні рэцэпта",
    "recipe.accessTitle": "👥 Доступ па email",
    "recipe.accessHint": "Укажыце адзін або некалькі email праз коску:",
    "recipe.accessOpen": "Адкрыць",
    "recipe.accessEmpty": "Доступ нікому не выдадзены",
    "recipe.accessRevoke": "Адклікаць доступ",
    "recipe.accessNeedEmail": "Увядзіце хаця б адзін email.",
    "recipe.accessErr": "Памылка выдачы доступу.",
    "recipe.accessGranted": "Адкрыта: {list}",
    "recipe.accessNotFound": "Не знойдзены: {list}",
    "recipe.accessDone": "Гатова",

    "chat.open": "Адкрыць чат",
    "chat.close": "Закрыць чат",
    "chat.tabSupport": "💬 Падтрымка",
    "chat.tabBroadcast": "📢 Рассылка ўсім",
    "chat.subheader": "Чат са службай падтрымкі",
    "chat.title": "Служба падтрымкі",
    "chat.connecting": "Падключэнне...",
    "chat.online": "У сетцы",
    "chat.offline": "Не ў сетцы",
    "chat.connError": "Памылка сувязі",
    "chat.today": "Сёння",
    "chat.now": "Зараз",
    "chat.info": "Інфа",
    "chat.broadcastAuthor": "📢 Групавая рассылка",
    "chat.broadcastIntro": "Напішыце аб'яву — яе ўбачаць усе карыстальнікі, якія зараз анлайн.",
    "chat.staffIntro": "Тут адлюстроўваюцца звароты карыстальнікаў. Націсніце «↩ Адказаць» пад паведамленнем, каб адказаць канкрэтнаму карыстальніку.",
    "chat.guestIntro": "Добры дзень! Задайце ваша пытанне — нават калі вы не ўвайшлі ў акаўнт, мы дапаможам разабрацца.",
    "chat.reply": "↩ Адказаць",
    "chat.replyCancel": "Адмяніць адказ",
    "chat.replyLabel": "Адказ карыстальніку {name} (#{id})",
    "chat.phBroadcast": "Тэкст рассылкі ўсім анлайн-карыстальнікам...",
    "chat.phReply": "Адказ для {name} (#{id})...",
    "chat.phStaffIdle": "Націсніце «Адказаць» на звароце...",
    "chat.phQuestion": "Напішыце ваша пытанне...",
    "chat.send": "Адправіць",
    "chat.appealAuthor": "📩 Зварот у падтрымку",
    "chat.replyAuthor": "🎧 Служба падтрымкі",
    "chat.system": "Сістэма",
    "chat.reconnecting": "Няма злучэння з серверам. Спрабуем перападключыцца...",
    "chat.hint": "Падказка",
    "chat.needReplyTarget": "Спачатку націсніце «↩ Адказаць» пад зваротам карыстальніка (або ўвядзіце: !reply ID тэкст).",
    "chat.toUser": "Вы → {name} (#{id})",

    "recipeChat.title": "Каментарыі",
    "recipeChat.subtitle": "Гатуем разам: задавайце пытанні і дзяліцеся парадамі",
    "recipeChat.empty": "Пакуль няма каментарыяў. Задайце першае пытанне па рэцэпце!",
    "recipeChat.ph": "Напісаць каментарый...",
    "recipeChat.submit": "Адправіць",
    "recipeChat.guestNotice": "Пакідаць каментарыі могуць толькі зарэгістраваныя карыстальнікі.",
    "recipeChat.login": "Увайсці",

    "admin.role1": "Госць",
    "admin.role2": "Карыстальнік",
    "admin.role3": "Адміністратар",
    "admin.roleFallback": "Роля {id}",
    "admin.statsUsers": "Карыстальнікаў",
    "admin.statsRecipes": "Рэцэптаў",
    "admin.statsFavs": "У выбраным (усяго)",
    "admin.statsErr": "Не ўдалося загрузіць статыстыку.",
    "admin.noUsers": "Карыстальнікаў няма.",
    "admin.blocked": "Заблакаваны",
    "admin.active": "Актыўны",
    "admin.notAccepted": "Не прыняты",
    "admin.unblock": "Разблакаваць",
    "admin.block": "Заблакаваць",
    "admin.changeRole": "Змяніць ролю",
    "admin.statusErr": "Не ўдалося змяніць статус",
    "admin.userUpdated": "Карыстальнік абноўлены: {state}",
    "admin.stateBlocked": "заблакаваны",
    "admin.stateUnblocked": "разблакаваны",
    "admin.rolePrompt": "Новая роля (1 — Госць, 2 — Карыстальнік, 3 — Адміністратар):",
    "admin.roleErr": "Не ўдалося змяніць ролю",
    "admin.roleUpdated": "Роля карыстальніка абноўлена",
    "admin.onlyAdmin": "Доступ толькі для адміністратара.",
    "admin.usersErr": "Не ўдалося загрузіць карыстальнікаў.",
  },

  en: {
    "common.user": "User",
    "common.ingredient": "Ingredient",
    "common.profile": "Profile",
    "common.guest": "Guest",
    "common.you": "You",
    "common.category": "Category",
    "common.noCategory": "Uncategorized",
    "common.min": "min",
    "common.kcal": "kcal",
    "common.error": "Error",
    "common.message": "Message",
    "common.close": "Close",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.loading": "Loading...",
    "common.networkError": "Failed to connect to the server.",
    "common.siteTitle": "Recipe Box",

    "header.login": "Sign in",
    "header.contactsTitle": "Contact us",
    "header.contactsText": "Have questions, ideas, or need help with the site? Email us at:",
    "header.copyEmail": "📋 Copy email",
    "header.emailCopied": "✓ Email copied!",
    "header.copyPrompt": "Copy email address:",
    "header.writeEmail": "Send email",
    "header.privacyTitle": "Privacy Policy",
    "header.termsTitle": "Terms of Use",
    "header.legalOk": "Got it",

    "card.sharedBadge": " · 📩 Shared with me",
    "card.privateBadge": " · 🔒 Private",
    "card.favAdd": "Add to favorites",
    "card.favRemove": "Remove from favorites",

    "home.title": "Recipe Box — Home",

    "catalog.emptyTitle": "Nothing found{query}",
    "catalog.emptyQuery": " for \"{q}\"",
    "catalog.emptyHint": "Try changing your search query, date, author, or resetting the filters.",
    "catalog.resetFilters": "Reset filters",
    "catalog.loadError": "Failed to load recipes. Please refresh the page.",
    "catalog.summarySearch": "For \"{q}\": ",
    "catalog.summaryFound": "{searchPart}Found {total} {word} · page {page} of {totalPages}",
    "catalog.filtersEmpty": "No filters selected.",
    "catalog.filtersCount": "Selected filters: {count}.",

    "categories.empty": "No categories yet.",
    "categories.loadError": "Failed to load categories.",

    "auth.loginTitle": "Welcome back!",
    "auth.registerTitle": "Create account",
    "auth.loginSubtitle": "Sign in to save your favorite recipes and manage dietary restrictions.",
    "auth.registerSubtitle": "Sign up to save your favorite recipes.",
    "auth.loginSubmit": "Sign in",
    "auth.registerSubmit": "Sign up",
    "auth.noAccount": "Don't have an account? ",
    "auth.hasAccount": "Already have an account? ",
    "auth.switchRegister": "Sign up",
    "auth.switchLogin": "Sign in",
    "auth.fillEmailPassword": "Enter your email and password.",
    "auth.invalidEmail": "Enter a valid email address.",
    "auth.enterUsername": "Enter a username.",
    "auth.forgotNoEmail": "Enter your email address to reset your password.",
    "auth.forgotBadEmail": "Enter a valid email address.",
    "auth.sending": "Sending request...",
    "auth.forgotSent": "If this email is registered, a password reset link has been sent. Check your inbox.",
    "auth.backendCheck": "Could not reach the server. Make sure the backend is running.",
    "auth.unknownError": "An unknown error occurred.",
    "auth.acceptRules": "Please confirm that you agree to the Terms of Use and Privacy Policy.",
    "auth.acceptRulesFail": "Failed to accept terms",
    "auth.badCreds": "Invalid email or password.",
    "auth.rulesNeeded": "To sign in, confirm that you agree to the Terms of Use and Privacy Policy. Check the box and click Sign in again.",
    "auth.forbidden": "Access denied. Your account may be blocked.",
    "auth.validation422": "Please check the fields. The server rejected the input.",
    "auth.registerSuccess": "Registration successful! You can now sign in.",
    "auth.noToken": "Server did not return an auth token.",
    "auth.corsError": "Could not connect to the server. Check API URL and CORS settings.",

    "reset.noToken": "Password reset link is invalid: token is missing.",
    "reset.minLen": "Password must be at least 6 characters long.",
    "reset.mismatch": "Passwords do not match.",
    "reset.saving": "Saving new password...",
    "reset.success": "Password changed successfully. You can now sign in with your new password. Redirecting…",

    "verify.noToken": "Error: token not found in the link.",
    "verify.success": "Email verified successfully! You can now sign in.",
    "verify.fail": "Verification failed.",

    "profile.allergen.gluten": "Gluten-free",
    "profile.allergen.lactose": "Lactose-free",
    "profile.allergen.nuts": "Nut-free",
    "profile.allergen.eggs": "Egg-free",
    "profile.allergen.less_sugar": "Less sugar",
    "profile.noLimits": "No restrictions selected",
    "profile.notAuth": "You are not signed in",
    "profile.avatarUpdated": "Avatar updated successfully!",
    "profile.avatarError": "Error uploading avatar",
    "profile.deleteTitle": "Delete account",
    "profile.deleteText": "Your account will be permanently deleted. Are you sure you want to delete it?",
    "profile.deleting": "Deleting...",
    "profile.deleteFail": "Failed to delete account.",
    "profile.needLogin": "You must be signed in.",
    "profile.nameMin": "Name must be at least 2 characters long.",
    "profile.saveFail": "Failed to save changes.",
    "profile.saved": "Changes saved!",
    "profile.enterNewEmail": "Enter a new email.",
    "profile.emailChanged": "Email updated! Check the server console for the confirmation link.",
    "profile.emailFail": "Failed to change email.",
    "profile.userNotFound": "User not found",
    "profile.authorPrefix": "Author profile: {name}",
    "profile.authorDocTitle": "{name} — Published recipes",
    "profile.enterCurrPass": "Enter your current password.",
    "profile.passSame": "New password must differ from the current one.",
    "profile.savingShort": "Saving...",
    "profile.passFail": "Failed to change password.",
    "profile.passChanged": "Password changed successfully!",
    "profile.favEmpty": "Your favorites list is empty. Click the heart on a recipe in the catalog.",
    "profile.favNeedLogin": "Sign in to view your favorites.",
    "profile.favLoadErr": "Failed to load favorites.",
    "profile.myEmpty": "You have no private recipes yet.",
    "profile.pubEmpty": "No published recipes in the catalog yet.",
    "profile.recipesLoadErr": "Failed to load recipes.",
    "profile.needLoginRecipes": "Sign in to view your recipes.",
    "profile.needLoginPub": "Sign in to view published recipes.",
    "profile.headingFav": "Favorite recipes",
    "profile.headingMy": "My recipes (private and shared with me)",
    "profile.headingPub": "Published recipes",

    "addRecipe.step": "Step {n}",
    "addRecipe.stepWord": "Step",
    "addRecipe.delStep": "Remove step",
    "addRecipe.stepPh": "Describe this cooking step...",
    "addRecipe.stepPhoto": "📷 Step photo",
    "addRecipe.stepPhotoClear": "✕ Remove photo",
    "addRecipe.stepPreviewAlt": "Step preview",
    "addRecipe.ingPh": "Ingredient (e.g. Potato)",
    "addRecipe.qtyPh": "Qty",
    "addRecipe.unitPh": "Unit",
    "addRecipe.unitDefault": "g",
    "addRecipe.allergen": "Allergen",
    "addRecipe.chooseCat": "Select category",
    "addRecipe.loadEditErr": "Failed to load recipe for editing.",
    "addRecipe.editTitle": "Edit recipe",
    "addRecipe.saveChanges": "Save changes",
    "addRecipe.editDocTitle": "Editing: {title} — Recipe Box",
    "addRecipe.loadDataErr": "Failed to load recipe data.",
    "addRecipe.uploadErr": "Failed to upload image",
    "addRecipe.ingCreateErr": "Failed to create ingredient \"{name}\"",
    "addRecipe.needAuthPublish": "Sign in before publishing a recipe.",
    "addRecipe.fillTitleTime": "Please enter a title and a valid cooking time.",
    "addRecipe.saving": "Saving recipe...",
    "addRecipe.needIngAmount": "Specify the amount for ingredient \"{name}\".",
    "addRecipe.updatedRedirect": "Changes saved! Redirecting...",
    "addRecipe.createdRedirect": "Recipe published! Redirecting...",
    "addRecipe.saveErr": "Failed to save recipe.",
    "addRecipe.needAuth": "You must sign in to publish a recipe.",

    "recipe.privateTitle": "This is a private recipe",
    "recipe.privateText": "Only the author and invited users have access to this recipe.",
    "recipe.noDesc": "No description provided",
    "recipe.imgAlt": "Recipe image",
    "recipe.authorRecipesHint": "View author's published recipes",
    "recipe.publishedAt": "Published: {date} at {time}",
    "recipe.privateBadge": "🔒 Private recipe",
    "recipe.noIngredients": "No ingredients specified",
    "recipe.favAdd": "❤️ Add to favorites",
    "recipe.favRemove": "💔 Remove from favorites",
    "recipe.copyBtn": "➕ Add to My recipes",
    "recipe.copyErr": "Error {status}: failed to add to My recipes",
    "recipe.editBtn": "✏️ Edit recipe",
    "recipe.delBtn": "🗑 Delete recipe",
    "recipe.delConfirm": "Permanently delete this recipe?",
    "recipe.delErr": "Error deleting recipe",
    "recipe.accessTitle": "👥 Access by email",
    "recipe.accessHint": "Enter one or more emails separated by commas:",
    "recipe.accessOpen": "Grant",
    "recipe.accessEmpty": "Access has not been granted to anyone",
    "recipe.accessRevoke": "Revoke access",
    "recipe.accessNeedEmail": "Enter at least one email.",
    "recipe.accessErr": "Failed to grant access.",
    "recipe.accessGranted": "Granted: {list}",
    "recipe.accessNotFound": "Not found: {list}",
    "recipe.accessDone": "Done",

    "chat.open": "Open chat",
    "chat.close": "Close chat",
    "chat.tabSupport": "💬 Support",
    "chat.tabBroadcast": "📢 Broadcast",
    "chat.subheader": "Support chat",
    "chat.title": "Support",
    "chat.connecting": "Connecting...",
    "chat.online": "Online",
    "chat.offline": "Offline",
    "chat.connError": "Connection error",
    "chat.today": "Today",
    "chat.now": "Now",
    "chat.info": "Info",
    "chat.broadcastAuthor": "📢 Group broadcast",
    "chat.broadcastIntro": "Write an announcement — all currently online users will see it.",
    "chat.staffIntro": "User support requests appear here. Click «↩ Reply» below a message to answer a specific user.",
    "chat.guestIntro": "Hello! Ask your question — even if you are not signed in, we will help you.",
    "chat.reply": "↩ Reply",
    "chat.replyCancel": "Cancel reply",
    "chat.replyLabel": "Replying to {name} (#{id})",
    "chat.phBroadcast": "Broadcast message to all online users...",
    "chat.phReply": "Reply to {name} (#{id})...",
    "chat.phStaffIdle": "Click «Reply» on a support request...",
    "chat.phQuestion": "Write your question...",
    "chat.send": "Send",
    "chat.appealAuthor": "📩 Support request",
    "chat.replyAuthor": "🎧 Support team",
    "chat.system": "System",
    "chat.reconnecting": "No server connection. Attempting to reconnect...",
    "chat.hint": "Tip",
    "chat.needReplyTarget": "Click «↩ Reply» under a user's request first (or type: !reply ID text).",
    "chat.toUser": "You → {name} (#{id})",

    "recipeChat.title": "Comments",
    "recipeChat.subtitle": "Cook together: ask questions and share tips",
    "recipeChat.empty": "No comments yet. Be the first to ask about this recipe!",
    "recipeChat.ph": "Write a comment...",
    "recipeChat.submit": "Send",
    "recipeChat.guestNotice": "Only registered users can post comments.",
    "recipeChat.login": "Sign in",

    "admin.role1": "Guest",
    "admin.role2": "User",
    "admin.role3": "Administrator",
    "admin.roleFallback": "Role {id}",
    "admin.statsUsers": "Users",
    "admin.statsRecipes": "Recipes",
    "admin.statsFavs": "Favorites (total)",
    "admin.statsErr": "Failed to load statistics.",
    "admin.noUsers": "No users found.",
    "admin.blocked": "Blocked",
    "admin.active": "Active",
    "admin.notAccepted": "Not accepted",
    "admin.unblock": "Unblock",
    "admin.block": "Block",
    "admin.changeRole": "Change role",
    "admin.statusErr": "Failed to update status",
    "admin.userUpdated": "User updated: {state}",
    "admin.stateBlocked": "blocked",
    "admin.stateUnblocked": "unblocked",
    "admin.rolePrompt": "New role (1 — Guest, 2 — User, 3 — Administrator):",
    "admin.roleErr": "Failed to change role",
    "admin.roleUpdated": "User role updated",
    "admin.onlyAdmin": "Administrator access only.",
    "admin.usersErr": "Failed to load users.",
  },
};

// Автоматический словарь статических HTML-строк (ключ — нормализованный русский оригинал)
const STATIC_TEXT_MAP = {
  "Сборник рецептов": { be: "Зборнік рэцэптаў", en: "Recipe Box" },
  "Сборник рецептов — Главная": { be: "Зборнік рэцэптаў — Галоўная", en: "Recipe Box — Home" },
  "Каталог рецептов — Сборник рецептов": { be: "Каталог рэцэптаў — Зборнік рэцэптаў", en: "Recipe Catalog — Recipe Box" },
  "Категории блюд — Сборник рецептов": { be: "Катэгорыі страў — Зборнік рэцэптаў", en: "Dish Categories — Recipe Box" },
  "Вход и регистрация — Сборник рецептов": { be: "Уваход і рэгістрацыя — Зборнік рэцэптаў", en: "Sign In & Sign Up — Recipe Box" },
  "Личный профиль — Сборник рецептов": { be: "Асабісты профіль — Зборнік рэцэптаў", en: "Profile — Recipe Box" },
  "Добавить рецепт — Сборник рецептов": { be: "Дадаць рэцэпт — Зборнік рэцэптаў", en: "Add Recipe — Recipe Box" },
  "Админ-панель — Сборник рецептов": { be: "Адмін-панэль — Зборнік рэцэптаў", en: "Admin Panel — Recipe Box" },
  "Сброс пароля — Сборник рецептов": { be: "Скід пароля — Зборнік рэцэптаў", en: "Reset Password — Recipe Box" },
  "Подтверждение Email — Сборник рецептов": { be: "Пацвярджэнне Email — Зборнік рэцэптаў", en: "Email Verification — Recipe Box" },

  "Главная": { be: "Галоўная", en: "Home" },
  "Каталог": { be: "Каталог", en: "Catalog" },
  "Категории": { be: "Катэгорыі", en: "Categories" },
  "Админ-панель": { be: "Адмін-панэль", en: "Admin Panel" },
  "Войти": { be: "Увайсці", en: "Sign in" },
  "Пользователь": { be: "Карыстальнік", en: "User" },
  "Профиль": { be: "Профіль", en: "Profile" },
  "Найти рецепт...": { be: "Знайсці рэцэпт...", en: "Find a recipe..." },
  "Поиск рецептов": { be: "Пошук рэцэптаў", en: "Search recipes" },
  "Аватар": { be: "Аватар", en: "Avatar" },

  "Ваш надёжный кулинарный путеводитель. Тысячи проверенных домашних и изысканных рецептов с подробными шагами.": {
    be: "Ваш надзейны кулінарны даведнік. Тысячы правераных хатніх і вытанчаных рэцэптаў з падрабязнымі крокамі.",
    en: "Your trusted culinary guide. Thousands of tested homemade and gourmet recipes with step-by-step instructions.",
  },
  "Разделы": { be: "Раздзелы", en: "Sections" },
  "Каталог рецептов": { be: "Каталог рэцэптаў", en: "Recipe catalog" },
  "Популярное": { be: "Папулярнае", en: "Popular" },
  "Категории блюд": { be: "Катэгорыі страў", en: "Dish categories" },
  "Полезное": { be: "Карыснае", en: "Useful" },
  "Контакты": { be: "Кантакты", en: "Contacts" },
  "© 2026 Сборник Рецептов. Создано с любовью и теплом": {
    be: "© 2026 Зборнік Рэцэптаў. Створана з любоўю і цяплом",
    en: "© 2026 Recipe Box. Made with love and warmth",
  },
  "© 2026 Сборник рецептов. Создано с любовью и теплом": {
    be: "© 2026 Зборнік рэцэптаў. Створана з любоўю і цяплом",
    en: "© 2026 Recipe Box. Made with love and warmth",
  },
  "Политика конфиденциальности": { be: "Палітыка прыватнасці", en: "Privacy Policy" },
  "Пользовательское соглашение": { be: "Карыстальніцкае пагадненне", en: "Terms of Use" },

  // index.html
  "Кулинарное вдохновение каждый день": { be: "Кулінарнае натхненне кожны дзень", en: "Culinary inspiration every day" },
  "Найдите идеальный рецепт для любого повода": { be: "Знайдзіце ідэальны рэцэпт для любой нагоды", en: "Find the perfect recipe for any occasion" },
  "Тысячи домашних рецептов с подробными пошаговыми инструкциями и расчетом калорийности.": {
    be: "Тысячы хатніх рэцэптаў з падрабязнымі пакрокавымі інструкцыямі і разлікам каларыйнасці.",
    en: "Thousands of homemade recipes with detailed step-by-step instructions and calorie counts.",
  },
  "Введите блюдо (например, борщ)": { be: "Увядзіце страву (напрыклад, боршч)", en: "Enter a dish (e.g. borscht)" },
  "Найти": { be: "Знайсці", en: "Search" },
  "Популярные запросы:": { be: "Папулярныя запыты:", en: "Popular searches:" },
  "Сырники": { be: "Сырнікі", en: "Syrniki" },
  "Борщ": { be: "Боршч", en: "Borscht" },
  "Паста": { be: "Паста", en: "Pasta" },
  "Популярные категории": { be: "Папулярныя катэгорыі", en: "Popular categories" },
  "Выбирайте блюда по настроению и времени суток": { be: "Выбірайце стравы па настроі і часе сутак", en: "Choose dishes by mood and time of day" },
  "Все категории →": { be: "Усе катэгорыі →", en: "All categories →" },
  "Рецепты недели": { be: "Рэцэпты тыдня", en: "Recipes of the week" },
  "Популярные и проверенные рецепты, которые чаще всего готовят наши пользователи": {
    be: "Папулярныя і правераныя рэцэпты, якія часцей за ўсё гатуюць нашы карыстальнікі",
    en: "Popular and proven recipes cooked most often by our community",
  },
  "Все рецепты →": { be: "Усе рэцэпты →", en: "All recipes →" },

  // catalog.html
  "Найдите блюдо по вкусу, времени, автору, дате и вашим ограничениям.": {
    be: "Знайдзіце страву па гусце, часе, аўтару, даце і вашых абмежаваннях.",
    en: "Find a dish by taste, cooking time, author, date, and dietary restrictions.",
  },
  "Название, описание, ингредиент или шаг": {
    be: "Назва, апісанне, інгрэдыент або крок",
    en: "Title, description, ingredient, or step",
  },
  "Например, борщ или киноа": { be: "Напрыклад, боршч або кіноа", en: "For example, borscht or quinoa" },
  "Найти рецепты": { be: "Знайсці рэцэпты", en: "Find recipes" },
  "Фильтры": { be: "Фільтры", en: "Filters" },
  "Сбросить": { be: "Скінуць", en: "Reset" },
  "Категория": { be: "Катэгорыя", en: "Category" },
  "Автор": { be: "Аўтар", en: "Author" },
  "Имя или ID автора": { be: "Імя або ID аўтара", en: "Author name or ID" },
  "Фильтр по автору": { be: "Фільтр па аўтару", en: "Filter by author" },
  "Дата публикации": { be: "Дата публікацыі", en: "Publication date" },
  "От:": { be: "Ад:", en: "From:" },
  "До:": { be: "Да:", en: "To:" },
  "Дата публикации с": { be: "Дата публікацыі з", en: "Publication date from" },
  "Дата публикации по": { be: "Дата публікацыі па", en: "Publication date to" },
  "Время приготовления": { be: "Час гатавання", en: "Cooking time" },
  "До 30 минут": { be: "Да 30 хвілін", en: "Up to 30 min" },
  "30-60 минут": { be: "30-60 хвілін", en: "30-60 min" },
  "Более 60 минут": { be: "Больш за 60 хвілін", en: "Over 60 min" },
  "Исключить аллергены": { be: "Выключыць алергены", en: "Exclude allergens" },
  "Глютен": { be: "Глютэн", en: "Gluten" },
  "Лактоза": { be: "Лактоза", en: "Lactose" },
  "Орехи": { be: "Арэхі", en: "Nuts" },
  "Яйца": { be: "Яйкі", en: "Eggs" },
  "Сортировка": { be: "Сартаванне", en: "Sort by" },
  "Сортировка рецептов": { be: "Сартаванне рэцэптаў", en: "Sort recipes" },
  "По популярности": { be: "Па папулярнасці", en: "Most popular" },
  "Сначала новые": { be: "Спачатку новыя", en: "Newest first" },
  "Сначала старые": { be: "Спачатку старыя", en: "Oldest first" },
  "По времени приготовления": { be: "Па часе гатавання", en: "Cooking time" },
  "По названию (А–Я)": { be: "Па назве (А–Я)", en: "By title (A–Z)" },
  "Фильтры не выбраны.": { be: "Фільтры не выбраны.", en: "No filters selected." },
  "Найденные рецепты": { be: "Знойдзеныя рэцэпты", en: "Found recipes" },
  "Совет по поиску": { be: "Парада па пошуку", en: "Search tip" },
  "Вы можете сохранять понравившиеся блюда в избранное нажатием на сердечко или комбинировать фильтры для точного подбора меню.": {
    be: "Вы можаце захоўваць упадабаныя стравы ў выбранае націскам на сэрцайка або камбінаваць фільтры для дакладнага падбору меню.",
    en: "Save favorite dishes by clicking the heart icon or combine filters to tailor your menu.",
  },
  "Страницы каталога": { be: "Старонкі каталога", en: "Catalog pages" },

  // login.html & reset-password.html
  "Вход": { be: "Уваход", en: "Sign in" },
  "Регистрация": { be: "Рэгістрацыя", en: "Sign up" },
  "С возвращением!": { be: "З вяртаннем!", en: "Welcome back!" },
  "Войдите, чтобы сохранять любимые рецепты и учитывать свои ограничения.": {
    be: "Увайдзіце, каб захоўваць любімыя рэцэпты і ўлічваць свае абмежаванні.",
    en: "Sign in to save your favorite recipes and manage dietary restrictions.",
  },
  "Имя пользователя": { be: "Імя карыстальніка", en: "Username" },
  "Введите имя пользователя": { be: "Увядзіце імя карыстальніка", en: "Enter username" },
  "Электронная почта": { be: "Электронная пошта", en: "Email" },
  "Введите электронную почту": { be: "Увядзіце электронную пошту", en: "Enter email" },
  "Пароль": { be: "Пароль", en: "Password" },
  "Введите пароль": { be: "Увядзіце пароль", en: "Enter password" },
  "Забыли пароль?": { be: "Забыліся пароль?", en: "Forgot password?" },
  "Я прочитал(а) и согласен(на) с": { be: "Я прачытаў(ла) і згодзен(на) з", en: "I have read and agree to the" },
  "Пользовательским соглашением": { be: "Карыстальніцкім пагадненнем", en: "Terms of Use" },
  "и": { be: "і", en: "and" },
  "Политикой конфиденциальности": { be: "Палітыкай прыватнасці", en: "Privacy Policy" },
  "Войти в аккаунт": { be: "Увайсці ў акаўнт", en: "Sign in" },
  "Нет аккаунта?": { be: "Няма акаўнта?", en: "Don't have an account?" },
  "Зарегистрироваться": { be: "Зарэгістравацца", en: "Sign up" },
  "Продолжая, вы соглашаетесь с условиями сервиса и обработкой персональных данных.": {
    be: "Працягваючы, вы згаджаецеся з умовамі сэрвісу і апрацоўкай персанальных дадзеных.",
    en: "By continuing, you agree to our Terms of Use and Privacy Policy.",
  },
  "Новый пароль": { be: "Новы пароль", en: "New password" },
  "Введите новый пароль для вашего аккаунта.": {
    be: "Увядзіце новы пароль для вашага акаўнта.",
    en: "Enter a new password for your account.",
  },
  "Введите новый пароль": { be: "Увядзіце новы пароль", en: "Enter new password" },
  "Подтвердите пароль": { be: "Пацвердзіце пароль", en: "Confirm password" },
  "Повторите пароль": { be: "Паўтарыце пароль", en: "Repeat password" },
  "Сохранить новый пароль": { be: "Захаваць новы пароль", en: "Save new password" },
  "Вернуться ко входу": { be: "Вярнуцца да ўваходу", en: "Back to sign in" },

  // profile.html
  "Личный профиль": { be: "Асабісты профіль", en: "My Profile" },
  "Аватар пользователя": { be: "Аватар карыстальніка", en: "User avatar" },
  "Загрузить аватарку": { be: "Загрузіць аватарку", en: "Upload avatar" },
  "Изменить аватарку": { be: "Змяніць аватарку", en: "Change avatar" },
  "Выйти из аккаунта": { be: "Выйсці з акаўнта", en: "Sign out" },
  "Удалить аккаунт": { be: "Выдаліць акаўнт", en: "Delete account" },
  "Мои ограничения": { be: "Мае абмежаванні", en: "My restrictions" },
  "Ограничения не выбраны": { be: "Абмежаванні не выбраны", en: "No restrictions selected" },
  "Здесь показаны сохранённые данные. Изменить ограничения можно в форме справа.": {
    be: "Тут паказаны захаваныя дадзеныя. Змяніць абмежаванні можна ў форме справа.",
    en: "Saved preferences are shown here. You can edit them in the form on the right.",
  },
  "Редактировать профиль": { be: "Рэдагаваць профіль", en: "Edit profile" },
  "Обновите личные данные и пищевые ограничения.": {
    be: "Абнавіце асабістыя дадзеныя і харчовыя абмежаванні.",
    en: "Update your personal details and dietary restrictions.",
  },
  "Изменения не сохранены": { be: "Змены не захаваны", en: "Changes not saved" },
  "Проверьте корректность данных и попробуйте ещё раз.": {
    be: "Праверце карэктнасць дадзеных і паспрабуйце яшчэ раз.",
    en: "Check your input and try again.",
  },
  "Ваше имя": { be: "Ваша імя", en: "Your name" },
  "Для смены email используйте блок «Смена Email» ниже": {
    be: "Для змены email выкарыстоўвайце блок «Змена Email» ніжэй",
    en: "Use the «Change Email» section below to update your email",
  },
  "Эти продукты будут сохранены в вашем профиле.": {
    be: "Гэтыя прадукты будуць захаваны ў вашым профілі.",
    en: "These preferences will be saved to your profile.",
  },
  "Меньше сахара": { be: "Менш цукру", en: "Less sugar" },
  "Сохранить изменения": { be: "Захаваць змены", en: "Save changes" },
  "Отмена": { be: "Адмена", en: "Cancel" },
  "Смена Email": { be: "Змена Email", en: "Change Email" },
  "Новый Email": { be: "Новы Email", en: "New Email" },
  "Сменить": { be: "Змяніць", en: "Update" },
  "Смена пароля": { be: "Змена пароля", en: "Change password" },
  "Текущий пароль": { be: "Бягучы пароль", en: "Current password" },
  "Введите текущий пароль": { be: "Увядзіце бягучы пароль", en: "Enter current password" },
  "Минимум 6 символов": { be: "Мінімум 6 сімвалаў", en: "At least 6 characters" },
  "Подтвердите новый пароль": { be: "Пацвердзіце новы пароль", en: "Confirm new password" },
  "Повторите новый пароль": { be: "Паўтарыце новы пароль", en: "Repeat new password" },
  "Сменить пароль": { be: "Змяніць пароль", en: "Change password" },
  "Избранное": { be: "Выбранае", en: "Favorites" },
  "Мои рецепты": { be: "Мае рэцэпты", en: "My recipes" },
  "Опубликованные": { be: "Апублікаваныя", en: "Published" },
  "+ Добавить рецепт": { be: "+ Дадаць рэцэпт", en: "+ Add recipe" },
  "Любимые рецепты": { be: "Любімыя рэцэпты", en: "Favorite recipes" },

  // recipe.html
  "Автор рецепта": { be: "Аўтар рэцэпта", en: "Recipe author" },
  "Изображение рецепта": { be: "Выява рэцэпта", en: "Recipe image" },
  "Приготовление по шагам": { be: "Прыгатаванне па кроках", en: "Step-by-step preparation" },
  "Ингредиенты": { be: "Інгрэдыенты", en: "Ingredients" },
  "❤️ Добавить в избранное": { be: "❤️ Дадаць у выбранае", en: "❤️ Add to favorites" },

  // add-recipe.html
  "Добавление рецепта": { be: "Даданне рэцэпта", en: "Add recipe" },
  "Название рецепта *": { be: "Назва рэцэпта *", en: "Recipe title *" },
  "Например: Борщ классический": { be: "Напрыклад: Боршч класічны", en: "e.g. Classic Borscht" },
  "Краткое описание": { be: "Кароткае апісанне", en: "Short description" },
  "Расскажите о вашем блюде...": { be: "Раскажыце пра вашу страву...", en: "Tell us about your dish..." },
  "Время (мин) *": { be: "Час (хв) *", en: "Time (min) *" },
  "Порции": { be: "Порцыі", en: "Servings" },
  "Калории (ккал)": { be: "Калорыі (ккал)", en: "Calories (kcal)" },
  "Загрузка категорий...": { be: "Загрузка катэгорый...", en: "Loading categories..." },
  "Фото блюда (JPG, PNG, WebP)": { be: "Фота стравы (JPG, PNG, WebP)", en: "Dish photo (JPG, PNG, WebP)" },
  "📷 Выбрать фото": { be: "📷 Выбраць фота", en: "📷 Choose photo" },
  "Превью фото": { be: "Прэв'ю фота", en: "Photo preview" },
  "Выбранное фото. Нажмите «Выбрать фото», чтобы заменить.": {
    be: "Выбранае фота. Націсніце «Выбраць фота», каб замяніць.",
    en: "Selected photo. Click «Choose photo» to replace.",
  },
  "+ Добавить ингредиент": { be: "+ Дадаць інгрэдыент", en: "+ Add ingredient" },
  "Шаги приготовления": { be: "Крокі гатавання", en: "Cooking steps" },
  "+ Добавить шаг": { be: "+ Дадаць крок", en: "+ Add step" },
  "🔒 Сделать рецепт приватным (виден только мне в «Моих рецептах», без комментариев)": {
    be: "🔒 Зрабіць рэцэпт прыватным (бачны толькі мне ў «Маіх рэцэптах», без каментарыяў)",
    en: "🔒 Make recipe private (visible only to me in «My recipes», no comments)",
  },
  "Опубликовать рецепт": { be: "Апублікаваць рэцэпт", en: "Publish recipe" },

  // admin.html
  "Управление пользователями и статистика платформы.": {
    be: "Кіраванне карыстальнікамі і статыстыка платформы.",
    en: "User management and platform statistics.",
  },
  "Статистика": { be: "Статыстыка", en: "Statistics" },
  "Пользователи": { be: "Карыстальнікі", en: "Users" },
  "ID": { be: "ID", en: "ID" },
  "Email": { be: "Email", en: "Email" },
  "Имя": { be: "Імя", en: "Name" },
  "Роль": { be: "Роля", en: "Role" },
  "Статус": { be: "Статус", en: "Status" },
  "Правила": { be: "Правілы", en: "Terms" },
  "Действия": { be: "Дзеянні", en: "Actions" },
  "Загрузка...": { be: "Загрузка...", en: "Loading..." },

  // verify-email.html
  "Подтверждение Email": { be: "Пацвярджэнне Email", en: "Email Verification" },
  "Проверяем токен...": { be: "Правяраем токен...", en: "Verifying token..." },
  "На главную": { be: "На галоўную", en: "Go to home" },

  // Модалка истории версий
  "История изменений": { be: "Гісторыя змен", en: "Change history" },
  "Закрыть": { be: "Закрыць", en: "Close" },
  "Восстановить": { be: "Аднавіць", en: "Restore" },
  "Сохранить к себе": { be: "Захаваць сабе", en: "Save to my recipes" },
  "👁 Просмотр": { be: "👁 Прагляд", en: "👁 View" },
  "← Назад к списку": { be: "← Назад да спісу", en: "← Back to list" },
  "Загрузка версии…": { be: "Загрузка версіі…", en: "Loading version…" },
  "Отличия от текущей версии:": { be: "Адрозненні ад бягучай версіі:", en: "Differences from current version:" },
  "Отличий от текущей версии нет.": { be: "Адрозненняў ад бягучай версіі няма.", en: "No differences from current version." },
  "Ингредиенты не указаны": { be: "Інгрэдыенты не ўказаны", en: "No ingredients specified" },
  "Шаги не указаны": { be: "Крокі не ўказаны", en: "No steps specified" },
  "Фото отсутствует": { be: "Фота адсутнічае", en: "No photo" },
  "Без названия": { be: "Без назвы", en: "Untitled" },
  "Описание отсутствует": { be: "Апісанне адсутнічае", en: "No description" },"🔒 Приватный рецепт": { be: "🔒 Прыватны рэцэпт", en: "🔒 Private recipe" },
  "🌍 Публичный рецепт": { be: "🌍 Публічны рэцэпт", en: "🌍 Public recipe" },
  "Восстановить эту версию": { be: "Аднавіць гэтую версію", en: "Restore this version" },
};

let currentLang = loadInitialLang();
const listeners = new Set();
const originalTextMap = new WeakMap();
const originalAttrMap = new WeakMap();
let backendSynced = false;

function normalizeLang(lang) {
  if (!lang || typeof lang !== "string") return null;
  const code = lang.trim().toLowerCase().split("-")[0].split("_")[0];
  return SUPPORTED_LANGS.includes(code) ? code : null;
}

function readCookieLang() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
  return match ? normalizeLang(decodeURIComponent(match[1])) : null;
}

function loadInitialLang() {
  try {
    const stored = typeof localStorage !== "undefined" ? normalizeLang(localStorage.getItem(STORAGE_KEY)) : null;
    if (stored) return stored;
    const cookieLang = readCookieLang();
    if (cookieLang) return cookieLang;
  } catch {}
  return DEFAULT_LANG;
}

export function getLang() {
  return currentLang;
}

export function getDateLocale() {
  if (currentLang === "be") return "be-BY";
  if (currentLang === "en") return "en-US";
  return "ru-RU";
}

export function t(key, vars = {}) {
  const dict = DICT[currentLang] || DICT[DEFAULT_LANG];
  let str = dict[key] ?? DICT[DEFAULT_LANG][key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v ?? ""));
  }
  return str;
}

export function pluralLang(n, forms) {
  if (currentLang === "en") {
    return n === 1 ? forms.enOne : forms.enMany;
  }
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms.one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms.few;
  return forms.many;
}

function translateStaticText(ruText) {
  if (!ruText) return null;
  if (currentLang === "ru") return ruText;
  const entry = STATIC_TEXT_MAP[ruText];
  return entry ? entry[currentLang] : null;
}

export function applyTranslations(root = typeof document !== "undefined" ? document : null) {
  if (!root || typeof document === "undefined") return;

  document.documentElement.lang = currentLang;

  // Перевод <title>
  if (root === document && document.title) {
    if (!originalAttrMap.has(document.documentElement)) {
      originalAttrMap.set(document.documentElement, {});
    }
    const docAttrs = originalAttrMap.get(document.documentElement);
    if (!docAttrs.title) docAttrs.title = document.title;
    const translatedTitle = translateStaticText(docAttrs.title);
    if (translatedTitle) document.title = translatedTitle;
  }

  // Перевод data-i18n и текстовых узлов
  const startNode = root === document ? document.body : root;
  if (!startNode) return;

  startNode.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  startNode.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });

  startNode.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
  });

  const walker = document.createTreeWalker(startNode, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent) continue;
    if (
      parent.closest("script, style, code, pre, textarea, .lang-switcher") ||
      parent.hasAttribute("data-i18n")
    ) {
      continue;
    }

    if (!originalTextMap.has(node)) {
      const raw = node.nodeValue || "";
      const norm = raw.replace(/\s+/g, " ").trim();
      if (!norm) continue;
      const lead = raw.match(/^\s*/)?.[0] || "";
      const trail = raw.match(/\s*$/)?.[0] || "";
      originalTextMap.set(node, { norm, lead, trail });
    }

    const saved = originalTextMap.get(node);
    const translated = translateStaticText(saved.norm);
    if (translated !== null) {
      const nextValue = `${saved.lead}${translated}${saved.trail}`;
      if (node.nodeValue !== nextValue) {
        node.nodeValue = nextValue;
      }
    }
  }

  // Перевод атрибутов (placeholder, aria-label, title, alt)
  const ATTRS = ["placeholder", "aria-label", "title", "alt"];
  startNode.querySelectorAll("[placeholder], [aria-label], [title], [alt]").forEach((el) => {
    if (el.closest(".lang-switcher")) return;
    if (!originalAttrMap.has(el)) originalAttrMap.set(el, {});
    const savedAttrs = originalAttrMap.get(el);

    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      if (el.hasAttribute(`data-i18n-${attr}`)) continue;
      if (savedAttrs[attr] === undefined) {
        savedAttrs[attr] = el.getAttribute(attr);
      }
      const orig = (savedAttrs[attr] || "").replace(/\s+/g, " ").trim();
      const translated = translateStaticText(orig);
      if (translated !== null && el.getAttribute(attr) !== translated) {
        el.setAttribute(attr, translated);
      }
    }
  });
}

function updateSwitcherButtons() {
  if (typeof document === "undefined") return;
  document.querySelectorAll(".lang-switcher__btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("lang-switcher__btn--active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

export function onLanguageChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function applyAndNotify() {
  applyTranslations();
  updateSwitcherButtons();
  listeners.forEach((cb) => {
    try {
      cb(currentLang);
    } catch (e) {
      console.error("i18n listener error:", e);
    }
  });
}

export async function setLang(lang, { syncBackend = true } = {}) {
  const normalized = normalizeLang(lang);
  if (!normalized) return currentLang;

  const changed = normalized !== currentLang;
  currentLang = normalized;

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, normalized);
    }
  } catch {}

  if (changed) {
    applyAndNotify();
  } else {
    updateSwitcherButtons();
  }

  if (syncBackend && typeof fetch === "function") {
    try {
      await fetch(`${resolveApiUrl()}/language`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ lang: normalized }),
      });
    } catch (err) {
      console.warn("Не удалось сохранить язык в cookie на бэкенде:", err);
    }
  }

  return currentLang;
}

export async function initI18n() {
  applyAndNotify();

  if (backendSynced || typeof fetch !== "function") return currentLang;
  backendSynced = true;

  try {
    const res = await fetch(`${resolveApiUrl()}/language`, {
      credentials: "include",
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (res.ok) {
      const data = await res.json();
      const serverLang = normalizeLang(data.lang);
      const hasStored = typeof localStorage !== "undefined" && Boolean(localStorage.getItem(STORAGE_KEY));
      const cookieLang = readCookieLang();

      // Приоритет: cookie бэкенда (если она установлена или клиент ещё не выбирал локально)
      if (serverLang && (cookieLang || !hasStored) && serverLang !== currentLang) {
        currentLang = serverLang;
        try {
          localStorage.setItem(STORAGE_KEY, serverLang);
        } catch {}
        applyAndNotify();
      }
    }
  } catch {
    // Работаем на локальном/дефолтном языке при недоступности сервера
  }

  return currentLang;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      const next = normalizeLang(e.newValue);
      if (next && next !== currentLang) {
        currentLang = next;
        applyAndNotify();
      }
    }
  });
}

const CATEGORY_TRANSLATIONS = {
  "Завтраки": { be: "Сняданкі", en: "Breakfasts" },
  "Обеды":    { be: "Абеды",   en: "Lunches" },
  "Супы":     { be: "Супы",    en: "Soups" },
  "Десерты":  { be: "Дэсерты", en: "Desserts" },
  "Салаты":   { be: "Салаты",  en: "Salads" },
  "Выпечка":  { be: "Выпечка", en: "Bakery" },
};

const CATEGORY_DESC_TRANSLATIONS = {
  "Утренняя еда":           { be: "Ранішняя ежа",        en: "Morning food" },
  "Дневная еда":            { be: "Дзённая ежа",         en: "Daytime food" },
  "Первые блюда":           { be: "Першыя стравы",       en: "First courses" },
  "Сладкое":                { be: "Салодкае",            en: "Sweets" },
  "Холодные закуски":       { be: "Халодныя закускі",    en: "Cold appetizers" },
  "Хлебобулочные изделия":  { be: "Хлебабулачныя вырабы", en: "Bakery products" },
};

export function translateCategoryName(name) {
  if (!name) return name;
  if (currentLang === "ru") return name;
  const entry = CATEGORY_TRANSLATIONS[name.trim()];
  return entry ? entry[currentLang] : name;
}

export function translateCategoryDescription(desc) {
  if (!desc) return desc;
  if (currentLang === "ru") return desc;
  const entry = CATEGORY_DESC_TRANSLATIONS[desc.trim()];
  return entry ? entry[currentLang] : desc;
}