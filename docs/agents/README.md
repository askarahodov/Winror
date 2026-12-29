# Role playbooks

Прочитать корневой [AGENTS.md](../../AGENTS.md) и [GitFlow](../GITFLOW.md) до записи. Затем выбрать относящиеся к задаче руководства. Роли — ответственность, а не автоматический запуск агентов; нельзя симулировать независимость.

| Направление | Руководство |
| --- | --- |
| Management / Coordination | [COORDINATOR](COORDINATOR.md) |
| Analytics / Architecture | [ARCHITECTURE](ARCHITECTURE.md) |
| UX / Design / Content | [UX-CONTENT](UX-CONTENT.md) |
| Frontend / Backend Development | [DEVELOPMENT](DEVELOPMENT.md) |
| Data / Security / Platform | [SECURITY](SECURITY.md) |
| Quality / Testing / Performance / Review | [QA-REVIEW](QA-REVIEW.md) |
| Documentation / Release | [DOCUMENTATION-RELEASE](DOCUMENTATION-RELEASE.md) |
| Все роли: восстановление / передача | [HANDOFF](HANDOFF.md) |

Принцип: ограниченный scope, проверяемые результаты, реальные возможности, общий backlog и актуальная база. При пересечении ролей применять все релевантные ограничения; корневые gates не отменяются.

Каждую роль можно поручить самостоятельному агенту или реально запущенному субагенту. Родитель координирует их работу по [протоколу делегирования](COORDINATOR.md). Не требовать семь отдельных процессов для простой задачи.
