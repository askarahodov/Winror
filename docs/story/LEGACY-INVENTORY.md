# Legacy characterization — #55 #56 #68 #77
Source snapshot 8c07dff0e2406750bcbc453cda79844d56fcd877. Static analysis, not runtime test. Sources src/core/legacy-apps.js, legacy-runtime.js, src/story/story.js, src/apps/personal.js.
| Ending | Normal route / conditions |
| --- | --- |
| end | Recovery 0317 → ARCHIVE MIRROR → final → end |
| stay | same route → stay |
| erase | same route → erase |
| transmit | same route → transmit |
| realization | MEMORY.ARC name gate → memory; restored; crashed (DAY_03 close and confirm); fragment 1107; unlocked not required |
| cycle | restored + unlocked; 03:18 or 0318 |
| operator | restored + unlocked + memory; 07 or 7 |
| backup | restored + unlocked + memory; confirm |
| zero | restored + unlocked; 0000 |
| callback | restored + unlocked + virtual modem online; confirm |
| camera0 | restored + unlocked + crashed; 00 or 0 |
| last | collection contains first 11 IDs; confirm |
Direct legacy final and ending dispatch lack their own gate; characterize reachable UI paths and direct dispatch separately. Do not silently add gates. erase calls remember, sets ended/ending and saves; no explicit FS deletion in that function. New Game removes archive98v10 then reloads; errors swallowed. Test actual storage before promises. last sets clock text 08:00; date is narrative text, not proven clock date update.
## Existing games
snake19: 15×15 canvas, arrows/buttons, 150 ms timer, reset local state; document key listener checks connected/visible not focus, cleanup on detached canvas at next tick. mines19: 8×8, 10 mines, first reveal excludes neighbors, contextmenu flags, reset invokes mines19. ttt: 3×3 two local players, win/draw, reset invokes openFile('ttt'). All listed in games and GameZone. Reuse, not duplicate.
Tests: active window only; keyboard/touch flag alternative; reset and window reuse; close/minimize/reopen; timer/listener cleanup; no story progress dependency; no real network. Static observations are not reproduced defects.
## Remaining gates
Characterization tests for all 12 routes, storage failure, old saves, access predicates and reset; verify full dispatcher wrappers and persistence. DR01/06/08/10 remain until evidence. No runtime change.
