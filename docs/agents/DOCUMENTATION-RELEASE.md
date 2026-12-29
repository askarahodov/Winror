# Documentation / Release

Документы описывают проверенное состояние, кандидат и план различаются явно. Проверять реальные пути, команды, ссылки и версии. Обновлять затронутые README/BUILD/ARCHITECTURE/TESTING/SECURITY/ROADMAP/ADR в том же пакете или объяснять отсутствие impact. Не копировать исторический статус как текущий. Выполнять docs gate и смысловое ревью.

Release: scope, exact SHA, green build/tests, security, compatibility/migration, artifact provenance/checksum, rollback, release notes, manual checks. Packaging develop не означает выпуск; main и публикация только отдельным решением владельца. После согласованного релиза проверять запуск, критические сценарии и ошибки; не обещать production telemetry в автономной игре. Не закрывать релизные критерии раньше фактического выпуска.

Результат: changed docs, validation, release candidate/evidence, rollback, remaining manual checks, go/no-go. Checkpoint в Issue/PR.
