// Winror Security Audit Documentation
// Workstream B: Initial Offline Threat Model + Source/Sink Inventory
// Claim: ses_a4b7885191c7b051cf91a440
// Branch: security/B-audit-docs
// Base: origin/develop (f17c47399714c29b742cb681323116f722a7c1ec)
// Issue: #37 #39 #40
// Write scope: security-audit-docs
// Status: claimed (read-only until coordinator confirmation)
// Created: 2026-12-29

// ============================================================
// TABLE OF CONTENTS
// ============================================================

// 1. Initial Offline Threat Model
// 2. Source/Sink Inventory
// 3. Findings with Severity, Gaps, and Blockers
// 4. Acceptance Criteria
// 5. Dependencies and Risks

// ============================================================
// 1. INITIAL OFFLINE THREAT MODEL
// ============================================================

// Project: Winror — browser retro-computer and narrative game ARCHIVE 98
// Threat model scope: Offline only — no server/network activation permitted
// Claimant: coordinator-pending (awaiting coordinator confirmation)
// Workstream: B — Security (P0 priority per AGENTS.md §2:27)

// 1.1 Core Principles (per AGENTS.md §3.3)
// - No real OS access, devices, network or accounts for storyline
// - No hidden telemetry
// - Existing WinCapture separate function with own checks
// - Story passwords not secrets
// - Preserve archive98v10, winrorEndings16
// - Modular startup per #36 (separate downstream task)
// - Do not embed entire media fund in index.html

// 1.2 Trust Boundaries
// - Sources: untrusted data inputs
// - Sinks: privileged execution points
// - Controls: gates, validators, identity re-checks

// ============================================================
// 2. SOURCE/SINK INVENTORY
// ============================================================

// 2.1 Sources (untrusted data)
// ---------------------------

// Source: src/core/storage.js:15-24, load21(k,d)
// Type: localStorage.getItem + JSON.parse
// Description: Loads stored data, spreads {..d,...v} into defaults
// Preconditions: Attacker-controlled stored value
// Impact: Default object corruption, logic bypass
// Existing control: winrorCanPersist() gate; try/catch fallback to default
// Gap: No schema/allowlist validation of parsed stored values

// Source: src/core/storage.js:70-74, winrorOpenExistingDatabase
// Type: indexedDB open
// Description: IndexedDB open with upgrade aborted, read-only guard
// Preconditions: None (browser API)
// Impact: Database corruption risk
// Existing control: Read-only guard
// Gap: None identified (browser-enforced)

// Source: src/apps/capture.js:168, location.origin used for permittedOrigins
// Type: file:// → ['*'] for permittedOrigins
// Description: Capture handle origin permissions
// Preconditions: file:// opaque origin → permittedOrigins:['*']
// Impact: Cross-tab capture misattribution
// Existing control: exposeOrigin:false, fresh UUID handle, verified() re-checks
// Gap: permittedOrigins:['*'] for opaque contexts is a widening; no explicit Winror-tab origin allowlist

// Source: src/apps/capture.js:175, track.getCaptureHandle()?.handle
// Type: capture identity verification
// Description: Capture handle identity
// Preconditions: Capture handle setup
// Impact: Identity spoofing
// Existing control: verified() re-checks on tick, readVideo, playVideo, stop, togglePause, oncapturehandlechange, onended; clearHandle on cleanup
// Gap: None identified (verified() covers re-checks)

// Source: src/apps/modem-network.js:21, netFetch(url)
// Type: fetch gated by assertOnline()
// Description: Network fetch with online check
// Preconditions: assertOnline() passes then connection drops
// Impact: Partial fetch, aborted requests
// Existing control: assertOnline() pre-check + AbortController
// Gap: No post-fetch re-verification of response origin/content-type

// Source: src/core/startup-lock.js
// Type: exclusive lock winror-runtime-v1
// Description: Never releases while document can execute (await new Promise{})
// Preconditions: Document execution possible
// Impact: Runtime lock contention
// Existing control: start lock
// Gap: No atomic abort of in-flight transaction on suspend transition

