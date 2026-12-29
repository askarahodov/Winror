// Winror Security Audit: Findings Document
// Claim: ses_a4b7885191c7b051cf91a440
// Workstream: B — Security (P0)
// Branch: security/B-audit-docs
// Base: origin/develop f17c47399714c29b742cb681323116f722a7c1ec
// Issues: #37 #39 #40
// Write scope: security-audit-docs

// ============================================================
// FINDINGS F-001 THROUGH F-005
// ============================================================

// ----- F-001: Stored-data type/prototype confusion -----
// .Assertion: localStorage read via load21(k,d) spreads {..d,...v} into defaults,
//   creating prototype/type confusion risk when attacker-controlled values present.
// .Severity: MEDIUM
// .Source: src/core/storage.js:15-24, function load21(k,d)
//   .- localStorage.getItem(k) followed by JSON.parse(d),
//   .- result spread { ...d, ...v } into default object
// .Preconditions: Attacker can write arbitrary value to localStorage
//   .- e.g., via XSS, extension, or physical access to profile
// .Impact: Default object corruption, logic bypass, potential security escalation
// .Existing control: winrorCanPersist() gate; try/catch fallback to default values
// .Gap: No schema/allowlist validation of parsed stored values
//   .- No verification that stored data matches expected shape before spread
//   .- No type checking after JSON.parse
// .Release blocker: NO
//   .- Does not prevent runtime operation, only introduces corruption risk
// .Verification:
//   .- Review all localStorage read locations for shape validation
//   .- Consider adding a validateStoredValue(shape, value) helper
//   .- Add unit tests for load21 with malformed input
// .Related issues: #37
// .Affected code paths:
//   .- storage.js: load21(k,d) — all call sites
//   .- Any code relying on stored default merges

// ----- F-002: Capture identity spoofing / origin leakage -----
// .Assertion: file:// opaque origin assigned permittedOrigins:['*'] widens trust
//   .boundary, potentially allowing cross-tab capture misattribution.
// .Severity: MEDIUM-HIGH
// .Source: src/apps/capture.js:168, location.origin used for permittedOrigins
//   .- captureHandle.set permittedOrigins based on location.origin
//   .- For file://, location.origin is opaque, assigned '*'
// .Preconditions: User grants capture permission on a file:// URL
//   .- Tab A captures; Tab B (different origin) can also capture
// .Impact: Cross-tab capture misattribution; captured window may be
//   .- misassigned to wrong origin context
// .Existing control: exposeOrigin:false (prevents origin in JS),
//   .- fresh UUID handle via crypto.randomUUID(),
//   .- verified() re-checks on tick, readVideo, playVideo, stop,
//   .- togglePause, oncapturehandlechange, onended;
//   .- clearHandle on cleanup
// .Gap: permittedOrigins:['*'] for opaque contexts is a widening;
//   .- No explicit Winror-tab origin allowlist
//   .- Verified identity may be attributed to wrong tab/context
// .Release blocker: NO
//   .- Does not enable arbitrary code execution, but compromises
//   .- capture integrity and attribution
// .Verification:
//   .- Review permittedOrigins configuration for all capture contexts
//   .- Add Winror-tab origin allowlist if tab identity is critical
//   .- Test capture across multiple tabs; verify identity preservation
// .Release blocker: NO
//   .- Compromise captures integrity, not full code execution
// .Related issues: #39
// .Affected code paths:
//   .- capture.js:168 — permittedOrigins setup
//   .- capture.js:175 — getCaptureHandle().handle identity

// ----- F-003: Uncontrolled persistence after suspend -----
// .Assertion: store21/setItem writes may occur after
//   winrorCanPersist()==false race condition, leaving data in
//   storage during suspended runtime.
// .Severity: MEDIUM
// .Source: src/core/storage.js (store21/setItem),
//   runtime suspend/resume cycle
// .Preconditions: Suspend/resume cycle occurs during active write
//   .- Race: suspend gate checked at entry, but in-flight writes
//   .- may complete before full suspend
// .Impact: Data persistence beyond intended runtime boundary;
//   .- May include sensitive captured content
// .Existing control: Gate checked at entry;
//   .- storageWriteFailures21 set on failure
// .Gap: No atomic abort of in-flight transaction on suspend transition
//   .- No way to cancel pending writes when suspend initiates
//   .- No transaction journal to replay or roll forward
// .Release blocker: NO
//   .- Does not enable code execution, but violates runtime boundary
//   .- May cause data inconsistency on resume
// .Verification:
//   .- Test suspend/resume cycle with in-flight writes
//   .- Verify storage state after resume matches pre-suspend state
//   .- Add logging to track suspend/write/Resume events
// .Release blocker: NO
//   .- Breaks runtime isolation guarantee, but not code execution
// .Related issues: #40
// .Affected code paths:
//   .- storage.js — all write paths during suspend processing
//   .- capture.js — during capture suspend/resume

