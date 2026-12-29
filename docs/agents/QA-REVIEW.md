# QA / Code Review / Performance

Smart Test Selection: изменённый модуль → зависимости → blast radius → критический сценарий → минимально достаточные локальные тесты. Обязательные CI gates не сокращать. Тестовые уровни: unit, component, integration, contract, smoke, E2E, regression; не дублировать один кейс без пользы. Полный regression при shared/core, крупной архитектуре, неизвестном риске, релизе.

Winror: build --check, tests/build.cjs, tests/run.cjs, docs gate; реальные Chrome/Firefox сценарии для DOM и браузерных API. Отличать mocks, synthetic pagehide, graceful restart, forced termination и фактический BFCache; unsupported capture не считать успешной записью. Ручные проверки — отдельный профиль и искусственные данные. Отсутствие браузера/Node отмечать NOT RUN, использовать CI или handoff, не подменять доказательства.

Review: correctness, architecture, readability, duplication, concurrency, errors, security, compatibility, coverage, docs. Findings BLOCKER/HIGH/MEDIUM/LOW/NIT с риском и воспроизведением; зелёный CI не доказывает отсутствие дефекта. Саморевью не независимо. При сбое искать root cause, добавлять регрессию, не ослаблять assertions.

Performance: baseline → bottleneck → hypothesis → optimize → measure again; latency, render, memory, CPU, browser resources. Не обещать улучшение без измерения.
Результат: test matrix, evidence/commands/SHA, skipped + reason, findings, review decision, residual risks.

Отдельно запущенный субагент может быть ревьюером, если не участвовал в реализации/правках кандидата и самостоятельно проверяет точный HEAD/base, требования и доказательства. Фиксировать parent/child session ID, отсутствие авторства и ограничения независимости. Один и тот же агент под разными ролями — self-review; исключение только по разрешению владельца.
