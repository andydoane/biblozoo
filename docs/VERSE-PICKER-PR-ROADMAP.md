# BibloZoo — Verse picker discovery and onboarding PR roadmap

**VP04 CI follow-up (December 5, 2026 US Eastern):** [PR #293](https://github.com/andydoane/biblozoo/pull/293) initial head `faf26a84721f8b8f7fca901d31e88734254d7952`, [Actions #47567859472](https://github.com/andydoane/biblozoo/actions/runs/47567859472): production web build and packaged checks PASS; Node regression failed at N7l `validate_native_pet_unlock_onboarding_n7l.js:54` because a legacy source assertion required the pre-VP04 inline `isTutorialActive() && !changeVerseMode && !missionPicker` expression. Later Node checks, including N7i and VP03/VP04, were skipped. VP04 now derives the equivalent predicate in `newVersePickerRouteSnapshot()`; corrected the assertion to exercise the actual helper across 12 tutorial/Change Verse/mission combinations and require the real screen to consume its route for Back. Existing audio/assets/true-ended/return checks remain enabled. New route checks and syntax passed in V8 shim; full Node and physical device not run locally. No runtime change, no disabled tests; exact corrected-head CI and owner device acceptance pending.

**CURRENT — VP04 (December 5, 2026 US Eastern):** VP03c [#292](https://github.com/andydoane/biblozoo/pull/292) merged at `f38c3db335393a37725328ede298d28526a2d519`; exact [post-merge CI #47565795163](https://github.com/andydoane/biblozoo/actions/runs/47565795163) SUCCESS; no open ios-prep PR at inspection. Owner reports VP03c got things where they want them, with one requested small change (matching top-left Back in Info and Reading), and explicitly authorized VP04. Scoped owner acceptance; no separately enumerated device/OS/audio/accessibility matrix or new VP02/#286 hardware report.

VP04 candidate: onboarding-only starter list uses existing two-column tiles and central six IDs, fixed row-major order: Genesis 1:1, Philippians 4:13, John 3:16, Proverbs 3:5, Psalm 46:1, 1 Peter 5:7. Intersect with existing published/unlearned eligible catalog; skip unavailable/learned entries, no substitutes, no duplicate tiles. Explore All Verses below tiles opens full eligible library in original catalog order; Back returns to starter, then tutorial page 3. Empty pack keeps Explore All reachable; missing metadata helper safely shows full eligible list. In-memory subview scoped to active profile, fresh picker entry resets, first Listen instruction Back retains the launching picker subview; list-to-list switches reset scroll and focus Back, Info/Reading preserves list and scroll. Ordinary, Daily New Pet and Change Verse remain full-list routes; no suggested/topic UI. Existing partial Learn resume and intentional Pick a Different Verse, profile progress and first-pet/mission selection dispatch unchanged. No new persisted state, reward or verse data. Both popup views now use identical purple top-left Back arrow, accessible labels distinguish dismiss to picker vs return to Info; Info Back dismisses/stops preview and restores tile focus, Reading Back preserves current audio; backdrop/Escape unchanged. No X.

V8 syntax parse of app.js, updated CI-wired `scripts/validate_vp03_picker_info.js` and service-worker.js PASS; actual source-contract regression executed via lightweight V8 Node/VM shim and passed (not actual Node or browser). New tests exercise real screen markup and navigation handlers, all six ordered IDs, learned/missing exclusion, empty pack and full-catalog fallback, repeated Explore/Back, modal/pending/stale guards, profile isolation, ordinary/mission/Change Verse, nonstarter selection rejection in starter and stale-view selection cancellation; existing explicit Choose, fit, audio continuity, first-instruction Back regression retained. Source guards for unchanged tutorial resume/selection; first-pet completion is a device/CI gate, not a new device pass. Full actual Node/build/CI and device acceptance pending. Owner reviews/merges only after green checks, then tests VP04 on physical device using a fresh disposable Zookeeper without deleting/restoring valuable data. VP05/VP06 remain separate and not started; proceed only after owner acceptance/request. No changes to main, build number, distribution, native policy, privacy/permissions or public-release HOLD.

**HISTORICAL — VP03c candidate (merged #292; see above):** VP03b [#291](https://github.com/andydoane/biblozoo/pull/291) merged at `40353b7c2d1c154b29f52efbd016f5f48f13f572`; exact [post-merge CI #47564082794](https://github.com/andydoane/biblozoo/actions/runs/47564082794) SUCCESS; no open ios-prep PR at inspection. Owner reports merged and tested VP03b, mostly working, with remaining three polish requests (bottom action spacing, colored smaller dot, Reading height); everything else is doing what they want. This is scoped owner acceptance, not a separately enumerated device/OS/audio/accessibility matrix or a new VP02/#286 hardware report.

VP03c: Info bottom Read Full Verse → Choose This Verse gap 14 CSS px, matching shared external-game `.vm-game-actions` in `verse_games/shared/shell.css`; remove extra bottom scroll padding, retain other VP03b spacing. Replace top-right letter i with plain 22.5px circular length marker (75% of 30px), derived from exact existing VP02 count/tier colors 1–15 #a7cb6f, 16–25 #ffc751, 26+ #ff5a51; no new difficulty ranking or stored metadata. Missing valid tier omits marker; accessible tile label includes words and length tier, whole tile remains one Info-opening button and learned check unchanged. Reading measures actual Info card height before switching; uses that height initially and on each refit, grows only by measured Scripture height shortfall at existing readable minimum 1.25rem (20px normal root). Existing safe viewport max-height caps growth, fit up to 2.25rem (36px normal root), complete text scroll fallback remains. Refit on fonts/viewport/inline notice, clear temporary height on Back/dismiss, no accumulated growth. Preserve audio across views, first-instruction Back, selection and all progress/mission/backup/privacy/release fences.

V8 syntax parse of app.js, updated CI-wired `scripts/validate_vp03_picker_info.js` and service-worker.js PASS; actual updated VP03 source-contract regression executed successfully through lightweight V8 Node/VM shim, including three actual tile color/accessible count assertions, matched gap/diameter CSS, short stays same, long grows by shortfall, viewport cap/scroll, repeated fit shrinks and Back/dismiss clears height; existing route and audio continuity assertions retained. Not actual Node CI, DOM layout, Xcode or hardware testing. Full CI/build and device acceptance pending. Owner reviews/merges only after green checks, then tests VP03c on device. VP04 remains separate and not started; proceed only after owner acceptance/request. No native policy, verse data, reward, permission, build number, distribution, main or public-release HOLD change.

**HISTORICAL — VP03b candidate (merged #291; see above):** VP03 [#290](https://github.com/andydoane/biblozoo/pull/290) merged at `2dbac3466e2a50fa3eea8904a4f15656247ade17`; exact [post-merge CI #47543345047](https://github.com/andydoane/biblozoo/actions/runs/47543345047) SUCCESS. Owner tested the new Info popup and reported “a whole lot of good,” with screenshot and requested visual refinements. This is scoped feedback, not a complete iPhone/iPad, audio, accessibility, or route PASS. VP02 smoke and #286 Meaning physical reports remain unrecorded.

VP03b: use centered Learn-style pill buttons (999px radius), shared intrinsic width determined by Listen icon and label via an invisible aria-hidden sizer, stable width while Stop, max-width 100% for small screens; Reading has just its own content-width Listen pill. Replace inherited blurred Listen shadow with shallow 4px offset; add responsive vertical breathing room, balanced summary wrapping and “What’s this verse about?” heading. Keep white card, artwork, typography, colors, meter, safe viewport/scroll fallback, explicit selection and same N7i preview owner.

First Listen instruction only: Back stays available during the short prompt, records actual launch screen (ordinary/tutorial picker, Learn Again/level, Home, tutorial resume), returns there via existing navigation and audio cancellation, rejects hidden/sliding/duplicate taps, clears origin on Continue/reset/later instruction. Daily New Pet selection has already been saved to the mission: use existing return-to-Daily-To-Do path, cancel prompt immediately, preserve selected mission verse and resume path; do not reopen an unselected picker or roll back persisted state. No undo of explicit Choose or tutorial selection; no new credit/progress/rewards.

V8 syntax parse of app.js, service-worker.js and updated `scripts/validate_vp03_picker_info.js` PASS; actual VP03 regression source executed successfully via lightweight V8 Node/VM shim (after supplying its missing URLSearchParams stand-in), including new action markup/CSS assertions and first-instruction origin/guard/mission dispatch. This is not actual Node CI, browser rendering or native hardware validation. Full CI/build and exact-head device acceptance pending; no local checkout/Xcode/device run. After green checks, owner review/merge and focused device test; VP04–VP06 remain planned and separately authorized. No direct ios-prep/main changes, auto merge, production-ID install, build number/distribution, privacy, audio policy, or release HOLD changes.

**HISTORICAL — VP03 candidate (merged #290; see above):** VP02 [#289](https://github.com/andydoane/biblozoo/pull/289) MERGED at `4b88444bfe19a47d0373274963a1ab4281977137`; [exact post-merge CI #47541187320](https://github.com/andydoane/biblozoo/actions/runs/47541187320) SUCCESS; owner hardware smoke not reported. Owner authorized VP03 with existing design language. Info/Reading/Choose candidate uses shared overlay, existing card/controls, N7i audio, VP02 summaries and length bars. Exact-head CI and owner device acceptance pending. VP04–VP06 PLANNED.

**Owner workflow:** One focused PR at a time, refresh current base/PRs/CI and owner reports before each; owner reviews/merges and reports actual device results. Update this roadmap and [PROJECT-HANDOFF.md](PROJECT-HANDOFF.md) in every slice, with [TESTING.md](TESTING.md) and [AUDIO-RECOVERY.md](AUDIO-RECOVERY.md) when applicable. Each code PR includes focused executable regression coverage wired into existing CI, full applicable regressions and production web build, plus an explicit device checklist. Stop at each gate; no automatic merge or subsequent implementation until owner requests it. No production-ID install, upload, TestFlight build/version change, public release or main changes authorized here. Existing adult-only beta and public-release parental authorization HOLD remain.

## 1. Why and verified source baseline

The owner supplied an iPhone screenshot: purple New Verse page, centered headings, two columns of large rounded white tiles with actual BibloPet artwork, reference, and top-right Play icon. Keep this recognizable style, spacing/touch feel, actual artwork, and reference fitting. Reduce the initial decision burden; encourage children to understand a verse before committing. The owner calls each entry a **tile**.

At the inspected base:
- [verse_list.json](../verse_data/verse_list.json) has 124 IDs; previous read-only inspection of all corresponding JSONs found 123 published and John 11:35 unpublished. Re-audit flags and files in VP01 against its fresh base. Published eligibility is authoritative; never expose the unpublished entry.
- [app.js](../app.js): `loadVerseList()` (~10089) loads published data, verifies ID/reference, enriches text/echo parts/metadata and sorts; `getUnlearnedVerseListItems()` (~21126) filters profile-specific Learn completion. `newVersePickerCardHtml()` (~21437) renders the current tile and independent preview button. `screenNewVersePicker()` (~21866) shares the full grid across tutorial, regular Learn, Daily New Pet mission and Change Verse. The current tile directly selects: `startLearningNewVerse()`, `selectDailyNewPetMissionVerse()`, or `selectVerseAndReturnHome()`. Preserve their distinct behavior after explicit confirmation. Tutorial action (~20732) resumes an already selected verse or opens picker; Back returns to tutorial page 3. Do not regress #282–#284 tutorial navigation/replay or #286 Meaning narration.
- `schedulePickerReferenceFitting()` and `styles.css` .new-verse-grid/.new-verse-card supply responsive reference fitting and two-column geometry. Existing shared modal, safe area and tap/scroll behavior should be reused where safe; audit focus and backdrop handling rather than introducing duplicate global overlays. IP11 scroll-tap feedback must remain intact.
- `toggleNewVersePickerPreviewAudio()` / `stopNewVersePickerPreviewAudio()` (~21290–21435) are the N7i full-verse-only preview owner: explicit gesture, optional mute, native bridge `BibloZooNativeLearnListen.startFromGesture({verseId, stage:"verse"})`, no reference prelude, no native HTML/Web fallback, token fencing, visibility/pagehide/route cleanup. Web/PWA/Android use original local MP3 path. Preserve this policy; **not** the new essential Meaning narration policy.

## 2. Agreed product specification

### Onboarding starter pack (fixed order, row-major)

| Tile | Reference | ID |
| --- | --- | --- |
| 1 | Genesis 1:1 | genesis_1_1 |
| 2 | Philippians 4:13 | philippians_4_13 |
| 3 | John 3:16 | john_3_16 |
| 4 | Proverbs 3:5 | proverbs_3_5 |
| 5 | Psalm 46:1 | psalm_46_1 |
| 6 | 1 Peter 5:7 | 1_peter_5_7 |

Use existing two-column tile design, three rows, then **Explore All Verses**; direct access to full eligible library, no suggestions or topic button on the starter page. No forced starter choice; no new progress or rewards. Back from full library returns to starter; Back from starter returns to tutorial page 3. Continuing a previously selected verse retains existing tutorial resume; intentional Pick a Different Verse enters starter without prematurely replacing saved state. Central starter IDs, not per-verse flags. Revalidate published eligibility; if a starter becomes unavailable do not render or select it; full library remains reachable.

### Ordinary New Verse discovery and full library

Regular unlearned-verse picker starts with **Browse by Topic** at top, heading **Suggested Verses**, four existing-style tiles, **Show Four More**, then **Explore All Verses**. No progress bar/counter, no extra suggestion score, no full scrolling library underneath suggestions. Explore All opens existing full eligible grid (preserve established reference ordering). Browse by Topic opens topic grid; topic result page is the same verse grid filtered to that topic. Full library remains reachable without topic selection. Tutorial Explore All bypasses suggestions; ordinary full-library/topic navigation can share the topic entry while preserving origin. Back returns to the immediate origin, then original Home/mission/tutorial route; no fake browser URL state or accidental tutorial restart.

Suggested pool: current published unlearned verses for the active profile, random shuffled bag, no repeated ID until every eligible ID has been displayed once. Always fill four distinct tiles if at least four eligible IDs exist. At cycle boundary use remaining unseen IDs first, then draw from freshly shuffled bag, excluding IDs already present in the same group; deferred candidates stay in the new bag (do not silently drop them). Example 123: batches 1–30 consume 120; batch 31 contains remaining 3 plus 1 from next cycle. If pool <=4 show all eligible once and hide/disable useless refresh; zero uses existing learned/empty state. No persisted shuffle or telemetry. Info/Read round trips retain batch; actual departure from Suggested page (including topic/full library) resets its session; returning creates a new shuffle. Profile change/eligibility changes invalidate stale state. No age-based ranking.

Daily New Pet mission: preserve existing unlearned eligibility and mission-specific heading, context, Back/exit and selection callback. Proposed shared ordinary discovery for mission picker, with no new credit or commitment until explicit Choose; verify mission behavior independently. Change Verse retains its existing all-published pool, learned indicator and return-Home selection; shared Info/Read confirmation, full grid rather than unlearned-only Suggested default. These are implementation scope decisions to preserve existing entry-point semantics; confirm during slice review, not a new learning mode.

### Verse tile and Info popup (shared across all picker views)

Replace top-right Play/VP03 Info glyph with a plain 22.5px circular length indicator (75% of the previous 30px circle), colored from the existing length tier; **tapping anywhere on the tile opens the same Info popup**. No letter i; accessible tile label includes word count and length tier. No nested competing interactive controls, no automatic preview, no direct verse selection. One semantic button/accessible reference + info label; keyboard/VoiceOver support, focus restored to source tile, avoid click-through/double-tap/scroll activation. No selection, progress, credit, active verse or URL mutation until **Choose This Verse**. Keep tile artwork/reference and Change Verse learned marker.

Compact white modal on dimmed picker, within safe viewport:
1. Verse reference centered, purple Back arrow at top left, identical to Reading; tap backdrop also dismisses.
2. Smaller actual BibloPet artwork.
3. **Listen to the Verse** (changes to Stop while playing).
4. **What's this about?** and very short child-friendly summary (ideally 5–12 words, shorter if faithful; no long devotionals).
5. Three ascending bars + actual word count; no Easy/Medium/Hard words displayed.
6. **Read Full Verse** opens separate reading view inside same modal.
7. **Choose This Verse** invokes original context-specific selection exactly once; close/stop audio first, guard async double-tap and stale profile/mission/verse. Cancel via top-left Back or backdrop without side effects.

| Word count | Active bars | Color |
| --- | --- | --- |
| 1–15 | 1 | #a7cb6f |
| 16–25 | 2 | #ffc751 |
| 26+ | 3 | #ff5a51 |

Inactive bars light gray (proposed #e0e0e0); tier color applies to all active bars, not rainbow. Calculate from actual `verseText` (not reference, translation, meaning, echo parts or summary). Consistent word-token helper: letters/numbers, internal apostrophe/hyphen kept together, punctuation-only tokens not words; explicitly test typographic quotes/dashes, line breaks and hyphenated words. No difficulty metadata field. Accessible length description/word count, not color alone. These are length indicators, not ability or reward ratings.

### Reading view (same modal, no nested modal)

Back at top returns to Info; centered full reference, **Listen to the Verse**, complete unmodified Scripture text, small existing translation abbreviation (BSB). No pet, summary, length meter or Choose action here. Tap outside dismisses whole popup. Keep the same verse and single audio request when moving Info ↔ Read; if playing, Stop shown in either view, never restart or overlap on transition. Close/dismiss/selection/route/profile change/background/lock/mute/real interruption stops and invalidates preview; no unsolicited foreground autoplay/Welcome Back/Zoo reward. Use existing native gesture path and Web counterpart; inline recoverable mute/unavailable state preferred over replacing the Info modal with a destructive generic dialog. No change to AVAudioSession, native mapping, Meaning audio, mic, or other owners.

Both views constrained to visible safe viewport. VP03c Reading starts at measured Info height and grows only by the measured shortfall at the readable minimum, capped by safe viewport; no unconditional 90% height. Aim for no scroll: flex reading space and measure real DOM after fonts/layout, fit full text with sensible maximum 36 CSS px and preferred minimum 20 CSS px, line height ~1.4, centered. Recalculate on size/orientation/font changes. Preserve complete text and user text enlargement; scroll only as accessibility/compact-screen fallback instead of clipping or shrinking illegibly. Info actions/header stay accessible. Numbers are starting design targets, tune against real compact phone/iPad screenshots; no fixed device assumptions or changed supported orientation policy.

### Topic taxonomy and metadata

Owner approved topic navigation concept; proposed 12-topic taxonomy from previous catalog review below, subject to explicit content review in VP01 before metadata changes. Stable IDs centrally map display names, order, artwork. Topic cards same visual family as verse tiles with topic picture/title (not Info control), no misleading count; optional per-profile count only if owner wants it in VP06, otherwise omit. Result page uses shared confirmed tiles. No new asset purchase or external lookup; use approved bundled/custom art, decide specific art in VP06 review.

| ID | Display label | Representative references |
| --- | --- | --- |
| who_god_is | Who God Is | Isaiah 45:5; Psalm 29:4; Exodus 15:11 |
| gods_creation | God's Creation | Genesis 1:1; Genesis 1:27; Psalm 100:3 |
| jesus | Jesus | John 1:14; Luke 2:11; John 6:35 |
| forgiveness_salvation | Forgiveness & Salvation | Romans 6:23; Ephesians 2:8–9; Isaiah 1:18 |
| faith_trust | Faith & Trust | Proverbs 3:5; Hebrews 11:6; Romans 8:28 |
| courage_comfort | Courage & Comfort | Joshua 1:9; Isaiah 41:10; Psalm 23:4 |
| love_kindness | Love & Kindness | John 13:34; Luke 6:27; Proverbs 17:17 |
| wise_choices | Making Wise Choices | Romans 12:2; Acts 5:29; Proverbs 16:16 |
| prayer_praise | Prayer & Praise | James 5:13; Psalm 98:4; Philippians 4:6 |
| gods_word_promises | God's Word & Promises | Psalm 119:105; Numbers 23:19; Joshua 21:45 |
| holy_spirit | The Holy Spirit | Acts 1:8; John 14:16; Galatians 5:22–23 |
| gods_kingdom | God's Kingdom | Daniel 2:44; Matthew 6:33; Revelation 7:9 |

One to three meaningful topic IDs per published verse, no duplicate/unknown tags; each verse assigned at least one, multiple topics allowed. Audit actual stored BSB excerpt and existing meaning/reflection, not assumed full chapter text; preserve theological accuracy and accessible wording. Keep original `meaning`, `reflection`, `verseText`, `echoParts`, `hidePlan`, attribution, publication and pet identity intact. Add top-level `summary` (string) and `topics` (array of stable IDs) to published JSONs only after content approval. Keep John 11:35 unpublished and do not fabricate missing assets. Extend `loadVerseList()` to carry new fields; defensive missing metadata must not break selection, and validators should catch published metadata gaps. No profile storage/backup schema migration.

Sample proposed summaries, not yet approved exhaustive master table:
- Genesis 1:1 — God created everything.
- Philippians 4:13 — Christ gives us strength.
- John 3:16 — God loves us and gives eternal life through Jesus.
- Proverbs 3:5 — Trust God more than your own understanding.
- Psalm 46:1 — God is our strength and help in trouble.
- 1 Peter 5:7 — Give God your worries because He cares for you.
- Joshua 1:9 — God is with us, so we can be brave.

## 3. Sequential PR packets and gates

| Packet | Scope | Status / dependency |
| --- | --- | --- |
| VP01 | Content audit / owner-reviewed master table | MERGED #288; [approved 123-row table](VP01-VERSE-PICKER-CONTENT-AUDIT.md) |
| VP02 | Metadata and catalog helpers/validation | MERGED #289; exact post-merge CI SUCCESS; owner smoke not reported |
| VP03 | Shared Info + Read popup, confirmation and preview | CANDIDATE; CI and owner device acceptance pending |
| VP04 | Fixed onboarding starter pack + full-library round trip; matching popup Back | CANDIDATE; owner review, exact-head CI and device gate |
| VP05 | Suggested discovery, nonrepeating shuffle + full library | PLANNED; VP04 owner acceptance |
| VP06 | Topic selector, topic results, integrated regression and polish | PLANNED; VP05 owner acceptance and approved topic art |

Each packet is independently reviewable; re-evaluate actual scope and order with the owner, not an instruction to open six PRs simultaneously.

### VP01 — Content audit only
Create reviewable master table in docs (one row for each of 123 published verses, fresh audit may change count): exact reference/ID, BSB word count/tier, proposed summary, 1–3 topic IDs. Include topic counts and cross-tag coverage; inspect all actual JSONs/meaning/reflection and exact publication flags, identify any theological/wording issues without changing existing content. Verify all six starter IDs/published status and no duplicates. Record excluded unpublished entries and any unavailable source, no guessed counts. Propose taxonomy tweaks if imbalance or orphan verse. No runtime/data changes. Owner reviews/approves wording and topics before VP02. No physical test required.

### VP02 — Metadata and catalog helpers
Add only approved summary/topics to published data, central taxonomy and ordered starter IDs, pure word count/tier helper and catalog enrichment. Validate exhaustive coverage and exact unchanged existing JSON fields, uniqueness, published boundaries, allowed tags, summary length (flag exceptions for review rather than truncating), word-count punctuation boundaries and tier colors, starter eligibility. Verify packaging/local JSON fetch, offline/service-worker cache implications and build. No UI behavior changes yet. Tests proposed `scripts/validate_vp02_picker_metadata.js`; integrate in ios-prep-validation workflow. Owner smoke-test existing picker/Learn/Meaning offline; no new UI to test.

### VP03 — Shared Info and Read popup
Replace direct-select tiles in every existing picker context with single semantic info-opening button, implement compact modal and reading subview, fit content and explicit confirmation. Reuse N7i and original selection dispatch; ensure preview lifecycle scoped to same modal across views, stop on dismissal/commit/navigation/background/mute; reject stale events and double confirmation. Preserve existing non-picker dialogs, N6a previews, Learn/Meaning and all audio policies. Focused actual-source VM/DOM tests for native/Web gesture start, Stop/replay/natural completion, audio continuity and failure, silent dismissal, hidden/late callback rejection, no native Web fallback, focus/backdrop/back/touch, selection once in all four contexts, no reward/state mutation from preview or cancel, and text fit bounds/fallback. Extend N7i and existing picker/onboarding/daily validations as needed; do not weaken old tests. Owner iPhone/iPad: shortest/longest published verse, compact/large text, reference, X/outside, reading Back, Listen both directions, mute/Silent ON/OFF, held App Switcher/lock, no ghost audio, explicit selection works in tutorial/ordinary/mission/Change Verse and existing Learn narration intact.

### VP04 — Onboarding starter pack
Fixed six exact ordered tiles, same visual geometry, Explore All directly to full eligible library, Back round-trip to six and tutorial page 3. Preserve already selected partial Learn resume/Pick a Different Verse, tutorial replay, original profile and first-pet credit. Actual-source tests for starter order/eligibility, unpublished exclusion, full catalog fallback, navigation, no duplicate selection or progress on dismiss, correct Learn and first pet after confirmed choice, resumed tutorial. Owner tests fresh disposable Zookeeper without deleting/restoring real data; all six, full-library non-starter selection, repeated Back, interrupted onboarding, Learn/first pet and existing profile unchanged.

### VP05 — Suggested discovery
Random in-memory shuffle bag and four distinct eligible results, no repeats until cycle exhausted, refill across boundary, no counter/progress bar, reset on actual departure, preserve within modal, correct full-library Back and small/empty pools. Tests with deterministic injectable RNG for pools 0/1/2/3/4/5/7/123, exact cycle coverage, crossover no in-batch duplicates, no dropped/deferred candidates, new session/profile/eligibility, repeated rapid taps and no state/credit mutation. Ordinary and mission-specific entry routing independently tested; Change Verse remains full list. Owner tests several batches, Info/Read round trip, Explore All and Back, correct mission selection and current learned progress. No changes to learned/reward semantics.

### VP06 — Topic selector and integrated acceptance
Add Browse by Topic button and topic tiles using approved taxonomy/art, filter original eligible pool, reuse shared grid/Info modal/selection. Preserve sort, exact Back origin, empty-topic understandable state (hide or disable zero-result topics if needed; agree presentation during review), multiple tag membership without duplicate tiles, profile-specific unlearned eligibility vs Change Verse as appropriate. No hidden topics on starter page. Validate every published verse reachable via full library and >=1 topic, no unknown/unpublished leaks, context-specific filtering, state reset and navigation, asset inventory/offline precache/build and no remote art. Owner iPhone/iPad + Web/PWA smoke all routes, short/long names and text, fast taps/scroll, VoiceOver/reduced motion, mute and interruption, first-pet and Daily mission rewards exactly once, learned indicators, existing progress and offline behavior. Fix concrete regressions in separate focused PRs. Record scoped owner PASS/FAIL/NOT TESTED, not a claim of App Store approval.

## 4. Cross-packet preservation and validation

- Preserve active profile, verse, Learn progress/Meaning/Chunks/Echo, first pet, tutorial review/replay, Daily Zoo plan/credit and Change Verse learned markers/return destination. No profile storage, backup/import, stats, pet ID, score, gameplay, age gate, permission or reward schema edits.
- Keep local/offline experience; no new accounts, personal data, remote services, AI, analytics, permissions or native dependency. Runtime/assets only: audit `scripts/build.js`, service-worker cache/version and Capacitor bundled paths; refresh cache when needed, verify dist. Documentation-only PRs do not bump cache or build number.
- Existing N7i optional picker audio policy remains unchanged, even though #286 Learn Meaning is essential audio. No extra AVAudioSession changes, global audio stop of unrelated owner, fake completion, automatic playback, Web fallback on native or unsolicited Welcome Back.
- Real gestures, accessible semantics, touch-release scroll behavior, safe area, focus restoration, reduced motion; no screen clipping or forced tiny text. Use existing fonts/art/colors and verify on real device; illustrative chat mockups are not screenshots of implemented code.
- Inspect current validation scripts (including N7i, IP03, IP11, tutorial replay/Patch 23B, Daily Zoo and native Learn/Meaning), extend assertions intentionally when UI contract changes; run full workflow and `npm run build` for runtime/data/assets changes. Record exact commands/results and exact final head CI. Source/VM/Swift grammar checks are not Xcode SDK compile, offline device, accessibility or audible acceptance.
- Owner controls merge and install; no testing on valuable profile data without approval, no reinstall/reset/import to troubleshoot. Keep public distribution/privacy/legal gates unchanged.

## 5. Next action

Owner reviews VP04; merge only after exact-head CI passes, then test six starters, Explore All/Back, popup Back, selection/audio, tutorial resume and first-pet completion on physical devices. On separate owner request after acceptance begin **VP05** from refreshed stable ios-prep. If #286 device results arrive, record exactly what owner reports. No unresolved decision blocks writing this roadmap; individual topic assignments, summaries, art and device-fit tuning are intentionally review gates, not finalized claims.

Links: [Living handoff](PROJECT-HANDOFF.md) · [Testing](TESTING.md) · [Audio recovery](AUDIO-RECOVERY.md) · [N7i](N7I-NATIVE-NEW-VERSE-PICKER-PREVIEWS.md) · [PR template](../.github/pull_request_template.md).
