# Проверка сборки

## Актуальная интеграционная база — 29.12.2026

Коммит `c23ab2574b7a820cd3e67bc7e53ed5225f5ac70f`: [CI](https://github.com/askarahodov/Winror/actions/runs/52469323677), [Browser Smoke](https://github.com/askarahodov/Winror/actions/runs/52469323712), [Packaging](https://github.com/askarahodov/Winror/actions/runs/52469323693) — PASS. Исторические записи ниже сохраняются как журнал этапов, не как текущие блокеры. Владелец подтвердил Chrome: запись, воспроизведение, скачивание, удаление, диалог только текущей вкладки, отзыв разрешения Winror CAP-120. Не подтверждены вручную остановка средствами Chrome, пиковая память и реальный BFCache; задачи #7/#9/#10 остаются открытыми. Firefox CAP-105 — безопасное ограничение, не успешный захват. Стабильный релиз не утверждён. Артефакт 18121713792 сформирован CI, отдельная распаковка не проверена.


## Автоматически

Для проверок нужен Node.js. Дополнительные пакеты не требуются. Из корня проекта выполните

```sh
node tests/run.cjs
```

Команда проверяет синтаксис встроенных скриптов и запускает наборы регрессионных тестов. Они читают код из текущего `index.html`. Тесты используют упрощённые объекты окна, диска и хранилища. Вид рабочего стола, звук, настоящий захват вкладки и доступность сервера проверяются отдельно.

## Вручную

Для каждого запуска укажите версию Winror, ОС, браузер и способ запуска. Для экспериментов с сохранениями используйте отдельный профиль браузера.

- [ ] BIOS запускается автоматически. После загрузки доступны рабочий стол и README.TXT.
- [ ] Перемещение ярлыка и замена иконки через контекстное меню работают после повторного открытия файла по тому же пути.
- [ ] F3 на рабочем столе находит DAY_01.TXT. Клик по результату открывает нужный документ.
- [ ] В разделе «Личное» открываются письма и архивы. Содержимое закрытого архива отсутствует в поиске до разблокировки.
- [ ] При распаковке на D: появляется папка с файлами. Повторное открытие не создаёт дубликатов.
- [ ] При выключенном модеме сетевое приложение предлагает подключиться. При отсутствии сервера интерфейс не сообщает об успешной публикации.
- [ ] Отказ в разрешении на запись корректно обрабатывается. При разрешении записывается только явно выбранная вкладка. Проверить остановку и воспроизведение на тестовых данных.
- [ ] «Пуск → Перезапуск» повторяет загрузку. Журнал открытых финалов сохраняется.

Результаты ручного прогона добавляйте в [#2](https://github.com/askarahodov/Winror/issues/2). Укажите пропущенные сценарии и причины.

Проверка структуры документации: `node scripts/check-docs.cjs` (также в tests/run.cjs). Она не заменяет смысловое ревью.

WebDriver: тайм-аут создания сессии 120 секунд, проверки готовности 2 секунды, остальных запросов 30 секунд. Исправление относится к запуску Firefox (run 52300077781), не отключает проверки и не изменяет runtime.

`node tests/docs.cjs` проверяет отказ Documentation Quality Gate при отсутствии обязательного ADR, пустом или повторном разделе и символической ссылке. Проверка выполняется в изолированной временной копии.

Кандидат PR #22: регрессии Messenger в tests/storage-failures.cjs проверяют сохранение черновика при отказе записи, откат неуспешной отправки и ответа, повтор без дублирования. После разделения ядра реализация находится в src/core/legacy-tail.js. Реальный браузерный сценарий Messenger остаётся отдельной проверкой.

Кандидат PR #23: tests/trash-restore.cjs проверяет цепочку родителей, fallback в Загрузки, коллизии имён и откат при отказе записи. Ручная браузерная приёмка восстановления остаётся отдельной проверкой.

Кандидат PR #25: tests/desktop-layout-persistence.cjs проверяет атомарное изменение расположения значков при успешной записи и сохранение прежних позиций при отказе. Реальный drag-and-drop при отказе хранилища остаётся ручной проверкой.

Кандидат PR #26: tests/system-settings-persistence.cjs проверяет запись настроек до изменения состояния, сохранение архивов и обоев при отказе. Ручная проверка старых обоев, реальной квоты и выбора изображения остаётся открытой.


## Кандидат PR #27 — регрессии целостности

Проверяются этапы удаления, восстановление после reload, атомарная распаковка, повтор записи маркера в той же сессии, сохранение регрессий корзины и Web Locks handoff. Перезапуск процесса и runtime exclusion не подтверждены.


### Startup lock controller candidate

`node tests/startup-lock.cjs` exercises unsupported/denied/busy lock requests, activation order, activation failure, throwing notification and resolved/rejected hold callbacks. Mock lock callbacks must remain pending after activation. These tests do not establish browser lifecycle safety or actual runtime exclusion. The controller is not yet included in index.html. Browser acceptance must cover blocked second runtime, fresh state after handoff, BFCache and process restart.


`node tests/startup-dom.cjs` checks the candidate ordered classic-script adapter with mock DOM nodes: count/order validation before activation, ID preservation, completion marker cleanup and stopping on incomplete execution. Real DOM execution, CSP behavior, deferred readiness hooks, BFCache and browser process recovery remain unverified. Neither startup adapter is wired into the production assembler yet.


Guarded assembler candidate: emits 23 inert classic blocks, three startup scripts, inert monitor and status message. Modem install and story autoBoot defer until all runtime blocks complete. Generated index.html must be rebuilt before CI; previous browser tests do not validate this candidate. Required follow-up: wait for activation in WebDriver, test second tab refusal and fresh state after handoff, BFCache and process restart. No release approval.


Guarded runtime acceptance on 40189e8: all four CI runs passed; PR browser run 52311627794 confirms Chrome 159 and Firefox 162 runtime exclusion, owner-tab handoff and pending purge recovery after reload. Added persistent temporary profile session restart test in ea63283; results pending. Graceful WebDriver session termination is not a forced crash or BFCache test.


On 23f7a7f all four CI runs passed, including persistent profile recovery in Chrome and Firefox (PR run 52311983618). Firefox emitted navigation InvalidStateError and shutdown diagnostics without test failure. Added history navigation exclusion test in 414b320: navigate away, activate replacement tab, navigate back and require inert original runtime. This does not prove BFCache was used; actual persisted pageshow and abrupt process termination remain separate acceptance gates.


History navigation exclusion passed in both browsers on f5b3c9b (PR run 52312333732). Added Linux-only abrupt browser parent termination candidate ce9f7f0: identify exactly one direct driver child matching isolated profile, seed pending purge and sentinel, wait for storage flush, SIGKILL browser parent, recreate session and verify recovery. This is not a power-loss test or proof of atomic persistence at every crash instant; actual BFCache restoration remains unverified. New CI pending.


Crash recovery confirmed on 070b7f7: all four CI runs passed, Chrome and Firefox logs in 52312692268 explicitly report recovery after abrupt browser parent termination. History regression now records same-document marker and pageshow.persisted evidence; absence of BFCache is not counted as a BFCache pass. No power-loss guarantee.


Persistence lifecycle evidence on 5f4d065: all four CI runs passed (52317216535, 52317216405, 52317224005, 52317223894). Chrome and Firefox confirmed real localStorage refusal and IndexedDB rollback after synthetic persisted pagehide, plus reload, tab handoff, graceful restart and abrupt parent termination. Static scan of manifest JS sources found direct localStorage mutations and readwrite transaction creation only in storage.js; capture/video upgrade handlers invoke the guard. This scan is not proof against aliases or computed calls. Actual BFCache restoration remains unobserved; synthetic lifecycle tests are not equivalent. Already committed transactions cannot be rolled back.

Read-only publication consumers now abort implicit IndexedDB upgrades instead of creating an empty database. Added deterministic regression for this path. Online publication itself is not activated or tested against a server. Rebuild and full CI required.


## WinCapture — кандидат интеграции

- Unit-тесты `capture-privacy.cjs` и `capture-storage.cjs` проверяют проверку идентичности, отмену ожидающего выбора, отзыв разрешения, лимиты, сохранение, чтение, удаление и освобождение URL.
- Browser smoke использует настоящие IndexedDB и Blob, но синтетическую тестовую запись; он не вызывает `getDisplayMedia` и не подтверждает реальную запись/декодирование.
- Для обычных origin Capture Handle ограничен `location.origin`. В opaque `file://` контексте используется wildcard, поскольку origin сериализуется как `null`; раскрывается только случайный краткоживущий идентификатор. Межсайтовая видимость такого маркера остаётся ограничением и требует ручной проверки в отдельном профиле.
- Лимиты ограничивают накопленные фрагменты 128 МиБ и wall-clock длительность 10 минут. Пиковое потребление памяти при сборке Blob отдельно не измерено; 128 МиБ не является гарантией максимального RSS.
- Не активировать реальные онлайн-публикации и не записывать личные данные при ручной проверке.

WinCapture lifecycle: pagehide permanently suspends capture for that document, discards active recording and cancels pending picker; late picker resolution stops returned tracks. Unit regression covers both paths. Real browser capture and peak memory remain manual acceptance gates.

### Совместимость безопасного захвата

При отсутствии getDisplayMedia, MediaRecorder, setCaptureHandleConfig, MediaStreamTrack.prototype.getCaptureHandle или crypto.randomUUID приложение сообщает CAP-105 до запроса разрешения и не открывает picker. Архив остаётся доступен. Firefox без Capture Handle не поддерживает запись; Chrome/Edge требуют ручной проверки реального захвата file://. CAP-113 в пользовательском отчёте отсутствует в текущем модуле: необходимо исключить старый HTML. Проверки идентичности не ослаблены.
