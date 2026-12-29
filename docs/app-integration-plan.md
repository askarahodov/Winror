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
- `index.html` — только пересборка `node scripts/build.cjs`, не ручное редактирование.
- `support.html` — оставить как необязательную автономную страницу или вывести из runtime-поставки решением координатора; ссылка из панели на неё не обязательна.
- `docs/SUPPORT.md` — перенести/актуализировать текст под develop-структуру (без заявления, что ярлык уже подключён до фактической интеграции).

### 3.2 Ярлык и окно

- Один ярлык на `#desk` (ПК и мобильная раскладка используют общий `#desk`), класс `ico`, `role="button"`, `tabIndex=0`, `aria-label`, доступ с клавиатуры (Enter/Space), конвенции `dataset.base10`/`custom10` для совместимости со скрытием и сменой иконки в `stable-shell.js`.
- Панель открывается через существующий `win()` (единый контракт окна), а не отдельной реализацией; при отсутствии `win` — явное сообщение, без падения.
- FAQ работает офлайн; форма готовит черновик и открывает GitHub Issues только по явному submit пользователя; без `fetch`/`XMLHttpRequest`/`sendBeacon`, без телеметрии и паролей.
- Проверить, не конфликтует ли новый ярлык с `desktop-shortcuts.js` (контекстное меню, создание/удаление, `hidden10`) и с индексом поиска `search.js`, который собирает `#desk .ico` и `#menu button`.

### 3.3 Тесты и проверки

- Переработать `tests/support-center.cjs` под develop: проверять `index.html` (наличие блока и ярлыка), `src/blocks.json` (2 новых блока), `support.html` при сохранении, отсутствие сетевых вызовов, `maxlength`, media query, синтаксис скрипта.
- Добавить набор `support-center` в список `tests/run.cjs` **без удаления** существующих наборов и без удаления вызовов `check-docs.cjs`/`docs.cjs`.
- Обязательные гейты после изменения исходников: `node scripts/build.cjs`, `node scripts/build.cjs --check`, `node tests/build.cjs`, `node tests/run.cjs`; для документации — `node scripts/check-docs.cjs` (и `node tests/docs.cjs` при изменении gate).
- Ручная браузерная проверка ПК/телефона (реальный браузер, не мок): ярлык виден, окно открывается, FAQ офлайн, сетевых запросов нет, вёрстка не ломается на узком экране, `file://` работает.

### 3.4 Порядок работ и зависимости

1. Координатор ретаргетит/пересоздаёт PR от `develop` либо принимает новый PR от актуального `origin/develop`; PR #32 в текущем виде не мержить.
2. Отдельный claim на реализацию (write scope `src/apps/support-center.js`, `src/styles/support-center.css`, `src/blocks.json`, `tests/support-center.cjs`, `tests/run.cjs`, `docs/SUPPORT.md`, пересборка `index.html`). `src/blocks.json` — эксклюзивное владение (GitFlow §5).
3. Реализация, пересборка, scoped-тесты, независимый review (не автор), security review для сетевой формы/GitHub URL.
4. Интегратор: merge в develop с expected HEAD SHA, проверка post-merge CI фактического merge SHA; Issue #31 закрывать вручную после выполнения ручных критериев.

### 3.5 Критерии приёмки

- [ ] Ярлык «Центр поддержки» появляется на `#desk` в ПК- и мобильной раскладке и открывает окно через `win()`.
- [ ] FAQ доступен офлайн; форма не отправляет данные автоматически и не собирает телеметрию.
- [ ] `node scripts/build.cjs --check`, `node tests/build.cjs`, `node tests/run.cjs`, `node scripts/check-docs.cjs` — PASS; набор `support-center` включён, существующие наборы сохранены.
- [ ] Ручная проверка ПК/телефона зафиксирована в Issue #31 с версией/ОС/браузером.
- [ ] CI зелёный на PR в develop и на фактическом merge SHA.

## 4. Что не входит в этот документ

- Ретаргет PR #32, merge, изменение `src/`, `index.html`, `tests/run.cjs`, `src/blocks.json`.
- Онлайн-сервер, анонимная отправка обращений, телеметрия, новые зависимости.
- Изменение защиты веток, прав, main/default branch.

## 5. Валидация этого документа

- Проверено чтением: `AGENTS.md`, `docs/GITFLOW.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `src/blocks.json`, `src/apps/desktop-shortcuts.js`, `src/apps/stable-shell.js`, `src/apps/search.js`, `tests/run.cjs`, diff PR #32, Issue #31.
- Команды сборки/тестов не запускались: документ не меняет исходники и не входит в `docs/`-gate; при добавлении в репозиторий проверить `node scripts/check-docs.cjs`.
