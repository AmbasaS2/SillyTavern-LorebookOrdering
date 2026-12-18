# 📚 Lorebook Ordering - Version History

## 2.2.4-ambasa.42 — budget reporting fix (version unchanged)

- Count unique pre-admission and final-scan budget exclusions together in the overview and per-book cards, while retaining the separate diagnostics.
- Match shared Jev usage to the named-outlet budget rules.
- Reuse an otherwise identical, unexpired Jev judgement when only the total injection cap changes; always rerun budget admission.

## 2.2.4-ambasa.41

- Jev can now select original paragraphs from ordinary lore and Scene memories in the existing request. Partial injection remains optional. Uncertain or incomplete decisions keep the full entry.

## 2.2.4-ambasa.40

- Add Cautious selection between Strict and Balanced. The new built-in prompt includes essential lore and clearly useful details for the imminent reply, while skipping general scene enrichment. Existing presets, the Balanced default, custom prompts, independent Bonus behavior and all token budgets stay unchanged.

## 2.2.4-ambasa.36

- Open debug logs in a native SillyTavern popup instead of expanding the settings panel.

## 2.2.4-ambasa.35

- Add bounded, on-demand diagnostic logs with filtering, copy and clear.
- Keep raw conversation and API data out of diagnostics.

**← [Back to README](README.md)**

## Unreleased — Persistent book manager list

- Open every primary/additional character-linked book plus previously saved managed books, without depending on the World Info editor selection. Move Show all lorebooks directly above the add picker; it continues to filter the picker only.
- Persist a names-only managed index. X excludes a book from automatic listing without changing its content, activation, or saved settings. Re-add and Save restores it. No bulk file writes. Older saved settings are discovered once using serial, cancelable metadata reads (cold host responses contain the full book, but only metadata is retained). Subsequent opens read visible books only; new or previously failed names can be inspected.

## Unreleased — Per-book always-on controls

- Remove the redundant top-level protection checkbox. The four per-book policies now expose a real default/no-extra-protection choice. Legacy global protection remains effective for unmodified inherited books and is shown as Protect; an explicit normal policy overrides it for that book only. No bulk lorebook migration, no change to Jev's own always-on accounting.
- Reuse the existing settings save and scan hooks; no new listeners, requests or observers.

## Unreleased — Per-book settings layout

- Group book settings into compact theme-aware callouts for order/budget, always-on policy, Jev, vector threshold and the existing lazy group drawer. Use plain regular-weight radio rows for book-level reading and always-on choices; preserve shared Jev reading cards.
- Rename the visible priority setting to priority score (5 highest, 1 lowest, default 3) and add its existing help popup to desktop, mobile and group priority controls. Stored priority values, ordering, budget rules and event wiring are unchanged.

## Unreleased — Jev request mode

- Add opt-in single-request preference in Jev injection settings, available only for TypeSafe direct (including saved direct Custom profiles). Automatic splitting remains the default (56K/28K estimates); NanoGPT never receives the long-context header.
- Use regular requests when possible, otherwise plan with a 230K estimated request/question target and the official `TypeSafe-Danger-Zone-Long-Context: true` header. Long requests allow up to 120 seconds; regular requests retain 60 seconds. Explicit size rejection splits only the pending batch and removes the header once a split fits regular limits.
- Keep review-scope thresholds, reading modes, budget and prompt semantics unchanged. Include the request preference in decision cache identity. No extra provider calls or observers. Offline tests cover planning, routing and settings; live long-context speed and quality are not verified.

## Unreleased — Jev settings callouts

- Split connection, injection and advanced settings into independent theme-aware collapsible callouts. Only the connection section opens automatically for an unconfigured connection; configured connections start collapsed. Preserve all existing settings, controls and request paths. Update locale titles and host UI regression coverage.

## Unreleased — Direct Jev control polish

- User confirmed a successful live direct TypeSafe connection test. Keep the explicit test button; present saved keys as a fixed visual mask without retrieving secret values. Align key save, test and save status in one row.
- Remove the experimental label and verbose inline test explanation from direct connection controls. Keep a short usage hint on the test button. Make connection and injection settings collapsible, closed by default for configured connections.
- Preserve the existing recall and key-storage paths; add offline host coverage of the native direct-response path, the explicit test and subsequent RP injection. Live full RP verification remains separate.