// ----- F-004: Network fetch when offline / abort handling -----
// .Assertion: assertOnline() pre-check may pass, then connection
//   drops mid-fetch, leaving aborted request without re-verification.
// .Severity: LOW
// .Source: src/apps/modem-network.js:21, function netFetch(url)
//   .- function netFetch(url) { return fetch(url) }
//   .- gated by assertOnline() at call site
// .Preconditions: assertOnline() returns true at start,
//   .- Connection drops during fetch execution
// .Impact: Partial fetch results, aborted requests, potentially
//   .- stale or incomplete data in storage
// .Existing control: assertOnline() pre-check + AbortController
//   .- AbortController handles network-level abort
// .Gap: No post-fetch re-verification of response origin/
//   .- content-type; no check if fetch completed successfully
// .Release blocker: NO
//   .- Does not enable code execution, data loss minor
// .Verification:
//   .- Simulate offline during fetch; verify abort behavior
//   .- Test with network quality variance
// .Release blocker: NO
//   .- Minor data completeness issue, not security critical
// .Related issues: #7
// .Affected code paths:
//   .- modem-network.js:21 — netFetch function and call sites

// ----- F-005: DOM runtime block execution -----
// .Assertion: Assembler may emit non-inert or out-of-order blocks,
//   causing script execution in wrong order without provenance check.
// .Severity: LOW
// .Source: src/core/startup-dom.js:18, block activation logic
//   .- Assembler count, order, no-src validation
//   .- Blocks assumed inert by design, no hash/provenance
// .Preconditions: Assembler processes src/blocks.json manifest
//   .- Manifest defines block order and wrappers
// .Impact: Scripts may execute in unintended order;
//   .- May violate expected runtime initialization sequence
// .Existing control: count/order/no-src validation
//   .- Assembler validates block count, wrapper order,
//   .- no inline script src attribute
// .Gap: Blocks assumed inert by assembler; no content hash/
//   .- provenance check to verify expected block identity
// .Release blocker: NO
//   .- Does not enable code execution, ordering violation only
// .Verification:
//   .- Review assembler output for block ordering correctness
//   .- Add content hash provenance if ordering is critical
// .Release blocker: NO
//   .- Ordering violation only, not code execution risk
// .Related issues: #8
// .Affected code paths:
//   .- startup-dom.js:18 — block activation and validation
//   .- blocks.json — manifest defining block order/wrappers

// ============================================================
// COORDINATOR REVIEW RECOMMENDATIONS
// ============================================================

// 1. Approve claim ses_a4b7885191c7b051cf91a440 for security review
// 2. Prioritize gap F-002 (permittedOrigins:['*'] widening, issue #39)
//    — This is the highest-severity finding (MEDIUM-HIGH)
// 3. Review gap F-001 (no schema validation, issue #37) — MEDIUM
// 4. Review gap F-003 (no atomic abort on suspend, issue #40) — MEDIUM
// 5. Review gaps F-004 and F-005 (LOW severity)
//    — Data integrity issues, not code execution risks
// 5. Confirm no real personal data or sensitive recordings in docs
// 6. Verify acceptance criteria (section 4 of initial-threat-model.md)
// 7. Set checkpoint/handoff date for security review completion
// 8. No release blockers identified (0 of 5 findings are blockers)

// ============================================================
// PRIORITY ORDER FOR COORDINATOR ACTION
// ============================================================

// Priority 1: F-002 — permittedOrigins:['*'] widening (issue #39)
//   — MEDIUM-HIGH severity — cross-tab capture misattribution
//   — Affects capture integrity and attribution
//   — Recommendation: Add Winror-tab origin allowlist

// Priority 2: F-001 — No schema validation (issue #37)
//   — MEDIUM severity — default object corruption risk
//   — Recommendation: Add validateStoredValue helper + tests

// Priority 3: F-003 — No atomic abort on suspend (issue #40)
//   — MEDIUM severity — runtime boundary violation
//   — Recommendation: Add suspend-aware write abort logic

// Priority 4: F-004 — No post-fetch verification (issue #7)
//   — LOW severity — data completeness issue
//   — Recommendation: Add post-fetch re-verification

// Priority 5: F-005 — No content hash provenance (issue #8)
//   — LOW severity — ordering violation only
//   — Recommendation: Add content hash if ordering critical

// ============================================================
// METADATA
// ============================================================

// Version: 0.1
// Created: 2026-12-29
// Claim: ses_a4b7885191c7b051cf91a440
// Workstream: B (Security, P0)
// Issues: #37 #39 #40
// Base: origin/develop f17c47399714c29b742cb681323116f722a7c1ec
// Write scope: security-audit-docs
// Status: claimed — awaiting coordinator confirmation
// Coordinator: <!-- TODO: assign coordinator -->
// Priority order for review: F-002 > F-001 > F-003 > F-004 > F-005

// ============================================================
// END OF FINDINGS DOCUMENT
// ============================================================