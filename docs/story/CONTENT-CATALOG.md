# Реестр контента — #68
Снимок источника src/story/personal-data.js на 237a43f46ebef029a1bc2f1f60753de3a6b9dd4a. Существующие ID не переименовывать; глава — рекомендуемая сцена, не действующий gate. Дата письма — метка записи, не доказательство момента события. Версия источника — указанный SHA; witness означает утверждение персонажа, established — наличие записи, proposed — новый контент.
## Письма (16)
| ID | Метка | Отправитель → получатель | Тема | Глава |
| --- | --- | --- | --- | --- |
| L01 | 01.11.1998 · 09:12 | Андрей → Рома | Первый рабочий день | II |
| L02 | 03.11.1998 · 18:41 | Мама → Рома | Приезжай домой | II |
| L03 | 04.11.1998 · 23:03 | Рома → Андрей | Не совпадает время | I |
| L04 | 06.11.1998 · 11:08 | Техотдел → Рома | Архив смены | I |
| L05 | 07.11.1998 · 17:20 | Андрей → Рома | Фотографии | III |
| L06 | 08.11.1998 · 03:18 | Неизвестный → Рома | Следующая минута | I |
| L07 | 09.11.1998 · 14:36 | Рома (черновик) → Мама | Я скоро вернусь | II |
| L08 | 10.11.1998 · 02:04 | Андрей → Рома | Копия памяти | II |
| L09 | 11.11.1998 · 12:00 | Отдел доступа → Рома | Оператор 07 | II |
| L10 | 12.11.1998 · 19:25 | Рома (отправлено) → Андрей | Найден внешний сектор | V |
| L11 | 13.11.1998 · 03:17 | Служба связи → RSD | Модем не зарегистрирован | IV |
| L12 | 14.11.1998 · 06:12 | Мама → Рома | Письмо пришло дважды | IV |
| L13 | 15.11.1998 · 20:05 | Андрей → Рома | Нулевая камера | III |
| L14 | 16.11.1998 · 22:47 | Рома (черновик) → Рома | На случай, если забуду | V |
| L15 | 17.11.1998 · 03:17 | RSD → RSD | Без темы | IV |
| L16 | 18.11.1998 · 08:00 | Андрей → Рома | Доброе утро | V |
## Дневники (12 дополнительных)
| ID | Заголовок | Дата |
| --- | --- | --- |
| DAY_04.TXT | Пустое место | unknown |
| DAY_05.TXT | Ночной звонок | unknown |
| DAY_06.TXT | Друг | unknown |
| DAY_07.TXT | Пропуск | unknown |
| DAY_08.TXT | Письма | unknown |
| DAY_09.TXT | Проверка | unknown |
| DAY_10.TXT | Смена | unknown |
| DAY_11.TXT | Кадр | unknown |
| DAY_12.TXT | Резерв | unknown |
| DAY_13.TXT | Отражение | unknown |
| DAY_14.TXT | Последняя смена | unknown |
| DAY_15.TXT | Завтра | unknown |
DAY_01–03 — legacy, отдельно инвентаризировать; авторство дневников и точные даты не выводить из номера.
## Архивы (10, 30 вложений)
| Архив | Дата | Вложения | Доступ |
| --- | --- | --- | --- |
| SHIFT_11.ZIP | 06.11.1998 | SHIFT_A.LOG, SHIFT_B.LOG, OPERATOR.TXT | L04 |
| CAMERA_NOTES.ZIP | 07.11.1998 | PLAN_04.TXT, FRAME_0317.TXT, CHANNEL_00.TXT | без пароля в данных |
| CLOCK_0317.ARC | 08.11.1998 | CLOCK.LOG, TIME_FIX.TXT, CLOCK_CHECK.TXT | L06 |
| FRIEND_COPY.ZIP | 10.11.1998 | FRIEND.TXT, MEMORY_LIST.TXT, COPY_RULE.TXT | L08 |
| ID_07.ARC | 11.11.1998 | PASS_07.TXT, PROFILE.TXT, VERIFY.TXT | L09 |
| LINE_56K.ZIP | 13.11.1998 | DIAL.LOG, CALLER.TXT, LINE_TEST.TXT | без пароля в данных |
| RECOVERY_PLAN.ZIP | 16.11.1998 | INSTRUCTION.TXT, SECTOR_MAP.TXT, DO_NOT_ERASE.TXT | без пароля в данных |
| HOME_LETTERS.ZIP | 16.11.1998 | HOME.TXT, SUNDAY.TXT, RETURN.TXT | без пароля в данных |
| RSD_DUMP.ARC | 17.11.1998 | DUMP_HEADER.TXT, REPEAT.LOG, LAST_BYTE.TXT | без пароля в данных |
| TOMORROW.ZIP | 18.11.1998 | MORNING.TXT, VERSIONS.TXT, MESSAGE.TXT | без пароля в данных |
ID вложения — пара archive name + filename; дата архива не дата каждого вложения. Автор unknown, если не указан. Фактические UI-гейты проверить в #56; отсутствие пароля в данных не гарантирует доступ.
## Связанные реестры
DIALOGUE-BIBLE: 19 DLG-ID, proposed. CLUE-MAP: 11 clue ID; подсказки привязаны к ним, отдельные hint ID ещё не утверждены. ENDING-EPILOGUES: 12 existing ending ID, эпилоги proposed. content/manifest.json: 16 кандидатов, источник/лицензия/hash/alt/status; AUDIO-BIBLE — концепты, не готовые записи. MEMORY-MUSEUM: 16 проектных ссылок, не дубликаты файлов.
## Редакционный шаблон
ID, тип, источник/версия, автор или unknown, метка даты или unknown, сцена, access predicate, canon status, spoiler level, ru text, alt/transcript, provenance/license, links. Русский исходный; перевод только по отдельному решению. Не переводить ID, имена файлов, игровые пароли, коды и даты как смысловые значения. Рома — личные сомнения; Андрей — конкретные действия; мама — бытовые детали; ARCHIVE — короткие статусы. Проверять ссылки, хронологию, отличие свидетельства от факта, доступность, права, отсутствие исполняемой разметки. Не копировать пользовательские данные. Полная инвентаризация legacy и формальная схема остаются #56/#68.

## Legacy supplement
DAY_01.TXT: Roma name; DAY_02.TXT: Andrey name; DAY_03.TXT: identity uncertainty, close+confirm virtual crash. MEMORY.ARC: name gate, memory flag, sector 1107. SHIFT.TXT: 0317/0000/00; LETTER.TXT: draft to mother; DO_NOT_RESTORE.TXT: warning; LOG_17.DAT: damaged/restored variants. Dates unknown unless explicit source (SHIFT.TXT 17.11.1998; MEMORY.ARC text 17.11.1998 03:17). Source legacy-apps.js; personal.js counts 15 diaries and 11 archives including MEMORY.ARC. Actual access tests and full inventory remain. See LEGACY-INVENTORY.md.
