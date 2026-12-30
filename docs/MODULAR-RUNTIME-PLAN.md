# Modular Runtime — план #36
База d770634368fdacff0431f1c954c72cc8c66939d9; сверено с develop c4128543a13ae8df71acaf22f47091b36236674c. Источники: scripts/build.cjs, scripts/release-artifacts.cjs, src/blocks.json, src/core/startup-{lock,dom,browser}.js. Статический анализ, не выполненная сборка.
| Этап | Результат |
| --- | --- |
| A | ADR и инвентаризация: 50 блоков, 24 scripts, 26 styles, 15 assets; legacy core пять частей; startup три отдельных scripts |
| B | Дополнительный генератор HTTP-кандидата вне root, standalone без изменений; проверка детерминизма и SHA-256; тесты отсутствующих/изменённых блоков |
| C | Предзагрузка локальных блоков, проверка полного набора, сохранение ID/порядка и активация под lock; fail-closed, без повторного запуска |
| D | Browser matrix обоих форматов, storage/origin, lifecycle, все текущие regression и ручные gates; проверка PR #32 |
| E | После согласования способа запуска — root <=20 КиБ, dist standalone, обновление tests/packaging/docs; исключить tracked большой HTML только после доказательств |
Пакет B–D объединять в один логический кандидат при доступности сборки. Не менять существующий CI ради кандидата; расширить проверки. Проверить все потребители index.html (tests, release, README), точный порядок CSS, ID и globals, deferred hooks, startup status и inert monitor. HTTP offline означает локальный сервер без внешней сети, не обещание PWA. Проверить относительные URL и /api без активации сервера. Измерить root, суммарные ресурсы, standalone отдельно. 
Ограничение текущего исполнителя: GitHub API доступен; локальный checkout/Node/browser и перенос большого артефакта не подтверждены. Не объявлять B–E выполненными. #7/#18 остаются открытыми; #37/#43 зависят от #36. 

## Candidate B/C
`node scripts/build-modular.cjs <new-output-directory>` verifies the existing standalone, extracts 50 verified blocks and generates a compact shell with SHA-256 preflight. Existing root unchanged. Candidate requires secure HTTP(S), same-origin resources, Web Locks. No browser equivalence or CSP claim; loader failure, lifecycle during fetch and startup completion need browser tests. `tests/modular-build.cjs` checks deterministic output and malformed source order/count. CI pending.

CI 52520601252 passed regression and standalone Chrome/Firefox; package skipped. Follow-up candidate adds bounded fetch, pagehide preflight cancellation guard, loopback HTTP smoke, missing/corrupt resource refusal and lock handoff. New CI pending; full equivalence not claimed.

Security follow-up: CI 52521992216 passed modular HTTP smoke in both browsers. Bound each decoded response to exact expected bytes via streaming reader, shared abort/deadline, startup completion marker; add oversized resource refusal. Hashes protect against mismatch relative to trusted shell, not a compromised origin. Full parity, direct source generation and packaging remain open. New CI pending.

Source generation: build.cjs --stdout emits validated standalone bytes without writing or reading root index.html. Modular CLI consumes this stream (32 MiB build buffer cap); existing --check/default unchanged. Regression compares source-built candidate to tracked baseline. Root switch and dist packaging remain separate gates. No local execution; CI pending.

Dual packaging candidate: `node scripts/build-dual.cjs` creates a new dist/ (or explicit new directory), dist/index.html standalone, dist/modular/index.html plus 50 blocks, SHA256SUMS for all 52 payload files. Existing directory refused; no root replacement. CI 52523457970 passed regression and both browsers on source-generation candidate; package skipped. New dual output tests pending. Current release workflow unchanged; root switch still requires launch contract approval and full parity.

Reconciled with develop 1aa166829948cff69628bcb32de2c1a403a753f4: ADR-0010 retained verbatim; dual format moved to ADR-0011. Release candidate preserves standalone metadata schema v1 and adds modular files and separate metadata; SHA256SUMS covers 50 payload files. Existing workflow unchanged. New CI pending; root switch still open.

Reconciled with develop c412854 (post #109–#122): counts updated to 50 blocks / 24 scripts / 26 styles / 15 assets; SHA256SUMS now covers 52 payload files (51 modular files + standalone). CI 52702403793 passed regression and browser Chrome/Firefox on e8e150d; local `node scripts/build.cjs --check`, `tests/build.cjs`, `tests/run.cjs`, `tests/modular-build.cjs`, `tests/release-artifacts.cjs` pass. Root switch still requires launch-contract approval and full parity.

Security review follow-up (independent, PR #105): lock coupling is implicit but enforced — `preload` runs the three startup scripts and `startup-lock.js` acquires exclusive `winror-runtime-v1` before `startup-browser.js` activates blocks (fail-closed); an extra lock request inside `preload` would double-acquire, so the coupling is documented rather than duplicated. Lifecycle handlers overlap intentionally: the loader installs `pagehide` suspend/abort and persisted-`pageshow` reload before fetches (so a BFCache restore is not stranded), while `startup-browser.js` keeps its guard for post-activation/standalone. No P0/P1 findings; modular requires HTTP(S), standalone `file://` preserved.
