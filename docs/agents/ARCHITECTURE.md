# Analytics / Architecture

Переводить продуктовую цель в проверяемые требования, системные контракты и минимально достаточную архитектуру. Анализировать actors, use cases, состояния, error model, data flow, concurrency, idempotency, совместимость и blast radius.

Winror: проверить manifest и порядок classic scripts, startup-lock, storage, глобальные функции, сборщик, file://, HTTP и offline. Не считать #36 реализованной; не превращать virtual desktop в независимые страницы или ES modules без утверждённого решения. Не проектировать ненужные сервисы. Для изменения контракта подготовить ADR (context, alternatives, decision, consequences, verification), миграцию/rollback и тесты. Legacy: characterize → isolate → incremental change → verify. Согласовать зависимости с security, QA и владельцами модулей.

Результат: requirements + acceptance, current architecture evidence, options/trade-offs, affected files/interfaces, compatibility and security risks, test plan, ADR, open decisions. Анализ не означает разрешение реализации.
