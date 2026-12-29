# Implementation queue — proposed, owner approval required before code
Large coherent packages; no CI bypass, no main changes. Dependencies are gates, not a promise to close every issue in one PR. Security work already in progress (#101) is not duplicated.
| Package | Scope | Exit criteria |
| --- | --- | --- |
| S1 Foundation | #36–45 #47 #7 #18 | architecture/storage contracts, security findings disposition, reproducible build, regression and browser evidence |
| S2 Engine | #56 #55 #41 #43 | all 12 legacy routes characterized, versioned state, atomic failure behavior, access graph, no new gates |
| S3 Vertical slice | #53 #60 #63 #81 #82 #67 | I.01–I.05 playable offline, text alternatives, approved assets, pilot evidence |
| S4 Campaign | #53–55 #59 #61 #64 #69–73 | five chapters, legacy endings unchanged, dialogue and access tests |
| S5 Optional world | #58 #62 #74–78 #66 | reuse games, museum/NG+ fail-closed, optional content never blocks endings |
| S6 Release readiness | #2 #3 #9 #10 #45–51 #65–68 #81 | full browser/manual/security review, provenance, accessibility, performance and release evidence |
| S7 Future concepts | #79 | separate owner decision after playtest; no commitment |
Before each package: current develop, issue claim, exact write scope, ADR if shared contracts, dependency checks. PR CI on exact head/base, review, merge develop, postmerge CI. Split only for genuine dependency or risk isolation. #4/#8 online work separate, no server activation. 
## Media gate (DR07)
For each SVG: strict XML parse, allowlisted tags/attributes, no DTD/entities beyond standard escaping, scripts/events/external URLs or executable references; compare hash/manifest, render at intended sizes, check contrast and text clipping, alt/transcript and provenance/license decision. Raster/audio: verify type/size, metadata, source/license, no real private data; offline and accessible fallback. Eleven candidate SVGs and five planned raster assets are not runtime-ready. No validation claimed here.
## Readiness decision
Planning baseline available; DR01/06/07/08/10 and full review remain open. No implementation authorization inferred. Actual durations and priorities reassess after S1 and pilot.
