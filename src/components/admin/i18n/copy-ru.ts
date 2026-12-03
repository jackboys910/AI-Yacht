import type { AdminCopy } from "./copy-en";

/**
 * The same interface in Russian (ТЗ v4, §6).
 *
 * Typed as `AdminCopy`, which is the shape of the English file — so a key added
 * there and forgotten here fails to compile rather than silently falling back
 * to English at runtime.
 *
 * Russian needs number agreement where English does not, so a few of these are
 * functions with a `plural` helper rather than templates. That is also why the
 * two files are not generated from one another.
 */

/** "1 минуту", "2 минуты", "5 минут" — the three forms Russian needs. */
function plural(n: number, one: string, few: string, many: string): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  const mod10 = n % 10;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

const RU: AdminCopy = {
  shell: {
    documentTitle: "Админка — nazarov.net",
    panel: "Панель управления",
    menu: "Меню",
    interface: "Интерфейс",
    interfaceLanguage: "Язык панели",
    organizer: "Ваше приключение",
    organizerPanel: "Панель приключения",
    toSite: "Открыть сайт",
    signOut: "Выйти",
    comingSoon: (item: string) => `Раздел появится на пункте ${item} плана работ.`,
  },

  app: {
    loading: "Загрузка…",

    noAccess: (email: string) =>
      `Аккаунту ${email} здесь пока нечем управлять.`,
    noAccessHow:
      "Панель открывается двоим: владельцу сайта и тому, кто ведёт приключение. " +
      "Если приключение должно быть вашим, решает адрес, вписанный в него, — " +
      "проверьте, что вошли под тем же.",
    ownerHint: (uid: string) =>
      `Если это аккаунт владельца, его нужно добавить в список владельцев в ` +
      `базе: коллекция «owners», документ с идентификатором ${uid}.`,

    verifyTitle: "Остался один шаг: подтвердите адрес",
    verifySent: (email: string) =>
      `Письмо ушло на ${email}. Откройте его и перейдите по ссылке — это и ` +
      `доказывает, что адрес ваш, и больше ничего между вами и вашим ` +
      `приключением не стоит.`,
    verifySpam: "Письма нет через минуту-другую? Загляните в папку «Спам».",
    verifyDone: "Я подтвердил",
    verifyChecking: "Проверяем…",
    verifyNotYet:
      "Пока не подтверждено. Откройте письмо, перейдите по ссылке и нажмите " +
      "кнопку ещё раз.",
    verifyResend: "Прислать письмо ещё раз",
    verifyResent: "Отправили. Может идти до минуты.",

    unreachable: "Не удалось связаться с базой.",
    unreachableHow:
      "Проверьте интернет и обновите страницу. Если не помогает — возможно, " +
      "не опубликованы правила доступа Firestore.",
  },

  signIn: {
    subtitle: "Панель управления сайтом",
    email: "Почта",
    password: "Пароль",
    submit: "Войти",
    submitting: "Входим…",
    register: "Завести аккаунт",
    registering: "Создаём…",
    toRegister: "Ведёте приключение и аккаунта ещё нет?",
    toRegisterAction: "Завести",
    toSignIn: "Аккаунт уже есть?",
    toSignInAction: "Войти",
    registerSubtitle: "Для того, кто ведёт приключение",
    registerNote:
      "Берите тот адрес, на который предложили приключение. С другого получится " +
      "аккаунт и больше ничего — приключение привязано именно к адресу.",
    passwordHint: "Не меньше шести символов.",
    failed: {
      invalidEmail: "Неверный адрес почты.",
      invalidCredential: "Неверная почта или пароль.",
      disabled: "Этот аккаунт отключён.",
      tooManyAttempts:
        "Слишком много попыток входа. Подождите несколько минут и попробуйте снова.",
      offline: "Нет связи с сервером. Проверьте интернет.",
      emailTaken:
        "На этот адрес аккаунт уже заведён. Войдите в него или " +
        "воспользуйтесь восстановлением пароля.",
      weakPassword: "Такой пароль слишком короткий — нужно хотя бы шесть символов.",
      unknown: "Не удалось войти. Попробуйте ещё раз.",
    },
  },

  views: {
    trips: {
      label: "Приключения",
      description: "Создание, публикация, архив и рассылка анонсов.",
    },
    interests: {
      label: "Направления",
      description: "Вкладки Sailing, Snowboarding, Skydiving, Son и новые.",
    },
    people: {
      label: "Люди",
      description: "Справочник команды: фото, роль и описание на двух языках.",
    },
    suggestions: {
      label: "Идеи приключений",
      description: "Предложенные посетителями приключения: рассмотреть, одобрить, отклонить.",
    },
    applications: {
      label: "Заявки",
      description: "Заявки на участие в приключениях и заявки Solutions.",
    },
    subscribers: {
      label: "Подписчики",
      description: "Списки по направлениям и выгрузка в CSV.",
    },
    settings: {
      label: "Настройки",
      description: "Story, About, тексты Solutions, Calendly, пороги счётчиков.",
    },
  },

  rebuild: {
    unconfigured:
      "Автоматическое обновление сайта не настроено — у воркера нет токена GitHub.",
    updating: "Сайт обновляется…",
    updated: (ago: string) => (ago ? `Сайт обновлён ${ago}.` : "Сайт обновлён."),
    failed: (ago: string) =>
      ago
        ? `Последнее обновление сайта не удалось ${ago}.`
        : "Последнее обновление сайта не удалось.",
    button: "Обновить сайт",
    refused: "Сайт обновлялся только что — изменения уже на нём.",
    ago: (seconds: number) => {
      if (seconds < 90) return "только что";
      const minutes = Math.round(seconds / 60);
      if (minutes < 60) {
        return `${minutes} ${plural(minutes, "минуту", "минуты", "минут")} назад`;
      }
      const hours = Math.round(minutes / 60);
      if (hours < 24) return `${hours} ${plural(hours, "час", "часа", "часов")} назад`;
      const days = Math.round(hours / 24);
      return `${days} ${plural(days, "день", "дня", "дней")} назад`;
    },
  },

  field: {
    contentLanguage: "Язык содержимого",
    contentLanguageHint: "На каком языке вы сейчас заполняете текст ниже",
    hasGaps: "есть незаполненные поля",
    empty: "нет текста",
    fillOther: "— заполнить",
    fillOtherHint: "Переключить форму на этот язык и заполнить поле",
    lineCount: (count: number) => `${count} ${plural(count, "строка", "строки", "строк")}`,
    up: "Выше",
    down: "Ниже",
    remove: "Убрать",
    noMoreThan: (max: number) => `Больше ${max} добавить нельзя.`,
    addBlock: "+ Добавить блок",
    removeBlock: "Убрать блок",
    blockAbsent: "Блока нет — на странице приключения он не появится.",
    save: "Сохранить",
    saving: "Сохраняем…",
    cancel: "Отмена",
    delete: "Удалить",
    deleteConfirm: "Удалить?",
    deleteYes: "Да, удалить",
    deleteNo: "Нет",
    toList: "К списку",
  },

  image: {
    compressing: "Сжимаем…",
    uploading: "Загружаем…",
    replace: "Заменить фото",
    upload: "Загрузить фото",
    clear: "Убрать",
    showAddress: "указать адресом",
    hideAddress: "скрыть адрес",
    address: "Адрес картинки",
    addressHint:
      "Для картинок, которые уже лежат на сайте. Загруженные через кнопку " +
      "выше сюда подставляются сами.",
    uploadFailed: (detail: string) => `Не удалось загрузить: ${detail}`,
    measuring: "Определяем размер картинки…",
    stored: (size: string) =>
      `Загружено, ${size}. Хранится уменьшенная копия для карточек и телефонов.`,
    linked: (size: string) =>
      `Картинка с сайта, ${size}. Не загружалась в хранилище и не будет удалена.`,
    advice:
      "С телефона можно снять камерой или выбрать из галереи. Фото уменьшается " +
      "и сжимается перед загрузкой.",
  },

  trips: {
    loading: "Загружаем приключения…",
    notFound: "Приключение не найдено.",
    noInterests:
      "Сначала заведите хотя бы одно направление — приключение должно куда-то попасть.",
    toInterests: "К направлениям",
    create: "Новое приключение",
    none: "Приключений пока нет.",
    showing: (shown: number, total: number) => `Показано ${shown} из ${total}.`,
    untitled: "Без названия",
    noInterest: "направление не задано",
    filterStatus: "Статус",
    filterInterest: "Направление",
    statuses: {
      all: "Все",
      draft: "Черновики",
      published: "Опубликованные",
      past: "Прошедшие",
      archived: "Архив",
    },
    badges: {
      archived: "в архиве",
      past: "прошедшая",
      published: "опубликована",
      draft: "черновик",
      kidFriendly: "с детьми",
      hiddenInPast: "скрыта в прошедших",
      announced: "анонс разослан",
    },
    booking: {
      open: "набор открыт",
      fewSpots: "мест мало",
      soldOut: "мест нет",
      completed: "прошла",
    },
    edit: "Изменить",
    duplicate: "Дублировать",
    archive: "В архив",
    restore: "Вернуть",
    duplicated:
      "Копия создана как черновик. Фотографии у копии те же — файлы общие с оригиналом.",
    restoredLive: "Приключение вернулось на сайт.",
    restoredDraft: "Приключение вернулось в черновики.",
    archived: "Приключение убрано с сайта в архив.",
    delete: "Удалить",
    deleteConfirm: "Удалить насовсем?",
    deleted: "Приключение удалено. Его фотографии остались в хранилище.",
    emptyFilter: "По этому фильтру приключений нет.",
    showAll: "Показать все",
    mine: {
      label: "Ваше приключение",
      description: "Всё о приключении, которое вы ведёте.",
      none:
        "Пока пусто. Приключение появится, когда владелец впишет в него ваш адрес.",
      one: "Это ваше приключение. Меняйте, что нужно; публикует владелец.",
      several: (total: number) => `Ваших приключений: ${total}.`,
      cannotPublish:
        "Публикация, архив и перенос приключения в другое направление остаются за " +
        "владельцем — их запрещает база, а не только этот экран.",
    },
    loadFailed: (detail: string) => `Не удалось загрузить приключения: ${detail}`,
  },

  settings: {
    loading: "Читаем настройки…",
    loadFailed: (detail: string) => `Не удалось прочитать настройки: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,
    explain:
      "Всё, что сайт говорит помимо приключений. Пустое поле оставляет то, что написано сейчас, — оно ничего не стирает, поэтому сохранять с незаполненными полями безопасно.",
    save: "Сохранить настройки",
    saved: "Сохранено. На сайте появится после обновления.",
    emptyMeansDefault: "Пусто = оставить нынешний текст.",

    site: {
      title: "Сайт",
      subtitle: "Адреса и числа, которыми пользуются страницы и письма.",
    },
    postalAddress: "Почтовый адрес отправителя",
    postalAddressHint:
      "По американскому закону он обязателен в каждой рассылке, и без него анонс подписчикам не уйдёт. Улица, абонентский ящик или адрес регистрационного агента.",
    calendly: "Адрес Calendly",
    calendlyHint: "Куда записывает /solutions/. Пусто — остаётся нынешний.",
    channelId: "ID канала YouTube",
    channelIdHint:
      "Выглядит как UCxxxxxxxxxxxxxxxxxxxxxx. Из него берутся видео на главной и на Story. Плейлисты задаются у каждого направления, в разделе «Направления».",
    goingThreshold: "Показывать «едут» от",
    interestedThreshold: "Показывать «интересуются» от",
    thresholdHint:
      "Ниже этих чисел счётчики скрыты: «1 едет» отпугивает сильнее, чем пустое место.",

    home: {
      title: "Первый экран",
      subtitle: "Строка над буквой S и заголовок рядом с ней.",
    },
    homeFields: {
      communityA: "Первая половина строки",
      communityB: "Вторая половина, потише",
      free: "Плашка",
      noFees: "Мелкая строка рядом",
      titleA: "Заголовок, первая строка",
      titleB: "Заголовок, вторая строка (золотая)",
    },
    defaults: {
      communityA: "Сообщество,",
      communityB: "а не бизнес.",
      free: "Бесплатно. Навсегда.",
      noFees: "Без взносов · Без подписок · Без комиссий",
      titleA: "Плывём. Катаемся. Прыгаем.",
      titleB: "Открываем. Создаём. Вместе.",
    },

    about: {
      title: "About: начало и концовка",
      subtitle:
        "Середина этой страницы — концепция сообщества, и здесь она не правится: это документ, который согласуют целиком.",
    },
    aboutFields: {
      eyebrow: "Надзаголовок",
      title: "Заголовок начала",
      paragraphs: "Абзацы начала",
      paragraphsHint: "По абзацу в строке.",
      closingTitle: "Заголовок концовки",
      closingParagraphs: "Абзацы концовки",
      sign: "Подпись",
    },

    story: {
      title: "Story",
      subtitle: "Личная страница владельца: фотография, текст, ссылки.",
    },
    storyFields: {
      title: "Заголовок",
      text: "Текст",
      textHint: "Пустая строка начинает новый абзац.",
      photo: "Фотография",
      links: "Ссылки",
      linksHint: "Instagram, Facebook, YouTube — всё, чему место на этой странице.",
      addLink: "Добавить ссылку",
      link: "Ссылка",
      linkLabel: "Название",
      linkUrl: "Адрес",
    },

    solutions: {
      title: "Solutions",
      subtitle: "Первый экран страницы услуг и то, что на ней.",
    },
    solutionsFields: {
      heroTitle: "Заголовок",
      heroSubtitle: "Подзаголовок",
      services: "Услуги",
      addService: "Добавить услугу",
      service: "Услуга",
      serviceTitle: "Название",
      serviceText: "Что это",
      projects: "Наши работы",
      projectsHint:
        "Карточки на странице услуг, в этом порядке. Пока здесь пусто, страница показывает nazarov.net и ctmass.com.",
      projectsEmpty: "Проектов пока нет.",
      addProject: "Добавить проект",
      project: "Проект",
      projectTitle: "Название",
      projectText: "Одна строка о проекте",
      projectUrl: "Адрес",
      projectUrlHint: "Куда ведёт карточка, например https://ctmass.com.",
      projectShot: "Скриншот",
      process: "Как работаем",
      processHint: "По шагу в строке.",
    },
  },
  subscriberList: {
    loading: "Читаем список…",
    loadFailed: (detail: string) => `Не удалось прочитать подписчиков: ${detail}`,
    none: "Пока никто не подписался.",
    count: (total: number, active: number) =>
      total === active
        ? `Подписчиков: ${total}.`
        : `Адресов: ${total}, из них подписаны ${active}.`,
    showing: (shown: number, total: number) => `Показано ${shown} из ${total}.`,
    byDirection: "По направлениям",
    filterDirection: "Направление",
    filterState: "Кого показывать",
    states: {
      all: "Всех",
      active: "Подписанных",
      unsubscribed: "Отписавшихся",
      viaInterested: "Пришедших с «Мне интересно»",
    },
    search: "Поиск по адресу",
    searchPlaceholder: "часть почты",
    emptyFilter: "С такими фильтрами никого нет.",
    showAll: "Показать всех",
    download: "Выгрузить CSV",
    downloadHint:
      "Открывается в Excel и в Google Таблицах. Файл следует языку панели: по-английски колонки разделяет запятая, по-русски — точка с запятой, именно этого ждёт соответствующий Excel.",
    columns: {
      email: "Почта",
      directions: "Направления",
      language: "Язык",
      source: "Откуда пришёл",
      viaInterested: "Через «Мне интересно»",
      unsubscribed: "Отписался",
      createdAt: "Подписался",
      updatedAt: "Последнее изменение",
    },
    yes: "да",
    no: "нет",
    badges: {
      viaInterested: "с приключения",
      unsubscribed: "отписался",
    },
    noDirections: "без направлений",
    remove: "Удалить",
    removeConfirm: "Удалить этот адрес насовсем?",
    removeHint:
      "Отписка — это ссылка в письме, и она оставляет запись. Это удаление адреса целиком — для того, кто именно об этом попросил.",
    removed: "Адрес удалён.",
    removeFailed: (detail: string) => `Не удалось удалить: ${detail}`,
  },
  tripForm: {
    edit: "Изменить приключение",
    create: "Новое приключение",
    live: "опубликована",
    contents: "Блоки",
    backup: "В прошлый раз это приключение осталось несохранённым.",
    backupRestore: "Восстановить",
    backupDiscard: "Не нужно",
    missing: "Не хватает для публикации",
    missingNone: "Всё обязательное заполнено — приключение можно публиковать.",
    worthFinishing: "Стоит доделать",
    saveChanges: "Сохранить изменения",
    saveDraft: "Сохранить черновик",
    publish: "Опубликовать",
    unpublish: "Снять с публикации",
    preview: "Предпросмотр",
    discard: "Отменить изменения",
    back: "Назад",
    deleteConfirm: "Удалить приключение?",
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,

    basics: { title: "Основное", subtitle: "Первый экран страницы приключения." },
    interest: "Направление",
    interestPlaceholder: "Выберите направление…",
    name: "Название приключения",
    startDate: "Дата начала",
    startDateHint: "В виде 2026-11-12.",
    endDate: "Дата окончания",
    endDateHint: "После неё приключение само уйдёт в «Past».",
    place: "Место",

    seats: {
      title: "Статус и места",
      subtitle: "Показывается на карточке и на странице приключения.",
    },
    bookingStatus: "Статус набора",
    bookingStatusHint:
      "После даты окончания статус сам станет «Completed», менять его вручную не нужно.",
    totalSeats: "Всего мест",
    seatsLeft: "Свободно мест",
    going: "Сколько человек едет",
    goingHint:
      "Если оставить пустым, считается как «всего мест» минус «свободно». Заполните, чтобы поставить своё число.",

    gallery: {
      title: "Фото первого экрана",
      subtitle:
        "Чтобы опубликовать, хватит одного фото; больше десяти не поместится. Последним слайдом обычно ставят карту. Обложка — то фото, которое видно в карточке приключения и в превью ссылки.",
    },
    galleryPhoto: (index: number) => `Фото ${index}`,
    galleryCover: (index: number) => `Фото ${index} · обложка`,
    galleryAdd: "Добавить фото",
    galleryEmpty: "Фотографий пока нет. Для публикации хватит одного, но чем больше, тем лучше первый экран.",
    photoAddress: "Адрес фото",
    photoAlt: "Описание для незрячих и для поиска",
    makeCover: "Сделать обложкой",

    price: { title: "Цена", subtitle: "Заголовок на сайте — «Price»." },
    priceAmount: "Сумма",
    priceAmountHint:
      "Обычный текст, а не число: «$3,500» и «3500 $» пишутся по-разному.",
    priceIncluded: "Что входит в цену",
    priceIncludedHint: "По одному пункту на строку.",
    priceNotIncluded: "Что не входит",

    placeBlock: {
      title: "Место",
      subtitle: "Заголовок на сайте — «The place». Два-четыре абзаца.",
    },
    placeParagraphs: "Описание места",
    placeParagraphsHint: "Пустые строки не нужны — каждый абзац на своей строке.",

    audience: {
      title: "Кому подходит",
      subtitle: "Заголовок на сайте — «Is this adventure for you?».",
    },
    audienceItems: "Пункты списка",
    note: "Примечание",

    whatYouGet: {
      title: "Что получишь",
      subtitle: "Заголовок на сайте — «What you get». От одной до шести карточек.",
    },
    howToPrepare: {
      title: "Подготовка",
      subtitle: "Заголовок на сайте — «How to prepare».",
    },
    card: (index: number) => `Карточка ${index}`,
    cardAdd: "Добавить карточку",
    cardsEmpty: "Карточек пока нет.",
    cardTitle: "Заголовок",
    cardText: "Текст",

    program: {
      title: "Программа по этапам",
      subtitle: "Заголовок на сайте — «Program».",
    },
    stage: (index: number) => `Этап ${index}`,
    stageAdd: "Добавить этап",
    stagesEmpty: "Этапов пока нет.",
    stageDuration: "Длительность",
    stagePlace: "Место",
    stageText: "Описание",
    programNote: "Примечание к программе",

    route: {
      title: "Маршрут по дням",
      subtitle: "Заголовок на сайте — «Day by day».",
    },
    routeIntro: "Вступление",
    day: (index: number) => `День ${index}`,
    dayAdd: "Добавить день",
    daysEmpty: "Дней пока нет.",
    dayDate: "Дата, как её показать",
    dayDateHint: "Обычный текст: по-английски и по-русски месяц пишется по-разному.",
    dayPlace: "Место",
    dayText: "Что в этот день",
    dayPhoto: "Фото дня",

    map: {
      title: "Карта",
      subtitle:
        "Заголовок на сайте — «Route map». Картинки маршрута и, если нужно, точка на карте.",
    },
    mapImage: (index: number) => `Картинка ${index}`,
    mapImageAdd: "Добавить картинку",
    mapImagesEmpty: "Картинок пока нет.",
    mapImageAddress: "Адрес картинки",
    mapCaption: "Подпись под картой",
    latitude: "Широта",
    longitude: "Долгота",

    media: {
      title: "Фото и видео",
      subtitle: "Заголовок на сайте — «Photos & videos».",
    },
    mediaPhotosEmpty: "Фотографий пока нет.",
    video: (index: number) => `Видео ${index}`,
    videoAdd: "Добавить видео",
    videosEmpty: "Ссылок на видео пока нет.",
    videoUrl: "Ссылка на YouTube",

    crew: {
      title: "Команда",
      subtitle:
        "Заголовок на сайте — «Your crew». Люди берутся из справочника, заново вводить их не нужно.",
    },
    crewNoDirectory:
      "Справочник пуст. Заведите людей в разделе «Люди» — потом их можно будет добавлять в любые приключения.",
    crewNobody: "Никто не добавлен.",
    crewAdd: "Добавить из справочника",
    crewChoose: "Выберите человека…",

    rules: {
      title: "Формат и правила",
      subtitle: "Заголовок на сайте — «Rules & safety».",
    },
    rulesTitle: "Заголовок",
    rulesText: "Текст",

    faq: {
      title: "Вопросы и ответы",
      subtitle: "Заголовок на сайте — «FAQ». Если пар нет, блок не появится.",
    },
    question: (index: number) => `Вопрос ${index}`,
    questionAdd: "Добавить вопрос",
    questionsEmpty: "Вопросов пока нет.",
    faqQuestion: "Вопрос",
    faqAnswer: "Ответ",

    flags: {
      title: "Отметки и адрес",
      subtitle: "Служебное — на странице приключения этого блока нет.",
    },
    slug: "Адрес страницы",
    kidFriendly: "С детьми можно (kid-friendly)",
    kidFriendlyHint:
      "Приключение получит значок «Kids welcome», в заявке появится поле про детей, и оно покажется во вкладке Son.",
    kidAgeFrom: "Возраст детей, от",
    kidAgeTo: "Возраст детей, до",
    organizer: "Почта организатора",
    organizerHint:
      "Кому, кроме вас, открыто это приключение. Подставляется само, если приключение " +
      "создана из идеи. После подтверждения адреса этот человек увидит в " +
      "панели только это приключение — и ничего больше.",
    fromIdea: "Создано из идеи, присланной через сайт.",
    invite: {
      title: "Письмо о панели",
      explain:
        "Человек не знает, что у сайта есть админка. Письмо объясняет, что это " +
        "такое, и ведёт по шагам: открыть /admin/, создать аккаунт на этот " +
        "адрес, подтвердить почту, войти.",
      language: "Язык письма",
      send: "Отправить письмо",
      resend: "Отправить ещё раз",
      sending: "Отправляю…",
      sent: (at: string) => `Письмо отправлено ${at}.`,
      already: (at: string) => `Письмо уже уходило ${at}.`,
      wentAt: (at: string) => `Письмо о панели отправлено ${at}.`,
      neverSent: "Письмо пока не отправлено.",
      saveFirst: "Сначала сохраните приключение: письмо — о существующем приключении.",
      needsEmail: "Сначала впишите почту организатора.",
      absent:
        "Письмо уходит только с живого сайта — здесь за панелью нет сервера.",
      unconfigured:
        "Отправка не настроена: у воркера нет ключа EmailJS для неё.",
      failed: "Письмо не ушло.",
    },
    announce: {
      title: "Анонс подписчикам",
      explain:
        "Письмо об этом приключении всем, кто подписан на его направление, каждому " +
        "на его языке. Фотография, название, даты, место и кнопка на страницу — " +
        "больше ничего.",
      recipients: (count: number) =>
        count === 1 ? "1 подписчик этого направления" : `подписчиков этого направления: ${count}`,
      byLocale: (en: number, ru: number) => `по-английски ${en}, по-русски ${ru}`,
      nobody: "На это направление ещё никто не подписан — писать некому.",
      preview: "Что придёт",
      previewEn: "По-английски",
      previewRu: "По-русски",
      send: "Разослать подписчикам",
      resume: (left: number) => `Продолжить — осталось ${left}`,
      sending: (done: number, total: number) => `Отправляем… ${done} из ${total}`,
      sentAt: (at: string) => `Анонс разослан ${at}.`,
      progress: (done: number, total: number) => `Написали ${done} из ${total}.`,
      failedSome: (count: number) =>
        count === 1
          ? "Одно письмо почтовый сервис не принял, адрес ниже."
          : `Писем, которые почтовый сервис не принял: ${count}. Адреса ниже.`,
      again: "Разослать ещё раз",
      againConfirm:
        "Этот анонс уже получили все. Отправить то же письмо всем во второй раз?",
      againYes: "Да, разослать заново",
      againNo: "Нет",
      restarted: "Начинаем заново — нажмите «Разослать подписчикам».",
      limit: (count: number, limit: number) =>
        `${count} писем из ${limit} в месяц по тарифу EmailJS, общему с ctmass.com. Остаток виден в личном кабинете EmailJS.`,
      overLimit:
        "Одна эта рассылка съедает почти весь месячный лимит, а он общий с ctmass.com. Перед отправкой посмотрите остаток в кабинете EmailJS.",
      saveFirst: "Сначала сохраните и опубликуйте приключение — анонс ведёт на страницу, которая есть.",
      draft: "Анонсировать можно только опубликованное приключение: письмо ведёт на его страницу.",
      noPostal:
        "Не заполнен почтовый адрес отправителя. По американскому закону он обязателен в каждой рассылке, поэтому отправить ничего нельзя, пока его нет (настройки, пункт 4.3 плана).",
      unconfigured: "Отправка не настроена: у воркера нет ключа EmailJS.",
      absent:
        "Рассылка возможна только с живого сайта — за этой панелью сервера нет.",
      failed: "Рассылка остановилась. Нажмите ещё раз, чтобы продолжить с того же места.",
      closingTab:
        "Не закрывайте страницу, пока идёт отправка. Если закрыть, рассылка остановится; ничего не потеряется и никому не напишут дважды — откройте приключение и продолжите.",
    },
    showInPast: "Показывать в прошедших",
    showInPastHint:
      "Выключено — после окончания приключение не появится в блоке «Past adventures» этой вкладки.",

    social: {
      title: "Для соцсетей",
      subtitle:
        "Заголовок и описание, которые видно при отправке ссылки в Facebook, Telegram и WhatsApp.",
    },
    socialTitle: "Заголовок превью",
    socialTitleHint: "Если оставить пустым, возьмём название приключения.",
    socialDescription: "Описание превью",
    socialDescriptionHint: "Если оставить пустым, возьмём подзаголовок.",

    bookingLabels: {
      open: "Open for booking — набор открыт",
      fewSpots: "Few spots left — мест мало",
      soldOut: "Sold out — мест нет",
      completed: "Completed — приключение прошло",
    },
  },

  preview: {
    banner: "Предпросмотр — так приключение увидят посетители.",
    draft: "Черновик, на сайте его ещё нет.",
    back: "Вернуться к форме",
  },

  interests: {
    loading: "Загружаем направления…",
    notFound: "Направление не найдено",
    create: "Новое направление",
    none: "Пока ни одного направления.",
    count: (total: number) =>
      `Направлений: ${total}. Порядок здесь — порядок в меню сайта.`,
    hidden: "скрыто с сайта",
    noPast: "без прошедших",
    inSuggestForm: "в форме идей",
    isOther: "категория «Другое»",
    collector: "собирает приключения с детьми",
    edit: "Изменить",
    editTitle: "Изменить направление",
    createTitle: "Новое направление",
    name: "Название вкладки",
    nameHint:
      "По §16 ТЗ вкладки названы по-английски в обеих языковых версиях — но русское поле есть, если захотите иначе.",
    slug: "Адрес вкладки",
    slugHint: (slug: string) =>
      `Страница будет доступна по адресу nazarov.net/${slug}/ и nazarov.net/ru/${slug}/`,
    caption: "Подпись под секцией на главной",
    description: "Описание вкладки",
    cover: "Обложка вкладки",
    order: "Порядок в меню",
    orderHint: "Меньше — левее в блоке «MY INTERESTS» и выше на главной.",
    playlist: "Плейлист YouTube",
    playlistHint: "Необязательно. Видео из этого плейлиста появятся на странице вкладки.",
    showPast: "Показывать прошедшие приключения",
    showPastHint:
      "Выключено — блока «Past adventures» на этой вкладке не будет совсем, даже если прошедшие приключения есть.",
    hide: "Скрыть вкладку с сайта",
    hideHint:
      "Вкладка пропадёт из меню и с главной, но приключения сохранятся и вернутся вместе с ней.",
    collects: "Собирать приключения с детьми из других вкладок",
    suggestable: "Предлагать в форме Suggest an Adventure",
    suggestableHint:
      "Не связано с видимостью вкладки. Направление может быть в форме идей " +
      "ещё до того, как в нём появится первое приключение, — пустая вкладка хуже, " +
      "чем её отсутствие.",
    suggestOther: "Это категория «Другое»",
    suggestOtherHint:
      "Кто её выберет, того попросят вписать свою категорию. Обычно такое " +
      "направление одно.",
    collectsHint:
      "Так устроена вкладка Son: в ней показываются все приключения с отметкой «kid-friendly». Это те же приключения, а не копии.",
    loadFailed: (detail: string) => `Не удалось загрузить направления: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,
    deleteFailed: (detail: string) => `Не удалось удалить: ${detail}`,
  },

  people: {
    loading: "Загружаем справочник…",
    notFound: "Человек не найден.",
    create: "Новый человек",
    none: "Пока никого. Людей из справочника можно добавлять в любые приключения, не вводя заново.",
    count: (total: number) =>
      `Людей: ${total}. Их можно добавлять в любые приключения, не вводя заново.`,
    unnamed: "Без имени",
    edit: "Изменить",
    editTitle: "Изменить человека",
    createTitle: "Новый человек",
    name: "Имя",
    role: "Роль",
    roleHint: "Как подписан человек в блоке «Your crew» на странице приключения.",
    bio: "Описание",
    photo: "Фото",
    loadFailed: (detail: string) => `Не удалось загрузить справочник: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,
    deleteFailed: (detail: string) => `Не удалось удалить: ${detail}`,
  },

suggestions: {
    loading: "Загружаем идеи…",
    none: "Идей пока нет. Они приходят из формы Suggest an Adventure на сайте.",
    count: (total: number, fresh: number) =>
      fresh > 0 ? `Идей: ${total}, из них ${fresh} непрочитанных.` : `Идей: ${total}.`,
    notFound: "Идея не найдена.",
    emptyFilter: "Идей с таким статусом нет.",
    showAll: "Показать все",
    untitled: "Идея без названия",
    noDirection: "направление не задано",
    filterStatus: "Статус",
    statuses: {
      all: "Все",
      new: "Новые",
      underReview: "На рассмотрении",
      needsInfo: "Нужны детали",
      approved: "Одобрено",
      published: "Опубликовано",
      declined: "Отклонено",
    },
    open: "Открыть",
    back: "К списку",
    received: (when: string) => `Пришло ${when}`,
    sentIn: (language: string) => `Заполнено на ${language} версии сайта`,
    languages: { en: "английской", ru: "русской" },

    idea: "Идея",
    author: "Кто прислал",
    category: "Категория",
    otherCategory: "Своя категория",
    description: "В чём идея",
    place: "Куда",
    when: "Когда",
    budget: "Бюджет на человека",
    groupSize: "Сколько человек",
    experienceLevel: "Уровень подготовки",
    levels: {
      beginner: "Начинающий",
      intermediate: "Средний",
      advanced: "Опытный",
      allLevels: "Любой",
    },
    name: "Имя",
    email: "Почта",
    links: "Ссылки на соцсети",
    experience: "Опыт организации",
    audience: "Кого хочет собрать",
    photoLinks: "Фото и примеры",
    onMap: "на карте",
    openPhoto: "Открыть файл",
    source: "Откуда отправлено",
    empty: "— не заполнено —",

    decision: "Что делать с этим приключением",
    saveStatus: "Поставить статус",
    status: "Статус",
    note: "Заметка для себя",
    noteHint: "Видите только вы. Автору она не уходит.",
    saveNote: "Сохранить заметку",
    noteSaved: "Заметка сохранена.",
    statusChanged: "Статус изменён.",

    approve: "Одобрить и создать приключение",
    createTripHint:
      "Создаст в разделе «Приключения» черновик с перенесёнными полями и фотографиями, " +
      "на том языке, на котором их написали, и напишет автору: идея принята, " +
      "остальное он заполняет в панели. Даты остаются за вами.",
    photosCarried: (count: number) =>
      `Фотографий перенесено: ${count}.`,
    inviteSent: (to: string) => `Автору написали на ${to}.`,
    inviteNotSent:
      "Письмо автору не ушло — отправьте его из приключения, в блоке «Организатор».",
    carryPhotos: "Перенести фотографии",
    carryPhotosHint:
      "Это приключение создано до того, как фотографии стали переноситься, и их у него нет. " +
      "Они встанут на первый экран, обложкой — первая.",
    noPhotosToCarry: "Переносить нечего: к идее не приложено загруженных фотографий.",
    creating: "Создаём…",
    openTrip: "Открыть приключение",
    alreadyCreated: "Приключение из этой идеи уже создано.",
    tripGone:
      "Приключение, созданное из этой идеи, удалили. Если одобрить снова, появится " +
      "новая — вместе с фотографиями.",
    created: "Черновик создан. Идея помечена как одобренная.",

    deleteIdea: "Удалить идею",
    deleteConfirm: "Удалить эту идею? Вернуть её будет нельзя.",

    loadFailed: (detail: string) => `Не удалось загрузить идеи: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,
    createFailed: (detail: string) => `Не удалось создать приключение: ${detail}`,
  },

  applications: {
    loading: "Загружаем заявки…",
    none: "Заявок пока нет.",
    noneHere: "Под этот фильтр заявок нет.",
    count: (total: number, fresh: number) =>
      fresh > 0
        ? `Заявок: ${total}, без решения ${fresh}`
        : `Заявок: ${total}`,
    filter: "Статус",
    byTrip: "Приключение",
    allTrips: "Все приключения",
    unknownTrip: "Приключения больше нет",
    noName: "Имя не указано",
    email: "Почта",
    contact: "Телефон / мессенджер",
    city: "Откуда",
    kids: "Дети",
    source: "Откуда пришли",
    why: "Почему это приключение",
    about: "Какой он попутчик",
    bring: "Что принесёт группе",
    accept: "Принять",
    decline: "Отклонить",
    undo: "Вернуть без решения",
    statuses: {
      all: "Все",
      new: "Без решения",
      accepted: "Приняты",
      declined: "Отклонены",
    },
    languages: { en: "английский", ru: "русский" },
    kinds: { trips: "Приключения", solutions: "Solutions" },
    loadFailed: (detail: string) => `Не удалось загрузить заявки: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить решение: ${detail}`,
  },

  inquiries: {
    loading: "Загружаем заявки…",
    none: "Заявок на проекты пока нет.",
    noneHere: "Под этот фильтр заявок нет.",
    count: (total: number, fresh: number) =>
      fresh > 0
        ? `Заявок: ${total}, не обработано ${fresh}`
        : `Заявок: ${total}`,
    filter: "Показать",
    states: { all: "Все", new: "Не обработаны", handled: "Обработаны" },
    noName: "Имя не указано",
    email: "Почта",
    phone: "Телефон",
    source: "Откуда пришли",
    message: "Что нужно",
    markHandled: "Отметить обработанной",
    undo: "Вернуть в работу",
    loadFailed: (detail: string) => `Не удалось загрузить заявки: ${detail}`,
    saveFailed: (detail: string) => `Не удалось сохранить: ${detail}`,
  },

  error: {
    permissionDenied:
      "база отказала в доступе — либо не опубликованы правила Firestore, либо " +
      "этот аккаунт не внесён в список владельцев.",
  },
};

export default RU;
