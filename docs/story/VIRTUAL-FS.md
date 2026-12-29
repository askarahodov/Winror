# Virtual file system — #69
Existing roots C:, D:, Загрузки, Рабочий стол, Корзина; fs98api uses stable IDs. Proposed E: removable simulation, R: reserved archive view; not host drives. Proposed logical catalog C:/SYSTEM, PROGRAMS, DOCUMENTS, LOGS; D:/BACKUP, RECOVERY, MEDIA. Paths are labels, never host paths. Do not relocate existing files or change winrorFS98v1 without #43 migration.
| Operation | Proposed rule |
| --- | --- |
| create/read | validate parent ID/type; permitted source only |
| copy | new ID, preserve source; story originals read-only in new workflow |
| move/rename | stable ID, reject cycles and collisions; no overwrite by default |
| trash/restore | existing behavior; restore to valid parent/fallback; protect mandatory clues through alternate source |
| purge | explicit confirmation; only virtual object; no real deletion |
| extract | existing archive access and atomic batch; repeated extraction no duplicates |
Visibility: I logs, II identity/copy, III camera notes, IV line, V recovery plan as suggested journal routes, not new restrictions on existing files. Locked archives remain excluded from search. New reserved view requires explicit story permission; deny unknown IDs. Original versions immutable in proposed workflow; working copy separate, no implicit ending. Test same names in different folders, missing parent, cycle, locked source, quota, reload, repeated extraction, old saves. Exact schema and E:/R: approval deferred to #43/#56.
