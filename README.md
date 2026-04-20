# GeneaBlog

GeneaBlog — статический сайт о генеалогии с несколькими страницами, клиентской логикой на TypeScript и локальным mock database.

## Как сейчас устроены данные

В проекте нет отдельного backend-сервера и настоящей серверной БД.

Сейчас схема такая:

1. `data/articles.json` хранит базовые статьи сайта.
2. `data/mock-db.json` хранит стартовые данные для mock database:
   пользователи, пользовательские статьи, лайки, комментарии и другую активность.
3. При открытии сайта `data/mock-db.json` один раз инициализирует `localStorage`.
4. После этого новые действия пользователя сохраняются уже в `localStorage` браузера:
   регистрация, созданные статьи, лайки, комментарии, сохранённые статьи, просмотры и фото профиля.
5. Админ-панель `admin.html` показывает именно текущее состояние этой локальной базы.

Важно: `data/mock-db.json` — это стартовый seed, а не файл, который автоматически переписывается из браузера после каждого действия. Для реальной записи обратно в JSON на диске нужен backend/API. Но для учебного проекта и проверки логики текущий вариант уже работает как локальная база данных в браузере.

## Доступ в админ-панель

Тестовый администратор создаётся из `data/mock-db.json`.

```text
email: admin@geneablog.ru
password: admin12345
```

После входа под этим аккаунтом становится доступна ссылка `Админ-панель` в навигации и страница `admin.html`.

## Структура проекта

### Корень проекта

- `index.html`
  Точка входа главной страницы.

- `articles.html`
  Точка входа страницы со списком статей и модальным окном статьи.

- `login.html`
  Точка входа страницы входа.

- `register.html`
  Точка входа страницы регистрации.

- `profile.html`
  Точка входа личного кабинета пользователя.

- `create-article.html`
  Точка входа страницы создания пользовательской статьи.

- `admin.html`
  Точка входа панели администратора для просмотра текущего состояния локальной базы.

- `serve.ps1`
  Локальный PowerShell-сервер для раздачи статических файлов проекта на `http://localhost:8091`.

- `README.md`
  Описание структуры, тестирования и проверки базы.

### Папка `data`

- `data/articles.json`
  Базовый каталог статей сайта. Эти статьи загружаются как основной контент.

- `data/mock-db.json`
  Стартовые данные mock database:
  пользователи, администратор, пользовательские статьи, лайки, комментарии, сохранения и просмотры.

### Папка `dist`

- `dist/main.js`
  Рабочий браузерный runtime, который реально подключается на страницах сайта.

Важно:
из-за того, что в окружении сейчас нет `npm` и `tsc`, именно `dist/main.js` является актуальным исполняемым JS-файлом для сайта.

### Папка `ts`

Это новая исходная структура TypeScript, разнесённая по ответственности.

- `ts/main.ts`
  Главная точка входа TypeScript-архитектуры.
  Запускает bootstrap приложения, инициализацию mock database и рендер нужной страницы.

- `ts/data.json`
  Старый вспомогательный файл из прежней структуры. Сейчас не является основным источником данных.

#### `ts/core`

- `ts/core/models.ts`
  Основные интерфейсы данных:
  `Article`, `UserArticle`, `User`, `UserComment`.

- `ts/core/constants.ts`
  Ключи `localStorage`, путь к mock database и email администратора.

- `ts/core/utils.ts`
  Общие утилиты, например безопасный `escapeHtml()` и выбор изображения для статьи.

- `ts/core/content.ts`
  Загрузка базовых статей из `data/articles.json`,
  работа с пользовательскими статьями в `localStorage`,
  сбор общего списка статей.

#### `ts/features`

- `ts/features/auth/auth.ts`
  Работа с пользователями:
  регистрация, вход, текущий пользователь, выход, определение администратора.

- `ts/features/articles/interactions.ts`
  Сохранения, лайки, комментарии, просмотры и счётчики активности.

- `ts/features/articles/catalog.ts`
  Отрисовка списка статей, поиск, работа модального окна статьи.