## Unreleased — Dedicated TypeSafe key entry

- Keep the connection-profile default; add an independent TypeSafe direct mode with native vault key registration and optional synthetic test. Store only the key ID in STLO. New hosts save inactive; legacy hosts restore the previous active Custom ID where available and warn otherwise.
- Reuse the settings dialog and existing generation path; no automatic provider calls, global listeners, or plugin. Existing profiles, budgets and review modes stay unchanged. Real provider verification pending.

## Unreleased — Experimental direct TypeSafe Jev transport

- Add a separate fixed TypeSafe Custom profile route, reusing a selected SillyTavern vault key ID without reading or storing the raw key in STLO. Pin Jev 1.14.0 and parse native answers and usage. Uses the legacy Custom transport's query suffix behavior; future host changes may disable it.
- Existing NanoGPT profiles, selection, budgets, caches and failure behavior remain. No server plugin, extra generation calls or global listeners. A direct-only, user-triggered synthetic connection test sends one potentially billable question and no RP data.
- Offline routing and credential tests only; actual TypeSafe API compatibility and billing require user-side validation. No release/version change until verified.

## 2.2.4-ambasa.29 — NanoGPT balance-enabled and native Jev profiles (2026-12-04)

- Allow the documented standard NanoGPT API and its legacy URL in addition to the existing subscription-only Custom profile. Keep credentials endpoint-bound and do not support direct TypeSafe keys or arbitrary servers.
- Label subscription-only versus balance-possible profiles and explain billing in all eleven UI locales. No automatic endpoint switching or paid fallback; existing subscription profiles are unchanged.
- Accept native NanoGPT connection profiles with an explicitly saved key on hosts that support managed Custom credentials. Resolve only the selected NanoGPT vault ID on the standard endpoint and preserve the Jev questions format without inheriting RP provider or billing overrides.
- Retain the same Jev model, request format, retry behavior, budgets and retrieval paths. Add offline routing, credential isolation and rate-limit regression tests. Live provider billing is not exercised by these tests.

## 2.2.4-ambasa.28 — Per-book always-on policy (2026-12-03)

- Add mutually exclusive Inherit, Protect, Guarantee and Exempt choices with localized help in book Advanced settings. Keep the global protection default and all stored entry flags.
- Guaranteed constants are admitted first and charged to both World Info and book budgets even when over cap; exempt constants do not charge either budget. Jev limits and native activation rules remain independent. Whole-book exemption takes precedence.
- Reuse the existing scan and dialog paths; no new listeners, observers, polling or provider calls. Requires structured World Info scan support. Switching policies may cause native timed effects to be re-evaluated once.
- Browser report regression now waits for the existing lazy details rendering before checking the exact provider usage value.

## 2.2.4-ambasa.27 — Per-lorebook budget exemption (2026-12-03)

- Add Ignore budget to the maximum-injection selector; no number is required. Keep saved entry flags, native activation conditions and Jev's separate cap.
- On hosts with structured World Info scan support, use generation-local reservations and the existing per-loop trimmer so exempt text does not consume the shared World Info budget. No new polling, listeners or AI requests.
- The model context limit remains unchanged. Switching the mode can cause native sticky/cooldown effects to be re-evaluated once due to changed scan-entry hashes.

## 2.2.4-ambasa.24 — Consistent compact form styling (2026-12-02)

- Keep the standard Memory Books-style popup size and all three tabs. Give book names the full row in standard and narrow popups, with aligned priority and injection fields below.
- Apply a common theme-scaled control height and typography to inputs, selects and action buttons. Keep secondary descriptions readable and simplify focus styling without disabling keyboard access.
- Refine Jev radio options and field spacing. No changes to retrieval, generation, persisted data or menu behavior.

## 2.2.4-ambasa.23 — Match the Memory Books workspace (2026-12-02)

- Restore the standard SillyTavern popup dimensions used by Memory Books Sloth mode; keep expanded prompt editors separate.
- Use compact, left-aligned tabs and native theme buttons. Display total lorebook budget inline at normal text size; consolidate budget guidance into one help control.
- Use the actual available panel width for responsive book rows and a full-width lorebook picker. Preserve all settings and generation logic.

## 2.2.4-ambasa.22 — Compact, theme-scaled unified settings (2026-12-02)

