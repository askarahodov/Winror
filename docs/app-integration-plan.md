# План интеграции Центра поддержки в develop (предложение)

Статус: **предложение / анализ**, не реализованная функция. Issue #31, workstream D (P2, write scope `app-integration-plan`). Claim: `ses_d3e2afd6bffepkNxN6esfTdUj6`, base `develop` (`d770634368fdacff0431f1c954c72cc8c66939d9`), ветка `analysis/31-app-integration-plan`.

Документ фиксирует факты по Issue #31 и PR #32 на 29.12.2026 и предлагает порядок интеграции. Он не является claim на запись кода, не ретаргетит PR #32 и не меняет `src/`.

## 1. Текущее состояние

- Issue #31 «Центр поддержки Winror: интеграция в ПК- и мобильную версии» — OPEN, без labels. Чеклист: `[x]` страница `support.html`, форма обращения, открытие GitHub Issues с черновиком, отсутствие телеметрии, `docs/SUPPORT.md` и `tests/support-center.cjs`; `[ ]` запуск центра с рабочего стола ПК и мобильной версии; `[ ]` полный `node tests/run.cjs` и ручная проверка ПК/телефона.
- PR #32 «feat: add Winror Support Center (first stage)» — OPEN, **draft**, base **`main`**, head `feature/support-center` (`bbba5800fe2f84afc881e4dcb4bd23f201844aae`), 6 коммитов `e5d8e94..bbba580`, `mergeable=CLEAN`, **0 CI checks**.
- Diff PR #32: `docs/SUPPORT.md`, `support-center.js`, `support.html`, `tests/support-center.cjs`, изменение `tests/run.cjs` (+57/−1).
- `origin/develop` = `d770634`; дерево модульное: `src/` (apps/styles/core/story), `src/blocks.json` — 48 блоков (индексы 0–47), `scripts/build.cjs`, `index.html` ~5,64 МБ. `docs/SUPPORT.md` и `support-center` в develop отсутствуют.

## 2. Блокеры

1. **Неверная база PR.** PR #32 targets `main` вместо `develop` (GitFlow §7: один связный PR, base develop). Ретаргет и любые операции с PR — только координатор/интегратор.
2. **Ярлык в игре не подключён.** `support-center.js` — отдельный корневой файл, не зарегистрирован в `src/blocks.json` и не входит в `src/apps/`; `index.html` в PR не изменён. Страница `support.html` работает только как отдельный локальный HTML.
3. **PR #32 отстал от архитектуры develop.** В дереве PR нет `scripts/build.cjs` и `src/` (плоское дерево старого поколения), `index.html` 5 618 894 байт против 5 641 837 байт в develop. Прямой merge в develop — структурный конфликт/переписывание, а не fast-forward.
4. **Ослабление тестового раннера.** Diff PR #32 заменяет список из 15 наборов в `tests/run.cjs` на 6 (`source`, `icons`, `personal`, `search`, `story`, `support-center`) и удаляет вызовы `scripts/check-docs.cjs` и `tests/docs.cjs`. Это нарушает AGENTS.md §4 («не отключать тесты, не ослаблять assertions») и не должно попасть в develop как есть.
5. **Риски портирования `support-center.js`.** Зависимость от legacy-глобали `window.win`; панель собирается через `innerHTML`; нет manifest-блока и id блока; ярлык создаётся вне конвенций `.ico` (`dataset.base10`/`custom10`), которые использует `stable-shell.js` для скрытия/иконок; нет focus/escape-семантики диалога, кроме `role="button"` и `tabIndex` у иконки.

## 3. Предлагаемый план интеграции (после отдельного claim на реализацию)

### 3.1 Источники вместо производного HTML

