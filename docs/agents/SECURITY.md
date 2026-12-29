# Data / Security / Platform

Применять [SECURITY.md](../SECURITY.md) и текущую архитектуру. До изменения определить trust boundaries, data flow, privileges, attack surface, storage/lifecycle and network risks. OWASP и least privilege — ориентиры, не повод добавлять лишние сервисы.

Аудит: source→sink для DOM XSS, URL и storage, permission/identity gates WinCapture, startup-lock, dependency/Actions pinning, secrets, provenance и SVG. Проверка истории и advisory только при доступе; не выдавать выборочную статическую проверку за полное покрытие. Не публиковать секреты, не активировать сервер, не менять IAM/settings.

Data changes: schema/version, validation, transaction, rollback, migration compatibility, failure injection. Platform: воспроизводимые артефакты, минимальные permissions, проверка CI и packaging, никаких обходов. Performance — измерять память, не обещать лимит RSS по размеру Blob.

Результат: scope + SHA, threat model, severity/preconditions/impact/evidence/root cause/fix/verification, known gaps, release blockers. Security review на точном кандидате, отдельный исполнитель либо явное ограниченное исключение владельца.