- Use the host font scale for tabs, labels, fields and buttons; reduce oversized totals, headings, spacing, and controls across all three tabs.
- Keep the native budget list with compact fields, a transparent remove icon and a full-width lorebook picker on narrow screens. Place add and save beside each other on mobile.
- Keep the original menu icon, settings behavior, generation, prompt handling and existing report stages. No runtime JavaScript changes.
- Validate actual touch/mobile Chromium sizing and retain desktop layout and settings regression coverage.

## 2.2.4-ambasa.21 — Restore the original scales menu icon (2026-12-02)

- Keep the native Font Awesome scales icon in the extensions menu, with the plain localized label. The sloth emoji remains in the unified popup title only.
- No layout, search, budget, or settings changes.

## 2.2.4-ambasa.20 — Restore native extension-menu styling (2026-12-02)

- Restore the original native menu-row element instead of an HTML button, retaining the unified settings entry.
- Use one sloth icon in the host's standard icon slot and a plain localized label. Keep the popup title, three tabs, top-bar report shortcut and all generation/settings behavior unchanged.
- Add regression coverage for opening the actual extension menu and selecting the entry under mobile/desktop layouts.

## 2.2.4-ambasa.19 — Unified settings and read-only search results (2026-12-02)

- Restore the approved unified budget, Jev recall and search-results tabs; preserve edits across tabs and open the report from the existing top-bar shortcut.
- Edit priorities and all four budget modes inline, with percentage token previews and responsive mobile rows; expand book-specific advanced controls when needed.
- Keep character activation separate from shared Jev settings, and show the three existing review scopes with descriptions. Automatic switching is no longer labeled experimental; partial injection retains its experimental label.
- Present activated lore, budget usage, actual-injection evidence and collapsible diagnostics; open the current saved lore text on demand.
- Exclude the unfinished detached search-comparison feature from this release. Preserve native generation, existing Jev search and injection algorithms, and settings. Preserve the earlier work in the backup branch.
- Improve pass-through behavior for unrelated fetch requests, lazy-load popup styles and report details, and protect edited book fields against stale settings writes.

## Unreleased — review fixes (2026-11-30)
- Reserve Jev's constant-entry budget only when native character/trigger/decorator conditions do not definitively reject the entry. Unknown timing and probability retain conservative native handling.
- Freeze small budget scalars, speaker, protection and generation selection for each native scan's sorted-entry array. Read cached metadata once per book (no book fetch or full entry clone); concurrent saves and recursive scans cannot change already captured caps. No tokenization on default-only scans.
- Claim only one entries-loaded event per native vector pass, before any await, leaving subsequent overlapping lookups intact. ST 1.19.1 does not identify event callers: if a foreign lookup occurs first, the original ambiguity remains. Do not add polling, another vector query, a native function patch or an extra scan to infer the caller.
- The host's early shared-budget rejection still precedes STLO's structural per-book trim. Re-admitting skipped entries would require a new supported admission hook or risky extra scanning/tokenization; retain native behavior and document the limitation rather than introducing a performance regression.
- Preserve other books' pending native saves by writing and verifying only the selected book through the host's World Info endpoint, then emitting its existing update event and rebinding the selected editor.
- Keep native vector pass ownership generation-local; wait for an older in-flight pass only on overlap, with cancellation/timeout. For distinct threshold groups, filter an exactly matched native activation receipt before core consumption; unrelated or unverifiable events retain native behavior. No added query.
- Reconcile structurally identified discarded recursive text in the public scan budget and stop a plain recursion pass when every source was removed. ST 1.19.1 populates a private recursive buffer before its public scan event: mixed retained/discarded sources can still trigger later matches. No core patch, extra scan, polling or provider request is introduced. The existing UI warning remains accurate.
- Preserve the empty-scan generation ownership fix in PR #18. Same-page write lanes do not lock other browser/device writes. Rollback: revert this review-fix commit.

## 2.2.4-ambasa.17 — Jev exact-copy priority (2026-12-01)

- With the built-in Jev prompt, give distinct selected memories budget priority over exact static copies. Copies retain their original entries and remain eligible when budget permits.
- Preserve custom prompts, conditional entries, the three evaluation modes, and existing per-book and shared budget ceilings.

## 2.2.4-ambasa.16 — Popup and selection UI (2026-12-01)