- `ts/features/profile/profile.ts`
  Личный кабинет, вкладки профиля, редактирование пользователя, фото профиля, список сохранённых и пользовательских статей.

- `ts/features/create-article/create-article.ts`
  Логика формы создания новой статьи.

- `ts/features/home/home.ts`
  Логика главной страницы:
  статистика, популярные статьи и случайный факт.

- `ts/features/admin/admin.ts`
  Логика панели администратора:
  сбор snapshot локальной базы,
  таблицы пользователей,
  пользовательские статьи,
  комментарии,
  лайки,
  сводка активности,
  экспорт JSON.

#### `ts/pages`

- `ts/pages/home-page.ts`
  Разметка и рендер главной страницы.

- `ts/pages/articles-page.ts`
  Разметка и рендер страницы статей.

- `ts/pages/login-page.ts`
  Разметка и рендер страницы входа.

- `ts/pages/register-page.ts`
  Разметка и рендер страницы регистрации.

- `ts/pages/profile-page.ts`
  Разметка и рендер страницы профиля.

- `ts/pages/create-article-page.ts`
  Разметка и рендер страницы создания статьи.

- `ts/pages/admin-page.ts`
  Разметка и рендер страницы админ-панели.

- `ts/pages/renderers.ts`
  Индекс-файл, который документирует page-слой.

#### `ts/app`

- `ts/app/navigation.ts`
  Управление навигацией:
  какие ссылки показывать обычному пользователю,
  гостю и администратору.

- `ts/app/mock-database.ts`
  Инициализация mock database из `data/mock-db.json`,
  а также аккуратный merge seed-данных в уже существующий `localStorage`.

### Папка `css`

- `css/style.css`
  Общий entry-файл стилей.
  Он не хранит всю стилизацию в одном месте, а подключает остальные CSS-файлы через `@import`.

#### `css/base`

- `css/base/reset.css`
  Базовые глобальные стили и reset.

- `css/base/layout.css`
  Общие контейнеры, секции и базовая раскладка.

- `css/base/responsive.css`
  Адаптивные правила для мобильных и планшетов.

#### `css/layout`

- `css/layout/header.css`
  Шапка сайта и навигация.

#### `css/features/home`

- `css/features/home/hero.css`
  Hero-блок на главной странице.

- `css/features/home/stats.css`
  Карточки статистики.

- `css/features/home/top-articles.css`
  Блок популярных статей.

- `css/features/home/fact.css`
  Блок случайного факта.

- `css/features/home/cards.css`
  Дополнительные карточки на главной.

- `css/features/home/extras.css`
  Прочие блоки главной страницы: категории, footer и связанные секции.

#### `css/features/articles`

- `css/features/articles/comments.css`
  Стили комментариев.

- `css/features/articles/modal.css`
  Стили полноэкранного модального окна статьи.

#### `css/features/auth`

- `css/features/auth/forms.css`
  Формы входа, регистрации и общие стили auth-экранов.

#### `css/features/profile`

- `css/features/profile/profile-base.css`
  Базовые стили профиля и фото пользователя.

- `css/features/profile/profile-sections.css`
  Вкладки профиля, сохранённые статьи и список пользовательских статей.

#### `css/features/admin`

- `css/features/admin/admin.css`
  Стили панели администратора:
  статистика, таблицы, карточки, JSON snapshot.

#### `css/pages`

- `css/pages/articles.css`
  Стили страницы списка статей.

### Папка `tests`

#### `tests/automated`

- `tests/automated/run-smoke.ps1`
  Автоматический smoke-тест.
  Проверяет доступность основных страниц, CSS, JS, `articles.json` и `mock-db.json`.

#### `tests/load`

- `tests/load/run-load.ps1`
  Нагрузочный тест.
  Делает параллельные запросы к ключевым страницам и ресурсам сайта.

#### `tests/user`

- `tests/user/UAT_CHECKLIST.md`
  Чек-лист ручного пользовательского тестирования.
  Включает сценарии по регистрации, статьям, лайкам, комментариям и админ-панели.

## Как запустить сайт

Все команды запускай из корня проекта `genea`.

