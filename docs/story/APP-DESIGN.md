# Virtual applications — design package #64
Planning only. Existing contracts: docs/ARCHITECTURE.md, LEVEL-DESIGN.md, CLUE-MAP.md. No new runtime or dependencies.
| Application | Input / action | Result / fallback |
| --- | --- | --- |
| Recovery.exe | Existing virtual LOG_17.DAT recovery | restored; failure explicit; retain legacy gate |
| Search F3 | Text query | permitted source only; locked archives excluded |
| Trash | Virtual file ID | restore to valid parent or existing fallback; alternate clue if unavailable |
| Player | Approved synthetic media ID | local playback or transcript; never WinCapture recordings |
| Calculator | Numeric operands | basic arithmetic, no required puzzle or eval |
| BIOS | Existing boot/restart | status and skip; no real hardware |
| Terminal / task manager / scanner | Fixed virtual actions | SYSTEM-UTILITIES.md |
| File manager | Virtual ID | VIRTUAL-FS.md |
| Modem / browser / mail | Local route | RSD-NET.md |
| Observation archive | Approved media | MEDIA-DESIGN.md |
| Software center | Built-in app ID | SOFTWARE-CENTER.md |
Each app: empty, ready, busy, error, cancel and repeat states; keyboard/touch; text fallback. Shared registry #41, persistence #43, story #56 are dependencies, not implemented here. New actions must not implicitly finish legacy endings. Existing keys and startup guards remain. Acceptance: offline file:// and HTTP, reload, denied storage, old profiles, no external traffic or host access. Proposed IDs require registry review.
