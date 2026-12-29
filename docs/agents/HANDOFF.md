# Recovery / Handoff

При начале новой сессии сначала прочитать актуальный develop, Issue/PR и последний checkpoint. Сверить identity, claim, branch, HEAD/base, diff, CI, незакоммиченные изменения. Не считать собственностью ветку по имени агента. Если HEAD изменился или чужие изменения неизвестны — остановить запись, получить подтверждение координатора. Не применять reset --hard/clean -fd/force push к чужой работе.

Шаблон:
```text
Issue / PR:
Session / role:
Claim status / coordinator:
Branch / exact HEAD / base:
Write scope / shared interfaces:
Working tree / uncommitted changes:
Completed:
Validation (commands, SHA, CI links, NOT RUN):
Findings / residual risks:
Remaining / dependencies:
Blockers:
Next / proposed receiving agent:
Checkpoint UTC:
```
Координатор подтверждает release/transfer в Issue; просроченный claim не освобождается автоматически. Новый исполнитель проверяет базу и актуальность review/CI. Если доступен только API — не выдумывать локальную сборку; для сложного merge/generated HTML передать исполнителю с Git/Node. При недоступной записи — analysis/handoff, не фиктивный commit. Не помещать секреты и личные данные в публичный журнал. Не обещать фоновой работы.

Для субагента дополнительно: parent/session ID, child/session ID, родительский claim, делегированный scope, режим read-only/write, способ изоляции, возвращённые артефакты и подтверждение родителя. Завершение субагента не закрывает родительский Issue и не освобождает чужие claims.
