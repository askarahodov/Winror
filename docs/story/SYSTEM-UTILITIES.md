# System utilities — #70
All commands are fixed simulated actions; no shell, eval, subprocess, host filesystem or arbitrary code. Proposed grammar: command token plus optional single virtual identifier; reject unknown commands, separators, traversal, control characters, oversized input (proposed 256 chars). Resolve only permitted virtual IDs.
| Command | Parameters | Result / GUI alternative |
| --- | --- | --- |
| HELP | none | fixed command list / help |
| DIR | optional permitted folder ID | visible entries / file manager |
| TYPE | permitted text file ID | escaped text / viewer |
| STATUS | none | virtual session flags / system info |
| VERIFY | permitted evidence ID | compare authored metadata / journal |
No command changes legacy gates or writes files. Invalid input returns clear error, no side effects. Example: STATUS → virtual 03:17; VERIFY on CLOCK.LOG evidence → authored packet observation, not real checksum verification.
Task manager proposed process labels ARCHIVE, RSD, RECOVERY, MODEM; states idle/busy/paused/error are authored, CPU/memory labels explicitly simulated. Inspect only; no real process list or kill. Scanner checks authored anomaly records (time.repeat, sector.zero); no real malware claim, no quarantine of user files. GUI alternatives: journal, Recovery, file viewer. Mock layout: title, list/input, result, help/close; mobile stacked. Test unknown command, traversal, HTML payload as text, locked file, repeat, offline, keyboard. Actual parser and process registry deferred #41/#56/#37.