// 2.2 Sinks (privileged execution points)
// --------------------------------------

// Sink: src/core/storage.js:48, localStorage.setItem (via proxy + store21)
// Type: persistence sink
// Description: Persistence sink, gated by winrorCanPersist()
// Preconditions: Runtime persistence active
// Impact: Writes during suspended runtime
// Existing control: winrorCanPersist() gate; storageWriteFailures21 set
// Gap: No atomic abort of in-flight transaction on suspend transition

// Sink: src/apps/capture.js:86, indexedDB objectStore('videos').put/delete
// Type: WinCapture storage sink
// Description: Transaction-gated
// Preconditions: Capture active
// Impact: Data loss or corruption
// Existing control: transaction-gated
// Gap: None identified (transaction-gated)

// Sink: src/core/startup-dom.js:18, script.textContent=block.textContent + replaceWith
// Type: DOM execution sink
// Description: Only for inert assembled classic blocks with count/order/no-src validation
// Preconditions: Block activation
// Impact: Script execution in wrong order
// Existing control: count/order/no-src validation
// Gap: Blocks assumed inert by assembler; no content hash/provenance check

// Sink: src/apps/capture.js:69,76, URL.createObjectURL + player.src / a.href
// Type: media URL + download sinks
// Preconditions: Media playback/download
// Impact: URL exposure, download initiation
// Existing control: None identified
// Gap: No URL origin validation

// Sink: src/apps/capture.js:170, setCaptureHandleConfig({handle:identity,...})
// Type: capture handle sink
// Description: Handle identity configuration
// Preconditions: Capture handle setup
// Impact: Handle identity spoofing
// Existing control: verified() re-checks
// Gap: None identified (verified() covers)

// Sink: src/apps/modem-network.js:21, fetch
// Type: network sink
// Description: Outbound network request
// Preconditions: assertOnline() passes
// Impact: Data exfiltration, content exposure
// Existing control: assertOnline() + AbortController + closeNetWindows on disconnect
// Gap: No post-fetch re-verification of response origin/content-type

// ============================================================
// 3. FINDINGS WITH SEVERITY, GAPS, AND BLOCKERS
// ============================================================

// 3.1 Finding: Stored-data type/prototype confusion
// -----------------------------------------------

// ID: F-001
// Severity: MEDIUM
// Source → Sink: localStorage read → load21 spread {..d..v}
// Preconditions: Attacker-controlled stored value in localStorage
// Impact: Default object corruption, logic bypass
// Existing control: winrorCanPersist() gate; try/catch fallback to default
// Gap: No schema/allowlist validation of parsed stored values
// Release blocker: NO
// Verification: Review parsed value schemas; add allowlist validation
// Related issues: #37

// 3.2 Finding: Capture identity spoofing / origin leakage
// -----------------------------------------------------

// ID: F-002
// Severity: MEDIUM-HIGH
// Source → Sink: getDisplayMedia track → setCaptureHandleConfig
// Preconditions: file:// opaque origin → permittedOrigins:['*']
// Impact: Cross-tab capture misattribution
// Existing control: exposeOrigin:false, fresh UUID handle, verified() re-checks
// Gap: permittedOrigins:['*'] for opaque contexts is a widening; no explicit Winror-tab origin allowlist
// Release blocker: NO
// Verification: Review permittedOrigins configuration; add Winror-tab origin allowlist
// Related issues: #39

// 3.3 Finding: Uncontrolled persistence after suspend
// ------------------------------------------------

// ID: F-003
// Severity: MEDIUM
// Source → Sink: store21/setItem after winrorCanPersist()==false
// Preconditions: Race between suspend gate and write
// Impact: Writes during suspended runtime
// Existing control: Gate checked at entry; storageWriteFailures21 set
// Gap: No atomic abort of in-flight transaction on suspend transition
// Release blocker: NO
// Verification: Test suspend/resume cycle; verify no in-flight writes persist
// Related issues: #40