- Scope STLO dialogs to compact 420px, standard 540px and editor 680px widths, with responsive viewport margins and scrolling.
- Improve native priority, budget and Jev preset choices with visual cues and theme-aware colors; clarify Korean UI labels. Preserve existing settings, prompts, recall, budget and lifecycle behavior.
- Verification: 115 Node tests passed; both [adaptive Jev CI](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/actions/runs/46576340149) and [standalone ST host CI](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/actions/runs/46576340074) passed, including the 1280/390/320px viewport checks. Physical mobile devices remain untested. [PR #22](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/pull/22).

## 2.2.4-ambasa.15 — English locale startup (2026-11-30)

- Load the shipped English catalog directly for English regional locales. Existing language mappings and fallback behavior for other locales are preserved.

## 2.2.4-ambasa.14 — UI localization and toast language (2026-11-30)
- Use the current SillyTavern UI locale for toast labels, report modes, HTTP error messages and number/date formatting. Localize remaining UI and accessibility strings, including detached controls, and normalize locale aliases with an English fallback.
- Complete all 11 locale dictionaries. The update changes presentation and version metadata, not recall, budget logic, saved settings or prompt behavior.
- Verification from [PR #15](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/pull/15): 343 matching keys per locale, matching placeholders, syntax checks, and isolated JavaScript checks for locale resolution, detached-element translation, error interpolation and report formatting. Actual desktop/mobile SillyTavern runtime was not tested for this update. Rollback: revert PR #15 if a runtime regression is observed.

## 2.2.4-ambasa.13 — Verified native editor synchronization (2026-11-30)
- Distinguish the verified settings-save/native-editor rebind fix merged in #14 from the earlier .12 build. No additional recall or budget logic, storage schema, styling, monitoring, or provider calls are introduced by this version-only commit.
- Verified ST 1.19.1 with all three Sloth extensions: native edit retains the STLO budget, per-member group overrides, alternate chats, Jev failure/stop recovery and swipes, and native vector recall with Jev disabled. Six offline host scenarios passed without uncaught browser errors; [joint CI evidence](https://github.com/AmbasaS2/lore-manager/actions/runs/46349695591), [95 standalone tests](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/actions/runs/46346475398). Provider quality, real device Safari/Termux, and cross-device atomic writes are not certified.
- Rollback of this metadata change: 441c2c0. Rollback of the native editor rebind itself: 8a9c197 (code only; retain user lorebooks and settings).

## 2.2.4-ambasa.12 — Clearer Jev UI wording (2026-11-29)
- Clarify assessment, Jev selection, budget admission, actual activation and confirmed RP injection; separate injection budget usage from AI assessment usage.
- Improve Korean and English labels/help, including the distinction between reading and injection budgets; preserve translation keys and placeholders. Refresh matching README illustrations.
- Presentation strings only in index.js; no changes to recall, scan, budgets, persisted settings, bonus criteria, or metrics. Static localization coverage and exact presentation-only diff checked; live host/mobile rendering not exercised.
- Rollback: restore the pre-wording commit e5eb0ab (extension files only).

## 2.2.4-ambasa.7 — Readable Jev report (2026-11-27)
- Group activation, shared budget usage, provider-reported search usage and final RP evidence into separate readable summaries; show elapsed time in seconds and known budget usage as a progress bar.
- Keep book, recent-run, candidate, partial-injection and technical details in closed native disclosures with consistent alignment. Preserve missing and provisional values, and do not equate activation with confirmed final RP inclusion.
- Report-only presentation and localization (11 languages); no change to recall, settings, budget logic, measurement contracts or other extensions. No new observers, polling, token measurements or AI requests. 83 Node tests, syntax check and eight isolated Chrome layout checks passed.

## 2.2.4-ambasa.4 — UI localization
- Localize the remaining Korean-only menu and vector/budget help labels using the existing 11 locale files; resolve base locale aliases and keep English fallback. No saved settings or recall behavior changes.

## Branding update (2026-11-26)
- Renamed the fork to Lorebook Ordering for Sloths (게으름뱅이를 위한 로어북 예산 관리기). Existing menu labels, settings, identifiers and install URL are unchanged.

## 2.2.4-ambasa.1 — optional WorldInfo Info Jev source display (2026-11-25)
- Reapply only the display receipt to the current multi-source ranked recall implementation; report the copied, applied keys from the real scan to an optional viewer.
- Preserve the current priority, cap, recursion, vector, retry and insertion-order paths; no additional observer, polling, scan, API call or persisted lore changes.
- Node regression suite: 50 passing in isolation, plus paired receiver checks. Real installed ST/Termux/iOS not exercised. Rollback: restore previous extension code only.

## Ambasa fork — opt-in and budget stability (November 25, 2026)
- Always-on budget protection is opt-in; existing explicit settings are retained. Without effective custom ordering, preserve native lorebook source precedence and insertion values. Reserve constant budget only on scan copies and restore temporary flags at final assembly.
- Count only constants fitting applicable ceilings during Jev planning, including caps of other active books. Reserve actual Jev picks for the native scan and enforce all three applicable ceilings, including zero-pick runs and actual native special entries in managed books. Explicit native budget exemptions remain exempt from native/book caps, but not from the managed-book Jev cap. Outlet handling is unchanged.
- Keep native chat/file vectors and excluded-book vectors. In all-entries mode omit only complete Jev-managed World Info collections; retain a whole collection when a special entry needs native vectors. No deletion or rebuilding of stored vector indexes.
- Validate invalid Jev budget values instead of silently resetting. Remove unsafe pre-scan truncation on older hosts lacking the structured scan event. No new UI observers, polling or redraw loops; prompt editor layout and implementation are unchanged.
- Validation: 48 Node tests and isolated Chromium checks at 1024px, 460px, and 360px passed. Native-host scan and vector behavior are simulated; actual installed SillyTavern and NanoGPT live calls remain unverified. Manifest unchanged.

## Ambasa fork — compact Jev settings (November 25, 2026)
- Unify the Jev menu and dialog title as Lorebook Jev Recall (로어북 Jev 호출).
- Use a per-character checkbox and compact, container-width-responsive two-column input groups; stack fields on narrow screens.
- Preserve the prompt editor, model, generation logic, and stored settings. No new observers or redraw loops.
- Validation: 36 Node tests and isolated Chromium checks at 1024px, 460px and 360px passed. Prompt editor markup, CSS and behavior are unchanged. Installed SillyTavern verification remains pending.

## Ambasa fork — multi-lorebook manager (November 25, 2026)
- Open the budget manager directly, with collapsible book cards and live priority/budget summaries. Add linked books by default, or show all books; remove only editor cards without touching lore or connections.
- Move the global always-on protection control to the manager header. Keep per-book advanced and group settings independently scoped with unique control IDs.
- Stage settings until save, validate changes before writing, and merge only changed fields into current books. Verify each native save against persisted values; partial failures stay open for retry without resaving completed cards. Native save notifications are not duplicated.
- Existing generation, Jev, priority and budget engines remain unchanged. Native disclosure controls and event handlers only; no new observers, polling or global redraw loops.
- Validation: Node tests and isolated Chromium multi-card checks at 1024px and 360px passed. Actual installed SillyTavern and live persistence verification remain pending.

## Ambasa fork — character cards (November 25, 2026)
- Replace five priority-group panels with one card per configured character. Add or remove cards without rebuilding the others; prevent duplicate selections.
- Keep each character's saved priority, order adjustment and other stored fields. Unopened drawers preserve overrides; explicitly removing all cards saves an empty map.
- Move the only-when-speaking switch into the group chat drawer. Use native disclosure controls and lazy mount with no observers or polling.
- Validation: 31 Node tests passed; isolated Chromium checks at 1024px and 360px passed, including existing override preservation, independent edits, deletion, cancellation and adjacent Jev/budget controls. Live SillyTavern validation remains pending.

## Ambasa fork — simplified settings (November 25, 2026)
- Restore global always-on protection to the selected lorebook budget dialog. Save it separately from book data; the picker only selects a book.
- Align group priority and order-adjustment help icons with their labels.
- Display the current character on one line; single-character Jev now has On/Off only and defaults to Off when unset. Explicit choices and group book flags are preserved.
- Show three built-in selection styles only; custom prompts remain independently selectable in the prompt library. Display the actual reading-limit status without adding observers or polling.

## Ambasa fork — full-text Jev recall (November 25, 2026)
- Full recent dialogue and candidate text by default; 20 recent messages, optional reading limits. Legacy default 6/1400/960 migrates to 20/0/0; non-default values are retained. Existing custom selection prompts are preserved, with old transport wording adapted at runtime.
- Shared dialogue and ordinary always-on background; one independent question per candidate. Preflight estimates plan batches at 56K/28K; explicit provider size rejection splits further, normal errors require retry/cancel. No partial selection can reach RP.
- Unified book budget: an explicit existing cap also becomes the preferred Jev allocation. Old separate reserve values are left in saved books but no longer used; no new cap is invented.
- Hide per-book Jev controls for characters with Jev disabled; retain hidden settings and legacy/group controls. Move global always-on protection to the book picker. No new observers, polling or redraw loops.
- Expanded latest-run diagnostics: planned/completed batches, unassessed candidates, reading-limit truncation, estimated and reported token usage.

- Validation: 30 Node tests and isolated Chromium UI checks at 1024px and 360px passed. Live NanoGPT and installed SillyTavern validation remain pending. Manifest version unchanged.

## Ambasa fork — review build (November 25, 2026)
- Optional per-book Jev exclusion and preferred budget; unchanged defaults.
- All-entries or native candidate recall, adjustable excerpts and editable decision presets.
- Explicit Jev retry/cancel before RP generation; no automatic retries.
- Event-only latest recall diagnostics and compact help icons.
- Separate book settings and character/global Jev settings into independent menu entries. Explicit On/Off and inherited legacy settings retain the existing per-character storage; book settings no longer write global values. Section dividers and responsive field layout added.
- Use a common book-open menu icon, consistent Jev naming, equal-width injection controls, and horizontal advanced action buttons.
- Add a named Jev prompt library with the Memory Books editor layout: full view, save/rename/save as, JSON import/export and delete. Migrate the active legacy prompt without changing its criteria; stage all changes until Save Settings. Built-in strict/balanced/generous prompts are unchanged.
- Node tests: 25 passing. Isolated Chromium host harness: 1024px and 360px layout, prompt editing/switching/save/cancel passed. Actual installed SillyTavern and live API not exercised. Manifest version retained pending release verification.

## v2.2.4 (September 24, 2026)
- **🪲Bugfix:** Entries removed for budget reasons during recursion returned for rescan each time, causing infinite loops. Fixed.

## v2.2.3 (December 23, 2025)
- **🌐 Internationalization:** Added localisation: French and German.

## v2.2.2 (December 2, 2025)
- **🪲Bugfix:** Checking group chat box should not affect single chats. Fixed.

## v2.2.1 (December 1, 2025)
- **✨Tweak:** Await entry load and re-order properly at WI loaded instead of backgrounding.

## v2.2.0 (November 23, 2025)
- **✨Enhancement:** New setting: "random trim" will randomly trim entries (instead of based on order). Intended for memory lorebooks, random-event lorebooks, world-flavor lorebooks, etc to inject some randomness into recall. When randomTrim is false (default), entries are trimmed based on order (lowest order is trimmed first).

## v2.1.0 (November 23, 2025)
- **✨Enhancement:** THANK YOU @Wolfsblvt for [this PR](https://github.com/SillyTavern/SillyTavern/pull/4797#issuecomment-3568450453) which added the `WORLDINFO_SCAN_DONE` event! 💖 That enabled us to SIGNIFICANTLY speed up STLO. 💖💖💖 This extension is backwards compatible, but you will need the above PR (currently in ST staging, hopefully will be in ST 1.15.0 release) in order to see the speed improvements.

## v2.0.1 (November 8, 2025)
- **🪲Bugfix:** Guard crashing on chat load

## v2.0.0 (November 7, 2025)
- **BREAKING CHANGE:** Removed check for insertion strategy. If STLO is on, it will work.  Strategy no longer matters.
  - early empty of chat lore and persona lore to move them to global to stop ST from reading chat/persona first despite order.

## v1.8.0 (October 26, 2025)
- **✨Enhancement:** Added slash command `/stlo`. 

## v1.7.0 (October 20, 2025)
- **🌐 Internationalization:** Added localisation. 
  - Simplified/Traditional Chinese
  - Japanese
  - Korean
  - Russian
  - Malay
  - Indonesian
  - Spanish

## v1.6.4 (October 16, 2025)
- **🪲Bugfix:** Removed dead code

## v1.6.3 (October 11, 2025)
- **🪲Bugfix:** Refresh LB after save

## v1.6.2 (October 13, 2025)
- **🪲Bugfix:** Additional bugfixes and improvements
- **🔧Optimization:** Log trimmed entries for better performance

## v1.6.1 (October 11, 2025)
- **🪲Bugfix:** Fix max context retrieval

## v1.6.0 (October 11, 2025)
- **⚙️Reimplement Budgets:** Reimplemented budgeting system

## v1.5.0 (October 11, 2025)
- **❗Refactor:** Refactored to read from worldInfoCache instead of loadWorldInfo.

## v1.4.1 (September 29, 2025)
- **🔧 Fix name/avatar name mismatch:** Fixed priority mismatch in name/avatar name clash resolution
  - if avatar name and char name differed, storage vs detection methods differed 
  - fixed to be the same methods

## v1.4.0 (September 29, 2025)
- ****🎭 Group Chat Character Overrides:** added feature for group chats
  - added on/off toggle for group chats that will only activate a lorebook when the assign character is speaking
  - if box is checked but no characters are assigned, the lorebook does not activate

## v1.3.0 (September 29, 2025)
- **🔧 Simplified Architecture:** Removed budget management system
  - Removed complex budget allocation modes that caused more problems than they solved
  - Focus now entirely on priority-based lorebook ordering

## v1.2.0 (September 26, 2025)
- **📊 Order Adjustment System:** New fine-tuning feature for lorebook entry processing order
  - Add custom order adjustment values (-10,000 to +10,000) on top of priority levels
  - Example: Priority 3 + adjustment +250 = final order +30,250 for precise control
  - Available in both main lorebook settings and character overrides
  - "Group Chats Only" option allows order adjustment to be applied selectively

## v1.1.1 (September 25, 2025)
- **🔧 Settings Persistence Fix:** Fixed bug where settings would not reload properly in UI
  - Removed unreliable JSON comparison verification that caused false save failures
  - Fixed character overrides not populating in Group Chat Overrides section
  - Settings now persist and load correctly in all scenarios

## v1.1.0 (September 24, 2025)
- **🎭 Group Chat Character Overrides:** Major new feature for per-character lorebook behavior
  - Different characters can now have different lorebook priorities during their turns in group chats
  - Character-specific budget overrides allow fine-tuned resource allocation
  - Seamless integration with existing lorebook settings - no breaking changes

## v1.0.0 (September 2025)
- **Initial Release:** Complete lorebook priority and budget management system for SillyTavern
- **Priority Control System:** Five-level priority system for lorebooks
  - Highest (5): Maximum priority for critical world information
  - High (4): Above-average priority for important lorebooks
  - Default (3): Standard SillyTavern behavior (no modification)
  - Low (2): Below-average priority for supplementary information
  - Lowest (1): Minimum priority for background/optional content
- **Advanced Budget Management:** Four distinct budget allocation modes
  - Default mode: Uses SillyTavern's standard budget allocation
  - Percentage of Context: Allocate specific percentage of total context window
  - Percentage of Budget: Allocate specific percentage of World Info budget
  - Fixed Tokens: Set exact token limits for precise control
- **Evenly Strategy Integration:** Seamless integration with SillyTavern's "evenly" World Info insertion strategy
  - Real-time strategy validation during generation
  - Smart warnings only during user-initiated generation (not automatic greetings)
  - Graceful fallback when strategy requirements aren't met
- **Intelligent Warning System:** Context-aware notifications and user choices
  - Strategy compatibility detection with actionable options
  - User can choose to switch strategy, stop generation, or disable STLO
  - Generation state tracking to avoid spam notifications
- **Per-Lorebook Configuration:** Individual settings management
  - Settings automatically saved per lorebook
  - Persistent configuration across SillyTavern sessions
  - Clean UI with dropdown selection and real-time updates

**← [Back to README](README.md)**

---

*This version history is maintained alongside active development. For the most up-to-date features and configuration options, see the main [README](README.md).*

## 2026-12-12 — Optional Memory Books integration (development)

STLOMemoryBudget v1 receives verified Memory and Nexus names when enabled in Memory Books. Use only linked roles in the existing recommendation plan. An explicit budget or mode, even a default, prevents assignment. Save the per-book memoryBudgetApplied marker with the budget and preserve it on reset. No global, Jev or unrelated writes. Isolated ST verified first application, preservation and duplicate replay. No new polling or storage outside book metadata.