### Локальный сервер

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

После запуска открой:

```text
http://localhost:8091
```

## Как запускать тесты

Важно:
не запускай smoke-тест и load-тест одновременно, потому что оба используют один и тот же локальный серверный порт.

### 1. Автоматический smoke-тест

Запуск с автоподнятием сервера:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1
```

Если сервер уже запущен вручную:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1 -UseExistingServer
```

Что проверяет:

- главная страница;
- `articles.html`;
- `login.html`;
- `register.html`;
- `profile.html`;
- `create-article.html`;
- `admin.html`;
- `css/style.css`;
- `dist/main.js`;
- `data/articles.json`;
- `data/mock-db.json`;
- наличие администратора `admin@geneablog.ru` в mock database.

### 2. Нагрузочный тест

Стандартный запуск:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1
```

Запуск с явными параметрами:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -Requests 200 -Workers 10
```

Запуск по уже работающему серверу:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -UseExistingServer -Requests 200 -Workers 10
```

По умолчанию load-тест ходит по:

- `/`
- `/articles.html`
- `/data/articles.json`
- `/dist/main.js`

Если нужно отдельно погонять админ-страницу и mock database под нагрузкой, можно передать пути вручную:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -Requests 40 -Workers 4 -Paths /,/articles.html,/admin.html,/data/articles.json,/data/mock-db.json,/dist/main.js
```

### 3. Ручное пользовательское тестирование

Открыть чек-лист:

```powershell
Get-Content .\tests\user\UAT_CHECKLIST.md -Encoding UTF8
```

После этого пройти сценарии вручную в браузере.

## Как проверить, что записи в базе корректны

В текущей архитектуре правильнее всего проверять это через админ-панель, потому что именно она показывает актуальное состояние локальной базы после всех действий пользователя.

### Сценарий проверки регистрации

1. Запусти сайт через `serve.ps1`.
2. Зарегистрируй нового пользователя через `register.html`.
3. Выйди из аккаунта.
4. Войди под администратором:

```text
email: admin@geneablog.ru
password: admin12345
```

5. Открой `http://localhost:8091/admin.html`.

Что должно быть видно:

- новый пользователь появился в таблице `Пользователи`;
- роль у него `user`;
- запись также видна в блоке `JSON snapshot базы`.

### Сценарий проверки пользовательской статьи

1. Войди под обычным пользователем.
2. Открой `create-article.html`.
3. Создай новую статью.
4. Перейди в `admin.html` под администратором.

Что должно быть видно:

- статья появилась в блоке `Пользовательские статьи`;
- в JSON snapshot она есть в массиве `userArticles`.

### Сценарий проверки лайка и комментария

1. Войди под обычным пользователем.
2. Открой любую статью.
3. Поставь лайк.
4. Оставь комментарий.
5. Вернись в `admin.html`.

Что должно быть видно:

- в верхней статистике увеличились счётчики;
- комментарий появился в секции `Комментарии`;
- лайк появился в секции `Лайки по статьям`;
- в JSON snapshot обновились поля `likes` и `comments`.

### Как получить JSON snapshot текущей базы

Через админ-панель:

1. Открой `admin.html`.
2. Нажми `Показать JSON` — увидишь текущее состояние базы прямо на странице.
3. Нажми `Скачать JSON` — получишь экспорт актуального snapshot.

### Как посмотреть стартовый seed базы

Если нужно проверить именно исходный mock JSON-файл:

```powershell
Get-Content .\data\mock-db.json -Encoding UTF8
```

Или через локальный сервер:

```powershell
Invoke-RestMethod http://localhost:8091/data/mock-db.json
```

## Что уже проверено

После добавления админ-панели были проверены:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -Requests 40 -Workers 4
Invoke-RestMethod http://localhost:8091/data/mock-db.json
```

Результат:

- smoke-тест проходит;
- нагрузочный тест проходит;
- `admin.html` доступен и включён в проверки;
- `mock-db.json` отдаётся локальным сервером;
- admin seed присутствует в данных;
- навигация показывает ссылку на админ-панель только администратору.
