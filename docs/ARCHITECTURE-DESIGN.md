# Winror — архитектурный дизайн (Workstream A)

**Статус:** Предложено, design-only. Не является разрешением на изменение runtime и не описывает реализованное состояние как гарантию. Основано на ADR-0010 и текущем `develop`; конкретные ссылки на файлы даны как evidence, а не как контракт API.

**Связанные документы:** [ARCHITECTURE.md](ARCHITECTURE.md), [MODULE-MAP.md](MODULE-MAP.md), [BUILD.md](BUILD.md), [TESTING.md](TESTING.md), [SECURITY.md](SECURITY.md), [ADR-0010](adr/ADR-0010.md).

## 1. Цель и границы

Цель — зафиксировать целевую архитектуру Winror: границы модулей, их контракты, startup-lock, ключи/схемы хранения, offline-first, `file://`, разрешения захвата, fail-closed и lifecycle guards. Документ даёт общий язык для последующих задач и критерии ревью, в первую очередь для #36.

Вне scope: реализация компактного runtime (#36), ручные правки `index.html`, изменение ключей/схем хранения, breaking contracts, изменение `src/`, `scripts/`, CI и прав доступа. Любое изменение runtime требует отдельного ADR, плана совместимости и отката.

## 2. Текущее состояние (evidence)

- Один автономный `index.html`, открываемый по `file://`; собирается из `src/` командой `node scripts/build.cjs` (BUILD.md).
- 23 классических скрипта (48 блоков в `src/blocks.json`, 15 ресурсов в `src/assets.json`); порядок блоков и атрибуты значимы, код расширяет ранее объявленные функции (MODULE-MAP.md).
- Ядро разделено на `src/core/*`: `legacy-runtime.js`, `legacy-apps.js`, `legacy-tail.js`, `window-manager.js`, `storage.js`, `startup-lock.js`, `startup-dom.js`, `startup-browser.js`.
- Приложения — `src/apps/*` (filesystem, personal, search, capture, modem-network, online-apps, video, icons, bios, power-boot и др.), сюжет — `src/story/*`, стили — `src/styles/*`.
- Сборщик добавляет в конец `index.html` startup-контроллеры (`startup-lock`, `startup-dom`, `startup-browser`) и помечает runtime-скрипты как `application/x-winror` с `data-winror-order`; `#winror-startup-status` и `inert` на `#monitor` присутствуют в артефакте.
- `winrorStartupController`, `winrorStartupDOM`, `winrorCanPersist`, `winrorPersistentStorage`, `winrorGuardTransaction`, `winrorWriteTransaction` — текущие точки контракта; их наличие в артефакте подтверждено, но реальное поведение BFCache и перезапуска процесса не подтверждено вручную (TESTING.md).

## 3. Целевые границы модулей

| Слой | Модули | Ответственность | Владеет |
| --- | --- | --- | --- |
| Ядро исполнения | `startup-lock`, `startup-dom`, `startup-browser`, `window-manager`, `storage` | Порядок активации, эксклюзивная блокировка, `winrorCanPersist`, транзакции, warning-баннер | startup-контракт, storage facade |
| Оболочка | DOM shell, desktop, menu, taskbar, BIOS, power/restart, wallpaper | Визуальные состояния, lifecycle-события, перезапуск | `#monitor`, `#desk`, `#menu`, `#winror-startup-status` |
| Домены | filesystem, personal, story, search, capture, modem-network, online-apps, video, icons, profile-sync | Данные и UI домена, доменные состояния | свои ключи, DOM-события, объекты `window.*` |
| Данные | localStorage + IndexedDB | Персистентность | ключи и схемы (не меняются этим документом) |

Правила границ:
- Домен не читает и не пишет чужие ключи напрямую; доступ — через объявленный контракт (функция/объект/событие).
- Общее состояние не дублируется между доменами; UI-состояние остаётся в оболочке.
- Общие функции (`win`, `openFile`, `boot`, `load21`, `store21`, `appIcon`) остаются глобальными до отдельного решения; порядок их расширения фиксируется `src/blocks.json`.
- Сетевые вызовы (`/api`) — только из доменов `modem-network`, `online-apps`, `profile-sync` при явном действии пользователя и доступном сервере.

## 4. Контракты ядра

### 4.1 Startup-lock и порядок активации
- Источник порядка — `src/blocks.json`; сборщик помечает runtime-скрипты `application/x-winror` и `data-winror-order`, startup-dom проверяет количество (23), порядок и отсутствие `src` до активации.
- Активация выполняется только внутри эксклюзивной блокировки `winror-runtime-v1` (`ifAvailable: true`).
- Fail-closed: `unsupported`, `denied`, `busy`, ошибка активации — runtime не стартует, `#monitor` остаётся `inert`, показывается статус. Блокировка не освобождается, пока документ может исполнять код.
- Ошибка уведомления не должна приводить к освобождению блокировки или частично активному документу.

### 4.2 Lifecycle guards
- `pagehide` с `persisted: true` → документ suspended: `winrorCanPersist()` возвращает `false`, `#monitor` inert, показывается сообщение о необходимости повторного запуска.
- `pageshow` с `persisted: true` → принудительный `location.reload()`, а не продолжение из BFCache.
- Запись/транзакции при suspended отклоняются (`Runtime persistence suspended`), а не выполняются «наполовину».
- Реальный BFCache и принудительное завершение процесса не подтверждены ручными проверками; синтетические события не заменяют проверку.

### 4.3 Storage facade
- Чтение: `load21(k, d)` с fallback на `d`; ошибка парсинга/типа добавляет ключ в `storageReadFailures21` и показывает warning.
- Запись: `store21(k, v)` / `winrorPersistentStorage`; при suspended/quota/denied возвращает `false` или бросает; ключ попадает в `storageWriteFailures21`, UI не сообщает ложный успех.
- IndexedDB: запись и удаление — только `winrorWriteTransaction`; upgrade — `winrorGuardTransaction`; чтение существующей базы — `winrorOpenExistingDatabase` (не создаёт пустую базу).
- Ключи и схемы остаются прежними: `archive98v10`, `winrorEndings16`, `winrorPersonal17`, `winrorFS98v1`, `myWinrorProfile`, настройки рабочего стола; IndexedDB `WinCapture98`/`videos`.

### 4.4 Capture permissions
- Запись доступна только при поддержке `getDisplayMedia`, `MediaRecorder`, `setCaptureHandleConfig`, `getCaptureHandle` и `crypto.randomUUID`; иначе CAP-105 до запроса разрешения, picker не открывается.
- Записывается только явно выбранная вкладка Winror при подтверждённой идентичности (свежий случайный Capture Handle); отказ разрешения обрабатывается явно.
- Ограничения: 128 МиБ и 10 минут; tracks и object URL освобождаются при остановке/удалении/смене записи; пиковая память не измерена.
- Для opaque `file://` origin `permittedOrigins` — wildcard с краткоживущим маркером; это остаточный privacy trade-off (F-002), не гарантия изоляции.

### 4.5 Offline-first и file://
- `file://` — поддерживаемый режим; приложение не требует сервера.
- Относительные `/api`-вызовы допустимы только при доступном сервере и явном действии; при `file:` профильные операции сообщают, что онлайн-сервер не подключён.
- Никаких обязательных сетевых зависимостей, внешних CDN, удалённых скриптов и активного SVG.

## 5. Потоки данных и отказоустойчивость

1. Загрузка: `index.html` → startup-контроллеры → блокировка → активация 23 скриптов по порядку → `boot`/BIOS → рабочий стол.
2. Персистентность: домен → storage facade → localStorage/IndexedDB; отказ → warning-баннер и явное сообщение в UI, состояние не считается сохранённым.
3. Захват: выбор вкладки → проверка идентичности → запись с лимитами → `winrorWriteTransaction` → метаданные в памяти, Blob в IndexedDB.
4. Сеть: явное действие пользователя → `winrorNet.assertOnline()` → `/api`; ошибка → явное сообщение, без ложного успеха.
5. Перезапуск: power/restart → повторная загрузка; журнал финалов и сохранения сохраняются.

Инварианты отказа: fail-closed на старте, запрет записи при suspended, откат UI при отказе записи, отсутствие «частично активного» документа, явные error/empty/loading-состояния.

## 6. Проверка и критерии приёмки дизайна

- `node scripts/check-docs.cjs` — структура документации и реестра ADR.
- `node scripts/build.cjs --check` — сборка остаётся байт-идентичной (docs-only diff).
- Смысловое ревью архитектором и владельцами модулей; security review для затрагиваемых границ (storage, capture, network).
- Ручные проверки, которые дизайн не закрывает: реальный BFCache, перезапуск процесса, вторая вкладка, захват в отдельном профиле, пиковая память — остаются открытыми (TESTING.md, #7/#9/#10).

## 7. Открытые решения

1. Форма контрактов между доменами: остаётся ли всё на глобальных функциях или вводится явный реестр (`window.winrorContracts`) — решить в #36.
2. Судьба `permittedOrigins: ['*']` для `file://` — принять как остаточный риск или ужесточить (требует security review).
3. Гранулярность `src/blocks.json` после #36: один блок на домен или сохранение текущей разбивки.
4. Механизм версионирования схем хранения и миграций — отдельный ADR при первом изменении ключей.
5. Автоматическая проверка порядка активации в браузере (не только моки `tests/startup-dom.cjs`).

## 8. Совместимость и откат

Документ не меняет runtime, сборку, ключи и контракты; откат не требуется. При последующей реализации (#36) обязательны: отдельный ADR, план совместимости сохранений, проверка `file://`, порядок classic scripts, startup-lock, fail-closed и lifecycle guards, полный regression и ручные браузерные проверки.