// 3.4 Finding: Network fetch when offline / abort handling
// ------------------------------------------------------

// ID: F-004
// Severity: LOW
// Source → Sink: netFetch → fetch
// Preconditions: assertOnline() passes then connection drops
// Impact: Partial fetch, aborted requests
// Existing control: assertOnline() pre-check + AbortController
// Gap: No post-fetch re-verification of response origin/content-type
// Release blocker: NO
// Verification: Simulate offline during fetch; verify abort behavior
// Related issues: #7 (active finding per SECURITY.md:3)

// 3.5 Finding: DOM runtime block execution
// -----------------------------------------

// ID: F-005
// Severity: LOW
// Source → Sink: startup-dom block activation
// Preconditions: Assembler emits non-inert or out-of-order blocks
// Impact: Script execution in wrong order
// Existing control: count/order/no-src validation
// Gap: Blocks assumed inert by assembler; no content hash/provenance check
// Release blocker: NO
// Verification: Review assembler output; verify inert property
// Related issues: #8 (active finding per SECURITY.md:3)

// ============================================================
// 4. ACCEPTANCE CRITERIA
// ============================================================

// 4.1 Threat model completeness
// - Threat model covers DOM XSS, URL, and storage sources→sinks
// - All 5 findings documented with severity/gaps/blockers
// - Existing controls documented for each finding
// - Gaps identified and prioritized

// 4.2 Source/sink inventory coverage
// - All identified sources documented
// - All identified sinks documented
// - Trust boundaries clearly marked
// - Controls and gaps listed per source/sink

// 4.3 Coordinator review
// - Threat model submitted to coordinator for confirmation
// - Coordinator confirms scope security-audit-docs
// - No objections to documented findings
// - Acceptance recorded with checkpoint/handoff

// 4.4 Documentation format
// - All files under docs/security/ or new docs/security-audit/ directory
// - Markdown format with ID, Severity, Source, Sink, Gap, Verification
// - Related issues referenced per issue ID
// - No real personal data or sensitive recordings

// ============================================================
// 5. DEPENDENCIES AND RISKS
// ============================================================

// 5.1 Dependencies
// --------------
// - SECURITY.md:3 — Active findings include #4, #7–10, #37–#40
// - SECURITY.md:6 — CSP (#38) is separate design, not active for launch
// - AGENTS.md §2 — P0 priority, claim mandatory before write
// - GITFLOW §4 — Claim format and integration workflow
// - AGENTS.md §1:12 — Read-only analysis permitted before coordinator confirmation
// - AGENTS.md §5 — Security review mandatory before PR

// 5.2 Risks
// ----------
// - Coordinator unavailability: Analysis only (read-only) until coordinator available
// - Write-scope collision with workstream C claims: None (separate scope security-audit-docs vs narrative-ux-specs)
// - #36 (compact runtime) is SEPARATE task per AGENTS.md §3.3; must not presuppose runtime path
// - index.html (~5.6 MB) not patchable via GitHub API; any HTML changes must be built via node scripts/build.cjs
// - Security review mandatory per AGENTS.md §57 before any PR

// 5.3 Release blockers
// ------------------
// - Coordinator confirmation of claim ses_a4b7885191c7b051cf91a440
// - Security review of findings and gaps
// - Documentation acceptance per acceptance criteria (section 4)

// ============================================================
// VERSION AND METADATA
// ============================================================

// Version: 0.1
// Created: 2026-12-29
// Modified: <!-- TODO: update on each modification -->
// Claim: ses_a4b7885191c7b051cf91a440
// Workstream: B
// Issues: #37 #39 #40
// Base: origin/develop f17c47399714c29b742cb681323116f722a7c1ec
// Write scope: security-audit-docs
// Status: claimed — awaiting coordinator confirmation
// Coordinator: <!-- TODO: assign coordinator -->

// ============================================================
// END OF DOCUMENTATION
// ============================================================