- `src/apps/support-center.js` — логика ярлыка и окна; IIFE, `'use strict'`, guard `window.__winrorSupportCenterInstalled`.
- `src/styles/support-center.css` — стили панели, адаптив (`@media (max-width:620px)` / `680px`), фокус-стили.
- `src/blocks.json` — добавить 2 записи в конец (48→50), сохранив существующий порядок и формат `{index, path, open, close}`; новые индексы 48 и 49.
- `src/index.template.html` — **обязательно** добавить парные маркеры `@@WINROR_BLOCK_48@@` / `@@WINROR_BLOCK_49@@` (стиль/скрипт). Ассемблер идёт по тегу `<script|style>` шаблона и сверяет позицию с `manifest[position]`; без маркеров `assert(entry)` упадёт с `Unexpected inline block`, либо `assert.equal(body,'@@WINROR_BLOCK_'+position+'@@')` — с `Unexpected template block marker` (см. §3.6).
- `scripts/build.cjs` — **обязательно** обновить `assert.equal(scriptOrder,23,'Unexpected runtime script count')`: новый app-скрипт поднимает число classic-скриптов до 24. Не заменять проверку на «любое число» — сохранить точный assert с новым значением 24 (fail-closed).
- `src/core/startup-browser.js` — **обязательно** обновить вызов `window.winrorStartupDOM.activate(document,23)` на `24`, иначе startup-dom отклонит блоки (`Invalid runtime block count`) и приложение не активируется. Не ослаблять проверку порядка/количества в `startup-dom.js`.
- `tests/startup-dom.cjs` — обновить ожидание `equal(count,23)` в browser-coordinator фикстуре (строка ~32) на 24; остальные проверки (`Invalid runtime block count`, `Invalid runtime block order`, отказ после incomplete activation, suspension/reload) сохранить без ослабления.
- `index.html` — только пересборка `node scripts/build.cjs`, не ручное редактирование.
- `support.html` — оставить как необязательную автономную страницу или вывести из runtime-поставки решением координатора; ссылка из панели на неё не обязательна.
- `docs/SUPPORT.md` — перенести/актуализировать текст под develop-структуру (без заявления, что ярлык уже подключён до фактической интеграции).

### 3.2 Ярлык и окно

- Один ярлык на `#desk` (ПК и мобильная раскладка используют общий `#desk`), класс `ico`, `role="button"`, `tabIndex=0`, `aria-label`, доступ с клавиатуры (Enter/Space), конвенции `dataset.base10`/`custom10` для совместимости со скрытием и сменой иконки в `stable-shell.js`.
- Панель открывается через существующий `win()` (единый контракт окна), а не отдельной реализацией; при отсутствии `win` — явное сообщение, без падения.
- FAQ работает офлайн; форма готовит черновик и открывает GitHub Issues только по явному submit пользователя; без `fetch`/`XMLHttpRequest`/`sendBeacon`, без телеметрии и паролей.
- Проверить, не конфликтует ли новый ярлык с `desktop-shortcuts.js` (контекстное меню, создание/удаление, `hidden10`) и с индексом поиска `search.js`, который собирает `#desk .ico` и `#menu button`.

### 3.3 Тесты и проверки

- Переработать `tests/support-center.cjs` под develop: проверять `index.html` (наличие блока и ярлыка), `src/blocks.json` (2 новых блока), `src/index.template.html` (маркеры `@@WINROR_BLOCK_48@@`/`@@WINROR_BLOCK_49@@`), `support.html` при сохранении, отсутствие сетевых вызовов, `maxlength`, media query, синтаксис скрипта.
- Добавить набор `support-center` в список `tests/run.cjs` **без удаления** существующих наборов и без удаления вызовов `check-docs.cjs`/`docs.cjs`.
- Обновить regression coverage под новое число блоков (24): `tests/startup-dom.cjs` (`activate(doc,count)` → 24), при необходимости `tests/build.cjs` (негативные кейсы `Unexpected runtime script count`/`Missing extracted block` уже покрывают drift; не ослаблять), `tests/source.cjs` (число блоков/порядок). Проверить отсутствие других жёстких ожиданий `23` в тестах (`grep -n "23" tests/`).
- Обязательные гейты после изменения исходников: `node scripts/build.cjs`, `node scripts/build.cjs --check`, `node tests/build.cjs`, `node tests/run.cjs`; для документации — `node scripts/check-docs.cjs` (и `node tests/docs.cjs` при изменении gate).
- Ручная браузерная проверка ПК/телефона (реальный браузер, не мок): ярлык виден, окно открывается, FAQ офлайн, сетевых запросов нет, вёрстка не ломается на узком экране, `file://` работает; startup-lock/fail-closed не обойдён.

### 3.4 Порядок работ и зависимости

