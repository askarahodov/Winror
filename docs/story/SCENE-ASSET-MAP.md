# Связь сцен с контентом
Проект #81/#65/#53–55. Сверено с content/manifest.json на 6d9134c. acquired — файл в фонде, не одобрен для runtime; planned — файла нет. Все ресурсы необязательны для доказательства.
| ID | Сцена | Статус | Текстовая альтернатива |
| --- | --- | --- | --- |
| DOC_SHIFT_REPORT_01 | I.03 | acquired | SHIFT_B.LOG |
| UI_CLUE_CARD_01 | I.05 | acquired | CLOCK.LOG и запись журнала |
| DOC_MOTHER_LETTER_01 | II.01 | acquired | L02 |
| PHOTO_OP07_BADGE_01 | II.02 | acquired | PASS_07.TXT/L09 |
| PHOTO_SCHOOL_01 | II.04 | planned | FRIEND.TXT |
| PHOTO_ROMA_ANDREY_01 | II.04 | planned | L08/FRIEND.TXT |
| DOC_ROOM04_PLAN_01 | III.01 | acquired | PLAN_04.TXT |
| CCTV_ROOM04_0317_A | III.02 | planned | FRAME_0317.TXT |
| CCTV_CHANNEL00_01 | III.06 | planned | CHANNEL_00.TXT и текст финала camera0 |
| PHOTO_OFFICE_01 | III.02 | planned | Описание рабочего кабинета, необязательно |
| PHOTO_CASSETTE_01 | IV.03 | acquired | DIAL.LOG/CALLER.TXT |
| PHOTO_DISKETTE_01 | V.01 | acquired | SECTOR_MAP.TXT |
| UI_ARCHIVE_LABEL_01 | II.04/V.02 | acquired | COPY_RULE.TXT |
| UI_EVIDENCE_TAG_01 | V.05 / журнал | acquired | Текстовая карточка источника |
| ACH_FIRST_MINUTE_01 | После I.05, #74 | acquired | Название/условие достижения |
| ACH_ARCHIVIST_01 | Опционально #74 | acquired | Название/условие достижения |
## Интеграция
После проверки #81 (XML allowlist, контрольные суммы, визуальный QA и происхождение) определить локальный формат отображения по #36/#38. Не включать кандидаты в src/assets автоматически. Не добавлять изображения ради заполнения экрана. Сохранять стабильные ID; текст и альтернативы доступны без файла. Реализация не входит в текущий PR.
