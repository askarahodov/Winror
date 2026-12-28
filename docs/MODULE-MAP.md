# Issue #18 — инвентаризация и границы модулей

Основа: develop d2699c4ee7964887051e71cf168a87489d200440, index.html blob d45948066cb29924ef3638acfe398a00f9e9e599. Инвентаризация статическая, не полный граф вызовов. Порядок блоков и атрибуты должны сохраняться дословно. 23 script, 25 style. Встроенные data URI: 12 audio/mpeg, 1 image/jpeg, 2 image/png (число текстовых вхождений). Основной script содержит 5182845 символов, включая крупные ресурсы.

## Порядок блоков
| № | Тип | Имя | Строка | Символов | Атрибуты |
|---|---|---|---:|---:|---|
| 1 | style | base-style | 1 | 11281 | — |
| 2 | script | legacy-runtime | 23 | 5182845 | — |
| 3 | style | power-style | 145 | 341 | — |
| 4 | script | power-boot | 145 | 1267 | — |
| 5 | style | drag-style | 147 | 121 | — |
| 6 | script | drag-placeholder | 147 | 64 | — |
| 7 | style | context-menu-style | 149 | 319 | — |
| 8 | script | desktop-shortcuts | 149 | 5534 | — |
| 9 | style | context-menu-refresh | 164 | 1001 | — |
| 10 | style | power-refresh | 164 | 1766 | — |
| 11 | script | power-led | 166 | 1221 | — |
| 12 | style | desktop-refresh-style | 168 | 2567 | — |
| 13 | script | desktop-brand | 190 | 1090 | — |
| 14 | style | wallpaper-style | 192 | 1249 | — |
| 15 | script | wallpaper-wrapper | 204 | 240 | — |
| 16 | style | explorer-style | 206 | 1440 | — |
| 17 | script | explorer-wrapper | 208 | 2452 | — |
| 18 | style | filesystem-style | 212 | 469 | — |
| 19 | script | filesystem | 212 | 7409 | — |
| 20 | style | window-title-style | 225 | 1129 | — |
| 21 | script | explorer-navigation | 227 | 4162 | — |
| 22 | style | online-style | 230 | 845 | — |
| 23 | script | error-audio-online | 233 | 42133 | — |
| 24 | script | capture | 281 | 16668 | id="winror-capture-test13" |
| 25 | script | online-apps | 440 | 8510 | — |
| 26 | script | profile-sync | 454 | 3213 | — |
| 27 | style | video-style | 456 | 976 | — |
| 28 | script | video-app | 459 | 9801 | — |
| 29 | style | stable-shell-style | 493 | 9788 | id="winror-stability6" |
| 30 | script | stable-shell | 569 | 7168 | — |
| 31 | style | crt-style | 610 | 408 | id="wr-soft-crt-edges" |
| 32 | style | modem-style | 625 | 753 | id="winror-modem-test9" |
| 33 | script | modem-network | 634 | 148153 | id="winror-modem-test11" |
| 34 | style | network-style | 734 | 1051 | id="wr-network11" |
| 35 | style | capture-style | 746 | 645 | id="wr-capture12" |
| 36 | style | permissions-style | 753 | 957 | id="wr-permissions13" |
| 37 | style | bios-style | 761 | 1524 | id='wr-bios14' |
| 38 | script | bios | 777 | 7405 | id='winror-bios14' |
| 39 | style | restart-style | 860 | 166 | id='wr-restart15-style' |
| 40 | style | story-style | 861 | 984 | id='wr-story16' |
| 41 | style | personal-style | 870 | 1801 | id='wr-personal17' |
| 42 | script | personal-data | 872 | 9544 | id='wr-personal17-data' |
| 43 | script | personal | 918 | 7460 | id='wr-personal17' |
| 44 | script | story | 958 | 9144 | id='winror-story16' |
| 45 | style | search-style | 1039 | 1524 | id='wr-search18-css' |
| 46 | script | search | 1041 | 7609 | id='wr-search18' |
| 47 | style | icons-style | 1101 | 799 | id='wr-icons19-css' |
| 48 | script | icons | 1103 | 61016 | id='wr-icons19' |

## Карта зависимостей (наблюдаемые связи, направление потребитель → поставщик)
- Legacy runtime → DOM shell, audio, localStorage; предоставляет win, focusWin, openFile, boot, load21, store21, appIcon и игровые данные.
- Power/desktop wrappers → boot, openFile, desk, menu, sys22, apply22; меняют функции последовательно, порядок значим.
- Explorer wrapper → win, pixelIcons, openFile; filesystem → load21/store21, win, appIcon, dl20/persist20, create10, transfer98, openFile.
- Explorer navigation → window.fs98api, openFile; stable shell → desk/menu/monitor, load21/store21.
- Capture → win, browser permission/media APIs, IndexedDB; modem/network → browser fetch/AbortController, shell, audio; online apps → network and API endpoints. Не активировать сервер.
- Personal data → personal UI; personal UI → window manager, virtual filesystem, saved progress; story → shell/boot, personal progress and saved endings; search → desktop/menu, personal data and virtual files; icons → desktop/menu and DOM observation.
- Storage schema remains unchanged; do not rename keys, move file origin or convert scripts to ES modules yet.

## Migration decision
All 48 original blocks are now externalized by the mechanical extraction. The HTML shell preserves wrapper tags, attributes, and ordering. The large legacy runtime is still a single classic script, but its embedded multimedia is separated. All 15 data URIs are generated from binary files; the largest music asset is stored as 18 ordered binary parts to fit connector transport. See BUILD.md. Byte identity is checked against the baseline; clean-room assembly and negative tests are mandatory. No semantic refactor or runtime network changes are included. Next: define explicit interfaces and separate legacy runtime by domain in small PRs, and prepare a release-artifact workflow. The dependency map above remains a static inventory, not a complete call graph.