1. Координатор ретаргетит/пересоздаёт PR от `develop` либо принимает новый PR от актуального `origin/develop`; PR #32 в текущем виде не мержить.
2. Отдельный claim на реализацию (write scope `src/apps/support-center.js`, `src/styles/support-center.css`, `src/blocks.json`, `src/index.template.html`, `scripts/build.cjs`, `src/core/startup-browser.js`, `tests/support-center.cjs`, `tests/startup-dom.cjs`, `tests/run.cjs`, `docs/SUPPORT.md`, пересборка `index.html`). `src/blocks.json` и `src/index.template.html` — эксклюзивное владение (GitFlow §5); `scripts/build.cjs` и `tests/run.cjs` — общая инфраструктура, отдельный согласованный порядок.
3. Реализация, пересборка, scoped-тесты, независимый review (не автор), security review для сетевой формы/GitHub URL.
4. Интегратор: merge в develop с expected HEAD SHA, проверка post-merge CI фактического merge SHA; Issue #31 закрывать вручную после выполнения ручных критериев.

### 3.5 Критерии приёмки

- [ ] Ярлык «Центр поддержки» появляется на `#desk` в ПК- и мобильной раскладке и открывает окно через `win()`.
- [ ] FAQ доступен офлайн; форма не отправляет данные автоматически и не собирает телеметрию.
- [ ] `node scripts/build.cjs --check`, `node tests/build.cjs`, `node tests/run.cjs`, `node scripts/check-docs.cjs` — PASS; набор `support-center` включён, существующие наборы сохранены.
- [ ] `scriptOrder` в `scripts/build.cjs` и аргумент `activate(document, N)` в `src/core/startup-browser.js` согласованы с фактическим числом classic-скриптов (24); fail-closed проверки не ослаблены.
- [ ] Ручная проверка ПК/телефона зафиксирована в Issue #31 с версией/ОС/браузером.
- [ ] CI зелёный на PR в develop и на фактическом merge SHA.

### 3.6 Связанные контракты сборки и запуска (учёт P2 finding Codex в PR #107)

- `scripts/build.cjs`: `assert.equal(scriptOrder,23,'Unexpected runtime script count')` — жёсткий контракт числа classic-скриптов; изменение `src/blocks.json` без обновления этого assert ломает сборку. Дополнительно ассемблер требует, чтобы число `<script|style>`-блоков шаблона точно совпадало с `manifest.length`, а `body` каждого блока был ровно `@@WINROR_BLOCK_<position>@@`; `src/index.template.html` должен получить парные маркеры для новых индексов.
- `src/core/startup-browser.js:36`: `window.winrorStartupDOM.activate(document,23)` — число блоков, которое `startup-dom.js` проверяет как `expectedCount` и сверяет с фактическим количеством `script[type="application/x-winror"]` и порядком `data-winror-order`. Несогласованное число даёт `Invalid runtime block count` и отказ активации (fail-closed).
- `src/core/startup-dom.js` и `tests/startup-dom.cjs`: сохранить проверки `Invalid runtime block count`, `Invalid runtime block order`, `Runtime block failed: N`, отказ после incomplete activation, suspension/persisted reload. Обновляется только ожидаемое число блоков (23→24), не сами проверки.
- `tests/build.cjs`: негативные кейсы (`Unexpected template block marker`, `Opening tag drift`, `Missing extracted block`, `Invalid module path`, `Premature closing tag`, `Symlink not allowed`) остаются обязательными; добавить/проверить кейс рассинхрона `scriptOrder` при необходимости, не удаляя существующие.
- Итог: в implementation scope обязательно входят `src/index.template.html`, `scripts/build.cjs`, `src/core/startup-browser.js`, `tests/startup-dom.cjs`, `tests/support-center.cjs` и проверка `tests/build.cjs`; без них сборка падает или startup отклоняет блоки.

## 4. Что не входит в этот документ

- Ретаргет PR #32, merge, изменение `src/`, `index.html`, `scripts/build.cjs`, `tests/run.cjs`, `src/blocks.json`, `src/index.template.html`, `src/core/startup-browser.js` — то есть любая запись кода/шаблона/манифеста в рамках этого документа.
- Онлайн-сервер, анонимная отправка обращений, телеметрия, новые зависимости.
- Изменение защиты веток, прав, main/default branch.

## 5. Валидация этого документа

- Проверено чтением: `AGENTS.md`, `docs/GITFLOW.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `src/blocks.json`, `src/apps/desktop-shortcuts.js`, `src/apps/stable-shell.js`, `src/apps/search.js`, `tests/run.cjs`, diff PR #32, Issue #31.
- Команды сборки/тестов не запускались: документ не меняет исходники и не входит в `docs/`-gate; при добавлении в репозиторий проверить `node scripts/check-docs.cjs`.
